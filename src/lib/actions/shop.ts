"use server";
import { z } from "zod";
import { ensureCart, getCartId, getQuote, getShop, type Shop } from "@/lib/cart";
import { isPreview, PREVIEW_ORDERS } from "@/lib/env";
import { allowAttempt } from "@/lib/guard";
import { serviceClient } from "@/lib/supabase/server";

type Result = Shop & { error?: string };
const id = z.uuid();
const reply = async (error?: string): Promise<Result> => ({ ...(await getShop()), ...(error && { error }) });

export async function addToCart(variantId: string, quantity = 1): Promise<Result> {
  if (isPreview) return reply(PREVIEW_ORDERS);
  const q = z.int().min(1).max(20).safeParse(quantity);
  if (!id.safeParse(variantId).success || !q.success) return reply("That piece could not be added.");
  const db = serviceClient();
  const { data: v } = await db.from("product_variants").select("stock, products!inner(status)").eq("id", variantId).maybeSingle();
  if (!v || v.products.status !== "active") return reply("That piece is no longer available.");
  const cart = await ensureCart();
  const { data: line } = await db.from("cart_items").select("quantity").eq("cart_id", cart).eq("variant_id", variantId).maybeSingle();
  const wanted = (line?.quantity ?? 0) + q.data;
  const allowed = Math.min(wanted, v.stock, 20);
  if (allowed < 1) return reply("That option is out of stock.");
  await db.from("cart_items").upsert({ cart_id: cart, variant_id: variantId, quantity: allowed });
  return reply(allowed < wanted ? `Only ${v.stock} in stock, and ${allowed === 1 ? "it is" : "they are"} already in your cart.` : undefined);
}

export async function setQuantity(variantId: string, quantity: number): Promise<Result> {
  const cart = await getCartId();
  if (!cart || !id.safeParse(variantId).success || !Number.isInteger(quantity)) return reply();
  const db = serviceClient();
  if (quantity < 1) {
    await db.from("cart_items").delete().eq("cart_id", cart).eq("variant_id", variantId);
    return reply();
  }
  const { data: v } = await db.from("product_variants").select("stock").eq("id", variantId).maybeSingle();
  const allowed = Math.min(quantity, v?.stock ?? 0, 20);
  if (allowed < 1) return reply("That option is out of stock.");
  await db.from("cart_items").update({ quantity: allowed }).eq("cart_id", cart).eq("variant_id", variantId);
  return reply(allowed < quantity ? `Only ${allowed} available.` : undefined);
}

export async function applyDiscount(code: string): Promise<Result> {
  const cart = await getCartId();
  if (!cart) return reply();
  if (!(await allowAttempt("discount", 15, 600))) return reply("Too many attempts. Please try again in a few minutes.");
  const clean = code.trim().toUpperCase().slice(0, 32);
  await serviceClient().from("carts").update({ discount_code: clean || null }).eq("id", cart);
  const quote = await getQuote();
  if (quote.code_problem && quote.code_problem !== "min_subtotal") {
    await serviceClient().from("carts").update({ discount_code: null }).eq("id", cart);
    return reply(quote.code_problem);
  }
  return reply();
}
export async function removeDiscount(): Promise<Result> {
  const cart = await getCartId();
  if (cart) await serviceClient().from("carts").update({ discount_code: null }).eq("id", cart);
  return reply();
}

export async function toggleWishlist(productId: string): Promise<Result> {
  if (isPreview) return reply("This is a preview of our new shop. Saving pieces opens soon.");
  if (!id.safeParse(productId).success) return reply();
  const cart = await ensureCart();
  const db = serviceClient();
  const { data: removed } = await db.from("wishlist_items").delete().eq("cart_id", cart).eq("product_id", productId).select("product_id");
  if (!removed?.length) {
    const { error } = await db.from("wishlist_items").insert({ cart_id: cart, product_id: productId });
    if (error) return reply("That piece could not be saved.");
  }
  return reply();
}
