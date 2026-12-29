import { expect, test } from "@playwright/test";
import Stripe from "stripe";
import { env, service } from "./setup";

// Runs when Stripe keys are set (dummy values will do: nothing here contacts Stripe).
const secret = process.env.STRIPE_WEBHOOK_SECRET || env.STRIPE_WEBHOOK_SECRET;
test.skip(!secret, "Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET to run this");

test("only a genuine, matching Stripe event marks an order paid", async ({ request }) => {
  const db = service(), stripe = new Stripe("sk_test_unused");
  const make = async (ref: string) => {
    const { data, error } = await db.from("products").select("id, price, product_variants(id, stock, price)").eq("slug", "twine-ring").single();
    expect(error).toBeNull();
    const v = data!.product_variants.find((x) => x.stock > 0)!;
    const { data: cart } = await db.from("carts").insert({}).select("id").single();
    await db.from("cart_items").insert({ cart_id: cart!.id, variant_id: v.id, quantity: 1 });
    const { data: ship } = await db.from("shipping_methods").select("id").limit(1).single();
    const { data: quote } = await db.rpc("quote_cart", { p_cart: cart!.id, p_shipping: ship!.id });
    const placed = await db.rpc("place_order", { p_cart: cart!.id, p_user: null, p_customer: { email: "card@example.com", phone: "0", full_name: "Card" }, p_address: { country: "GB" }, p_shipping: ship!.id, p_provider: "stripe", p_currency: "USD", p_expected_total: (quote as { total: number }).total } as never);
    expect(placed.error).toBeNull();
    const { data: o } = await db.from("orders").update({ payment_reference: ref }).eq("email", "card@example.com").is("payment_reference", null).select("*").single();
    return { order: o!, variant: v };
  };
  const send = (type: string, object: object, key = secret!) => {
    const body = JSON.stringify({ id: "evt_1", object: "event", type, data: { object } });
    return request.post("/api/webhooks/stripe", { data: Buffer.from(body), headers: { "content-type": "application/json", "stripe-signature": stripe.webhooks.generateTestHeaderString({ payload: body, secret: key }) } });
  };
  const status = async (id: string) => (await db.from("orders").select("status, payment_status").eq("id", id).single()).data!;

  const a = await make("cs_a");
  const good = { id: "cs_a", metadata: { order_id: a.order.id }, payment_status: "paid", amount_total: a.order.total, currency: "usd" };
  expect((await send("checkout.session.completed", good, "whsec_forged")).status()).toBe(400);
  expect((await send("checkout.session.completed", { ...good, amount_total: 1 })).status()).toBe(422);
  expect((await send("checkout.session.completed", { ...good, payment_status: "unpaid" })).status()).toBe(200);
  expect((await status(a.order.id)).payment_status).toBe("unpaid");
  expect((await send("checkout.session.completed", good)).status()).toBe(200);
  expect((await send("checkout.session.completed", good)).status()).toBe(200);
  expect((await status(a.order.id)).payment_status).toBe("paid");
  await send("checkout.session.expired", good);
  expect((await status(a.order.id)).status).not.toBe("cancelled");

  const b = await make("cs_new");
  await send("checkout.session.expired", { id: "cs_old", metadata: { order_id: b.order.id } }); // a replaced payment page
  expect((await status(b.order.id)).status).not.toBe("cancelled");
  await send("checkout.session.expired", { id: "cs_new", metadata: { order_id: b.order.id } });
  expect((await status(b.order.id)).status).toBe("cancelled");
  await db.from("orders").delete().in("id", [a.order.id, b.order.id]);
  await db.from("product_variants").update({ stock: a.variant.stock }).eq("id", a.variant.id);
});
