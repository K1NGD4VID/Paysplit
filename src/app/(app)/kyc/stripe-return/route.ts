import { NextResponse } from "next/server";
import { getIdentitySession } from "@/lib/providers/kyc/stripe";
import { requireUser } from "@/lib/server/auth";
import { env } from "@/lib/server/env";
import { applyStripeSession } from "@/lib/server/kyc-stripe";
import { errMsg, log } from "@/lib/server/logger";
import { db } from "@/lib/server/supabase";
export const dynamic = "force-dynamic";

/** Stripe sends the user back here after the hosted flow. Read the session's state now; the webhook covers later changes. */
export async function GET() {
  const me = await requireUser();
  const { data: row } = await db().from("kyc_verifications").select("provider_ref").eq("user_id", me.id).eq("provider", "stripe")
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (row?.provider_ref) {
    try { await applyStripeSession(await getIdentitySession(row.provider_ref)); }
    catch (e) { log.warn("kyc.stripe.return_failed", { error: errMsg(e) }); }
  }
  return NextResponse.redirect(`${env.appUrl}/kyc`, 303);
}
