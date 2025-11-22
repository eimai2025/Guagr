'use client';

import { createContext, useContext, ReactNode, FC } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import { initialImages, GuagrImage, Transaction } from '@/lib/data';

interface WalletContextType {
  balance: number;
  transactions: Transaction[];
  images: GuagrImage[];
  addFunds: (amount: number) => void;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'timestamp'>) => void;
  setBalance: (newBalance: number) => void;
  addImage: (image: Omit<GuagrImage, 'id'>) => void;
  deleteImage: (id: string) => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [balance, setBalance] = useLocalStorage<number>('guagr-wallet-balance', 5000);
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('guagr-transactions', [
    {
      id: crypto.randomUUID(),
      type: 'deposit',
      amount: 5000,
      timestamp: new Date().toISOString(),
      description: 'Initial balance',
    },
  ]);
  const [images, setImages] = useLocalStorage<GuagrImage[]>('guagr-images', initialImages);

  const addFunds = (amount: number) => {
    const newBalance = balance + amount;
    setBalance(newBalance);
    addTransaction({
      type: 'deposit',
      amount,
      description: 'Added funds to wallet',
    });
  };
  
  const addTransaction = (transaction: Omit<Transaction, 'id' | 'timestamp'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
    };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const addImage = (image: Omit<GuagrImage, 'id'>) => {
    const newImage: GuagrImage = {
      ...image,
      id: `user-img-${crypto.randomUUID()}`
    };
    setImages(prev => [...prev, newImage]);
  }

  const deleteImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  }

  return (
    <WalletContext.Provider value={{ balance, setBalance, transactions, addFunds, addTransaction, images, addImage, deleteImage }}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = (): WalletContextType => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};
