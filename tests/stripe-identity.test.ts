import { createHmac } from "node:crypto";
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
let mod: typeof import("../src/lib/providers/kyc/stripe");
const SECRET = "whsec_test";
beforeAll(async () => { process.env.STRIPE_WEBHOOK_SECRET = SECRET; mod = await import("../src/lib/providers/kyc/stripe"); });

const sign = (body: string, t: number, secret = SECRET) => `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${body}`).digest("hex")}`;

describe("Stripe webhook signature", () => {
  const body = JSON.stringify({ id: "evt_1", type: "identity.verification_session.verified", data: { object: { id: "vs_1" } } });
  const now = 1_800_000_000_000, t = now / 1000;
  it("accepts a valid signature", () => expect(mod.verifyStripeWebhook(body, sign(body, t), now).data.object.id).toBe("vs_1"));
  it("rejects a tampered body", () => expect(() => mod.verifyStripeWebhook(body + " ", sign(body, t), now)).toThrow());
  it("rejects the wrong secret", () => expect(() => mod.verifyStripeWebhook(body, sign(body, t, "whsec_other"), now)).toThrow());
  it("rejects an old timestamp", () => expect(() => mod.verifyStripeWebhook(body, sign(body, t - 600), now)).toThrow(/old/));
  it("rejects a missing header", () => expect(() => mod.verifyStripeWebhook(body, null, now)).toThrow());
});

describe("Stripe session mapping", () => {
  it("maps statuses", () => {
    expect(mod.mapSession({ id: "vs_1", status: "verified" }).status).toBe("approved");
    expect(mod.mapSession({ id: "vs_1", status: "processing" }).status).toBe("in_review");
    expect(mod.mapSession({ id: "vs_1", status: "requires_input" }).status).toBe("pending");
    const r = mod.mapSession({ id: "vs_1", status: "requires_input", last_error: { code: "document_expired", reason: "The document is expired." } });
    expect(r).toMatchObject({ status: "rejected", reason: "The document is expired." });
    expect(mod.mapSession({ id: "vs_1", status: "canceled" }).status).toBe("rejected");
  });
});
