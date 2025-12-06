'use client';

import { getTierInfo } from '@/lib/contract';

interface ScoreBadgeProps {
  score: number;
  tier: number;
}

export function ScoreBadge({ score, tier }: ScoreBadgeProps) {
  const tierInfo = getTierInfo(tier);

  const colorClasses = {
    gray: 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100',
    green: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100',
    orange: 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-100',
    purple: 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-100',
  };

  return (
    <div className="flex flex-col items-center gap-2 p-6 rounded-xl bg-white dark:bg-gray-800 shadow-lg">
      <div className="text-6xl">{tierInfo.emoji}</div>
      <div className={`px-4 py-2 rounded-full ${colorClasses[tierInfo.color]} font-bold`}>
        {tierInfo.name}
      </div>
      <div className="text-4xl font-bold text-memecore-600 dark:text-memecore-400">
        {score} PoD
      </div>
    </div>
  );
}
