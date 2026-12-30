import type { MetadataRoute } from "next";
import { getCollections, searchProducts } from "@/lib/catalog";
import { getPosts } from "@/lib/content";
import { env } from "@/lib/env";
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [collections, { products }, posts] = await Promise.all([getCollections(), searchProducts({ size: 1000, sort: "newest" }), getPosts()]);
  const url = (p: string) => ({ url: `${env.siteUrl}${p}` });
  return [...["", "/shop", "/collections", "/blog", "/about", "/contact", "/faq", "/track", "/policies/shipping", "/policies/returns", "/policies/privacy", "/policies/terms"].map(url), ...collections.map((c) => url(`/collections/${c.slug}`)), ...products.map((p) => url(`/products/${p.slug}`)), ...posts.map((p) => url(`/blog/${p.slug}`))];
}
