import { notFound } from "next/navigation";
import { ActivityTable } from "@/components/app/ActivityTable";
import { ArchiveButton, EditWalletButton } from "@/components/app/BeneficiaryForm";
import { WalletCard } from "@/components/app/WalletCard";
import { ButtonLink, PageHeader } from "@/components/ui";
import { MActivityList, MEmpty, MHeader, MLinkedRule, MSection, MWalletCard } from "@/components/mobile/Mobile";
import { formatBps, formatMoney } from "@/lib/core/money";
import { requireUser } from "@/lib/server/auth";
import { getActivity, getRules, getWallets } from "@/lib/server/queries";

export default async function WalletPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ page?: string; q?: string }> }) {
  const [{ id }, sp, me] = await Promise.all([params, searchParams, requireUser()]);
  const wallets = await getWallets(me.id);
  const w = wallets.find((x) => x.id === id);
  if (!w) notFound();
  const [activity, rules] = await Promise.all([getActivity(me.id, { walletId: id, page: Number(sp.page) || 1, q: sp.q }), getRules(me.id)]);
  const feeding = rules.filter((r) => r.wallet_id === id);
  const linked = feeding.find((r) => r.active) ?? feeding[0];
  const fmtRule = (r: (typeof rules)[number]) => r.method === "fixed" ? formatMoney(Number(r.value), me.currency) : formatBps(Number(r.value));
  return (
    <>
    {/* phone: Figma Destination > wallet detail */}
    <div className="-mx-4 md:hidden">
      <div className="px-4">
        <MHeader title={w.name} back="/destinations" action={<div className="flex items-center gap-1"><EditWalletButton wallet={w} /><ArchiveButton id={w.id} kind="wallet" label={w.name} /></div>} />
        <MWalletCard w={w} currency={me.currency} />
        <div className="mt-3"><MLinkedRule rule={linked} value={linked ? fmtRule(linked) : undefined} modified={linked ? new Date(linked.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : undefined}
          action={<ButtonLink href={linked ? `/split-rules/${linked.id}` : `/split-rules?newRule=wallet:${w.id}`} variant="outline" className="w-full">{linked ? "Reconfigure Rule" : "Create Rule"}</ButtonLink>} /></div>
      </div>
      <MSection title="Recent Activity">
        <MActivityList rows={activity.rows} currency={me.currency} empty={<MEmpty title="No Transaction Yet" />} />
      </MSection>
    </div>
    <div className="pt-6 max-md:hidden">
      <PageHeader title={w.name} crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Destinations", href: "/destinations" }, { label: w.name }]}
        action={<div className="flex items-center gap-2"><EditWalletButton wallet={w} /><ArchiveButton id={w.id} kind="wallet" label={w.name} /></div>} />
      <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
        <div className="flex flex-col gap-4">
          <WalletCard w={w} currency={me.currency} />
          <section className="rounded-2xl border border-ink-100 bg-white p-5">
            <h2 className="font-medium">Rules funding this wallet</h2>
            {feeding.length ? <ul className="mt-3 divide-y divide-ink-50">{feeding.map((r) => <li key={r.id} className="flex justify-between py-2 text-sm"><span>{r.name}{!r.active && " (paused)"}</span><b className="font-medium">{r.method === "fixed" ? formatMoney(Number(r.value), me.currency) : formatBps(Number(r.value))}</b></li>)}</ul>
              : <p className="mt-2 text-sm text-ink-600">No rules send money here yet.</p>}
          </section>
        </div>
        <ActivityTable title="Wallet Activity" rows={activity.rows} total={activity.total} page={activity.page} pageSize={activity.pageSize} basePath={`/destinations/wallets/${id}`} params={{ q: sp.q }} tabs={[{ key: "all", label: "All" }]} currency={me.currency} />
      </div>
    </div>
    </>
  );
}
