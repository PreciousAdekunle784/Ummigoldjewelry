import "server-only";
import { revalidateTag } from "next/cache";
import { emailOrderPaid } from "@/lib/email";
import { serviceClient } from "@/lib/supabase/server";
import { stripe } from "./stripe";
import { transfer } from "./transfer";
import type { OrderWithItems, PaymentProvider } from "./types";

const providers: PaymentProvider[] = [stripe, transfer];
export const getProvider = (id: string) => providers.find((p) => p.id === id);

export async function getPaymentOptions() {
  const all = await Promise.all(providers.map(async (p) => ({ id: p.id, option: await p.option() })));
  return all.flatMap(({ id, option }) => (option ? [{ id, ...option }] : []));
}

export async function loadOrder(id: string): Promise<OrderWithItems | null> {
  const { data } = await serviceClient().from("orders").select("*, items:order_items(*)").eq("id", id).maybeSingle();
  return data;
}

/** Opens the provider's payment page for an unpaid order. Returns null when there is nothing to do online. */
export async function startPayment(order: OrderWithItems) {
  // Forget the earlier payment page first: closing it sends an "expired" notice, which must not cancel this retry.
  if (order.payment_reference) await serviceClient().from("orders").update({ payment_reference: null }).eq("id", order.id);
  const started = await getProvider(order.payment_provider)?.start(order);
  if (!started) return null;
  await serviceClient().from("orders").update({ payment_reference: started.reference }).eq("id", order.id);
  return started.redirectUrl;
}

/** Call only with proof from the provider (a verified webhook). Safe to call twice. */
export async function confirmPayment(orderId: string, reference: string) {
  const { data: changed, error } = await serviceClient().rpc("mark_order_paid", { p_order: orderId, p_reference: reference });
  if (error) throw new Error(error.message);
  if (changed) {
    const order = await loadOrder(orderId);
    if (order) await emailOrderPaid(order);
  }
}

/** Releases stock held by an order whose payment page expired. */
export async function abandonPayment(orderId: string, reference: string) {
  const db = serviceClient();
  const { data } = await db.from("orders").select("id").eq("id", orderId).eq("payment_reference", reference).eq("payment_status", "unpaid").maybeSingle();
  if (!data) return;
  await db.rpc("cancel_order", { p_order: orderId, p_reason: "Payment was not completed in time, so the order was released" });
  revalidateTag("catalog", { expire: 0 });
}
