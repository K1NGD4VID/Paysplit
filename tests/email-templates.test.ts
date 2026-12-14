import { mkdirSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { disbursementReceiptEmail, emailVerifiedEmail, genericEmail, plainAmount, receiptDate, verificationCodeEmail } from "@/lib/server/email-templates";

const APP = "https://paysplit.example";

describe("email templates", () => {
  it("verification code email shows the code and a plain-text fallback", () => {
    const m = verificationCodeEmail(APP, "184269");
    expect(m.subject).toContain("184269");
    expect(m.html).toContain("Verify your email address");
    expect(m.html).toContain(">184269<");
    expect(m.text).toContain("184269");
  });

  it("receipt formats amount, destination and escapes names", () => {
    const m = disbursementReceiptEmail(APP, { destName: "Ada <script>", destType: "beneficiary", amount: plainAmount(15_000_000), currency: "NGN", when: receiptDate(new Date("2026-10-25T08:00:00Z")), reference: "PAY-1" });
    expect(m.html).toContain("150,000");
    expect(m.html).toContain("Oct 25, 2026 at 09:00 AM");
    expect(m.html).not.toContain("<script>");
    expect(plainAmount(125_050)).toBe("1,250.50");
  });

  it("generic email escapes the body and links the CTA", () => {
    const m = genericEmail(APP, { eyebrow: "Transfer update", title: "Transfer failed", body: "a & b", cta: { label: "View", href: `${APP}/transactions` } });
    expect(m.html).toContain("a &amp; b");
    expect(m.html).toContain(`${APP}/transactions`);
    expect(emailVerifiedEmail(APP).html).toContain(`${APP}/email/tick.png`);
  });

  // EMAIL_PREVIEW_DIR=/tmp/x npx vitest run tests/email-templates.test.ts writes the HTML for a visual check
  it.runIf(!!process.env.EMAIL_PREVIEW_DIR)("writes previews", () => {
    const dir = process.env.EMAIL_PREVIEW_DIR!, app = process.env.EMAIL_PREVIEW_APP ?? APP;
    mkdirSync(dir, { recursive: true });
    const r = { destName: "Emergency Buffer", destType: "wallet" as const, amount: plainAmount(15_000_000), currency: "NGN", when: receiptDate(new Date("2026-10-25T08:00:00Z")), reference: "PAY-20261025-9901" };
    const all = {
      code: verificationCodeEmail(app, "184269"), receipt: disbursementReceiptEmail(app, r), verified: emailVerifiedEmail(app),
      generic: genericEmail(app, { eyebrow: "Salary split", title: "Split ran with some failures", body: "1 transfer(s) failed and will be retried automatically.", rows: [["Rent", "₦150,000.00 · Sent"], ["Mum", "₦50,000.00 · Failed"]], cta: { label: "View transactions", href: `${app}/transactions` } }),
    };
    for (const [k, m] of Object.entries(all)) writeFileSync(`${dir}/${k}.html`, m.html);
  });
});
