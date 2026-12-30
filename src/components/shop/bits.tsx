"use client";
import Image from "next/image";
import { cx } from "@/lib/cx";
import { isSample, mediaUrl } from "@/lib/media";
import { formatMoney } from "@/lib/money";
import { Icon } from "../ui/icons";
import { useShop } from "./provider";

export function Price({ min, max, was, className }: { min: number; max?: number; was?: number | null; className?: string }) {
  const { currency } = useShop();
  const sale = was != null && was > min;
  return (
    <span className={cx("tabular-nums", className)}>
      {sale && <><span className="sr-only">Was </span><s className="mr-2 text-stone">{formatMoney(was, currency)}</s><span className="sr-only">Now </span></>}
      {max != null && max > min && "From "}{formatMoney(min, currency)}
    </span>
  );
}

/** Fills its (positioned) parent. Sample renderings are labelled until real photography replaces them. */
export function Photo({ path, alt, sizes, className, priority, label = true, labelTop }: { path?: string | null; alt: string; sizes: string; className?: string; priority?: boolean; label?: boolean; labelTop?: boolean }) {
  if (!path) return <span className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-stone">Photograph to follow</span>;
  return (
    <>
      <Image src={mediaUrl(path)} alt={alt} fill sizes={sizes} preload={priority} quality={82} className={cx("object-cover", className)} />
      {label && isSample(path) && <span className={cx("pointer-events-none absolute left-2.5 text-[0.6875rem] leading-none text-charcoal/60", labelTop ? "top-3" : "bottom-2")}>Sample image</span>}
    </>
  );
}

export function WishButton({ id, name, className, withLabel }: { id: string; name: string; className?: string; withLabel?: boolean }) {
  const { shop, wish } = useShop();
  const on = !!shop?.wishlist.includes(id);
  return (
    <button type="button" aria-pressed={on} aria-label={withLabel ? undefined : `Save ${name} to wishlist`} onClick={() => wish(id)}
      className={cx("inline-flex items-center gap-2.5 transition-colors hover:text-bronze", on && "text-bronze", className)}>
      <Icon name="heart" key={String(on)} className={cx("size-[1.35rem]", on && "animate-[bump_0.55s_var(--ease-out)]")} fill={on ? "currentColor" : "none"} />
      {withLabel && (on ? "Saved to wishlist" : "Save to wishlist")}
    </button>
  );
}

export function Quantity({ value, max, onChange, small, label = "Quantity" }: { value: number; max: number; onChange: (n: number) => void; small?: boolean; label?: string }) {
  const b = cx("grid place-items-center transition-colors enabled:hover:text-bronze disabled:opacity-30", small ? "size-10" : "size-[3.25rem]");
  return (
    <div role="group" aria-label={label} className="inline-flex items-center border border-[#b9ad9b]">
      <button type="button" className={b} aria-label="One fewer" disabled={value <= 1} onClick={() => onChange(value - 1)}><Icon name="minus" className="size-4" /></button>
      <span className="min-w-6 overflow-hidden text-center tabular-nums" aria-live="polite"><span key={value} className="block animate-[up_0.4s_var(--ease-out)]">{value}</span></span>
      <button type="button" className={b} aria-label="One more" disabled={value >= max} onClick={() => onChange(value + 1)}><Icon name="plus" className="size-4" /></button>
    </div>
  );
}
export function Stars({ rating }: { rating: number }) {
  return <span role="img" aria-label={`${rating} out of 5`} className="inline-flex gap-0.5 text-bronze">{[1, 2, 3, 4, 5].map((n) => <Icon key={n} name="star" className="size-4" fill={n <= Math.round(rating) ? "currentColor" : "none"} />)}</span>;
}
