import type { Tables } from "@/lib/database.types";

export type OrderWithItems = Tables<"orders"> & { items: Tables<"order_items">[] };

/**
 * A way to pay. To add one (PayPal, Paystack, Klarna…): implement this in a new file, list it in
 * ./index.ts, and if it confirms payment asynchronously add a route under app/api/webhooks that
 * verifies the signature and calls confirmPayment().
 */
export interface PaymentProvider {
  id: string;
  /** null hides the option at checkout, for example when keys are missing. */
  option(): Promise<{ label: string; description: string } | null>;
  /** Called after the order exists and stock is reserved. Returns a payment page, or null when nothing more is needed online. */
  start(order: OrderWithItems): Promise<{ redirectUrl: string; reference: string } | null>;
}
