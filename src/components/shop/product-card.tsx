"use client";
import Link from "next/link";
import type { Card } from "@/lib/catalog";
import { cx } from "@/lib/cx";
import { materialLine } from "@/lib/specs";
import { Icon } from "../ui/icons";
import { Fineness } from "../ui/brand";
import { Photo, Price, WishButton } from "./bits";
import { useShop } from "./provider";

/** Lets the second picture open from the edge the pointer came in by. */
const enter = (e: React.PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--x", `${((e.clientX - r.left) / r.width) * 100}%`); e.currentTarget.style.setProperty("--y", `${((e.clientY - r.top) / r.height) * 100}%`); };

export function ProductCard({ product: p, sizes = "(min-width: 1024px) 24vw, (min-width: 640px) 33vw, 50vw", priority }: { product: Card; sizes?: string; priority?: boolean }) {
  const { setQuickView, addBySlug, busy } = useShop();
  const [front, second] = p.images ?? [];
  const stock = p.stock ?? 0;
  const flag = stock === 0 ? "Sold out" : p.is_new ? "New" : null;
  return (
    <article className="group relative" data-cursor="View">
      <div className="relative aspect-[4/5] overflow-hidden bg-linen" onPointerEnter={enter} data-reveal="mask" data-shot>
        <div className="absolute inset-0 bg-linen">
        <Photo path={front?.path} alt={front?.alt || p.name} sizes={sizes} priority={priority} />
          {second && <div className="lens absolute inset-0 hidden [@media(hover:hover)]:block"><Photo path={second.path} alt="" sizes={sizes} /></div>}
        </div>
        {flag && <span className="absolute left-3 top-3 bg-ivory px-2 py-1 text-xs leading-none">{flag}</span>}
        <div className="absolute inset-x-0 bottom-0 z-10 grid grid-cols-2 bg-ivory/95 text-[0.8125rem] font-medium transition-[translate] duration-600 ease-out max-md:hidden [@media(hover:hover)]:translate-y-full [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:has-focus-visible:translate-y-0">
          <button type="button" onClick={() => setQuickView(p.slug)} aria-label={`Quick view: ${p.name}`} className={cx("min-h-12 transition-colors hover:bg-charcoal hover:text-ivory", !stock && "col-span-2")}>Quick view</button>
          {stock > 0 && <button type="button" disabled={busy} onClick={(e) => addBySlug(p.slug, e.currentTarget)} aria-label={`Add ${p.name} to cart`} className="min-h-12 border-l border-beige transition-colors hover:bg-charcoal hover:text-ivory">Add to cart</button>}
        </div>
        <button type="button" onClick={() => setQuickView(p.slug)} aria-label={`Quick view: ${p.name}`} className="absolute bottom-2 right-2 z-10 grid size-11 place-items-center bg-ivory md:hidden"><Icon name="plus" className="size-4" /></button>
      </div>
      <WishButton id={p.id} name={p.name} className="absolute right-0 top-0 z-10 size-11 justify-center" />
      <div className="mt-4">
        <h3 className="text-[1.3125rem] leading-tight md:text-[clamp(1.5rem,2vw,2rem)] md:leading-[1.05]">
          <Link href={`/products/${p.slug}`} className="after:absolute after:inset-0">{p.name}</Link>
        </h3>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-stone">
          <Fineness value={p.fineness ?? ""} className="text-xs" />{materialLine(p, p.category_name ?? p.department_name)}
        </p>
        <p className="mt-2 flex items-baseline justify-between gap-3 text-[0.9375rem]">
          <Price min={p.min_price!} max={p.max_price!} was={p.compare_at_price} />
          {stock > 0 && stock <= 3 && <span className="text-sm text-alert">Only {stock} left</span>}
        </p>
      </div>
    </article>
  );
}
