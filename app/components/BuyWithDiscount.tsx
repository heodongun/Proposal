'use client';

import { useState, useEffect } from 'react';
import { useAccount, useReadContract, useWriteContract, useBalance } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import {
  MEMEX_CONTRACTS,
  POD_MEMEX_INTEGRATION_ABI,
  BONDING_CURVE_ABI,
  formatDiscountPercentage,
  calculateDiscountedPrice,
} from '@/lib/memexIntegration';
import { PODSCORE_ABI, PODSCORE_CONTRACT_ADDRESS } from '@/lib/contract';

interface BuyWithDiscountProps {
  bondingCurve: `0x${string}`;
  tokenSymbol: string;
}

export function BuyWithDiscount({ bondingCurve, tokenSymbol }: BuyWithDiscountProps) {
  const { address } = useAccount();
  const [amount, setAmount] = useState('1');
  const [estimatedTokens, setEstimatedTokens] = useState('0');
  const { writeContract, isPending } = useWriteContract();

  // Get user's balance
  const { data: balance } = useBalance({
    address,
  });

  // Get user's PoD Score
  const { data: podScore } = useReadContract({
    address: PODSCORE_CONTRACT_ADDRESS,
    abi: PODSCORE_ABI,
    functionName: 'getPoDScore',
    args: address ? [address] : undefined,
  });

  // Check eligibility and get discount
  const { data: eligibilityData } = useReadContract({
    address: MEMEX_CONTRACTS.podIntegration,
    abi: POD_MEMEX_INTEGRATION_ABI,
    functionName: 'checkEligibility',
    args: address ? [bondingCurve, address] : undefined,
  });

  const isEligible = eligibilityData?.[0] ?? false;
  const discountBps = eligibilityData?.[1] ? Number(eligibilityData[1]) : 0;

  // Get buy price from bonding curve
  const { data: buyPrice } = useReadContract({
    address: bondingCurve,
    abi: BONDING_CURVE_ABI,
    functionName: 'getBuyPrice',
    args: [parseEther(estimatedTokens || '1')],
  });

  useEffect(() => {
    // Estimate tokens (simplified - in real app would call bonding curve)
    if (amount && !isNaN(parseFloat(amount))) {
      const ethAmount = parseFloat(amount);
      const estimatedOut = ethAmount * 1000; // Mock calculation
      setEstimatedTokens(estimatedOut.toString());
    }
  }, [amount]);

  const handleBuy = async () => {
    if (!address || !isEligible) {
      alert('PoD Score가 부족합니다.');
      return;
    }

    try {
      const ethAmount = parseEther(amount);

      await writeContract({
        address: MEMEX_CONTRACTS.podIntegration,
        abi: POD_MEMEX_INTEGRATION_ABI,
        functionName: 'buyWithPoDDiscount',
        args: [bondingCurve, 0n], // minTokensOut (slippage protection)
        value: ethAmount,
      });
    } catch (error) {
      console.error('Purchase error:', error);
    }
  };

  if (!address) {
    return (
      <div className="p-6 bg-white dark:bg-gray-800 rounded-xl">
        <p className="text-gray-500 text-center">지갑을 연결하여 PoD 할인 혜택을 받으세요</p>
      </div>
    );
  }

  const originalPrice = amount ? parseEther(amount) : 0n;
  const discountedPrice = calculateDiscountedPrice(originalPrice, discountBps);
  const savingsAmount = originalPrice - discountedPrice;

  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-4">
      {/* Header */}
      <div>
        <h3 className="text-xl font-bold mb-2">💰 PoD 할인으로 구매하기</h3>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          높은 PoD Score로 최대 3.5% 할인!
        </p>
      </div>

      {/* Discount Info */}
      {isEligible && discountBps > 0 && (
        <div className="p-4 bg-green-50 dark:bg-green-900 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-green-800 dark:text-green-100">
              🎉 {formatDiscountPercentage(discountBps)} 할인 적용!
            </span>
            <span className="text-sm text-green-600 dark:text-green-300">
              PoD Score: {podScore?.toString() || 0}
            </span>
          </div>
        </div>
      )}

      {!isEligible && (
        <div className="p-4 bg-yellow-50 dark:bg-yellow-900 rounded-lg">
          <p className="text-sm text-yellow-800 dark:text-yellow-100">
            ⚠️ PoD Score가 부족하여 할인을 받을 수 없습니다.
            <br />
            더 많은 미션을 완료하세요!
          </p>
        </div>
      )}

      {/* Purchase Amount */}
      <div>
        <label className="block text-sm font-semibold mb-2">구매 금액 (M)</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="1.0"
          step="0.1"
          min="0"
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-lg font-mono"
        />
        <p className="text-xs text-gray-500 mt-1">
          잔액: {balance ? formatEther(balance.value) : '0'} M
        </p>
      </div>

      {/* Price Breakdown */}
      <div className="space-y-2 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">예상 수령량:</span>
          <span className="font-semibold">~{estimatedTokens} {tokenSymbol}</span>
        </div>

        {isEligible && discountBps > 0 && (
          <>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">원가:</span>
              <span className="line-through text-gray-400">{formatEther(originalPrice)} M</span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-gray-500">할인가:</span>
              <span className="font-semibold text-green-600">{formatEther(discountedPrice)} M</span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-gray-500">절약:</span>
              <span className="font-semibold text-green-600">
                -{formatEther(savingsAmount)} M ({formatDiscountPercentage(discountBps)})
              </span>
            </div>
          </>
        )}
      </div>

      {/* Buy Button */}
      <button
        onClick={handleBuy}
        disabled={!isEligible || isPending || !amount || parseFloat(amount) <= 0}
        className="w-full px-4 py-3 bg-memecore-600 text-white rounded-lg hover:bg-memecore-700 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isPending
          ? '처리 중...'
          : isEligible
          ? `${formatDiscountPercentage(discountBps)} 할인가로 구매하기 🎁`
          : '할인 자격 없음'}
      </button>

      {/* Info */}
      <p className="text-xs text-gray-500 text-center">
        💡 더 많은 PoD Score를 획득하면 더 큰 할인을 받을 수 있습니다!
      </p>
    </div>
  );
}
