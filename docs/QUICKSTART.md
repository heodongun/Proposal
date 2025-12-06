# ⚡ Proof-of-덕후 완벽 실행 가이드

이 가이드를 따라하면 **10분 안에** 전체 시스템을 실행할 수 있습니다!

---

## 📋 사전 준비사항

### 1. 필수 소프트웨어 설치

```bash
# Node.js 18+ 확인
node --version  # v18.0.0 이상이어야 함

# Foundry 설치 (스마트 컨트랙트 개발 툴)
curl -L https://foundry.paradigm.xyz | bash
foundryup

# 설치 확인
forge --version
```

### 2. MetaMask 설정

1. **MetaMask 설치**: https://metamask.io
2. **Insectarium Testnet 추가**:
   - 네트워크 이름: `MemeCore Insectarium Testnet`
   - RPC URL: `https://rpc.insectarium.memecore.net`
   - Chain ID: `43522`
   - 통화 기호: `M`

3. **테스트넷 토큰 받기**: https://faucet.memecore.com/insectarium

---

## 🚀 1단계: 프로젝트 클론 & 설치

```bash
# 프로젝트 다운로드
cd ~/Desktop/Proposal/proof-of-dokhu

# 스마트 컨트랙트 의존성 설치
cd contracts
forge install OpenZeppelin/openzeppelin-contracts --no-commit

# 프론트엔드 의존성 설치
cd ../app
npm install
# 또는
# yarn install
# pnpm install

cd ..
```

---

## 🔧 2단계: 환경변수 설정

### A. 컨트랙트 환경변수

```bash
cd contracts
cp .env.example .env
```

`.env` 파일 열어서 수정:

```bash
# MetaMask에서 프라이빗 키 내보내기 (Settings > Security & Privacy > Show private key)
PRIVATE_KEY=여기에_당신의_프라이빗키_입력_0x는_빼고

# RPC URL (기본값 사용)
RPC_URL=https://rpc.insectarium.memecore.net
CHAIN_ID=43522

# MemeX Factory (아직 모르면 비워두기)
MEMEX_FACTORY_ADDRESS=
```

⚠️ **중요**: 프라이빗 키는 절대 공유하지 마세요!

### B. 프론트엔드 환경변수

```bash
cd ../app
cp .env.local.example .env.local
```

`.env.local` 파일 열어서 수정:

```bash
# 이 값들은 3단계 배포 후에 채울 예정
NEXT_PUBLIC_PODSCORE_CONTRACT_ADDRESS=
NEXT_PUBLIC_POD_REWARDS_ADDRESS=
NEXT_PUBLIC_POD_INTEGRATION_ADDRESS=
NEXT_PUBLIC_CHAIN_ID=43522

# 백엔드 지갑 (미션 기록용 - 새 지갑 생성 추천)
PRIVATE_KEY=백엔드_지갑_프라이빗키
RPC_URL=https://rpc.insectarium.memecore.net
```

---

## 🏗️ 3단계: 스마트 컨트랙트 배포

```bash
cd contracts

# 테스트 실행 (선택사항)
forge test -vv

# 전체 배포!
forge script script/DeployAll.s.sol:DeployAll \
  --rpc-url https://rpc.insectarium.memecore.net \
  --private-key $PRIVATE_KEY \
  --broadcast
```

### 배포 결과 저장

배포가 완료되면 터미널에 이렇게 출력됩니다:

```
Contract Addresses:
-------------------
PoDScore:              0xABCD...1234
PoDRewards:            0xEFGH...5678
PoDMemeXIntegration:   0xIJKL...9012
```

**이 주소들을 복사하세요!** ✂️

### 환경변수에 주소 추가

#### contracts/.env에 추가:

```bash
PODSCORE_CONTRACT_ADDRESS=0xABCD...1234
POD_REWARDS_ADDRESS=0xEFGH...5678
POD_INTEGRATION_ADDRESS=0xIJKL...9012
```

#### app/.env.local에 추가:

```bash
NEXT_PUBLIC_PODSCORE_CONTRACT_ADDRESS=0xABCD...1234
NEXT_PUBLIC_POD_REWARDS_ADDRESS=0xEFGH...5678
NEXT_PUBLIC_POD_INTEGRATION_ADDRESS=0xIJKL...9012
```

---

## 🎨 4단계: 프론트엔드 실행

```bash
cd app

# 개발 서버 시작
npm run dev

# 브라우저에서 열기
# http://localhost:3000
```

---

## ✅ 5단계: 첫 미션 완료하기!

### 1. 지갑 연결

1. http://localhost:3000 접속
2. "Connect MetaMask" 클릭
3. 네트워크가 Insectarium인지 확인

### 2. 첫 미션 도전

1. Dashboard로 이동
2. "손글씨 덕질 선언" (EASY +1) 선택
3. 종이에 "I ❤️ MEMECORE" 손글씨로 쓰기
4. 손과 함께 사진 찍기
5. 이미지를 어딘가 업로드 (예: imgur.com)
6. 이미지 URL 복사해서 제출

### 3. PoD Score 확인

- 미션 제출 완료!
- 트랜잭션 확인 대기 중...
- PoD Score: 0 → 1 ✨
- 등급: Tourist 🗺️

---

## 🧪 6단계: 전체 시스템 테스트

### A. 컨트랙트 테스트

```bash
cd contracts

# 모든 테스트 실행
forge test -vv

# 특정 테스트만 실행
forge test --match-contract PoDScore -vvv
forge test --match-contract PoDRewards -vvv
forge test --match-contract PoDMemeXIntegration -vvv

# 가스 리포트
forge test --gas-report
```

### B. 프론트엔드 테스트

1. **미션 시스템**:
   - [ ] 미션 리스트 로드
   - [ ] 미션 상세 모달 열기
   - [ ] 이미지 제출
   - [ ] PoD Score 업데이트 확인

2. **MemeX 통합** (컨트랙트 주소 설정 후):
   - [ ] MemeX 캠페인 표시
   - [ ] PoD 할인 확인
   - [ ] 보상 클레임

---

## 🔍 7단계: 문제 해결

### 문제: "컨트랙트 배포 실패"

**원인**: 가스비 부족

**해결**:
```bash
# Faucet에서 M 토큰 받기
# https://faucet.memecore.com/insectarium
```

### 문제: "User rejected the request"

**원인**: MetaMask에서 거래 취소

**해결**: MetaMask 팝업에서 "Confirm" 클릭

### 문제: "Cannot read properties of undefined (reading 'getPoDScore')"

**원인**: 컨트랙트 주소 미설정

**해결**:
```bash
# app/.env.local 파일 확인
cat app/.env.local

# NEXT_PUBLIC_PODSCORE_CONTRACT_ADDRESS 값이 있는지 확인
# 없으면 3단계 배포 결과에서 복사
```

### 문제: "Network mismatch"

**원인**: MetaMask가 다른 네트워크에 연결됨

**해결**:
- MetaMask에서 "Insectarium Testnet" 선택
- Chain ID: 43522 확인

### 문제: "프론트엔드가 로드되지 않음"

**원인**: Node modules 문제

**해결**:
```bash
cd app
rm -rf node_modules .next
npm install
npm run dev
```

---

## 📊 8단계: MemeX 통합 (선택사항)

### MemeX Factory 주소 설정

MemeX 팀에게 Factory 주소를 받은 후:

```bash
# PoDMemeXIntegration 컨트랙트 업데이트
cast send 0xYOUR_INTEGRATION_ADDRESS \
  "updateMemeXFactory(address)" 0xMEMEX_FACTORY_ADDRESS \
  --rpc-url https://rpc.insectarium.memecore.net \
  --private-key $PRIVATE_KEY
```

### MemeX 토큰 캠페인 생성

```bash
# 1. MemeX 토큰 발행 (app.memex.xyz 에서)
# 2. 토큰 주소 복사
# 3. PoDRewards에 캠페인 생성 (백엔드 API 통해)
```

---

## 🎯 9단계: 프로덕션 배포

### A. Vercel 배포 (프론트엔드)

```bash
cd app

# Vercel CLI 설치
npm i -g vercel

# 로그인
vercel login

# 배포
vercel

# 환경변수 Vercel 대시보드에서 설정:
# - NEXT_PUBLIC_PODSCORE_CONTRACT_ADDRESS
# - NEXT_PUBLIC_POD_REWARDS_ADDRESS
# - NEXT_PUBLIC_POD_INTEGRATION_ADDRESS
# - PRIVATE_KEY (백엔드용)
```

### B. 컨트랙트 검증 (Block Explorer 사용 가능시)

```bash
forge verify-contract \
  0xYOUR_CONTRACT_ADDRESS \
  src/PoDScore.sol:PoDScore \
  --chain-id 43522 \
  --verifier blockscout \
  --verifier-url https://explorer.insectarium.memecore.net/api
```

---

## 📚 추가 리소스

### 공식 문서

- **MemeCore Docs**: https://docs.memecore.com
- **MemeX GitBook**: https://memex-3.gitbook.io/memex
- **Foundry Book**: https://book.getfoundry.sh

### 커뮤니티

- **GitHub Issues**: https://github.com/your-repo/proof-of-dokhu/issues
- **MemeCore Discord**: [링크]
- **MemeX Telegram**: [링크]

### 개발자 도구

- **Remix IDE**: https://remix.ethereum.org (온라인 Solidity IDE)
- **Hardhat**: https://hardhat.org (대안 개발 프레임워크)
- **Etherscan**: Block explorer (MemeCore용은 TBD)

---

## 🎉 완료 체크리스트

배포가 완료되었는지 확인:

- [ ] Foundry 설치됨
- [ ] MetaMask에 Insectarium Testnet 추가됨
- [ ] 테스트넷 M 토큰 보유
- [ ] `.env` 파일 설정 완료
- [ ] `.env.local` 파일 설정 완료
- [ ] 스마트 컨트랙트 배포 성공
- [ ] 컨트랙트 주소 환경변수에 저장
- [ ] 프론트엔드 실행됨 (http://localhost:3000)
- [ ] 지갑 연결 성공
- [ ] 첫 미션 제출 성공
- [ ] PoD Score 증가 확인
- [ ] 모든 테스트 통과

---

## 💬 도움이 필요하신가요?

### 빠른 문의

```bash
# 로그 확인
cd app
npm run dev

# 브라우저 콘솔 열기 (F12)
# 에러 메시지 확인

# 컨트랙트 상태 확인
cast call 0xYOUR_PODSCORE_ADDRESS \
  "getPoDScore(address)(uint256)" YOUR_WALLET_ADDRESS \
  --rpc-url https://rpc.insectarium.memecore.net
```

### GitHub Issues

문제가 해결되지 않으면:

1. https://github.com/your-repo/proof-of-dokhu/issues
2. "New Issue" 클릭
3. 에러 메시지와 함께 상세히 설명

---

## 🚀 다음 단계

이제 완벽히 실행되었다면:

1. **더 많은 미션 완료**: PoD Score 올리기
2. **MemeX 캠페인 참여**: 토큰 보상 받기
3. **커스텀 미션 추가**: `lib/missions.ts` 수정
4. **커뮤니티 참여**: Discord/Telegram 가입
5. **해커톤 제출**: Memekathon Seoul 2025!

---

**축하합니다! 🎊 Proof-of-덕후를 성공적으로 실행했습니다!**

**No Bot, Only 덕후! 🔥**
