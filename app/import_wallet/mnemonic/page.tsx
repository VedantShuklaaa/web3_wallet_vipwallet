"use client";
import { useState, useRef } from "react";
import { Boxes, Boxes2 } from "@/components/ui/box/box"
import { cn } from "@/lib/utils";
import { BookLock } from "lucide-react";
import { useData } from "@/app/create_wallet/contexts/dataContext";
import { SolanaKeyPairGeneration } from "@/lib/crypto/walletGeneration";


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


export default function Mnemonic() {

    const [mnemonic, setMnemonic] = useState<string[]>(Array(12).fill(""));
    const [isChecked, setIsChecked] = useState(false);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const { hashedPassword } = useData();

    const handleCheckboxChange = (e: any) => {
        setIsChecked(e.target.checked);
    }

    const handleChange = (index: number, value: string) => {
        const newMnemonics = [...mnemonic];
        newMnemonics[index] = value.toLocaleLowerCase().trim();
        setMnemonic(newMnemonics);

        if (value.includes(' ') && index < 11) {
            inputRefs.current[index + 1]?.focus();
        }
    }

    const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
        if ((e.key === ' ' || e.key === 'Enter') && index < 11) {
            e.preventDefault();
            inputRefs.current[index + 1]?.focus();
        }

        if (e.key === 'Backspace' && mnemonic[index] === '' && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };



    const handleCreateWallet = async () => {
        if (!hashedPassword) {
            console.log("hashed password not found");
            return;
        }
        console.log(`pass: ${hashedPassword}`)

        const generate = await SolanaKeyPairGeneration({ mnemonic: mnemonic, hashedPassword: hashedPassword })

    }


    return (
        <div className="h-screen w-full flex flex-col font-mono">
            <DotBackground>
                <Boxes>
                    <div className="h-[95vh] w-[85vw] lg:w-[60vw] xl:w-[50vw] 2xl:w-[40vw] rounded-xl dark:border-none flex flex-col gap-4 items-center justify-between p-10 z-50">
                        <div className="flex flex-col items-center justify-center gap-10">
                            <div className="h-55 w-55 rounded-full border border-black/10 dark:border-white/10 flex items-center justify-center bg-background ">
                                <span><BookLock height={150} width={150} /></span>
                            </div>
                            <div className="flex flex-col gap-2">
                                <p className="text-xl xl:text-2xl text-center">
                                    Enter the Recovery phrase
                                </p>
                                <p className="text-md xl:text-lg text-center">
                                    Enter your 12 word seed phrase to restore your wallet
                                </p>
                            </div>
                        </div>
                        <div className="h-[40vh] w-[25vw] border rounded-xl bg-background grid grid-cols-2 p-5 gap-2">
                            {mnemonic.map((item, idx) => (
                                <div key={idx}>
                                    <Boxes2 className="dark:border-none flex items-center justify-center rounded-xl  bg-card dark:hover:bg-[#0F0F0F]">
                                        <input
                                            type="text"
                                            value={item}
                                            onChange={(e) => handleChange(idx, e.target.value)}
                                            onKeyDown={(e) => handleKeyDown(idx, e)}
                                            placeholder={`word ${idx + 1}`}
                                            autoFocus={idx === 0}
                                            className="border-none p-2 rounded-xl"
                                            ref={(el) => { inputRefs.current[idx] = el; }}
                                            autoComplete="off"
                                        />
                                    </Boxes2>
                                </div>

                            ))}
                        </div>
                        <div className="flex items-center justify-center gap-4">
                            <input type="checkbox" checked={isChecked} onChange={handleCheckboxChange} className="h-6 w-6" />
                            <span>
                                <p className="text-sm 2xl:text-md">
                                    I have saved the <span className="text-blue-500 cursor-pointer">Seed phrase</span>
                                </p>
                            </span>
                        </div>
                        <div className="flex items-center justify-center cursor-pointer" onClick={handleCreateWallet}>
                            <Boxes2 className="h-12 2xl:h-15 w-[38vw] lg:w-[25vw] xl:w-[15vw] 2xl:w-[31vw] flex items-center justify-center text-sm xl:text-md 2xl:text-lg">
                                Create Wallet
                            </Boxes2>
                        </div>
                    </div>
                </Boxes>
            </DotBackground>
        </div >
    )
}