import { ArrowDownLeft, ArrowLeft, ChevronRight, PiggyBank, Send } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cx, statusLabel } from "@/components/ui";
import { WalletIcon } from "@/components/app/WalletBits";
import type { WalletWithBalance } from "@/lib/server/queries";
import { formatMoney } from "@/lib/core/money";
import type { ActivityRow } from "@/lib/server/queries";

// Phone layouts from the Figma mobile screens (Homepage 6166:9079, History 6279:7588, Destination 6330:11219,
// Split Rules 6334:11768, Profile 6385:15866). Rendered below the md breakpoint; desktop keeps its own layout.

/** Back button + title, as on the Figma "Details" / "Notifications" headers. Centered variant for tab roots. */
export function MHeader({ title, back, action, center = false }: { title: string; back?: string; action?: ReactNode; center?: boolean }) {
  if (center) return <h1 className="py-5 text-center text-[16px] font-medium text-[#171918]">{title}</h1>;
  return (
    <div className="flex items-center justify-between gap-3 py-5">
      <div className="flex items-center gap-4">
        {back && <Link href={back} aria-label="Back" className="grid h-11 w-11 place-items-center rounded-full border border-[#e4e4e4] bg-white shadow-[0_1px_2px_rgba(0,0,0,.06)]"><ArrowLeft size={20} /></Link>}
        <h1 className="text-[20px] font-semibold text-[#171918]">{title}</h1>
      </div>
      {action}
    </div>
  );
}

/** White card with the soft 1px border used across the mobile screens. */
export function MCard({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("rounded-[16px] border border-[#e4e4e480] bg-white", className)}>{children}</div>;
}

/** Pill tabs ("All · Wallets · Transfer", "All · Unread · Read"). Links so they work without JS. */
export function MTabs({ items, active }: { items: { key: string; label: string; href: string }[]; active: string }) {
  return (
    <nav className="inline-flex rounded-[10px] border border-[#e4e4e4] bg-white p-1 text-[14px]">
      {items.map((t) => (
        <Link key={t.key} href={t.href} aria-current={active === t.key ? "page" : undefined}
          className={cx("rounded-[8px] px-2.5 py-1.5", active === t.key ? "bg-[#f4f4f3] font-medium text-[#171918]" : "text-[#171918]")}>{t.label}</Link>
      ))}
    </nav>
  );
}

/** Two-way segmented switch (Destination: Wallet / Beneficiary). */
export function MSegment({ items, active }: { items: { key: string; label: string; href: string }[]; active: string }) {
  return (
    <nav className="mx-auto flex w-fit rounded-[12px] bg-white p-1 shadow-[0_0_1px_rgba(0,0,0,.25)]">
      {items.map((t) => (
        <Link key={t.key} href={t.href} aria-current={active === t.key ? "page" : undefined}
          className={cx("rounded-[10px] px-5 py-2 text-[14px]", active === t.key ? "bg-brand-500 font-medium text-white" : "text-[#171918]")}>{t.label}</Link>
      ))}
    </nav>
  );
}

/** "No Transaction Yet" illustration: three stacked list rows, middle one highlighted. */
export function MEmpty({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <svg aria-hidden width="104" height="72" viewBox="0 0 104 72" fill="none">
        <circle cx="50" cy="10" r="4" fill="#2B2B2B" /><rect x="58" y="4" width="42" height="12" rx="2" fill="#fff" stroke="#EEE" /><rect x="64" y="9" width="28" height="2" rx="1" fill="#E4E4E4" />
        <rect x="2" y="27" width="62" height="18" rx="3" fill="#F4F4F4" stroke="#BDBDBD" strokeWidth="1.5" /><circle cx="12" cy="36" r="4" fill="#2B2B2B" /><rect x="20" y="33" width="38" height="2.5" rx="1.2" fill="#2B2B2B" /><rect x="20" y="38" width="30" height="2" rx="1" fill="#2B2B2B" />
        <circle cx="50" cy="62" r="4" fill="#2B2B2B" /><rect x="58" y="56" width="42" height="12" rx="2" fill="#fff" stroke="#EEE" /><rect x="64" y="61" width="28" height="2" rx="1" fill="#E4E4E4" />
      </svg>
      <p className="mt-5 text-[20px] font-semibold text-[#A3A3A3]">{title}</p>
      {body && <p className="mt-1 max-w-xs text-sm text-[#8a8a8a]">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

const monthOf = (d: string) => new Date(d).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "Africa/Lagos" });
const day = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "Africa/Lagos" });

/** Activity grouped by month, Figma History list: icon tile, name + date, signed amount + status. */
export function MActivityList({ rows, currency, empty }: { rows: ActivityRow[]; currency: "NGN" | "USD"; empty?: ReactNode }) {
  if (!rows.length) return <>{empty ?? <MEmpty title="No Transaction Yet" />}</>;
  const groups = rows.reduce<[string, ActivityRow[]][]>((acc, r) => {
    const m = monthOf(r.date); const last = acc.at(-1);
    if (last && last[0] === m) last[1].push(r); else acc.push([m, [r]]);
    return acc;
  }, []);
  return (
    <div className="flex flex-col gap-2">
      {groups.map(([m, list]) => (
        <section key={m} className="bg-white px-4 py-3">
          <h2 className="flex items-center gap-3 text-[14px] font-medium text-[#171918]">{m.split(" ")[0]}<span className="h-px flex-1 bg-[#ececec]" /></h2>
          <ul className="mt-1">
            {list.map((r) => {
              const tile = r.kind === "in" ? "bg-[#E8F8EC] text-[#1F9D3A]" : r.kind === "wallet" ? "bg-[#FDECEC] text-[#E5484D]" : r.status === "failed" ? "bg-[#FDECEC] text-[#E5484D]" : "bg-[#11A11B] text-white";
              const I = r.kind === "in" ? ArrowDownLeft : r.kind === "wallet" ? PiggyBank : Send;
              const ok = r.status === "success";
              return (
                <li key={r.id}>
                  <Link href={r.href ?? "/transactions"} className="flex items-center gap-3 py-2.5">
                    <span aria-hidden className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-[6px]", tile)}><I size={16} /></span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-[14px] text-[#171918]">{r.label}</span><span className="text-[12px] text-[#A3A3A3]">{day(r.date)}</span></span>
                    <span className="flex flex-col items-end gap-1">
                      <span className={cx("text-[14px] font-medium", r.amount > 0 ? "text-[#1F9D3A]" : "text-[#D64545]")}>{formatMoney(r.amount, currency, { sign: true })}</span>
                      <span className={cx("rounded-[4px] px-1.5 text-[11px]", ok ? "bg-[#E8F8EC] text-[#1F9D3A]" : r.status === "failed" ? "bg-[#FDECEC] text-[#D64545]" : "bg-[#FFF4E8] text-[#B54708]")}>{statusLabel(r.status)}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Tappable list row (Beneficiaries, Split Rules, Profile menu). */
export function MRow({ href, title, sub, right, icon }: { href: string; title: string; sub?: string; right?: ReactNode; icon?: ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-[12px] bg-white px-3 py-3.5 shadow-[0_0_0_1px_#f0f0f0]">
      {icon}
      <span className="min-w-0 flex-1"><span className="block truncate text-[14px] text-[#171918]">{title}</span>{sub && <span className="block truncate text-[12px] text-[#A3A3A3]">{sub}</span>}</span>
      {right}<ChevronRight size={18} className="shrink-0 text-[#c4c4c4]" />
    </Link>
  );
}

/** Key/value lines on the Figma "Details" cards. */
export function MDetails({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="flex flex-col gap-3 border-t border-[#ececec] pt-3 text-[14px]">
      {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="shrink-0 text-[#8a8a8a]">{k}</dt><dd className="break-all text-right text-[#171918]">{v}</dd></div>)}
    </dl>
  );
}

/** Wallet card from the Destination carousel: icon, name/category, balance and target progress. */
export function MWalletCard({ w, currency, href }: { w: WalletWithBalance; currency: "NGN" | "USD"; href?: string }) {
  const pct = w.target_minor ? Math.min(100, Math.round((w.balance / w.target_minor) * 100)) : null;
  const body = (
    <div className="flex h-full flex-col rounded-[16px] border border-[#d6edfd] bg-gradient-to-b from-[#eaf6ff] to-white p-4">
      <div className="flex items-center gap-3"><WalletIcon w={w} /><span className="min-w-0"><span className="block truncate text-[16px] font-medium text-[#171918]">{w.name}</span><span className="text-[12px] text-[#6b6b6b]">{w.category}</span></span></div>
      <p className="mt-5 text-[12px] text-[#6b6b6b]">Available Balance</p>
      <p className="font-[family-name:var(--font-greet)] text-[28px] font-bold text-[#171918]">{formatMoney(w.balance, currency)}</p>
      <div className="mt-auto pt-4">
        <div className="flex justify-between text-[12px] text-[#555653]"><span>{w.target_minor ? `Target: ${formatMoney(w.target_minor, currency)}` : "No targeted amount"}</span>{pct !== null && <b className="font-medium">{pct}%</b>}</div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#e4e4e4]" role="progressbar" aria-valuenow={pct ?? 0} aria-valuemin={0} aria-valuemax={100} aria-label={`${w.name} progress`}><div className="h-full rounded-full bg-brand-500" style={{ width: `${pct ?? 0}%` }} /></div>
      </div>
    </div>
  );
  return href ? <Link href={href} className="block h-full">{body}</Link> : body;
}

/** "Linked Rule" card on wallet and beneficiary details. */
export function MLinkedRule({ rule, value, modified, action }: { rule?: { name: string; method: "fixed" | "percent" }; value?: string; modified?: string; action?: ReactNode }) {
  return (
    <MCard className="p-4">
      <h2 className="text-[16px] font-medium text-[#171918]">Linked Rule</h2>
      {rule ? (
        <div className="mt-3"><MDetails rows={[["Rule Name", rule.name], ["Allocation Method", rule.method === "fixed" ? "Fixed Amount" : "Percentage"], ["Allocation Value", value ?? ""], ["Last Modified", modified ?? ""]]} /></div>
      ) : <p className="mt-2 text-[14px] text-[#6b6b6b]">No split rule sends money here yet.</p>}
      {action && <div className="mt-4">{action}</div>}
    </MCard>
  );
}

/** Section title with an optional "See all" link. */
export function MSection({ title, href, children }: { title: string; href?: string; children: ReactNode }) {
  return (
    <section className="mt-5">
      <div className="flex items-center justify-between px-4"><h2 className="text-[16px] font-medium text-[#171918]">{title}</h2>{href && <Link href={href} className="text-[14px] text-brand-500">See all</Link>}</div>
      <div className="mt-2">{children}</div>
    </section>
  );
}
