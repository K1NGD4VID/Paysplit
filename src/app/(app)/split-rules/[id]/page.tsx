import { notFound } from "next/navigation";
import { RuleActions } from "@/components/app/RuleForm";
import { MCard, MDetails, MHeader } from "@/components/mobile/Mobile";
import { Badge, PageHeader } from "@/components/ui";
import { formatBps, formatMoney } from "@/lib/core/money";
import { requireUser } from "@/lib/server/auth";
import { getBeneficiaries, getMain, getRules, getWallets, projectRule } from "@/lib/server/queries";
import { db } from "@/lib/server/supabase";

export const metadata = { title: "Rule details" };

/** Rule Details (Figma Split Rules 6334:11768): method chip, amount, allocated this month, rule facts, edit/pause/delete. */
export default async function RuleDetails({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, me] = await Promise.all([params, requireUser()]);
  const [rules, wallets, bens, main] = await Promise.all([getRules(me.id), getWallets(me.id), getBeneficiaries(me.id), getMain(me)]);
  const r = rules.find((x) => x.id === id);
  if (!r) notFound();
  const ccy = me.currency;
  const base = me.monthly_salary_minor || main.heldMinor;
  const monthStart = new Date(); monthStart.setUTCDate(1); monthStart.setUTCHours(0, 0, 0, 0);
  const { data: sent } = await db().from("transfers").select("amount_minor").eq("user_id", me.id).eq("rule_id", r.id).eq("status", "success").gte("created_at", monthStart.toISOString());
  const thisMonth = (sent ?? []).reduce((s, t) => s + Number(t.amount_minor), 0);
  const dest = r.dest_type === "wallet" ? `${wallets.find((w) => w.id === r.wallet_id)?.name ?? "Archived wallet"} (wallet)` : (() => { const b = bens.find((x) => x.id === r.beneficiary_id); return b ? `${b.name} (${b.bank_name})` : "Removed beneficiary"; })();
  const kycOk = me.kyc_status === "approved";
  const status = r.draft ? "Draft" : r.active ? (kycOk ? "Active" : "Starts after verification") : "Paused";
  const wOpts = wallets.map((w) => ({ id: w.id, label: `${w.name} (current bal: ${formatMoney(w.balance, ccy)})` }));
  const bOpts = bens.map((b) => ({ id: b.id, label: `${b.name} · ${b.bank_name} ****${b.account_number.slice(-4)}` }));
  const actions = <RuleActions rule={{ ...r, value: Number(r.value) }} wallets={wOpts} beneficiaries={bOpts} currency={ccy} destLabel={dest} kycApproved={kycOk} deletedHref="/split-rules" />;
  const card = (
    <MCard className="card-glow p-4">
      <div className="flex items-center justify-between"><span className="rounded-[6px] bg-brand-50 px-2 py-0.5 text-[12px] text-brand-600">{r.method === "fixed" ? "Fixed Amount" : "Percentage"}</span><Badge tone={r.active && kycOk && !r.draft ? "success" : "pending"}>{status}</Badge></div>
      <p className="mt-4 font-[family-name:var(--font-greet)] text-[32px] font-bold text-[#171918]">{r.method === "fixed" ? formatMoney(Number(r.value), ccy) : formatBps(Number(r.value))}</p>
      <p className="mt-1 inline-block rounded-[6px] bg-[#E8F8EC] px-2 py-0.5 text-[12px] text-[#1F9D3A]">{formatMoney(thisMonth, ccy)} allocated this month</p>
      <div className="mt-4"><MDetails rows={[["Rule Name", r.name], ["Destination", dest], ["Condition", `Every pay-in · priority ${r.priority}`], ["Method", r.method === "fixed" ? "Fixed amount" : "Percentage of salary"], ["Planned per month", formatMoney(projectRule(r, base), ccy)]]} /></div>
    </MCard>
  );
  return (
    <>
      <div className="-mx-4 px-4 md:hidden">
        <MHeader title="Rule Details" back="/split-rules" />
        {card}
        <div className="mt-4 flex justify-center rounded-[12px] bg-white p-2">{actions}</div>
      </div>
      <div className="pt-6 max-md:hidden">
        <PageHeader title={r.name} crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Split Rules", href: "/split-rules" }, { label: r.name }]} action={actions} />
        <div className="max-w-xl">{card}</div>
      </div>
    </>
  );
}
