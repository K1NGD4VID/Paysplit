import { NotificationPrefs } from "@/components/app/SettingsForms";
import { MHeader } from "@/components/mobile/Mobile";
import { requireUser } from "@/lib/server/auth";

export const metadata = { title: "Notification Preference" };

export default async function NotificationSettings() {
  const me = await requireUser();
  return (
    <div className="mx-auto max-w-2xl max-md:-mx-4 max-md:px-4 md:pt-6">
      <MHeader title="Notification" back="/settings" />
      <NotificationPrefs prefs={me.notif_prefs} />
    </div>
  );
}
