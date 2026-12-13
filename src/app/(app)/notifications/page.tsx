import { Empty, PageHeader, cx } from "@/components/ui";
import { MEmpty, MHeader, MTabs } from "@/components/mobile/Mobile";
import { requireUser } from "@/lib/server/auth";
import { getNotifications } from "@/lib/server/queries";

export const metadata = { title: "Notifications" };

const dot = (type: string) => type.includes("rejected") || type.includes("failed") || type === "insufficient_funds" ? "bg-[#E5484D]" : type.startsWith("payin") || type.startsWith("split") ? "bg-brand-500" : "bg-[#1F9D3A]";
const dayKey = (iso: string) => {
  const d = new Date(iso), now = new Date();
  const k = (x: Date) => x.toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
  const y = new Date(now); y.setDate(now.getDate() - 1);
  return k(d) === k(now) ? "Today" : k(d) === k(y) ? "Yesterday" : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });
};

export default async function Notifications({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const [{ f }, me] = await Promise.all([searchParams, requireUser()]);
  const all = await getNotifications(me.id, 100);
  const tab = f === "unread" || f === "read" ? f : "all";
  const list = all.filter((n) => tab === "all" || (tab === "unread" ? !n.read_at : !!n.read_at));
  const groups = list.reduce<[string, typeof list][]>((acc, n) => { const k = dayKey(n.created_at); const last = acc.at(-1); if (last && last[0] === k) last[1].push(n); else acc.push([k, [n]]); return acc; }, []);
  return (
    <>
      {/* phone: Figma Notifications 6579:13919 */}
      <div className="-mx-4 md:hidden">
        <div className="bg-white px-4 pb-3">
          <MHeader title="Notifications" back="/dashboard" />
          <MTabs active={tab} items={[{ key: "all", label: "All", href: "/notifications" }, { key: "unread", label: "Unread", href: "/notifications?f=unread" }, { key: "read", label: "Read", href: "/notifications?f=read" }]} />
        </div>
        {groups.length === 0 ? <MEmpty title="No notifications yet" body="Split results, failed transfers and security alerts show up here." /> : groups.map(([k, items]) => (
          <section key={k} className="px-4 pt-3">
            <h2 className="text-[14px] text-[#171918]">{k}</h2>
            <ul className="mt-2 flex flex-col gap-2">
              {items.map((n) => (
                <li key={n.id} className="flex gap-3 rounded-[10px] bg-white p-3">
                  <span aria-hidden className={cx("mt-1 h-4 w-4 shrink-0 rounded-full ring-4", dot(n.type), n.read_at ? "ring-transparent" : "ring-brand-50")} />
                  <div className="min-w-0"><p className="text-[14px] font-medium text-[#171918]">{n.title}</p><p className="text-[12px] text-[#6b6b6b]">{n.body}</p></div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="pt-6 max-md:hidden">
        <PageHeader title="Notifications" crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Notifications" }]} />
        <ul className="divide-y divide-ink-100 rounded-3xl border border-ink-100 bg-white">
          {all.length === 0 && <li><Empty title="No notifications yet" body="Split results, failed transfers and security alerts show up here." /></li>}
          {all.map((n) => (
            <li key={n.id} className="flex gap-4 px-6 py-4">
              <span aria-hidden className={`mt-2 h-2 w-2 shrink-0 rounded-full ${n.read_at ? "bg-ink-200" : "bg-brand-500"}`} />
              <div className="flex-1"><p className="font-medium">{n.title}</p><p className="text-sm text-ink-700">{n.body}</p></div>
              <time className="shrink-0 text-xs text-ink-500" dateTime={n.created_at}>{new Date(n.created_at).toLocaleString()}</time>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
