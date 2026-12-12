import { cookies } from "next/headers";
import { KycWizard } from "@/components/app/KycWizard";
import { PageHeader } from "@/components/ui";
import { stripeIdentityEnabled } from "@/lib/providers/kyc/stripe";
import { requireUser } from "@/lib/server/auth";
import { db } from "@/lib/server/supabase";

export const metadata = { title: "Complete KYC" };
export default async function KycPage() {
  const me = await requireUser();
  const hasId = !!(await cookies()).get("ps_kyc_id");
  let underReview = false;
  if (me.kyc_status === "in_review" && !hasId) {
    const { data } = await db().from("kyc_verifications").select("step,status").eq("user_id", me.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
    underReview = data?.step === "liveness" && data.status === "approved";
  }
  // Global track with Stripe Identity: one hosted step (document + live selfie) instead of ID number + selfie.
  const stripe = me.country !== "NG" && stripeIdentityEnabled();
  let stripeLast: { status: string; reason?: string } | undefined;
  if (stripe) {
    const { data } = await db().from("kyc_verifications").select("status,result").eq("user_id", me.id).eq("provider", "stripe").order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (data) stripeLast = { status: data.status, reason: (data.result as { reason?: string } | null)?.reason ?? undefined };
    underReview = me.kyc_status === "in_review" && stripeLast?.status === "in_review";
  }
  const step = me.kyc_status === "approved" ? 4 : underReview ? 5 : !me.phone || me.kyc_status === "not_started" ? 1 : !stripe && me.kyc_status === "in_review" && hasId ? 3 : 2;
  return (
    <div className="pt-6">
      <PageHeader title="Complete KYC" crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Onboarding" }]} />
      <KycWizard initialStep={step as 1 | 2 | 3 | 4 | 5} country={me.country} phone={me.phone ?? ""} status={me.kyc_status} stripe={stripe} stripeLast={stripeLast} />
    </div>
  );
}
