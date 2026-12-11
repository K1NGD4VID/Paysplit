import { AppHeader } from "@/components/app/AppHeader";
import { requireUser } from "@/lib/server/auth";
import { getNotifications } from "@/lib/server/queries";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const me = await requireUser();
  const notifications = await getNotifications(me.id, 10);
  return (
    <>
      <AppHeader name={me.first_name || me.email.split("@")[0]} notifications={notifications} isAdmin={me.role === "admin"} />
      <main id="main" className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-9">{children}</main>
    </>
  );
}
