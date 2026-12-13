"use client";
import { CheckCircle2, ChevronRight, ShieldCheck, Star, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/components/ui";

// Figma "Complete Account Setup" overlay (6279:7468 / 6713:11186 / 6713:11281): progress ring, three steps, one next action.
type Props = { kycDone: boolean; setupDone: boolean };

export function AccountSetupCard(p: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="flex w-full items-center gap-3 rounded-[16px] border border-[#d6edfd] bg-[linear-gradient(180deg,#f3faff,#fff)] p-3 text-left">
        <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-500"><ShieldCheck size={18} /></span>
        <span className="flex-1"><b className="block text-[14px] font-semibold text-brand-500">Complete Onboarding</b>
          <span className="text-[12px] text-[#171918]">{p.kycDone ? "Finish your setup checklist: salary details and your first split rule" : "Verify your account to unlock splitting and get a dedicated account number"}</span></span>
        <ChevronRight size={18} className="shrink-0 text-brand-500" />
      </button>
      <AccountSetupModal {...p} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export function AccountSetupModal({ kycDone, setupDone, open, onClose }: Props & { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  const done = [true, kycDone, setupDone];
  const pct = Math.round((done.filter(Boolean).length / 3) * 100);
  const r = 30, c = 2 * Math.PI * r;
  const steps = [
    { t: "Sign up Account", s: "Create your Paysplit account" },
    { t: "Profile & Identity Verification", s: "Verify using a government-issued ID" },
    { t: "Setup Checklist", s: "Add salary source and set your first rule." },
  ];
  const cta = !kycDone ? { href: "/kyc", l: "Continue to KYC" } : !setupDone ? { href: "/onboarding", l: "Continue to Setup Checklist" } : { href: "/dashboard", l: "Go To Dashboard" };
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-labelledby="setup-title"
      className="modal-shadow m-auto max-h-[calc(100dvh-1rem)] w-[calc(100%-1.5rem)] max-w-[420px] overflow-y-auto rounded-[20px] bg-white p-0 max-md:mb-2">
      {open && (
        <div className="relative">
          <div className="relative flex flex-col items-center bg-[repeating-conic-gradient(from_0deg_at_50%_40%,#f6f6f6_0deg_8deg,#fff_8deg_16deg)] px-4 pb-3 pt-6 text-center">
            <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 rounded-full p-1 text-[#555]"><X size={20} /></button>
            <svg width="88" height="88" viewBox="0 0 88 88" role="img" aria-label={`${pct}% complete`}>
              <circle cx="44" cy="44" r={r + 6} fill="#fff" />
              <circle cx="44" cy="44" r={r} fill="none" stroke="#d6edfd" strokeWidth="12" />
              <circle cx="44" cy="44" r={r} fill="none" stroke="#33a7f5" strokeWidth="12" strokeDasharray={`${(pct / 100) * c} ${c}`} transform="rotate(-90 44 44)" />
              <text x="44" y="49" textAnchor="middle" fontSize="14" fontWeight="500" fill="#171918">{pct}%</text>
            </svg>
            <h2 id="setup-title" className="mt-3 font-[family-name:var(--font-display)] text-[18px] font-semibold text-[#171918]">Complete Account Setup</h2>
            <p className="mt-1 max-w-[300px] text-[12px] text-[#555653]">Verify your account to upgrade to a Tier 2. Unlock splitting and get a dedicated account number</p>
          </div>
          <ol className="flex flex-col px-3">
            {steps.map((st, i) => (
              <li key={st.t} className="flex flex-col items-center">
                {i > 0 && <span aria-hidden className="h-4 border-l border-dashed border-brand-300" />}
                <div className="w-full rounded-[12px] border border-[#ececec] bg-white p-2.5">
                  <div className="flex items-center justify-between">
                    <span className={cx("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] text-white", done[i] || done[i - 1] ? "bg-brand-500" : "bg-[#c4c4c4]")}><Star size={10} fill="currentColor" />Step {i + 1}</span>
                    {done[i] && <span className="inline-flex items-center gap-1 rounded-full bg-[#11b01e] px-2 py-0.5 text-[10px] text-white"><CheckCircle2 size={10} />Done</span>}
                  </div>
                  <p className="mt-1.5 text-[14px] font-semibold text-[#171918]">{st.t}</p>
                  <p className="text-[12px] text-[#555653]">{st.s}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="p-3 pt-6"><Link href={cta.href} onClick={onClose} className="flex h-12 w-full items-center justify-center rounded-[8px] bg-brand-500 text-[14px] font-medium text-white">{cta.l}</Link></div>
        </div>
      )}
    </dialog>
  );
}
