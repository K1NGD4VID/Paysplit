import { getIdentitySession, verifyStripeWebhook } from "@/lib/providers/kyc/stripe";
import { applyStripeSession } from "@/lib/server/kyc-stripe";
import { errMsg, log } from "@/lib/server/logger";
export const dynamic = "force-dynamic";

// Stripe Identity events: identity.verification_session.{verified,requires_input,processing,canceled}
export async function POST(req: Request) {
  const raw = await req.text();
  let event;
  try { event = verifyStripeWebhook(raw, req.headers.get("stripe-signature")); }
  catch (e) { log.warn("webhook.stripe.rejected", { error: errMsg(e) }); return new Response("invalid signature", { status: 401 }); }
  if (!String(event.type).startsWith("identity.verification_session.")) return Response.json({ ignored: true });
  try {
    // re-read the session from Stripe rather than trusting event order
    await applyStripeSession(await getIdentitySession(event.data.object.id));
    return Response.json({ received: true });
  } catch (e) { log.error("webhook.stripe.failed", { error: errMsg(e) }); return new Response("retry", { status: 500 }); }
}
