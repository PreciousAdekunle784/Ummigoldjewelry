import "server-only";
import { unstable_cache } from "next/cache";
import { isPreview } from "./env";
import * as preview from "./preview";
import { publicClient } from "./supabase/server";
import type { Database, Tables } from "./database.types";
import { COLUMN, type SpecSource } from "./specs";

export type Card = Omit<Tables<"product_cards">, "images" | "id" | "slug" | "name"> & {
  id: string; slug: string; name: string; images: { path: string; alt: string }[] | null;
};
export type Collection = Tables<"collections">;
export type Variant = Tables<"product_variants">;
export type Review = Pick<Tables<"reviews">, "id" | "author_name" | "rating" | "body" | "created_at">;
export type Department = Pick<Collection, "slug" | "name" | "spec_keys">;
export type Product = Omit<Tables<"products">, "specs"> & {
  specs: { label: string; value: string }[]; variants: Variant[]; department: Department | null; size_guide: boolean;
  /** Every gold purity it can be bought in, and what each one is stamped with. */
  purities: string[]; marks: Record<string, string>;
  images: { path: string; alt: string }[]; collections: Pick<Collection, "slug" | "name" | "kind" | "size_guide">[]; reviews: Review[];
};

export const PAGE_SIZE = 12;
export const SORTS = { featured: "Our picks", newest: "Newest", popular: "Most popular", "price-asc": "Price, low to high", "price-desc": "Price, high to low" } as const;
export type Sort = keyof typeof SORTS;

export type ShopQuery = {
  q?: string; collections?: string[]; rule?: string | null; specs?: Record<string, string[]>; min?: number; max?: number; inStock?: boolean; sort?: Sort; page?: number; size?: number;
};

const CARD = "id, slug, name, tagline, price, compare_at_price, metal, fineness, purities, diamond_carat, weight_grams, attributes, department_slug, department_name, category_name, is_featured, is_bestseller, units_sold, created_at, status, is_new, stock, variant_count, only_variant_id, min_price, max_price, images, collection_slugs, search_text";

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
    for (const [key, values] of Object.entries(f.specs ?? {})) {
      if (!values.length || !/^[a-z][a-z0-9_]*$/.test(key)) continue;
      // the key was matched against spec_fields by the caller; "->>" reads it out of the attributes
      q = COLUMN[key] === "purities" ? q.overlaps("purities", values) : q.in((COLUMN[key] ?? `attributes->>${key}`) as "metal", values);
    }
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
  ["search-products-v2"],
  { tags: ["catalog"], revalidate: 300 },
);

/** Departments first, each followed by its categories, then the edits. Categories borrow their department's picture if they have none. */
export const arrange = (all: Collection[]) => {
  const by = (list: Collection[]) => list.sort((a, b) => a.position - b.position || a.name.localeCompare(b.name));
  const tops = by(all.filter((c) => c.kind === "category" && !c.parent_id));
  return [
    ...tops.flatMap((d) => [d, ...by(all.filter((c) => c.parent_id === d.id)).map((c) => ({ ...c, image_path: c.image_path || d.image_path }))]),
    ...by(all.filter((c) => c.kind === "edit")),
  ];
};
export const getCollections = async () => (isPreview ? arrange([...preview.collections]) : cachedCollections());
const cachedCollections = unstable_cache(
  async () => {
    const { data, error } = await publicClient().from("collections").select("*").eq("is_published", true);
    if (error) throw new Error(`Could not load collections: ${error.message}`);
    return arrange(data);
  },
  ["collections-v2"],
  { tags: ["catalog"], revalidate: 600 },
);

export const getSpecFields = async () => (isPreview ? preview.specFields : cachedFields());
const cachedFields = unstable_cache(
  async () => {
    const { data, error } = await publicClient().from("spec_fields").select("*").order("position");
    if (error) throw new Error(`Could not load specifications: ${error.message}`);
    return data;
  },
  ["spec-fields"],
  { tags: ["catalog"], revalidate: 600 },
);
export const getPurities = async () => (isPreview ? preview.purities : cachedPurities());
const cachedPurities = unstable_cache(
  async () => {
    const { data, error } = await publicClient().from("gold_purities").select("*").order("position");
    if (error) throw new Error(`Could not load gold purities: ${error.message}`);
    return data;
  },
  ["purities"],
  { tags: ["catalog"], revalidate: 600 },
);

export type Facet = SpecSource & { department_slug: string | null; collection_slugs: string[] | null };
/** The specifications of everything on sale: decides which filters are worth showing and which categories are still empty. */
export const getFacets = async (): Promise<Facet[]> => (isPreview ? preview.cards : cachedFacets());
const cachedFacets = unstable_cache(
  async () => {
    const out: Facet[] = [], size = 1000;
    for (let from = 0; ; from += size) {
      const { data, error } = await publicClient().from("product_cards").select("department_slug, collection_slugs, purities, metal, diamond_carat, weight_grams, attributes").eq("status", "active").order("id").range(from, from + size - 1);
      if (error) throw new Error(`Could not load filters: ${error.message}`);
      out.push(...data);
      if (data.length < size) return out;
    }
  },
  ["facets"],
  { tags: ["catalog"], revalidate: 600 },
);
/** Categories that have something in them today. The rest are shown as arriving soon. */
export const getLive = async () => [...new Set((await getFacets()).flatMap((f) => f.collection_slugs ?? []))];

/** Works out what the shop needs from a stored product. Options without their own purity take the product's. */
export function shape(p: Omit<Product, "purities" | "marks" | "size_guide">, purities: Tables<"gold_purities">[]): Product {
  const variants = p.variants.map((v) => ({ ...v, purity: v.purity ?? p.purity }));
  const own = new Set(variants.length ? variants.map((v) => v.purity) : [p.purity]);
  const sold = purities.filter((x) => own.has(x.code));
  return { ...p, variants, purities: sold.map((x) => x.code), marks: Object.fromEntries(sold.map((x) => [x.code, x.fineness])), size_guide: p.collections.some((c) => c.size_guide) };
}

export const getProduct = async (slug: string) => {
  if (!isPreview) return cachedProduct(slug);
  const p = preview.product(slug);
  return p && shape(p, preview.purities);
};
const cachedProduct = unstable_cache(
  async (slug: string): Promise<Product | null> => {
    const { data, error } = await publicClient()
      .from("products")
      .select("*, variants:product_variants(*), images:product_images(path, alt, position), links:product_collections(collections(slug, name, kind, size_guide)), department:collections!products_department_id_fkey(slug, name, spec_keys), reviews(id, author_name, rating, body, created_at)")
      .eq("slug", slug).eq("status", "active").maybeSingle();
    if (error) throw new Error(`Could not load product: ${error.message}`);
    if (!data) return null;
    const { links, ...p } = data;
    return shape({
      ...p,
      specs: p.specs as Product["specs"],
      variants: p.variants.sort((a, b) => a.position - b.position),
      images: p.images.sort((a, b) => a.position - b.position),
      collections: links.map((l) => l.collections).filter((c) => c != null),
      reviews: p.reviews.sort((a, b) => b.created_at.localeCompare(a.created_at)),
    }, await getPurities());
  },
  ["product-v2"],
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
