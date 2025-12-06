/**
 * Mission Definitions for Proof-of-덕후
 *
 * Each mission is designed to be "AI-hard" - requiring creativity,
 * physical effort, and human embarrassment that LLMs can't easily fake.
 */

export type MissionDifficulty = 'EASY' | 'NORMAL' | 'HARD';

export interface MissionRequirements {
  mustContain?: string[];
  requiresPaperText?: string;
  mustShowHand?: boolean;
  requiresOutdoor?: boolean;
  requiresVideo?: boolean;
  timeOfDay?: 'morning' | 'afternoon' | 'evening';
  minItems?: number;
  specificPose?: string;
}

export interface Mission {
  id: string;
  difficulty: MissionDifficulty;
  title: string;
  description: string;
  scoreDelta: number;
  requirements: MissionRequirements;
  exampleImageUrl?: string;
  tips?: string[];
}

/**
 * Hardcoded mission database (MVP)
 * Future: Move to database or smart contract registry
 */
export const MISSIONS: Mission[] = [
  // ========== EASY Missions (+1 point) ==========
  {
    id: 'EASY-001',
    difficulty: 'EASY',
    title: '손글씨 덕질 선언',
    description: '종이에 "I ❤️ MEMECORE"를 손글씨로 쓰고 손과 함께 찍기',
    scoreDelta: 1,
    requirements: {
      requiresPaperText: 'I ❤️ MEMECORE',
      mustShowHand: true,
    },
    tips: [
      '글씨는 크고 명확하게 작성하세요',
      '손이 반드시 사진에 포함되어야 합니다',
      '조명이 밝은 곳에서 촬영하세요',
    ],
  },
  {
    id: 'EASY-002',
    difficulty: 'EASY',
    title: '빨간 물건 3종 세트',
    description: '빨간색 물건 3개를 모아서 창의적으로 배치하고 촬영',
    scoreDelta: 1,
    requirements: {
      mustContain: ['red_item'],
      minItems: 3,
    },
    tips: [
      '빨간 양말, 빨간 펜, 토마토 등 다양하게',
      '배치에 창의성을 발휘하세요',
    ],
  },
  {
    id: 'EASY-003',
    difficulty: 'EASY',
    title: '둥근 물건 컬렉션',
    description: '집에 있는 둥근 물건 5개를 모아서 정렬하여 촬영',
    scoreDelta: 1,
    requirements: {
      mustContain: ['circular_item'],
      minItems: 5,
    },
    tips: [
      '동전, 시계, 컵받침, 공 등',
      '크기 순서대로 정렬하면 보너스 점수!',
    ],
  },

  // ========== NORMAL Missions (+2 points) ==========
  {
    id: 'NORMAL-001',
    difficulty: 'NORMAL',
    title: '전자기기 타워',
    description: '전자기기 3개 이상을 수직으로 쌓아 올리고 특정 포즈와 함께 촬영',
    scoreDelta: 2,
    requirements: {
      mustContain: ['electronic_device'],
      minItems: 3,
      specificPose: '평화 손가락(✌️) 포즈',
      mustShowHand: true,
    },
    tips: [
      '무너지지 않게 조심스럽게 쌓으세요',
      '노트북, 마우스, 리모컨, 충전기 등 활용',
      '손이 포즈를 취하면서 사진에 나와야 합니다',
    ],
  },
  {
    id: 'NORMAL-002',
    difficulty: 'NORMAL',
    title: '무지개 색상 도전',
    description: '빨주노초파남보 7색 물건을 모아 무지개 순서대로 배치',
    scoreDelta: 2,
    requirements: {
      mustContain: ['red_item', 'orange_item', 'yellow_item', 'green_item', 'blue_item', 'navy_item', 'purple_item'],
      minItems: 7,
    },
    tips: [
      '각 색상마다 1개 이상의 물건 필요',
      '정확한 무지개 순서로 정렬하세요',
      '창의적인 배치가 중요합니다',
    ],
  },
  {
    id: 'NORMAL-003',
    difficulty: 'NORMAL',
    title: '오늘의 날짜 증명',
    description: '오늘 날짜가 적힌 신문/달력과 함께 특정 물건을 배치하고 촬영',
    scoreDelta: 2,
    requirements: {
      requiresPaperText: 'today_date',
      mustContain: ['date_proof'],
    },
    tips: [
      '스마트폰 화면의 날짜도 가능',
      '손글씨로 오늘 날짜를 써도 됩니다',
    ],
  },

  // ========== HARD Missions (+3~5 points) ==========
  {
    id: 'HARD-001',
    difficulty: 'HARD',
    title: '야외 덕질 인증',
    description: '야외에서 "MEMECORE TO THE MOON" 손글씨 팻말을 들고 특정 포즈 촬영',
    scoreDelta: 3,
    requirements: {
      requiresPaperText: 'MEMECORE TO THE MOON',
      requiresOutdoor: true,
      specificPose: '한 손으로 팻말, 한 손으로 👍',
      mustShowHand: true,
    },
    tips: [
      '공원, 거리, 카페 밖 등에서 촬영',
      '날씨가 좋을 때 도전하세요',
      '다른 사람이 보면 부끄러울 정도가 좋습니다 😅',
    ],
  },
  {
    id: 'HARD-002',
    difficulty: 'HARD',
    title: '아침 6시 덕질',
    description: '아침 6-7시 사이에 해 뜨는 모습과 함께 인증샷 촬영',
    scoreDelta: 4,
    requirements: {
      timeOfDay: 'morning',
      requiresOutdoor: true,
      requiresPaperText: 'EARLY BIRD DOKHU',
    },
    tips: [
      '일출 사진과 손글씨가 모두 포함되어야 합니다',
      '시간 인증을 위해 시계 화면도 함께 촬영',
      '진정한 덕후의 열정을 보여주세요!',
    ],
  },
  {
    id: 'HARD-003',
    difficulty: 'HARD',
    title: '덕질 댄스 영상',
    description: '15초 이상의 자유 댄스 영상을 촬영 (얼굴 가리기 OK)',
    scoreDelta: 5,
    requirements: {
      requiresVideo: true,
      specificPose: '자유 댄스 15초 이상',
    },
    tips: [
      '얼굴은 가려도 되지만 전신이 나와야 합니다',
      '배경에 "PoD Challenge" 팻말 있으면 더 좋음',
      '수치플레이의 정점! AI는 절대 못 만듭니다 🕺',
    ],
  },
  {
    id: 'HARD-004',
    difficulty: 'HARD',
    title: '물구나무 인증',
    description: '물구나무서서 3초 유지하는 사진 또는 영상',
    scoreDelta: 5,
    requirements: {
      specificPose: '물구나무 3초 유지',
    },
    tips: [
      '벽에 기대도 됩니다',
      '안전에 주의하세요!',
      '영상이면 더 확실한 인증',
    ],
  },
];

/**
 * Get mission by ID
 */
export function getMissionById(id: string): Mission | undefined {
  return MISSIONS.find(m => m.id === id);
}

/**
 * Get missions by difficulty
 */
export function getMissionsByDifficulty(difficulty: MissionDifficulty): Mission[] {
  return MISSIONS.filter(m => m.difficulty === difficulty);
}

/**
 * Get random mission (for "Mission of the Day")
 */
export function getRandomMission(): Mission {
  const randomIndex = Math.floor(Math.random() * MISSIONS.length);
  return MISSIONS[randomIndex];
}

/**
 * Get today's featured missions (1 of each difficulty)
 */
export function getTodaysMissions(): Mission[] {
  const seed = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const hash = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

  const easyMissions = getMissionsByDifficulty('EASY');
  const normalMissions = getMissionsByDifficulty('NORMAL');
  const hardMissions = getMissionsByDifficulty('HARD');

  return [
    easyMissions[hash % easyMissions.length],
    normalMissions[hash % normalMissions.length],
    hardMissions[hash % hardMissions.length],
  ];
}
