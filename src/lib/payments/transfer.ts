import "server-only";
import { getContent } from "@/lib/content";
import type { PaymentProvider } from "./types";

/** Paid outside the site. The owner marks the order paid in the dashboard when money arrives. */
export const transfer: PaymentProvider = {
  id: "transfer",
  async option() {
    const { payment } = await getContent();
    return payment.transfer_enabled ? { label: payment.transfer_label, description: payment.transfer_instructions } : null;
  },
  start: async () => null,
};
