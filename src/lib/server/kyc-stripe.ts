import "server-only";
import type { IdentitySession } from "@/lib/providers/kyc/stripe";
import { audit } from "./audit";
import { ensureCollectionAccount } from "./collection";
import { errMsg, log } from "./logger";
import { notify } from "./notify";
import { db } from "./supabase";

/**
 * Apply a Stripe Identity session result to the user. Called from the return URL and the webhook, in any order
 * and any number of times: each status change is a conditional update, so notifications fire once.
 */
export async function applyStripeSession(s: IdentitySession) {
  const { data: row } = await db().from("kyc_verifications").select("id, user_id, status").eq("provider", "stripe").eq("provider_ref", s.id).maybeSingle();
  if (!row) { log.warn("kyc.stripe.unknown_session", { session: s.id }); return null; }
  if (s.status === "pending" || row.status === s.status) return row.user_id as string;

  const { data: changed } = await db().from("kyc_verifications")
    .update({ status: s.status, id_type: s.docType ? s.docType.toUpperCase() : null, result: { stripe_status: s.rawStatus, reason: s.reason ?? null }, updated_at: new Date().toISOString() })
    .eq("id", row.id).neq("status", s.status).select("id");
  if (!changed?.length) return row.user_id as string; // another caller applied it first
  const userId = row.user_id as string;
  await audit(userId, "kyc.stripe", "kyc", row.id, { status: s.status });

  if (s.status === "approved") {
    const { data: up } = await db().from("profiles").update({ kyc_status: "approved", tier: 2 }).eq("id", userId).neq("kyc_status", "approved").select("id");
    if (up?.length) {
      await notify(userId, "kyc_approved", "You're verified", "Your identity is verified. Splits and transfers are now enabled.");
      try { await ensureCollectionAccount(userId); } catch (e) { log.warn("kyc.collection_account_failed", { error: errMsg(e) }); }
    }
  } else if (s.status === "in_review") {
    await db().from("profiles").update({ kyc_status: "in_review", tier: 1 }).eq("id", userId).neq("kyc_status", "approved");
  } else if (s.status === "rejected") {
    await db().from("profiles").update({ kyc_status: "rejected" }).eq("id", userId).neq("kyc_status", "approved");
    await notify(userId, "kyc_rejected", "Identity check failed", s.reason ?? "We couldn't verify your document. Please try again.");
  }
  return userId;
}
