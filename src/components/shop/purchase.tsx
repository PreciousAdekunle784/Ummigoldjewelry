"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { Product, Variant } from "@/lib/catalog";
import { cx } from "@/lib/cx";
import { Price, Quantity, WishButton } from "./bits";
import { useShop } from "./provider";
import { RingGuideButton } from "./ring-guide";

const AXES = [["purity", "Gold purity"], ["size", "Size"], ["color", "Colour"], ["material", "Material"]] as const;
type Axis = (typeof AXES)[number][0];
type Choice = Partial<Record<Axis, string>>;

export function usePurchase(product: Product) {
  const axes = AXES.map(([key, label]) => ({
    key, label: key === "material" && product.purities.length ? "Metal" : label, options: [...new Set(product.variants.map((v) => v[key]).filter((v) => !!v))] as string[],
  })).filter((a) => a.options.length > (a.key === "purity" ? 1 : 0)); // one purity is a fact, not a choice
  const [choice, setChoice] = useState<Choice>(() => Object.fromEntries(axes.filter((a) => a.options.length === 1).map((a) => [a.key, a.options[0]])));
  const matches = (v: Variant, c: Choice) => axes.every((a) => !c[a.key] || v[a.key] === c[a.key]);
  const complete = axes.every((a) => choice[a.key]);
  const variant = complete ? product.variants.find((v) => matches(v, choice)) : undefined;
  const pool = product.variants.filter((v) => matches(v, choice));
  const prices = (pool.length ? pool : product.variants).map((v) => v.price ?? product.price);
  return {
    axes, choice, variant, setChoice,
    min: prices.length ? Math.min(...prices) : product.price, max: prices.length ? Math.max(...prices) : product.price,
    soldOut: product.variants.every((v) => v.stock === 0),
    inStock: (axis: Axis, value: string) => product.variants.some((v) => v.stock > 0 && matches(v, { ...choice, [axis]: value })),
  };
}

export function Purchase({ product, compact }: { product: Product; compact?: boolean }) {
  const { add, busy, notice } = useShop();
  const router = useRouter();
  const { axes, choice, setChoice, variant, min, max, soldOut, inStock } = usePurchase(product);
  const [quantity, setQuantity] = useState(1);
  const root = useRef<HTMLDivElement>(null);
  const [added, setAdded] = useState(false);
  const [missing, setMissing] = useState<string | null>(null);
  const stock = variant?.stock ?? 0;
  const qty = Math.min(quantity, Math.max(1, stock || 1));

  const submit = async (buyNow: boolean) => {
    if (!variant) {
      const gap = axes.find((a) => !choice[a.key]);
      setMissing(gap ? `Choose a ${gap.label.toLowerCase()} first.` : "That combination is not available. Try another.");
      return;
    }
    const ok = await add(variant.id, qty, buyNow, compact ? undefined : root.current ?? undefined);
    if (ok && !buyNow) { setAdded(true); setTimeout(() => setAdded(false), 2400); }
    if (buyNow && ok) router.push("/checkout");
  };

  return (
    <div ref={root}>
      <p className="text-[1.375rem]"><Price min={min} max={max} was={product.compare_at_price} /></p>
      {axes.map((a) => (
        <fieldset key={a.key} className="mt-7">
          <legend className="mb-3 flex w-full items-baseline justify-between text-sm">
            <span><span className="font-medium">{a.label}</span>{choice[a.key] && <span className="ml-2 text-stone">{choice[a.key]}</span>}</span>
            {a.key === "size" && product.size_guide && <RingGuideButton />}
          </legend>
          <div className="flex flex-wrap gap-2">
            {a.options.map((o) => {
              const id = `${compact ? "q" : "p"}-${product.id}-${a.key}-${o}`, available = inStock(a.key, o);
              return (
                <div key={o} className="relative">
                  <input type="radio" id={id} name={`${compact ? "q" : "p"}-${a.key}`} className="peer sr-only" checked={choice[a.key] === o} disabled={!available}
                    onChange={() => { setChoice((c) => ({ ...c, [a.key]: o })); setMissing(null); }} />
                  <label htmlFor={id} className={cx("relative isolate grid min-h-13 min-w-14 cursor-pointer place-items-center overflow-hidden border border-[#b9ad9b] px-4 text-base transition-colors duration-300 before:absolute before:inset-0 before:-z-10 before:scale-0 before:rounded-full before:bg-charcoal before:transition-[scale] before:duration-500 before:ease-out hover:border-charcoal",
                    "peer-checked:border-charcoal peer-checked:text-ivory peer-checked:before:scale-[1.6] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-bronze",
                    !available && "cursor-not-allowed border-dashed text-stone/60 line-through hover:border-[#b9ad9b]")}>
                    {a.key === "purity" ? <span>{o} <small className="ml-0.5 text-xs opacity-70">{product.marks[o]}</small></span> : o}{!available && <span className="sr-only"> sold out</span>}
                  </label>
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
      <p className="mt-6 flex items-center gap-2.5 text-sm">
        <span className={cx("size-1.5 rounded-full", soldOut ? "bg-alert" : "bg-sage")} />
        {soldOut ? "Sold out for now" : variant ? (stock <= 3 ? `Only ${stock} left in this option` : "In stock, ready to send") : "In stock"}
      </p>
      <div className="mt-5 flex gap-3">
        {!soldOut && <Quantity value={qty} max={variant ? Math.min(stock, 20) : 1} onChange={setQuantity} />}
        <button type="button" data-magnetic className="btn flex-1 px-4" disabled={soldOut || busy} onClick={() => submit(false)}>{soldOut ? "Sold out" : busy ? "Adding…" : added ? "Added" : "Add to cart"}</button>
      </div>
      {!soldOut && <button type="button" className="btn btn-line mt-3 w-full" disabled={busy} onClick={() => submit(true)}>Buy now</button>}
      <p role="alert" className="mt-3 text-sm text-alert empty:hidden">{missing ?? (compact ? null : notice)}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <WishButton id={product.id} name={product.name} withLabel />
        {compact
          ? <Link href={`/products/${product.slug}`} className="link">See full details</Link>
          : axes.some((a) => a.key === "size") && !product.size_guide && <Link href="/contact" className="link">Help with sizing</Link>}
      </div>
      {soldOut && !compact && <p className="mt-5 text-sm text-stone">Would you like this one? <Link href={`/contact?subject=${encodeURIComponent(product.name)}`} className="link text-charcoal">Ask when it will be back</Link></p>}
    </div>
  );
}
