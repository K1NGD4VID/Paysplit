import { ArrowRight, Apple, Play, ShieldCheck, Split, Wallet } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function Landing() {
  return (
    <div className="min-h-dvh bg-[radial-gradient(ellipse_at_bottom_left,#0F324A_0%,#0b0b0b_55%)] text-white">
      <header className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-6 sm:px-12">
        <Logo light />
        <nav aria-label="Marketing" className="hidden gap-10 text-[15px] text-white/85 md:flex">
          <a href="#about" className="hover:text-white">About PaySplit</a><a href="#how" className="hover:text-white">How it works</a><a href="mailto:support@paysplit.app" className="hover:text-white">Contact</a>
        </nav>
        <div className="flex items-center gap-6">
          <Link href="/login" className="hidden items-center gap-2 text-[15px] sm:flex">Login <ArrowRight size={16} /></Link>
          <Link href="/signup" className="inline-flex h-14 items-center gap-2 rounded-xl bg-brand-500 px-5 text-[15px] font-medium hover:bg-brand-600">Get Started <ArrowRight size={16} /></Link>
        </div>
      </header>
      <main id="main" className="mx-auto grid max-w-[1440px] items-center gap-12 px-6 pb-24 pt-16 sm:px-12 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h1 className="text-5xl leading-[1.05] tracking-tight sm:text-6xl lg:text-[64px]">We automate salary partitions that ignite financial clarity.</h1>
          <p className="mt-6 max-w-lg text-lg text-white/70">Your salary lands in a dedicated account. PaySplit splits it instantly into savings wallets and transfers to the people you support, by rules you set.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <span className="inline-flex items-center gap-3 rounded-xl bg-white/10 px-4 py-2.5"><Apple size={22} /><span className="text-left text-xs leading-tight text-white/70">Coming soon on<br /><b className="text-sm text-white">App Store</b></span></span>
            <span className="inline-flex items-center gap-3 rounded-xl bg-white/10 px-4 py-2.5"><Play size={22} /><span className="text-left text-xs leading-tight text-white/70">Coming soon on<br /><b className="text-sm text-white">Google Play</b></span></span>
          </div>
        </div>
        <div aria-hidden className="relative rounded-[28px] border border-white/10 bg-white p-3 text-ink-850 shadow-[0_40px_120px_-20px_rgba(51,167,245,.35)]">
          <div className="rounded-2xl bg-[linear-gradient(120deg,#0b0b0b,#0F324A)] p-6 text-white">
            <p className="text-sm text-white/60">Saturday, December 25th</p><p className="mt-1 text-3xl">Good Afternoon, Paul!</p>
          </div>
          <div className="grid grid-cols-3 gap-3 p-3">
            {[["Split Allocation", "₦612,500"], ["Total in Wallets", "₦1,610,000"], ["Next Split Run", "Nov 25"]].map(([a, b]) => (
              <div key={a} className="card-glow rounded-xl p-3"><p className="text-xs text-ink-700">{a}</p><p className="mt-3 text-lg font-medium">{b}</p></div>
            ))}
          </div>
          <div className="mx-3 mb-3 flex h-3 overflow-hidden rounded-full bg-ink-100">
            <span className="w-[18%] bg-brand-500" /><span className="w-[14%] bg-[#2EE6E6]" /><span className="w-[20%] bg-ink-850" /><span className="w-[20%] bg-brand-800" />
          </div>
        </div>
      </main>
      <section id="how" className="bg-white py-20 text-ink-850">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 md:grid-cols-3">
          {[
            [ShieldCheck, "Verify once", "NIN or BVN plus a quick selfie. Unverified accounts can set up rules but can't move money."],
            [Split, "Set your rules", "Fixed amounts or percentages, in priority order. We stop you from allocating more than you earn."],
            [Wallet, "Get paid, it splits", "Each salary pay-in is split automatically into wallets and bank transfers, with a receipt for every naira."],
          ].map(([Icon, t, b]) => {
            const I = Icon as typeof Split;
            return <div key={t as string} id={t === "Verify once" ? "about" : undefined} className="rounded-2xl border border-ink-100 p-6"><I className="text-brand-500" /><h2 className="mt-4 text-xl">{t as string}</h2><p className="mt-2 text-ink-700">{b as string}</p></div>;
          })}
        </div>
      </section>
      <footer className="bg-white px-6 pb-10 text-center text-sm text-ink-600">© {new Date().getFullYear()} PaySplit · Sandbox build, no real money moves.</footer>
    </div>
  );
}
