'use client';

import { useState, useEffect } from 'react';
import { useAccount, useReadContract, useWriteContract } from 'wagmi';
import { MEMEX_CONTRACTS, POD_REWARDS_ABI, formatTokenAmount, getCampaignTimeRemaining } from '@/lib/memexIntegration';
import { PODSCORE_ABI, PODSCORE_CONTRACT_ADDRESS } from '@/lib/contract';

interface Campaign {
  id: number;
  memeToken: string;
  tokenSymbol: string;
  totalRewardPool: bigint;
  remainingRewards: bigint;
  rewardPerPoD: bigint;
  startTime: number;
  endTime: number;
  tierMultipliers: readonly [bigint, bigint, bigint, bigint];
  isActive: boolean;
}

export function MemeXCampaigns() {
  const { address } = useAccount();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const { writeContract } = useWriteContract();

  // Get user's PoD Score
  const { data: podScore } = useReadContract({
    address: PODSCORE_CONTRACT_ADDRESS,
    abi: PODSCORE_ABI,
    functionName: 'getPoDScore',
    args: address ? [address] : undefined,
  });

  // Get user's tier
  const { data: podTier } = useReadContract({
    address: PODSCORE_CONTRACT_ADDRESS,
    abi: PODSCORE_ABI,
    functionName: 'getPoDTier',
    args: address ? [address] : undefined,
  });

  // Load campaigns (in real app, this would come from backend API)
  useEffect(() => {
    // Mock campaigns for demo
    const mockCampaigns: Campaign[] = [
      {
        id: 0,
        memeToken: '0x1234...5678',
        tokenSymbol: 'PEPE',
        totalRewardPool: 1000000n * 10n**18n,
        remainingRewards: 500000n * 10n**18n,
        rewardPerPoD: 100n * 10n**18n,
        startTime: Math.floor(Date.now() / 1000) - 86400,
        endTime: Math.floor(Date.now() / 1000) + 6 * 86400,
        tierMultipliers: [50n, 100n, 150n, 200n],
        isActive: true,
      },
      {
        id: 1,
        memeToken: '0xabcd...ef01',
        tokenSymbol: 'DOGE',
        totalRewardPool: 5000000n * 10n**18n,
        remainingRewards: 3000000n * 10n**18n,
        rewardPerPoD: 200n * 10n**18n,
        startTime: Math.floor(Date.now() / 1000),
        endTime: Math.floor(Date.now() / 1000) + 14 * 86400,
        tierMultipliers: [50n, 100n, 150n, 200n],
        isActive: true,
      },
    ];

    setCampaigns(mockCampaigns);
  }, []);

  const handleClaimRewards = async (campaignId: number) => {
    if (!MEMEX_CONTRACTS.podRewards || MEMEX_CONTRACTS.podRewards === '0x0000000000000000000000000000000000000000') {
      alert('PoDRewards 컨트랙트가 아직 배포되지 않았습니다.');
      return;
    }

    try {
      await writeContract({
        address: MEMEX_CONTRACTS.podRewards,
        abi: POD_REWARDS_ABI,
        functionName: 'claimRewards',
        args: [BigInt(campaignId)],
      });
    } catch (error) {
      console.error('Claim error:', error);
    }
  };

  const calculatePotentialReward = (campaign: Campaign) => {
    if (!podScore || !podTier) return 0n;

    const baseReward = BigInt(podScore) * campaign.rewardPerPoD;
    const multiplier = campaign.tierMultipliers[Number(podTier)];
    return (baseReward * multiplier) / 100n;
  };

  if (!address) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-500">지갑을 연결하여 MemeX 토큰 보상 캠페인을 확인하세요</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">🎁 MemeX 토큰 보상 캠페인</h2>
        <p className="text-gray-600 dark:text-gray-300">
          덕질 점수(PoD Score)로 MemeX에서 런칭된 밈코인을 받으세요!
        </p>
      </div>

      {campaigns.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
          <p className="text-gray-500">현재 진행 중인 캠페인이 없습니다.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {campaigns.map((campaign) => {
            const potentialReward = calculatePotentialReward(campaign);
            const tierNames = ['Tourist', 'Newbie', 'Hardcore', 'Citizen'];
            const currentTier = podTier !== undefined ? tierNames[Number(podTier)] : 'Unknown';

            return (
              <div key={campaign.id} className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold">${campaign.tokenSymbol} 보상</h3>
                    <p className="text-sm text-gray-500">Campaign #{campaign.id}</p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                    campaign.isActive
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {campaign.isActive ? 'Active' : 'Ended'}
                  </div>
                </div>

                {/* Stats */}
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">총 보상 풀:</span>
                    <span className="font-semibold">
                      {formatTokenAmount(campaign.totalRewardPool, 18, campaign.tokenSymbol)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">남은 보상:</span>
                    <span className="font-semibold">
                      {formatTokenAmount(campaign.remainingRewards, 18, campaign.tokenSymbol)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">PoD 1점당:</span>
                    <span className="font-semibold">
                      {formatTokenAmount(campaign.rewardPerPoD, 18, campaign.tokenSymbol)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">종료까지:</span>
                    <span className="font-semibold text-orange-600">
                      {getCampaignTimeRemaining(campaign)}
                    </span>
                  </div>
                </div>

                {/* User's Potential Reward */}
                <div className="p-4 bg-memecore-50 dark:bg-memecore-900 rounded-lg mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold">예상 보상</span>
                    <span className="text-xs text-gray-500">
                      {currentTier} ({podScore?.toString() || 0} PoD)
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-memecore-600 dark:text-memecore-400">
                    {formatTokenAmount(potentialReward, 18, campaign.tokenSymbol)}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    기본 {podScore?.toString() || 0} × {Number(campaign.rewardPerPoD) / 1e18} × {
                      podTier !== undefined ? Number(campaign.tierMultipliers[Number(podTier)]) / 100 : 1
                    }x
                  </div>
                </div>

                {/* Claim Button */}
                <button
                  onClick={() => handleClaimRewards(campaign.id)}
                  disabled={!campaign.isActive || potentialReward === 0n}
                  className="w-full px-4 py-3 bg-memecore-600 text-white rounded-lg hover:bg-memecore-700 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {potentialReward === 0n ? '보상 없음 (PoD Score 0)' : '보상 클레임하기 🎁'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
