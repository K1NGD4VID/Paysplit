import { CloudUpload } from "lucide-react";
import Link from "next/link";
import { ActivityTable } from "@/components/app/ActivityTable";
import { ButtonLink, PageHeader } from "@/components/ui";
import { MActivityList, MEmpty, MHeader, MTabs } from "@/components/mobile/Mobile";
import { Search } from "lucide-react";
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
  const mTab = sp.filter === "wallet" ? "wallet" : sp.filter === "beneficiary" ? "beneficiary" : "all";
  const mHref = (f?: string) => `/transactions${f ? `?filter=${f}` : ""}${sp.q ? `${f ? "&" : "?"}q=${encodeURIComponent(sp.q)}` : ""}`;
  return (
    <>
    {/* phone: Figma History 6279:7588 */}
    <div className="-mx-4 md:hidden">
      <div className="bg-white px-4 pb-3">
        <MHeader title="History" center />
        <form role="search" action="/transactions" className="relative">
          {sp.filter && <input type="hidden" name="filter" value={sp.filter} />}
          <Search size={18} aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a3a3a3]" />
          <label htmlFor="m-q" className="sr-only">Search transactions</label>
          <input id="m-q" name="q" defaultValue={sp.q} placeholder="Search" className="h-11 w-full rounded-[10px] border border-[#e4e4e4] bg-[#fafafa] pl-10 pr-3 text-[14px]" />
        </form>
        <div className="mt-3 flex items-center justify-between gap-3">
          <MTabs active={mTab} items={[{ key: "all", label: "All", href: mHref() }, { key: "wallet", label: "Wallets", href: mHref("wallet") }, { key: "beneficiary", label: "Transfer", href: mHref("beneficiary") }]} />
          <a href="/api/export/statement" className="flex h-9 items-center gap-1.5 rounded-[8px] bg-brand-500 px-3 text-[14px] font-medium text-white"><CloudUpload size={16} />Export</a>
        </div>
      </div>
      <div className="mt-2">
        <MActivityList rows={a.rows} currency={me.currency} empty={<MEmpty title="No Transaction Yet" body={sp.q ? "Nothing matches your search." : "Salary pay-ins and splits will show up here."} />} />
        {a.total > a.page * a.pageSize && <Link href={`${mHref(sp.filter)}${mHref(sp.filter).includes("?") ? "&" : "?"}page=${a.page + 1}`} className="mx-4 mt-3 block rounded-[10px] border border-[#e4e4e4] bg-white py-3 text-center text-[14px] font-medium">Load more</Link>}
        {a.page > 1 && <Link href={mHref(sp.filter)} className="mt-2 block text-center text-[13px] text-brand-500">Back to latest</Link>}
      </div>
    </div>
    <div className="pt-6 max-md:hidden">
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
    </>
  );
}
