import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata = { title: "Terms of service" };

export default function Terms() {
  return (
    <LegalPage title="Terms of service" updated="14 December 2026"
      intro="These terms cover your use of PaySplit. By creating an account you agree to them."
      sections={[
        { h: "Sandbox build", p: [
          "PaySplit currently runs against payment and identity sandboxes. Balances, accounts and transfers are test data and no real money moves. Do not rely on PaySplit for real payments.",
        ] },
        { h: "Your account", p: [
          "Give accurate details, keep your password safe, and tell us if you think someone else has used your account. You must pass the identity check before your split rules can move money.",
        ] },
        { h: "Your rules", p: [
          "You decide how each pay-in is split. PaySplit runs your rules in the order you set and never allocates more than the amount received. Check beneficiary details before you save them: transfers go to the account you enter.",
        ] },
        { h: "Fair use", p: [
          "Don’t use PaySplit for anything unlawful, to move money that isn’t yours, or to interfere with the service. We may suspend accounts that do.",
        ] },
        { h: "Changes", p: [
          "We may update these terms as PaySplit develops. We’ll change the date at the top when we do.",
        ] },
      ]} />
  );
}
