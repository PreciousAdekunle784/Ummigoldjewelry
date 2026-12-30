"use client";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/catalog";
import { materialLine } from "@/lib/specs";
import { Fineness } from "../ui/brand";
import { CloseButton, Sheet } from "../ui/sheet";
import { Photo } from "./bits";
import { useShop } from "./provider";
import { Purchase } from "./purchase";

export function QuickView() {
  const { quickView: slug, setQuickView } = useShop();
  const [product, setProduct] = useState<Product | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!slug) return;
    const stop = new AbortController();
    setFailed(false);
    setProduct((p) => (p?.slug === slug ? p : null));
    fetch(`/api/products/${slug}`, { signal: stop.signal }).then((r) => (r.ok ? r.json() : Promise.reject())).then(setProduct).catch(() => !stop.signal.aborted && setFailed(true));
    return () => stop.abort();
  }, [slug]);
  return (
    <Sheet open={!!slug} onClose={() => setQuickView(null)} side="center" label="Quick view">
      <CloseButton onClick={() => setQuickView(null)} className="absolute right-1 top-1 z-10" />
      <div className="grid md:grid-cols-2">
        <div className="relative aspect-square bg-linen md:aspect-[4/5]">
          {product && <Photo path={product.images[0]?.path} alt={product.images[0]?.alt || product.name} sizes="(min-width: 768px) 32rem, 100vw" />}
        </div>
        <div className="p-6 md:p-10 md:pt-14">
          {failed ? <p>This item could not be loaded. Close this window and try again.</p> : !product ? <p className="text-stone" role="status">Loading…</p> : (
            <>
              <h2 className="text-d3">{product.name}</h2>
              <p className="mb-5 mt-2 flex items-center gap-2.5 text-sm text-stone">{product.purities.map((x) => <Fineness key={x} value={product.marks[x]} className="text-xs" />)}{materialLine(product, product.department?.name)}</p>
              <p className="mb-5 text-stone">{product.tagline}</p>
              <Purchase key={product.id} product={product} compact />
            </>
          )}
        </div>
      </div>
    </Sheet>
  );
}
