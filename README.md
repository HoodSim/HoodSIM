<div align="center">

![HoodSIM](./brand/banner-1500x500.jpeg)

# HoodSIM

### No name. Full bars.

**Anonymous global eSIMs, paid with any token on Robinhood Chain.**
No KYC. No signup. No email. A QR code in seconds.

[![License: MIT](https://img.shields.io/badge/License-MIT-C6F23A.svg?style=flat-square)](./LICENSE)
[![Contracts](https://img.shields.io/badge/contracts-Foundry-black?style=flat-square)](./contracts)
[![Tests](https://img.shields.io/badge/tests-27%20passing-C6F23A?style=flat-square)](./contracts/test)
[![Chain](https://img.shields.io/badge/Robinhood%20Chain-4663-black?style=flat-square)](https://docs.robinhood.com/chain)
[![Website](https://img.shields.io/badge/website-hoodsim.cc-C6F23A?style=flat-square)](https://hoodsim.cc)

[Website](https://hoodsim.cc) · [App](https://hoodsim.cc/app) · [Whitepaper](https://hoodsim.cc/whitepaper) · [Docs](./docs) · [X](https://x.com/hoodsimcc) · [Telegram](https://t.me/HoodSIM)

</div>

---

## What is this

HoodSIM is an anonymous global eSIM store on Robinhood Chain. A traveler connects a wallet, picks a data plan for any country, pays in any token in a single transaction, and receives an eSIM QR code seconds later — with no account, no email, and no identity check anywhere in the flow. The wallet signature is the account.

This repository is the open-source version of the HoodSIM stack: the payments smart contract, the web app, and the docs.

## Repository layout

```
HoodSIM/
├── contracts/   Foundry project — HoodSIMPayments.sol + tests + deploy scripts
├── app/         Next.js app — marketing site + wallet-gated store dashboard
├── docs/        Project documentation
└── brand/       Logo and banner
```

## How it works

| Step | |
|---|---|
| **Pick a plan** | Country, region, or global — data amount and duration. |
| **Device check** | eSIMs are final once provisioned, so compatibility is gated up front. |
| **Pay any token** | One transaction; 0x routes it to the settlement stablecoin. Quote locked 5 min. |
| **Get the QR** | Activation appears in-app seconds after payment confirms. |
| **Order on the wallet** | Sign-In-With-Ethereum unlocks status, remaining data, and top-ups. |

If fulfillment ever fails after payment, the order auto-refunds to the paying wallet. → [full walkthrough](./docs/how-it-works.md)

## The payments contract

[`HoodSIMPayments.sol`](./contracts/src/HoodSIMPayments.sol) is the settlement layer — deliberately boring: no proxy, no upgradability, no on-chain price logic.

- One payment per order id, ever.
- Exact-amount, single-shot refunds to the original payer — and refunds stay live even while payments are paused.
- Multisig-gated treasury withdrawals; two-step ownership; a constrained operator role for the backend.
- Reentrancy-guarded, 27 tests across unit / fuzz / reentrancy.

```bash
git clone --recurse-submodules https://github.com/HoodSim/HoodSIM
cd HoodSIM/contracts && forge test
```

## The app

```bash
cd app
npm install
npm run dev        # http://localhost:8000
```

Next.js (App Router) · Tailwind v4 · wagmi/viem, wallet-gated to Robinhood Chain.

## $SIM

`$SIM` is HoodSIM's utility token — pay-in-token discounts, cashback, staking tiers that unlock free data, and a margin-funded buyback-and-burn. Utility for access and discounts, not an investment. The contract address is announced on [@hoodsimcc](https://x.com/hoodsimcc) first — any other address is a fake. → [details](./docs/token.md)

## Security

Report vulnerabilities privately to **team@hoodsim.cc**. See [`SECURITY.md`](./SECURITY.md).

## License

[MIT](./LICENSE) © 2026 HoodSIM

---

<div align="center">

_HoodSIM is an independent project built on Robinhood Chain._
_Not affiliated with, endorsed by, or sponsored by Robinhood Markets, Inc._

</div>
