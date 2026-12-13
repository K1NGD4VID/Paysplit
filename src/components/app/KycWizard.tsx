"use client";
import { Camera, Check, ChevronLeft, ChevronRight, RotateCcw, Upload, UploadCloud } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { saveProfileBasics, startStripeIdentity, submitIdentity, submitLiveness } from "@/app/actions/app";
import { Alert, Button, ButtonLink, cx, Field, Input, Select } from "@/components/ui";
import { FormMessage, SubmitButton } from "@/components/ui/FormStatus";

type Step = 1 | 2 | 3 | 4 | 5; // 5 = identity under manual review
const STEPS = ["Profile Basics", "Identity Verification", "Biometrics Liveness"];
const HELP = ["We'll use this number for verification and messages about your account.", "Your ID number is checked against the national registry. We only keep the last 4 digits.", "Take a quick selfie in good light. We match it to your ID photo to confirm it's really you."];

const STRIPE_STEPS = ["Profile Basics", "Document & Selfie"];
const STRIPE_HELP = [HELP[0], "Photograph your passport, ID card or driving licence, then take a live selfie. Stripe checks both; we never see or store the images."];

export function KycWizard({ initialStep, country, phone, status, stripe = false, stripeLast }: { initialStep: Step; country: string; phone: string; status: string; stripe?: boolean; stripeLast?: { status: string; reason?: string } }) {
  const [step, setStep] = useState<Step>(initialStep);
  // Stripe's hosted flow is only for the global track; the country is chosen on step 1, so track it here.
  const [c, setCountry] = useState(country);
  const useStripe = stripe && c !== "NG";
  const steps = useStripe ? STRIPE_STEPS : STEPS, help = useStripe ? STRIPE_HELP : HELP;
  const router = useRouter();
  const done = (s: Step) => { setStep(s); router.refresh(); };
  return (
    <div className="grid gap-4 rounded-3xl border border-ink-100 bg-white p-3 lg:grid-cols-[1fr_1.7fr]">
      <aside className="flex flex-col items-center rounded-2xl bg-gradient-to-b from-brand-50 to-white px-6 py-10 text-center">
        <div aria-hidden className="grid h-24 w-20 place-items-center rounded-lg border border-ink-100 bg-white shadow-md"><span className="h-8 w-8 rounded-full bg-ink-400" /></div>
        <ol className="mt-10 flex flex-col gap-6">
          {steps.map((s, i) => {
            const n = (i + 1) as Step, active = n === step, complete = n < step;
            return (
              <li key={s} aria-current={active ? "step" : undefined} className="flex flex-col items-center gap-1">
                <span className={cx("grid h-6 w-6 place-items-center rounded-full border", complete || active ? "border-brand-500 bg-brand-500 text-white" : "border-ink-400 text-ink-400")}><Check size={14} /></span>
                <span className={cx("text-lg", active ? "text-brand-500" : complete ? "text-ink-800" : "text-ink-500")}>{s}</span>
              </li>
            );
          })}
        </ol>
        <p className="mt-10 max-w-xs text-sm text-ink-850">{help[Math.min(step, steps.length) - 1]}</p>
      </aside>
      <section className="rounded-2xl border border-ink-100 bg-[#F7F7F7] p-2">
        <div className="flex items-center justify-between px-3 py-2 text-sm">
          <button type="button" disabled={step <= 1 || step >= 4} onClick={() => setStep((s) => (s - 1) as Step)} className="flex items-center gap-1 text-ink-700 disabled:opacity-40"><ChevronLeft size={16} />Previous</button>
          <Link href="/dashboard" className="flex items-center gap-1 text-brand-500">Skip step<ChevronRight size={16} /></Link>
        </div>
        <div className="min-h-[460px] rounded-xl border border-ink-100 bg-white p-6 sm:p-12">
          {step === 1 && <Basics country={country} phone={phone} onDone={(nc) => { setCountry(nc); done(2); }} />}
          {step === 2 && <Identity country={c} rejected={status === "rejected"} stripe={stripe} stripeLast={stripeLast} onDone={() => done(3)} />}
          {step === 3 && <Liveness onDone={(st) => done(st === "in_review" ? 5 : 4)} />}
          {step === 5 && (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-[#FFF4E8] text-warning"><Check size={32} /></span>
              <h2 className="mt-6 text-2xl">We&apos;re reviewing your details</h2>
              <p className="mt-2 max-w-sm text-ink-700">{useStripe ? "Stripe is still checking your document. This usually takes a minute or two; refresh this page to see the result. You can set up rules meanwhile; transfers start once you're approved." : <>Your selfie passed, but the name on your ID doesn&apos;t exactly match your profile. Our team will review it shortly. You can set up rules meanwhile; transfers start once you&apos;re approved.</>}</p>
              <ButtonLink href="/onboarding" className="mt-8" size="lg">Set up salary partitions</ButtonLink>
            </div>
          )}
          {step === 4 && (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-[#E8F8EC] text-success"><Check size={32} /></span>
              <h2 className="mt-6 text-2xl">You&apos;re verified</h2>
              <p className="mt-2 max-w-sm text-ink-700">Your dedicated salary account is ready and splits are enabled. Tier 2 limits apply.</p>
              <ButtonLink href="/onboarding" className="mt-8" size="lg">Set up salary partitions</ButtonLink>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function Basics({ country, phone, onDone }: { country: string; phone: string; onDone: (country: string) => void }) {
  const [state, action] = useActionState(saveProfileBasics, undefined);
  const [c, setC] = useState(country || "NG");
  useEffect(() => { if (state?.ok) onDone(c); }, [state, onDone, c]);
  const dial: Record<string, string> = { NG: "+234", GH: "+233", KE: "+254", US: "+1", GB: "+44", ZA: "+27" };
  return (
    <form action={action} className="flex h-full flex-col">
      <h2 className="text-2xl text-ink-850">Profile Basics</h2>
      <p className="mt-1 text-ink-700">Select your operating region and default currency for salary processing.</p>
      <div className="mt-8 flex flex-col gap-5">
        <FormMessage state={state?.error ? state : undefined} />
        <Field label="Country" htmlFor="country">
          <Select id="country" name="country" value={c} onChange={(e) => setC(e.target.value)}>
            <option value="NG">Nigeria (NGN)</option><option value="GH">Ghana (USD)</option><option value="KE">Kenya (USD)</option><option value="ZA">South Africa (USD)</option><option value="GB">United Kingdom (USD)</option><option value="US">United States (USD)</option>
          </Select>
        </Field>
        {c !== "NG" && <Alert tone="info">Outside Nigeria we use the global track: an ID document plus a selfie, and USD via PayPal.</Alert>}
        <Field label="Mobile Phone Number" htmlFor="phone">
          <div className="flex rounded-xl border border-ink-150 focus-within:border-brand-500">
            <span className="flex items-center border-r border-ink-150 px-3 text-ink-700">{dial[c]}</span>
            <input id="phone" name="phone" required inputMode="tel" autoComplete="tel" defaultValue={phone} placeholder="803 456 7890" className="h-12 flex-1 rounded-r-xl px-3 outline-none"
              onBlur={(e) => { const d = e.target.value.replace(/\D/g, ""); if (d && !e.target.value.startsWith("+")) e.target.value = dial[c] + d.replace(/^0/, ""); }} />
          </div>
        </Field>
      </div>
      <SubmitButton size="lg" className="mt-auto w-full pt-0" style={{ marginTop: 48 }}>Continue</SubmitButton>
    </form>
  );
}

/** Figma "Select Verification Region" (6517:12778): Nigeria Identity (BVN/NIN) or International ID (passport / driving licence upload). */
function Identity({ country, rejected, stripe, stripeLast, onDone }: { country: string; rejected: boolean; stripe: boolean; stripeLast?: { status: string; reason?: string }; onDone: () => void }) {
  const [state, action] = useActionState(submitIdentity, undefined);
  useEffect(() => { if (state?.ok) onDone(); }, [state, onDone]);
  const [region, setRegion] = useState<"NG" | "INTL">(country === "NG" ? "NG" : "INTL");
  const [ngType, setNgType] = useState<"NIN" | "BVN">("NIN");
  const [docType, setDocType] = useState<"PASSPORT" | "DRIVERS_LICENSE">("PASSPORT");
  const [file, setFile] = useState<File | null>(null);
  const [fileErr, setFileErr] = useState<string>();
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const pick = (f?: File | null) => {
    setFileErr(undefined);
    if (!f) return;
    if (!["image/jpeg", "image/png"].includes(f.type)) return setFileErr("Upload a PNG or JPG image.");
    if (f.size > 2 * 1024 * 1024) return setFileErr("The image must be 2MB or smaller.");
    setFile(f);
    // keep the real <input type=file> in sync so the server action receives the dropped file too
    if (input.current) { const dt = new DataTransfer(); dt.items.add(f); input.current.files = dt.files; }
  };
  const viaStripe = region === "INTL" && stripe;
  if (viaStripe) return <StripeIdentity last={stripeLast} onBack={() => setRegion("NG")} />;
  return (
    <form action={action} className="flex h-full flex-col">
      <h2 className="text-[28px] font-medium text-[#171918]">Select Verification Region</h2>
      <p className="mt-1 text-lg leading-[25px] text-[#475467]">Provide government identification credentials corresponding to your country.</p>
      <div className="mt-[43px] flex flex-col gap-6">
        {rejected && !state && <Alert tone="error">Your last attempt was not approved. Check your details and try again.</Alert>}
        <FormMessage state={state?.error ? state : undefined} />
        <input type="hidden" name="region" value={region} />
        <div role="radiogroup" aria-label="Verification region" className="grid gap-2.5 sm:grid-cols-2">
          {([["NG", "Nigeria Identity", "BVN + NIN"], ["INTL", "International ID", "Passport / Driver's License"]] as const).map(([v, t, sub]) => (
            <button key={v} type="button" role="radio" aria-checked={region === v} onClick={() => setRegion(v)}
              className={cx("flex items-start gap-5 rounded-[14px] border p-3 text-left text-sm", region === v ? "border-black" : "border-[#eaeaea] hover:border-ink-300")}>
              <span className="flex-1"><span className={cx("block font-medium leading-[1.55]", region === v ? "text-black" : "text-[#131316]")}>{t}</span><span className="block leading-[1.4] text-[#888]">{sub}</span></span>
              <span aria-hidden className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-full border-[1.5px]", region === v ? "border-black" : "border-[#e5e7ea]")}>{region === v && <span className="h-3 w-3 rounded-full bg-black" />}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-1.5">
          <span id="method-label" className="text-sm font-medium leading-5 text-[#344054]">Select Identity Verification Method *</span>
          <Tabs labelledBy="method-label" value={region === "NG" ? ngType : docType}
            options={region === "NG" ? [["NIN", "NIN"], ["BVN", "BVN"]] : [["PASSPORT", "Passport"], ["DRIVERS_LICENSE", "Driver’s License"]]}
            onChange={(v) => (region === "NG" ? setNgType(v as "NIN" | "BVN") : setDocType(v as "PASSPORT" | "DRIVERS_LICENSE"))} />
          <input type="hidden" name="idType" value={region === "NG" ? ngType : docType} />
          {region === "NG" ? (
            <div className="mt-1.5">
              <Input id="idNumber" name="idNumber" required inputMode="numeric" autoComplete="off" maxLength={11} aria-label={`${ngType} number`} placeholder={`Enter your 11-digit ${ngType}`} className="h-[60px] rounded-[12px] border-[#e4e7ec]" />
              <p className="mt-1.5 text-xs text-[#475467]">Sandbox test IDs: NIN 70123456789, BVN 22222222222. We only keep the last 4 digits.</p>
            </div>
          ) : (
            <label onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files?.[0]); }}
              className={cx("mt-1.5 flex cursor-pointer flex-col items-center gap-3 rounded-[12px] border bg-white px-6 py-4 text-center", drag ? "border-brand-500 bg-brand-50" : "border-[#e4e7ec]")}>
              <input ref={input} type="file" name="document" accept="image/png,image/jpeg" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
              <span className="grid h-10 w-10 place-items-center rounded-full border-[6px] border-[#f9fafb] bg-[#f2f4f7] text-[#475467]"><UploadCloud size={18} /></span>
              {file ? (
                <span className="text-sm"><span className="font-semibold text-[#202d62]">{file.name}</span><span className="block text-xs text-[#475467]">{(file.size / 1024).toFixed(0)} KB · click to change</span></span>
              ) : (
                <span className="text-sm"><span className="font-semibold text-[#202d62]">Click to upload</span> <span className="text-[#475467]">or drag and drop</span><span className="block text-xs leading-[18px] text-[#475467]">PNG, JPG (up to 2MB)</span></span>
              )}
            </label>
          )}
          {fileErr && <p role="alert" className="text-xs text-danger">{fileErr}</p>}
        </div>
        <label className="flex items-start gap-2 text-sm text-ink-800"><input type="checkbox" required className="mt-0.5 h-4 w-4 accent-brand-500" />I consent to PaySplit verifying my identity with a licensed provider.</label>
      </div>
      <SubmitButton className="mt-12 h-[60px] w-full rounded-[12px] text-base" disabled={region === "INTL" && !file} pendingText="Verifying…">Submit for verification</SubmitButton>
    </form>
  );
}

function Tabs({ value, options, onChange, labelledBy }: { value: string; options: readonly (readonly [string, string])[]; onChange: (v: string) => void; labelledBy: string }) {
  return (
    <div role="tablist" aria-labelledby={labelledBy} className="flex w-fit items-center rounded-[14px] bg-[#f9f9f9] p-[3px]">
      {options.map(([v, l]) => (
        <button key={v} type="button" role="tab" aria-selected={value === v} onClick={() => onChange(v)}
          className={cx("rounded-[12px] border px-3 py-2 text-sm leading-[1.5]", value === v ? "border-white bg-black/5 font-medium text-black" : "border-transparent text-[#888]")}>{l}</button>
      ))}
    </div>
  );
}

function Liveness({ onDone }: { onDone: (status?: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [shot, setShot] = useState<string | null>(null);
  const [err, setErr] = useState<string>();
  const [pending, start] = useTransition();
  useEffect(() => () => stream?.getTracks().forEach((t) => t.stop()), [stream]);
  const open = async () => {
    setErr(undefined);
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 640, height: 480 } });
      setStream(s); if (video.current) { video.current.srcObject = s; await video.current.play(); }
    } catch { setErr("We couldn't open your camera. Allow camera access, or upload a selfie instead."); }
  };
  const capture = () => {
    const v = video.current; if (!v) return;
    const c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0); setShot(c.toDataURL("image/jpeg", 0.85));
    stream?.getTracks().forEach((t) => t.stop()); setStream(null);
  };
  const upload = (f?: File) => {
    if (!f) return; if (f.size > 3_000_000) return setErr("Use an image under 3MB.");
    const r = new FileReader(); r.onload = () => setShot(String(r.result)); r.readAsDataURL(f);
  };
  const submit = () => start(async () => { const res = await submitLiveness(shot!); if (res?.error) { setErr(res.error); setShot(null); } else onDone(res?.ok); });
  return (
    <div className="flex flex-col">
      <h2 className="text-2xl text-ink-850">Biometrics Liveness</h2>
      <p className="mt-1 text-ink-700">Look straight at the camera, remove glasses or hats, and make sure your face is well lit.</p>
      {err && <div className="mt-6"><Alert tone="error">{err}</Alert></div>}
      <div className="mx-auto mt-8 grid aspect-[4/3] w-full max-w-md place-items-center overflow-hidden rounded-2xl bg-ink-850">
        {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
        {shot ? <img src={shot} alt="Your selfie preview" className="h-full w-full object-cover" /> : <video ref={video} muted playsInline aria-label="Camera preview" className={cx("h-full w-full -scale-x-100 object-cover", !stream && "hidden")} />}
        {!shot && !stream && <span className="text-sm text-white/70">Camera is off</span>}
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {!shot && !stream && <Button onClick={open}><Camera size={18} />Open camera</Button>}
        {stream && <Button onClick={capture}><Camera size={18} />Capture</Button>}
        {!shot && <label className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl border border-ink-100 px-5 text-ink-800"><Upload size={18} />Upload selfie<input type="file" accept="image/jpeg,image/png" capture="user" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} /></label>}
        {shot && <><Button variant="ghost" onClick={() => setShot(null)}><RotateCcw size={16} />Retake</Button><Button onClick={submit} disabled={pending}>{pending ? "Checking…" : "Submit selfie"}</Button></>}
      </div>
    </div>
  );
}

function StripeIdentity({ last, onBack }: { last?: { status: string; reason?: string }; onBack?: () => void }) {
  const [state, action] = useActionState(startStripeIdentity, undefined);
  return (
    <form action={action} className="flex flex-col">
      <h2 className="text-2xl text-ink-850">Verify your identity</h2>
      <p className="mt-1 text-ink-700">You&apos;ll go to Stripe, our identity partner, to photograph your ID and take a live selfie. It takes about two minutes, then you come straight back here.</p>
      <div className="mt-8 flex flex-col gap-5">
        {last?.status === "rejected" && !state && <Alert tone="error">{last.reason ? `Your last attempt wasn't approved: ${last.reason}` : "Your last attempt wasn't approved."} You can try again.</Alert>}
        <FormMessage state={state?.error ? state : undefined} />
        <ul className="flex flex-col gap-2 text-sm text-ink-800">
          <li>• Passport, national ID card or driving licence</li>
          <li>• A phone or laptop camera</li>
          <li>• Good light, and the whole document in frame</li>
        </ul>
        <label className="flex items-start gap-2 text-sm text-ink-800"><input type="checkbox" required className="mt-0.5 h-4 w-4 accent-brand-500" />I consent to PaySplit verifying my identity with Stripe.</label>
      </div>
      <SubmitButton size="lg" className="mt-12 w-full" pendingText="Opening Stripe…">Continue to Stripe</SubmitButton>
      {onBack && <button type="button" onClick={onBack} className="mt-4 text-sm text-brand-500">Use a Nigerian NIN or BVN instead</button>}
    </form>
  );
}
