import { notFound } from "next/navigation";
import { ArchiveButton } from "@/components/app/BeneficiaryForm";
import { CopyButton } from "@/components/app/SettingsForms";
import { MActivityList, MCard, MDetails, MEmpty, MHeader, MLinkedRule, MSection } from "@/components/mobile/Mobile";
import { Badge, ButtonLink, PageHeader } from "@/components/ui";
import { formatBps, formatMoney } from "@/lib/core/money";
import { requireUser } from "@/lib/server/auth";
import { getActivity, getBeneficiaries, getRules } from "@/lib/server/queries";
import { db } from "@/lib/server/supabase";

export const metadata = { title: "Beneficiary" };

/** Beneficiary details (Figma Beneficiaries 6479:14000): total allocated, bank details, linked rule, transfer history. */
export default async function BeneficiaryPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ page?: string }> }) {
  const [{ id }, sp, me] = await Promise.all([params, searchParams, requireUser()]);
  const b = (await getBeneficiaries(me.id)).find((x) => x.id === id);
  if (!b) notFound();
  const [activity, rules, sent] = await Promise.all([
    getActivity(me.id, { beneficiaryId: id, page: Number(sp.page) || 1, pageSize: 20 }),
    getRules(me.id),
    db().from("transfers").select("amount_minor").eq("user_id", me.id).eq("beneficiary_id", id).eq("status", "success"),
  ]);
  const total = (sent.data ?? []).reduce((s, t) => s + Number(t.amount_minor), 0);
  const linked = rules.find((r) => r.beneficiary_id === id && r.active) ?? rules.find((r) => r.beneficiary_id === id);
  const value = linked ? (linked.method === "fixed" ? formatMoney(Number(linked.value), me.currency) : formatBps(Number(linked.value))) : undefined;
  const details = (
    <MCard className="p-4">
      <p className="text-[12px] text-[#6b6b6b]">Total Allocated</p>
      <p className="font-[family-name:var(--font-greet)] text-[28px] font-bold text-[#171918]">{formatMoney(total, me.currency)}</p>
      <div className="mt-3">
        <MDetails rows={[
          ["Account No", <span key="a" className="inline-flex items-center gap-1">{b.account_number}<CopyButton text={b.account_number} label="account number" /></span>],
          ["Account Name", b.account_name], ["Bank", b.bank_name], ["Category", <Badge key="c">{b.category}</Badge>],
          ...(b.narration ? [["Narration", b.narration] as [string, string]] : []),
        ]} />
      </div>
    </MCard>
  );
  const rule = <MLinkedRule rule={linked} value={value} modified={linked ? new Date(linked.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : undefined}
    action={<ButtonLink href={linked ? `/split-rules/${linked.id}` : `/split-rules?newRule=beneficiary:${b.id}`} variant="outline" className="w-full">{linked ? "Reconfigure Rule" : "Create Rule"}</ButtonLink>} />;
  return (
    <>
      <div className="-mx-4 md:hidden">
        <div className="px-4">
          <MHeader title={b.name} back="/destinations?tab=beneficiaries" action={<ArchiveButton id={b.id} kind="beneficiary" label={b.name} />} />
          {details}
          <div className="mt-3">{rule}</div>
        </div>
        <MSection title="Transfer History"><MActivityList rows={activity.rows} currency={me.currency} empty={<MEmpty title="No Transfer Yet" />} /></MSection>
      </div>
      <div className="pt-6 max-md:hidden">
        <PageHeader title={b.name} crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Destinations", href: "/destinations?tab=beneficiaries" }, { label: b.name }]} action={<ArchiveButton id={b.id} kind="beneficiary" label={b.name} />} />
        <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
          <div className="flex flex-col gap-4">{details}{rule}</div>
          <MCard className="py-2"><h2 className="px-4 py-2 text-[16px] font-medium">Transfer History</h2><MActivityList rows={activity.rows} currency={me.currency} empty={<MEmpty title="No Transfer Yet" />} /></MCard>
        </div>
      </div>
    </>
  );
}
