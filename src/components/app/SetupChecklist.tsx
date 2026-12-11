"use client";
import { Briefcase, Check, FileText, PiggyBank, Split } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { saveIncome } from "@/app/actions/app";
import { Button, ButtonLink, cx, Field, Input, Select } from "@/components/ui";
import { FormMessage, SubmitButton } from "@/components/ui/FormStatus";
import { WalletForm } from "./Actions";
import { AddBeneficiaryButton } from "./BeneficiaryForm";
import { RuleForm, type DestOpt } from "./RuleForm";

const STEPS = [
  { t: "Income", s: "Salary Info", I: Briefcase }, { t: "Wallets", s: "Savings Pocket", I: PiggyBank },
  { t: "Recipients", s: "Beneficiary", I: FileText }, { t: "Rules", s: "Split Strategy", I: Split },
];

export function SetupChecklist(p: {
  done: boolean[]; income: { employer: string; salary: number; payday: number; cycle: string };
  wallets: DestOpt[]; beneficiaries: DestOpt[]; banks: { code: string; name: string }[]; currency?: "NGN" | "USD";
}) {
  const first = p.done.findIndex((d) => !d);
  const [step, setStep] = useState(first === -1 ? 3 : first);
  const router = useRouter();
  const next = () => { router.refresh(); setStep((s) => Math.min(3, s + 1)); };
  const [state, action] = useActionState(async (prev: Awaited<ReturnType<typeof saveIncome>>, fd: FormData) => {
    const r = await saveIncome(prev, fd);
    if (r?.ok) next();
    return r;
  }, undefined);
  const allDone = p.done.every(Boolean);
  return (
    <div className="mx-auto max-w-[680px] overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-sm">
      <div className="bg-gradient-to-b from-ink-50 to-white px-6 pt-8 text-center">
        <h1 className="text-2xl font-medium">Configure your Salary Partitions</h1>
        <p className="mt-1 text-sm text-ink-700">Complete 4 steps to activate automated payroll distribution.</p>
        <ol className="mt-6 grid grid-cols-4">
          {STEPS.map(({ t, s, I }, i) => (
            <li key={t} className="relative flex flex-col items-center">
              {i > 0 && <span aria-hidden className={cx("absolute right-1/2 top-5 h-px w-full -translate-x-6", p.done[i - 1] ? "bg-brand-500" : "bg-ink-150")} />}
              <button type="button" onClick={() => setStep(i)} aria-current={step === i ? "step" : undefined}
                className={cx("relative z-10 grid h-10 w-10 place-items-center rounded-lg border", step === i ? "border-brand-200 bg-brand-100 text-brand-600" : p.done[i] ? "border-brand-500 bg-brand-500 text-white" : "border-ink-150 bg-white text-ink-600")}>
                {p.done[i] && step !== i ? <Check size={18} /> : <I size={18} />}<span className="sr-only">{t}{p.done[i] ? " (done)" : ""}</span>
              </button>
              <span className="mt-2 text-sm">{t}</span><span className="text-xs text-ink-600">{s}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="px-6 py-6 sm:px-8">
        {step === 0 && (
          <form action={action} className="flex flex-col gap-4">
            <h2 className="font-medium">Salary Income Source</h2>
            <FormMessage state={state?.error ? state : undefined} />
            <Field label="Employer" htmlFor="emp"><Input id="emp" name="employer" required defaultValue={p.income.employer} placeholder="e.g Talent Nation" /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Monthly Salary Amount" htmlFor="sal"><Input id="sal" name="salary" required inputMode="decimal" defaultValue={p.income.salary ? String(p.income.salary / 100) : ""} placeholder={p.currency === "USD" ? "$5,000" : "₦850,000"} /></Field>
              <Field label="Expected Payday Day of Month" htmlFor="pd"><Select id="pd" name="payday" defaultValue={p.income.payday}>{Array.from({ length: 28 }, (_, i) => <option key={i + 1} value={i + 1}>{ordinal(i + 1)}</option>)}</Select></Field>
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">When should we split?</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {[["each_payin", "As soon as salary arrives", "Every pay-in splits immediately"], ["fixed_day", "On my payday", "Hold pay-ins and split once on the day above"]].map(([v, t, s]) => (
                  <label key={v} className="flex cursor-pointer gap-3 rounded-xl border border-ink-150 p-3 has-[:checked]:border-ink-850"><input type="radio" name="cycle" value={v} defaultChecked={p.income.cycle === v} className="mt-1 accent-black" /><span><b className="block text-sm font-medium">{t}</b><span className="text-xs text-ink-600">{s}</span></span></label>
                ))}
              </div>
            </fieldset>
            <div className="mt-2 grid grid-cols-2 gap-3 border-t border-ink-100 pt-5"><ButtonLink href="/dashboard" variant="ghost">Skip</ButtonLink><SubmitButton>Next</SubmitButton></div>
          </form>
        )}
        {step === 1 && (
          <div className="flex flex-col gap-4">
            <h2 className="font-medium">Create a savings wallet</h2>
            {p.wallets.length > 0 && <p className="text-sm text-ink-700">You have {p.wallets.length} wallet(s): {p.wallets.map((w) => w.label.split(" (")[0]).join(", ")}. Add another or continue.</p>}
            <WalletForm onDone={next} />
            <Nav back={() => setStep(0)} next={() => setStep(2)} canSkip={p.done[1]} />
          </div>
        )}
        {step === 2 && (
          <div className="flex flex-col gap-4">
            <h2 className="font-medium">Add the people you pay</h2>
            <p className="text-sm text-ink-700">{p.beneficiaries.length ? `Saved: ${p.beneficiaries.map((b) => b.label.split(" ·")[0]).join(", ")}.` : "Family, landlord, a business. Optional if you only save to wallets."}</p>
            <AddBeneficiaryButton banks={p.banks} />
            <Nav back={() => setStep(1)} next={() => setStep(3)} canSkip />
          </div>
        )}
        {step === 3 && (allDone ? (
          <div className="py-6 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#E8F8EC] text-success"><Check size={28} /></span>
            <h2 className="mt-4 text-xl">Your partitions are active</h2>
            <p className="mt-1 text-sm text-ink-700">Add more rules any time from Split Rules.</p>
            <div className="mt-6 flex justify-center gap-3"><ButtonLink href="/split-rules" variant="ghost">View rules</ButtonLink><ButtonLink href="/dashboard">Go to dashboard</ButtonLink></div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <h2 className="font-medium">Create your first split rule</h2>
            <RuleForm wallets={p.wallets} beneficiaries={p.beneficiaries} currency={p.currency} onDone={() => router.refresh()} />
            <Button variant="ghost" onClick={() => setStep(2)}>Back</Button>
          </div>
        ))}
        <p className="mt-6 text-center text-xs text-ink-500">Haven&apos;t verified your identity? <Link href="/kyc" className="text-brand-500 underline">Complete KYC</Link> to let rules move money.</p>
      </div>
    </div>
  );
}
function Nav({ back, next, canSkip }: { back: () => void; next: () => void; canSkip: boolean }) {
  return <div className="grid grid-cols-2 gap-3 border-t border-ink-100 pt-5"><Button variant="ghost" onClick={back}>Back</Button><Button onClick={next} disabled={!canSkip}>Next</Button></div>;
}
const ordinal = (n: number) => n + (["th", "st", "nd", "rd"][((n % 100) - 20) % 10] || ["th", "st", "nd", "rd"][n % 100] || "th");
