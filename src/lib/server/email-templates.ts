// Transactional email layouts from Figma (file DvxHliCjEOVmx2OUY8MNCG):
//   12025:10256 verification code, 12028:6208 disbursement receipt, 12028:6270 "You're verified".
// Every other PaySplit email uses the same shell (brand header, white card, eyebrow, title, footer).
// Email clients ignore most CSS, so this is table markup with inline styles only.

const C = { bg: "#ebf6fe", border: "#d6edfd", eyebrow: "#1f6493", ink: "#0f324a", body: "#475467", green: "#eef5f0", btn: "#1f6493" };
const SANS = "Inter,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const DISPLAY = "'DM Sans',Inter,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export interface Email { subject: string; html: string; text: string }

/** Vertical gap between card blocks: Figma uses 24px. */
const gap = (px = 24) => `<tr><td style="height:${px}px;line-height:${px}px;font-size:0">&nbsp;</td></tr>`;
const row = (inner: string) => `<tr><td>${inner}</td></tr>`;

export const divider = () => row(`<div style="height:1px;line-height:1px;font-size:0;background:${C.border}">&nbsp;</div>`);
export const para = (text: string, size: 14 | 16 = 14) =>
  row(`<p style="margin:0;font-family:${SANS};font-size:${size}px;line-height:${size === 16 ? 24 : 20}px;color:${C.body}">${text}</p>`);

export function codePanel(label: string, code: string) {
  return row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};border:1px solid ${C.border};border-radius:12px">
<tr><td align="center" style="padding:20px 16px">
<p style="margin:0 0 8px;font-family:${SANS};font-size:13px;line-height:20px;font-weight:500;color:${C.eyebrow}">${esc(label)}</p>
<p style="margin:0;font-family:${DISPLAY};font-size:40px;line-height:48px;font-weight:500;letter-spacing:8px;color:${C.ink}">${esc(code)}</p>
</td></tr></table>`);
}

export function amountPanel(label: string, amount: string, currency: string, status: string) {
  return row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};border:1px solid ${C.border};border-radius:12px">
<tr><td style="padding:20px 24px" valign="middle">
<p style="margin:0 0 4px;font-family:${SANS};font-size:13px;line-height:20px;font-weight:500;color:${C.eyebrow}">${esc(label)}</p>
<p style="margin:0;font-family:${DISPLAY};font-size:40px;line-height:48px;font-weight:500;letter-spacing:-1px;color:${C.ink}">${esc(amount)}<span style="font-family:${SANS};font-size:13px;line-height:20px;font-weight:600;letter-spacing:.8px;color:${C.eyebrow};padding-left:8px">${esc(currency)}</span></p>
</td><td align="right" valign="middle" style="padding:20px 24px 20px 0">
<span style="display:inline-block;background:${C.green};border-radius:4px;padding:4px 6px;font-family:${SANS};font-size:12px;line-height:17px;font-weight:500;color:${C.ink};white-space:nowrap">${esc(status)}</span>
</td></tr></table>`);
}

/** "Transaction details" style list: label left, value right, 1px dividers between rows. */
export function details(title: string | null, rows: [string, string][]) {
  const lines = rows.map(([k, v], i) => `${i ? `<tr><td colspan="2" style="padding:12px 0 0"><div style="height:1px;line-height:1px;font-size:0;background:${C.border}">&nbsp;</div></td></tr>` : ""}
<tr><td style="padding:${i ? 12 : 0}px 16px 0 0;font-family:${SANS};font-size:14px;line-height:20px;color:${C.body}">${esc(k)}</td>
<td align="right" style="padding:${i ? 12 : 0}px 0 0;font-family:${SANS};font-size:14px;line-height:20px;font-weight:500;color:${C.ink}">${esc(v)}</td></tr>`).join("");
  return row(`${title ? `<p style="margin:0 0 12px;font-family:${SANS};font-size:16px;line-height:24px;font-weight:600;color:${C.ink}">${esc(title)}</p>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${lines}</table>`);
}

export function button(label: string, href: string) {
  return row(`<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:${C.btn};border-radius:12px">
<a href="${esc(href)}" style="display:inline-block;padding:12px 20px;font-family:${SANS};font-size:14px;line-height:24px;font-weight:600;color:#ffffff;text-decoration:none">${esc(label)}</a>
</td></tr></table>`);
}

const tickBadge = (appUrl: string) => row(`<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:${C.bg};border:1px solid ${C.border};border-radius:1000px;padding:12px">
<img src="${appUrl}/email/tick.png" width="24" height="24" alt="" style="display:block;border:0"></td></tr></table>`);

export interface ShellOpts { appUrl: string; eyebrow: string; title: string; intro?: string; blocks?: string[]; preheader?: string; badge?: boolean }

export function shell(o: ShellOpts) {
  const blocks = [o.badge ? tickBadge(o.appUrl) : "",
    row(`<p style="margin:0 0 12px;font-family:${SANS};font-size:11px;line-height:16px;font-weight:600;letter-spacing:1.55px;text-transform:uppercase;color:${C.eyebrow}">${esc(o.eyebrow)}</p>
<h1 style="margin:0;font-family:${SANS};font-size:32px;line-height:40px;font-weight:600;letter-spacing:-.9px;color:${C.ink}">${esc(o.title)}</h1>
${o.intro ? `<p style="margin:12px 0 0;font-family:${SANS};font-size:16px;line-height:24px;color:${C.body}">${o.intro}</p>` : ""}`),
    ...(o.blocks ?? [])].filter(Boolean);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only">
<title>${esc(o.title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=DM+Sans:opsz,wght@9..40,500&display=swap" rel="stylesheet">
<style>@media (max-width:600px){.ps-pad{padding:24px 16px!important}.ps-card{padding:28px 20px!important}.ps-brand{padding:0 4px!important}}</style></head>
<body style="margin:0;padding:0;background:${C.bg}">
${o.preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.preheader)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg}"><tr><td align="center" class="ps-pad" style="padding:40px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td class="ps-brand" style="padding:0 40px 24px">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td valign="middle" style="padding-right:8px"><img src="${o.appUrl}/email/mark.png" width="16" height="16" alt="" style="display:block;border:0"></td>
<td valign="middle" style="font-family:${SANS};font-size:20px;line-height:28px;font-weight:600;letter-spacing:-.4px;color:${C.ink}">PaySplit</td>
</tr></table></td></tr>
<tr><td class="ps-card" style="background:#ffffff;border:1px solid ${C.border};border-radius:20px;padding:40px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${blocks.join(gap())}</table>
</td></tr>
<tr><td align="center" style="padding-top:24px;font-family:${SANS};font-size:13px;line-height:20px;color:${C.eyebrow}">This is an automated message from PaySplit.</td></tr>
</table></td></tr></table></body></html>`;
}

// ---------- the three Figma emails ----------

export function verificationCodeEmail(appUrl: string, code: string): Email {
  return {
    subject: `${code} is your PaySplit verification code`,
    text: `Your PaySplit verification code is ${code}. It expires in 10 minutes. Don't share it with anyone. If you didn't request this code, ignore this email.`,
    html: shell({
      appUrl, eyebrow: "Account verification", title: "Verify your email address", preheader: `Your code is ${code}. It expires in 10 minutes.`,
      intro: "Enter this one-time code on the verification screen to finish setting up your PaySplit account.",
      blocks: [codePanel("Verification code", code), para("For your security, don’t share this code with anyone."), divider(),
        para("If you didn’t request this code, you can safely ignore this email.")],
    }),
  };
}

export function emailVerifiedEmail(appUrl: string): Email {
  return {
    subject: "You’re verified",
    text: `Your email address is verified. Return to PaySplit to finish setting up your account: ${appUrl}/dashboard`,
    html: shell({
      appUrl, badge: true, eyebrow: "Account verification", title: "You’re verified",
      intro: "Your email address is verified. You can now return to PaySplit to finish setting up your account.",
      blocks: [button("Continue setup", `${appUrl}/dashboard`), divider(), para("If you didn’t create a PaySplit account, contact PaySplit support.")],
    }),
  };
}

export interface Receipt { destName: string; destType: "wallet" | "beneficiary"; amount: string; currency: string; when: string; reference: string }

export function disbursementReceiptEmail(appUrl: string, r: Receipt): Email {
  const intro = r.destType === "wallet" ? `Your disbursement to the ${esc(r.destName)} wallet is complete.` : `Your disbursement to ${esc(r.destName)} is complete.`;
  return {
    subject: `Receipt: ${r.currency} ${r.amount} to ${r.destName}`,
    text: `${intro.replace(/&[a-z#0-9]+;/g, "")} Amount: ${r.currency} ${r.amount}. Date: ${r.when}. Reference: ${r.reference}.`,
    html: shell({
      appUrl, eyebrow: "Transaction receipt", title: "Disbursement receipt", intro, preheader: `${r.currency} ${r.amount} to ${r.destName}`,
      blocks: [amountPanel("Total disbursed", r.amount, r.currency, "Success"),
        details("Transaction details", [["Destination", r.destName], ["Destination type", r.destType === "wallet" ? "Wallet" : "Beneficiary"], ["Date and time", r.when], ["Settlement reference", r.reference]]),
        divider(), para("Keep this receipt for your records.")],
    }),
  };
}

// ---------- everything else ----------

export interface GenericOpts { eyebrow: string; title: string; body: string; rows?: [string, string][]; cta?: { label: string; href: string }; note?: string }

export function genericEmail(appUrl: string, o: GenericOpts): Email {
  const blocks = [o.rows?.length ? details(null, o.rows) : "", o.cta ? button(o.cta.label, o.cta.href) : "", o.note ? divider() : "", o.note ? para(esc(o.note)) : ""].filter(Boolean);
  return {
    subject: o.title,
    text: [o.body, ...(o.rows ?? []).map(([k, v]) => `${k}: ${v}`), o.cta ? `${o.cta.label}: ${o.cta.href}` : "", o.note ?? ""].filter(Boolean).join("\n"),
    html: shell({ appUrl, eyebrow: o.eyebrow, title: o.title, intro: esc(o.body), preheader: o.body, blocks }),
  };
}

/** "150,000" / "1,250.50": whole amounts drop the decimals, as in the Figma receipt. */
export const plainAmount = (minor: number) => (minor / 100).toLocaleString("en-US", { minimumFractionDigits: minor % 100 ? 2 : 0, maximumFractionDigits: 2 });

/** "Oct 25, 2026 at 09:00 AM" in the user's time zone. */
export function receiptDate(d: Date, timeZone = "Africa/Lagos") {
  const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone });
  const time = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone });
  return `${date} at ${time}`;
}
