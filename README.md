# Proof-of-덕후 (PoD) - Decentralized Proof-of-Human Protocol

> **Prove your humanity through 덕질 (passionate fandom activities), not personal data**

Built for **Memekathon Seoul 2025** on MemeCore L1

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![MemeCore](https://img.shields.io/badge/MemeCore-Insectarium%20Testnet-purple.svg)
![Solidity](https://img.shields.io/badge/Solidity-^0.8.20-363636.svg)
![Next.js](https://img.shields.io/badge/Next.js-14.0-black.svg)

---

## 🎯 What is Proof-of-덕후?

Traditional Proof-of-Human protocols require:
- ❌ Passport/ID verification
- ❌ Facial recognition
- ❌ Sensitive personal data
- ❌ Centralized KYC services

**Proof-of-덕후 (PoD)** takes a different approach:

- ✅ Complete **creative missions** that AI can't easily fake
- ✅ Earn **on-chain PoD Score** without revealing personal information
- ✅ Use your score for **SocialFi whitelists, voting rights, rewards**
- ✅ **Decentralized** and **privacy-preserving**

### Why "덕질" (Deok-jil)?

"덕질" is a Korean term for passionate fandom activities. The missions are designed to be:

1. **AI-Hard**: Require creativity, physical effort, and human embarrassment
2. **Privacy-Preserving**: No facial recognition or personal data
3. **Fun & Engaging**: Like a game, not a chore
4. **Culturally Resonant**: Celebrates internet culture and meme communities

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    PoD System Architecture                   │
└─────────────────────────────────────────────────────────────┘

┌──────────────────┐         ┌──────────────────┐
│   Web3 Wallet    │◄────────┤   Frontend dApp  │
│   (MetaMask)     │         │   (Next.js)      │
└────────┬─────────┘         └────────┬─────────┘
         │                            │
         │ Sign Tx                    │ API Calls
         │                            │
         ▼                            ▼
┌─────────────────────────────────────────────┐
│        MemeCore Insectarium Testnet         │
│  ┌───────────────────────────────────────┐  │
│  │     PoDScore Smart Contract           │  │
│  │  - podScore mapping                   │  │
│  │  - recordMission()                    │  │
│  │  - getPoDScore()                      │  │
│  └───────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
         ▲                            │
         │ Call Contract              │ Read Events
         │                            │
┌────────┴─────────┐         ┌────────▼─────────┐
│  Backend API     │         │   Integration    │
│  (Next.js API)   │         │   (MemeX/dApps)  │
│  - /api/missions │         │   - Read PoD     │
│  - /api/submit   │         │   - Gate Access  │
│  - AI Validator  │         │   - Whitelist    │
└──────────────────┘         └──────────────────┘
```

---

## 📁 Project Structure

```
proof-of-dokhu/
├── contracts/              # Foundry Smart Contracts
│   ├── foundry.toml       # Foundry configuration
│   ├── src/
│   │   └── PoDScore.sol   # Main PoD Score contract
│   ├── test/
│   │   └── PoDScore.t.sol # Contract tests
│   ├── script/
│   │   └── Deploy.s.sol   # Deployment script
│   └── .env.example       # Environment template
│
├── app/                    # Next.js Frontend + Backend
│   ├── app/
│   │   ├── page.tsx           # Landing page
│   │   ├── dashboard/
│   │   │   └── page.tsx       # User dashboard
│   │   ├── api/
│   │   │   ├── missions/      # Mission list API
│   │   │   └── submissions/   # Submission handler API
│   │   ├── layout.tsx
│   │   └── providers.tsx
│   ├── components/
│   │   ├── WalletConnect.tsx  # Wallet connection
│   │   ├── MissionCard.tsx    # Mission display
│   │   ├── ScoreBadge.tsx     # PoD score display
│   │   └── SubmitModal.tsx    # Submission form
│   ├── lib/
│   │   ├── memecoreClient.ts  # wagmi configuration
│   │   ├── contract.ts        # Contract ABI & address
│   │   ├── missions.ts        # Mission definitions
│   │   └── validator.ts       # AI validation stub
│   └── package.json
│
└── README.md               # This file
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm/yarn/pnpm
- **Foundry** (for smart contract development)
- **MetaMask** wallet
- **MemeCore Insectarium Testnet** configured in MetaMask

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/proof-of-dokhu.git
cd proof-of-dokhu
```

### 2. Smart Contract Setup

```bash
cd contracts

# Install Foundry (if not already installed)
curl -L https://foundry.paradigm.xyz | bash
foundryup

# Install dependencies
forge install OpenZeppelin/openzeppelin-contracts

# Run tests
forge test

# Configure environment
cp .env.example .env
# Edit .env and add your PRIVATE_KEY

# Deploy to Insectarium Testnet
forge script script/Deploy.s.sol:DeployPoDScore \
  --rpc-url https://rpc.insectarium.memecore.net \
  --private-key $PRIVATE_KEY \
  --broadcast

# Copy the deployed contract address
```

### 3. Frontend Setup

```bash
cd ../app

# Install dependencies
npm install  # or yarn / pnpm install

# Configure environment
cp .env.local.example .env.local

# Edit .env.local and add:
# - NEXT_PUBLIC_PODSCORE_CONTRACT_ADDRESS (from deployment)
# - PRIVATE_KEY (backend wallet for recording missions)
# - RPC_URL (https://rpc.insectarium.memecore.net)

# Run development server
npm run dev
```

### 4. Configure MetaMask

Add MemeCore Insectarium Testnet to MetaMask:

- **Network Name**: MemeCore Insectarium Testnet
- **RPC URL**: https://rpc.insectarium.memecore.net
- **Chain ID**: 43522
- **Currency Symbol**: M
- **Block Explorer**: TBD

Get testnet tokens: https://faucet.memecore.com/insectarium

### 5. Open the App

Navigate to http://localhost:3000 and start completing missions!

---

## 🎮 How to Use

### For Users

1. **Connect Wallet**: Click "Connect MetaMask" on the landing page
2. **View Missions**: See today's featured missions on the dashboard
3. **Complete Mission**: Follow mission requirements (handwriting, poses, items, etc.)
4. **Submit Proof**: Upload image and submit for verification
5. **Earn PoD Score**: Receive points on-chain after validation

### Mission Difficulty Tiers

| Tier | Score | Examples |
|------|-------|----------|
| 🟢 **EASY** | +1 | Handwritten text, simple item collection |
| 🟡 **NORMAL** | +2 | Multiple items with poses, rainbow colors |
| 🔴 **HARD** | +3~5 | Outdoor missions, time-specific, dance videos |

### PoD Tiers

| Tier | Required Score | Badge |
|------|----------------|-------|
| 🗺️ **Tourist** | 0-4 | Just getting started |
| 🌱 **Newbie** | 5-19 | Learning the ways |
| 🔥 **Hardcore** | 20-49 | Serious 덕후 |
| 👑 **Citizen** | 50+ | True believer |

---

## 🔧 Development

### Smart Contract

```bash
cd contracts

# Compile
forge build

# Test
forge test

# Test with gas report
forge test --gas-report

# Test with verbosity
forge test -vvv

# Coverage
forge coverage
```

### Frontend

```bash
cd app

# Development
npm run dev

# Build
npm run build

# Start production server
npm run start

# Lint
npm run lint
```

---

## 🌐 MemeCore Network Information

### Insectarium Testnet

- **Chain ID**: 43522
- **RPC URL**: https://rpc.insectarium.memecore.net
- **WebSocket**: wss://ws.insectarium.memecore.net
- **Symbol**: M
- **Faucet**: https://faucet.memecore.com/insectarium
- **Explorer**: TBD

### Official Documentation

- **Quickstart**: https://docs.memecore.com/developer-guide/quickstart
- **Network Info**: https://docs.memecore.com/memecore/connect-to-memecore
- **Deploying Contracts**: https://docs.memecore.com/developer-guide/deploying-smart-contracts

---

## 🔗 Integration with MemeX & SocialFi

The PoD Score is designed to be composable with other dApps on MemeCore.

### Reading PoD Score (Example)

```solidity
interface IPoDScore {
    function getPoDScore(address user) external view returns (uint256);
    function getPoDTier(address user) external view returns (uint8);
}

contract MyDApp {
    IPoDScore public podScore;

    constructor(address _podScoreAddress) {
        podScore = IPoDScore(_podScoreAddress);
    }

    // Example: Whitelist only Hardcore+ users
    function isWhitelisted(address user) public view returns (bool) {
        return podScore.getPoDScore(user) >= 20;
    }

    // Example: Give voting power based on tier
    function getVotingPower(address user) public view returns (uint256) {
        uint8 tier = podScore.getPoDTier(user);
        if (tier == 3) return 4; // Citizen: 4 votes
        if (tier == 2) return 2; // Hardcore: 2 votes
        if (tier == 1) return 1; // Newbie: 1 vote
        return 0;                 // Tourist: 0 votes
    }
}
```

### Use Cases

- **MemeX Campaigns**: "PoD Score ≥ 20 to participate"
- **Airdrop Distribution**: Higher PoD Score = more tokens
- **Voting Rights**: Tier-based voting power
- **NFT Minting**: Exclusive access for high-tier users
- **SocialFi Rewards**: Bonus rewards for active 덕후s

---

## 🛡️ Security & Privacy

### What's On-Chain

✅ **Stored**:
- User's wallet address
- PoD Score (number)
- Mission IDs (hashed)
- Result hashes (keccak256 of off-chain data)
- Timestamps

❌ **NOT Stored**:
- Original images
- Personal information
- Facial data
- Real names or IDs

### AI Validation (Future)

In MVP, validation is a simple stub. Production implementation would integrate:

- **OpenAI GPT-4 Vision**: Image analysis
- **Anthropic Claude Vision**: Multi-modal validation
- **Google Gemini Vision**: Additional verification

Validation prompt example:
```
Check if image contains:
- Handwritten text: "I ❤️ MEMECORE"
- Human hand visible
- Correct item count
- Specific pose
```

---

## 🚧 Roadmap

### ✅ MVP (Current)

- [x] PoDScore smart contract on MemeCore
- [x] Basic mission system (13 missions)
- [x] Web UI with wallet connection
- [x] Stub AI validation
- [x] On-chain score recording

### 🔜 Phase 2

- [ ] Real AI validation (GPT-4 Vision / Claude)
- [ ] IPFS integration for image storage
- [ ] Mission diversity bonus
- [ ] Score decay mechanism
- [ ] Multi-verifier support (AccessControl)

### 🔮 Phase 3

- [ ] MemeX integration
- [ ] DAO governance for mission creation
- [ ] NFT badges for tiers
- [ ] Social features (leaderboard, challenges)
- [ ] Mobile app

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **MemeCore Team** for the hackathon and L1 infrastructure
- **OpenZeppelin** for secure smart contract libraries
- **Foundry** for blazing-fast Solidity development
- **Next.js & wagmi** for excellent Web3 DX
- **The 덕후 community** for inspiration

---

## 📞 Contact & Support

- **GitHub Issues**: [Report bugs or request features](https://github.com/your-username/proof-of-dokhu/issues)
- **Twitter**: [@YourHandle](https://twitter.com/yourhandle)
- **Email**: your.email@example.com

---

## 🎉 Built for Memekathon Seoul 2025

This project demonstrates:

✅ **Decentralized Proof-of-Human** without personal data
✅ **MemeCore L1** smart contract deployment
✅ **SocialFi Integration** readiness
✅ **Privacy-First** design philosophy
✅ **Community Engagement** through gamification

**No passport, no facial scan, just pure 덕질 energy! 🚀**

---

<div align="center">
  <p>Made with ❤️ and 덕질 on MemeCore</p>
  <p>
    <a href="https://memecore.com">MemeCore</a> •
    <a href="https://docs.memecore.com">Documentation</a> •
    <a href="https://faucet.memecore.com/insectarium">Faucet</a>
  </p>
</div>
