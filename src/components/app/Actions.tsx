"use client";
import { Eye as IconEye, EyeSlash as IconEyeSlash } from "iconsax-reactjs";
import { Eye, EyeOff, Play, Plus, RefreshCw, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";
import { retry, runNow, saveWallet, simulateSalary } from "@/app/actions/app";
import { Alert, Button, ButtonRow, Field, Input, Select } from "@/components/ui";
import { FormMessage, SubmitButton } from "@/components/ui/FormStatus";
import { Modal } from "@/components/ui/Modal";

export function Masked({ value, compact = false }: { value: string; compact?: boolean }) {
  const [show, setShow] = useState(true);
  return (
    <span className={compact ? "inline-flex items-center gap-3" : "inline-flex items-center gap-4"}>
      <span aria-live="polite">{show ? value : `${value.match(/^[^\d-]*/)?.[0] ?? ""} • • • • • •`}</span>
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide balance" : "Show balance"} className="text-ink-850">{compact ? (show ? <IconEye size={24} color="#171918" /> : <IconEyeSlash size={24} color="#171918" />) : show ? <Eye size={28} /> : <EyeOff size={28} />}</button>
    </span>
  );
}

function useCloseOnOk(state: { ok?: string } | undefined, close: () => void) {
  const router = useRouter();
  useEffect(() => { if (state?.ok) { const t = setTimeout(() => { close(); router.refresh(); }, 700); return () => clearTimeout(t); } }, [state, close, router]);
}

export function WalletForm({ wallet, onDone, offerRule = false }: { wallet?: { id: string; name: string; category: string; color: string; target_minor: number | null }; onDone: () => void; offerRule?: boolean }) {
  const [state, action] = useActionState(saveWallet, undefined);
  const router = useRouter();
  useCloseOnOk(state?.id ? undefined : state, onDone);
  useEffect(() => { if (state?.id) router.push(`/split-rules?newRule=${state.id}`); }, [state, router]);
  return (
    <form action={action} className="flex flex-col gap-4">
      <FormMessage state={state} />
      <input type="hidden" name="id" value={wallet?.id ?? ""} />
      <Field label="Wallet name *" htmlFor="w-name"><Input id="w-name" name="name" required defaultValue={wallet?.name} placeholder="e.g Dec Trip Fund" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category *" htmlFor="w-cat"><Select id="w-cat" name="category" defaultValue={wallet?.category ?? "Savings"}>{["Savings", "Vacation", "Emergency", "Investment", "Rent", "Education", "Other"].map((c) => <option key={c}>{c}</option>)}</Select></Field>
        <Field label="Colour" htmlFor="w-color"><Select id="w-color" name="color" defaultValue={wallet?.color ?? "green"}>{["green", "orange", "purple", "blue", "pink"].map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}</Select></Field>
      </div>
      <Field label="Savings target (optional)" htmlFor="w-target" hint="We'll show progress towards this amount."><Input id="w-target" name="target" inputMode="decimal" defaultValue={wallet?.target_minor ? String(wallet.target_minor / 100) : ""} placeholder="e.g 1,500,000" /></Field>
      {offerRule && !wallet
        ? <ButtonRow><SubmitButton variant="ghost" size="lg">Create wallet</SubmitButton><SubmitButton size="lg" name="then" value="rule">Save &amp; Create Rule</SubmitButton></ButtonRow>
        : <SubmitButton size="lg" className="mt-2 w-full">{wallet ? "Save wallet" : "Create wallet"}</SubmitButton>}
    </form>
  );
}

export function CreateWalletButton({ variant = "primary", label = "Create Wallet" }: { variant?: "primary" | "dark"; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="lg" className="w-full whitespace-nowrap !px-3 sm:w-auto sm:!px-6" variant={variant === "dark" ? "primary" : variant} onClick={() => setOpen(true)}><Plus size={18} />{label}</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Create New Wallet" subtitle="A wallet is an internal savings pocket funded by your split rules.">
        <WalletForm offerRule onDone={() => setOpen(false)} />
      </Modal>
    </>
  );
}

export function RunNowButton({ disabled, reason, compact = false }: { disabled?: boolean; reason?: string; compact?: boolean }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>();
  const router = useRouter();
  return (
    <div className={compact ? "flex flex-col gap-1" : "flex w-full flex-col items-end gap-2 sm:w-auto"}>
      <Button variant={compact ? "ghost" : "dark"} size={compact ? "sm" : "lg"} className={compact ? "whitespace-nowrap" : "w-full whitespace-nowrap !px-3 sm:w-auto sm:!px-6"} disabled={disabled || pending} title={reason} onClick={() => start(async () => { setMsg(await runNow(crypto.randomUUID())); router.refresh(); })}>
        <Play size={16} />{pending ? "Running…" : "Run split now"}
      </Button>
      {msg && <span role="status" className={`text-sm ${compact ? (msg.error ? "text-danger" : "text-success") : msg.error ? "text-red-300" : "text-green-300"}`}>{msg.error ?? msg.ok}</span>}
    </div>
  );
}

export function SimulateSalaryButton({ defaultAmount }: { defaultAmount?: number }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(simulateSalary, undefined);
  useCloseOnOk(state, () => setOpen(false));
  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}><Zap size={14} />Simulate salary (sandbox)</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Simulate a pay-in" subtitle="Sandbox only. This goes through the same path as a real provider webhook.">
        <form action={action} className="flex flex-col gap-4">
          <FormMessage state={state} />
          <Field label="Amount" htmlFor="sim-amount"><Input id="sim-amount" name="amount" inputMode="decimal" required defaultValue={defaultAmount ? String(defaultAmount / 100) : "850000"} /></Field>
          <Field label="Payer" htmlFor="sim-src"><Input id="sim-src" name="source" defaultValue="Talent Nation" /></Field>
          <SubmitButton size="lg" className="w-full">Send pay-in</SubmitButton>
        </form>
      </Modal>
    </>
  );
}

export function RetryButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok?: string; error?: string }>();
  const router = useRouter();
  return (
    <div className="flex flex-col gap-2">
      <Button variant="outline" disabled={pending} onClick={() => start(async () => { setMsg(await retry(id)); router.refresh(); })}><RefreshCw size={16} />{pending ? "Retrying…" : "Retry transfer"}</Button>
      {msg && <Alert tone={msg.error ? "error" : "success"}>{msg.error ?? msg.ok}</Alert>}
    </div>
  );
}
