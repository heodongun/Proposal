// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/PoDScore.sol";
import "../src/PoDMemeXIntegration.sol";
import "../src/interfaces/IMemeXFactory.sol";

// Mock contracts for testing
contract MockBondingCurve {
    address public token;
    uint256 public buyPrice;

    constructor(address _token) {
        token = _token;
        buyPrice = 0.01 ether;
    }

    function buy(uint256) external payable returns (uint256) {
        // Return amount based on ETH sent
        return msg.value / buyPrice;
    }

    function getBuyPrice(uint256 tokensOut) external view returns (uint256) {
        return tokensOut * buyPrice;
    }
}

contract MockMemeXFactory {
    mapping(address => address) public tokenToCurve;

    function createBondingCurve(address token) external {
        MockBondingCurve curve = new MockBondingCurve(token);
        tokenToCurve[token] = address(curve);
    }

    function getBondingCurve(address token) external view returns (address) {
        return tokenToCurve[token];
    }
}

contract PoDMemeXIntegrationTest is Test {
    PoDScore public podScore;
    PoDMemeXIntegration public integration;
    MockMemeXFactory public factory;
    MockBondingCurve public bondingCurve;

    address public owner;
    address public user1;
    address public user2;
    address public mockToken;

    function setUp() public {
        owner = address(this);
        user1 = address(0x1);
        user2 = address(0x2);
        mockToken = address(0x999);

        vm.deal(user1, 100 ether);
        vm.deal(user2, 100 ether);

        // Deploy contracts
        podScore = new PoDScore();
        factory = new MockMemeXFactory();
        integration = new PoDMemeXIntegration(address(podScore), address(factory));

        // Create bonding curve
        factory.createBondingCurve(mockToken);
        bondingCurve = MockBondingCurve(factory.getBondingCurve(mockToken));
    }

    // ============ Configuration Tests ============

    function testConfigurePoDBenefits() public {
        integration.configurePoDBenefits(
            address(bondingCurve),
            5,                                      // minPoDScore
            100,                                    // 1% base discount
            [uint256(0), 50, 150, 250],           // tier discounts
            50 * 10**18,                          // bonusTokensPerPoD
            1000 * 10**18                         // maxBonusTokens
        );

        PoDMemeXIntegration.PoDBenefits memory benefits = integration.getBenefits(
            address(bondingCurve)
        );

        assertTrue(benefits.enabled);
        assertEq(benefits.minPoDScore, 5);
        assertEq(benefits.discountBps, 100);
    }

    function testCannotSetDiscountTooHigh() public {
        vm.expectRevert("Discount too high (max 50%)");
        integration.configurePoDBenefits(
            address(bondingCurve),
            5,
            6000, // 60% - too high!
            [uint256(0), 0, 0, 0],
            0,
            0
        );
    }

    // ============ Buy with Discount Tests ============

    function testBuyWithPoDDiscount() public {
        // Configure benefits
        integration.configurePoDBenefits(
            address(bondingCurve),
            5,                              // minPoDScore
            100,                            // 1% base discount
            [uint256(0), 50, 150, 250],   // tier discounts
            0,
            0
        );

        // Give user1 PoD Score (25 = Hardcore tier)
        bytes32 hash = keccak256("result");
        podScore.recordMission(user1, keccak256("M1"), 25, hash);

        uint256 purchaseAmount = 1 ether;
        uint256 balanceBefore = user1.balance;

        // Buy with discount
        vm.prank(user1);
        integration.buyWithPoDDiscount{value: purchaseAmount}(
            address(bondingCurve),
            0
        );

        // Check refund (1% base + 1.5% tier = 2.5% discount)
        uint256 expectedDiscount = (purchaseAmount * 250) / 10000; // 2.5%
        uint256 balanceAfter = user1.balance;

        assertEq(balanceBefore - balanceAfter, purchaseAmount - expectedDiscount);
    }

    function testCannotBuyWithLowPoD() public {
        integration.configurePoDBenefits(
            address(bondingCurve),
            10,                             // minPoDScore = 10
            100,
            [uint256(0), 50, 150, 250],
            0,
            0
        );

        // User1 has only 5 PoD
        bytes32 hash = keccak256("result");
        podScore.recordMission(user1, keccak256("M1"), 5, hash);

        vm.prank(user1);
        vm.expectRevert("PoD Score too low");
        integration.buyWithPoDDiscount{value: 1 ether}(
            address(bondingCurve),
            0
        );
    }

    function testDiscountCalculationAllTiers() public {
        integration.configurePoDBenefits(
            address(bondingCurve),
            1,
            100,                            // 1% base
            [uint256(0), 50, 150, 250],   // tier bonuses
            0,
            0
        );

        bytes32 hash = keccak256("result");

        // Tourist (3 PoD) - 1% discount
        podScore.recordMission(user1, keccak256("M1"), 3, hash);
        (bool eligible, uint256 discount) = integration.checkEligibility(
            address(bondingCurve),
            user1
        );
        assertTrue(eligible);
        assertEq(discount, 100); // 1% base + 0% tier

        // Citizen (55 PoD) - 3.5% discount
        podScore.recordMission(user2, keccak256("M2"), 55, hash);
        (eligible, discount) = integration.checkEligibility(
            address(bondingCurve),
            user2
        );
        assertTrue(eligible);
        assertEq(discount, 350); // 1% base + 2.5% tier
    }

    // ============ Bonus Tokens Tests ============

    function testClaimBonusTokens() public {
        // Configure benefits with bonus tokens
        integration.configurePoDBenefits(
            address(bondingCurve),
            5,
            100,
            [uint256(0), 50, 150, 250],
            100 * 10**18,     // 100 tokens per PoD
            5000 * 10**18     // max 5000 tokens
        );

        // Give user1 25 PoD
        bytes32 hash = keccak256("result");
        podScore.recordMission(user1, keccak256("M1"), 25, hash);

        // Calculate expected bonus
        uint256 expectedBonus = integration.calculateBonusTokens(
            address(bondingCurve),
            user1
        );
        assertEq(expectedBonus, 25 * 100 * 10**18); // 2500 tokens
    }

    function testBonusTokensRespectMaximum() public {
        integration.configurePoDBenefits(
            address(bondingCurve),
            5,
            100,
            [uint256(0), 50, 150, 250],
            100 * 10**18,
            2000 * 10**18     // max 2000 tokens
        );

        // Give user1 30 PoD (would be 3000 tokens, but capped at 2000)
        bytes32 hash = keccak256("result");
        podScore.recordMission(user1, keccak256("M1"), 30, hash);

        uint256 bonus = integration.calculateBonusTokens(
            address(bondingCurve),
            user1
        );
        assertEq(bonus, 2000 * 10**18); // Capped at max
    }

    // ============ Eligibility Tests ============

    function testCheckEligibility() public {
        integration.configurePoDBenefits(
            address(bondingCurve),
            10,
            200,
            [uint256(0), 100, 200, 300],
            0,
            0
        );

        bytes32 hash = keccak256("result");

        // Eligible user
        podScore.recordMission(user1, keccak256("M1"), 25, hash);
        (bool eligible, uint256 discount) = integration.checkEligibility(
            address(bondingCurve),
            user1
        );
        assertTrue(eligible);
        assertEq(discount, 400); // 2% base + 2% tier (Hardcore)

        // Ineligible user
        podScore.recordMission(user2, keccak256("M2"), 5, hash);
        (eligible, discount) = integration.checkEligibility(
            address(bondingCurve),
            user2
        );
        assertFalse(eligible);
        assertEq(discount, 0);
    }

    function testNotEligibleWhenBenefitsDisabled() public {
        // No benefits configured
        bytes32 hash = keccak256("result");
        podScore.recordMission(user1, keccak256("M1"), 50, hash);

        (bool eligible,) = integration.checkEligibility(
            address(bondingCurve),
            user1
        );
        assertFalse(eligible);
    }

    // ============ Admin Tests ============

    function testUpdateMemeXFactory() public {
        address newFactory = address(0x123);
        integration.updateMemeXFactory(newFactory);
        assertEq(address(integration.memeXFactory()), newFactory);
    }

    function testOnlyOwnerCanConfigure() public {
        vm.prank(user1);
        vm.expectRevert();
        integration.configurePoDBenefits(
            address(bondingCurve),
            5,
            100,
            [uint256(0), 50, 150, 250],
            0,
            0
        );
    }

    function testOnlyOwnerCanUpdateFactory() public {
        vm.prank(user1);
        vm.expectRevert();
        integration.updateMemeXFactory(address(0x123));
    }
}
