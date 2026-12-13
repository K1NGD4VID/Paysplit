import { ChevronRight } from "lucide-react";
import { Send2 } from "iconsax-reactjs";
import Link from "next/link";
import type { ReactNode } from "react";
import { cx, statusLabel } from "@/components/ui";
import { WalletIcon } from "@/components/app/WalletBits";
import type { WalletWithBalance } from "@/lib/server/queries";
import { formatMoney } from "@/lib/core/money";
import type { ActivityRow } from "@/lib/server/queries";

// Phone layouts from the Figma mobile screens (Homepage 6166:9079, History 6279:7588, Destination 6330:11219,
// Split Rules 6334:11768, Profile 6385:15866). Rendered below the md breakpoint; desktop keeps its own layout.

/** Figma back arrow (si:arrow-left-duotone), exported from the design. */
export function BackArrow() {
  return <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M10 8L6 12L10 16M6 12H18" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" stroke="#090F0B" /></svg>;
}

/** Figma "money split" glyph used on wallet/savings rows (exported from the design; colour follows currentColor). */
export function MoneySplitIcon({ size = 14 }: { size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5.54163 8.02084C5.54163 8.58668 5.97913 9.04168 6.5158 9.04168H7.61245C8.07912 9.04168 8.45829 8.64501 8.45829 8.14918C8.45829 7.61835 8.22496 7.42585 7.8808 7.30335L6.12496 6.69085C5.78079 6.56835 5.54747 6.38168 5.54747 5.84501C5.54747 5.35501 5.92662 4.95251 6.39329 4.95251H7.48996C8.02662 4.95251 8.46413 5.40751 8.46413 5.97335" />
      <path d="M7 4.375V9.625" /><path d="M12.8333 6.99996C12.8333 10.22 10.22 12.8333 6.99996 12.8333C3.77996 12.8333 1.16663 10.22 1.16663 6.99996C1.16663 3.77996 3.77996 1.16663 6.99996 1.16663" />
      <path d="M12.8333 3.49996V1.16663H10.5" /><path d="M9.91663 4.08329L12.8333 1.16663" />
    </svg>
  );
}

/** Figma page header: 44px outlined round back button + 20px semibold title (History - Details 6325:10841). Centered variant for tab roots. */
export function MHeader({ title, back, action, center = false, className }: { title: string; back?: string; action?: ReactNode; center?: boolean; className?: string }) {
  if (center) return <h1 className="py-5 text-center text-[16px] font-medium text-[#171918]">{title}</h1>;
  return (
    <div className={cx("flex items-center justify-between gap-3", className ?? "pb-[21px] pt-[31px]")}>
      <div className="flex min-w-0 items-center gap-4">
        {back && <Link href={back} aria-label="Back" className="flex shrink-0 items-center rounded-[32px] border border-[#d6edfd] p-[10px]"><BackArrow /></Link>}
        <h1 className="truncate text-[20px] font-semibold leading-[28px] text-black">{title}</h1>
      </div>
      {action}
    </div>
  );
}

/** White card with the soft 1px border used across the mobile screens. */
export function MCard({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("rounded-[16px] border border-[#e4e4e480] bg-white", className)}>{children}</div>;
}

/** Figma "Filter" segmented tabs (All · Wallets · Transfer / All · Unread · Read). Links so they work without JS. */
export function MTabs({ items, active }: { items: { key: string; label: string; href: string }[]; active: string }) {
  return (
    <nav className="flex h-[40px] w-fit items-center rounded-[12px] border border-[#e4e4e4] bg-[#e4e4e445] p-[2px]">
      {items.map((t) => (
        <Link key={t.key} href={t.href} aria-current={active === t.key ? "page" : undefined}
          className={cx("flex h-full items-center rounded-[10px] px-2 text-[14px] text-black", active === t.key && "bg-white")}>{t.label}</Link>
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

/** Figma empty state (History- Empty State 6325:11103): exported list illustration + grey 22px title. */
export function MEmpty({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-5 px-6 py-16 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/figma/empty-list.svg" width={103} height={66} alt="" />
      <p className="text-[22px] font-semibold leading-[1.2] text-[#c0bcbc]">{title}</p>
      {body && <p className="-mt-3 max-w-xs text-[14px] text-[#9e9e9e]">{body}</p>}
      {action}
    </div>
  );
}

/** Figma status badge: green "Success" pill (#eef5f0 / #589e67), with red and amber variants for other states. */
export function MBadge({ status }: { status: string }) {
  const tone = status === "success" ? "bg-[#eef5f0] text-[#589e67]" : status === "failed" ? "bg-[#c659481a] text-[#c65948]" : "bg-[#fff4e5] text-[#b7791f]";
  return <span className={cx("inline-flex h-[21px] items-center rounded-[20px] px-[6px] text-[12px] font-medium leading-[1.4]", tone)}>{statusLabel(status)}</span>;
}

const monthOf = (d: string) => new Date(d).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "Africa/Lagos" });
const day = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "Africa/Lagos" });

/** Figma row icon tile: green send for beneficiary transfers, dark send for failed ones, red money glyph for wallets, green money glyph for income. */
function RowTile({ r }: { r: ActivityRow }) {
  if (r.kind === "beneficiary") return <span aria-hidden className={cx("flex size-8 shrink-0 items-center justify-center rounded-[3px]", r.status === "failed" ? "bg-[#171918]" : "bg-[#0f9523]")}><Send2 size={14} color="#fff" /></span>;
  return <span aria-hidden className={cx("flex size-[30px] shrink-0 items-center justify-center rounded-[3px]", r.kind === "in" ? "bg-[#0f95230d] text-[#0f9523]" : "bg-[#c659480d] text-[#c65948]")}><MoneySplitIcon /></span>;
}

/** Figma History list (6279:7589): month heading with rule, 16px-gapped rows, thick white divider between months. */
export function MActivityList({ rows, currency, empty }: { rows: ActivityRow[]; currency: "NGN" | "USD"; empty?: ReactNode }) {
  if (!rows.length) return <>{empty ?? <MEmpty title="No Transaction Yet" />}</>;
  const groups = rows.reduce<[string, ActivityRow[]][]>((acc, r) => {
    const m = monthOf(r.date); const last = acc.at(-1);
    if (last && last[0] === m) last[1].push(r); else acc.push([m, [r]]);
    return acc;
  }, []);
  return (
    <div className="flex flex-col">
      {groups.map(([m, list], gi) => (
        <section key={m} className={cx("px-4", gi > 0 && "mt-4 border-t-4 border-white pt-4")}>
          <h2 className="flex items-center gap-[10px] text-[14px] font-medium text-[#171918]">{m.split(" ")[0]}<span className="h-px flex-1 bg-[#e4e4e4]" /></h2>
          <ul className="mt-3 flex flex-col gap-4">
            {list.map((r) => (
              <li key={r.id}>
                <Link href={r.href ?? "/transactions"} className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-1">
                    <RowTile r={r} />
                    <span className="flex min-w-0 flex-col gap-1"><span className="truncate text-[14px] text-[#171918]">{r.label}</span><span className="text-[12px] text-[#9e9e9e]">{day(r.date)}</span></span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-[2px]">
                    <span className={cx("text-[14px] font-medium", r.status === "failed" ? "text-[#c65948]" : r.amount > 0 ? "text-[#0f9523]" : "text-[#171918]")}>{formatMoney(r.amount, currency, { sign: true })}</span>
                    <MBadge status={r.status} />
                  </span>
                </Link>
              </li>
            ))}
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

/** Key/value lines on the Figma "Details" card: grey 14px labels, 14px values, 16px rhythm. */
export function MDetails({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="flex flex-col gap-4 text-[14px]">
      {rows.map(([k, v]) => <div key={k} className="flex items-center justify-between gap-4"><dt className="shrink-0 text-[#8e8e8e]">{k}</dt><dd className="min-w-0 break-words text-right font-[family-name:var(--font-display)] leading-[1.5] text-[#121212]">{v}</dd></div>)}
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
