// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "openzeppelin-contracts/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "openzeppelin-contracts/contracts/token/ERC20/utils/SafeERC20.sol";
import {Ownable} from "openzeppelin-contracts/contracts/access/Ownable.sol";
import {Ownable2Step} from "openzeppelin-contracts/contracts/access/Ownable2Step.sol";
import {Pausable} from "openzeppelin-contracts/contracts/utils/Pausable.sol";
import {ReentrancyGuard} from "openzeppelin-contracts/contracts/utils/ReentrancyGuard.sol";

/// @title HoodSIMPayments
/// @notice Settlement contract for HoodSIM eSIM orders on Robinhood Chain.
///         Receives the settlement stablecoin for a quoted order (the
///         frontend performs any-token -> stablecoin via 0x in the same
///         flow; this contract only ever holds the settlement asset),
///         emits `OrderPaid` for the backend to fulfill against, and
///         provides a single-shot refund path for FAILED orders.
/// @dev    Deliberately boring (CLAUDE.md §6): no proxy, no upgradability,
///         no price logic on-chain. Order IDs are backend-generated
///         (UUID -> bytes32) and idempotent everywhere. Quotes are
///         validated off-chain; the contract records exactly what was
///         paid, by whom, for which order.
///
///         Roles:
///         - owner (multisig): pause/unpause, withdraw, operator management.
///         - operator (backend hot key): refunds for FAILED orders.
///
///         Invariants:
///         - one payment per orderId, ever;
///         - a refund returns the exact recorded amount to the original
///           payer, at most once;
///         - refunds work while paused (the ToS promises suspension never
///           blocks the refund path).
///
///         The settlement token is assumed to be a standard, non
///         fee-on-transfer ERC20 (USDC-class). Do not deploy with a
///         fee-on-transfer or rebasing token.
contract HoodSIMPayments is Ownable2Step, Pausable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    struct Payment {
        address payer;
        uint256 amount;
        bool refunded;
    }

    /// @notice The settlement stablecoin this contract accepts.
    IERC20 public immutable settlementToken;

    /// @notice Backend hot keys allowed to trigger refunds.
    mapping(address => bool) public operators;

    /// @notice Payment record per order id. `payer == address(0)` means unpaid.
    mapping(bytes32 => Payment) public payments;

    event OrderPaid(bytes32 indexed orderId, address indexed payer, uint256 amount);
    event OrderRefunded(bytes32 indexed orderId, address indexed payer, uint256 amount);
    event OperatorSet(address indexed operator, bool allowed);
    event Withdrawn(address indexed to, uint256 amount);

    error ZeroAddress();
    error ZeroAmount();
    error ZeroOrderId();
    error AlreadyPaid(bytes32 orderId);
    error UnknownOrder(bytes32 orderId);
    error AlreadyRefunded(bytes32 orderId);
    error NotOperator(address caller);

    /// @param token  Settlement stablecoin (canonical USDC on Robinhood
    ///               Chain — address pinned from docs, never hardcoded).
    /// @param owner_ The team multisig.
    constructor(IERC20 token, address owner_) Ownable(owner_) {
        if (address(token) == address(0)) revert ZeroAddress();
        settlementToken = token;
    }

    modifier onlyOperatorOrOwner() {
        _checkOperatorOrOwner();
        _;
    }

    function _checkOperatorOrOwner() internal view {
        if (!operators[msg.sender] && msg.sender != owner()) {
            revert NotOperator(msg.sender);
        }
    }

    /// @notice Pay for a quoted order. Pulls `amount` of the settlement
    ///         token from the caller. The backend validates the amount
    ///         against the locked quote off-chain; an order id can only
    ///         ever be paid once.
    function payOrder(bytes32 orderId, uint256 amount) external whenNotPaused nonReentrant {
        if (orderId == bytes32(0)) revert ZeroOrderId();
        if (amount == 0) revert ZeroAmount();
        if (payments[orderId].payer != address(0)) revert AlreadyPaid(orderId);

        payments[orderId] = Payment({payer: msg.sender, amount: amount, refunded: false});
        emit OrderPaid(orderId, msg.sender, amount);

        settlementToken.safeTransferFrom(msg.sender, address(this), amount);
    }

    /// @notice Refund a FAILED order to its original payer, exactly once,
    ///         for the exact recorded amount. Backend-triggered. Works
    ///         while paused by design.
    function refund(bytes32 orderId) external onlyOperatorOrOwner nonReentrant {
        Payment storage p = payments[orderId];
        if (p.payer == address(0)) revert UnknownOrder(orderId);
        if (p.refunded) revert AlreadyRefunded(orderId);

        p.refunded = true;
        emit OrderRefunded(orderId, p.payer, p.amount);

        settlementToken.safeTransfer(p.payer, p.amount);
    }

    /// @notice Treasury sweep, multisig-gated. Ops rule: keep a refund
    ///         buffer — never sweep to zero while orders are in flight.
    function withdraw(address to, uint256 amount) external onlyOwner nonReentrant {
        if (to == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();

        emit Withdrawn(to, amount);
        settlementToken.safeTransfer(to, amount);
    }

    /// @notice Grant or revoke a backend refund key.
    function setOperator(address operator, bool allowed) external onlyOwner {
        if (operator == address(0)) revert ZeroAddress();
        operators[operator] = allowed;
        emit OperatorSet(operator, allowed);
    }

    /// @notice Emergency stop for new payments. Refunds stay live.
    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }
}
