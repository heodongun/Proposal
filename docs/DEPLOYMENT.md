# Deployment Guide

Complete step-by-step guide to deploy Proof-of-덕후 to production.

---

## Prerequisites

- [ ] MetaMask wallet with testnet M tokens
- [ ] Foundry installed (`curl -L https://foundry.paradigm.xyz | bash && foundryup`)
- [ ] Node.js 18+ installed
- [ ] Domain name (optional, for frontend hosting)

---

## Step 1: Deploy Smart Contract

### 1.1 Setup Environment

```bash
cd contracts
cp .env.example .env
```

Edit `.env` and add:
```bash
PRIVATE_KEY=your_private_key_without_0x
RPC_URL=https://rpc.insectarium.memecore.net
CHAIN_ID=43522
```

### 1.2 Get Testnet Tokens

Visit: https://faucet.memecore.com/insectarium

Request tokens for your deployer address.

### 1.3 Test Contract Locally

```bash
forge test -vv
```

Expected output:
```
Running 15 tests for test/PoDScore.t.sol:PoDScoreTest
[PASS] testInitialState() (gas: 15234)
[PASS] testRecordMission() (gas: 89567)
...
Test result: ok. 15 passed; 0 failed; finished in 2.34s
```

### 1.4 Deploy to Insectarium Testnet

```bash
forge script script/Deploy.s.sol:DeployPoDScore \
  --rpc-url https://rpc.insectarium.memecore.net \
  --private-key $PRIVATE_KEY \
  --broadcast \
  --verify  # If block explorer is available
```

### 1.5 Save Contract Address

The deployment will output:
```
PoDScore deployed to: 0x1234567890abcdef...
Deployer address: 0xabcdef1234567890...
```

**IMPORTANT**: Save this contract address! You'll need it for the frontend.

Update `.env`:
```bash
PODSCORE_CONTRACT_ADDRESS=0x1234567890abcdef...
```

---

## Step 2: Deploy Frontend

### 2.1 Setup Environment

```bash
cd ../app
cp .env.local.example .env.local
```

Edit `.env.local`:
```bash
# Contract address from Step 1.5
NEXT_PUBLIC_PODSCORE_CONTRACT_ADDRESS=0x1234567890abcdef...

# Backend wallet (for recording missions on-chain)
PRIVATE_KEY=your_backend_wallet_private_key
RPC_URL=https://rpc.insectarium.memecore.net

# Optional: AI validation (future)
# OPENAI_API_KEY=
# ANTHROPIC_API_KEY=
```

### 2.2 Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 2.3 Test Locally

```bash
npm run dev
```

Open http://localhost:3000 and verify:
- [ ] Landing page loads
- [ ] Can connect MetaMask
- [ ] Can view missions
- [ ] Can submit a mission (test)

### 2.4 Build for Production

```bash
npm run build
```

### 2.5 Deploy to Hosting

#### Option A: Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Follow prompts and add environment variables in Vercel dashboard
```

In Vercel dashboard, add environment variables:
- `NEXT_PUBLIC_PODSCORE_CONTRACT_ADDRESS`
- `PRIVATE_KEY`
- `RPC_URL`

#### Option B: Self-Hosted

```bash
# Build
npm run build

# Start production server
npm run start

# Or use PM2 for process management
npm i -g pm2
pm2 start npm --name "pod-app" -- start
pm2 save
pm2 startup
```

#### Option C: Docker

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t proof-of-dokhu .
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_PODSCORE_CONTRACT_ADDRESS=0x... \
  -e PRIVATE_KEY=... \
  -e RPC_URL=https://rpc.insectarium.memecore.net \
  proof-of-dokhu
```

---

## Step 3: Post-Deployment Verification

### 3.1 Verify Smart Contract

Check on MemeCore block explorer (if available):
- Contract address is deployed
- Contract is verified (if explorer supports it)
- Can read `getPoDScore` function

### 3.2 Test Full Flow

1. Connect wallet to your deployed frontend
2. Complete an EASY mission
3. Verify PoD Score increases on-chain
4. Check transaction on block explorer

### 3.3 Monitor Backend Wallet

The backend wallet (used in `/api/submissions`) needs M tokens to pay gas.

Set up monitoring:
```bash
# Check balance
cast balance $BACKEND_ADDRESS --rpc-url https://rpc.insectarium.memecore.net

# Set up alert if balance < 0.1 M
```

---

## Step 4: Domain & DNS (Optional)

### 4.1 Configure Custom Domain

In Vercel:
1. Go to project settings
2. Add custom domain
3. Follow DNS configuration instructions

For self-hosted:
1. Point A record to your server IP
2. Configure nginx/Apache reverse proxy
3. Set up SSL with Let's Encrypt

Example nginx config:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## Step 5: Monitoring & Maintenance

### 5.1 Backend Wallet Monitoring

Create a script to check backend wallet balance:

```bash
#!/bin/bash
# check-balance.sh

BACKEND_ADDRESS="0x..."
RPC_URL="https://rpc.insectarium.memecore.net"
MIN_BALANCE=100000000000000000  # 0.1 M in wei

BALANCE=$(cast balance $BACKEND_ADDRESS --rpc-url $RPC_URL)

if [ "$BALANCE" -lt "$MIN_BALANCE" ]; then
  echo "WARNING: Backend wallet balance low!"
  echo "Balance: $BALANCE wei"
  # Send alert (email, Telegram, Discord, etc.)
fi
```

Run with cron:
```bash
0 */6 * * * /path/to/check-balance.sh
```

### 5.2 Application Monitoring

Set up:
- **Uptime monitoring**: Pingdom, UptimeRobot
- **Error tracking**: Sentry
- **Analytics**: Google Analytics, Plausible

### 5.3 Smart Contract Events

Monitor `MissionRecorded` events:

```typescript
// monitor-events.ts
import { createPublicClient, http } from 'viem';
import { insectariumTestnet } from './lib/memecoreClient';

const client = createPublicClient({
  chain: insectariumTestnet,
  transport: http(),
});

const unwatch = client.watchContractEvent({
  address: PODSCORE_CONTRACT_ADDRESS,
  abi: PODSCORE_ABI,
  eventName: 'MissionRecorded',
  onLogs: (logs) => {
    console.log('New mission recorded:', logs);
    // Send to analytics, database, etc.
  },
});
```

---

## Step 6: Scaling Considerations

### 6.1 Backend Optimization

For high traffic:
- Use Redis for mission caching
- Implement rate limiting
- Add database for mission history
- Use queue system (Bull, BullMQ) for submissions

### 6.2 Multi-Verifier Setup

Replace `Ownable` with `AccessControl`:

```solidity
// In PoDScore.sol
import "@openzeppelin/contracts/access/AccessControl.sol";

contract PoDScore is AccessControl {
    bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER_ROLE");

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(VERIFIER_ROLE, msg.sender);
    }

    function recordMission(...) external onlyRole(VERIFIER_ROLE) {
        // ...
    }
}
```

Deploy new version and grant VERIFIER_ROLE to multiple backend wallets.

### 6.3 Database Schema (Optional)

For storing off-chain data:

```sql
CREATE TABLE missions (
  id VARCHAR(50) PRIMARY KEY,
  difficulty VARCHAR(10),
  title VARCHAR(200),
  description TEXT,
  score_delta INT,
  requirements JSON
);

CREATE TABLE submissions (
  id SERIAL PRIMARY KEY,
  user_address VARCHAR(42),
  mission_id VARCHAR(50),
  image_url TEXT,
  user_comment TEXT,
  result_hash VARCHAR(66),
  tx_hash VARCHAR(66),
  validated BOOLEAN,
  validation_confidence DECIMAL(3,2),
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (mission_id) REFERENCES missions(id)
);

CREATE INDEX idx_user_submissions ON submissions(user_address);
CREATE INDEX idx_mission_submissions ON submissions(mission_id);
```

---

## Troubleshooting

### Contract Deployment Fails

**Error**: "insufficient funds"
- **Solution**: Get more testnet M from faucet

**Error**: "nonce too low"
- **Solution**: Reset MetaMask account or wait for pending tx

**Error**: "gas estimation failed"
- **Solution**: Check contract compilation errors

### Frontend Issues

**Error**: "Cannot read properties of undefined (reading 'getPoDScore')"
- **Solution**: Check `NEXT_PUBLIC_PODSCORE_CONTRACT_ADDRESS` is set correctly

**Error**: "User rejected the request"
- **Solution**: User cancelled MetaMask transaction (expected behavior)

**Error**: "network mismatch"
- **Solution**: User needs to switch to Insectarium Testnet in MetaMask

### Backend API Issues

**Error**: "PRIVATE_KEY not configured"
- **Solution**: Add backend wallet private key to `.env.local`

**Error**: "Failed to record mission on-chain"
- **Solution**: Check backend wallet has enough M for gas

---

## Security Checklist

- [ ] Private keys stored in `.env` files (not committed to git)
- [ ] `.gitignore` includes `.env`, `.env.local`
- [ ] Backend wallet has limited funds (only for gas)
- [ ] Rate limiting on API endpoints
- [ ] Input validation on all user submissions
- [ ] HTTPS enabled for production domain
- [ ] CORS configured properly
- [ ] No sensitive data logged in production

---

## Rollback Procedure

If you need to rollback:

1. **Smart Contract**: Deploy new version (contracts are immutable)
2. **Frontend**: Revert to previous Vercel deployment or git commit
3. **Database**: Restore from backup

---

## Production Mainnet Deployment

When MemeCore mainnet launches:

1. Update RPC URLs to mainnet endpoints
2. Redeploy contract to mainnet
3. Update frontend environment variables
4. Test thoroughly on mainnet
5. Announce to community

**DO NOT** use testnet private keys on mainnet!

---

## Support

For deployment issues:
- GitHub Issues: https://github.com/your-username/proof-of-dokhu/issues
- MemeCore Discord: [Link to community]
- Email: support@yourdomain.com

---

**Good luck with your deployment! 🚀**
