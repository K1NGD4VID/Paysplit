"use client";
import { Camera, Check, ChevronLeft, RotateCcw, Upload } from "lucide-react";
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
          <Link href="/dashboard" className="text-brand-500">Do this later</Link>
        </div>
        <div className="min-h-[460px] rounded-xl border border-ink-100 bg-white p-6 sm:p-12">
          {step === 1 && <Basics country={country} phone={phone} onDone={(nc) => { setCountry(nc); done(2); }} />}
          {step === 2 && (useStripe ? <StripeIdentity last={stripeLast} /> : <Identity country={c} rejected={status === "rejected"} onDone={() => done(3)} />)}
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

function Identity({ country, rejected, onDone }: { country: string; rejected: boolean; onDone: () => void }) {
  const [state, action] = useActionState(submitIdentity, undefined);
  useEffect(() => { if (state?.ok) onDone(); }, [state, onDone]);
  const ng = country === "NG";
  return (
    <form action={action} className="flex flex-col">
      <h2 className="text-2xl text-ink-850">Identity Verification</h2>
      <p className="mt-1 text-ink-700">{ng ? "Verify with your National Identity Number (NIN) or Bank Verification Number (BVN)." : "Enter the number on your government-issued ID."}</p>
      <div className="mt-8 flex flex-col gap-5">
        {rejected && !state && <Alert tone="error">Your last attempt was not approved. Check the number and try again.</Alert>}
        <FormMessage state={state?.error ? state : undefined} />
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink-850">ID type</legend>
          <div className="grid grid-cols-2 gap-3">
            {(ng ? [["NIN", "National ID (NIN)"], ["BVN", "Bank Verification No."]] : [["PASSPORT", "Passport"], ["NATIONAL_ID", "National ID"]]).map(([v, l], i) => (
              <label key={v} className="flex cursor-pointer items-center gap-3 rounded-xl border border-ink-150 p-4 has-[:checked]:border-ink-850"><input type="radio" name="idType" value={v} defaultChecked={i === 0} className="accent-black" />{l}</label>
            ))}
          </div>
        </fieldset>
        <Field label="ID number" htmlFor="idNumber" hint={ng ? "11 digits. Sandbox test IDs: NIN 70123456789, BVN 22222222222." : undefined}>
          <Input id="idNumber" name="idNumber" required inputMode={ng ? "numeric" : "text"} autoComplete="off" maxLength={20} placeholder={ng ? "e.g 70123456789" : "ID number"} />
        </Field>
        <label className="flex items-start gap-2 text-sm text-ink-800"><input type="checkbox" required className="mt-0.5 h-4 w-4 accent-brand-500" />I consent to PaySplit verifying my identity with a licensed provider.</label>
      </div>
      <SubmitButton size="lg" className="mt-12 w-full" pendingText="Verifying…">Verify identity</SubmitButton>
    </form>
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

function StripeIdentity({ last }: { last?: { status: string; reason?: string } }) {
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
    </form>
  );
}
