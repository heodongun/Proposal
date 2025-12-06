import { NextResponse } from 'next/server';
import { getMissionById } from '@/lib/missions';
import { validateMissionSubmission } from '@/lib/validator';
import { createPublicClient, createWalletClient, http, keccak256, toBytes } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { insectariumTestnet } from '@/lib/memecoreClient';
import { PODSCORE_ABI, PODSCORE_CONTRACT_ADDRESS } from '@/lib/contract';

/**
 * POST /api/submissions
 * Handle mission submission and on-chain recording
 *
 * Body:
 * {
 *   userAddress: string,
 *   missionId: string,
 *   imageUrl: string,
 *   userComment?: string
 * }
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userAddress, missionId, imageUrl, userComment } = body;

    // Validation
    if (!userAddress || !missionId || !imageUrl) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: userAddress, missionId, imageUrl',
        },
        { status: 400 }
      );
    }

    // Get mission details
    const mission = getMissionById(missionId);
    if (!mission) {
      return NextResponse.json(
        {
          success: false,
          error: 'Mission not found',
        },
        { status: 404 }
      );
    }

    console.log('[API /submissions] Processing submission:', {
      userAddress,
      missionId,
      mission: mission.title,
    });

    // Validate submission with AI (stub in MVP)
    const validation = await validateMissionSubmission(
      mission,
      imageUrl,
      userComment
    );

    if (!validation.isValid) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          reason: validation.reason,
        },
        { status: 400 }
      );
    }

    // Calculate result hash
    const resultData = {
      imageUrl,
      missionId,
      userAddress,
      timestamp: Date.now(),
      comment: userComment,
    };
    const resultHash = keccak256(toBytes(JSON.stringify(resultData)));

    // Record mission on-chain
    const txHash = await recordMissionOnChain(
      userAddress as `0x${string}`,
      missionId,
      mission.scoreDelta,
      resultHash
    );

    return NextResponse.json({
      success: true,
      data: {
        txHash,
        resultHash,
        scoreDelta: mission.scoreDelta,
        validation: {
          confidence: validation.confidence,
          reason: validation.reason,
        },
      },
    });
  } catch (error) {
    console.error('[API /submissions] Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to process submission',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * Record mission on PoDScore contract
 */
async function recordMissionOnChain(
  userAddress: `0x${string}`,
  missionId: string,
  scoreDelta: number,
  resultHash: `0x${string}`
): Promise<string> {
  // Check environment variables
  const privateKey = process.env.PRIVATE_KEY;
  if (!privateKey) {
    throw new Error('PRIVATE_KEY not configured in environment');
  }

  if (PODSCORE_CONTRACT_ADDRESS === '0x0000000000000000000000000000000000000000') {
    throw new Error('PODSCORE_CONTRACT_ADDRESS not configured');
  }

  // Create wallet client for backend
  const account = privateKeyToAccount(`0x${privateKey}` as `0x${string}`);

  const walletClient = createWalletClient({
    account,
    chain: insectariumTestnet,
    transport: http(process.env.RPC_URL || 'https://rpc.insectarium.memecore.net'),
  });

  const publicClient = createPublicClient({
    chain: insectariumTestnet,
    transport: http(process.env.RPC_URL || 'https://rpc.insectarium.memecore.net'),
  });

  // Convert missionId to bytes32
  const missionIdBytes32 = keccak256(toBytes(missionId)) as `0x${string}`;

  console.log('[recordMissionOnChain] Calling contract:', {
    contract: PODSCORE_CONTRACT_ADDRESS,
    userAddress,
    missionIdBytes32,
    scoreDelta,
    resultHash,
  });

  // Call recordMission on contract
  const hash = await walletClient.writeContract({
    address: PODSCORE_CONTRACT_ADDRESS,
    abi: PODSCORE_ABI,
    functionName: 'recordMission',
    args: [userAddress, missionIdBytes32, scoreDelta, resultHash],
  });

  console.log('[recordMissionOnChain] Transaction sent:', hash);

  // Wait for transaction confirmation
  const receipt = await publicClient.waitForTransactionReceipt({
    hash,
    confirmations: 1,
  });

  console.log('[recordMissionOnChain] Transaction confirmed:', {
    blockNumber: receipt.blockNumber,
    status: receipt.status,
  });

  return hash;
}
