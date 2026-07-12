// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {IERC20} from "openzeppelin-contracts/contracts/token/ERC20/IERC20.sol";
import {HoodSIMPayments} from "../src/HoodSIMPayments.sol";

/// @notice Deploys HoodSIMPayments. All chain-specific values come from
///         contracts/.env (CLAUDE.md rule 1 — never hardcode chain params):
///
///           SETTLEMENT_TOKEN_ADDRESS  canonical USDC on the target network
///                                     (pin from docs.robinhood.com/chain)
///           OWNER_MULTISIG            team multisig that will own the contract
///           OPERATOR_ADDRESS          backend refund hot key (optional here;
///                                     can also be set later by the multisig)
///
///         Run (testnet):
///           forge script script/Deploy.s.sol --rpc-url $CHAIN_RPC_URL \
///             --private-key $DEPLOYER_PRIVATE_KEY --broadcast
contract Deploy is Script {
    function run() external {
        address token = vm.envAddress("SETTLEMENT_TOKEN_ADDRESS");
        address owner = vm.envAddress("OWNER_MULTISIG");
        address operator = vm.envOr("OPERATOR_ADDRESS", address(0));

        require(token != address(0), "SETTLEMENT_TOKEN_ADDRESS not set");
        require(owner != address(0), "OWNER_MULTISIG not set");

        vm.startBroadcast();
        HoodSIMPayments payments = new HoodSIMPayments(IERC20(token), owner);

        // Optional: seed the operator now only if the DEPLOYER is the owner;
        // otherwise the multisig calls setOperator itself after deploy.
        if (operator != address(0) && payments.owner() == msg.sender) {
            payments.setOperator(operator, true);
        }
        vm.stopBroadcast();

        console.log("HoodSIMPayments deployed:", address(payments));
        console.log("  settlement token:      ", token);
        console.log("  owner (multisig):      ", owner);
        if (operator != address(0)) console.log("  operator:              ", operator);
    }
}
