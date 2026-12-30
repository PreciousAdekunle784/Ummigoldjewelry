"use client";
import Link from "next/link";
import { useState } from "react";
import type { Tables } from "@/lib/database.types";
import { formatMoney } from "@/lib/money";
import { Words } from "../motion/words";
import { Icon } from "../ui/icons";
import { CartLines, DiscountForm } from "./cart-lines";
import { useShop } from "./provider";

type Method = Tables<"shipping_methods">;

export function CartView({ methods, suggestions, notices }: { methods: Method[]; notices: { final: string; faulty: string }; suggestions: { id: string; card: React.ReactNode }[] }) {
  const { shop, currency, count, notice } = useShop();
  const [chosen, setChosen] = useState(methods[0]?.id);
  const cart = shop?.cart;
  const method = methods.find((m) => m.id === chosen);
  const costOf = (m: Method) => (cart?.free_shipping || (m.free_over != null && cart && cart.subtotal - cart.discount >= m.free_over) ? 0 : m.price);
  const inCart = new Set(cart?.items.map((i) => i.product_id));
  const picks = suggestions.filter((s) => !inCart.has(s.id)).slice(0, 4);
  const gap = method?.free_over != null && cart && !cart.free_shipping ? method.free_over - (cart.subtotal - cart.discount) : 0;

  return (
    <>
      <div className="wrap pb-40 pt-12 md:pt-20">
        <h1 className="text-d1"><Words text="Your cart" /></h1>
        {!cart ? <p role="status" className="py-24 text-stone">Loading your cart…</p> : !count ? (
          <div className="py-16"><p className="text-lg text-stone">Nothing here yet. Items you add will wait here for you, even if you leave and come back.</p><Link href="/shop" className="btn mt-8">Shop everything</Link></div>
        ) : (
          <div className="mt-8 grid items-start gap-x-16 gap-y-10 lg:grid-cols-[1.6fr_1fr]">
            <div className="border-t border-beige">
              <p role="status" className="mt-4 bg-linen px-4 py-3 text-sm empty:hidden">{notice}</p>
              <CartLines />
              <Link href="/shop" className="link mt-6 inline-block">Continue shopping</Link>
            </div>
            <section aria-labelledby="sum" className="bg-linen p-6 md:p-8 lg:sticky lg:top-28">
              <h2 id="sum" className="text-d4">Summary</h2>
              <dl className="mt-5 space-y-3">
                <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatMoney(cart.subtotal, currency)}</dd></div>
                {cart.discount > 0 && <div className="flex justify-between text-sage"><dt>Discount</dt><dd className="tabular-nums">−{formatMoney(cart.discount, currency)}</dd></div>}
              </dl>
              {methods.length > 0 && (
                <fieldset className="mt-5 border-t border-beige pt-5">
                  <legend className="float-left mb-2 w-full text-sm font-medium">Delivery</legend>
                  <div className="clear-both">
                    {methods.map((m) => (
                      <label key={m.id} className="flex cursor-pointer items-start gap-3 py-1.5 text-[0.9375rem]">
                        <input type="radio" name="estimate" className="mt-1 size-4 accent-charcoal" checked={chosen === m.id} onChange={() => setChosen(m.id)} />
                        <span className="flex-1">{m.name}<span className="block text-sm text-stone">{m.estimate}</span></span>
                        <span className="tabular-nums">{costOf(m) ? formatMoney(costOf(m), currency) : "Free"}</span>
                      </label>
                    ))}
                  </div>
                  {gap > 0 && <p className="mt-2 text-sm text-bronze">Add {formatMoney(gap, currency)} more for free delivery.</p>}
                </fieldset>
              )}
              <div className="my-5 border-y border-beige py-5"><DiscountForm /></div>
              <p className="flex items-baseline justify-between text-lg"><span>{method ? "Estimated total" : "Total before delivery"}</span><strong className="display text-d3 tabular-nums">{formatMoney(cart.subtotal - cart.discount + (method ? costOf(method) : 0), currency)}</strong></p>
              {cart.items.every((i) => i.available) ? <Link href="/checkout" className="btn mt-6 w-full">Check out</Link> : <p className="mt-6 bg-ivory p-4 text-sm text-alert">Update the items marked in your cart to check out.</p>}
              <p className="mt-4 flex items-center justify-center gap-2 text-sm text-stone"><Icon name="lock" className="size-4" />Encrypted checkout</p>
              <div className="mt-5 space-y-3 border-t border-beige pt-5 text-sm text-stone"><p className="text-charcoal">{notices.final}</p><p>{notices.faulty} <Link href="/policies/returns" className="underline underline-offset-4">Read the returns policy</Link></p></div>
            </section>
          </div>
        )}
      </div>
      {cart && picks.length > 0 && (
        <section className="border-t border-beige"><div className="wrap section-gap"><h2 className="mb-10 text-d3">{count ? "Wear it with" : "Good places to start"}</h2><div className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-5 lg:grid-cols-4">{picks.map((p) => p.card)}</div></div></section>
      )}
    </>
  );
}
