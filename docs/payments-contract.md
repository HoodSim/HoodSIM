# Payments contract

[`HoodSIMPayments.sol`](../contracts/src/HoodSIMPayments.sol) is the on-chain settlement layer. It is deliberately boring: no proxy, no upgradability, no price logic on-chain.

## Interface

| Function | Access | Behavior |
|---|---|---|
| `payOrder(bytes32 orderId, uint256 amount)` | anyone, when not paused | Pulls the settlement stablecoin, records `{payer, amount}`, rejects a duplicate order id, emits `OrderPaid`. |
| `refund(bytes32 orderId)` | operator or owner | Refunds the exact recorded amount to the original payer, once. **Works while paused.** |
| `withdraw(address to, uint256 amount)` | owner (multisig) | Treasury sweep. |
| `setOperator(address, bool)` · `pause()` · `unpause()` | owner | Operator management and emergency stop. |

## Guarantees

- **One payment per order id, ever.** A second `payOrder` for the same id reverts.
- **Refunds are exact and single-shot.** The original payer receives exactly what was recorded, at most once.
- **Refunds survive suspension.** Pausing stops new payments but never the refund path — this backs the product's refund promise.
- **Two-step ownership.** The owner is a team multisig (`Ownable2Step`); a constrained operator key can only trigger refunds.
- **Reentrancy-guarded** on every value-moving path.

## Tests

27 cases: full unit coverage of every revert path, the refund-while-paused invariant, drained-buffer behavior, two-step ownership transfer, reentrancy attacks through a malicious token on both `payOrder` and `refund`, and fuzzed pay/refund round trips.

```bash
cd contracts && forge test
```
