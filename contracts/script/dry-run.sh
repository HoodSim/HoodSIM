#!/usr/bin/env bash
# Local end-to-end dry run of the deploy + payment + refund + withdraw
# runbook against a throwaway anvil chain. Uses anvil's well-known dev
# keys — LOCAL ONLY, never real networks.
#
#   cd contracts && ./script/dry-run.sh
set -euo pipefail
cd "$(dirname "$0")/.."

RPC=http://127.0.0.1:8545
# anvil's default funded dev accounts (public, local-only)
DEPLOYER_PK=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
DEPLOYER=0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
OPERATOR_PK=0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d
OPERATOR=0x70997970C51812dc3A010C7d01b50e0d17dc79C8
PAYER_PK=0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a
PAYER=0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC
TREASURY=0x90F79bf6EB2c4f870365E785982E1f101E93b906

ORDER_ID=0x00000000000000000000000000000000000000000000000000000000000a11ce
ORDER_ID2=0x0000000000000000000000000000000000000000000000000000000000000b0b
PRICE=18990000 # $18.99 in 6dp

cleanup() { kill "$ANVIL_PID" 2>/dev/null || true; }
trap cleanup EXIT

echo "▸ starting anvil…"
anvil --silent &
ANVIL_PID=$!
sleep 1.5

echo "▸ deploying MockUSDC…"
TOKEN=$(forge script script/DeployMockToken.s.sol --rpc-url $RPC \
  --private-key $DEPLOYER_PK --broadcast 2>/dev/null \
  | grep "MockUSDC deployed:" | awk '{print $3}')
echo "  token: $TOKEN"

echo "▸ deploying HoodSIMPayments (owner=deployer, operator seeded)…"
PAYMENTS=$(SETTLEMENT_TOKEN_ADDRESS=$TOKEN OWNER_MULTISIG=$DEPLOYER OPERATOR_ADDRESS=$OPERATOR \
  forge script script/Deploy.s.sol --rpc-url $RPC \
  --private-key $DEPLOYER_PK --broadcast 2>/dev/null \
  | grep "HoodSIMPayments deployed:" | awk '{print $3}')
echo "  payments: $PAYMENTS"

echo "▸ funding payer with 100 mUSDC + approving…"
cast send $TOKEN "transfer(address,uint256)" $PAYER 100000000 \
  --private-key $DEPLOYER_PK --rpc-url $RPC >/dev/null
cast send $TOKEN "approve(address,uint256)" $PAYMENTS $((PRICE * 3)) \
  --private-key $PAYER_PK --rpc-url $RPC >/dev/null

echo "▸ payOrder(ORDER_A, \$18.99)…"
cast send $PAYMENTS "payOrder(bytes32,uint256)" $ORDER_ID $PRICE \
  --private-key $PAYER_PK --rpc-url $RPC >/dev/null
BAL=$(cast call $TOKEN "balanceOf(address)(uint256)" $PAYMENTS --rpc-url $RPC)
echo "  contract balance: $BAL (expect $PRICE)"

echo "▸ duplicate payOrder must revert…"
if cast send $PAYMENTS "payOrder(bytes32,uint256)" $ORDER_ID $PRICE \
  --private-key $PAYER_PK --rpc-url $RPC >/dev/null 2>&1; then
  echo "  ✗ duplicate payment DID NOT revert"; exit 1
else
  echo "  ✓ reverted as expected"
fi

echo "▸ operator refund(ORDER_A)…"
PAYER_BEFORE=$(cast call $TOKEN "balanceOf(address)(uint256)" $PAYER --rpc-url $RPC | awk '{print $1}')
cast send $PAYMENTS "refund(bytes32)" $ORDER_ID \
  --private-key $OPERATOR_PK --rpc-url $RPC >/dev/null
PAYER_AFTER=$(cast call $TOKEN "balanceOf(address)(uint256)" $PAYER --rpc-url $RPC | awk '{print $1}')
echo "  payer balance $PAYER_BEFORE -> $PAYER_AFTER (refund = $((PAYER_AFTER - PAYER_BEFORE)))"
[ $((PAYER_AFTER - PAYER_BEFORE)) -eq $PRICE ] || { echo "  ✗ refund amount wrong"; exit 1; }

echo "▸ pay ORDER_B then owner withdraw to treasury…"
cast send $PAYMENTS "payOrder(bytes32,uint256)" $ORDER_ID2 $PRICE \
  --private-key $PAYER_PK --rpc-url $RPC >/dev/null
cast send $PAYMENTS "withdraw(address,uint256)" $TREASURY $PRICE \
  --private-key $DEPLOYER_PK --rpc-url $RPC >/dev/null
TRE=$(cast call $TOKEN "balanceOf(address)(uint256)" $TREASURY --rpc-url $RPC | awk '{print $1}')
echo "  treasury balance: $TRE (expect $PRICE)"
[ "$TRE" -eq $PRICE ] || { echo "  ✗ withdraw failed"; exit 1; }

echo ""
echo "✅ dry run passed: deploy → pay → duplicate-revert → refund → withdraw"
