import { cookies } from "next/headers";
import { KycWizard } from "@/components/app/KycWizard";
import { PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/server/auth";

export const metadata = { title: "Complete KYC" };
export default async function KycPage() {
  const me = await requireUser();
  const hasId = !!(await cookies()).get("ps_kyc_id");
  const step = me.kyc_status === "approved" ? 4 : !me.phone || me.kyc_status === "not_started" ? 1 : me.kyc_status === "in_review" && hasId ? 3 : 2;
  return (
    <div className="pt-6">
      <PageHeader title="Complete KYC" crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Onboarding" }]} />
      <KycWizard initialStep={step as 1 | 2 | 3 | 4} country={me.country} phone={me.phone ?? ""} status={me.kyc_status} />
    </div>
  );
}
