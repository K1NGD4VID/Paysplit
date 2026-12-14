import { NextResponse } from "next/server";
import { audit } from "@/lib/server/audit";
import { db, supabaseServer } from "@/lib/server/supabase";

/** Split Google's profile into first/last name for a brand-new account. */
function namesFrom(meta: Record<string, unknown>) {
  const s = (k: string) => (typeof meta[k] === "string" ? (meta[k] as string).trim() : "");
  let first = s("given_name"), last = s("family_name");
  if (!first) { const parts = (s("full_name") || s("name")).split(/\s+/).filter(Boolean); first = parts[0] ?? ""; last = last || parts.slice(1).join(" "); }
  return { first: first.slice(0, 60), last: last.slice(0, 60) };
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/dashboard";
  let safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  if (code) {
    const sb = await supabaseServer();
    const { data, error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) {
      const user = data.user;
      // First sign-in through Google: the profile row has no name yet, so fill it and show the welcome screen.
      if (url.searchParams.get("oauth") && user) {
        const { data: prof } = await db().from("profiles").select("first_name").eq("id", user.id).maybeSingle();
        if (prof && !prof.first_name) {
          const { first, last } = namesFrom(user.user_metadata ?? {});
          await db().from("profiles").update({ first_name: first, last_name: last }).eq("id", user.id);
          await audit(user.id, "auth.signup", "user", user.id);
          safeNext = "/welcome";
        }
      }
      return NextResponse.redirect(new URL(safeNext, url.origin));
    }
  }
  return NextResponse.redirect(new URL("/login?error=link", url.origin));
}
