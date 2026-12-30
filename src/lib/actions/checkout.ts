"use server";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCartId, getQuote, type Quote } from "@/lib/cart";
import { getContent } from "@/lib/content";
import { isCountry } from "@/lib/countries";
import { emailOrderReceived } from "@/lib/email";
import { isPreview, PREVIEW_ORDERS } from "@/lib/env";
import { allowAttempt } from "@/lib/guard";
import { getPaymentOptions, loadOrder, startPayment } from "@/lib/payments";
import { getUser, serviceClient } from "@/lib/supabase/server";

export type CheckoutState = { errors?: Record<string, string>; message?: string; quote?: Quote } | null;

const text = (label: string, max = 120) => z.string().trim().min(1, `Enter ${label}.`).max(max, "That is too long.");
const schema = z.object({
  email: z.string().trim().max(200).pipe(z.email("Enter an email address like name@example.com.")),
  phone: z.string().trim().max(30).regex(/^\+?[\d\s().-]{7,}$/, "Enter a phone number the courier can call."),
  full_name: text("the recipient’s full name"),
  line1: text("the street address", 200),
  line2: z.string().trim().max(200).default(""),
  city: text("the town or city"),
  region: z.string().trim().max(120).default(""),
  postcode: z.string().trim().max(20).default(""),
  country: z.string().refine(isCountry, "Choose a country."),
  note: z.string().trim().max(500).default(""),
  shipping: z.uuid("Choose a delivery option."),
  payment: z.string().min(1, "Choose how to pay."),
  expected_total: z.coerce.number().int(),
});

export async function quoteShipping(shippingId: string | undefined, country: string) {
  return getQuote(z.uuid().safeParse(shippingId).success ? shippingId : undefined, isCountry(country) ? country : undefined);
}

export async function placeOrder(_: CheckoutState, form: FormData): Promise<CheckoutState> {
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { errors, message: "Some details need your attention." };
  }
  const d = parsed.data;
  if (isPreview) return { message: PREVIEW_ORDERS };
  if (!(await getPaymentOptions()).some((p) => p.id === d.payment)) return { errors: { payment: "That payment method is not available." } };
  if (!(await allowAttempt("order", 10, 3600))) return { message: "Too many orders from this connection. Please try again later or contact us." };
  const cart = await getCartId();
  if (!cart) return { message: "Your cart is empty." };

  const [user, { store, payment }] = await Promise.all([getUser(), getContent()]);
  const { data, error } = await serviceClient().rpc("place_order", {
    p_cart: cart, p_user: (user?.id ?? null) as string,
    p_customer: { email: d.email, phone: d.phone, full_name: d.full_name, note: d.note },
    p_address: { line1: d.line1, line2: d.line2, city: d.city, region: d.region, postcode: d.postcode, country: d.country },
    p_shipping: d.shipping, p_provider: d.payment, p_currency: store.currency, p_expected_total: d.expected_total,
  });
  if (error) {
    const quote = await getQuote(d.shipping, d.country);
    if (error.message.startsWith("OUT_OF_STOCK:")) return { quote, message: `${error.message.slice(13)} is no longer available in that quantity. Update your cart to continue.` };
    if (error.message === "TOTAL_CHANGED") return { quote, message: "A price or delivery cost has changed. Please check the new total and place your order again." };
    if (error.message === "DISCOUNT_INVALID") return { quote, message: "Your discount code no longer applies. Remove it in your cart to continue." };
    if (error.message === "SHIPPING_UNAVAILABLE") return { quote, errors: { shipping: "That delivery option does not serve this address." } };
    if (error.message === "CART_EMPTY") return { message: "Your cart is empty." };
    console.error("place_order failed", error);
    return { message: "Your order could not be placed and you have not been charged. Please try again." };
  }
  const placed = data as { id: string; number: string; access_token: string };
  updateTag("catalog");
  let next = `/order/${placed.number}?key=${placed.access_token}`;
  const order = await loadOrder(placed.id);
  if (order) {
    try {
      next = (await startPayment(order)) ?? next;
    } catch (e) {
      // the order is safe and reserved; the order page offers "Pay now" again
      console.error("Payment page could not be opened", e);
    }
    await emailOrderReceived(order, order.items, d.payment === "transfer" ? payment.transfer_instructions : undefined);
  }
  redirect(next);
}

export async function retryPayment(form: FormData) {
  const number = String(form.get("number")), key = String(form.get("key"));
  if (!z.uuid().safeParse(key).success) return;
  const { data: order } = await serviceClient().from("orders").select("*, items:order_items(*)").eq("number", number).eq("access_token", key).maybeSingle();
  if (!order || order.payment_status !== "unpaid" || order.status === "cancelled") return;
  const url = await startPayment(order);
  if (url) redirect(url);
}
