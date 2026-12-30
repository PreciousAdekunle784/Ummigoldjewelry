import "server-only";
import Stripe from "stripe";
import { getContent } from "@/lib/content";
import { orderUrl } from "@/lib/email";
import { env } from "@/lib/env";
import { mediaUrl } from "@/lib/media";
import type { PaymentProvider } from "./types";

let client: Stripe | undefined;
export const stripeClient = () => (client ??= new Stripe(process.env.STRIPE_SECRET_KEY!));

/** Hosted Stripe Checkout: card details never touch this site. The order is only marked paid by the signed webhook. */
export const stripe: PaymentProvider = {
  id: "stripe",
  async option() {
    // without the webhook secret payments could be taken but never recorded, so both are required
    if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) return null;
    return { label: "Card", description: "You will enter your card details on Stripe’s secure payment page." };
  },
  async start(order) {
    const s = stripeClient();
    const currency = order.currency.toLowerCase();
    // a retry replaces the earlier payment page, so an order can never be paid twice
    if (order.payment_reference?.startsWith("cs_")) await s.checkout.sessions.expire(order.payment_reference).catch(() => {});
    const coupon = order.discount_total > 0
      ? await s.coupons.create({ amount_off: order.discount_total, currency, duration: "once", max_redemptions: 1, name: order.discount_code ?? "Discount" })
      : null;
    const { notices } = await getContent();
    const session = await s.checkout.sessions.create({
      mode: "payment",
      client_reference_id: order.id,
      metadata: { order_id: order.id, order_number: order.number },
      payment_intent_data: { metadata: { order_id: order.id, order_number: order.number } },
      customer_email: order.email,
      line_items: [
        ...order.items.map((i) => ({
          quantity: i.quantity,
          price_data: {
            currency, unit_amount: i.unit_price,
            product_data: {
              name: i.name, ...(i.variant_label && { description: i.variant_label }),
              ...(i.image_path && env.siteUrl.startsWith("https") && { images: [new URL(mediaUrl(i.image_path), env.siteUrl).href] }),
            },
          },
        })),
      ],
      ...(coupon && { discounts: [{ coupon: coupon.id }] }),
      shipping_options: [{ shipping_rate_data: { type: "fixed_amount", display_name: order.shipping_method, fixed_amount: { amount: order.shipping_total, currency } } }],
      ...(notices.final && { custom_text: { submit: { message: notices.final.slice(0, 1200) } } }), // the last thing read before paying
      success_url: orderUrl(order),
      cancel_url: orderUrl(order),
      expires_at: Math.floor(Date.now() / 1000) + 60 * 60,
    });
    return { redirectUrl: session.url!, reference: session.id };
  },
};
