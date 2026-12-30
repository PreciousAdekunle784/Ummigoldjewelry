import "server-only";
import { cookies } from "next/headers";
import { isPreview } from "./env";
import { serviceClient } from "./supabase/server";

export type CartItem = {
  variant_id: string; product_id: string; slug: string; name: string; label: string;
  unit_price: number; quantity: number; stock: number; available: boolean; image: string | null;
};
export type Quote = {
  items: CartItem[]; subtotal: number; code: string | null; code_problem: string | null; code_min_subtotal: number | null;
  code_applied: boolean; free_shipping: boolean; discount: number; shipping: number | null; shipping_name: string | null; total: number;
};
export type Shop = { cart: Quote; wishlist: string[] };

const COOKIE = "ug_cart";
const UUID = /^[0-9a-f-]{36}$/i;
const emptyQuote: Quote = { items: [], subtotal: 0, code: null, code_problem: null, code_min_subtotal: null, code_applied: false, free_shipping: false, discount: 0, shipping: null, shipping_name: null, total: 0 };

export async function getCartId() {
  if (isPreview) return null;
  const id = (await cookies()).get(COOKIE)?.value;
  return id && UUID.test(id) ? id : null;
}
async function setCartId(id: string) {
  (await cookies()).set(COOKIE, id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 180 });
}
/** Finds the visitor's cart, creating it on first use. Call from actions only: it may set a cookie. */
export async function ensureCart() {
  const db = serviceClient();
  const id = await getCartId();
  if (id) {
    const { data } = await db.from("carts").update({ updated_at: new Date().toISOString() }).eq("id", id).select("id").maybeSingle();
    if (data) return id;
  }
  const { data, error } = await db.from("carts").insert({}).select("id").single();
  if (error) throw new Error(`Could not create cart: ${error.message}`);
  await setCartId(data.id);
  return data.id;
}
/** Attaches the visitor's cart to their account, merging with the one saved there. */
export async function claimCart(userId: string) {
  const { data } = await serviceClient().rpc("claim_cart", { p_guest: (await getCartId()) as string, p_user: userId });
  if (data) await setCartId(data);
}
export async function forgetCart() {
  (await cookies()).delete(COOKIE);
}

export async function getQuote(shippingId?: string, country?: string): Promise<Quote> {
  const id = await getCartId();
  if (!id) return emptyQuote;
  const { data, error } = await serviceClient().rpc("quote_cart", { p_cart: id, p_shipping: shippingId, p_country: country });
  if (error) throw new Error(`Could not price cart: ${error.message}`);
  return data as unknown as Quote;
}
export async function getWishlistIds() {
  const id = await getCartId();
  if (!id) return [];
  const { data } = await serviceClient().from("wishlist_items").select("product_id").eq("cart_id", id).order("added_at", { ascending: false });
  return (data ?? []).map((w) => w.product_id);
}
export async function getShop(): Promise<Shop> {
  const [cart, wishlist] = await Promise.all([getQuote(), getWishlistIds()]);
  return { cart, wishlist };
}
