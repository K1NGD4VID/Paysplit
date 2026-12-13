import { env } from "@/lib/server/env";
import { log } from "@/lib/server/logger";

export interface EmailMessage { to: string; subject: string; html: string; text?: string }

/** Resend when RESEND_API_KEY is set, otherwise logs (never logs the recipient address). */
export async function sendEmail(msg: EmailMessage): Promise<boolean> {
  if (!env.resendKey) {
    log.info("email.skipped_no_provider", { subject: msg.subject });
    return false;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: env.emailFrom, to: [msg.to], subject: msg.subject, html: msg.html, text: msg.text }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) log.warn("email.failed", { status: res.status, subject: msg.subject });
  return res.ok;
}

const shell = (title: string, body: string) => `<!doctype html><html><body style="font-family:Inter,Arial,sans-serif;background:#f7f9fc;padding:24px">
<div style="max-width:520px;margin:auto;background:#fff;border-radius:16px;padding:28px;border:1px solid #ebebeb">
<div style="font-weight:600;color:#0F324A;margin-bottom:16px">PaySplit</div><h2 style="margin:0 0 12px;color:#111">${title}</h2>
<div style="color:#414141;line-height:1.5">${body}</div>
<p style="color:#9a9a9a;font-size:12px;margin-top:24px">Sandbox environment. No real money moved.</p></div></body></html>`;
export const emailTemplate = (title: string, body: string) => ({ subject: title, html: shell(title, body) });
