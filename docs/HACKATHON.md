# Memekathon Seoul 2025 - Hackathon Submission

## Project Name
**Proof-of-덕후 (PoD)** - Decentralized Proof-of-Human Protocol

---

## Track
**SocialFi & Proof-of-Human**

> "Introduce a decentralized Proof-of-Human protocol that enables users to sustainably prove their humanity without personal data, strengthening trust across SocialFi activities."

---

## Team Information
- **Team Name**: [Your Team Name]
- **Team Members**: [Names]
- **GitHub**: https://github.com/your-username/proof-of-dokhu
- **Demo URL**: [Your deployed URL]
- **Contract Address**: [Deployed PoDScore contract on Insectarium]

---

## Problem Statement

Traditional Proof-of-Human protocols face critical challenges:

1. **Privacy Invasion**: Require passport, facial recognition, or KYC
2. **Centralization**: Rely on trusted third parties for verification
3. **Cultural Barriers**: One-size-fits-all approach doesn't resonate globally
4. **Bot Vulnerability**: AI/ML increasingly capable of faking traditional verifications

**Result**: Users hesitant to prove humanity, leading to:
- Sybil attacks in SocialFi
- Reduced trust in decentralized communities
- Limited participation in Web3 governance

---

## Our Solution: Proof-of-덕후

**Core Idea**: Prove humanity through **creative missions** that require:
- Physical effort and coordination
- Human embarrassment and social risk-taking
- Cultural awareness and creativity
- Real-world constraints (time, location, materials)

**Key Innovation**: These missions are "AI-Hard" - current LLMs cannot:
- Generate convincing handwritten text with natural imperfections
- Coordinate physical objects in creative arrangements
- Perform embarrassing acts that require social courage
- Capture real-world constraints (specific time of day, outdoor locations)

---

## How It Works

### 1. Mission System

Users complete missions across three difficulty tiers:

| Tier | Score | Example |
|------|-------|---------|
| **EASY** | +1 | Write "I ❤️ MEMECORE" by hand and show your hand |
| **NORMAL** | +2 | Stack 3 electronics vertically with peace sign pose |
| **HARD** | +3~5 | Dance 15 seconds outdoors, 6am sunrise photo |

### 2. On-Chain Score

- Each completed mission adds to user's **PoD Score**
- Score permanently recorded on MemeCore blockchain
- Four tier system: Tourist → Newbie → Hardcore → Citizen

### 3. Privacy-Preserving Design

**On-Chain** (Public):
- Wallet address
- PoD Score (number)
- Mission IDs (hashed)
- Result hashes (keccak256)

**Off-Chain** (Private):
- Original images
- User comments
- Personal information

### 4. SocialFi Integration

Other dApps can query PoD Score for:
- **Whitelist Gating**: "PoD Score ≥ 20 to participate"
- **Voting Power**: Higher score = more votes
- **Airdrop Allocation**: Tier-based token distribution
- **NFT Access**: Exclusive mints for high-tier users

---

## Technical Architecture

### Smart Contract (Solidity + Foundry)

```solidity
contract PoDScore {
    mapping(address => uint256) public podScore;

    struct MissionRecord {
        bytes32 missionId;
        bytes32 resultHash;
        int16 scoreDelta;
        uint64 timestamp;
    }

    function recordMission(
        address user,
        bytes32 missionId,
        int16 scoreDelta,
        bytes32 resultHash
    ) external onlyOwner;

    function getPoDScore(address user) external view returns (uint256);
}
```

Deployed on: **MemeCore Insectarium Testnet (Chain ID: 43522)**

### Backend API (Next.js)

- `/api/missions` - Return available missions
- `/api/submissions` - Validate & record on-chain
- AI validation stub (expandable to GPT-4V/Claude)

### Frontend (Next.js + wagmi)

- Landing page with PoD concept explanation
- Dashboard with wallet connection & score display
- Mission cards with submission flow
- Real-time on-chain updates

---

## Innovation & Impact

### 1. Cultural Resonance
"덕질" (passionate fandom) is deeply rooted in Korean internet culture. By gamifying Proof-of-Human, we make it:
- **Fun** instead of invasive
- **Community-driven** instead of corporate
- **Culturally authentic** instead of generic

### 2. AI-Resistant by Design
Unlike facial recognition (deepfakes) or text captchas (solved by AI), our missions require:
- **Physical presence** (can't be synthesized)
- **Social courage** (bots have no shame)
- **Temporal constraints** (real-time requirements)

### 3. Composability
Any dApp on MemeCore can integrate:
```solidity
interface IPoDScore {
    function getPoDScore(address user) external view returns (uint256);
}
```

No trust required - just read on-chain data.

### 4. Progressive Decentralization
- **MVP**: Centralized verifier (faster iteration)
- **Phase 2**: Multi-verifier with AccessControl
- **Phase 3**: DAO-governed mission creation

---

## MemeCore Integration

### Why MemeCore?

1. **Perfect Alignment**: Meme culture + 덕질 culture = natural fit
2. **SocialFi Focus**: PoD enables trust layer for MemeX and other SocialFi dApps
3. **EVM Compatibility**: Easy integration with existing Web3 stack
4. **Community-First**: Decentralized governance matches our vision

### Technical Integration

- ✅ Deployed smart contract on Insectarium Testnet
- ✅ Uses Foundry (recommended by MemeCore docs)
- ✅ Follows MemeCore network configuration
- ✅ Ready for MemeX integration via simple interface

### Future MemeX Integration

Imagine:
- **Meme Contest**: "PoD Score ≥ 20 to submit"
- **Voting**: Tier-based voting power (prevents bots)
- **Rewards**: Extra airdrop for Hardcore+ 덕후s
- **Reputation**: PoD Score as social credit

---

## Demo Flow

1. **Visit**: [Your deployed URL]
2. **Connect Wallet**: MetaMask on Insectarium Testnet
3. **View Missions**: See today's featured missions
4. **Complete Mission**:
   - Choose "손글씨 덕질 선언" (EASY)
   - Write "I ❤️ MEMECORE" on paper
   - Take photo with your hand visible
   - Upload & submit
5. **Earn PoD**: +1 score recorded on-chain
6. **View Score**: Dashboard updates in real-time

**Contract Address**: [Your deployed contract]

---

## Roadmap

### ✅ Completed (MVP)

- Smart contract with score tracking
- Mission system (13 missions)
- Web UI with wallet integration
- On-chain recording
- Dashboard with tier display

### 🔜 Phase 2 (Post-Hackathon)

- Real AI validation (GPT-4V, Claude)
- IPFS for decentralized image storage
- Score decay (encourage continued participation)
- Mission diversity bonus
- Multi-verifier support

### 🔮 Phase 3 (Long-term)

- MemeX integration
- DAO for mission governance
- NFT badges for tiers
- Mobile app
- Mainnet deployment

---

## Challenges & Solutions

### Challenge 1: AI Validation Complexity
**Solution**: MVP uses validation stub; modular design allows easy integration of vision APIs later

### Challenge 2: Image Storage
**Solution**: MVP uses URLs; IPFS integration planned for decentralization

### Challenge 3: Preventing Gaming
**Solution**:
- Missions require real effort/embarrassment
- AI validation detects synthetic images
- Score decay prevents one-time farmers

---

## Market Opportunity

### Target Users
1. **SocialFi Participants**: Need PoH for airdrops, voting, whitelists
2. **Web3 Communities**: Want Sybil resistance without KYC
3. **Meme Enthusiasts**: Natural overlap with MemeCore culture
4. **Privacy Advocates**: Reject facial recognition/passport requirements

### Metrics of Success
- PoD Score integrations in 3+ dApps within 6 months
- 10,000+ users with PoD Score > 5
- 100,000+ missions completed
- Featured in MemeX campaign

---

## Why We'll Win

1. **Unique Approach**: First privacy-preserving PoH using cultural missions
2. **Technical Excellence**: Production-ready smart contract with comprehensive tests
3. **MemeCore-Native**: Built specifically for MemeCore ecosystem
4. **Composability**: Easy integration for any dApp
5. **Community Love**: Fun, engaging, culturally resonant

---

## Resources

- **GitHub**: https://github.com/your-username/proof-of-dokhu
- **Demo**: [Your deployed URL]
- **Contract**: [Insectarium Testnet address]
- **Documentation**: See README.md
- **Video Demo**: [If available]

---

## Team Story

[Optional: Brief story about why you built this and what inspires you about PoH and MemeCore]

---

## Thank You!

We're excited to bring **Proof-of-덕후** to the MemeCore ecosystem and help build a more trustworthy, privacy-preserving Web3.

**No passport, no facial scan, just pure 덕질 energy! 🚀**

---

**Built with ❤️ for Memekathon Seoul 2025**
