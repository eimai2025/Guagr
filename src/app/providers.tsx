'use client';

import { WalletProvider } from '@/contexts/wallet-context';
import { Toaster } from '@/components/ui/toaster';
import { ReactNode } from 'react';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <WalletProvider>
      {children}
      <Toaster />
    </WalletProvider>
  );
}
