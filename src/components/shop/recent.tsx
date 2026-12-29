"use client";
import { useEffect, useState } from "react";
import type { Card } from "@/lib/catalog";
import { ProductCard } from "./product-card";

const KEY = "ug_recent";
const read = (): string[] => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; } };

export function RecentlyViewed({ slug }: { slug: string }) {
  const [products, setProducts] = useState<Card[]>([]);
  useEffect(() => {
    const before = read().filter((s) => s !== slug);
    try { localStorage.setItem(KEY, JSON.stringify([slug, ...before].slice(0, 12))); } catch { /* private browsing */ }
    if (before.length) fetch(`/api/products?slugs=${before.slice(0, 4).map(encodeURIComponent).join(",")}`).then((r) => r.json()).then((r) => setProducts(r.products)).catch(() => {});
  }, [slug]);
  if (!products.length) return null;
  return (
    <section className="wrap pb-[clamp(4.5rem,9vw,9rem)]">
      <h2 className="mb-10 text-d3">Recently viewed</h2>
      <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-5 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
    </section>
  );
}
