"use client";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { placeOrder, quoteShipping } from "@/lib/actions/checkout";
import type { Quote } from "@/lib/cart";
import { cx } from "@/lib/cx";
import type { Tables } from "@/lib/database.types";
import { formatMoney } from "@/lib/money";
import { mediaUrl } from "@/lib/media";
import { Icon } from "../ui/icons";
import Image from "next/image";

type Method = Tables<"shipping_methods">;
type Payment = { id: string; label: string; description: string };

export function CheckoutForm({ initial, methods, payments, saved, signedIn, currency, notices, countries }: { initial: Quote; methods: Method[]; payments: Payment[]; saved: Record<string, string>; signedIn: boolean; currency: string; notices: { final: string; faulty: string }; /* named on the server: browsers spell a few differently */ countries: { code: string; name: string }[] }) {
  const [state, submit, placing] = useActionState(placeOrder, null);
  const [v, setV] = useState<Record<string, string>>({ email: "", phone: "", full_name: "", line1: "", line2: "", city: "", region: "", postcode: "", country: "", note: "", payment: payments[0]?.id ?? "", ...saved });
  const [shipping, setShipping] = useState("");
  const [quote, setQuote] = useState(initial);
  const [updating, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const available = v.country ? methods.filter((m) => !m.countries.length || m.countries.includes(v.country)) : [];
  const method = available.find((m) => m.id === shipping) ?? available[0];
  const errors = state?.errors ?? {};

  // the server prices every change, so what is shown is what will be charged
  useEffect(() => { if (v.country && method) start(async () => setQuote(await quoteShipping(method.id, v.country))); }, [v.country, method?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (state?.quote) setQuote(state.quote);
    if (state?.errors) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  const cost = (m: Method) => (quote.free_shipping || (m.free_over != null && quote.subtotal - quote.discount >= m.free_over) ? 0 : m.price);
  const input = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> & { optional?: boolean } = {}, className?: string) => {
    const { optional, ...rest } = props;
    return (
      <div className={className}>
        <label htmlFor={name} className="mb-1.5 block text-sm font-medium">{label}{optional && <span className="font-normal text-stone"> (optional)</span>}</label>
        <input id={name} name={name} value={v[name]} onChange={(e) => setV((s) => ({ ...s, [name]: e.target.value }))} className="field" aria-invalid={errors[name] ? true : undefined} aria-describedby={errors[name] ? `${name}-e` : undefined} {...rest} />
        {errors[name] && <p id={`${name}-e`} className="mt-1.5 text-sm text-alert">{errors[name]}</p>}
      </div>
    );
  };
  const choice = "flex cursor-pointer items-start gap-3.5 border border-[#b9ad9b] bg-white p-4 has-checked:border-charcoal has-checked:outline has-checked:outline-1 has-checked:outline-charcoal";
  const settled = !!v.country && !!method;

  const summary = (
    <>
      <ul className="space-y-4">
        {quote.items.map((i) => (
          <li key={i.variant_id} className="flex gap-4">
            <span className="relative block h-20 w-16 shrink-0 bg-beige">{i.image && <Image src={mediaUrl(i.image)} alt="" fill sizes="64px" className="object-cover" />}</span>
            <span className="flex-1"><span className="display block text-lg leading-tight">{i.name}</span><span className="text-sm text-stone">{[i.label, `Quantity ${i.quantity}`].filter(Boolean).join(" · ")}</span>{!i.available && <span className="block text-sm text-alert">No longer available</span>}</span>
            <span className="tabular-nums">{formatMoney(i.unit_price * i.quantity, currency)}</span>
          </li>
        ))}
      </ul>
      <dl className={cx("mt-6 space-y-2.5 border-t border-beige pt-5 transition-opacity", updating && "opacity-50")}>
        <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatMoney(quote.subtotal, currency)}</dd></div>
        {quote.discount > 0 && <div className="flex justify-between text-sage"><dt>Discount ({quote.code})</dt><dd className="tabular-nums">−{formatMoney(quote.discount, currency)}</dd></div>}
        <div className="flex justify-between"><dt>Delivery</dt><dd className="tabular-nums">{!settled || quote.shipping == null ? <span className="text-stone">Choose a country</span> : quote.shipping ? formatMoney(quote.shipping, currency) : "Free"}</dd></div>
        <div className="flex items-baseline justify-between border-t border-beige pt-4 text-lg"><dt>Total</dt><dd className="display text-d3 tabular-nums">{formatMoney(quote.total, currency)}</dd></div>
      </dl>
      {quote.code_problem && <p className="mt-3 text-sm text-alert">Your discount code does not apply to this order. <Link href="/cart" className="underline">Change it in your cart</Link>.</p>}
    </>
  );

  return (
    <div className="grid lg:min-h-[calc(100vh-4.75rem)] lg:grid-cols-[1.35fr_1fr]">
      <details className="border-b border-beige bg-linen lg:hidden"><summary className="wrap flex items-center justify-between py-4"><span className="flex items-center gap-2">Order summary <Icon name="chevron" className="size-4" /></span><span className="tabular-nums">{formatMoney(quote.total, currency)}</span></summary><div className="wrap pb-6">{summary}</div></details>
      <div className="px-[clamp(1.25rem,5vw,6rem)] pb-24 pt-10 lg:justify-self-end lg:w-full lg:max-w-[50rem]">
        <h1 className="text-d2">Checkout</h1>
        {!signedIn && <p className="mt-3 text-stone">Have an account? <Link href="/account/login?next=/checkout" className="text-charcoal underline underline-offset-4">Sign in</Link>, or carry on as a guest.</p>}
        <p role="alert" className="mt-6 border-l-2 border-alert bg-linen px-4 py-3 text-[0.9375rem] empty:hidden">{state?.message}</p>
        <form ref={form} action={submit} noValidate className="mt-9 space-y-11">
          <input type="hidden" name="expected_total" value={quote.total} />
          <input type="hidden" name="shipping" value={method?.id ?? ""} />
          <section className="space-y-4">
            <h2 className="text-d3">Your details</h2>
            {input("full_name", "Full name", { autoComplete: "name" })}
            <div className="grid gap-4 sm:grid-cols-2">{input("email", "Email", { type: "email", autoComplete: "email", inputMode: "email" })}{input("phone", "Phone number", { type: "tel", autoComplete: "tel", inputMode: "tel" })}</div>
          </section>
          <section className="space-y-4">
            <h2 className="text-d3">Delivery address</h2>
            <div>
              <label htmlFor="country" className="mb-1.5 block text-sm font-medium">Country</label>
              <select id="country" name="country" autoComplete="country" value={v.country} onChange={(e) => setV((s) => ({ ...s, country: e.target.value }))} className="field" aria-invalid={errors.country ? true : undefined} aria-describedby={errors.country ? "country-e" : undefined}>
                <option value="">Choose a country</option>{countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
              </select>
              {errors.country && <p id="country-e" className="mt-1.5 text-sm text-alert">{errors.country}</p>}
            </div>
            {input("line1", "Street address", { autoComplete: "address-line1" })}
            {input("line2", "Apartment, floor or landmark", { autoComplete: "address-line2", optional: true })}
            <div className="grid gap-4 sm:grid-cols-3">{input("city", "Town or city", { autoComplete: "address-level2" })}{input("region", "State or region", { autoComplete: "address-level1", optional: true })}{input("postcode", "Postcode", { autoComplete: "postal-code", optional: true })}</div>
          </section>
          <fieldset>
            <legend className="display mb-4 text-d3">Delivery option</legend>
            {!v.country ? <p className="text-stone">Choose your country to see delivery options.</p> : !available.length ? <p className="text-alert">We do not have a delivery option for this country yet. <Link href="/contact" className="underline">Contact us</Link> and we will try to arrange one.</p> : (
              <div className="space-y-2.5">{available.map((m) => (
                <label key={m.id} className={choice}><input type="radio" name="shipping_choice" className="mt-1 size-4 accent-charcoal" checked={method?.id === m.id} onChange={() => setShipping(m.id)} />
                  <span className="flex-1">{m.name}<span className="block text-sm text-stone">{m.estimate}</span></span><span className="tabular-nums">{cost(m) ? formatMoney(cost(m), currency) : "Free"}</span></label>
              ))}</div>
            )}
            {errors.shipping && <p className="mt-2 text-sm text-alert">{errors.shipping}</p>}
          </fieldset>
          <fieldset>
            <legend className="display mb-4 text-d3">Payment</legend>
            {!payments.length ? <p className="bg-linen p-5">We cannot take payment online at the moment. <Link href="/contact" className="underline">Contact us</Link> to place your order.</p> : (
              <div className="space-y-2.5">{payments.map((p) => (
                <label key={p.id} className={choice}><input type="radio" name="payment" value={p.id} className="mt-1 size-4 accent-charcoal" checked={v.payment === p.id} onChange={() => setV((s) => ({ ...s, payment: p.id }))} />
                  <span>{p.label}<span className="block text-sm text-stone">{p.description}</span></span></label>
              ))}</div>
            )}
            {errors.payment && <p className="mt-2 text-sm text-alert">{errors.payment}</p>}
          </fieldset>
          <div>
            <label htmlFor="note" className="mb-1.5 block text-sm font-medium">Note for us <span className="font-normal text-stone">(optional)</span></label>
            <textarea id="note" name="note" maxLength={500} value={v.note} onChange={(e) => setV((s) => ({ ...s, note: e.target.value }))} className="field min-h-24" placeholder="Engraving, gift message or delivery instructions" />
          </div>
          <section aria-labelledby="before-pay" className="border-l-2 border-champagne bg-linen p-5 md:p-6">
            <h2 id="before-pay" className="text-d4">Before you pay</h2>
            <p className="mt-2.5">{notices.final}</p>
            <p className="mt-2.5 text-stone">{notices.faulty}</p>
          </section>
          <div>
            <button className="btn w-full" disabled={placing || updating || !payments.length} aria-busy={placing}>{placing ? "Placing your order…" : v.payment === "stripe" ? `Continue to payment, ${formatMoney(quote.total, currency)}` : `Place order, ${formatMoney(quote.total, currency)}`}</button>
            <p className="mt-4 text-sm text-stone">By placing your order you agree to our <Link href="/policies/terms" className="underline">terms</Link> and <Link href="/policies/returns" className="underline">returns policy</Link>. We use your details as set out in our <Link href="/policies/privacy" className="underline">privacy policy</Link>.</p>
          </div>
        </form>
      </div>
      <aside className="bg-linen px-[clamp(1.25rem,4vw,4rem)] py-12 max-lg:hidden" aria-label="Order summary"><div className="sticky top-10 max-w-[28rem]"><h2 className="mb-6 text-d4">Order summary</h2>{summary}</div></aside>
    </div>
  );
}
