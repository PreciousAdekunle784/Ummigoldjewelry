import type { Metadata } from "next";
import { CartView } from "@/components/shop/cart-view";
import { ProductCard } from "@/components/shop/product-card";
import { searchProducts } from "@/lib/catalog";
import { getContent, getShippingMethods } from "@/lib/content";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default async function CartPage() {
  const [methods, { products }, { notices }] = await Promise.all([getShippingMethods(), searchProducts({ rule: "bestseller", inStock: true, size: 8, sort: "popular" }), getContent()]);
  return <CartView methods={methods} notices={notices} suggestions={products.map((p) => ({ id: p.id, card: <ProductCard key={p.id} product={p} /> }))} />;
}
