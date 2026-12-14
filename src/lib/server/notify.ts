import "server-only";
import { sendEmail } from "@/lib/providers/email";
import { env } from "./env";
import { genericEmail, type Email } from "./email-templates";
import { db } from "./supabase";
import { log } from "./logger";
import type { NotifPrefs, NotifTopic } from "./types";

export type NotifyType =
  | "kyc_approved" | "kyc_rejected" | "kyc_review" | "split_completed" | "split_partial" | "transfer_failed" | "transfer_retrying"
  | "insufficient_funds" | "split_upcoming" | "security_login" | "payin_received" | "kyc_required" | "welcome" | "disbursement_receipt";

/** Optional topics a user can switch off per channel. Everything else (failures, security, verification) always sends. */
const TOPIC: Partial<Record<NotifyType, NotifTopic>> = { payin_received: "salary", split_completed: "receipts", disbursement_receipt: "receipts", split_upcoming: "summaries" };
const wants = (prefs: NotifPrefs | null | undefined, channel: "email" | "push", type: NotifyType) => {
  const topic = TOPIC[type];
  if (!topic) return channel === "push" || type === "security_login" || !!prefs?.email;
  return (channel === "push" ? prefs?.push !== false : !!prefs?.email) && prefs?.topics?.[channel]?.[topic] !== false;
};

const EYEBROW: Record<NotifyType, string> = {
  kyc_approved: "Identity verification", kyc_rejected: "Identity verification", kyc_review: "Identity verification", kyc_required: "Identity verification",
  split_completed: "Salary split", split_partial: "Salary split", split_upcoming: "Salary split", insufficient_funds: "Salary split",
  transfer_failed: "Transfer update", transfer_retrying: "Transfer update", disbursement_receipt: "Transaction receipt",
  security_login: "Account security", payin_received: "Income", welcome: "Welcome",
};
const CTA: Partial<Record<NotifyType, [string, string]>> = {
  kyc_approved: ["Go to dashboard", "/dashboard"], kyc_rejected: ["Try again", "/kyc"], kyc_required: ["Verify identity", "/kyc"],
  split_partial: ["View transactions", "/transactions"], insufficient_funds: ["Review split rules", "/split-rules"], transfer_failed: ["View transactions", "/transactions"],
  split_upcoming: ["Review split rules", "/split-rules"],
};
const NOTE: Partial<Record<NotifyType, string>> = { security_login: "If this wasn’t you, change your password right away and contact PaySplit support." };

export interface NotifyOpts {
  /** false: in-app only */ email?: boolean;
  /** false: email only */ push?: boolean;
  /** label/value rows shown under the message in the email */ rows?: [string, string][];
  /** a fully built email (Figma layouts) instead of the generic one */ mail?: Email;
}

/** In-app ("push") and email notifications, filtered by the user's channel and topic preferences. */
export async function notify(userId: string, type: NotifyType, title: string, body: string, opts: NotifyOpts = {}) {
  const { data: p } = await db().from("profiles").select("email, notif_prefs").eq("id", userId).single();
  const prefs = p?.notif_prefs as NotifPrefs | undefined;
  if (opts.push !== false && wants(prefs, "push", type)) await db().from("notifications").insert({ user_id: userId, type, title, body });
  if (opts.email === false) return;
  try {
    if (!p) return;
    if (!wants(prefs, "email", type)) return;
    const cta = CTA[type];
    const mail = opts.mail ?? genericEmail(env.appUrl, { eyebrow: EYEBROW[type], title, body, rows: opts.rows, cta: cta && { label: cta[0], href: `${env.appUrl}${cta[1]}` }, note: NOTE[type] });
    await sendEmail({ to: p.email, ...mail });
  } catch (e) {
    log.warn("notify.email_failed", { type, error: (e as Error).message });
  }
}
export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
