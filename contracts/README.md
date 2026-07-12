# HoodSIM contracts

`HoodSIMPayments.sol` — the settlement contract from CLAUDE.md §6. Boring by
design: no proxy, no upgradability, no on-chain price logic.

| Function | Access | Notes |
|---|---|---|
| `payOrder(bytes32 orderId, uint256 amount)` | anyone, when not paused | one payment per orderId ever; pulls the settlement stablecoin; emits `OrderPaid` |
| `refund(bytes32 orderId)` | operator or owner | exact recorded amount → original payer, single-shot, **works while paused** |
| `withdraw(address to, uint256 amount)` | owner (multisig) | treasury sweep — keep a refund buffer |
| `setOperator(address, bool)` / `pause()` / `unpause()` | owner | operator = backend refund hot key |

Ownership is `Ownable2Step` (owner = team multisig). Settlement token is
immutable at deploy (canonical USDC on Robinhood Chain — pin from
`docs.robinhood.com/chain`, never from memory).

## Dev

```bash
# from repo root, first time:
git submodule update --init --recursive

cd contracts
forge build
forge test           # 27 tests: unit + fuzz + reentrancy
forge test --gas-report
```

## Local dry run

Proves the full runbook (deploy → pay → duplicate-revert → refund →
withdraw) against a throwaway anvil chain, using anvil's dev keys:

```bash
cd contracts && ./script/dry-run.sh
```

## Deployed (Robinhood Chain Testnet, 2026-07-11)

| Contract | Address |
|---|---|
| `HoodSIMPayments` (Blockscout-verified) | `0xbF04202285B003a51481E8b8BAb7B39a890198A7` |
| MockUSDC (test settlement token, 6dp) | `0x40c7B031E70731e548f8ff35e12AEcC58014277c` |

Owner = testnet deployer EOA (mainnet MUST use a real multisig). Operator
seeded at deploy. Live pay→refund round trip exercised on-chain.

## Deploy runbook (task A3)

1. `cp .env.example .env`, fill it (faucet: `faucet.testnet.chain.robinhood.com`).
2. Testnet only: `forge script script/DeployMockToken.s.sol --rpc-url $CHAIN_RPC_URL --private-key $DEPLOYER_PRIVATE_KEY --broadcast -g 300`, put the address in `.env`.
3. `source .env && forge script script/Deploy.s.sol --rpc-url $CHAIN_RPC_URL --private-key $DEPLOYER_PRIVATE_KEY --broadcast -g 300`
4. Record the address in `backend/.env` (`PAYMENTS_CONTRACT_ADDRESS`) and verify:
   `forge verify-contract <addr> src/HoodSIMPayments.sol:HoodSIMPayments --verifier blockscout --verifier-url <explorer>/api --constructor-args $(cast abi-encode "constructor(address,address)" <token> <owner>)`
5. If the deployer ≠ multisig, the multisig calls `setOperator(backendHotKey, true)`.

**Chain quirks (learned 2026-07-11, both required):**
- `evm_version = "shanghai"` in foundry.toml — the solc 0.8.30 default
  (prague) produces deploy bytecode the chain rejects.
- **Always pass `-g 300`** to `forge script` — the chain's gas estimator
  undershoots CREATE (L1-fee component) and deploys die out-of-gas at the
  estimated limit.

Backend integration rules (amount/expiry validation, webhook hardening) live
in `BACKEND.md` §7 — the contract records payments; the backend decides
fulfillment vs refund.
