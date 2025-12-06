/**
 * MemeX Integration Library
 * Interfaces for interacting with MemeX Factory, Bonding Curves, and PoD integration
 */

import { Address, keccak256, toBytes } from 'viem';

// ============ Contract ABIs ============

export const MEMEX_FACTORY_ABI = [
  {
    type: 'function',
    name: 'createToken',
    inputs: [
      { name: 'name', type: 'string' },
      { name: 'symbol', type: 'string' },
      { name: 'uri', type: 'string' },
    ],
    outputs: [
      { name: 'token', type: 'address' },
      { name: 'bondingCurve', type: 'address' },
    ],
  },
  {
    type: 'function',
    name: 'getBondingCurve',
    inputs: [{ name: 'token', type: 'address' }],
    outputs: [{ name: '', type: 'address' }],
  },
] as const;

export const BONDING_CURVE_ABI = [
  {
    type: 'function',
    name: 'buy',
    stateMutability: 'payable',
    inputs: [{ name: 'minTokensOut', type: 'uint256' }],
    outputs: [{ name: 'tokensOut', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'sell',
    inputs: [
      { name: 'tokensIn', type: 'uint256' },
      { name: 'minEthOut', type: 'uint256' },
    ],
    outputs: [{ name: 'ethOut', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'getBuyPrice',
    stateMutability: 'view',
    inputs: [{ name: 'tokensOut', type: 'uint256' }],
    outputs: [{ name: 'ethCost', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'token',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'address' }],
  },
] as const;

export const POD_REWARDS_ABI = [
  {
    type: 'function',
    name: 'claimRewards',
    inputs: [{ name: 'campaignId', type: 'uint256' }],
    outputs: [],
  },
  {
    type: 'function',
    name: 'calculatePotentialReward',
    stateMutability: 'view',
    inputs: [
      { name: 'campaignId', type: 'uint256' },
      { name: 'user', type: 'address' },
    ],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'getCampaign',
    stateMutability: 'view',
    inputs: [{ name: 'campaignId', type: 'uint256' }],
    outputs: [
      {
        name: '',
        type: 'tuple',
        components: [
          { name: 'memeToken', type: 'address' },
          { name: 'totalRewardPool', type: 'uint256' },
          { name: 'remainingRewards', type: 'uint256' },
          { name: 'rewardPerPoD', type: 'uint256' },
          { name: 'startTime', type: 'uint256' },
          { name: 'endTime', type: 'uint256' },
          { name: 'tierMultipliers', type: 'uint256[4]' },
          { name: 'isActive', type: 'bool' },
        ],
      },
    ],
  },
  {
    type: 'event',
    name: 'RewardClaimed',
    inputs: [
      { name: 'campaignId', type: 'uint256', indexed: true },
      { name: 'user', type: 'address', indexed: true },
      { name: 'amount', type: 'uint256' },
      { name: 'podScore', type: 'uint256' },
      { name: 'tier', type: 'uint8' },
    ],
  },
] as const;

export const POD_MEMEX_INTEGRATION_ABI = [
  {
    type: 'function',
    name: 'buyWithPoDDiscount',
    stateMutability: 'payable',
    inputs: [
      { name: 'bondingCurve', type: 'address' },
      { name: 'minTokensOut', type: 'uint256' },
    ],
    outputs: [{ name: 'tokensOut', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'claimBonusTokens',
    inputs: [{ name: 'bondingCurve', type: 'address' }],
    outputs: [],
  },
  {
    type: 'function',
    name: 'checkEligibility',
    stateMutability: 'view',
    inputs: [
      { name: 'bondingCurve', type: 'address' },
      { name: 'user', type: 'address' },
    ],
    outputs: [
      { name: 'eligible', type: 'bool' },
      { name: 'discount', type: 'uint256' },
    ],
  },
  {
    type: 'function',
    name: 'calculateBonusTokens',
    stateMutability: 'view',
    inputs: [
      { name: 'bondingCurve', type: 'address' },
      { name: 'user', type: 'address' },
    ],
    outputs: [{ name: 'bonus', type: 'uint256' }],
  },
] as const;

// ============ Contract Addresses ============

export const MEMEX_CONTRACTS = {
  // These will be populated after deployment
  factory: (process.env.NEXT_PUBLIC_MEMEX_FACTORY_ADDRESS || '0x0000000000000000000000000000000000000000') as Address,
  podRewards: (process.env.NEXT_PUBLIC_POD_REWARDS_ADDRESS || '0x0000000000000000000000000000000000000000') as Address,
  podIntegration: (process.env.NEXT_PUBLIC_POD_INTEGRATION_ADDRESS || '0x0000000000000000000000000000000000000000') as Address,
} as const;

// ============ Types ============

export interface MemeXCampaign {
  id: number;
  memeToken: Address;
  tokenName: string;
  tokenSymbol: string;
  totalRewardPool: bigint;
  remainingRewards: bigint;
  rewardPerPoD: bigint;
  startTime: number;
  endTime: number;
  tierMultipliers: readonly [bigint, bigint, bigint, bigint];
  isActive: boolean;
}

export interface BondingCurveInfo {
  address: Address;
  tokenAddress: Address;
  tokenName: string;
  tokenSymbol: string;
  currentPrice: bigint;
  isMigrated: boolean;
  podBenefitsEnabled: boolean;
  podDiscount: number; // basis points
}

export interface PoDDiscount {
  eligible: boolean;
  discountBps: number;
  discountPercentage: string;
  estimatedSavings: bigint;
}

// ============ Helper Functions ============

/**
 * Format discount from basis points to percentage
 */
export function formatDiscountPercentage(bps: number): string {
  return `${(bps / 100).toFixed(1)}%`;
}

/**
 * Calculate discounted price
 */
export function calculateDiscountedPrice(originalPrice: bigint, discountBps: number): bigint {
  const discount = (originalPrice * BigInt(discountBps)) / 10000n;
  return originalPrice - discount;
}

/**
 * Check if campaign is currently active
 */
export function isCampaignActive(campaign: MemeXCampaign): boolean {
  const now = Math.floor(Date.now() / 1000);
  return campaign.isActive && now >= campaign.startTime && now <= campaign.endTime;
}

/**
 * Calculate time remaining for campaign
 */
export function getCampaignTimeRemaining(campaign: MemeXCampaign): string {
  const now = Math.floor(Date.now() / 1000);
  const remaining = campaign.endTime - now;

  if (remaining <= 0) return 'Ended';

  const days = Math.floor(remaining / 86400);
  const hours = Math.floor((remaining % 86400) / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

/**
 * Format token amount with symbol
 */
export function formatTokenAmount(amount: bigint, decimals: number = 18, symbol: string): string {
  const value = Number(amount) / Math.pow(10, decimals);
  return `${value.toLocaleString()} ${symbol}`;
}
