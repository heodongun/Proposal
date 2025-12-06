'use client';

import { useAccount, useReadContract } from 'wagmi';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { WalletConnect } from '@/components/WalletConnect';
import { ScoreBadge } from '@/components/ScoreBadge';
import { MissionCard } from '@/components/MissionCard';
import { PODSCORE_ABI, PODSCORE_CONTRACT_ADDRESS } from '@/lib/contract';
import { Mission } from '@/lib/missions';

export default function Dashboard() {
  const { address, isConnected } = useAccount();
  const router = useRouter();
  const [missions, setMissions] = useState<Mission[]>([]);
  const [isLoadingMissions, setIsLoadingMissions] = useState(true);

  // Redirect to home if not connected
  useEffect(() => {
    if (!isConnected) {
      router.push('/');
    }
  }, [isConnected, router]);

  // Fetch PoD Score
  const {
    data: podScore,
    isLoading: isLoadingScore,
    refetch: refetchScore,
  } = useReadContract({
    address: PODSCORE_CONTRACT_ADDRESS,
    abi: PODSCORE_ABI,
    functionName: 'getPoDScore',
    args: address ? [address] : undefined,
  });

  // Fetch PoD Tier
  const {
    data: podTier,
    isLoading: isLoadingTier,
  } = useReadContract({
    address: PODSCORE_CONTRACT_ADDRESS,
    abi: PODSCORE_ABI,
    functionName: 'getPoDTier',
    args: address ? [address] : undefined,
  });

  // Fetch missions
  useEffect(() => {
    async function fetchMissions() {
      try {
        const response = await fetch('/api/missions?featured=true');
        const data = await response.json();
        if (data.success) {
          setMissions(data.data);
        }
      } catch (error) {
        console.error('Failed to fetch missions:', error);
      } finally {
        setIsLoadingMissions(false);
      }
    }

    fetchMissions();
  }, []);

  // Refresh score periodically
  useEffect(() => {
    const interval = setInterval(() => {
      refetchScore();
    }, 10000); // Every 10 seconds

    return () => clearInterval(interval);
  }, [refetchScore]);

  if (!isConnected || !address) {
    return null;
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-bold">Dashboard</h1>
          <WalletConnect />
        </div>

        {/* Score Display */}
        <div className="flex justify-center">
          <ScoreBadge
            score={Number(podScore || 0)}
            tier={Number(podTier || 0)}
          />
        </div>

        {/* Score Breakdown */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Score</p>
            <p className="text-2xl font-bold text-memecore-600 dark:text-memecore-400">
              {isLoadingScore ? '...' : String(podScore || 0)}
            </p>
          </div>

          <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
            <p className="text-sm text-gray-500 dark:text-gray-400">Tier</p>
            <p className="text-2xl font-bold">
              {isLoadingTier ? '...' : ['Tourist', 'Newbie', 'Hardcore', 'Citizen'][Number(podTier || 0)]}
            </p>
          </div>

          <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
            <p className="text-sm text-gray-500 dark:text-gray-400">Network</p>
            <p className="text-sm font-bold text-green-600">Insectarium Testnet</p>
          </div>
        </div>

        {/* Today's Missions */}
        <div>
          <h2 className="text-2xl font-bold mb-4">오늘의 덕질 미션 🎯</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            매일 새로운 미션이 제공됩니다. 도전해서 PoD Score를 올려보세요!
          </p>

          {isLoadingMissions ? (
            <div className="text-center py-12">
              <p className="text-gray-500">미션을 불러오는 중...</p>
            </div>
          ) : missions.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">현재 사용 가능한 미션이 없습니다.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {missions.map((mission) => (
                <MissionCard key={mission.id} mission={mission} />
              ))}
            </div>
          )}
        </div>

        {/* Integration Info */}
        <div className="bg-blue-50 dark:bg-blue-950 p-6 rounded-xl">
          <h3 className="font-bold mb-3 flex items-center gap-2">
            🔗 MemeX / SocialFi 연동 가능
          </h3>
          <p className="text-sm text-gray-700 dark:text-gray-300">
            여러분의 PoD Score는 온체인에 영구적으로 기록됩니다.
            다른 dApp들이 이 점수를 읽어서 화이트리스트, 투표권, 리워드 등에 활용할 수 있습니다.
          </p>
          <div className="mt-4 p-4 bg-white dark:bg-gray-900 rounded font-mono text-xs">
            Contract: {PODSCORE_CONTRACT_ADDRESS}
          </div>
        </div>

        {/* Help */}
        <div className="text-center text-sm text-gray-500">
          <p>
            문제가 있나요?{' '}
            <a
              href="https://github.com/your-repo"
              target="_blank"
              rel="noopener noreferrer"
              className="text-memecore-600 dark:text-memecore-400 hover:underline"
            >
              GitHub에서 이슈 제기하기
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
