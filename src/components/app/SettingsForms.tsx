"use client";
import { Copy } from "lucide-react";
import { useActionState, useState, useTransition } from "react";
import { createCollectionAccount, updateNotificationPrefs, updateProfile } from "@/app/actions/app";
import { Button, cx, Field, Input, Select } from "@/components/ui";
import { FormMessage, SubmitButton } from "@/components/ui/FormStatus";
import type { Profile } from "@/lib/server/types";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [ok, setOk] = useState(false);
  return <button type="button" aria-label={`Copy ${label}`} onClick={async () => { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1500); }} className="rounded p-1 hover:bg-ink-100">{ok ? <span className="text-xs text-success">Copied</span> : <Copy size={16} />}</button>;
}

const Box = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="flex flex-col gap-2"><h2 className="px-2 text-ink-850">{title}</h2><div className="rounded-xl border border-ink-100 bg-white p-4">{children}</div></section>
);

export function ProfileForm({ p }: { p: Profile }) {
  const [state, action] = useActionState(updateProfile, undefined);
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormMessage state={state} />
      <Box title="Personal details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" htmlFor="fn"><Input id="fn" name="firstName" required defaultValue={p.first_name} autoComplete="given-name" /></Field>
          <Field label="Last name" htmlFor="ln"><Input id="ln" name="lastName" required defaultValue={p.last_name} autoComplete="family-name" /></Field>
          <Field label="Email address" htmlFor="em" hint="Contact support to change your login email."><Input id="em" value={p.email} disabled readOnly /></Field>
          <Field label="Phone Number" htmlFor="ph"><Input id="ph" name="phone" defaultValue={p.phone ?? ""} inputMode="tel" autoComplete="tel" placeholder="+2348034567890" /></Field>
        </div>
      </Box>
      <Box title="Salary Income Source">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Employer" htmlFor="emp"><Input id="emp" name="employer" defaultValue={p.employer ?? ""} /></Field></div>
          <Field label="Monthly Salary Amount" htmlFor="sal"><div className="flex rounded-xl border border-ink-150"><span className="flex items-center border-r border-ink-150 px-3 text-sm">{p.currency}</span><input id="sal" name="salary" inputMode="decimal" defaultValue={p.monthly_salary_minor ? String(p.monthly_salary_minor / 100) : ""} className="h-12 min-w-0 flex-1 rounded-r-xl px-3 outline-none" /></div></Field>
          <Field label="Expected Payday Day of Month" htmlFor="pd"><Select id="pd" name="payday" defaultValue={p.payday_day}>{Array.from({ length: 28 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}</Select></Field>
          <div className="sm:col-span-2"><Field label="Pay cycle" htmlFor="cy" hint="'On my payday' holds pay-ins and splits once a month (timezone-aware)."><Select id="cy" name="cycle" defaultValue={p.pay_cycle_mode}><option value="each_payin">Split each pay-in as it arrives</option><option value="fixed_day">Split on my payday</option></Select></Field></div>
        </div>
      </Box>
      <SubmitButton className="self-end">Save changes</SubmitButton>
    </form>
  );
}

export function NotificationPrefs({ prefs }: { prefs: Profile["notif_prefs"] }) {
  const [v, setV] = useState(prefs);
  const [, start] = useTransition();
  const set = (k: keyof typeof v) => { const n = { ...v, [k]: !v[k] }; setV(n); start(() => updateNotificationPrefs(n)); };
  const items: [keyof typeof v, string, string][] = [
    ["push", "In-app notifications", "Split results, failed transfers and verification updates"],
    ["email", "Email notifications", "Receipts, failed-transfer alerts and monthly summaries. Security alerts are always sent."],
    ["sms", "SMS alerts", "Not available in the sandbox yet"],
  ];
  return (
    <Box title="Notifications">
      <ul className="flex flex-col gap-4">
        {items.map(([k, t, s]) => (
          <li key={k} className="flex items-center justify-between gap-4">
            <span><span className="block text-sm text-ink-850" id={`n-${k}`}>{t}</span><span className="text-xs text-ink-600">{s}</span></span>
            <button type="button" role="switch" aria-checked={v[k]} aria-labelledby={`n-${k}`} disabled={k === "sms"} onClick={() => set(k)}
              className={cx("relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-40", v[k] ? "bg-brand-500" : "bg-ink-200")}>
              <span className={cx("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", v[k] ? "left-[22px]" : "left-0.5")} />
            </button>
          </li>
        ))}
      </ul>
    </Box>
  );
}

export function CreateAccountButton() {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string>();
  return <div><Button size="sm" disabled={pending} onClick={() => start(async () => { const r = await createCollectionAccount(); setMsg(r?.error ?? r?.ok); })}>{pending ? "Creating…" : "Create my salary account"}</Button>{msg && <p role="status" className="mt-2 text-xs">{msg}</p>}</div>;
}
