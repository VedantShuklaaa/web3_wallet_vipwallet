'use client';
import React, { createContext, useContext, useState } from 'react';

interface WalletData {
    publicKey: string;
    privateKey: string;
    balance?: number;
}


interface PasswordContextType {
    hashedPassword: Uint8Array | null;
    setHashedPassword: (hash: Uint8Array) => void;
    mnemonic: string[] | null;
    sendMnemonic: (mnemonic: string[]) => void;
    walletData: WalletData[] | null;
    setWalletData: (walletData: WalletData[]) => void;
}

const PasswordContext = createContext<PasswordContextType | undefined>(undefined);

export function PasswordProvider({ children }: { children: React.ReactNode }) {
    const [hashedPassword, setHashedPassword] = useState<Uint8Array | null>(null);
    const [mnemonic, sendMnemonic] = useState<string[]>([])
    const [walletData, setWalletData] = useState<WalletData[]>([])
    
    return (
        <PasswordContext.Provider value={{ hashedPassword, setHashedPassword, mnemonic, sendMnemonic, walletData, setWalletData }}>
            {children}
        </PasswordContext.Provider>
    );
}

export function useData() {
    const context = useContext(PasswordContext);
    if (!context) {
        throw new Error('usePassword must be used within PasswordProvider');
    }
    return context;
}