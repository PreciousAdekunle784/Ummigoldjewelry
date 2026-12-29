"use client";
import Link from "next/link";
import { useState } from "react";
import { cx } from "@/lib/cx";
import { formatMoney } from "@/lib/money";
import { Photo, Quantity } from "./bits";
import { useShop } from "./provider";

export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const { shop, setQty, currency, busy } = useShop();
  return (
    <ul className={cx("divide-y divide-beige transition-opacity", busy && "opacity-60")}>
      {shop?.cart.items.map((i) => (
        <li key={i.variant_id} className="flex gap-4 py-5">
          <Link href={`/products/${i.slug}`} onClick={onNavigate} className="relative block h-30 w-24 shrink-0 bg-linen" tabIndex={-1} aria-hidden>
            <Photo path={i.image} alt="" sizes="96px" label={false} />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex justify-between gap-3">
              <h3 className="text-[1.1875rem] leading-tight"><Link href={`/products/${i.slug}`} onClick={onNavigate}>{i.name}</Link></h3>
              <span className="tabular-nums">{formatMoney(i.unit_price * i.quantity, currency)}</span>
            </div>
            {i.label && <p className="mt-1 text-sm text-stone">{i.label}</p>}
            {!i.available && <p className="mt-1 text-sm text-alert">{i.stock ? `Only ${i.stock} left. Lower the quantity to continue.` : "Sold out. Remove it to continue."}</p>}
            <div className="mt-auto flex items-end justify-between pt-3">
              <Quantity small value={i.quantity} max={Math.min(i.stock, 20)} onChange={(n) => setQty(i.variant_id, n)} label={`Quantity of ${i.name}`} />
              <button type="button" className="py-2 text-sm text-stone underline underline-offset-4 hover:text-charcoal" onClick={() => setQty(i.variant_id, 0)}>Remove<span className="sr-only"> {i.name}</span></button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function DiscountForm() {
  const { shop, discount, currency, busy } = useShop();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  const cart = shop?.cart;
  if (!cart) return null;
  if (cart.code) {
    return (
      <div className="flex items-start justify-between gap-4 text-sm">
        <p>Code <strong className="font-medium">{cart.code}</strong> {cart.code_applied ? "applied" : ""}
          {cart.code_problem && <span className="block text-alert">{cart.code_problem === "min_subtotal" ? `Spend ${formatMoney(cart.code_min_subtotal ?? 0, currency)} or more to use this code.` : cart.code_problem}</span>}
        </p>
        <button type="button" className="underline underline-offset-4" onClick={() => discount(null)}>Remove code</button>
      </div>
    );
  }
  return (
    <form onSubmit={async (e) => { e.preventDefault(); if (code.trim()) { const problem = await discount(code); setError(problem); if (!problem) setCode(""); } }}>
      <label htmlFor="discount" className="mb-1.5 block text-sm font-medium">Discount code</label>
      <div className="flex gap-2">
        <input id="discount" value={code} onChange={(e) => { setCode(e.target.value); setError(undefined); }} className="field uppercase" autoComplete="off" autoCapitalize="characters" aria-describedby="discount-e" aria-invalid={!!error || undefined} />
        <button className="btn btn-line px-5" disabled={busy || !code.trim()}>Apply</button>
      </div>
      <p id="discount-e" role="alert" className="mt-1.5 text-sm text-alert empty:hidden">{error}</p>
    </form>
  );
}
