import { mnemonicToSeedSync } from "bip39";
import nacl from 'tweetnacl';
import { derivePath } from "ed25519-hd-key";
import { Keypair, Connection, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { seedEncryption } from "./encryptions";
import bs58 from 'bs58';
import { useData } from "@/app/create_wallet/contexts/dataContext";

const connection = new Connection('https://api.mainnet-beta.solana.com');

interface DerivedWallet {
    publicKey: string,
    privateKey: string,
    publicKeyObj: PublicKey
}

interface WalletAddress {
    publicKey: string,
    privateKey: string,
    balance?: number
}

interface SolanaKeyGeneration {
    mnemonic: string[],
    hashedPassword: Uint8Array
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const SolanaKeyPairGeneration = async ({ mnemonic, hashedPassword }: SolanaKeyGeneration) => {
    try {
        if (!mnemonic || !hashedPassword) {
            console.log('credentials not found');
        }

        const Mnemonic = mnemonic.join(' ');
        const seed = mnemonicToSeedSync(Mnemonic);
        const seedString = seed.toString();

        const Encrypt = await seedEncryption({ seedPhrase: seedString, hash: hashedPassword });

        if (typeof localStorage !== 'undefined') {
            localStorage.setItem('Encrypted Seed Phrase', Encrypt);
        }

        const { setWalletData } = useData();
        const fundedAddress: WalletAddress[] = [];
        const nonInitializedAddress: string[] = [];
        const totalIterations = 200;
        const batchSize = 100;

        for (let batchStart = 0; batchStart <= totalIterations; batchStart += batchSize) {
            const batchEnd = Math.min(batchStart + batchSize, totalIterations);
            const derivedWallets: DerivedWallet[] = []

            for (let i = batchStart; i < batchEnd; i++) {
                const path = `m/44'/501'/${i}'/0'`
                const derivedSeed = derivePath(path, seed.toString('hex')).key;

                const secret = nacl.sign.keyPair.fromSeed(derivedSeed).secretKey;
                const privateKey = bs58.encode(secret);
                const publicKeyObj = Keypair.fromSecretKey(secret).publicKey;
                const publicKey = Keypair.fromSecretKey(secret).publicKey.toBase58();

                derivedWallets.push({
                    publicKey,
                    privateKey,
                    publicKeyObj
                });
            };

            try {
                let consecutiveEmpty = 0
                const accountInfos = await connection.getMultipleAccountsInfo(
                    derivedWallets.map(w => w.publicKeyObj)
                );

                for (let i = 0; i <= derivedWallets.length; i++) {
                    const wallet = derivedWallets[i];
                    const accountInfo = accountInfos[i];

                    if (accountInfo !== null) {
                        const walletInfo: WalletAddress = {
                            privateKey: wallet.privateKey,
                            publicKey: wallet.publicKey,
                            balance: accountInfo.lamports / LAMPORTS_PER_SOL
                        };
                        fundedAddress.push(walletInfo);
                        consecutiveEmpty = 0;
                    } else {
                        nonInitializedAddress.push(wallet.publicKey);
                        consecutiveEmpty++;
                    }

                    if (consecutiveEmpty >= 10) {
                        console.log(`Found 10 consecutive uninitialized addresses. Stopping scan.`);
                        return { fundedAddress, nonInitializedAddress };
                    }
                }

                if (batchEnd < totalIterations) {
                    await delay(500);
                }

            } catch (error: unknown) {
                console.error(`error fetching batch ${batchStart} - ${batchEnd}`, error);
                derivedWallets.forEach(w => nonInitializedAddress.push(w.publicKey));
            }
        }

        setWalletData(fundedAddress)
        return { fundedAddress, nonInitializedAddress };
    } catch (error: unknown) {
        console.error('Error in SolanaKeyPairGeneration:', error);
        throw error;
    }
}

