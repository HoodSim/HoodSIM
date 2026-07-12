// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {IERC20} from "openzeppelin-contracts/contracts/token/ERC20/IERC20.sol";
import {Ownable} from "openzeppelin-contracts/contracts/access/Ownable.sol";
import {Pausable} from "openzeppelin-contracts/contracts/utils/Pausable.sol";
import {ReentrancyGuard} from "openzeppelin-contracts/contracts/utils/ReentrancyGuard.sol";

import {HoodSIMPayments} from "../src/HoodSIMPayments.sol";
import {MockERC20} from "./mocks/MockERC20.sol";
import {ReentrantERC20, IPayments} from "./mocks/ReentrantERC20.sol";

contract HoodSIMPaymentsTest is Test {
    HoodSIMPayments internal pay;
    MockERC20 internal usdc;

    address internal multisig = makeAddr("multisig");
    address internal operator = makeAddr("operator");
    address internal payer = makeAddr("payer");
    address internal rando = makeAddr("rando");
    address internal treasury = makeAddr("treasury");

    bytes32 internal constant ORDER_A = bytes32(uint256(0xA11CE));
    bytes32 internal constant ORDER_B = bytes32(uint256(0xB0B));
    uint256 internal constant PRICE = 18_990_000; // $18.99 in 6dp

    event OrderPaid(bytes32 indexed orderId, address indexed payer, uint256 amount);
    event OrderRefunded(bytes32 indexed orderId, address indexed payer, uint256 amount);
    event OperatorSet(address indexed operator, bool allowed);
    event Withdrawn(address indexed to, uint256 amount);

    function setUp() public {
        usdc = new MockERC20();
        pay = new HoodSIMPayments(IERC20(address(usdc)), multisig);

        vm.prank(multisig);
        pay.setOperator(operator, true);

        usdc.mint(payer, 1_000_000_000); // $1,000
        vm.prank(payer);
        usdc.approve(address(pay), type(uint256).max);
    }

    // ------------------------------------------------------------------
    // constructor
    // ------------------------------------------------------------------

    function test_Constructor_SetsTokenAndOwner() public view {
        assertEq(address(pay.settlementToken()), address(usdc));
        assertEq(pay.owner(), multisig);
    }

    function test_Constructor_RevertsOnZeroToken() public {
        vm.expectRevert(HoodSIMPayments.ZeroAddress.selector);
        new HoodSIMPayments(IERC20(address(0)), multisig);
    }

    function test_Constructor_RevertsOnZeroOwner() public {
        vm.expectRevert(abi.encodeWithSelector(Ownable.OwnableInvalidOwner.selector, address(0)));
        new HoodSIMPayments(IERC20(address(usdc)), address(0));
    }

    // ------------------------------------------------------------------
    // payOrder
    // ------------------------------------------------------------------

    function test_PayOrder_TransfersStoresEmits() public {
        vm.expectEmit(true, true, false, true);
        emit OrderPaid(ORDER_A, payer, PRICE);

        vm.prank(payer);
        pay.payOrder(ORDER_A, PRICE);

        (address p, uint256 amt, bool refunded) = pay.payments(ORDER_A);
        assertEq(p, payer);
        assertEq(amt, PRICE);
        assertFalse(refunded);
        assertEq(usdc.balanceOf(address(pay)), PRICE);
    }

    function test_PayOrder_RevertsOnDuplicateOrderId() public {
        vm.startPrank(payer);
        pay.payOrder(ORDER_A, PRICE);
        vm.expectRevert(abi.encodeWithSelector(HoodSIMPayments.AlreadyPaid.selector, ORDER_A));
        pay.payOrder(ORDER_A, PRICE);
        vm.stopPrank();
    }

    function test_PayOrder_DuplicateRevertsEvenFromAnotherPayer() public {
        vm.prank(payer);
        pay.payOrder(ORDER_A, PRICE);

        usdc.mint(rando, PRICE);
        vm.startPrank(rando);
        usdc.approve(address(pay), PRICE);
        vm.expectRevert(abi.encodeWithSelector(HoodSIMPayments.AlreadyPaid.selector, ORDER_A));
        pay.payOrder(ORDER_A, PRICE);
        vm.stopPrank();
    }

    function test_PayOrder_RevertsOnZeroAmount() public {
        vm.prank(payer);
        vm.expectRevert(HoodSIMPayments.ZeroAmount.selector);
        pay.payOrder(ORDER_A, 0);
    }

    function test_PayOrder_RevertsOnZeroOrderId() public {
        vm.prank(payer);
        vm.expectRevert(HoodSIMPayments.ZeroOrderId.selector);
        pay.payOrder(bytes32(0), PRICE);
    }

    function test_PayOrder_RevertsWhenPaused() public {
        vm.prank(multisig);
        pay.pause();

        vm.prank(payer);
        vm.expectRevert(Pausable.EnforcedPause.selector);
        pay.payOrder(ORDER_A, PRICE);
    }

    function test_PayOrder_RevertsWithoutAllowance() public {
        usdc.mint(rando, PRICE);
        vm.prank(rando); // no approval
        vm.expectRevert();
        pay.payOrder(ORDER_A, PRICE);
    }

    // ------------------------------------------------------------------
    // refund
    // ------------------------------------------------------------------

    function _paid(bytes32 orderId) internal {
        vm.prank(payer);
        pay.payOrder(orderId, PRICE);
    }

    function test_Refund_ByOperator_ReturnsExactAmountToPayer() public {
        _paid(ORDER_A);
        uint256 before = usdc.balanceOf(payer);

        vm.expectEmit(true, true, false, true);
        emit OrderRefunded(ORDER_A, payer, PRICE);

        vm.prank(operator);
        pay.refund(ORDER_A);

        assertEq(usdc.balanceOf(payer) - before, PRICE);
        (,, bool refunded) = pay.payments(ORDER_A);
        assertTrue(refunded);
    }

    function test_Refund_ByOwner() public {
        _paid(ORDER_A);
        vm.prank(multisig);
        pay.refund(ORDER_A);
        (,, bool refunded) = pay.payments(ORDER_A);
        assertTrue(refunded);
    }

    function test_Refund_RevertsForNonOperator() public {
        _paid(ORDER_A);
        vm.prank(rando);
        vm.expectRevert(abi.encodeWithSelector(HoodSIMPayments.NotOperator.selector, rando));
        pay.refund(ORDER_A);
    }

    function test_Refund_RevertsOnDoubleRefund() public {
        _paid(ORDER_A);
        vm.startPrank(operator);
        pay.refund(ORDER_A);
        vm.expectRevert(abi.encodeWithSelector(HoodSIMPayments.AlreadyRefunded.selector, ORDER_A));
        pay.refund(ORDER_A);
        vm.stopPrank();
    }

    function test_Refund_RevertsOnUnknownOrder() public {
        vm.prank(operator);
        vm.expectRevert(abi.encodeWithSelector(HoodSIMPayments.UnknownOrder.selector, ORDER_B));
        pay.refund(ORDER_B);
    }

    /// The ToS promises the refund path survives suspension.
    function test_Refund_WorksWhilePaused() public {
        _paid(ORDER_A);
        vm.prank(multisig);
        pay.pause();

        vm.prank(operator);
        pay.refund(ORDER_A);

        (,, bool refunded) = pay.payments(ORDER_A);
        assertTrue(refunded);
    }

    function test_Refund_RevertsWhenBalanceDrained() public {
        _paid(ORDER_A);
        vm.prank(multisig);
        pay.withdraw(treasury, PRICE); // ops mistake: swept the refund buffer

        vm.prank(operator);
        vm.expectRevert();
        pay.refund(ORDER_A);
    }

    // ------------------------------------------------------------------
    // withdraw / operator management / ownership
    // ------------------------------------------------------------------

    function test_Withdraw_OnlyOwner() public {
        _paid(ORDER_A);

        vm.prank(operator);
        vm.expectRevert(abi.encodeWithSelector(Ownable.OwnableUnauthorizedAccount.selector, operator));
        pay.withdraw(treasury, PRICE);

        vm.expectEmit(true, false, false, true);
        emit Withdrawn(treasury, PRICE);
        vm.prank(multisig);
        pay.withdraw(treasury, PRICE);
        assertEq(usdc.balanceOf(treasury), PRICE);
    }

    function test_Withdraw_RevertsOnZeroAddressOrAmount() public {
        _paid(ORDER_A);
        vm.startPrank(multisig);
        vm.expectRevert(HoodSIMPayments.ZeroAddress.selector);
        pay.withdraw(address(0), 1);
        vm.expectRevert(HoodSIMPayments.ZeroAmount.selector);
        pay.withdraw(treasury, 0);
        vm.stopPrank();
    }

    function test_SetOperator_OnlyOwner_AndEmits() public {
        vm.prank(rando);
        vm.expectRevert(abi.encodeWithSelector(Ownable.OwnableUnauthorizedAccount.selector, rando));
        pay.setOperator(rando, true);

        vm.expectEmit(true, false, false, true);
        emit OperatorSet(rando, true);
        vm.prank(multisig);
        pay.setOperator(rando, true);
        assertTrue(pay.operators(rando));

        vm.prank(multisig);
        pay.setOperator(rando, false);
        assertFalse(pay.operators(rando));
    }

    function test_SetOperator_RevertsOnZeroAddress() public {
        vm.prank(multisig);
        vm.expectRevert(HoodSIMPayments.ZeroAddress.selector);
        pay.setOperator(address(0), true);
    }

    function test_Pause_OnlyOwner() public {
        vm.prank(rando);
        vm.expectRevert(abi.encodeWithSelector(Ownable.OwnableUnauthorizedAccount.selector, rando));
        pay.pause();
    }

    function test_Ownership_TwoStep() public {
        vm.prank(multisig);
        pay.transferOwnership(rando);

        // still the old owner until accepted
        assertEq(pay.owner(), multisig);
        vm.prank(rando);
        vm.expectRevert(abi.encodeWithSelector(Ownable.OwnableUnauthorizedAccount.selector, rando));
        pay.pause();

        vm.prank(rando);
        pay.acceptOwnership();
        assertEq(pay.owner(), rando);
    }

    // ------------------------------------------------------------------
    // reentrancy
    // ------------------------------------------------------------------

    function test_Reentrancy_PayOrderBlocked() public {
        ReentrantERC20 evil = new ReentrantERC20();
        HoodSIMPayments evilPay = new HoodSIMPayments(IERC20(address(evil)), multisig);

        evil.mint(address(this), PRICE);
        evil.approve(address(evilPay), type(uint256).max);
        evil.arm(IPayments(address(evilPay)), ORDER_B, 1);

        vm.expectRevert(ReentrancyGuard.ReentrancyGuardReentrantCall.selector);
        evilPay.payOrder(ORDER_A, PRICE);
    }

    function test_Reentrancy_RefundBlocked() public {
        ReentrantERC20 evil = new ReentrantERC20();
        HoodSIMPayments evilPay = new HoodSIMPayments(IERC20(address(evil)), multisig);
        vm.prank(multisig);
        evilPay.setOperator(address(evil), true);

        evil.mint(address(this), PRICE);
        evil.approve(address(evilPay), type(uint256).max);
        evilPay.payOrder(ORDER_A, PRICE);

        evil.arm(IPayments(address(evilPay)), ORDER_A, 2);
        vm.prank(multisig);
        vm.expectRevert(ReentrancyGuard.ReentrancyGuardReentrantCall.selector);
        evilPay.refund(ORDER_A);
    }

    // ------------------------------------------------------------------
    // fuzz
    // ------------------------------------------------------------------

    function testFuzz_PayThenRefund_ExactRoundTrip(bytes32 orderId, uint96 amount) public {
        vm.assume(orderId != bytes32(0));
        amount = uint96(bound(amount, 1, 1_000_000_000));

        uint256 balBefore = usdc.balanceOf(payer);

        vm.prank(payer);
        pay.payOrder(orderId, amount);
        assertEq(balBefore - usdc.balanceOf(payer), amount);

        vm.prank(operator);
        pay.refund(orderId);

        assertEq(usdc.balanceOf(payer), balBefore);
        assertEq(usdc.balanceOf(address(pay)), 0);
    }

    function testFuzz_DistinctOrdersAccumulate(uint96 a, uint96 b) public {
        a = uint96(bound(a, 1, 400_000_000));
        b = uint96(bound(b, 1, 400_000_000));

        vm.startPrank(payer);
        pay.payOrder(ORDER_A, a);
        pay.payOrder(ORDER_B, b);
        vm.stopPrank();

        assertEq(usdc.balanceOf(address(pay)), uint256(a) + uint256(b));
    }
}
