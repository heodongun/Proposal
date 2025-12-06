'use client';

import { Mission } from '@/lib/missions';
import { useState } from 'react';
import { useAccount } from 'wagmi';

interface SubmitModalProps {
  mission: Mission;
  isOpen: boolean;
  onClose: () => void;
}

export function SubmitModal({ mission, isOpen, onClose }: SubmitModalProps) {
  const { address } = useAccount();
  const [imageUrl, setImageUrl] = useState('');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    txHash?: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!address) {
      alert('지갑을 먼저 연결해주세요');
      return;
    }

    if (!imageUrl) {
      alert('이미지 URL을 입력해주세요');
      return;
    }

    setIsSubmitting(true);
    setResult(null);

    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userAddress: address,
          missionId: mission.id,
          imageUrl,
          userComment: comment,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setResult({
          success: true,
          message: `미션 완료! +${mission.scoreDelta} PoD 획득`,
          txHash: data.data.txHash,
        });
        setImageUrl('');
        setComment('');
      } else {
        setResult({
          success: false,
          message: data.error || '제출 실패',
        });
      }
    } catch (error) {
      setResult({
        success: false,
        message: '네트워크 오류가 발생했습니다',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <h2 className="text-2xl font-bold">{mission.title}</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-2xl"
            >
              ×
            </button>
          </div>

          <div className="mb-6">
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {mission.description}
            </p>

            <div className="bg-memecore-50 dark:bg-memecore-900 p-4 rounded-lg">
              <h4 className="font-semibold mb-2">📋 요구사항:</h4>
              <ul className="text-sm space-y-1">
                {mission.requirements.requiresPaperText && (
                  <li>✅ 손글씨: "{mission.requirements.requiresPaperText}"</li>
                )}
                {mission.requirements.mustShowHand && (
                  <li>✅ 손이 사진에 포함되어야 함</li>
                )}
                {mission.requirements.mustContain && (
                  <li>✅ 포함 물건: {mission.requirements.mustContain.join(', ')}</li>
                )}
                {mission.requirements.minItems && (
                  <li>✅ 최소 {mission.requirements.minItems}개 물건</li>
                )}
                {mission.requirements.specificPose && (
                  <li>✅ 포즈: {mission.requirements.specificPose}</li>
                )}
                {mission.requirements.requiresOutdoor && (
                  <li>✅ 야외에서 촬영</li>
                )}
              </ul>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">
                이미지 URL
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                💡 MVP에서는 URL만 지원합니다. 이미지를 먼저 업로드하고 URL을 붙여넣으세요.
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                코멘트 (선택)
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="미션 수행 후기를 남겨주세요..."
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                rows={3}
              />
            </div>

            {result && (
              <div
                className={`p-4 rounded-lg ${
                  result.success
                    ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100'
                    : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-100'
                }`}
              >
                <p className="font-semibold">{result.message}</p>
                {result.txHash && (
                  <p className="text-xs mt-2 font-mono break-all">
                    TX: {result.txHash}
                  </p>
                )}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-4 py-2 bg-memecore-600 text-white rounded-lg hover:bg-memecore-700 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? '제출 중...' : '제출하기 🚀'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
