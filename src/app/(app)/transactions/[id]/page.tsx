import { notFound } from "next/navigation";
import { RetryButton } from "@/components/app/Actions";
import { PrintButton } from "@/components/app/PrintButton";
import { MHeader } from "@/components/mobile/Mobile";
import { LogoMark } from "@/components/Logo";
import { Alert, Badge, PageHeader, statusLabel, statusTone } from "@/components/ui";
import { formatMoney } from "@/lib/core/money";
import { requireUser } from "@/lib/server/auth";
import { MAX_ATTEMPTS } from "@/lib/server/splits";
import { db } from "@/lib/server/supabase";
import type { Beneficiary, PayIn, Transfer } from "@/lib/server/types";

export const metadata = { title: "Receipt" };
const dt = (s: string) => new Date(s).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" });

export default async function Receipt({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, me] = await Promise.all([params, requireUser()]);
  const isIn = id.startsWith("in-");
  const realId = isIn ? id.slice(3) : id;
  if (!/^[0-9a-f-]{36}$/.test(realId)) notFound();
  let rows: [string, React.ReactNode][] = [];
  let amount = 0, status = "success", title = "", retry: Transfer | null = null;
  if (isIn) {
    const { data } = await db().from("pay_ins").select("*").eq("id", realId).eq("user_id", me.id).maybeSingle();
    if (!data) notFound();
    const p = data as PayIn;
    amount = Number(p.amount_minor); title = `Income from ${p.source}`;
    rows = [["Reference", p.provider_ref], ["Received", dt(p.received_at)], ["Provider", p.provider], ["Split status", statusLabel(p.status === "held" ? "waiting to split" : p.status)]];
  } else {
    const { data } = await db().from("transfers").select("*").eq("id", realId).eq("user_id", me.id).maybeSingle();
    if (!data) notFound();
    const t = data as Transfer;
    let ben: Beneficiary | null = null;
    if (t.beneficiary_id) ben = (await db().from("beneficiaries").select("*").eq("id", t.beneficiary_id).maybeSingle()).data as Beneficiary | null;
    const { data: run } = await db().from("split_runs").select("run_key, trigger, created_at").eq("id", t.run_id).single();
    amount = -Number(t.amount_minor); status = t.status; title = t.dest_label;
    rows = [
      ["Reference", t.reference], ["Rule", t.rule_name], ["Category", t.category], ["Date", dt(t.created_at)], ["Last update", dt(t.updated_at)],
      ["Destination", ben ? `${ben.account_name} · ${ben.bank_name} ******${ben.account_number.slice(-4)}` : "PaySplit wallet (internal)"],
      ["Run", `${run?.trigger === "cycle" ? "Pay-cycle" : run?.trigger === "manual" ? "Manual run" : "On pay-in"} · ${run ? dt(run.created_at) : ""}`],
      ["Attempts", String(t.attempts)], ...(t.provider_ref ? [["Provider ref", t.provider_ref] as [string, string]] : []),
    ];
    if (t.status === "failed" && t.dest_type === "beneficiary") retry = t;
    if (t.last_error) rows.push(["Note", t.last_error]);
  }
  return (
    <div className="md:pt-6">
      <div className="no-print md:hidden -mx-4 bg-white px-4"><MHeader title="Details" back="/transactions" /></div>
      <div className="no-print max-md:hidden"><PageHeader title="Transaction Receipt" crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Transactions", href: "/transactions" }, { label: "Receipt" }]} action={<PrintButton />} /></div>
      <article className="mx-auto max-w-xl rounded-3xl border border-ink-100 bg-white p-8 max-md:mt-3 max-md:rounded-[16px] max-md:p-4" aria-label="Receipt">
        <div className="flex items-center justify-between"><span className="flex items-center gap-2 font-semibold"><LogoMark />PaySplit</span><Badge tone={statusTone(status)}>{statusLabel(status)}</Badge></div>
        <p className="mt-8 text-sm text-ink-700">{title}</p>
        <p className={`mt-1 text-4xl font-medium ${amount > 0 ? "text-[#1F8A3A]" : ""}`}>{formatMoney(amount, me.currency, { sign: amount > 0 })}</p>
        <dl className="mt-8 divide-y divide-dashed divide-ink-150 border-y border-dashed border-ink-150">
          {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-6 py-3 text-sm"><dt className="text-ink-600">{k}</dt><dd className="text-right font-medium text-ink-850 break-all">{v}</dd></div>)}
        </dl>
        <p className="mt-6 text-xs text-ink-500">Account holder: {me.first_name} {me.last_name}. Sandbox receipt; no real money moved.</p>
        {retry && <div className="no-print mt-6 flex flex-col gap-3">
          <Alert tone="error">This transfer failed. {retry.attempts < MAX_ATTEMPTS ? "We'll retry it automatically, or you can retry now." : "Automatic retries are exhausted."} Only this transfer is retried; the rest of the split is untouched.</Alert>
          <RetryButton id={retry.id} />
        </div>}
      </article>
    </div>
  );
}
