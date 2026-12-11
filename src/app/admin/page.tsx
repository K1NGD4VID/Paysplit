import { ChevronRight, Eye } from "lucide-react";
import Link from "next/link";
import { Badge, Panel, statusLabel, statusTone, Td, Th } from "@/components/ui";
import { formatMoney } from "@/lib/core/money";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/supabase";

export const metadata = { title: "Admin overview" };
export default async function AdminOverview() {
  const me = await requireAdmin();
  const count = async (f?: (q: any) => any) => { let q = db().from("profiles").select("id", { count: "exact", head: true }); if (f) q = f(q); return (await q).count ?? 0; }; // eslint-disable-line @typescript-eslint/no-explicit-any
  const [total, verified, pending, { data: users }, { data: pays }, { data: paidRows }] = await Promise.all([
    count(), count((q) => q.eq("kyc_status", "approved")), count((q) => q.in("kyc_status", ["pending", "in_review"])),
    db().from("profiles").select("id, first_name, last_name, email, created_at, kyc_status").order("created_at", { ascending: false }).limit(7),
    db().from("pay_ins").select("id, user_id, amount_minor, provider_ref, status, received_at, profiles(first_name,last_name,email)").order("received_at", { ascending: false }).limit(7),
    db().from("pay_ins").select("amount_minor, user_id"),
  ]);
  const paid = (paidRows ?? []).reduce((s, r) => s + Number(r.amount_minor), 0);
  const payers = new Set((paidRows ?? []).map((r) => r.user_id)).size;
  const stats = [
    ["Total Users", String(total), "Enrolled users", "/admin/users"],
    ["Verified Users", String(verified), `${total ? Math.round((verified / total) * 100) : 0}% verification rate`, "/admin/users?kyc=approved"],
    ["Pending Verification", String(pending), "Awaiting identity review", "/admin/users?kyc=in_review"],
    ["Total Salary Received", formatMoney(paid), `paid into ${payers} accounts`, "/admin/settings"],
  ];
  return (
    <div className="pt-8">
      <h1 className="text-3xl sm:text-4xl">Hello, {me.first_name || "Admin"}!</h1>
      <p className="mt-2 text-ink-700">{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map(([t, v, s, h]) => <Link key={t} href={h} className="card-glow rounded-2xl p-5"><span className="flex justify-between">{t}<ChevronRight size={18} /></span><span className="mt-6 block text-3xl font-medium">{v}</span><span className="mt-2 block text-sm text-ink-700">{s}</span></Link>)}
      </div>
      <div className="mt-6 grid gap-4 rounded-3xl border border-ink-100 bg-white p-3 lg:grid-cols-2">
        <Panel title="Recent Users" action={<Link href="/admin/users" className="text-sm text-brand-500">View Full List</Link>}>
          <table className="w-full"><thead className="border-b border-ink-100"><tr><Th>User</Th><Th>Joined</Th><Th>Verification</Th><Th><span className="sr-only">View</span></Th></tr></thead>
            <tbody>{(users ?? []).map((u) => (
              <tr key={u.id} className="border-b border-ink-50 last:border-0"><Td>{u.first_name} {u.last_name}<span className="block text-xs text-ink-600">{u.email}</span></Td><Td>{new Date(u.created_at).toLocaleDateString("en-GB", { dateStyle: "medium" })}</Td><Td><Badge tone={statusTone(u.kyc_status)}>{statusLabel(u.kyc_status)}</Badge></Td><Td><Link href={`/admin/users/${u.id}`} aria-label={`View ${u.first_name}`}><Eye size={18} /></Link></Td></tr>
            ))}</tbody></table>
        </Panel>
        <Panel title="Recent Salary Payments" action={<Link href="/admin/settings" className="text-sm text-brand-500">View Ledger Health</Link>}>
          <table className="w-full"><thead className="border-b border-ink-100"><tr><Th>User</Th><Th>Pay ID</Th><Th>Status</Th><Th>Amount</Th></tr></thead>
            <tbody>{(pays ?? []).map((p) => { const pr = p.profiles as unknown as { first_name: string; last_name: string; email: string } | null; return (
              <tr key={p.id} className="border-b border-ink-50 last:border-0"><Td>{pr?.first_name} {pr?.last_name}<span className="block text-xs text-ink-600">{pr?.email}</span></Td><Td className="font-mono text-xs">{p.provider_ref.slice(0, 16)}</Td><Td><Badge tone={p.status === "split" ? "success" : "pending"}>{p.status === "split" ? "Completed" : statusLabel(p.status)}</Badge></Td><Td className="text-brand-500">{formatMoney(Number(p.amount_minor))}</Td></tr>
            ); })}</tbody></table>
        </Panel>
      </div>
    </div>
  );
}
