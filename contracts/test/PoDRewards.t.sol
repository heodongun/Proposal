// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/PoDScore.sol";
import "../src/PoDRewards.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MockMemeToken is ERC20 {
    constructor() ERC20("Mock Meme Token", "MEME") {
        _mint(msg.sender, 1000000 * 10**18);
    }
}

contract PoDRewardsTest is Test {
    PoDScore public podScore;
    PoDRewards public podRewards;
    MockMemeToken public memeToken;

    address public owner;
    address public user1;
    address public user2;

    function setUp() public {
        owner = address(this);
        user1 = address(0x1);
        user2 = address(0x2);

        // Deploy contracts
        podScore = new PoDScore();
        podRewards = new PoDRewards(address(podScore));
        memeToken = new MockMemeToken();
    }

    // ============ Campaign Creation Tests ============

    function testCreateCampaign() public {
        uint256 totalPool = 10000 * 10**18;
        uint256 rewardPerPoD = 100 * 10**18;
        uint256 duration = 7 days;
        uint256[4] memory multipliers = [uint256(50), 100, 150, 200];

        // Approve tokens
        memeToken.approve(address(podRewards), totalPool);

        uint256 campaignId = podRewards.createCampaign(
            address(memeToken),
            totalPool,
            rewardPerPoD,
            duration,
            multipliers
        );

        assertEq(campaignId, 0);

        // Check campaign details
        PoDRewards.RewardCampaign memory campaign = podRewards.getCampaign(0);
        assertEq(campaign.memeToken, address(memeToken));
        assertEq(campaign.totalRewardPool, totalPool);
        assertEq(campaign.remainingRewards, totalPool);
        assertEq(campaign.rewardPerPoD, rewardPerPoD);
        assertTrue(campaign.isActive);
    }

    function testCannotCreateCampaignWithZeroToken() public {
        vm.expectRevert("Invalid token address");
        podRewards.createCampaign(
            address(0),
            1000,
            100,
            7 days,
            [uint256(50), 100, 150, 200]
        );
    }

    // ============ Reward Claiming Tests ============

    function testClaimRewards() public {
        // Setup campaign
        uint256 totalPool = 10000 * 10**18;
        uint256 rewardPerPoD = 100 * 10**18;
        memeToken.approve(address(podRewards), totalPool);

        uint256 campaignId = podRewards.createCampaign(
            address(memeToken),
            totalPool,
            rewardPerPoD,
            7 days,
            [uint256(50), 100, 150, 200]
        );

        // Give user1 PoD Score (10 points = Newbie tier)
        bytes32 hash = keccak256("result");
        podScore.recordMission(user1, keccak256("EASY-001"), 10, hash);

        // User1 claims rewards
        vm.prank(user1);
        podRewards.claimRewards(campaignId);

        // Check reward (10 PoD * 100 tokens * 1.0x multiplier)
        uint256 expectedReward = 10 * 100 * 10**18 * 100 / 100; // 1000 tokens
        assertEq(memeToken.balanceOf(user1), expectedReward);
    }

    function testTierMultipliers() public {
        uint256 totalPool = 100000 * 10**18;
        uint256 rewardPerPoD = 100 * 10**18;
        memeToken.approve(address(podRewards), totalPool);

        uint256 campaignId = podRewards.createCampaign(
            address(memeToken),
            totalPool,
            rewardPerPoD,
            7 days,
            [uint256(50), 100, 150, 200]
        );

        bytes32 hash = keccak256("result");

        // Tourist (4 points) - 0.5x multiplier
        podScore.recordMission(user1, keccak256("M1"), 4, hash);
        vm.prank(user1);
        podRewards.claimRewards(campaignId);
        uint256 expectedTourist = 4 * 100 * 10**18 * 50 / 100; // 200 tokens
        assertEq(memeToken.balanceOf(user1), expectedTourist);

        // Hardcore (25 points) - 1.5x multiplier
        podScore.recordMission(user2, keccak256("M2"), 25, hash);
        vm.prank(user2);
        podRewards.claimRewards(campaignId);
        uint256 expectedHardcore = 25 * 100 * 10**18 * 150 / 100; // 3750 tokens
        assertEq(memeToken.balanceOf(user2), expectedHardcore);
    }

    function testCannotClaimWithLowPoD() public {
        memeToken.approve(address(podRewards), 10000 * 10**18);
        uint256 campaignId = podRewards.createCampaign(
            address(memeToken),
            10000 * 10**18,
            100 * 10**18,
            7 days,
            [uint256(50), 100, 150, 200]
        );

        // User1 has only 3 PoD (below minimum of 5)
        bytes32 hash = keccak256("result");
        podScore.recordMission(user1, keccak256("M1"), 3, hash);

        vm.prank(user1);
        vm.expectRevert("PoD Score too low");
        podRewards.claimRewards(campaignId);
    }

    function testCannotClaimTwice() public {
        memeToken.approve(address(podRewards), 10000 * 10**18);
        uint256 campaignId = podRewards.createCampaign(
            address(memeToken),
            10000 * 10**18,
            100 * 10**18,
            7 days,
            [uint256(50), 100, 150, 200]
        );

        bytes32 hash = keccak256("result");
        podScore.recordMission(user1, keccak256("M1"), 10, hash);

        vm.prank(user1);
        podRewards.claimRewards(campaignId);

        vm.prank(user1);
        vm.expectRevert("Already claimed");
        podRewards.claimRewards(campaignId);
    }

    // ============ Campaign Management Tests ============

    function testEndCampaign() public {
        memeToken.approve(address(podRewards), 10000 * 10**18);
        uint256 campaignId = podRewards.createCampaign(
            address(memeToken),
            10000 * 10**18,
            100 * 10**18,
            7 days,
            [uint256(50), 100, 150, 200]
        );

        uint256 balanceBefore = memeToken.balanceOf(owner);

        podRewards.endCampaign(campaignId);

        PoDRewards.RewardCampaign memory campaign = podRewards.getCampaign(campaignId);
        assertFalse(campaign.isActive);
        assertEq(campaign.remainingRewards, 0);

        // Tokens returned to owner
        assertEq(memeToken.balanceOf(owner), balanceBefore + 10000 * 10**18);
    }

    function testCannotClaimFromInactiveCampaign() public {
        memeToken.approve(address(podRewards), 10000 * 10**18);
        uint256 campaignId = podRewards.createCampaign(
            address(memeToken),
            10000 * 10**18,
            100 * 10**18,
            7 days,
            [uint256(50), 100, 150, 200]
        );

        podRewards.endCampaign(campaignId);

        bytes32 hash = keccak256("result");
        podScore.recordMission(user1, keccak256("M1"), 10, hash);

        vm.prank(user1);
        vm.expectRevert("Campaign not active");
        podRewards.claimRewards(campaignId);
    }

    // ============ View Function Tests ============

    function testCalculatePotentialReward() public {
        memeToken.approve(address(podRewards), 10000 * 10**18);
        uint256 campaignId = podRewards.createCampaign(
            address(memeToken),
            10000 * 10**18,
            100 * 10**18,
            7 days,
            [uint256(50), 100, 150, 200]
        );

        bytes32 hash = keccak256("result");
        podScore.recordMission(user1, keccak256("M1"), 25, hash); // Hardcore tier

        uint256 potential = podRewards.calculatePotentialReward(campaignId, user1);
        uint256 expected = 25 * 100 * 10**18 * 150 / 100; // 3750 tokens

        assertEq(potential, expected);
    }

    function testIsEligible() public {
        memeToken.approve(address(podRewards), 10000 * 10**18);
        uint256 campaignId = podRewards.createCampaign(
            address(memeToken),
            10000 * 10**18,
            100 * 10**18,
            7 days,
            [uint256(50), 100, 150, 200]
        );

        bytes32 hash = keccak256("result");

        // User with enough PoD
        podScore.recordMission(user1, keccak256("M1"), 10, hash);
        assertTrue(podRewards.isEligible(campaignId, user1));

        // User with low PoD
        podScore.recordMission(user2, keccak256("M2"), 3, hash);
        assertFalse(podRewards.isEligible(campaignId, user2));
    }

    // ============ Admin Function Tests ============

    function testSetMinimumPoDScore() public {
        podRewards.setMinimumPoDScore(10);
        assertEq(podRewards.minimumPoDScore(), 10);
    }

    function testOnlyOwnerCanCreateCampaign() public {
        vm.prank(user1);
        vm.expectRevert();
        podRewards.createCampaign(
            address(memeToken),
            1000,
            100,
            7 days,
            [uint256(50), 100, 150, 200]
        );
    }
}
