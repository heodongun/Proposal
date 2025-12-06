/**
 * wagmi Configuration for MemeCore Insectarium Testnet
 */

import { http, createConfig } from 'wagmi';
import { defineChain } from 'viem';
import { injected } from 'wagmi/connectors';

/**
 * MemeCore Insectarium Testnet Chain Definition
 */
export const insectariumTestnet = defineChain({
  id: 43522,
  name: 'MemeCore Insectarium Testnet',
  network: 'insectarium',
  nativeCurrency: {
    name: 'MemeCore',
    symbol: 'M',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ['https://rpc.insectarium.memecore.net'],
      webSocket: ['wss://ws.insectarium.memecore.net'],
    },
    public: {
      http: ['https://rpc.insectarium.memecore.net'],
      webSocket: ['wss://ws.insectarium.memecore.net'],
    },
  },
  blockExplorers: {
    default: {
      name: 'MemeCore Explorer',
      url: 'https://explorer.insectarium.memecore.net', // TBD
    },
  },
  testnet: true,
});

/**
 * wagmi Configuration
 */
export const config = createConfig({
  chains: [insectariumTestnet],
  connectors: [
    injected({
      target: 'metaMask',
    }),
  ],
  transports: {
    [insectariumTestnet.id]: http(),
  },
});

declare module 'wagmi' {
  interface Register {
    config: typeof config;
  }
}
