"use client";
import { Calculator, CalendarDays, Landmark, Pause, Pencil, Play, Plus, Trash2, WalletMinimal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { activateRule, deleteRule, savePayday, saveRule, toggleRule } from "@/app/actions/app";
import { Alert, Button, ButtonRow, cx, Field, Input, Select } from "@/components/ui";
import { formatBps, formatMoney, percentOf } from "@/lib/core/money";
import { FormMessage, SubmitButton } from "@/components/ui/FormStatus";
import { Modal } from "@/components/ui/Modal";

export type DestOpt = { id: string; label: string };
export type RuleRow = { id: string; name: string; priority: number; dest_type: "wallet" | "beneficiary"; wallet_id: string | null; beneficiary_id: string | null; method: "fixed" | "percent"; value: number; active: boolean; draft?: boolean };
export type Preset = { destType: "wallet" | "beneficiary"; destId: string };

export function RuleForm({ rule, wallets, beneficiaries, onDone, nextPriority = 10, currency = "NGN", preset, kycApproved = false }: { rule?: RuleRow; wallets: DestOpt[]; beneficiaries: DestOpt[]; onDone: () => void; nextPriority?: number; currency?: "NGN" | "USD"; preset?: Preset; kycApproved?: boolean }) {
  const sym = currency === "USD" ? "$" : "₦";
  const [state, action] = useActionState(saveRule, undefined);
  const [dest, setDest] = useState<"wallet" | "beneficiary">(rule?.dest_type ?? preset?.destType ?? (wallets.length ? "wallet" : "beneficiary"));
  const [method, setMethod] = useState<"fixed" | "percent">(rule?.method ?? "fixed");
  const router = useRouter();
  useEffect(() => { if (state?.ok) { const t = setTimeout(() => { onDone(); router.refresh(); }, 500); return () => clearTimeout(t); } }, [state, onDone, router]);
  const opts = dest === "wallet" ? wallets : beneficiaries;
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormMessage state={state} />
      <input type="hidden" name="id" value={rule?.id ?? ""} />
      <input type="hidden" name="destType" value={dest} /><input type="hidden" name="method" value={method} />
      <div className="grid gap-4 sm:grid-cols-[1.2fr_1fr]">
        <Field label="Rule Name *" htmlFor="r-name"><Input id="r-name" name="name" required defaultValue={rule?.name} placeholder="e.g. Monthly rent" /></Field>
        <Field label="Priority" htmlFor="r-pri" hint="Lower runs first"><Select id="r-pri" name="priority" defaultValue={rule?.priority ?? nextPriority}>{Array.from({ length: 20 }, (_, i) => (i + 1) * 5).concat(rule && rule.priority % 5 ? [rule.priority] : []).sort((a, b) => a - b).map((p) => <option key={p}>{p}</option>)}</Select></Field>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-ink-850">Destination Type *</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {([["wallet", "Move to Wallet", "Internal budget, savings account", WalletMinimal], ["beneficiary", "Send to Beneficiary", "External bank payout", Landmark]] as const).map(([v, t, s, I]) => (
            <label key={v} className={cx("flex cursor-pointer items-center gap-3 rounded-xl border p-3", dest === v ? "border-ink-850" : "border-ink-100")}>
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-ink-50"><I size={18} /></span>
              <span className="flex-1"><b className="block text-sm font-medium">{t}</b><span className="text-xs text-ink-600">{s}</span></span>
              <input type="radio" name="_dest" checked={dest === v} onChange={() => setDest(v)} className="h-5 w-5 accent-black" />
            </label>
          ))}
        </div>
      </fieldset>
      <Field label={dest === "wallet" ? "Select Wallet *" : "Select Beneficiary *"} htmlFor="r-dest">
        {opts.length ? (
          <Select id="r-dest" name="destId" key={dest} defaultValue={(dest === "wallet" ? rule?.wallet_id : rule?.beneficiary_id) ?? (preset?.destType === dest ? preset.destId : opts.length === 1 ? opts[0].id : "")} required>
            <option value="" disabled>Choose…</option>{opts.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </Select>
        ) : <Alert tone="warning">You have no {dest === "wallet" ? "wallets" : "beneficiaries"} yet. Add one under Destination first.</Alert>}
      </Field>
      <div>
        <p className="mb-2 text-sm font-medium text-ink-850" id="m-label">Allocation Method & Value *</p>
        <div role="radiogroup" aria-labelledby="m-label" className="mb-3 inline-flex rounded-xl bg-ink-50 p-1 text-sm">
          {([["fixed", `Fixed Amount (${sym})`], ["percent", "Percentage (%)"]] as const).map(([v, l]) => (
            <button key={v} type="button" role="radio" aria-checked={method === v} onClick={() => setMethod(v)} className={cx("rounded-lg px-3 py-1.5", method === v ? "bg-ink-150 font-medium" : "text-ink-600")}>{l}</button>
          ))}
        </div>
        <label htmlFor="r-val" className="sr-only">Value</label>
        <Input id="r-val" name="value" required inputMode="decimal" key={method}
          defaultValue={rule && rule.method === method ? String(method === "fixed" ? rule.value / 100 : rule.value / 100) : ""} placeholder={method === "fixed" ? (currency === "USD" ? "e.g $300" : "e.g ₦30,000") : "e.g 10"} />
      </div>
      {rule ? <SubmitButton size="lg" className="w-full" disabled={!opts.length}>Save changes</SubmitButton> : (
        <>
          <p className="-mt-2 text-xs text-ink-600">{kycApproved ? "Create the rule to start splitting from your next pay-in, or save it as a draft and activate it later." : "You can save this as a draft now. Creating an active rule unlocks once your identity is verified."}</p>
          <ButtonRow className="mt-0">
            <SubmitButton variant="ghost" size="lg" disabled={!opts.length}>Save Draft</SubmitButton>
            <SubmitButton size="lg" name="then" value="activate" disabled={!opts.length || !kycApproved} title={kycApproved ? undefined : "Complete KYC to activate rules"}>Create Rule</SubmitButton>
          </ButtonRow>
        </>
      )}
    </form>
  );
}

export function AddRuleButton(p: { wallets: DestOpt[]; beneficiaries: DestOpt[]; nextPriority: number; currency?: "NGN" | "USD"; preset?: Preset; kycApproved?: boolean }) {
  // Opened automatically after "Save & Create Rule" on a wallet or beneficiary form (?newRule=wallet:<id>).
  // Phone and desktop layouts each render this button; only the visible one opens for a preset.
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const router = useRouter();
  useEffect(() => { if (p.preset && anchor.current?.offsetParent) setOpen(true); }, [p.preset]);
  const close = () => { setOpen(false); if (p.preset) router.replace("/split-rules"); };
  return (
    <>
      <span ref={anchor} aria-hidden />
      <Button size="lg" onClick={() => setOpen(true)}><Plus size={18} />Add New Rule</Button>
      <Modal open={open} onClose={close} title="Create Split Rule" subtitle="Set how much salary to allocate to this destination." width="max-w-[680px]">
        <RuleForm {...p} onDone={close} />
      </Modal>
    </>
  );
}

export type PreviewRule = { id: string; name: string; dest: string; priority: number; method: "fixed" | "percent"; value: number; active: boolean; draft: boolean };

/** "Preview split": what active and draft rules would take from a sample salary, in priority order, never more than is left. */
export function PreviewSplitButton({ rules, currency = "NGN", baseline }: { rules: PreviewRule[]; currency?: "NGN" | "USD"; baseline: number }) {
  const [open, setOpen] = useState(false);
  const [raw, setRaw] = useState(baseline ? String(baseline / 100) : "");
  const sample = Math.max(0, Math.round(Number(raw.replace(/[^\d.]/g, "")) * 100) || 0);
  const live = rules.filter((r) => r.active || r.draft).sort((a, b) => a.priority - b.priority);
  const rows = live.reduce<{ r: PreviewRule; amt: number; short: boolean }[]>((acc, r) => {
    const left = sample - acc.reduce((t, x) => t + x.amt, 0);
    const want = r.method === "fixed" ? r.value : percentOf(sample, r.value);
    const amt = Math.min(want, left);
    return [...acc, { r, amt, short: amt < want }];
  }, []);
  const total = rows.reduce((t, x) => t + x.amt, 0);
  const left = sample - total;
  const sym = currency === "USD" ? "$" : "₦";
  return (
    <>
      <Button variant="ghost" size="lg" onClick={() => setOpen(true)}><Calculator size={18} />Preview split</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Preview split" subtitle="See how active and draft rules would allocate a sample salary.">
        <div className="flex flex-col gap-5">
          <Field label={`Sample salary amount (${sym})`} htmlFor="pv"><Input id="pv" inputMode="decimal" value={raw} onChange={(e) => setRaw(e.target.value)} placeholder={currency === "USD" ? "5000" : "500000"} /></Field>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-ink-850">Estimated split</h3>
            <div className="grid grid-cols-3 gap-2">
              {[["Sample salary", sample], ["Total allocation", total], ["Remaining salary", left]].map(([l, v]) => (
                <div key={l as string} className="rounded-xl bg-brand-50 p-3"><p className="text-xs text-ink-700">{l}</p><p className="mt-0.5 font-semibold">{formatMoney(v as number, currency)}</p></div>
              ))}
            </div>
            <ul className="mt-3 flex max-h-64 flex-col gap-2 overflow-y-auto">
              {rows.length === 0 && <li className="rounded-xl border border-ink-100 p-4 text-center text-sm text-ink-600">No rules yet. Create one to preview it here.</li>}
              {rows.map(({ r, amt, short }) => (
                <li key={r.id} className="flex items-start justify-between gap-3 rounded-xl border border-ink-100 p-3 text-sm">
                  <span><b className="block font-semibold">{r.name} {r.draft && <span className="ml-1 rounded bg-ink-50 px-1.5 py-0.5 text-[11px] font-medium text-ink-700">Draft</span>}</b>
                    <span className="text-ink-600">{r.dest} · Priority {r.priority} · {r.method === "fixed" ? "fixed" : formatBps(r.value)}</span>
                    {short && <span className="block text-xs text-[#B54708]">Reduced: not enough left at this priority</span>}</span>
                  <b className="whitespace-nowrap font-semibold">{formatMoney(amt, currency)}</b>
                </li>
              ))}
            </ul>
          </div>
          <Button size="lg" className="w-full" onClick={() => setOpen(false)}>Done</Button>
        </div>
      </Modal>
    </>
  );
}

const ordinal = (n: number) => n + (["th", "st", "nd", "rd"][((n % 100) - 20) % 10] || ["th", "st", "nd", "rd"][n % 100] || "th");

/** "Edit payday": the day of month salary usually lands, and whether to split on arrival or on that day. */
export function EditPaydayButton({ payday, cycle, className }: { payday: number; cycle: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(savePayday, undefined);
  const router = useRouter();
  useEffect(() => { if (state?.ok) { const t = setTimeout(() => { setOpen(false); router.refresh(); }, 400); return () => clearTimeout(t); } }, [state, router]);
  return (
    <>
      <Button variant="ghost" size="sm" className={className} onClick={() => setOpen(true)}><CalendarDays size={16} />Edit payday</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Edit payday" subtitle="We use this to estimate your next split.">
        <form action={action} className="flex flex-col gap-4">
          <FormMessage state={state} />
          <Field label="Salary usually arrives on" htmlFor="pd-day"><Select id="pd-day" name="payday" defaultValue={payday}>{Array.from({ length: 28 }, (_, i) => <option key={i + 1} value={i + 1}>{ordinal(i + 1)} of the month</option>)}</Select></Field>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">When should we split?</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {[["each_payin", "As soon as salary arrives"], ["fixed_day", "On my payday"]].map(([v, t]) => (
                <label key={v} className="flex cursor-pointer items-center gap-3 rounded-[12px] border border-[#D0D5DD] p-3 text-sm has-[:checked]:border-ink-850"><input type="radio" name="cycle" value={v} defaultChecked={cycle === v} className="accent-black" />{t}</label>
              ))}
            </div>
          </fieldset>
          <ButtonRow><Button type="button" variant="ghost" size="lg" onClick={() => setOpen(false)}>Cancel</Button><SubmitButton size="lg">Save payday</SubmitButton></ButtonRow>
        </form>
      </Modal>
    </>
  );
}

export function RuleActions({ rule, wallets, beneficiaries, currency, destLabel = "", kycApproved = true, deletedHref }: { rule: RuleRow; wallets: DestOpt[]; beneficiaries: DestOpt[]; currency?: "NGN" | "USD"; destLabel?: string; kycApproved?: boolean; deletedHref?: string }) {
  const [edit, setEdit] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [activate, setActivate] = useState(false);
  const [msg, setMsg] = useState<string>();
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (fn: () => Promise<{ error?: string; ok?: string } | undefined>, after?: () => void) => start(async () => { const r = await fn(); setMsg(r?.error); if (!r?.error) after?.(); router.refresh(); });
  return (
    <div className="flex items-center justify-end gap-1">
      {msg && !activate && <span role="alert" className="mr-2 max-w-48 text-xs text-danger">{msg}</span>}
      {rule.draft
        ? <button onClick={() => { setMsg(undefined); setActivate(true); }} className="mr-1 rounded-lg px-2 py-1 text-sm font-medium text-brand-500 hover:bg-brand-50">Activate</button>
        : <button disabled={pending} onClick={() => run(() => toggleRule(rule.id, !rule.active))} aria-label={rule.active ? `Pause ${rule.name}` : `Resume ${rule.name}`} className="rounded-lg p-1.5 hover:bg-ink-100">{rule.active ? <Pause size={18} /> : <Play size={18} />}</button>}
      <button onClick={() => setEdit(true)} aria-label={`Edit ${rule.name}`} className="rounded-lg p-1.5 hover:bg-ink-100"><Pencil size={18} /></button>
      <button onClick={() => setConfirm(true)} aria-label={`Delete ${rule.name}`} className="rounded-lg p-1.5 text-danger hover:bg-[#FFEBEB]"><Trash2 size={18} /></button>
      <Modal open={edit} onClose={() => setEdit(false)} title="Edit Split Rule" subtitle="Changes apply from the next split run" width="max-w-[680px]">
        <RuleForm rule={rule} wallets={wallets} beneficiaries={beneficiaries} currency={currency} onDone={() => setEdit(false)} />
      </Modal>
      <Modal open={activate} onClose={() => setActivate(false)} title="Activate split rule" subtitle="Review how this rule allocates your salary.">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
          {[["Rule name", rule.name], ["Destination", destLabel], ["Method", rule.method === "fixed" ? "Fixed amount" : "Percentage of salary"], ["Allocation", rule.method === "fixed" ? formatMoney(rule.value, currency) : formatBps(rule.value)], ["Priority", String(rule.priority)]].map(([k, v]) => (
            <div key={k}><dt className="text-ink-600">{k}</dt><dd className="font-medium text-ink-850">{v}</dd></div>
          ))}
        </dl>
        <p className="mt-4 text-sm text-ink-700">Once active, this rule runs on every split from your next pay-in.</p>
        {!kycApproved && <p role="alert" className="mt-2 text-sm text-danger">Complete identity and liveness checks before activating a split rule. <a href="/kyc" className="font-medium underline">Complete KYC</a></p>}
        {msg && <p role="alert" className="mt-2 text-sm text-danger">{msg}</p>}
        <ButtonRow className="mt-6"><Button variant="ghost" size="lg" onClick={() => setActivate(false)}>Cancel</Button><Button size="lg" disabled={pending || !kycApproved} onClick={() => run(() => activateRule(rule.id), () => setActivate(false))}>{pending ? "Activating…" : "Activate rule"}</Button></ButtonRow>
      </Modal>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Delete this rule?" subtitle={`"${rule.name}" will stop running. Past transfers stay in your history.`}>
        <ButtonRow><Button variant="ghost" size="lg" onClick={() => setConfirm(false)}>Cancel</Button><Button variant="danger" size="lg" disabled={pending} onClick={() => { setConfirm(false); run(() => deleteRule(rule.id), deletedHref ? () => router.push(deletedHref) : undefined); }}>Delete rule</Button></ButtonRow>
      </Modal>
    </div>
  );
}
