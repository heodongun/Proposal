# 🎯 Proof-of-덕후 (PoD) - MemeX Integration Layer

> **MemeX 플랫폼 위에서 작동하는 Proof-of-Human 프로토콜**

![MemeCore](https://img.shields.io/badge/MemeCore-Insectarium%20Testnet-purple.svg)
![MemeX](https://img.shields.io/badge/MemeX-SocialFi%20Launchpad-orange.svg)

---

## 🌟 핵심 컨셉

Proof-of-덕후는 **MemeX 생태계의 통합 레이어**입니다:

```
MemeX Platform (기존)
├── Factory: MRC-20 토큰 발행
├── Bonding Curve: 가격 결정 메커니즘
└── Uniswap V3: 유동성 풀 마이그레이션

          ↓ 통합 레이어 ↓

Proof-of-덕후 (신규)
├── PoDScore: 덕질 점수 관리
├── PoDRewards: MemeX 토큰 보상
└── PoDMemeXIntegration: 할인 & 보너스
```

---

## 🎨 MemeX와의 통합 방식

### 1. **MemeX 토큰 보상 시스템**

덕질 미션을 완료하면 → **MemeX에서 런칭된 토큰**을 보상으로 받습니다!

```solidity
// 예시: PEPE 토큰 캠페인
- 총 보상 풀: 1,000,000 PEPE
- PoD 1점당: 100 PEPE
- 등급별 배율:
  - Tourist (0-4점): 0.5x
  - Newbie (5-19점): 1x
  - Hardcore (20-49점): 1.5x
  - Citizen (50+점): 2x

실제 보상 = (PoD Score × 100 PEPE) × 등급 배율
```

### 2. **Bonding Curve 할인**

높은 PoD 점수 → MemeX 토큰 **할인 구매**!

```
기본 할인: 1%
+ 등급 보너스:
  - Newbie: +0.5%
  - Hardcore: +1.5%
  - Citizen: +2.5%

Citizen 덕후 최대 할인: 3.5%
```

### 3. **보너스 토큰 클레임**

PoD 점수 기반으로 **일회성 보너스 토큰** 받기!

```typescript
// 예시
PoD Score: 25점 (Hardcore)
보너스: 25 × 50 = 1,250 토큰 (1회 클레임)
```

### 4. **우선 접근권**

신규 MemeX 토큰 런칭 시 **PoD 홀더 먼저 구매 가능**

---

## 🏗️ 스마트 컨트랙트 구조

### 1. PoDScore.sol (기존)
```solidity
// PoD 점수 관리
function getPoDScore(address user) → uint256
function getPoDTier(address user) → uint8
```

### 2. PoDRewards.sol (신규)
```solidity
// MemeX 토큰 보상 캠페인
function createCampaign(
    address memeToken,  // MemeX에서 발행된 토큰
    uint256 totalPool,
    uint256 rewardPerPoD
) → uint256 campaignId

function claimRewards(uint256 campaignId)
```

### 3. PoDMemeXIntegration.sol (신규)
```solidity
// Bonding Curve 할인 구매
function buyWithPoDDiscount(
    address bondingCurve,
    uint256 minTokensOut
) payable → uint256 tokensOut

// 보너스 토큰 클레임
function claimBonusTokens(address bondingCurve)
```

### 4. IMemeXFactory.sol (인터페이스)
```solidity
// MemeX Factory 연동
interface IMemeXFactory {
    function createToken(...) → (address token, address curve)
    function getBondingCurve(address token) → address
}
```

---

## 🚀 사용 시나리오

### 시나리오 1: 덕후가 미션 완료 → MemeX 토큰 보상

```
1. 사용자 "철수"가 HARD 미션 완료 → +5 PoD
2. 총 PoD Score: 25점 (Hardcore 등급)
3. DOGE 토큰 캠페인 참여
   - 기본 보상: 25 × 100 = 2,500 DOGE
   - Hardcore 배율: 1.5x
   - 최종 보상: 3,750 DOGE 🎉
```

### 시나리오 2: PoD 할인으로 MemeX 토큰 구매

```
1. 새로운 밈코인 "BONK" 런칭 on MemeX
2. 일반 가격: 1 M = 1000 BONK
3. 철수 (PoD 25점, Hardcore):
   - 기본 할인: 1%
   - 등급 할인: +1.5%
   - 총 할인: 2.5%
4. 할인 가격: 0.975 M = 1000 BONK
5. 100 M 투자 시 2.5 M 절약! 💰
```

### 시나리오 3: 신규 토큰 우선 접근

```
1. MemeX에 "SHIB" 런칭 예정
2. PoD Score 20+ 유저만 첫 24시간 접근
3. 철수 (25점) → ✅ 참여 가능
4. 일반 유저 → ❌ 24시간 대기
```

---

## 💻 프론트엔드 통합

### MemeX 캠페인 표시

```tsx
// components/MemeXCampaigns.tsx
import { MEMEX_CONTRACTS, POD_REWARDS_ABI } from '@/lib/memexIntegration';

function MemeXCampaigns() {
  const { data: campaigns } = useReadContract({
    address: MEMEX_CONTRACTS.podRewards,
    abi: POD_REWARDS_ABI,
    functionName: 'getCampaign',
    args: [campaignId],
  });

  return (
    <div>
      <h2>🎁 MemeX 토큰 보상 캠페인</h2>
      {campaigns.map(campaign => (
        <CampaignCard
          key={campaign.id}
          token={campaign.tokenSymbol}
          reward={campaign.rewardPerPoD}
        />
      ))}
    </div>
  );
}
```

### PoD 할인 구매

```tsx
// components/BuyWithDiscount.tsx
function BuyWithDiscount({ bondingCurve }) {
  const { data: [eligible, discount] } = useReadContract({
    address: MEMEX_CONTRACTS.podIntegration,
    abi: POD_MEMEX_INTEGRATION_ABI,
    functionName: 'checkEligibility',
    args: [bondingCurve, userAddress],
  });

  return (
    <div>
      {eligible && (
        <Badge>🎉 {discount / 100}% PoD 할인 적용!</Badge>
      )}
      <button onClick={() => buyWithDiscount()}>
        할인가로 구매하기
      </button>
    </div>
  );
}
```

---

## 📊 MemeX 미션 시스템 (업데이트)

### 기존 미션 + MemeX 전용 미션

```typescript
// lib/missions.ts - MemeX 전용 미션 추가
export const MEMEX_MISSIONS: Mission[] = [
  {
    id: 'MEMEX-001',
    difficulty: 'NORMAL',
    title: 'MemeX 토큰 홀더 인증',
    description: 'MemeX에서 발행한 토큰을 보유하고 있다는 증거 제출',
    scoreDelta: 3,
    requirements: {
      mustShowWalletBalance: true,
      minimumTokenAmount: 1000,
    },
    reward: {
      type: 'MEMEX_TOKEN',
      amount: 500,
    },
  },
  {
    id: 'MEMEX-002',
    difficulty: 'HARD',
    title: 'Bonding Curve 거래 인증',
    description: 'MemeX bonding curve에서 토큰 구매 후 트랜잭션 해시 제출',
    scoreDelta: 5,
    requirements: {
      requiresTxHash: true,
      mustUseBondingCurve: true,
    },
    reward: {
      type: 'POD_DISCOUNT_VOUCHER',
      discountBps: 500, // 5% 추가 할인
    },
  },
  {
    id: 'MEMEX-003',
    difficulty: 'HARD',
    title: 'MemeX 밈 만들기',
    description: 'MemeX 플랫폼 관련 밈 창작 및 X(트위터) 공유',
    scoreDelta: 4,
    requirements: {
      requiresSocialProof: true,
      platform: 'X',
      hashtags: ['#MemeX', '#MemeCore', '#PoD'],
    },
    reward: {
      type: 'BONUS_TOKENS',
      multiplier: 2,
    },
  },
];
```

---

## 🎯 MemeX 생태계 내 역할

### Proof-of-덕후가 제공하는 가치

1. **MemeX 토큰 크리에이터를 위해**
   - PoD 기반 화이트리스트로 봇 방지
   - 진짜 커뮤니티 멤버에게만 토큰 배분
   - 덕후들의 자발적 마케팅 (미션 수행 = 홍보)

2. **MemeX 토큰 홀더를 위해**
   - 덕질 활동으로 추가 토큰 획득
   - 높은 PoD = 토큰 할인 혜택
   - 우선 접근권으로 선점 기회

3. **MemeX 플랫폼을 위해**
   - Sybil 공격 방지 레이어
   - 커뮤니티 참여도 증가
   - 독특한 차별화 요소

---

## 🔗 통합 API 예시

### 백엔드: MemeX 캠페인 생성

```typescript
// app/api/memex/campaigns/route.ts
export async function POST(request: Request) {
  const { memeToken, totalPool, rewardPerPoD, duration } = await request.json();

  // 1. MemeX Factory에서 토큰 주소 검증
  const isValid = await validateMemeXToken(memeToken);
  if (!isValid) {
    return NextResponse.json({ error: 'Not a MemeX token' }, { status: 400 });
  }

  // 2. PoDRewards 컨트랙트에 캠페인 생성
  const tx = await podRewardsContract.createCampaign(
    memeToken,
    totalPool,
    rewardPerPoD,
    duration,
    [50, 100, 150, 200] // tier multipliers
  );

  return NextResponse.json({ success: true, campaignId: tx.campaignId });
}
```

### 프론트엔드: PoD 할인 구매

```typescript
// hooks/usePoDDiscount.ts
export function usePoDDiscount(bondingCurve: Address) {
  const { address } = useAccount();

  const { data: eligibility } = useReadContract({
    address: MEMEX_CONTRACTS.podIntegration,
    abi: POD_MEMEX_INTEGRATION_ABI,
    functionName: 'checkEligibility',
    args: [bondingCurve, address],
  });

  const buyWithDiscount = async (amount: bigint) => {
    const tx = await writeContract({
      address: MEMEX_CONTRACTS.podIntegration,
      abi: POD_MEMEX_INTEGRATION_ABI,
      functionName: 'buyWithPoDDiscount',
      args: [bondingCurve, 0n], // minTokensOut
      value: amount,
    });

    return tx;
  };

  return { eligible: eligibility?.[0], discount: eligibility?.[1], buyWithDiscount };
}
```

---

## 📈 비즈니스 모델

### 수익 구조

1. **토큰 크리에이터 수수료**
   - PoD 보상 캠페인 생성 시 1% 수수료

2. **PoD 할인 차액**
   - 할인액의 일부를 프로토콜 수익으로 전환

3. **프리미엄 미션**
   - 브랜드 협찬 미션 (예: "Nike 덕질 인증")

---

## 🚦 로드맵

### ✅ Phase 1: MVP (현재)
- [x] PoDScore 컨트랙트
- [x] PoDRewards 컨트랙트
- [x] PoDMemeXIntegration 컨트랙트
- [x] MemeX Factory 인터페이스
- [x] 기본 미션 시스템

### 🔜 Phase 2: MemeX 공식 통합
- [ ] MemeX 팀과 파트너십
- [ ] MemeX 공식 Factory 주소 연동
- [ ] app.memex.xyz UI 통합
- [ ] MemeX 토큰 리스트 자동 가져오기

### 🔮 Phase 3: 고급 기능
- [ ] PoD NFT 뱃지
- [ ] 크로스체인 PoD (다른 L1 지원)
- [ ] DAO 거버넌스 (미션 투표)
- [ ] MemeX 토큰 스테이킹 연동

---

## 🤝 MemeX 팀을 위한 제안

### 통합 혜택

1. **Sybil 저항성**
   - 봇이 미션 수행 불가능
   - 진짜 사용자만 PoD Score 획득

2. **커뮤니티 활성화**
   - 덕질 미션 = 자발적 마케팅
   - SNS 공유 미션으로 바이럴 효과

3. **차별화**
   - "PoD 기반 Proof-of-Human"
   - 타 런치패드 대비 독특한 기능

### 필요한 지원

1. **공식 Factory 주소**
   - Insectarium Testnet Factory 주소
   - Mainnet 배포 시 주소

2. **Bonding Curve ABI**
   - 표준 bonding curve 인터페이스
   - 이벤트 스펙

3. **문서 & SDK**
   - MemeX 개발자 문서 링크
   - 토큰 생성 가이드

---

## 📞 연락처

- **GitHub**: https://github.com/your-username/proof-of-dokhu
- **MemeX 통합 문의**: [이메일]
- **Discord**: [MemeCore 커뮤니티]

---

## 🎉 요약

**Proof-of-덕후 = MemeX의 Proof-of-Human 레이어**

```
덕질 미션 완료
     ↓
PoD Score 증가
     ↓
MemeX 혜택 해제
     ↓
- 토큰 보상 💰
- 구매 할인 🎁
- 우선 접근 🚀
- 보너스 토큰 🎉
```

**No Bot, Only 덕후! 🔥**

---

<div align="center">
  <p><strong>Made with ❤️ for MemeX on MemeCore</strong></p>
  <p>
    <a href="https://memex.xyz">MemeX Platform</a> •
    <a href="https://memecore.com">MemeCore</a> •
    <a href="https://docs.memecore.com">Documentation</a>
  </p>
</div>
