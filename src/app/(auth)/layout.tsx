import { Logo } from "@/components/Logo";
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-dvh bg-[radial-gradient(ellipse_at_bottom_left,#0F324A_0%,#0b0b0b_60%)]">
      <header className="px-6 py-6 sm:px-12"><Link href="/" aria-label="PaySplit home"><Logo light /></Link></header>
      <main id="main" className="grid place-items-center px-4 pb-16 pt-6">
        <div className="w-full max-w-[540px] rounded-3xl bg-white shadow-2xl">{children}</div>
      </main>
    </div>
  );
}
