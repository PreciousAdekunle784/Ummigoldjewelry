import "server-only";
import { unstable_cache } from "next/cache";
import { isPreview } from "./env";
import * as preview from "./preview";
import { publicClient } from "./supabase/server";
import type { Database, Tables } from "./database.types";

export type Card = Omit<Tables<"product_cards">, "images" | "id" | "slug" | "name"> & {
  id: string; slug: string; name: string; images: { path: string; alt: string }[] | null;
};
export type Collection = Tables<"collections">;
export type Variant = Tables<"product_variants">;
export type Review = Pick<Tables<"reviews">, "id" | "author_name" | "rating" | "body" | "created_at">;
export type Product = Omit<Tables<"products">, "specs"> & {
  specs: { label: string; value: string }[]; variants: Variant[];
  images: { path: string; alt: string }[]; collections: Pick<Collection, "slug" | "name" | "kind">[]; reviews: Review[];
};

export const PAGE_SIZE = 12;
export const SORTS = { featured: "Our picks", newest: "Newest", popular: "Most popular", "price-asc": "Price, low to high", "price-desc": "Price, high to low" } as const;
export type Sort = keyof typeof SORTS;

export type ShopQuery = {
  q?: string; collections?: string[]; rule?: string | null; metals?: string[]; min?: number; max?: number; inStock?: boolean; sort?: Sort; page?: number; size?: number;
};

const CARD = "id, slug, name, tagline, price, compare_at_price, metal, fineness, weight_grams, is_featured, is_bestseller, units_sold, created_at, status, is_new, stock, variant_count, only_variant_id, min_price, max_price, images, collection_slugs, search_text";

export async function searchProducts(query: ShopQuery): Promise<{ products: Card[]; total: number }> {
  return isPreview ? preview.search(query) : cachedSearch(query);
}
const cachedSearch = unstable_cache(
  async (f: ShopQuery) => {
    let q = publicClient().from("product_cards").select(CARD, { count: "exact" }).eq("status", "active");
    for (const word of (f.q ?? "").toLowerCase().split(/\s+/).slice(0, 6)) {
      const safe = word.replace(/[%_\\*]/g, "");
      // "rings" should also find "ring"
      if (safe) q = q.ilike("search_text", `%${safe.length > 3 ? safe.replace(/s$/, "") : safe}%`);
    }
    if (f.collections?.length) q = q.overlaps("collection_slugs", f.collections);
    if (f.rule === "new") q = q.eq("is_new", true);
    if (f.rule === "bestseller") q = q.eq("is_bestseller", true);
    if (f.rule === "featured") q = q.eq("is_featured", true);
    if (f.metals?.length) q = q.in("metal", f.metals);
    if (f.min != null) q = q.gte("min_price", f.min);
    if (f.max != null) q = q.lte("min_price", f.max);
    if (f.inStock) q = q.gt("stock", 0);
    if (f.sort === "newest") q = q.order("created_at", { ascending: false });
    else if (f.sort === "popular") q = q.order("units_sold", { ascending: false }).order("is_bestseller", { ascending: false });
    else if (f.sort === "price-asc") q = q.order("min_price");
    else if (f.sort === "price-desc") q = q.order("min_price", { ascending: false });
    else q = q.order("is_featured", { ascending: false }).order("is_bestseller", { ascending: false }).order("created_at", { ascending: false });
    const size = f.size ?? PAGE_SIZE;
    // "Load more" keeps earlier pages, so page 2 returns the first two pages.
    const { data, count, error } = await q.order("id").range(0, size * (f.page ?? 1) - 1);
    if (error) throw new Error(`Could not load products: ${error.message}`);
    return { products: data as unknown as Card[], total: count ?? 0 };
  },
  ["search-products"],
  { tags: ["catalog"], revalidate: 300 },
);

export const getCollections = async () => (isPreview ? preview.collections : cachedCollections());
const cachedCollections = unstable_cache(
  async () => {
    const { data, error } = await publicClient().from("collections").select("*").eq("is_published", true).order("position");
    if (error) throw new Error(`Could not load collections: ${error.message}`);
    return data;
  },
  ["collections"],
  { tags: ["catalog"], revalidate: 600 },
);

export const getMetals = async () => (isPreview ? preview.metals : cachedMetals());
const cachedMetals = unstable_cache(
  async () => {
    const { data } = await publicClient().from("products").select("metal").eq("status", "active").neq("metal", "");
    return [...new Set((data ?? []).map((p) => p.metal))].sort();
  },
  ["metals"],
  { tags: ["catalog"], revalidate: 600 },
);

export const getProduct = async (slug: string) => (isPreview ? preview.product(slug) : cachedProduct(slug));
const cachedProduct = unstable_cache(
  async (slug: string): Promise<Product | null> => {
    const { data, error } = await publicClient()
      .from("products")
      .select("*, variants:product_variants(*), images:product_images(path, alt, position), links:product_collections(collections(slug, name, kind)), reviews(id, author_name, rating, body, created_at)")
      .eq("slug", slug).eq("status", "active").maybeSingle();
    if (error) throw new Error(`Could not load product: ${error.message}`);
    if (!data) return null;
    const { links, ...p } = data;
    return {
      ...p,
      specs: p.specs as Product["specs"],
      variants: p.variants.sort((a, b) => a.position - b.position),
      images: p.images.sort((a, b) => a.position - b.position),
      collections: links.map((l) => l.collections).filter((c) => c != null),
      reviews: p.reviews.sort((a, b) => b.created_at.localeCompare(a.created_at)),
    };
  },
  ["product"],
  { tags: ["catalog"], revalidate: 300 },
);

/** Same collections first, then bestsellers to fill the row. */
export async function getRelated(product: Product, count = 4) {
  const slugs = product.collections.map((c) => c.slug);
  const [near, popular] = await Promise.all([
    slugs.length ? searchProducts({ collections: slugs, size: 16, sort: "popular" }) : { products: [] },
    searchProducts({ size: 8, sort: "popular" }),
  ]);
  const overlap = (c: Card) => (c.collection_slugs ?? []).filter((s) => slugs.includes(s)).length;
  const ranked = [...near.products.sort((a, b) => overlap(b) - overlap(a)), ...popular.products];
  return ranked.filter((c, i) => c.id !== product.id && ranked.findIndex((x) => x.id === c.id) === i).slice(0, count);
}

export async function getCardsBySlug(slugs: string[]) {
  const cards = isPreview ? preview.cards
    : ((await publicClient().from("product_cards").select(CARD).eq("status", "active").in("slug", slugs.slice(0, 24))).data ?? []) as unknown as Card[];
  return slugs.map((s) => cards.find((c) => c.slug === s)).filter((c): c is Card => !!c);
}
export type Db = Database;
