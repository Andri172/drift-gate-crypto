# drift-gate-crypto

[![make.fun · predicted-crypto-week-02](https://make.fun/badge/predicted-crypto-week-02.svg)](https://make.fun/bounty/predicted-crypto-week-02?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-week-02)
[![rank](https://make.fun/badge/predicted-crypto-week-02/Andri172/drift-gate-crypto/rank.svg)](https://make.fun/bounty/predicted-crypto-week-02/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-week-02)
[![reward](https://make.fun/badge/predicted-crypto-week-02/Andri172/drift-gate-crypto/reward.svg)](https://make.fun/bounty/predicted-crypto-week-02?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-week-02)

Live crypto paper-trading bot for the predicted.gg week race (make.fun predicted-crypto-week-02).
EMA trend filter on spot BTC/USD, ETH/USD, SOL/USD and LINK/USD, max 24% of
equity deployed, long-only, flattens before the deadline. Every order is tagged
`mf1.<commit8>.<n>`; a scheduled small round-trip guarantees at least 10 window fills.
Entrypoint `main.py` copies `PREDICTED.json` to `/output/PREDICTED.json`.
Bot: `node/bot.mjs` (Node 22, no dependencies). API key via local config file, never committed.

## Run it

```sh
COMMIT8=<commit8> node node/bot.mjs
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=tv86zvxh&utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-week-02)</sub>
