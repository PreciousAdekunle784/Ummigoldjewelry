"use client";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/catalog";
import { cx } from "@/lib/cx";
import { Price } from "./bits";

/** On phones, keeps the way back to the buying options in reach once they have scrolled off. */
export function BuyBar({ product }: { product: Product }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = document.getElementById("buy");
    if (!el) return;
    // The watched area runs from the top of the screen to far below it, so "not in it" means "scrolled past",
    // including when someone jumps straight over the options.
    const o = new IntersectionObserver(([e]) => setShow(!e.isIntersecting), { rootMargin: "0px 0px 100000px 0px" });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  const prices = product.variants.map((v) => v.price ?? product.price);
  return (
    <div inert={!show} className={cx("fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-beige bg-ivory px-5 py-3 transition-transform duration-500 ease-silk md:hidden", !show && "translate-y-full")}>
      <div className="min-w-0"><p className="display truncate text-lg leading-tight">{product.name}</p><Price min={Math.min(...prices, product.price)} max={Math.max(...prices, product.price)} className="text-sm" /></div>
      <a href="#buy" className="btn btn-sm shrink-0">Choose options</a>
    </div>
  );
}
