// components/modals/WalletConnectModal.tsx
import React, { useState } from 'react';
import { useWalletContext } from '@/contexts/WalletContext';
import { isLightTheme, useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, Wallet, Trash2 } from 'lucide-react';

interface WalletConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WalletConnectModal: React.FC<WalletConnectModalProps> = ({ isOpen, onClose }) => {
  const { theme } = useTheme();
  const { wallets, addWallet, removeWallet } = useWalletContext();
  const [address, setAddress] = useState('');
  const [label, setLabel] = useState('');
  const [chain, setChain] = useState('eth');
  const [error, setError] = useState('');

  const isDark = !isLightTheme(theme);

  const validateAddress = (addr: string) => {
    return /^0x[a-fA-F0-9]{40}$/.test(addr);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!validateAddress(address)) {
      setError(isDark ? '> ERROR: Invalid wallet address format' : 'Invalid wallet address format');
      return;
    }

    if (wallets.find(w => w.address.toLowerCase() === address.toLowerCase())) {
      setError(isDark ? '> ERROR: Wallet already connected' : 'Wallet already connected');
      return;
    }

    addWallet({
      address,
      chain,
      label: label || undefined
    });
    
    setAddress('');
    setLabel('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
      />
      <div className={`relative z-10 w-full max-w-md rounded-lg border shadow-[var(--shadow-sm)] ${
        isDark 
          ? 'bg-[var(--surface)] border-[var(--border)] shadow-[var(--shadow-sm)]' 
          : 'bg-[var(--surface)] border-[var(--border)] shadow-[var(--shadow-sm)]'
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between p-4 border-b ${
          isDark ? 'border-[var(--border)]' : 'border-[var(--border)]'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded flex items-center justify-center border ${
              isDark 
                ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]' 
                : 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
            }`}>
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h2 className={`font-mono font-bold ${
                isDark ? 'text-[var(--text)]' : 'text-[var(--text)]'
              }`}>
                {isDark ? 'CONNECT_WALLET.exe' : 'Connect Wallet'}
              </h2>
              <p className={`font-mono text-xs ${
                isDark ? 'text-[var(--muted)]' : 'text-[var(--muted)]'
              }`}>
                {isDark ? 'Initialize wallet connection...' : 'Add a new wallet to track'}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className={`p-2 rounded transition-colors ${
              isDark 
                ? 'text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]' 
                : 'text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className={`block font-mono text-xs mb-1.5 ${
                isDark ? 'text-[var(--muted)]' : 'text-[var(--muted)]'
              }`}>
                WALLET ADDRESS *
              </label>
              <Input
                type="text"
                placeholder="0x..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={`font-mono text-sm border ${
                  isDark 
                    ? 'bg-[var(--bg)] border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--accent)]' 
                    : 'bg-[var(--surface-2)] border-[var(--border)] text-[var(--text)] focus:border-[var(--accent)]'
                }`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={`block font-mono text-xs mb-1.5 ${
                  isDark ? 'text-[var(--muted)]' : 'text-[var(--muted)]'
                }`}>
                  LABEL (OPTIONAL)
                </label>
                <Input
                  type="text"
                  placeholder="Main Wallet"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  className={`font-mono text-sm border ${
                    isDark 
                      ? 'bg-[var(--bg)] border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--accent)]' 
                      : 'bg-[var(--surface-2)] border-[var(--border)] text-[var(--text)] focus:border-[var(--accent)]'
                  }`}
                />
              </div>
              <div>
                <label className={`block font-mono text-xs mb-1.5 ${
                  isDark ? 'text-[var(--muted)]' : 'text-[var(--muted)]'
                }`}>
                  CHAIN *
                </label>
                <select 
                  value={chain} 
                  onChange={(e) => setChain(e.target.value)}
                  className={`w-full h-10 px-3 rounded-md font-mono text-sm border ${
                    isDark 
                      ? 'bg-[var(--bg)] border-[var(--border)] text-[var(--text)] focus:border-[var(--accent)]' 
                      : 'bg-[var(--surface-2)] border-[var(--border)] text-[var(--text)] focus:border-[var(--accent)]'
                  }`}
                >
                  <option value="eth">Ethereum</option>
                  <option value="bsc">BSC</option>
                  <option value="polygon">Polygon</option>
                  <option value="arbitrum">Arbitrum</option>
                  <option value="optimism">Optimism</option>
                </select>
              </div>
            </div>

            {error && (
              <p className={`font-mono text-xs ${
                isDark ? 'text-[var(--danger)]' : 'text-[var(--danger)]'
              }`}>
                {error}
              </p>
            )}

            <Button 
              type="submit"
              className={`w-full font-mono border-2 ${
                isDark 
                  ? 'bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent)] hover:bg-[var(--accent-strong)] ' 
                  : 'bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent)] hover:bg-[var(--accent-strong)]'
              }`}
            >
              <Wallet className="h-4 w-4 mr-2" />
              {isDark ? 'ADD_WALLET()' : 'Add Wallet'}
            </Button>
          </form>

          {/* Connected Wallets List */}
          {wallets.length > 0 && (
            <div className={`border-t pt-4 ${
              isDark ? 'border-[var(--border)]' : 'border-[var(--border)]'
            }`}>
              <h3 className={`font-mono text-xs mb-3 ${
                isDark ? 'text-[var(--muted)]' : 'text-[var(--muted)]'
              }`}>
                CONNECTED_WALLETS ({wallets.length})
              </h3>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {wallets.map((wallet) => (
                  <div 
                    key={wallet.address}
                    className={`flex items-center justify-between p-2 rounded border ${
                      isDark 
                        ? 'bg-[var(--bg)] border-[var(--border)]' 
                        : 'bg-[var(--surface-2)] border-[var(--border)]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        wallet.chain === 'eth' ? 'bg-[var(--accent)]' :
                        wallet.chain === 'bsc' ? 'bg-[var(--accent)]' :
                        wallet.chain === 'polygon' ? 'bg-[var(--accent)]' :
                        'bg-[var(--accent)]'
                      }`} />
                      <span className={`font-mono text-sm truncate ${
                        isDark ? 'text-[var(--text)]' : 'text-[var(--text)]'
                      }`}>
                        {wallet.label || `${wallet.address.slice(0, 6)}...${wallet.address.slice(-4)}`}
                      </span>
                      <span className={`font-mono text-xs px-1.5 py-0.5 rounded ${
                        isDark 
                          ? 'bg-[var(--bg)] text-[var(--muted)]' 
                          : 'bg-[var(--surface-2)] text-[var(--muted)]'
                      }`}>
                        {wallet.chain.toUpperCase()}
                      </span>
                    </div>
                    <button
                      onClick={() => removeWallet(wallet.address)}
                      className={`p-1.5 rounded transition-colors ${
                        isDark 
                          ? 'text-[var(--danger)] hover:bg-[color-mix(in_srgb,_var(--danger)_12%,_transparent)]' 
                          : 'text-[var(--danger)] hover:bg-[color-mix(in_srgb,_var(--danger)_12%,_transparent)]'
                      }`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
