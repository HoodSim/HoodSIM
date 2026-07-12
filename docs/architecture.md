# Architecture

Three layers, one order id threaded through all of them.

```
Frontend (Next.js)  ──quote / order status (REST)──▶  Backend (order service)
   wagmi / viem                                          Postgres · Redis queue
   Robinhood Chain                                       state machine
        │                                                    │  fulfill via partner adapter
        │ pay (any token → stablecoin via 0x)                │  refund executor
        ▼                                                    ▼
   HoodSIMPayments.sol  ──OrderPaid event──▶  Backend webhook → fulfillment
   (Robinhood Chain)                          ◀──refund()── FAILED orders
```

## Frontend
A single Next.js codebase for the marketing site and the store dApp. wagmi/viem for wallet connectivity (Robinhood Chain only), Tailwind for styling, mobile-first. The store dashboard is wallet-gated: no wallet, no store.

## Backend
A Node/TypeScript order service. Postgres holds orders (wallet address, order id, plan, status — nothing else). Redis runs the fulfillment queue. A single state machine governs every transition:

```
CREATED → PAID → FULFILLING → DELIVERED
                     └──────→ FAILED → REFUNDED
```

Every transition is idempotent on the order id, and every supplier call retries with backoff before a FAILED order alerts a human and triggers an on-chain refund.

## On-chain
[`HoodSIMPayments.sol`](../contracts/src/HoodSIMPayments.sol) receives the settlement stablecoin, emits `OrderPaid`, and exposes the refund and treasury paths. See [Payments contract](./payments-contract.md).

## Idempotency
The order id (a backend UUID mapped to `bytes32`) is the key on-chain, in the database, and at the supplier. Every webhook and every state transition is safe to replay.
