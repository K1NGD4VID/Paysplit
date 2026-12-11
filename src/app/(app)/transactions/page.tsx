import { CloudUpload } from "lucide-react";
import { ActivityTable } from "@/components/app/ActivityTable";
import { ButtonLink, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/server/auth";
import { getActivity } from "@/lib/server/queries";

export const metadata = { title: "Transactions" };
export default async function Transactions({ searchParams }: { searchParams: Promise<{ filter?: string; q?: string; page?: string }> }) {
  const sp = await searchParams;
  const me = await requireUser();
  const a = await getActivity(me.id, { filter: sp.filter, q: sp.q, page: Number(sp.page) || 1 });
  return (
    <div className="pt-6">
      <PageHeader title="Transactions" crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Transactions" }]}
        action={<ButtonLink href="/api/export/statement" prefetch={false} size="lg"><CloudUpload size={18} />Export Statement CSV</ButtonLink>} />
      <div className="rounded-3xl border border-ink-100 bg-white p-3">
        <ActivityTable title="Transaction & Splits History" rows={a.rows} total={a.total} page={a.page} pageSize={a.pageSize} basePath="/transactions" params={{ filter: sp.filter, q: sp.q }} currency={me.currency}
          tabs={[{ key: "all", label: "All" }, { key: "income", label: "Income" }, { key: "wallet", label: "Wallet" }, { key: "beneficiary", label: "Beneficiary" }, { key: "failed", label: "Failed" }]} />
      </div>
    </div>
  );
}
