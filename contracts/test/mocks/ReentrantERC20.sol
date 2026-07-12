// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "openzeppelin-contracts/contracts/token/ERC20/ERC20.sol";

interface IPayments {
    function payOrder(bytes32 orderId, uint256 amount) external;
    function refund(bytes32 orderId) external;
}

/// @dev Malicious token that re-enters the payments contract from inside
///      its transfer hooks. Used to prove the ReentrancyGuard holds.
contract ReentrantERC20 is ERC20 {
    IPayments public target;
    bytes32 public reenterOrderId;
    uint8 public mode; // 0 = off, 1 = re-enter payOrder on transferFrom, 2 = re-enter refund on transfer

    constructor() ERC20("Evil Token", "EVIL") {}

    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }

    function arm(IPayments target_, bytes32 orderId, uint8 mode_) external {
        target = target_;
        reenterOrderId = orderId;
        mode = mode_;
    }

    function _update(address from, address to, uint256 value) internal override {
        if (mode == 1 && to == address(target)) {
            // inside payOrder's safeTransferFrom → try to pay again
            uint8 saved = mode;
            mode = 0;
            target.payOrder(reenterOrderId, 1);
            mode = saved;
        }
        if (mode == 2 && from == address(target)) {
            // inside refund's safeTransfer → try to refund again
            uint8 saved = mode;
            mode = 0;
            target.refund(reenterOrderId);
            mode = saved;
        }
        super._update(from, to, value);
    }
}
