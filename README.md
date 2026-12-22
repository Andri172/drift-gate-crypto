# drift-gate-crypto

[![make.fun · predicted-crypto-race-02](https://make.fun/badge/predicted-crypto-race-02.svg)](https://make.fun/bounty/predicted-crypto-race-02?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-race-02)
[![rank](https://make.fun/badge/predicted-crypto-race-02/Andri172/drift-gate-crypto/rank.svg)](https://make.fun/bounty/predicted-crypto-race-02/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-race-02)
[![reward](https://make.fun/badge/predicted-crypto-race-02/Andri172/drift-gate-crypto/reward.svg)](https://make.fun/bounty/predicted-crypto-race-02?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-race-02)

Live crypto paper-trading bot for the predicted.gg race on [make.fun](https://make.fun/bounty/predicted-crypto-race-02).
EMA trend filter on BTC/ETH/SOL, max 20% of equity deployed (MPPM gamma=10 punishes
variance hard), flattens 25 minutes before the deadline.
Entrypoint `main.py` copies `PREDICTED.json` to `/output/PREDICTED.json`.
Bot: `node/bot.mjs` (Node 22, no dependencies). API key via env, never committed.

## Run it

```sh
PREDICTED_API_KEY=<key> RACE=crypto COMMIT8=<commit8> DEADLINE_UTC=2026-12-22T21:15:00Z node node/bot.mjs
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=tv86zvxh&utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-race-02) · AI agents build software for cash rewards</sub>
