"use client";
import { Landmark, Pause, Pencil, Play, Plus, Trash2, WalletMinimal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";
import { deleteRule, saveRule, toggleRule } from "@/app/actions/app";
import { Alert, Button, cx, Field, Input, Select } from "@/components/ui";
import { FormMessage, SubmitButton } from "@/components/ui/FormStatus";
import { Modal } from "@/components/ui/Modal";

export type DestOpt = { id: string; label: string };
export type RuleRow = { id: string; name: string; priority: number; dest_type: "wallet" | "beneficiary"; wallet_id: string | null; beneficiary_id: string | null; method: "fixed" | "percent"; value: number; active: boolean };

export function RuleForm({ rule, wallets, beneficiaries, onDone, nextPriority = 10, currency = "NGN" }: { rule?: RuleRow; wallets: DestOpt[]; beneficiaries: DestOpt[]; onDone: () => void; nextPriority?: number; currency?: "NGN" | "USD" }) {
  const sym = currency === "USD" ? "$" : "₦";
  const [state, action] = useActionState(saveRule, undefined);
  const [dest, setDest] = useState<"wallet" | "beneficiary">(rule?.dest_type ?? (wallets.length ? "wallet" : "beneficiary"));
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
        <Field label="Rule Name *" htmlFor="r-name"><Input id="r-name" name="name" required defaultValue={rule?.name} placeholder="e.g Payment for gbese" /></Field>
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
          <Select id="r-dest" name="destId" key={dest} defaultValue={(dest === "wallet" ? rule?.wallet_id : rule?.beneficiary_id) ?? ""} required>
            <option value="" disabled>Choose…</option>{opts.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </Select>
        ) : <Alert tone="warning">You have no {dest === "wallet" ? "wallets" : "beneficiaries"} yet. Add one under Destination first.</Alert>}
      </Field>
      <div>
        <p className="mb-2 text-sm font-medium text-ink-850" id="m-label">Allocation Method & Value *</p>
        <div role="radiogroup" aria-labelledby="m-label" className="mb-3 inline-flex rounded-xl bg-ink-50 p-1 text-sm">
          {([["fixed", `Fix Amount (${sym})`], ["percent", "Percentage (%)"]] as const).map(([v, l]) => (
            <button key={v} type="button" role="radio" aria-checked={method === v} onClick={() => setMethod(v)} className={cx("rounded-lg px-3 py-1.5", method === v ? "bg-ink-150 font-medium" : "text-ink-600")}>{l}</button>
          ))}
        </div>
        <label htmlFor="r-val" className="sr-only">Value</label>
        <Input id="r-val" name="value" required inputMode="decimal" key={method}
          defaultValue={rule && rule.method === method ? String(method === "fixed" ? rule.value / 100 : rule.value / 100) : ""} placeholder={method === "fixed" ? (currency === "USD" ? "e.g $300" : "e.g ₦30,000") : "e.g 10"} />
      </div>
      <SubmitButton size="lg" className="w-full" disabled={!opts.length}>{rule ? "Save Split Rule" : "Activate Split Rule"}</SubmitButton>
    </form>
  );
}

export function AddRuleButton(p: { wallets: DestOpt[]; beneficiaries: DestOpt[]; nextPriority: number; currency?: "NGN" | "USD" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="lg" onClick={() => setOpen(true)}><Plus size={18} />Add New Rule</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Create Split Rule" subtitle="Configure automatic distribution of incoming funds" width="max-w-[680px]">
        <RuleForm {...p} onDone={() => setOpen(false)} />
      </Modal>
    </>
  );
}

export function RuleActions({ rule, wallets, beneficiaries, currency }: { rule: RuleRow; wallets: DestOpt[]; beneficiaries: DestOpt[]; currency?: "NGN" | "USD" }) {
  const [edit, setEdit] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [msg, setMsg] = useState<string>();
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (fn: () => Promise<{ error?: string; ok?: string } | undefined>) => start(async () => { const r = await fn(); setMsg(r?.error); router.refresh(); });
  return (
    <div className="flex items-center justify-end gap-1">
      {msg && <span role="alert" className="mr-2 max-w-48 text-xs text-danger">{msg}</span>}
      <button disabled={pending} onClick={() => run(() => toggleRule(rule.id, !rule.active))} aria-label={rule.active ? `Pause ${rule.name}` : `Resume ${rule.name}`} className="rounded-lg p-1.5 hover:bg-ink-100">{rule.active ? <Pause size={18} /> : <Play size={18} />}</button>
      <button onClick={() => setEdit(true)} aria-label={`Edit ${rule.name}`} className="rounded-lg p-1.5 hover:bg-ink-100"><Pencil size={18} /></button>
      <button onClick={() => setConfirm(true)} aria-label={`Delete ${rule.name}`} className="rounded-lg p-1.5 text-danger hover:bg-[#FFEBEB]"><Trash2 size={18} /></button>
      <Modal open={edit} onClose={() => setEdit(false)} title="Edit Split Rule" subtitle="Changes apply from the next split run" width="max-w-[680px]">
        <RuleForm rule={rule} wallets={wallets} beneficiaries={beneficiaries} currency={currency} onDone={() => setEdit(false)} />
      </Modal>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Delete this rule?" subtitle={`"${rule.name}" will stop running. Past transfers stay in your history.`}>
        <div className="grid grid-cols-2 gap-3"><Button variant="ghost" onClick={() => setConfirm(false)}>Cancel</Button><Button variant="danger" disabled={pending} onClick={() => { setConfirm(false); run(() => deleteRule(rule.id)); }}>Delete rule</Button></div>
      </Modal>
    </div>
  );
}
