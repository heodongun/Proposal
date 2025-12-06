import { NextResponse } from 'next/server';
import { MISSIONS, getTodaysMissions } from '@/lib/missions';

/**
 * GET /api/missions
 * Returns available missions for users to complete
 *
 * Query params:
 * - featured: boolean - Return today's featured missions only
 * - difficulty: EASY|NORMAL|HARD - Filter by difficulty
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const featured = searchParams.get('featured') === 'true';
  const difficulty = searchParams.get('difficulty');

  try {
    let missions = MISSIONS;

    // Filter by featured (today's missions)
    if (featured) {
      missions = getTodaysMissions();
    }

    // Filter by difficulty
    if (difficulty && ['EASY', 'NORMAL', 'HARD'].includes(difficulty)) {
      missions = missions.filter(m => m.difficulty === difficulty);
    }

    return NextResponse.json({
      success: true,
      data: missions,
      count: missions.length,
    });
  } catch (error) {
    console.error('[API /missions] Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch missions',
      },
      { status: 500 }
    );
  }
}
