import "server-only";
import type { Card, Collection, Product, ShopQuery } from "./catalog";
import type { Tables } from "./database.types";
import data from "./preview.json";
import { specValues } from "./specs";

/** The sample shop from supabase/seed.sql, used only until a database is connected (see isPreview in env.ts). */
export const cards = data.cards as unknown as Card[];
export const collections = data.collections as Collection[];
export const faqs = data.faqs as Tables<"faqs">[];
export const pages = data.pages as Tables<"pages">[];
export const shipping = data.shipping as unknown as Tables<"shipping_methods">[];
export const specFields = data.specFields as Tables<"spec_fields">[];
export const purities = data.purities as Tables<"gold_purities">[];
const products = data.products as unknown as Product[];
export const product = (slug: string) => products.find((p) => p.slug === slug) ?? null;

/** Same rules as the database search in catalog.ts. The snapshot is already in "Our picks" order. */
export function search(f: ShopQuery) {
  const words = (f.q ?? "").toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6).map((w) => (w.length > 3 ? w.replace(/s$/, "") : w));
  const price = (c: Card) => c.min_price ?? c.price ?? 0;
  const found = cards.filter((c) =>
    words.every((w) => (c.search_text ?? "").includes(w)) &&
    (!f.collections?.length || f.collections.some((s) => c.collection_slugs?.includes(s))) &&
    (f.rule !== "new" || c.is_new) && (f.rule !== "bestseller" || c.is_bestseller) && (f.rule !== "featured" || c.is_featured) &&
    Object.entries(f.specs ?? {}).every(([k, want]) => !want.length || specValues(c, k).some((v) => want.includes(v))) &&
    (f.min == null || price(c) >= f.min) && (f.max == null || price(c) <= f.max) && (!f.inStock || (c.stock ?? 0) > 0));
  if (f.sort === "newest") found.sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""));
  if (f.sort === "popular") found.sort((a, b) => Number(b.is_bestseller) - Number(a.is_bestseller));
  if (f.sort === "price-asc") found.sort((a, b) => price(a) - price(b));
  if (f.sort === "price-desc") found.sort((a, b) => price(b) - price(a));
  return { products: found.slice(0, (f.size ?? 12) * (f.page ?? 1)), total: found.length };
}
