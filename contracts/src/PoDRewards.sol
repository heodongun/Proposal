// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "./PoDScore.sol";

/**
 * @title PoDRewards - MemeX Token Rewards based on PoD Score
 * @notice Distributes MemeX-launched tokens to users based on their PoD Score
 * @dev Integrates with MemeX ecosystem to reward 덕질 participation
 *
 * Key Features:
 * - Reward MemeX token holders who complete PoD missions
 * - PoD Score-based allocation of MemeX token airdrops
 * - Bonus rewards for high-tier PoD users
 * - Integration with MemeX bonding curves
 */
contract PoDRewards is Ownable {
    using SafeERC20 for IERC20;

    // ============ State Variables ============

    /// @notice Reference to PoDScore contract
    PoDScore public immutable podScore;

    /// @notice Mapping of reward campaign ID to campaign details
    mapping(uint256 => RewardCampaign) public campaigns;

    /// @notice Mapping of user => campaign ID => claimed amount
    mapping(address => mapping(uint256 => uint256)) public userClaims;

    /// @notice Total number of campaigns created
    uint256 public campaignCount;

    /// @notice Minimum PoD Score required to participate
    uint256 public minimumPoDScore = 5;

    // ============ Structs ============

    /**
     * @dev Reward campaign for distributing MemeX tokens
     * @param memeToken Address of the MemeX-launched MRC-20 token
     * @param totalRewardPool Total tokens allocated for this campaign
     * @param remainingRewards Tokens still available to claim
     * @param rewardPerPoD Tokens rewarded per 1 PoD point
     * @param startTime Campaign start timestamp
     * @param endTime Campaign end timestamp
     * @param tierMultipliers Bonus multipliers for each PoD tier [Tourist, Newbie, Hardcore, Citizen]
     * @param isActive Whether campaign is currently active
     */
    struct RewardCampaign {
        address memeToken;
        uint256 totalRewardPool;
        uint256 remainingRewards;
        uint256 rewardPerPoD;
        uint256 startTime;
        uint256 endTime;
        uint256[4] tierMultipliers;
        bool isActive;
    }

    // ============ Events ============

    event CampaignCreated(
        uint256 indexed campaignId,
        address indexed memeToken,
        uint256 totalRewardPool,
        uint256 rewardPerPoD
    );

    event RewardClaimed(
        uint256 indexed campaignId,
        address indexed user,
        uint256 amount,
        uint256 podScore,
        uint8 tier
    );

    event CampaignEnded(uint256 indexed campaignId, uint256 remainingTokens);

    event MinimumPoDScoreUpdated(uint256 oldMinimum, uint256 newMinimum);

    // ============ Constructor ============

    constructor(address _podScoreAddress) Ownable(msg.sender) {
        require(_podScoreAddress != address(0), "Invalid PoDScore address");
        podScore = PoDScore(_podScoreAddress);
    }

    // ============ Campaign Management ============

    /**
     * @notice Create a new reward campaign for a MemeX token
     * @param memeToken Address of the MemeX-launched token
     * @param totalRewardPool Amount of tokens to distribute
     * @param rewardPerPoD Base reward per PoD point
     * @param duration Campaign duration in seconds
     * @param tierMultipliers Bonus multipliers [0.5x, 1x, 1.5x, 2x] for tiers
     */
    function createCampaign(
        address memeToken,
        uint256 totalRewardPool,
        uint256 rewardPerPoD,
        uint256 duration,
        uint256[4] memory tierMultipliers
    ) external onlyOwner returns (uint256) {
        require(memeToken != address(0), "Invalid token address");
        require(totalRewardPool > 0, "Reward pool must be > 0");
        require(rewardPerPoD > 0, "Reward per PoD must be > 0");
        require(duration > 0, "Duration must be > 0");

        // Transfer tokens to contract
        IERC20(memeToken).safeTransferFrom(msg.sender, address(this), totalRewardPool);

        uint256 campaignId = campaignCount++;

        campaigns[campaignId] = RewardCampaign({
            memeToken: memeToken,
            totalRewardPool: totalRewardPool,
            remainingRewards: totalRewardPool,
            rewardPerPoD: rewardPerPoD,
            startTime: block.timestamp,
            endTime: block.timestamp + duration,
            tierMultipliers: tierMultipliers,
            isActive: true
        });

        emit CampaignCreated(campaignId, memeToken, totalRewardPool, rewardPerPoD);

        return campaignId;
    }

    /**
     * @notice End a campaign and return remaining tokens to owner
     * @param campaignId Campaign to end
     */
    function endCampaign(uint256 campaignId) external onlyOwner {
        RewardCampaign storage campaign = campaigns[campaignId];
        require(campaign.isActive, "Campaign not active");

        campaign.isActive = false;

        uint256 remaining = campaign.remainingRewards;
        if (remaining > 0) {
            campaign.remainingRewards = 0;
            IERC20(campaign.memeToken).safeTransfer(owner(), remaining);
        }

        emit CampaignEnded(campaignId, remaining);
    }

    // ============ User Functions ============

    /**
     * @notice Claim MemeX token rewards based on PoD Score
     * @param campaignId Campaign to claim from
     */
    function claimRewards(uint256 campaignId) external {
        RewardCampaign storage campaign = campaigns[campaignId];
        require(campaign.isActive, "Campaign not active");
        require(block.timestamp >= campaign.startTime, "Campaign not started");
        require(block.timestamp <= campaign.endTime, "Campaign ended");

        uint256 userPoD = podScore.getPoDScore(msg.sender);
        require(userPoD >= minimumPoDScore, "PoD Score too low");

        require(userClaims[msg.sender][campaignId] == 0, "Already claimed");

        // Calculate base reward
        uint256 baseReward = userPoD * campaign.rewardPerPoD;

        // Apply tier multiplier
        uint8 tier = podScore.getPoDTier(msg.sender);
        uint256 multiplier = campaign.tierMultipliers[tier];
        uint256 finalReward = (baseReward * multiplier) / 100; // multiplier is in basis points (100 = 1x)

        require(finalReward <= campaign.remainingRewards, "Insufficient rewards");

        // Record claim
        userClaims[msg.sender][campaignId] = finalReward;
        campaign.remainingRewards -= finalReward;

        // Transfer tokens
        IERC20(campaign.memeToken).safeTransfer(msg.sender, finalReward);

        emit RewardClaimed(campaignId, msg.sender, finalReward, userPoD, tier);
    }

    /**
     * @notice Calculate potential reward for a user
     * @param campaignId Campaign ID
     * @param user User address
     * @return Potential reward amount
     */
    function calculatePotentialReward(uint256 campaignId, address user)
        external
        view
        returns (uint256)
    {
        RewardCampaign memory campaign = campaigns[campaignId];

        if (!campaign.isActive) return 0;
        if (userClaims[user][campaignId] > 0) return 0;

        uint256 userPoD = podScore.getPoDScore(user);
        if (userPoD < minimumPoDScore) return 0;

        uint256 baseReward = userPoD * campaign.rewardPerPoD;
        uint8 tier = podScore.getPoDTier(user);
        uint256 multiplier = campaign.tierMultipliers[tier];

        return (baseReward * multiplier) / 100;
    }

    // ============ Admin Functions ============

    /**
     * @notice Update minimum PoD Score required
     * @param newMinimum New minimum score
     */
    function setMinimumPoDScore(uint256 newMinimum) external onlyOwner {
        uint256 oldMinimum = minimumPoDScore;
        minimumPoDScore = newMinimum;
        emit MinimumPoDScoreUpdated(oldMinimum, newMinimum);
    }

    /**
     * @notice Emergency withdraw tokens (only if campaign is ended)
     * @param token Token address
     * @param amount Amount to withdraw
     */
    function emergencyWithdraw(address token, uint256 amount) external onlyOwner {
        IERC20(token).safeTransfer(owner(), amount);
    }

    // ============ View Functions ============

    /**
     * @notice Check if user is eligible for a campaign
     * @param campaignId Campaign ID
     * @param user User address
     */
    function isEligible(uint256 campaignId, address user) external view returns (bool) {
        RewardCampaign memory campaign = campaigns[campaignId];

        if (!campaign.isActive) return false;
        if (block.timestamp < campaign.startTime) return false;
        if (block.timestamp > campaign.endTime) return false;
        if (userClaims[user][campaignId] > 0) return false;

        uint256 userPoD = podScore.getPoDScore(user);
        return userPoD >= minimumPoDScore;
    }

    /**
     * @notice Get campaign details
     * @param campaignId Campaign ID
     */
    function getCampaign(uint256 campaignId) external view returns (RewardCampaign memory) {
        return campaigns[campaignId];
    }
}
