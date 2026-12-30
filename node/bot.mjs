// Drift Gate Crypto — predicted.gg crypto week bot (make.fun predicted-crypto-week-02).
// Paper trading only, dependency-free Node 22. Spot majors (BTC/ETH/SOL/LINK-USD),
// EMA trend filter, conservative deploy (MPPM gamma=10 punishes variance; crypto
// volatility argues for less than the forex bot's 32%), long-only spot.
// Every order is tagged mf1.<COMMIT8>.<n> so fills bind to the submitted commit.
// A scheduled small round-trip guarantees >=10 window fills spread across the week
// (retrying every 10 min until the first fills land, rotating symbols on refusal),
// and a watchdog wrapper restarts the bot if it dies (heartbeat logged every tick).
// Env: COMMIT8, DEADLINE_UTC, STATE_FILE. API key read from
// ~/.config/predicted/crypto-week.json (never committed, never printed).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const API = 'https://api.predicted.gg';
const KEY = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config/predicted/crypto-week.json'), 'utf8')).api_key;
const COMMIT8 = process.env.COMMIT8 || '00000000';
const DEADLINE = new Date(process.env.DEADLINE_UTC || '2027-01-04T21:54:00Z').getTime();
const STATE = process.env.STATE_FILE || new URL('./state-crypto.json', import.meta.url).pathname;
let st = { n: 0, prices: {}, fills: 0, lastGuarantee: 0, guaranteeSide: 'buy' };
try { st = { ...st, ...JSON.parse(fs.readFileSync(STATE, 'utf8')) }; } catch {}
const save = () => fs.writeFileSync(STATE, JSON.stringify(st));

async function api(p, opts = {}) {
  const r = await fetch(API + p, { ...opts, headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', ...(opts.headers || {}) } });
  if (r.status === 429) { const w = +(r.headers.get('retry-after') || 5); await new Promise(s => setTimeout(s, w * 1000)); return api(p, opts); }
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = { raw: t }; }
  if (!r.ok) throw new Error(`${p} ${r.status} ${t.slice(0, 200)}`);
  return j;
}

// predicted.gg spot symbol -> Yahoo chart symbol for quotes
const PAIRS = [['BTC-USD', 'BTC-USD'], ['ETH-USD', 'ETH-USD'], ['SOL-USD', 'SOL-USD'], ['LINK-USD', 'LINK-USD']];
async function quote(yahoo) {
  const r = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${yahoo}?interval=1m&range=1d`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  const j = await r.json();
  return +j.chart.result[0].meta.regularMarketPrice;
}

const MAX_DEPLOY = 0.24; // fraction of equity across all coins
async function order(sym, side, qty) {
  st.n++; const id = `mf1.${COMMIT8}.${st.n}`; save();
  const body = { client_order_id: id, symbol: sym, asset_class: 'crypto', side, qty: String(+qty.toFixed(6)), type: 'market', time_in_force: 'gtc' };
  const res = await api('/v1/orders', { method: 'POST', body: JSON.stringify(body) });
  console.log(new Date().toISOString(), id, side, sym, body.qty, JSON.stringify(res.order?.status || res).slice(0, 120));
  return res;
}
function ema(arr, p) { const k = 2 / (p + 1); return arr.reduce((a, v, i) => i ? a + (v - a) * k : v, 0); }
async function countFills() {
  try {
    const o = await api('/v1/orders?limit=100');
    st.fills = (o.items || []).filter(x => x.status === 'filled' && (x.client_order_id || '').startsWith(`mf1.${COMMIT8}.`)).length;
  } catch (e) { console.log('fills check fail', e.message); }
}

async function tick() {
  const acct = await api('/v1/account');
  const equity = +(acct.equity || acct.cash || 100000);
  const pos = await api('/v1/positions');
  const positions = pos.items || pos.positions || (Array.isArray(pos) ? pos : []);
  const held = {}; for (const p of positions) held[p.symbol] = +(p.qty || 0);
  const minsLeft = (DEADLINE - Date.now()) / 60000;
  await countFills();
  for (const [sym, yahoo] of PAIRS) {
    let px; try { px = await quote(yahoo); } catch (e) { console.log('quote fail', sym, e.message); continue; }
    (st.prices[sym] = st.prices[sym] || []).push(px);
    if (st.prices[sym].length > 240) st.prices[sym].shift();
    const hist = st.prices[sym];
    if (hist.length < 12) continue;
    const fast = ema(hist.slice(-12), 6), slow = ema(hist, 24), trend = (fast - slow) / slow;
    const target = minsLeft < 60 ? 0 : (trend > 0.001 ? equity * MAX_DEPLOY / PAIRS.length : 0);
    const cur = (held[sym] || 0) * px, diff = target - cur;
    const minTrade = Math.max(500, equity * 0.004);
    if (Math.abs(diff) > minTrade) {
      const qty = Math.abs(diff) / px;
      // spot is long-only: never sell more than held
      const sellQty = Math.min(qty, held[sym] || 0);
      try {
        if (diff > 0) await order(sym, 'buy', qty);
        else if (sellQty * px > 50) await order(sym, 'sell', sellQty);
      } catch (e) { console.log('order fail', sym, e.message); }
    }
  }
  // guarantee >=10 fills: one small ($1,000) round-trip leg every 6h until 14
  // fills, spread across the week; retry every 10 min while fills < 2 and
  // rotate symbols so one refused instrument cannot stall qualification
  if (st.fills < 14 && Date.now() - st.lastGuarantee > (st.fills < 2 ? 600e3 : 6 * 3600e3) && minsLeft > 120) {
    const [sym, yahoo] = PAIRS[st.n % PAIRS.length];
    try {
      const px = await quote(yahoo);
      const qty = 1000 / px;
      const side = st.guaranteeSide;
      st.guaranteeSide = side === 'buy' ? 'sell' : 'buy';
      st.lastGuarantee = Date.now();
      if (side === 'sell' && (held[sym] || 0) < qty) await order(sym, 'buy', qty);
      else await order(sym, side, side === 'sell' ? Math.min(qty, held[sym] || 0) : qty);
    } catch (e) { console.log('guarantee fail', sym, e.message); }
  }
  save();
  console.log(new Date().toISOString(), 'heartbeat equity', equity.toFixed(2), 'fills', st.fills, 'orders', st.n);
}

console.log('bot start crypto commit8', COMMIT8, 'deadline', new Date(DEADLINE).toISOString());
while (Date.now() < DEADLINE - 5 * 60000) {
  try { await tick(); } catch (e) { console.log('tick error', e.message); }
  await new Promise(s => setTimeout(s, 300000));
}
console.log('bot done crypto orders', st.n, 'fills', st.fills);
