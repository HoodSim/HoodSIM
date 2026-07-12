// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {MockERC20} from "../test/mocks/MockERC20.sol";

/// @notice TESTNET ONLY: deploys the 6-decimal MockUSDC used as the
///         settlement token for M3/M4 testing (no canonical testnet
///         stablecoin is published for Robinhood Chain Testnet).
///         Mints 1,000,000 mUSDC to the deployer for test flows.
contract DeployMockToken is Script {
    function run() external {
        vm.startBroadcast();
        MockERC20 token = new MockERC20();
        token.mint(msg.sender, 1_000_000_000_000); // 1,000,000 mUSDC (6dp)
        vm.stopBroadcast();

        console.log("MockUSDC deployed:", address(token));
        console.log("  -> put this in .env as SETTLEMENT_TOKEN_ADDRESS");
    }
}
