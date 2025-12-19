import Wallet from "./components/wallet/wallet";

export default function Home() {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-background border border-black/20 dark:border-white/10">
      <Wallet/>
    </div>
  );
}
