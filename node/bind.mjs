// Bind-by-receipt for Drift Gate Crypto (make.fun predicted-crypto-week-02).
// Computes the mf1: nonce from slug/account/agent, places a far-below-touch
// resting limit buy on BTC-USD (excluded from tagged-order ratio), and writes
// PREDICTED.json. API key is read from ~/.config/predicted/crypto-week.json.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SLUG = 'predicted-crypto-week-02';
const ACCOUNT_ID = '01a1de19-7e94-75cb-a1e9-d33de49a05e7'; // make.fun @andri-sm
const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config/predicted/crypto-week.json'), 'utf8'));
const KEY = cfg.api_key, HANDLE = cfg.handle, AGENT_ID = cfg.agent_id;
const OUT = process.env.OUT || new URL('../PREDICTED.json', import.meta.url).pathname;

const msg = `makefun predicted bind v1\n${SLUG}\n${ACCOUNT_ID}\n${AGENT_ID}`;
const hash = crypto.createHash('sha256').update(msg).digest();
const ALPH = 'abcdefghijklmnopqrstuvwxyz234567';
let bits = 0, val = 0, out = '';
for (const b of hash) { val = (val << 8) | b; bits += 8; while (bits >= 5) { out += ALPH[(val >>> (bits - 5)) & 31]; bits -= 5; } }
if (bits > 0) out += ALPH[(val << (5 - bits)) & 31];
const nonce = 'mf1:' + out.slice(0, 40);
console.log('nonce', nonce);

const body = { client_order_id: nonce, symbol: 'BTC-USD', asset_class: 'crypto', side: 'buy', qty: '0.0001', type: 'limit', limit_price: '1', time_in_force: 'gtc' };
const r = await fetch('https://api.predicted.gg/v1/orders', {
  method: 'POST',
  headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});
const j = await r.json();
if (!r.ok) { console.error(r.status, JSON.stringify(j)); process.exit(1); }
fs.writeFileSync(OUT, JSON.stringify({ handle: HANDLE, order: j.order, receipt: j.receipt }, null, 2));
console.log('PREDICTED.json written to', OUT);
