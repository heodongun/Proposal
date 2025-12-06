// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title PoDScore - Proof-of-덕후 (Proof-of-Human by 덕질 Mission)
 * @notice Decentralized Proof-of-Human protocol that enables users to prove humanity
 *         through creative missions instead of personal data
 * @dev This contract manages PoD scores based on mission completion
 *      without storing personal information or original images on-chain
 */
contract PoDScore is Ownable {

    // ============ Structs ============

    /**
     * @dev Record of a completed mission
     * @param missionId Unique identifier for the mission type
     * @param resultHash Keccak256 hash of off-chain result (image URL + metadata)
     * @param scoreDelta Score change from this mission (can be negative for penalties)
     * @param timestamp When the mission was recorded
     */
    struct MissionRecord {
        bytes32 missionId;
        bytes32 resultHash;
        int16 scoreDelta;
        uint64 timestamp;
    }

    // ============ State Variables ============

    /// @notice Mapping of user address to their total PoD score
    mapping(address => uint256) public podScore;

    /// @notice Optional: Mapping of user address to array of their mission records
    /// @dev Gas consideration: Storing full history is expensive, consider using events + indexer
    mapping(address => MissionRecord[]) private missionHistory;

    /// @notice Total number of missions recorded globally
    uint256 public totalMissionsRecorded;

    // ============ Events ============

    /**
     * @notice Emitted when a mission is successfully recorded
     * @param user Address of the user who completed the mission
     * @param missionId Unique identifier for the mission
     * @param scoreDelta Score change from this mission
     * @param resultHash Hash of the off-chain result
     * @param timestamp When the mission was recorded
     * @param newScore User's total score after this mission
     */
    event MissionRecorded(
        address indexed user,
        bytes32 indexed missionId,
        int16 scoreDelta,
        bytes32 resultHash,
        uint64 timestamp,
        uint256 newScore
    );

    /**
     * @notice Emitted when a verifier role is granted (future enhancement)
     * @param verifier Address of the new verifier
     */
    event VerifierAdded(address indexed verifier);

    // ============ Constructor ============

    constructor() Ownable(msg.sender) {
        // Contract deployer is the initial owner with full control
    }

    // ============ Core Functions ============

    /**
     * @notice Record a completed mission and update user's PoD score
     * @dev Only owner can call this in MVP. Future: Use AccessControl for multiple verifiers
     * @param user Address of the user who completed the mission
     * @param missionId Unique identifier for the mission type
     * @param scoreDelta Score change (positive for completion, negative for penalties)
     * @param resultHash Keccak256 hash of off-chain result data
     */
    function recordMission(
        address user,
        bytes32 missionId,
        int16 scoreDelta,
        bytes32 resultHash
    ) external onlyOwner {
        require(user != address(0), "PoDScore: Invalid user address");
        require(resultHash != bytes32(0), "PoDScore: Invalid result hash");

        // Update score (handle negative deltas for penalties)
        if (scoreDelta >= 0) {
            podScore[user] += uint256(int256(scoreDelta));
        } else {
            uint256 penalty = uint256(int256(-scoreDelta));
            if (podScore[user] >= penalty) {
                podScore[user] -= penalty;
            } else {
                podScore[user] = 0; // Floor at 0, don't go negative
            }
        }

        // Store mission record
        MissionRecord memory record = MissionRecord({
            missionId: missionId,
            resultHash: resultHash,
            scoreDelta: scoreDelta,
            timestamp: uint64(block.timestamp)
        });

        missionHistory[user].push(record);
        totalMissionsRecorded++;

        // Emit event for off-chain indexing
        emit MissionRecorded(
            user,
            missionId,
            scoreDelta,
            resultHash,
            uint64(block.timestamp),
            podScore[user]
        );
    }

    // ============ View Functions ============

    /**
     * @notice Get the total PoD score for a user
     * @dev This is the main function for external dApps (MemeX, SocialFi) to query
     * @param user Address to query
     * @return Total PoD score
     */
    function getPoDScore(address user) external view returns (uint256) {
        return podScore[user];
    }

    /**
     * @notice Get the number of missions a user has completed
     * @param user Address to query
     * @return Number of missions in history
     */
    function getMissionCount(address user) external view returns (uint256) {
        return missionHistory[user].length;
    }

    /**
     * @notice Get a specific mission record for a user
     * @param user Address to query
     * @param index Index in the user's mission history
     * @return Mission record at that index
     */
    function getMissionRecord(address user, uint256 index)
        external
        view
        returns (MissionRecord memory)
    {
        require(index < missionHistory[user].length, "PoDScore: Index out of bounds");
        return missionHistory[user][index];
    }

    /**
     * @notice Get all mission records for a user
     * @dev Warning: This can be gas-intensive for users with many missions
     * @param user Address to query
     * @return Array of all mission records
     */
    function getAllMissionRecords(address user)
        external
        view
        returns (MissionRecord[] memory)
    {
        return missionHistory[user];
    }

    /**
     * @notice Get user's PoD tier based on their score
     * @param user Address to query
     * @return tier name (0=Tourist, 1=Newbie, 2=Hardcore, 3=Citizen)
     */
    function getPoDTier(address user) external view returns (uint8) {
        uint256 score = podScore[user];

        if (score >= 50) return 3; // Citizen
        if (score >= 20) return 2; // Hardcore
        if (score >= 5) return 1;  // Newbie
        return 0;                   // Tourist
    }

    // ============ Future Enhancement Notes ============

    /*
     * FUTURE ENHANCEMENT: Multi-Verifier Support
     *
     * Replace Ownable with AccessControl for granular permissions:
     *
     * import "@openzeppelin/contracts/access/AccessControl.sol";
     *
     * bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER_ROLE");
     *
     * constructor() {
     *     _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
     *     _grantRole(VERIFIER_ROLE, msg.sender);
     * }
     *
     * function recordMission(...) external onlyRole(VERIFIER_ROLE) { ... }
     *
     * function addVerifier(address verifier) external onlyRole(DEFAULT_ADMIN_ROLE) {
     *     _grantRole(VERIFIER_ROLE, verifier);
     *     emit VerifierAdded(verifier);
     * }
     *
     * This allows:
     * - MemeX backend to be granted VERIFIER_ROLE
     * - Separate verifier contracts/services
     * - Decentralized verification in the future
     */

    /*
     * FUTURE ENHANCEMENT: Score Decay
     *
     * Add time-based score decay to encourage continued participation:
     *
     * mapping(address => uint64) public lastActivityTime;
     * uint256 public constant DECAY_RATE = 1; // 1 point per 30 days
     * uint256 public constant DECAY_PERIOD = 30 days;
     *
     * function getActiveScore(address user) public view returns (uint256) {
     *     uint256 baseScore = podScore[user];
     *     uint64 lastActivity = lastActivityTime[user];
     *     uint256 timeSinceActivity = block.timestamp - lastActivity;
     *     uint256 decayPeriods = timeSinceActivity / DECAY_PERIOD;
     *     uint256 decay = decayPeriods * DECAY_RATE;
     *
     *     return baseScore > decay ? baseScore - decay : 0;
     * }
     */

    /*
     * FUTURE ENHANCEMENT: Mission Diversity Bonus
     *
     * Track unique mission types completed and award bonuses:
     *
     * mapping(address => mapping(bytes32 => bool)) private completedMissionTypes;
     * mapping(address => uint256) public uniqueMissionsCount;
     *
     * function recordMission(...) external {
     *     ...
     *     if (!completedMissionTypes[user][missionId]) {
     *         completedMissionTypes[user][missionId] = true;
     *         uniqueMissionsCount[user]++;
     *
     *         // Diversity bonus: +1 for every 5 unique missions
     *         if (uniqueMissionsCount[user] % 5 == 0) {
     *             podScore[user] += 1;
     *         }
     *     }
     * }
     */
}
