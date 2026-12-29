"use client";
import Link from "next/link";
import type { Card } from "@/lib/catalog";
import { Icon } from "../ui/icons";
import { Fineness } from "../ui/brand";
import { Photo, Price, WishButton } from "./bits";
import { useShop } from "./provider";

export function ProductCard({ product: p, sizes = "(min-width: 1024px) 24vw, (min-width: 640px) 33vw, 50vw", priority }: { product: Card; sizes?: string; priority?: boolean }) {
  const { setQuickView } = useShop();
  const [front, second] = p.images ?? [];
  const stock = p.stock ?? 0;
  const flag = stock === 0 ? "Sold out" : p.is_new ? "New" : null;
  return (
    <article className="group relative">
      <div className="relative aspect-[4/5] overflow-hidden bg-linen">
        <Photo path={front?.path} alt={front?.alt || p.name} sizes={sizes} priority={priority} className="transition-transform duration-[1.4s] ease-silk group-hover:scale-[1.035]" />
        {second && (
          <div className="absolute inset-0 hidden opacity-0 transition-opacity duration-700 ease-silk group-hover:opacity-100 md:block">
            <Photo path={second.path} alt="" sizes={sizes} />
          </div>
        )}
        {flag && <span className="absolute left-3 top-3 bg-ivory px-2 py-1 text-xs leading-none">{flag}</span>}
        <button type="button" onClick={() => setQuickView(p.slug)} aria-label={`Quick view: ${p.name}`}
          className="absolute bottom-2 right-2 z-10 grid size-10 place-items-center bg-ivory text-sm transition-[opacity,translate,background-color,color] duration-500 ease-silk hover:bg-charcoal hover:text-ivory md:inset-x-3 md:bottom-3 md:h-11 md:w-auto md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100">
          <Icon name="plus" className="size-4 md:hidden" /><span className="max-md:hidden">Quick view</span>
        </button>
      </div>
      <WishButton id={p.id} name={p.name} className="absolute right-0 top-0 z-10 size-11 justify-center" />
      <div className="mt-4">
        <h3 className="text-[1.25rem] leading-tight md:text-d4">
          <Link href={`/products/${p.slug}`} className="after:absolute after:inset-0">{p.name}</Link>
        </h3>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-stone">
          <Fineness value={p.fineness ?? ""} className="text-xs" />{p.metal}
        </p>
        <p className="mt-2 flex items-baseline justify-between gap-3 text-[0.9375rem]">
          <Price min={p.min_price!} max={p.max_price!} was={p.compare_at_price} />
          {stock > 0 && stock <= 3 && <span className="text-sm text-alert">Only {stock} left</span>}
        </p>
      </div>
    </article>
  );
}
