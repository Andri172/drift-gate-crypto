# Drift Gate Crypto

Live crypto paper-trading bot for the predicted.gg race (make.fun predicted-crypto-race-02).
EMA trend filter on BTC/ETH/SOL, max 20% equity deployed, flattens before the deadline.
Entrypoint `main.py` copies `PREDICTED.json` to `/output/PREDICTED.json`.
Bot: `node/bot.mjs` (Node 22, no dependencies). API key via env, never committed.
