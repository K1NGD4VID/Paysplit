import { MarketingNav } from "@/components/marketing/MarketingNav";

export type Section = { h: string; p: string[] };

/** Plain policy page (privacy, terms) in the blog's layout. */
export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: string; sections: Section[] }) {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return (
    <div className="min-h-dvh bg-white">
      <div className="bg-[#0F324A]"><MarketingNav /><div className="h-[72px]" /></div>
      <main id="main" className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold text-ink-850">{title}</h1>
        <p className="mt-2 text-sm text-ink-600">Last updated {updated}</p>
        <p className="mt-6 leading-7 text-ink-800">{intro}</p>
        {sections.map((s) => (
          <section key={s.h} className="mt-10">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-ink-850">{s.h}</h2>
            {s.p.map((t) => <p key={t.slice(0, 32)} className="mt-3 leading-7 text-ink-800">{t}</p>)}
          </section>
        ))}
        <section className="mt-10">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-ink-850">Contact</h2>
          <p className="mt-3 leading-7 text-ink-800">
            {contact ? <>Questions about this page? Email <a className="text-brand-600 underline" href={`mailto:${contact}`}>{contact}</a>.</> : "Questions about this page? Reach the PaySplit team through your Talent Nation contact."}
          </p>
        </section>
      </main>
    </div>
  );
}
