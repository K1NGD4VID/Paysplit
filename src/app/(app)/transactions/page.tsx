import { CloudUpload } from "lucide-react";
import Link from "next/link";
import { ActivityTable } from "@/components/app/ActivityTable";
import { ButtonLink, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/server/auth";
import { ACTIVITY_STATUSES, getActivity } from "@/lib/server/queries";

export const metadata = { title: "Transactions" };
type SP = { filter?: string; q?: string; page?: string; status?: string; from?: string; to?: string };
export default async function Transactions({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const me = await requireUser();
  const a = await getActivity(me.id, { filter: sp.filter, q: sp.q, page: Number(sp.page) || 1, status: sp.status, from: sp.from, to: sp.to });
  const filtered = !!(sp.status || sp.from || sp.to);
  const field = "h-10 rounded-[12px] border border-[#D0D5DD] bg-white px-3 text-sm";
  return (
    <div className="pt-6">
      <PageHeader title="Transactions" crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Transactions" }]}
        action={<ButtonLink href="/api/export/statement" prefetch={false} size="lg"><CloudUpload size={18} />Export Statement CSV</ButtonLink>} />
      <div className="rounded-3xl border border-ink-100 bg-white p-3">
        <form action="/transactions" className="mb-3 flex flex-wrap items-end gap-3 rounded-2xl border border-ink-100 bg-[#F7F7F7] p-3" aria-label="Filter transactions">
          {sp.filter && <input type="hidden" name="filter" value={sp.filter} />}
          {sp.q && <input type="hidden" name="q" value={sp.q} />}
          <label className="flex flex-col gap-1 text-xs text-ink-700">Status
            <select name="status" defaultValue={sp.status ?? ""} className={field}><option value="">All statuses</option>{ACTIVITY_STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </label>
          <label className="flex flex-col gap-1 text-xs text-ink-700">From<input type="date" name="from" defaultValue={sp.from} className={field} /></label>
          <label className="flex flex-col gap-1 text-xs text-ink-700">To<input type="date" name="to" defaultValue={sp.to} className={field} /></label>
          <button className="h-10 rounded-[12px] bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-600">Apply</button>
          {filtered && <Link href={sp.filter ? `/transactions?filter=${sp.filter}` : "/transactions"} className="h-10 content-center px-2 text-sm text-brand-500 underline">Clear filters</Link>}
        </form>
        <ActivityTable title="Transaction & Splits History" rows={a.rows} total={a.total} page={a.page} pageSize={a.pageSize} basePath="/transactions" params={{ filter: sp.filter, q: sp.q, status: sp.status, from: sp.from, to: sp.to }} currency={me.currency}
          tabs={[{ key: "all", label: "All" }, { key: "income", label: "Salary" }, { key: "wallet", label: "Wallet" }, { key: "beneficiary", label: "Beneficiary" }, { key: "splits", label: "Splits" }]} />
      </div>
    </div>
  );
}
