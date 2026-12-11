"use client";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import { requestPasswordReset, signIn, signUp, updatePassword } from "@/app/actions/auth";
import { LogoMark } from "@/components/Logo";
import { Field, Input } from "@/components/ui";
import { FormMessage, SubmitButton } from "@/components/ui/FormStatus";

function Head({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="px-6 pt-8 text-center sm:px-10">
      <LogoMark className="mx-auto h-12 w-12" dark />
      <h1 className="mt-4 text-[28px] font-medium text-ink-850">{title}</h1>
      <p className="mt-1 text-sm text-ink-700">{sub}</p>
    </div>
  );
}
function Password({ id = "password", name = "password", label = "Password", autoComplete = "current-password" }) {
  const [show, setShow] = useState(false);
  return (
    <Field label={label} htmlFor={id}>
      <div className="relative">
        <Input id={id} name={name} type={show ? "text" : "password"} required autoComplete={autoComplete} placeholder="••••••" className="pr-12" />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-700">{show ? <EyeOff size={20} /> : <Eye size={20} />}</button>
      </div>
    </Field>
  );
}
const Foot = ({ children }: { children: React.ReactNode }) => <div className="mt-6 border-t border-ink-100 px-6 pb-8 pt-6 sm:px-10">{children}</div>;

export function LoginForm({ next, linkError }: { next?: string; linkError?: boolean }) {
  const [state, action] = useActionState(signIn, undefined);
  return (
    <form action={action} noValidate>
      <Head title="Welcome back!" sub="Please enter your details, to log in to your account" />
      <div className="mt-6 flex flex-col gap-4 px-6 sm:px-10">
        {linkError && <FormMessage state={{ error: "That link is invalid or expired. Request a new one." }} />}
        <FormMessage state={state} />
        <input type="hidden" name="next" value={next ?? "/dashboard"} />
        <Field label="Email" htmlFor="email"><Input id="email" name="email" type="email" required autoComplete="email" placeholder="Enter your email" /></Field>
        <Password />
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-ink-800"><input type="checkbox" name="remember" className="h-4 w-4 accent-brand-500" />Remember for 30 days</label>
          <Link href="/forgot-password" className="text-brand-500 hover:underline">Forgot password</Link>
        </div>
      </div>
      <Foot>
        <SubmitButton className="w-full" size="lg" pendingText="Signing in…">Confirm</SubmitButton>
        <p className="mt-4 text-center text-sm text-ink-700">Don&apos;t have an account? <Link href="/signup" className="font-medium text-brand-500 underline">Create One</Link></p>
      </Foot>
    </form>
  );
}

export function SignupForm() {
  const [state, action] = useActionState(signUp, undefined);
  return (
    <form action={action} noValidate>
      <Head title="Create your account" sub="Start automating your salary in minutes" />
      <div className="mt-6 flex flex-col gap-4 px-6 sm:px-10">
        <FormMessage state={state} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" htmlFor="firstName"><Input id="firstName" name="firstName" required autoComplete="given-name" placeholder="Paul" /></Field>
          <Field label="Last name" htmlFor="lastName"><Input id="lastName" name="lastName" required autoComplete="family-name" placeholder="Clarke" /></Field>
        </div>
        <Field label="Email" htmlFor="email"><Input id="email" name="email" type="email" required autoComplete="email" placeholder="Enter your email" /></Field>
        <Password autoComplete="new-password" />
        <p className="-mt-2 text-xs text-ink-600">At least 8 characters with a letter and a number.</p>
        <label className="flex items-start gap-2 text-sm text-ink-800"><input type="checkbox" name="terms" className="mt-0.5 h-4 w-4 accent-brand-500" required />I agree to the Terms and Privacy Policy</label>
      </div>
      <Foot>
        <SubmitButton className="w-full" size="lg" pendingText="Creating account…">Create account</SubmitButton>
        <p className="mt-4 text-center text-sm text-ink-700">Already have an account? <Link href="/login" className="font-medium text-brand-500 underline">Log in</Link></p>
      </Foot>
    </form>
  );
}

export function ForgotForm({ expired }: { expired?: boolean }) {
  const [state, action] = useActionState(requestPasswordReset, undefined);
  return (
    <form action={action} noValidate>
      <Head title="Forgot password?" sub="Enter your email and we'll send you a reset link" />
      <div className="mt-6 flex flex-col gap-4 px-6 sm:px-10">
        {expired && !state && <FormMessage state={{ error: "That reset link has expired or was already used. Request a new one below." }} />}
        <FormMessage state={state} />
        <Field label="Email" htmlFor="email"><Input id="email" name="email" type="email" required autoComplete="email" placeholder="Enter your email" /></Field>
      </div>
      <Foot>
        <SubmitButton className="w-full" size="lg">Send reset link</SubmitButton>
        <p className="mt-4 text-center text-sm"><Link href="/login" className="text-brand-500">Back to login</Link></p>
      </Foot>
    </form>
  );
}

export function ResetForm() {
  const [state, action] = useActionState(updatePassword, undefined);
  return (
    <form action={action} noValidate>
      <Head title="Set a new password" sub="Choose a strong password you don't use elsewhere" />
      <div className="mt-6 flex flex-col gap-4 px-6 sm:px-10">
        <FormMessage state={state} />
        <Password label="New password" autoComplete="new-password" />
        <Password id="confirm" name="confirm" label="Confirm password" autoComplete="new-password" />
      </div>
      <Foot>
        <SubmitButton className="w-full" size="lg">Update password</SubmitButton>
        {state?.ok && <p className="mt-4 text-center text-sm"><Link href="/dashboard" className="text-brand-500">Continue to dashboard</Link></p>}
      </Foot>
    </form>
  );
}
