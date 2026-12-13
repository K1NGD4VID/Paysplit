import { Bell, ChevronRight, Download, FileText, KeyRound, Landmark, LogOut, UserRound } from "lucide-react";
import { signOut } from "@/app/actions/auth";
import { MCard, MHeader, MRow } from "@/components/mobile/Mobile";
import Link from "next/link";
import { CopyButton, CreateAccountButton, NotificationPrefs, ProfileForm } from "@/components/app/SettingsForms";
import { WalletIcon, walletTone } from "@/components/app/WalletBits";
import { Badge, ButtonLink, cx, PageHeader, statusLabel, statusTone } from "@/components/ui";
import { formatMoney } from "@/lib/core/money";
import { env } from "@/lib/server/env";
import { requireUser } from "@/lib/server/auth";
import { getMain, getWallets } from "@/lib/server/queries";

export const metadata = { title: "Profile & Settings" };
export default async function Settings() {
  const me = await requireUser();
  const [main, wallets] = await Promise.all([getMain(me), getWallets(me.id)]);
  const accountId = `USER${me.id.replace(/-/g, "").slice(0, 7).toUpperCase()}`;
  const ic = (I: typeof Bell) => <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-[#f4f4f3] text-[#171918]"><I size={18} /></span>;
  return (
    <>
    {/* phone: Figma Profile 6385:15866 */}
    <div className="-mx-4 px-4 md:hidden">
      <MHeader title="Profile" center />
      <MCard className="card-glow flex items-center gap-3 p-4">
        <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand-850 text-xl text-white">{(me.first_name[0] ?? "U").toUpperCase()}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[16px] font-semibold text-[#171918]">{me.first_name} {me.last_name}</p>
          <p className="flex items-center gap-1 text-[12px] text-[#6b6b6b]">Account ID: {accountId}<CopyButton text={accountId} label="account ID" /></p>
        </div>
        <Badge tone={statusTone(me.kyc_status)}>{statusLabel(me.kyc_status === "not_started" ? "unverified" : me.kyc_status)}</Badge>
      </MCard>
      {me.kyc_status !== "approved" && <ButtonLink href="/kyc" variant="outline" className="mt-3 w-full">Complete verification</ButtonLink>}
      <h2 className="mb-2 mt-5 text-[14px] text-[#6b6b6b]">Main</h2>
      <div className="flex flex-col gap-2">
        <MRow href="/settings/account" title="Account Details" sub="Your salary account number" icon={ic(Landmark)} />
        <MRow href="/settings/profile" title="Profile Details" sub="Name, phone, employer, salary, payday" icon={ic(UserRound)} />
        <MRow href="/settings/notifications" title="Notification Preference" sub="Push, SMS and email" icon={ic(Bell)} />
      </div>
      <h2 className="mb-2 mt-5 text-[14px] text-[#6b6b6b]">Security</h2>
      <div className="flex flex-col gap-2">
        <MRow href="/reset-password" title="Change Password" icon={ic(KeyRound)} />
        <a href="/api/export/me" className="flex items-center gap-3 rounded-[12px] bg-white px-3 py-3.5 shadow-[0_0_0_1px_#f0f0f0]">{ic(Download)}<span className="flex-1 text-[14px] text-[#171918]">Download my data</span></a>
        <a href="/api/export/statement" className="flex items-center gap-3 rounded-[12px] bg-white px-3 py-3.5 shadow-[0_0_0_1px_#f0f0f0]">{ic(FileText)}<span className="flex-1 text-[14px] text-[#171918]">Account statement (CSV)</span></a>
      </div>
      <h2 className="mb-2 mt-5 text-[14px] text-[#6b6b6b]">Actions</h2>
      <form action={signOut}><button className="flex w-full items-center gap-3 rounded-[12px] bg-white px-3 py-3.5 text-[14px] text-[#D64545] shadow-[0_0_0_1px_#f0f0f0]"><span aria-hidden className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#FDECEC]"><LogOut size={18} /></span>Logout</button></form>
    </div>
    <div className="pt-6 max-md:hidden">
      <PageHeader title="Profile & Setting" crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Profile & Setting" }]} />
      <div className="grid gap-4 rounded-3xl border border-ink-100 bg-white p-3 lg:grid-cols-[420px_1fr]">
        <div className="flex flex-col gap-3">
          <section className="card-glow rounded-2xl p-5">
            <div className="flex items-center gap-4 border-b border-ink-100 pb-4">
              <span aria-hidden className="grid h-20 w-20 place-items-center rounded-full bg-brand-850 text-2xl text-white">{(me.first_name[0] ?? "U").toUpperCase()}</span>
              <div><p className="text-2xl">{me.first_name} {me.last_name}</p><p className="text-sm text-ink-600">Tier {me.tier} · <Badge tone={statusTone(me.kyc_status)}>{statusLabel(me.kyc_status === "not_started" ? "unverified" : me.kyc_status)}</Badge></p></div>
            </div>
            <dl className="mt-4 flex flex-col gap-3 text-sm">
              <div className="flex justify-between"><dt className="text-ink-600">Account ID:</dt><dd className="flex items-center gap-2">{accountId}<CopyButton text={accountId} label="account ID" /></dd></div>
              <div className="flex justify-between"><dt className="text-ink-600">Member since:</dt><dd>{new Date(me.created_at).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</dd></div>
            </dl>
            {me.kyc_status !== "approved" && <ButtonLink href="/kyc" variant="outline" className="mt-5 w-full">Complete verification</ButtonLink>}
          </section>
          <section id="account" className="rounded-2xl border border-ink-100 bg-[#F7F7F7] p-2">
            <h2 className="px-3 py-2">Account Details</h2>
            <div className="rounded-xl border border-ink-100 bg-white p-4">
              {main.account?.bank_name === "PayPal" ? (
                <>
                  <div className="flex items-start justify-between"><p className="text-xs text-ink-600">Your PayPal pay link</p><CopyButton text={`${env.appUrl}/pay/${me.id}`} label="pay link" /></div>
                  <p className="break-all text-sm font-medium">{`${env.appUrl}/pay/${me.id}`}</p>
                  <p className="mt-3 text-xs text-ink-600">Account Name</p><p className="text-sm">{main.account.account_name}</p>
                  <p className="mt-4 text-xs text-ink-600">Share this link with your employer. They pay in USD through PayPal, and the money is split by your rules.</p>
                </>
              ) : main.account ? (
                <>
                  <div className="flex items-start justify-between"><p className="text-xs text-ink-600">Account Number</p><CopyButton text={main.account.account_number} label="account number" /></div>
                  <p className="text-3xl tracking-wide">{main.account.account_number}</p>
                  <p className="mt-3 text-xs text-ink-600">Account Name</p><p className="text-sm">{main.account.account_name}</p>
                  <p className="mt-3 text-xs text-ink-600">Bank Name</p><p className="text-sm">{main.account.bank_name}</p>
                  <p className="mt-4 text-xs text-ink-600">Give these details to your employer. Salary paid here is split by your rules.</p>
                </>
              ) : me.kyc_status === "approved" ? <><p className="mb-3 text-sm text-ink-700">Your dedicated salary account hasn&apos;t been created yet.</p><CreateAccountButton /></>
                : <p className="text-sm text-ink-700">Your dedicated salary account is created after you <Link href="/kyc" className="text-brand-500 underline">verify your identity</Link>.</p>}
            </div>
            <h2 className="mt-2 px-3 py-2">Wallets</h2>
            <ul className="flex flex-col gap-2">
              {wallets.map((w) => <li key={w.id}><Link href={`/destinations/wallets/${w.id}`} className={cx("flex items-center gap-3 rounded-xl p-3", walletTone(w.color).soft)}><WalletIcon w={w} /><span className="flex-1"><b className="block text-sm font-medium">{w.name}</b><span className="text-xs text-ink-700">{w.category}</span></span><span>{formatMoney(w.balance, me.currency)}</span><ChevronRight size={16} /></Link></li>)}
              {!wallets.length && <li className="rounded-xl bg-white p-4 text-sm text-ink-600">No wallets yet.</li>}
            </ul>
            <h2 className="mt-2 px-3 py-2">Here to help</h2>
            <div className="rounded-xl border border-ink-100 bg-white p-4 text-sm text-ink-700">Questions about your account? Our support team is available around the clock.<a href="mailto:support@paysplit.app" className="mt-3 block text-brand-500">Contact support →</a></div>
          </section>
        </div>
        <div className="flex flex-col gap-5 rounded-2xl border border-ink-100 bg-[#F7F7F7] p-3">
          <ProfileForm p={me} />
          <NotificationPrefs prefs={me.notif_prefs} />
          <section className="flex flex-col gap-2">
            <h2 className="px-2">Security & privacy</h2>
            <div className="flex flex-col divide-y divide-ink-100 rounded-xl border border-ink-100 bg-white">
              <div className="flex items-center justify-between p-4"><span><span className="block text-sm">Password</span><span className="text-xs text-ink-600">Change the password you sign in with</span></span><ButtonLink href="/reset-password" variant="outline" size="sm">Change password</ButtonLink></div>
              <div className="flex items-center justify-between p-4"><span><span className="block text-sm">Download my data</span><span className="text-xs text-ink-600">A JSON export of everything we store about you</span></span><ButtonLink href="/api/export/me" prefetch={false} variant="ghost" size="sm">Export</ButtonLink></div>
              <div className="flex items-center justify-between p-4"><span><span className="block text-sm">Account statement</span><span className="text-xs text-ink-600">All income and splits as CSV</span></span><ButtonLink href="/api/export/statement" prefetch={false} variant="ghost" size="sm">Download CSV</ButtonLink></div>
            </div>
          </section>
        </div>
      </div>
    </div>
    </>
  );
}
