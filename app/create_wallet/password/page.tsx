"use client";
import { Boxes, Boxes2 } from "@/components/ui/box/box"
import { cn } from "@/lib/utils";
import { Key } from "lucide-react";
import { useRouter } from "next/navigation";
import { hashPassword } from "@/lib/crypto/encryptions";
import React, { useState } from "react";
import { useData } from "../contexts/dataContext";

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



export default function Password() {

    const router = useRouter();
    const [plaintTextPass, setPlainTextPass] = useState<string>('')
    const [confirmPass, setConfirmPass] = useState<string>('')
    const { setHashedPassword } = useData();

    const handleCreatePassword = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!plaintTextPass || !confirmPass) {
            alert('Please enter a password');
            return;
        }

        if (plaintTextPass !== confirmPass) {
            alert('Passwords do not match!');
            return;
        }

        if (plaintTextPass.length < 8) {
            alert('Password must be at least 8 characters');
            return;
        }

        const Encrypt = await hashPassword(plaintTextPass)
        console.log("encrypted: ", Encrypt)

        setHashedPassword(Encrypt);
        

        router.push('/create_wallet/mnemonic');
    }

    return (
        <div className="h-screen w-full flex flex-col font-mono">
            <DotBackground>
                <Boxes>
                    <div className="h-[95vh] w-[85vw] lg:w-[60vw] xl:w-[50vw] 2xl:w-[40vw] rounded-xl dark:border-none flex flex-col gap-4 items-center justify-between p-10 z-50">
                        <div className="flex flex-col items-center justify-center gap-10">
                            <div className="h-55 w-55 rounded-full border border-white/10 flex items-center justify-center bg-black/40">
                                <span><Key height={150} width={150} /></span>
                            </div>
                            <div className="flex flex-col items-center justify-center gap-2">
                                <p className="xl:text-2xl text-center">Create a new Password</p>
                                <p className="xl:text-lg text-center">Remember this password, as it would be required to view your Secret Phrase</p>
                            </div>
                        </div>

                        <div className="flex flex-col items-center justify-center gap-10">

                            <Boxes>
                                <input type="password" name="" id="" value={plaintTextPass} placeholder="Enter a Password" className="p-2 h-14 w-120 rounded-xl" onChange={(e) => setPlainTextPass(e.target.value)} />
                            </Boxes>

                            <Boxes>
                                <input type="password" name="" id="" value={confirmPass} placeholder="Enter the Password again" className="p-2 h-14 w-120 rounded-xl" onChange={(e) => setConfirmPass(e.target.value)} />
                            </Boxes>

                        </div>

                        <div className="cursor-pointer" onClick={handleCreatePassword}>
                            <Boxes2 className="h-12 2xl:h-15 w-[38vw] lg:w-[25vw] xl:w-[15vw] 2xl:w-[31vw] flex items-center justify-center text-sm xl:text-md 2xl:text-lg">
                                <button>
                                    Create Password
                                </button>
                            </Boxes2>
                        </div>
                    </div>
                </Boxes>
            </DotBackground>
        </div>
    )
}