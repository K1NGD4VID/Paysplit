import { ProfileForm } from "@/components/app/SettingsForms";
import { MHeader } from "@/components/mobile/Mobile";
import { requireUser } from "@/lib/server/auth";

export const metadata = { title: "Profile Details" };

export default async function ProfileDetails() {
  const me = await requireUser();
  return (
    <div className="mx-auto max-w-2xl max-md:-mx-4 max-md:px-4 md:pt-6">
      <MHeader title="Profile Details" back="/settings" />
      <div className="mb-4 flex flex-col items-center gap-2">
        <span aria-hidden className="grid h-20 w-20 place-items-center rounded-full bg-brand-850 text-2xl text-white">{(me.first_name[0] ?? "U").toUpperCase()}</span>
        <p className="text-[16px] font-semibold">{me.first_name} {me.last_name}</p>
      </div>
      <ProfileForm p={me} />
    </div>
  );
}
