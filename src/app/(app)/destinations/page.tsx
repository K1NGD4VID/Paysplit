import Link from "next/link";
import { ActivityTable } from "@/components/app/ActivityTable";
import { CreateWalletButton } from "@/components/app/Actions";
import { AddBeneficiaryButton, ArchiveButton } from "@/components/app/BeneficiaryForm";
import { WalletCard } from "@/components/app/WalletCard";
import { Badge, cx, Empty, PageHeader, Td, Th } from "@/components/ui";
import { paymentsFor } from "@/lib/providers/payments";
import { requireUser } from "@/lib/server/auth";
import { getActivity, getBeneficiaries, getWallets } from "@/lib/server/queries";

export const metadata = { title: "Destinations" };

export default async function Destinations({ searchParams }: { searchParams: Promise<{ tab?: string; filter?: string; q?: string; page?: string }> }) {
  const sp = await searchParams;
  const me = await requireUser();
  const tab = sp.tab === "beneficiaries" ? "beneficiaries" : "wallets";
  const [wallets, bens, activity, banks] = await Promise.all([
    getWallets(me.id), getBeneficiaries(me.id),
    getActivity(me.id, { filter: tab === "wallets" ? "wallet" : "beneficiary", q: sp.q, page: Number(sp.page) || 1 }),
    paymentsFor(me.country).listBanks().catch(() => []),
  ]);
  const t = (k: string, l: string) => <Link href={k === "wallets" ? "/destinations" : "/destinations?tab=beneficiaries"} aria-current={tab === k ? "page" : undefined} className={cx("rounded-lg px-3 py-1.5 text-sm", tab === k ? "bg-ink-150 font-medium" : "text-ink-600")}>{l}</Link>;
  return (
    <div className="pt-6">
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
                    <Td>{b.name} <span className="text-xs text-ink-500">({b.kind})</span></Td><Td>{b.bank_name}</Td><Td className="font-mono">******{b.account_number.slice(-4)}</Td><Td>{b.account_name}</Td><Td><Badge>{b.category}</Badge></Td>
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
  );
}
