// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "./PoDScore.sol";
import "./interfaces/IMemeXFactory.sol";

/**
 * @title PoDMemeXIntegration
 * @notice Integration layer between Proof-of-덕후 and MemeX Platform
 * @dev Provides PoD-based benefits for MemeX users:
 *      - Discounts on bonding curve purchases
 *      - Priority access to new token launches
 *      - Bonus tokens for high PoD scores
 *      - Whitelist management for MemeX campaigns
 *
 * This contract acts as a middleware between:
 * - PoDScore (tracks user's 덕질 participation)
 * - MemeX Factory/BondingCurve (token launchpad)
 * - Token creators (who want PoD-gated launches)
 */
contract PoDMemeXIntegration is Ownable {

    // ============ State Variables ============

    /// @notice Reference to PoDScore contract
    PoDScore public immutable podScore;

    /// @notice Reference to MemeX Factory
    IMemeXFactory public memeXFactory;

    /// @notice Mapping of bonding curve => PoD benefits configuration
    mapping(address => PoDBenefits) public bondingCurveBenefits;

    /// @notice Mapping of bonding curve => user => has claimed bonus
    mapping(address => mapping(address => bool)) public hasClaimed BonusTokens;

    /// @notice Default discount basis points (100 = 1%)
    uint256 public constant BASE_DISCOUNT_BPS = 100;

    // ============ Structs ============

    /**
     * @dev PoD-based benefits for a specific MemeX token
     * @param enabled Whether PoD benefits are active
     * @param minPoDScore Minimum PoD required to participate
     * @param discountBps Discount in basis points (10000 = 100%)
     * @param tierDiscounts Additional discounts per tier [Tourist, Newbie, Hardcore, Citizen]
     * @param bonusTokensPerPoD Bonus tokens per PoD point (one-time claim)
     * @param maxBonusTokens Maximum bonus tokens per user
     */
    struct PoDBenefits {
        bool enabled;
        uint256 minPoDScore;
        uint256 discountBps;
        uint256[4] tierDiscounts;
        uint256 bonusTokensPerPoD;
        uint256 maxBonusTokens;
    }

    // ============ Events ============

    event PoDBenefitsConfigured(
        address indexed bondingCurve,
        uint256 minPoDScore,
        uint256 discountBps
    );

    event DiscountApplied(
        address indexed user,
        address indexed bondingCurve,
        uint256 originalPrice,
        uint256 discountedPrice,
        uint256 podScore
    );

    event BonusTokensClaimed(
        address indexed user,
        address indexed bondingCurve,
        uint256 amount,
        uint256 podScore
    );

    event MemeXFactoryUpdated(address indexed oldFactory, address indexed newFactory);

    // ============ Constructor ============

    constructor(address _podScoreAddress, address _memeXFactory) Ownable(msg.sender) {
        require(_podScoreAddress != address(0), "Invalid PoDScore address");
        require(_memeXFactory != address(0), "Invalid MemeX Factory address");

        podScore = PoDScore(_podScoreAddress);
        memeXFactory = IMemeXFactory(_memeXFactory);
    }

    // ============ Configuration Functions ============

    /**
     * @notice Configure PoD benefits for a bonding curve
     * @param bondingCurve Address of MemeX bonding curve
     * @param minPoDScore Minimum PoD score required
     * @param discountBps Base discount in basis points
     * @param tierDiscounts Additional discounts per tier
     * @param bonusTokensPerPoD Bonus tokens per PoD point
     * @param maxBonusTokens Max bonus tokens per user
     */
    function configurePoDBenefits(
        address bondingCurve,
        uint256 minPoDScore,
        uint256 discountBps,
        uint256[4] memory tierDiscounts,
        uint256 bonusTokensPerPoD,
        uint256 maxBonusTokens
    ) external onlyOwner {
        require(bondingCurve != address(0), "Invalid bonding curve");
        require(discountBps <= 5000, "Discount too high (max 50%)");

        bondingCurveBenefits[bondingCurve] = PoDBenefits({
            enabled: true,
            minPoDScore: minPoDScore,
            discountBps: discountBps,
            tierDiscounts: tierDiscounts,
            bonusTokensPerPoD: bonusTokensPerPoD,
            maxBonusTokens: maxBonusTokens
        });

        emit PoDBenefitsConfigured(bondingCurve, minPoDScore, discountBps);
    }

    /**
     * @notice Update MemeX Factory address
     * @param newFactory New factory address
     */
    function updateMemeXFactory(address newFactory) external onlyOwner {
        require(newFactory != address(0), "Invalid factory address");
        address oldFactory = address(memeXFactory);
        memeXFactory = IMemeXFactory(newFactory);
        emit MemeXFactoryUpdated(oldFactory, newFactory);
    }

    // ============ User Functions ============

    /**
     * @notice Buy tokens from bonding curve with PoD discount
     * @param bondingCurve Address of bonding curve
     * @param minTokensOut Minimum tokens to receive
     * @return tokensOut Tokens received
     */
    function buyWithPoDDiscount(
        address bondingCurve,
        uint256 minTokensOut
    ) external payable returns (uint256 tokensOut) {
        PoDBenefits memory benefits = bondingCurveBenefits[bondingCurve];
        require(benefits.enabled, "PoD benefits not enabled");

        uint256 userPoD = podScore.getPoDScore(msg.sender);
        require(userPoD >= benefits.minPoDScore, "PoD Score too low");

        // Calculate discount
        uint8 tier = podScore.getPoDTier(msg.sender);
        uint256 totalDiscountBps = benefits.discountBps + benefits.tierDiscounts[tier];

        // Apply discount to purchase
        uint256 discountedAmount = (msg.value * (10000 - totalDiscountBps)) / 10000;
        uint256 refund = msg.value - discountedAmount;

        // Buy from bonding curve
        IBondingCurve curve = IBondingCurve(bondingCurve);
        tokensOut = curve.buy{value: discountedAmount}(minTokensOut);

        // Refund discount amount
        if (refund > 0) {
            payable(msg.sender).transfer(refund);
        }

        emit DiscountApplied(msg.sender, bondingCurve, msg.value, discountedAmount, userPoD);

        return tokensOut;
    }

    /**
     * @notice Claim one-time bonus tokens based on PoD Score
     * @param bondingCurve Address of bonding curve
     */
    function claimBonusTokens(address bondingCurve) external {
        PoDBenefits memory benefits = bondingCurveBenefits[bondingCurve];
        require(benefits.enabled, "PoD benefits not enabled");
        require(benefits.bonusTokensPerPoD > 0, "No bonus tokens configured");

        require(!hasClaimedBonusTokens[bondingCurve][msg.sender], "Already claimed");

        uint256 userPoD = podScore.getPoDScore(msg.sender);
        require(userPoD >= benefits.minPoDScore, "PoD Score too low");

        // Calculate bonus
        uint256 bonusAmount = userPoD * benefits.bonusTokensPerPoD;
        if (bonusAmount > benefits.maxBonusTokens) {
            bonusAmount = benefits.maxBonusTokens;
        }

        // Mark as claimed
        hasClaimedBonusTokens[bondingCurve][msg.sender] = true;

        // Transfer bonus tokens
        address token = IBondingCurve(bondingCurve).token();
        IERC20(token).transfer(msg.sender, bonusAmount);

        emit BonusTokensClaimed(msg.sender, bondingCurve, bonusAmount, userPoD);
    }

    // ============ View Functions ============

    /**
     * @notice Check if user is eligible for PoD benefits
     * @param bondingCurve Bonding curve address
     * @param user User address
     * @return eligible True if eligible
     * @return discount Discount percentage in basis points
     */
    function checkEligibility(address bondingCurve, address user)
        external
        view
        returns (bool eligible, uint256 discount)
    {
        PoDBenefits memory benefits = bondingCurveBenefits[bondingCurve];

        if (!benefits.enabled) return (false, 0);

        uint256 userPoD = podScore.getPoDScore(user);
        if (userPoD < benefits.minPoDScore) return (false, 0);

        uint8 tier = podScore.getPoDTier(user);
        discount = benefits.discountBps + benefits.tierDiscounts[tier];

        return (true, discount);
    }

    /**
     * @notice Calculate potential bonus tokens for user
     * @param bondingCurve Bonding curve address
     * @param user User address
     * @return bonus Potential bonus amount
     */
    function calculateBonusTokens(address bondingCurve, address user)
        external
        view
        returns (uint256 bonus)
    {
        PoDBenefits memory benefits = bondingCurveBenefits[bondingCurve];

        if (!benefits.enabled) return 0;
        if (hasClaimedBonusTokens[bondingCurve][user]) return 0;

        uint256 userPoD = podScore.getPoDScore(user);
        if (userPoD < benefits.minPoDScore) return 0;

        bonus = userPoD * benefits.bonusTokensPerPoD;
        if (bonus > benefits.maxBonusTokens) {
            bonus = benefits.maxBonusTokens;
        }

        return bonus;
    }

    /**
     * @notice Get PoD benefits configuration for bonding curve
     * @param bondingCurve Bonding curve address
     */
    function getBenefits(address bondingCurve) external view returns (PoDBenefits memory) {
        return bondingCurveBenefits[bondingCurve];
    }

    // ============ Receive ETH ============

    receive() external payable {}
}
