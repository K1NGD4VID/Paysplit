"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit } from "@/lib/server/audit";
import { requireAdmin } from "@/lib/server/auth";
import { notify } from "@/lib/server/notify";
import { tick } from "@/lib/server/scheduler";
import { db } from "@/lib/server/supabase";

export async function reviewKyc(userId: string, decision: "approved" | "rejected") {
  const admin = await requireAdmin();
  z.string().uuid().parse(userId);
  await db().from("profiles").update({ kyc_status: decision, tier: decision === "approved" ? 2 : 0 }).eq("id", userId);
  await audit(admin.id, `admin.kyc_${decision}`, "profile", userId);
  await notify(userId, decision === "approved" ? "kyc_approved" : "kyc_rejected", decision === "approved" ? "You're verified" : "Verification rejected",
    decision === "approved" ? "A reviewer approved your identity. Splits are now enabled." : "A reviewer could not verify your identity. Please try again with a valid ID.");
  revalidatePath("/admin", "layout");
}

export async function runSchedulerNow() {
  const admin = await requireAdmin();
  const r = await tick();
  await audit(admin.id, "admin.scheduler_run", "system", undefined, r);
  revalidatePath("/admin", "layout");
  return r;
}

export async function resolveIssue(id: string) {
  const admin = await requireAdmin();
  await db().from("reconciliation_issues").update({ resolved: true }).eq("id", id);
  await audit(admin.id, "admin.issue_resolved", "reconciliation_issue", id);
  revalidatePath("/admin/settings");
}
