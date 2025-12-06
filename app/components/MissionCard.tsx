'use client';

import { Mission } from '@/lib/missions';
import { useState } from 'react';
import { SubmitModal } from './SubmitModal';

interface MissionCardProps {
  mission: Mission;
}

const difficultyColors = {
  EASY: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
  NORMAL: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100',
  HARD: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
};

export function MissionCard({ mission }: MissionCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-bold mb-2">{mission.title}</h3>
            <p className="text-gray-600 dark:text-gray-300 text-sm">
              {mission.description}
            </p>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-bold ${difficultyColors[mission.difficulty]}`}>
            {mission.difficulty}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-memecore-600 dark:text-memecore-400">
              +{mission.scoreDelta}
            </span>
            <span className="text-sm text-gray-500">PoD</span>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-memecore-600 text-white rounded-lg hover:bg-memecore-700 transition font-semibold"
          >
            도전하기 🚀
          </button>
        </div>

        {mission.tips && mission.tips.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">
              💡 Tips:
            </p>
            <ul className="text-xs text-gray-600 dark:text-gray-300 space-y-1">
              {mission.tips.map((tip, i) => (
                <li key={i}>• {tip}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <SubmitModal
        mission={mission}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
