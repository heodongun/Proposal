/**
 * PoDScore Contract Configuration and ABI
 */

export const PODSCORE_ABI = [
  {
    type: 'function',
    name: 'getPoDScore',
    stateMutability: 'view',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'getMissionCount',
    stateMutability: 'view',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'getPoDTier',
    stateMutability: 'view',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [{ name: '', type: 'uint8' }],
  },
  {
    type: 'function',
    name: 'getAllMissionRecords',
    stateMutability: 'view',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [
      {
        name: '',
        type: 'tuple[]',
        components: [
          { name: 'missionId', type: 'bytes32' },
          { name: 'resultHash', type: 'bytes32' },
          { name: 'scoreDelta', type: 'int16' },
          { name: 'timestamp', type: 'uint64' },
        ],
      },
    ],
  },
  {
    type: 'function',
    name: 'recordMission',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'user', type: 'address' },
      { name: 'missionId', type: 'bytes32' },
      { name: 'scoreDelta', type: 'int16' },
      { name: 'resultHash', type: 'bytes32' },
    ],
    outputs: [],
  },
  {
    type: 'event',
    name: 'MissionRecorded',
    inputs: [
      { name: 'user', type: 'address', indexed: true },
      { name: 'missionId', type: 'bytes32', indexed: true },
      { name: 'scoreDelta', type: 'int16', indexed: false },
      { name: 'resultHash', type: 'bytes32', indexed: false },
      { name: 'timestamp', type: 'uint64', indexed: false },
      { name: 'newScore', type: 'uint256', indexed: false },
    ],
  },
] as const;

export const PODSCORE_CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_PODSCORE_CONTRACT_ADDRESS ||
  '0x0000000000000000000000000000000000000000') as `0x${string}`;

/**
 * PoD Tier mapping
 */
export const POD_TIERS = {
  0: { name: 'Tourist', emoji: '🗺️', color: 'gray' },
  1: { name: 'Newbie', emoji: '🌱', color: 'green' },
  2: { name: 'Hardcore', emoji: '🔥', color: 'orange' },
  3: { name: 'Citizen', emoji: '👑', color: 'purple' },
} as const;

export function getTierInfo(tier: number) {
  return POD_TIERS[tier as keyof typeof POD_TIERS] || POD_TIERS[0];
}
