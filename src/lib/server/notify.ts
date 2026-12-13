import "server-only";
import { emailTemplate, sendEmail } from "@/lib/providers/email";
import { db } from "./supabase";
import { log } from "./logger";
import type { NotifPrefs, NotifTopic } from "./types";

export type NotifyType =
  | "kyc_approved" | "kyc_rejected" | "kyc_review" | "split_completed" | "split_partial" | "transfer_failed" | "transfer_retrying"
  | "insufficient_funds" | "split_upcoming" | "security_login" | "payin_received" | "kyc_required" | "welcome";

/** Optional topics a user can switch off per channel. Everything else (failures, security, verification) always sends. */
const TOPIC: Partial<Record<NotifyType, NotifTopic>> = { payin_received: "salary", split_completed: "receipts", split_upcoming: "summaries" };
const wants = (prefs: NotifPrefs | null | undefined, channel: "email" | "push", type: NotifyType) => {
  const topic = TOPIC[type];
  if (!topic) return channel === "push" || type === "security_login" || !!prefs?.email;
  return (channel === "push" ? prefs?.push !== false : !!prefs?.email) && prefs?.topics?.[channel]?.[topic] !== false;
};

/** In-app ("push") and email notifications, filtered by the user's channel and topic preferences. */
export async function notify(userId: string, type: NotifyType, title: string, body: string, opts: { email?: boolean; emailHtml?: string } = {}) {
  const { data: p } = await db().from("profiles").select("email, notif_prefs").eq("id", userId).single();
  const prefs = p?.notif_prefs as NotifPrefs | undefined;
  if (wants(prefs, "push", type)) await db().from("notifications").insert({ user_id: userId, type, title, body });
  if (opts.email === false) return;
  try {
    if (!p) return;
    if (!wants(prefs, "email", type)) return;
    const t = emailTemplate(title, opts.emailHtml ?? `<p>${escapeHtml(body)}</p>`);
    await sendEmail({ to: p.email, ...t });
  } catch (e) {
    log.warn("notify.email_failed", { type, error: (e as Error).message });
  }
}
export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
