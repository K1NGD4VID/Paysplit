import type { PaymentProvider } from "./types";

// Global (non-Nigerian) rail, planned after the Nigerian flow: PayPal Payouts (sender_batch_id = our reference for
// idempotency) + checkout pay-in tagged to the user. Not wired yet: needs PayPal sandbox client id/secret.
const notYet = () => { throw new Error("PayPal rail is not enabled yet. Add PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET."); };
export const paypalProvider: PaymentProvider = {
  name: "paypal",
  currency: "USD",
  createCollectionAccount: async () => notYet(),
  transfer: async () => notYet(),
  getTransferStatus: async () => notYet(),
  parseWebhook: async () => notYet(),
  listBanks: async () => [{ code: "PAYPAL", name: "PayPal (email)" }],
  resolveAccount: async () => notYet(),
};
