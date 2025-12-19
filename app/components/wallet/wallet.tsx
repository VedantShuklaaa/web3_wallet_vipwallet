"use client";
import { cn } from "@/lib/utils";
import React, { useState,  } from "react";
import { generateMnemonic } from "bip39";
import { hashPassword, seedEncryption } from "@/lib/crypto/encryptions";
import Image from "next/image";
import { Boxes, Boxes2 } from "@/components/ui/box/box";
import { useRouter } from "next/navigation";

interface BackgroundProps {
    children: React.ReactNode,
    className?: string,
}

const DotBackground: React.FC<BackgroundProps> = ({
    children,
    className = ""
}) => {
    return (
        <div className={`relative flex h-screen w-full items-center justify-center bg-card z-50 ${className}`}>
            <div
                className={cn(
                    "absolute inset-0",
                    `bg-size-[25px_25px]`,
                    `bg-[radial-gradient(#1a1818_1px,transparent_1px)]`,
                    `dark:bg-[radial-gradient(#706f6f_1px,transparent_1px)]`,
                )}
            />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-background" style={{ maskImage: "radial-gradient(ellipse at center, transparent 20%, black)" }}></div>
            {children}
        </div>
    )
}

export default function Wallet() {

    const router = useRouter();

    const [plainTextPassword, setPlainTextPassword] = useState<string>('')
    const [hashedPass, setHashedPass] = useState<Uint8Array>()
    const [mnemonic, setMnemonic] = useState<string[]>([])
    const [createNewWallet, setCreateNewWallet] = useState<boolean>(false);

    const hashPass = async () => {
        const pass = await hashPassword(plainTextPassword);
        setHashedPass(pass);

        const mnemonicToString = mnemonic.toString();
        console.log("mnemonic to string: ", mnemonicToString);
        const encrypt = await seedEncryption({ seedPhrase: mnemonicToString, hash: pass })
        console.log("encrypted Seed: ", encrypt)
    }

    const createMnemonic = () => {
        const mnemonic = generateMnemonic().split(' ');
        setMnemonic(mnemonic)
    }

    const [isChecked, setIsChecked] = useState(false);

    const handleCheckboxChange = (e: any) => {
        setIsChecked(e.target.checked);
    }

    return (
        <div className="h-screen w-full flex flex-col font-mono">
            <DotBackground>
                <Boxes>
                    <div className="h-[95vh] w-[85vw] lg:w-[60vw] xl:w-[50vw] 2xl:w-[40vw] rounded-xl dark:border-none flex flex-col gap-4 items-center justify-between p-10 z-50">
                        <div className="flex flex-col items-center justify-center gap-10">
                            <div className="h-55 w-55 rounded-full border border-white/10 flex items-center justify-center bg-black/40 ">
                                <Image
                                    src="/logo-bg.png"
                                    height={200}
                                    width={200}
                                    alt="LOGO"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <p className="text-xl xl:text-2xl text-center">
                                    Welcome back to VipWallet
                                </p>
                                <p className="text-md xl:text-lg text-center">
                                    You will use this wallet to send and recieve crypto and NFTs
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-col items-center justify-center gap-5">
                            <div className="flex items-center justify-center gap-4">
                                <input type="checkbox" checked={isChecked} onChange={handleCheckboxChange} className="h-6 w-6" />
                                <span>
                                    <p className="text-sm 2xl:text-md">
                                        I agree the <span className="text-blue-500 cursor-pointer">Terms and Services</span>
                                    </p>
                                </span>
                            </div>
                            <div className="flex items-center justify-center gap-1 lg:gap-3 2xl:gap-5">
                                <div className="cursor-pointer" onClick={() => router.push('/import_wallet')}>
                                    <Boxes2 className="h-12 2xl:h-15 w-[38vw] lg:w-[25vw] xl:w-[15vw] 2xl:w-[15vw] flex items-center justify-center text-sm xl:text-md 2xl:text-lg">
                                        Import Wallet
                                    </Boxes2>
                                </div>
                                <div className="cursor-pointer" onClick={() => router.push('/create_wallet')}>
                                    <Boxes2 className="h-12 2xl:h-15 w-[38vw] lg:w-[25vw] xl:w-[15vw] 2xl:w-[15vw] flex items-center justify-center text-sm xl:text-md 2xl:text-lg">
                                        Create a new Wallet
                                    </Boxes2>
                                </div>
                            </div>
                        </div>
                    </div>
                </Boxes>
            </DotBackground>
        </div>
    )
}