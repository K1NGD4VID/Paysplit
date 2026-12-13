/* eslint-disable @typescript-eslint/no-explicit-any -- untyped vendor JSON is narrowed at this boundary */
import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { env, required } from "@/lib/server/env";
import type { KycStatus } from "./types";

// Stripe Identity adapter for the global KYC track. The user does the document photo and a live selfie
// in Stripe's hosted flow; Stripe matches the face to the document. We never see or store the images.

export interface IdentitySession { id: string; url?: string; status: KycStatus; rawStatus: string; reason?: string; docType?: string; userId?: string }

async function stripe<T = any>(path: string, form?: Record<string, string>): Promise<T> {
  const res = await fetch(`https://api.stripe.com/v1${path}`, {
    method: form ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${required(env.stripe.secretKey, "STRIPE_SECRET_KEY")}`,
      ...(form ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    },
    body: form ? new URLSearchParams(form) : undefined,
    signal: AbortSignal.timeout(20_000),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error?.message ?? `Stripe HTTP ${res.status}`);
  return j as T;
}

/** Map a Stripe VerificationSession onto our status set. */
export function mapSession(s: any): IdentitySession {
  const status: KycStatus =
    s.status === "verified" ? "approved"
    : s.status === "processing" ? "in_review"
    : s.status === "canceled" ? "rejected"
    : s.last_error ? "rejected" : "pending"; // requires_input with no error = not finished yet
  return {
    id: s.id, url: s.url ?? undefined, status, rawStatus: s.status,
    reason: s.last_error?.reason ?? (s.status === "canceled" ? "Verification was cancelled" : undefined),
    docType: s.last_verification_report?.document?.type ?? undefined,
    userId: s.metadata?.user_id ?? s.client_reference_id ?? undefined,
  };
}

export async function createIdentitySession(input: { userId: string; email: string; returnUrl: string; docType?: "passport" | "driving_license" }): Promise<IdentitySession> {
  const types = input.docType ? [input.docType] : ["passport", "id_card", "driving_license"];
  const s = await stripe("/identity/verification_sessions", {
    type: "document",
    "options[document][require_matching_selfie]": "true",
    "options[document][require_live_capture]": "true",
    ...Object.fromEntries(types.map((t, i) => [`options[document][allowed_types][${i}]`, t])),
    "metadata[user_id]": input.userId,
    client_reference_id: input.userId,
    "provided_details[email]": input.email,
    return_url: input.returnUrl,
  });
  return mapSession(s);
}

export async function getIdentitySession(id: string): Promise<IdentitySession> {
  if (!/^vs_[A-Za-z0-9]+$/.test(id)) throw new Error("bad session id");
  return mapSession(await stripe(`/identity/verification_sessions/${id}?expand[]=last_verification_report`));
}

/** Verify a `Stripe-Signature` header (HMAC-SHA256 over "<t>.<body>", 5-minute tolerance). Returns the parsed event. */
export function verifyStripeWebhook(raw: string, header: string | null, now = Date.now()): any {
  const secret = required(env.stripe.webhookSecret, "STRIPE_WEBHOOK_SECRET");
  if (!header) throw new Error("missing signature");
  const parts = header.split(",").map((p) => p.split("=") as [string, string]);
  const t = parts.find(([k]) => k === "t")?.[1];
  const sigs = parts.filter(([k]) => k === "v1").map(([, v]) => v);
  if (!t || !sigs.length) throw new Error("bad signature header");
  if (Math.abs(now / 1000 - Number(t)) > 300) throw new Error("signature too old");
  const expected = createHmac("sha256", secret).update(`${t}.${raw}`).digest();
  const ok = sigs.some((v) => { const b = Buffer.from(v, "hex"); return b.length === expected.length && timingSafeEqual(b, expected); });
  if (!ok) throw new Error("bad signature");
  return JSON.parse(raw);
}

export const stripeIdentityEnabled = () => !!env.stripe.secretKey && env.stripe.forGlobal && env.kycProvider !== "mock";
