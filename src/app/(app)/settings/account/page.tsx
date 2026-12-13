import Link from "next/link";
import { CopyButton, CreateAccountButton } from "@/components/app/SettingsForms";
import { MCard, MDetails, MHeader } from "@/components/mobile/Mobile";
import { env } from "@/lib/server/env";
import { requireUser } from "@/lib/server/auth";
import { getMain } from "@/lib/server/queries";

export const metadata = { title: "Account Details" };

/** Figma Profile > Account Details: the salary account to give an employer. */
export default async function AccountDetails() {
  const me = await requireUser();
  const main = await getMain(me);
  const a = main.account;
  const payLink = `${env.appUrl}/pay/${me.id}`;
  return (
    <div className="mx-auto max-w-xl max-md:-mx-4 max-md:px-4 md:pt-6">
      <MHeader title="Account Details" back="/settings" />
      <MCard className="card-glow p-5">
        {a?.bank_name === "PayPal" ? (
          <>
            <div className="flex items-start justify-between"><p className="text-[12px] text-[#6b6b6b]">Your PayPal pay link</p><CopyButton text={payLink} label="pay link" /></div>
            <p className="break-all text-[16px] font-medium">{payLink}</p>
            <div className="mt-4"><MDetails rows={[["Account Name", a.account_name], ["Rail", "PayPal (USD)"]]} /></div>
          </>
        ) : a ? (
          <>
            <div className="flex items-start justify-between"><p className="text-[12px] text-[#6b6b6b]">Account Number</p><CopyButton text={a.account_number} label="account number" /></div>
            <p className="font-[family-name:var(--font-greet)] text-[32px] font-bold tracking-wide text-[#171918]">{a.account_number}</p>
            <div className="mt-4"><MDetails rows={[["Account Name", a.account_name], ["Bank Name", a.bank_name]]} /></div>
          </>
        ) : me.kyc_status === "approved" ? <><p className="mb-3 text-[14px] text-[#555653]">Your dedicated salary account hasn&apos;t been created yet.</p><CreateAccountButton /></>
          : <p className="text-[14px] text-[#555653]">Your dedicated salary account is created after you <Link href="/kyc" className="text-brand-500 underline">verify your identity</Link>.</p>}
      </MCard>
      <p className="mt-4 text-[13px] text-[#6b6b6b]">Give these details to your employer. Salary paid here is split by your rules.</p>
    </div>
  );
}
