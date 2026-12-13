import Link from "next/link";
import { ActivityTable } from "@/components/app/ActivityTable";
import { CreateWalletButton } from "@/components/app/Actions";
import { AddBeneficiaryButton, ArchiveButton } from "@/components/app/BeneficiaryForm";
import { WalletCard } from "@/components/app/WalletCard";
import { Badge, cx, Empty, PageHeader, Td, Th } from "@/components/ui";
import { paymentsFor } from "@/lib/providers/payments";
import { requireUser } from "@/lib/server/auth";
import { getActivity, getBeneficiaries, getRules, getWallets, projectRule } from "@/lib/server/queries";
import { MActivityList, MEmpty, MHeader, MSection, MSegment, MWalletCard } from "@/components/mobile/Mobile";
import { formatMoney } from "@/lib/core/money";
import { nextRunDate } from "@/lib/core/cycle";
import { ChevronRight } from "lucide-react";

export const metadata = { title: "Destinations" };

export default async function Destinations({ searchParams }: { searchParams: Promise<{ tab?: string; filter?: string; q?: string; page?: string }> }) {
  const sp = await searchParams;
  const me = await requireUser();
  const tab = sp.tab === "beneficiaries" ? "beneficiaries" : "wallets";
  const [wallets, bens, activity, banks, rules] = await Promise.all([
    getWallets(me.id), getBeneficiaries(me.id),
    getActivity(me.id, { filter: tab === "wallets" ? "wallet" : "beneficiary", q: sp.q, page: Number(sp.page) || 1 }),
    paymentsFor(me.country).listBanks().catch(() => []),
    getRules(me.id),
  ]);
  const base = me.monthly_salary_minor;
  const nextSplit = (bid: string) => rules.filter((r) => r.beneficiary_id === bid && r.active).reduce((t, r) => t + projectRule(r, base), 0);
  const nextDay = nextRunDate(new Date(), me.timezone, me.payday_day).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const t = (k: string, l: string) => <Link href={k === "wallets" ? "/destinations" : "/destinations?tab=beneficiaries"} aria-current={tab === k ? "page" : undefined} className={cx("rounded-lg px-3 py-1.5 text-sm", tab === k ? "bg-ink-150 font-medium" : "text-ink-600")}>{l}</Link>;
  return (
    <>
    {/* phone: Figma Destination 6330:11219 + Beneficiaries 6479:14000 */}
    <div className="-mx-4 md:hidden">
      <MHeader title="Destination" center />
      <MSegment active={tab} items={[{ key: "wallets", label: "Wallet", href: "/destinations" }, { key: "beneficiaries", label: "Beneficiary", href: "/destinations?tab=beneficiaries" }]} />
      {tab === "wallets" ? (
        <div className="mt-4">
          {wallets.length ? (
            <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
              {wallets.map((w) => <div key={w.id} className="w-[86%] shrink-0 snap-start"><MWalletCard w={w} currency={me.currency} href={`/destinations/wallets/${w.id}`} /></div>)}
            </div>
          ) : <MEmpty title="No Wallet Yet" body="Wallets are savings pockets inside PaySplit. Split rules can fill them automatically." />}
          <div className="mt-4 px-4"><CreateWalletButton /></div>
        </div>
      ) : (
        <div className="mt-4 px-4">
          {bens.length ? (
            <ul className="flex flex-col gap-2">
              {bens.map((b) => (
                <li key={b.id}>
                  <Link href={`/destinations/beneficiaries/${b.id}`} className="flex items-center gap-3 rounded-[12px] border border-[#e4e4e480] bg-white p-3">
                    <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-[14px] font-semibold text-brand-600">{b.name.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase()}</span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-medium text-[#171918]">{b.name}</span><span className="block truncate text-[12px] text-[#6b6b6b]">{b.bank_name} · ****{b.account_number.slice(-4)}</span></span>
                    <span className="flex flex-col items-end gap-1"><span className="text-[12px] text-[#D64545]">Next Split {nextSplit(b.id) ? formatMoney(nextSplit(b.id), me.currency) : "—"}</span><span className="rounded-[6px] bg-[#f4f4f3] px-1.5 text-[11px] text-[#555653]">{nextDay}</span></span>
                    <ChevronRight size={18} className="shrink-0 text-[#c4c4c4]" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <MEmpty title="No Saved Beneficiary Yet" body="Add people or businesses you pay every month, like family support or rent." />}
          <div className="mt-4 [&>button]:w-full"><AddBeneficiaryButton banks={banks} /></div>
        </div>
      )}
      <MSection title="Recent Activity" href={`/transactions?filter=${tab === "wallets" ? "wallet" : "beneficiary"}`}>
        <MActivityList rows={activity.rows.slice(0, 5)} currency={me.currency} empty={<MEmpty title="No Transaction Yet" />} />
      </MSection>
    </div>
    <div className="pt-6 max-md:hidden">
      <PageHeader title="Destinations" crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Destinations" }]} />
      <div className="rounded-3xl border border-ink-100 bg-white p-3">
        <div className="flex flex-wrap items-center justify-between gap-3 p-2">
          <nav aria-label="Destination type" className="flex rounded-xl bg-ink-50 p-1">{t("wallets", "Wallets")}{t("beneficiaries", "Beneficiary")}</nav>
          {tab === "wallets" ? <CreateWalletButton /> : <AddBeneficiaryButton banks={banks} />}
        </div>
        {tab === "wallets" ? (
          wallets.length ? <div className="grid gap-4 p-2 md:grid-cols-2 xl:grid-cols-3">{wallets.map((w) => <WalletCard key={w.id} w={w} currency={me.currency} />)}</div>
            : <Empty title="No wallets yet" body="Wallets are savings pockets inside PaySplit. Split rules can fill them automatically." action={<CreateWalletButton />} />
        ) : (
          <div className="m-2 overflow-x-auto rounded-xl border border-ink-100">
            {bens.length === 0 ? <Empty title="No beneficiaries yet" body="Add people or businesses you pay every month, like family support or rent." /> : (
              <table className="w-full min-w-[720px]">
                <thead className="border-b border-ink-100"><tr><Th>Name</Th><Th>Bank</Th><Th>Account</Th><Th>Account name</Th><Th>Category</Th><Th><span className="sr-only">Actions</span></Th></tr></thead>
                <tbody>{bens.map((b) => (
                  <tr key={b.id} className="border-b border-ink-50 last:border-0">
                    <Td><Link href={`/destinations/beneficiaries/${b.id}`} className="font-medium hover:underline">{b.name}</Link> <span className="text-xs text-ink-500">({b.kind})</span></Td><Td>{b.bank_name}</Td><Td className="font-mono">******{b.account_number.slice(-4)}</Td><Td>{b.account_name}</Td><Td><Badge>{b.category}</Badge></Td>
                    <Td className="text-right"><ArchiveButton id={b.id} kind="beneficiary" label={b.name} /></Td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </div>
        )}
        <div className="mt-4">
          <ActivityTable title={tab === "wallets" ? "All Wallet Activity" : "All Beneficiary Transfers"} rows={activity.rows} total={activity.total} page={activity.page} pageSize={activity.pageSize}
            basePath="/destinations" params={{ tab: tab === "wallets" ? undefined : "beneficiaries", q: sp.q }} currency={me.currency}
            tabs={[{ key: "all", label: "All" }]} />
        </div>
      </div>
    </div>
    </>
  );
}
