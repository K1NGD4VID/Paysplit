import { Bell, ChevronRight, Share } from "lucide-react";
import Link from "next/link";
import { ActivityTable } from "@/components/app/ActivityTable";
import { CreateWalletButton, Masked, RunNowButton, SimulateSalaryButton } from "@/components/app/Actions";
import { CashFlowChart, PartitionRing } from "@/components/app/Charts";
import { WalletIcon, walletTone } from "@/components/app/WalletBits";
import { Alert, ButtonLink, cx } from "@/components/ui";
import { formatMoney } from "@/lib/core/money";
import { requireUser } from "@/lib/server/auth";
import { env } from "@/lib/server/env";
import { getActivity, getDashboard, getNotifications } from "@/lib/server/queries";

export const metadata = { title: "Dashboard" };

const greeting = (tz: string) => {
  const h = Number(new Intl.DateTimeFormat("en", { hour: "numeric", hourCycle: "h23", timeZone: tz }).format(new Date()));
  return h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening";
};

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ filter?: string; q?: string }> }) {
  const sp = await searchParams;
  const me = await requireUser();
  const [d, notes, activity] = await Promise.all([
    getDashboard(me), getNotifications(me.id, 3),
    getActivity(me.id, { pageSize: 5, filter: sp.filter === "wallets" ? "wallet" : sp.filter === "beneficiaries" ? "beneficiary" : undefined, q: sp.q }),
  ]);
  const ccy = me.currency;
  const pctOfSalary = d.base ? Math.round((d.allocated / d.base) * 100) : 0;
  const today = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: me.timezone }).formatToParts(new Date());
  const weekday = today.find((p) => p.type === "weekday")?.value;
  const setupDone = !!me.monthly_salary_minor && d.wallets.length > 0 && d.active.length > 0;

  return (
    <div className="-mx-4 sm:-mx-9">
      {/* hero */}
      <section className="relative overflow-hidden bg-[linear-gradient(115deg,#0b0b0b_0%,#111_45%,#0F324A_100%)] px-4 pb-6 pt-10 text-white sm:px-9 sm:pt-24">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl sm:text-[40px]">{greeting(me.timezone)}, {me.first_name || "there"}!</h1>
            <p className="mt-2 text-white/80"><b className="font-semibold text-white">{weekday},</b> {today.filter((p) => p.type !== "weekday").map((p) => p.value).join("").replace(/^,\s*/, "")}</p>
          </div>
          {notes[0] && (
            <Link href="/notifications" className="hidden w-80 rounded-2xl border border-white/10 bg-gradient-to-b from-brand-850/80 to-black/60 p-5 backdrop-blur lg:block">
              <span className="flex items-center justify-between text-sm"><span className="flex items-center gap-2"><Bell size={14} />Notification</span><span className="flex items-center text-brand-400">View <ChevronRight size={14} /></span></span>
              <p className="mt-4 text-lg leading-snug">{notes[0].title}</p><p className="mt-1 line-clamp-2 text-sm text-white/70">{notes[0].body}</p>
            </Link>
          )}
          <div className="flex flex-wrap items-start gap-3">
            <ButtonLink href="/api/export/statement" prefetch={false} variant="dark" size="lg">Export <Share size={16} /></ButtonLink>
            <RunNowButton disabled={me.kyc_status !== "approved" || d.main.heldCount === 0} reason={me.kyc_status !== "approved" ? "Complete KYC first" : "No new income to split"} />
            <CreateWalletButton />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-9">
        <div className="mt-5 flex flex-col gap-3">
          {me.kyc_status !== "approved" && (
            <Alert tone={me.kyc_status === "rejected" ? "error" : "warning"}>
              {me.kyc_status === "in_review" ? "Your identity check is in progress. Finish the selfie step to start moving money. " : me.kyc_status === "rejected" ? "We couldn't verify your identity. " : "Verify your identity to receive salary and run splits. You can set up rules meanwhile. "}
              <Link href="/kyc" className="font-medium underline">{me.kyc_status === "rejected" ? "Try again" : "Complete KYC"}</Link>
            </Alert>
          )}
          {!setupDone && <Alert>Finish setting up your salary partitions. <Link href="/onboarding" className="font-medium underline">Open setup checklist</Link></Alert>}
          {d.main.heldCount > 0 && me.kyc_status === "approved" && <Alert tone="info">{formatMoney(d.main.heldMinor, ccy)} is waiting to be split{me.pay_cycle_mode === "fixed_day" ? ` on day ${me.payday_day}` : ""}.</Alert>}
        </div>

        {/* stats */}
        <section aria-label="Balances" className="mt-6 grid gap-4 lg:grid-cols-[1.35fr_1fr_1fr_1fr]">
          <div className="flex flex-col justify-center py-4">
            <p className="text-ink-850">Salary Account Balance</p>
            <p className="mt-3 text-4xl font-medium sm:text-5xl"><Masked value={formatMoney(d.main.main, ccy)} /></p>
            <p className="mt-3 text-sm text-ink-700">
              {d.main.account ? <>{"*****" + d.main.account.account_number.slice(-4)} {d.main.account.account_name} · {d.main.account.bank_name} </> : "No collection account yet "}
              <Link href="/settings#account" className="text-brand-500 underline">View Account Details</Link>
            </p>
            {env.sandboxTools && <div className="mt-3"><SimulateSalaryButton defaultAmount={me.monthly_salary_minor || undefined} /></div>}
          </div>
          <StatCard href="/split-rules" title="Split Allocation" value={formatMoney(d.allocated, ccy)} left={`${d.active.length} Split running`} right={d.base ? <span className="text-success">↑ {pctOfSalary}% of Salary</span> : <span className="text-ink-600">Set salary</span>} />
          <StatCard href="/destinations" title="Total in Wallets" value={formatMoney(d.walletTotal, ccy)} left="Active wallets" right={`${d.wallets.filter((w) => w.target_minor).length} Target wallets`} />
          <StatCard href="/settings" title="Expected Next Split Run" value={d.nextRun ? d.nextRun.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "On each pay-in"}
            left="Fund Status:" right={<span className={cx("rounded-full px-2 py-0.5 text-xs", d.fundReady ? "bg-[#E8F8EC] text-[#1F8A3A]" : "bg-[#FFEBEB] text-danger")}>{d.fundReady ? "Available" : "Unavailable"}</span>} />
        </section>

        {/* chart + partition */}
        <section className="mt-4 grid gap-4 rounded-3xl border border-ink-100 bg-white p-4 lg:grid-cols-[1fr_420px] lg:p-5">
          <div className="p-2">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-ink-850">Salary Allocation & Split Cash Flow</h2>
                <p className="mt-3 text-3xl font-medium">{formatMoney(d.flow.at(-1)?.inflow ?? 0, ccy)} <span className="text-sm font-normal text-ink-700">received this month</span></p>
              </div>
              <div className="flex items-center gap-5 text-sm"><span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-brand-500" />Income</span><span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-black" />Split out</span><Link href="/analytics" className="text-brand-500">Analytics →</Link></div>
            </div>
            <div className="mt-4"><CashFlowChart data={d.flow} currency={ccy} /></div>
          </div>
          <div className="flex flex-col rounded-2xl border border-ink-100 bg-[#F7F7F7] p-2">
            <div className="flex items-center justify-between px-3 py-2"><h2 className="text-lg">Salary Partition</h2><Link href="/split-rules" className="flex items-center text-brand-500">See rules <ChevronRight size={16} /></Link></div>
            <div className="flex flex-1 flex-col justify-between rounded-xl border border-ink-100 bg-white p-4">
              {d.base ? <PartitionRing remaining={d.remaining} base={d.base} currency={ccy} /> : <p className="py-16 text-center text-sm text-ink-600">Add your monthly salary in <Link href="/settings" className="text-brand-500 underline">settings</Link> to see your partition.</p>}
              <div className="mt-4 grid grid-cols-2 gap-4">
                <Link href="/destinations" className="flex items-center justify-between border-l-4 border-brand-500 pl-3"><span><b className="block text-lg font-medium">{formatMoney(d.toWallets, ccy)}</b><span className="text-xs text-ink-700">Wallets</span></span><ChevronRight size={18} /></Link>
                <Link href="/destinations?tab=beneficiaries" className="flex items-center justify-between border-l-4 border-black pl-3"><span><b className="block text-lg font-medium">{formatMoney(d.toBens, ccy)}</b><span className="text-xs text-ink-700">Beneficiaries</span></span><ChevronRight size={18} /></Link>
              </div>
            </div>
          </div>
        </section>

        {/* activity + wallets */}
        <section className="mt-4 grid gap-4 lg:grid-cols-[1fr_420px]">
          <ActivityTable title="Recent Activity & Splits" rows={activity.rows} total={activity.total} page={1} pageSize={5} basePath="/dashboard" params={{ filter: sp.filter, q: sp.q }} showRef={false} currency={ccy}
            tabs={[{ key: "all", label: "All Transactions" }, { key: "wallets", label: "Wallets" }, { key: "beneficiaries", label: "Beneficiaries" }]}
            footer={<Link href="/transactions" className="flex items-center text-brand-500">View Full Ledger <ChevronRight size={16} /></Link>} />
          <section className="rounded-2xl border border-ink-100 bg-[#F7F7F7] p-2">
            <div className="flex items-center justify-between px-3 py-2"><h2 className="text-lg">Wallets</h2><Link href="/destinations" aria-label="All wallets"><ChevronRight size={18} /></Link></div>
            <ul className="flex flex-col gap-2">
              {d.wallets.length === 0 && <li className="rounded-xl bg-white p-6 text-center text-sm text-ink-600">No wallets yet. Create one to start saving automatically.</li>}
              {d.wallets.slice(0, 4).map((w) => (
                <li key={w.id}><Link href={`/destinations/wallets/${w.id}`} className={cx("flex items-center gap-3 rounded-xl p-3", walletTone(w.color).soft)}>
                  <WalletIcon w={w} /><span className="flex-1"><b className="block font-medium">{w.name}</b><span className="text-sm text-ink-700">{w.category}</span></span>
                  <span className="text-lg font-medium">{formatMoney(w.balance, ccy)}</span></Link></li>
              ))}
            </ul>
          </section>
        </section>
      </div>
    </div>
  );
}

function StatCard({ href, title, value, left, right }: { href: string; title: string; value: string; left: React.ReactNode; right: React.ReactNode }) {
  return (
    <Link href={href} className="card-glow flex flex-col rounded-2xl p-5 transition-shadow hover:shadow-md">
      <span className="flex items-center justify-between text-ink-850">{title}<ChevronRight size={18} /></span>
      <span className="mt-6 text-3xl font-medium">{value}</span>
      <span className="mt-2 flex items-center justify-between text-sm text-ink-700"><span>{left}</span><span>{right}</span></span>
    </Link>
  );
}
