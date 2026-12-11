"use client";
import { Bell, LogOut, Search, Settings, ShieldCheck, User } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { markNotificationsRead } from "@/app/actions/app";
import { signOut } from "@/app/actions/auth";
import { Logo } from "@/components/Logo";
import { cx } from "@/components/ui";

type N = { id: string; title: string; body: string; created_at: string; read_at: string | null };
const userNav = [
  { href: "/dashboard", label: "Dashboard" }, { href: "/transactions", label: "Transactions" },
  { href: "/destinations", label: "Destination" }, { href: "/split-rules", label: "Split Rules" },
];
const adminNav = [{ href: "/admin", label: "Overview" }, { href: "/admin/users", label: "Manage Users" }, { href: "/admin/settings", label: "Settings" }];

function useClickAway(onAway: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onAway(); };
    const k = (e: KeyboardEvent) => e.key === "Escape" && onAway();
    document.addEventListener("mousedown", h); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, [onAway]);
  return ref;
}

export function AppHeader({ name, notifications, isAdmin, admin = false }: { name: string; notifications: N[]; isAdmin: boolean; admin?: boolean }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState<"n" | "p" | "s" | null>(null);
  const [q, setQ] = useState("");
  const [, start] = useTransition();
  const ref = useClickAway(() => setOpen(null));
  const unread = notifications.filter((n) => !n.read_at).length;
  const nav = admin ? adminNav : userNav;
  return (
    <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/95 backdrop-blur no-print">
      <div ref={ref} className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-9">
        <Link href={admin ? "/admin" : "/dashboard"} aria-label="PaySplit home"><Logo /></Link>
        <nav aria-label="Primary" className="hidden h-full md:block">
          <ul className="flex h-full">
            {nav.map((n) => {
              const active = n.href === "/admin" || n.href === "/dashboard" ? path === n.href : path.startsWith(n.href);
              return (
                <li key={n.href} className="h-full">
                  <Link href={n.href} aria-current={active ? "page" : undefined}
                    className={cx("flex h-full items-center border-b-[3px] px-3 text-sm", active ? "border-brand-500 font-semibold text-ink-850" : "border-transparent text-ink-800 hover:text-brand-600")}>{n.label}</Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="relative flex items-center gap-3">
          <button aria-label="Search transactions" onClick={() => setOpen(open === "s" ? null : "s")} className="grid h-10 w-10 place-items-center rounded-xl border border-ink-100 hover:bg-ink-50"><Search size={18} /></button>
          <button aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} aria-expanded={open === "n"} onClick={() => { setOpen(open === "n" ? null : "n"); if (unread) start(() => markNotificationsRead()); }}
            className="relative grid h-10 w-10 place-items-center rounded-xl border border-ink-100 hover:bg-ink-50">
            <Bell size={18} />{unread > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger" />}
          </button>
          <button aria-expanded={open === "p"} onClick={() => setOpen(open === "p" ? null : "p")} className="flex h-10 items-center gap-2 rounded-xl border border-ink-100 px-3 text-sm hover:bg-ink-50">
            <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-brand-850 text-[11px] text-white">{name.slice(0, 1).toUpperCase()}</span>
            <span className="max-w-24 truncate">{name}</span>
          </button>
          {open === "s" && (
            <form role="search" className="absolute right-0 top-12 w-80 rounded-2xl border border-ink-100 bg-white p-3 shadow-xl" onSubmit={(e) => { e.preventDefault(); setOpen(null); router.push(`/transactions?q=${encodeURIComponent(q)}`); }}>
              <label htmlFor="global-search" className="sr-only">Search transactions</label>
              <input id="global-search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search reference, destination…" className="h-11 w-full rounded-xl border border-ink-150 px-3 text-sm" />
            </form>
          )}
          {open === "n" && (
            <div className="absolute right-0 top-12 w-96 max-w-[90vw] rounded-2xl border border-ink-100 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3"><p className="font-medium">Notifications</p><Link href="/notifications" className="text-sm text-brand-500" onClick={() => setOpen(null)}>View all</Link></div>
              <ul className="max-h-96 overflow-auto">
                {notifications.length === 0 && <li className="px-4 py-8 text-center text-sm text-ink-600">You&apos;re all caught up.</li>}
                {notifications.slice(0, 8).map((n) => (
                  <li key={n.id} className="border-b border-ink-50 px-4 py-3 last:border-0">
                    <p className="text-sm font-medium text-ink-850">{n.title}</p><p className="text-sm text-ink-700">{n.body}</p>
                    <p className="mt-1 text-xs text-ink-500">{new Date(n.created_at).toLocaleString()}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {open === "p" && (
            <div className="absolute right-0 top-12 w-56 rounded-2xl border border-ink-100 bg-white p-2 shadow-xl">
              <Link href="/settings" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-ink-50" onClick={() => setOpen(null)}><User size={16} />Profile & Settings</Link>
              <Link href="/kyc" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-ink-50" onClick={() => setOpen(null)}><ShieldCheck size={16} />Verification</Link>
              <Link href="/analytics" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-ink-50" onClick={() => setOpen(null)}><Settings size={16} />Analytics</Link>
              {isAdmin && <Link href={admin ? "/dashboard" : "/admin"} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-ink-50" onClick={() => setOpen(null)}><ShieldCheck size={16} />{admin ? "User app" : "Admin console"}</Link>}
              <form action={signOut}><button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-danger hover:bg-ink-50"><LogOut size={16} />Sign out</button></form>
            </div>
          )}
        </div>
      </div>
      <nav aria-label="Primary mobile" className="flex overflow-x-auto border-t border-ink-100 md:hidden">
        {nav.map((n) => <Link key={n.href} href={n.href} className={cx("whitespace-nowrap px-4 py-3 text-sm", path.startsWith(n.href) ? "font-semibold text-brand-600" : "text-ink-700")}>{n.label}</Link>)}
      </nav>
    </header>
  );
}
