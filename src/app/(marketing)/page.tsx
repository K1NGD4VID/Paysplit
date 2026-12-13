import { ShieldCheck, Split, Wallet } from "lucide-react";
import { Hero } from "@/components/marketing/Hero";

export default function Landing() {
  return (
    <div className="min-h-dvh bg-white">
      <Hero />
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
