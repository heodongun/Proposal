// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/PoDScore.sol";

contract PoDScoreTest is Test {
    PoDScore public podScore;
    address public owner;
    address public user1;
    address public user2;

    bytes32 constant MISSION_EASY = keccak256("EASY-001");
    bytes32 constant MISSION_NORMAL = keccak256("NORMAL-001");
    bytes32 constant MISSION_HARD = keccak256("HARD-001");

    event MissionRecorded(
        address indexed user,
        bytes32 indexed missionId,
        int16 scoreDelta,
        bytes32 resultHash,
        uint64 timestamp,
        uint256 newScore
    );

    function setUp() public {
        owner = address(this);
        user1 = address(0x1);
        user2 = address(0x2);

        podScore = new PoDScore();
    }

    // ============ Basic Functionality Tests ============

    function testInitialState() public {
        assertEq(podScore.getPoDScore(user1), 0);
        assertEq(podScore.getMissionCount(user1), 0);
        assertEq(podScore.totalMissionsRecorded(), 0);
    }

    function testRecordMission() public {
        bytes32 resultHash = keccak256("result_data");

        vm.expectEmit(true, true, false, true);
        emit MissionRecorded(user1, MISSION_EASY, 1, resultHash, uint64(block.timestamp), 1);

        podScore.recordMission(user1, MISSION_EASY, 1, resultHash);

        assertEq(podScore.getPoDScore(user1), 1);
        assertEq(podScore.getMissionCount(user1), 1);
        assertEq(podScore.totalMissionsRecorded(), 1);
    }

    function testMultipleMissions() public {
        bytes32 hash1 = keccak256("result1");
        bytes32 hash2 = keccak256("result2");
        bytes32 hash3 = keccak256("result3");

        podScore.recordMission(user1, MISSION_EASY, 1, hash1);
        podScore.recordMission(user1, MISSION_NORMAL, 2, hash2);
        podScore.recordMission(user1, MISSION_HARD, 3, hash3);

        assertEq(podScore.getPoDScore(user1), 6);
        assertEq(podScore.getMissionCount(user1), 3);
    }

    function testMultipleUsers() public {
        bytes32 hash1 = keccak256("user1_result");
        bytes32 hash2 = keccak256("user2_result");

        podScore.recordMission(user1, MISSION_EASY, 1, hash1);
        podScore.recordMission(user2, MISSION_HARD, 3, hash2);

        assertEq(podScore.getPoDScore(user1), 1);
        assertEq(podScore.getPoDScore(user2), 3);
        assertEq(podScore.totalMissionsRecorded(), 2);
    }

    // ============ Penalty Tests ============

    function testNegativeScoreDelta() public {
        bytes32 hash1 = keccak256("result1");
        bytes32 hash2 = keccak256("result2");

        // Give user some score first
        podScore.recordMission(user1, MISSION_HARD, 5, hash1);
        assertEq(podScore.getPoDScore(user1), 5);

        // Apply penalty
        podScore.recordMission(user1, MISSION_EASY, -2, hash2);
        assertEq(podScore.getPoDScore(user1), 3);
    }

    function testPenaltyDoesNotGoBelowZero() public {
        bytes32 hash1 = keccak256("result1");
        bytes32 hash2 = keccak256("result2");

        // Give user small score
        podScore.recordMission(user1, MISSION_EASY, 2, hash1);
        assertEq(podScore.getPoDScore(user1), 2);

        // Apply large penalty
        podScore.recordMission(user1, MISSION_EASY, -10, hash2);
        assertEq(podScore.getPoDScore(user1), 0); // Should floor at 0
    }

    // ============ Mission Record Tests ============

    function testGetMissionRecord() public {
        bytes32 resultHash = keccak256("result_data");

        podScore.recordMission(user1, MISSION_NORMAL, 2, resultHash);

        PoDScore.MissionRecord memory record = podScore.getMissionRecord(user1, 0);

        assertEq(record.missionId, MISSION_NORMAL);
        assertEq(record.resultHash, resultHash);
        assertEq(record.scoreDelta, 2);
        assertEq(record.timestamp, block.timestamp);
    }

    function testGetAllMissionRecords() public {
        bytes32 hash1 = keccak256("result1");
        bytes32 hash2 = keccak256("result2");

        podScore.recordMission(user1, MISSION_EASY, 1, hash1);
        podScore.recordMission(user1, MISSION_NORMAL, 2, hash2);

        PoDScore.MissionRecord[] memory records = podScore.getAllMissionRecords(user1);

        assertEq(records.length, 2);
        assertEq(records[0].scoreDelta, 1);
        assertEq(records[1].scoreDelta, 2);
    }

    // ============ Tier Tests ============

    function testGetPoDTier() public {
        bytes32 hash = keccak256("result");

        // Tourist (0)
        assertEq(podScore.getPoDTier(user1), 0);

        // Newbie (5-19)
        podScore.recordMission(user1, MISSION_HARD, 5, hash);
        assertEq(podScore.getPoDTier(user1), 1);

        // Hardcore (20-49)
        podScore.recordMission(user1, MISSION_HARD, 15, hash);
        assertEq(podScore.getPoDTier(user1), 2);

        // Citizen (50+)
        podScore.recordMission(user1, MISSION_HARD, 30, hash);
        assertEq(podScore.getPoDTier(user1), 3);
    }

    // ============ Access Control Tests ============

    function testOnlyOwnerCanRecordMission() public {
        bytes32 hash = keccak256("result");

        vm.prank(user1);
        vm.expectRevert();
        podScore.recordMission(user2, MISSION_EASY, 1, hash);
    }

    // ============ Input Validation Tests ============

    function testCannotRecordWithZeroAddress() public {
        bytes32 hash = keccak256("result");

        vm.expectRevert("PoDScore: Invalid user address");
        podScore.recordMission(address(0), MISSION_EASY, 1, hash);
    }

    function testCannotRecordWithZeroHash() public {
        vm.expectRevert("PoDScore: Invalid result hash");
        podScore.recordMission(user1, MISSION_EASY, 1, bytes32(0));
    }

    function testGetMissionRecordOutOfBounds() public {
        vm.expectRevert("PoDScore: Index out of bounds");
        podScore.getMissionRecord(user1, 0);
    }

    // ============ Fuzz Tests ============

    function testFuzzScoreAccumulation(uint8 missionCount) public {
        vm.assume(missionCount > 0 && missionCount <= 100);

        bytes32 hash = keccak256("fuzz_result");
        uint256 expectedScore = 0;

        for (uint8 i = 0; i < missionCount; i++) {
            int16 score = 1;
            podScore.recordMission(user1, MISSION_EASY, score, hash);
            expectedScore += uint256(int256(score));
        }

        assertEq(podScore.getPoDScore(user1), expectedScore);
        assertEq(podScore.getMissionCount(user1), missionCount);
    }

    function testFuzzMultipleUsers(address[] calldata users) public {
        vm.assume(users.length > 0 && users.length <= 50);

        bytes32 hash = keccak256("multi_user_fuzz");

        for (uint256 i = 0; i < users.length; i++) {
            if (users[i] == address(0)) continue;

            podScore.recordMission(users[i], MISSION_EASY, 1, hash);
            assertEq(podScore.getPoDScore(users[i]), 1);
        }
    }
}
