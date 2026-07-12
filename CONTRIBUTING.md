# Contributing

Thanks for your interest in HoodSIM.

## Ground rules

- **No PII, ever.** Orders store a wallet address, an order id, a plan, and a status — nothing else. If a change seems to need personal data, open an issue instead of building it.
- **Idempotency where money moves.** The order id is the key on-chain, in the database, and at the supplier. Every state transition must be safe to replay.
- **Boring over clever** in anything that holds funds.
- The network is always written **"Robinhood Chain"**, never "Robinhood" alone.

## Development

```bash
git clone --recurse-submodules https://github.com/HoodSim/HoodSIM
# contracts
cd contracts && forge test
# app
cd ../app && npm install && npm run dev
```

## Pull requests

1. Fork and branch from `main`.
2. Keep commits focused and messages descriptive.
3. Contracts: `forge test` green. App: `npm run lint` and `npx tsc --noEmit` clean.
4. Describe the change and how you verified it.

By contributing you agree your work is licensed under the [MIT License](./LICENSE).
