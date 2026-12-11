"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { audit } from "@/lib/server/audit";
import { env } from "@/lib/server/env";
import { notify } from "@/lib/server/notify";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";
import { supabaseServer } from "@/lib/server/supabase";

export type FormState = { error?: string; ok?: string; fields?: Record<string, string> } | undefined;

const email = z.string().trim().toLowerCase().email("Enter a valid email");
const password = z.string().min(8, "Use at least 8 characters").max(72).regex(/[A-Za-z]/, "Include a letter").regex(/\d/, "Include a number");

async function limited(scope: string, id: string) {
  const ip = await clientIp();
  return !(await rateLimit(`${scope}:ip:${ip}`, 20, 600)) || !(await rateLimit(`${scope}:id:${id}`, 5, 600));
}

export async function signIn(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = z.object({ email, password: z.string().min(1, "Enter your password") }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (await limited("login", parsed.data.email)) return { error: "Too many attempts. Try again in 10 minutes." };
  const sb = await supabaseServer();
  const { data, error } = await sb.auth.signInWithPassword(parsed.data);
  if (error || !data.user) {
    await audit(null, "auth.login_failed", "user", undefined, { reason: error?.message });
    return { error: error?.message === "Email not confirmed" ? "Confirm your email first. Check your inbox." : "Email or password is incorrect." };
  }
  await audit(data.user.id, "auth.login", "user", data.user.id);
  await notify(data.user.id, "security_login", "New sign-in to PaySplit", `A new sign-in from IP ${await clientIp()} at ${new Date().toUTCString()}. If this wasn't you, change your password.`);
  redirect(String(fd.get("next") || "/dashboard").startsWith("/") ? String(fd.get("next") || "/dashboard") : "/dashboard");
}

export async function signUp(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = z.object({
    firstName: z.string().trim().min(1, "Enter your first name").max(60),
    lastName: z.string().trim().min(1, "Enter your last name").max(60),
    email, password,
    terms: z.literal("on", { message: "Accept the terms to continue" }),
  }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (await limited("signup", parsed.data.email)) return { error: "Too many attempts. Try again later." };
  const sb = await supabaseServer();
  const { data, error } = await sb.auth.signUp({
    email: parsed.data.email, password: parsed.data.password,
    options: { emailRedirectTo: `${env.appUrl}/auth/callback?next=/onboarding`, data: { first_name: parsed.data.firstName, last_name: parsed.data.lastName } },
  });
  if (error) return { error: error.message };
  if (data.user) await audit(data.user.id, "auth.signup", "user", data.user.id);
  if (data.session) redirect("/onboarding");
  return { ok: "Check your email to confirm your account, then sign in." };
}

export async function requestPasswordReset(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = email.safeParse(fd.get("email"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (await limited("reset", parsed.data)) return { error: "Too many attempts. Try again later." };
  const sb = await supabaseServer();
  await sb.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${env.appUrl}/auth/callback?next=/reset-password` });
  return { ok: "If that email has an account, a reset link is on its way." };
}

export async function updatePassword(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = z.object({ password, confirm: z.string() }).refine((v) => v.password === v.confirm, { message: "Passwords don't match" }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const sb = await supabaseServer();
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return { error: "Your reset link expired. Request a new one." };
  const { error } = await sb.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: error.message };
  await audit(u.user.id, "auth.password_changed", "user", u.user.id);
  await notify(u.user.id, "security_login", "Your password was changed", "If you didn't do this, contact support immediately.");
  return { ok: "Password updated." };
}

export async function signOut() {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getUser();
  await sb.auth.signOut();
  if (data.user) await audit(data.user.id, "auth.logout", "user", data.user.id);
  redirect("/");
}
