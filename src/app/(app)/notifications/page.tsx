import { Empty, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/server/auth";
import { getNotifications } from "@/lib/server/queries";

export const metadata = { title: "Notifications" };
export default async function Notifications() {
  const me = await requireUser();
  const list = await getNotifications(me.id, 100);
  return (
    <div className="pt-6">
      <PageHeader title="Notifications" crumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Notifications" }]} />
      <ul className="divide-y divide-ink-100 rounded-3xl border border-ink-100 bg-white">
        {list.length === 0 && <li><Empty title="No notifications yet" body="Split results, failed transfers and security alerts show up here." /></li>}
        {list.map((n) => (
          <li key={n.id} className="flex gap-4 px-6 py-4">
            <span aria-hidden className={`mt-2 h-2 w-2 shrink-0 rounded-full ${n.read_at ? "bg-ink-200" : "bg-brand-500"}`} />
            <div className="flex-1"><p className="font-medium">{n.title}</p><p className="text-sm text-ink-700">{n.body}</p></div>
            <time className="shrink-0 text-xs text-ink-500" dateTime={n.created_at}>{new Date(n.created_at).toLocaleString()}</time>
          </li>
        ))}
      </ul>
    </div>
  );
}
