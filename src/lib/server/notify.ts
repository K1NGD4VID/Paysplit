import "server-only";
import { emailTemplate, sendEmail } from "@/lib/providers/email";
import { db } from "./supabase";
import { log } from "./logger";

export type NotifyType =
  | "kyc_approved" | "kyc_rejected" | "kyc_review" | "split_completed" | "split_partial" | "transfer_failed" | "transfer_retrying"
  | "insufficient_funds" | "split_upcoming" | "security_login" | "payin_received" | "kyc_required" | "welcome";

/** In-app notification always; email when the user allows it (or for security events). */
export async function notify(userId: string, type: NotifyType, title: string, body: string, opts: { email?: boolean; emailHtml?: string } = {}) {
  await db().from("notifications").insert({ user_id: userId, type, title, body });
  if (opts.email === false) return;
  try {
    const { data: p } = await db().from("profiles").select("email, notif_prefs").eq("id", userId).single();
    if (!p) return;
    if (!p.notif_prefs?.email && type !== "security_login") return;
    const t = emailTemplate(title, opts.emailHtml ?? `<p>${escapeHtml(body)}</p>`);
    await sendEmail({ to: p.email, ...t });
  } catch (e) {
    log.warn("notify.email_failed", { type, error: (e as Error).message });
  }
}
export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
