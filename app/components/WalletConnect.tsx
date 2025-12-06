'use client';

import { useState, useEffect } from 'react';
import { useAccount, useConnect, useDisconnect } from 'wagmi';

export function WalletConnect() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-2">
        <div className="px-3 py-1.5 border border-pod-neon/50 bg-pod-neon/10 rounded flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-pod-neon animate-pulse"></div>
          <p className="text-xs font-mono text-pod-neon tracking-wider">
            {address.slice(0, 6)}...{address.slice(-4)}
          </p>
        </div>
        <button
          onClick={() => disconnect()}
          className="px-3 py-1.5 border border-red-900/50 text-red-500 bg-red-900/10 rounded hover:bg-red-900/30 transition text-xs font-mono"
        >
          [LOGOUT]
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center">
      {connectors.map((connector) => (
        <button
          key={connector.id}
          onClick={() => connect({ connector })}
          className="px-4 py-2 bg-pod-neon text-black rounded hover:bg-pod-neon/80 transition font-bold font-mono text-sm uppercase tracking-wider flex items-center gap-2"
        >
          <span className="w-2 h-2 bg-black rounded-full"></span>
          지갑 연결
        </button>
      ))}
    </div>
  );
}
