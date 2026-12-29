import type Stripe from "stripe";
import { abandonPayment, confirmPayment, loadOrder } from "@/lib/payments";
import { stripeClient } from "@/lib/payments/stripe";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !process.env.STRIPE_SECRET_KEY) return new Response("Stripe is not configured", { status: 503 });
  let event: Stripe.Event;
  try {
    event = await stripeClient().webhooks.constructEventAsync(await request.text(), request.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded" ||
      event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
    const session = event.data.object;
    const orderId = session.metadata?.order_id;
    if (!orderId) return new Response("Not a store order");
    if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
      await abandonPayment(orderId, session.id);
    } else if (session.payment_status === "paid") {
      const order = await loadOrder(orderId);
      if (!order || session.amount_total !== order.total || session.currency !== order.currency.toLowerCase()) {
        console.error("Stripe payment does not match order", { orderId, session: session.id });
        return new Response("Amount does not match order", { status: 422 });
      }
      await confirmPayment(orderId, session.id);
    }
  }
  return new Response("ok");
}
