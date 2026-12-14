import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata = { title: "Privacy policy" };

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" updated="14 December 2026"
      intro="PaySplit splits a salary into wallets and bank transfers using rules you set. This page explains what we collect to do that, who we share it with, and what you can ask us to do with it. PaySplit is currently a sandbox build: no real money moves."
      sections={[
        { h: "What we collect", p: [
          "Account details: your first and last name, email address, and either a password (stored only as a hash by our auth provider) or, if you choose Continue with Google, the name and email address on your Google account. We do not receive your Google password or access anything else in your Google account.",
          "Identity check: your NIN or BVN number, or a photo of your passport or driver’s licence, and a selfie, so we can confirm you are a real person before money can move.",
          "Money details: your salary account, wallets, split rules, saved beneficiaries (bank, account number and account name) and a record of every pay-in and transfer.",
          "Security data: sign-in times, approximate location from your IP address, and your browser and device type, which we use for sign-in alerts and to keep your account safe.",
        ] },
        { h: "How we use it", p: [
          "To run your account and your splits, to verify your identity, to send you receipts and account emails, to prevent fraud and abuse, and to meet legal obligations. We do not sell your data and we do not use it for advertising.",
        ] },
        { h: "Who we share it with", p: [
          "Only the services that make PaySplit work: Supabase (database and sign-in), Vercel (hosting), Google (only if you use Continue with Google), Dojah (identity checks), Monnify and PayPal (accounts and transfers), and Resend (email delivery). Each receives only what it needs for its part.",
        ] },
        { h: "How long we keep it", p: [
          "We keep your data while your account is open. Transaction records may be kept longer where the law requires it.",
        ] },
        { h: "Your choices", p: [
          "You can update your profile and notification settings in the app, download your data from Settings, and ask us to delete your account. If you signed in with Google you can also remove PaySplit’s access from your Google account settings at any time.",
        ] },
      ]} />
  );
}
