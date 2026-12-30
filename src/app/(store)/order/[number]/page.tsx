import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Submit } from "@/components/ui/form";
import { retryPayment } from "@/lib/actions/checkout";
import { getContent } from "@/lib/content";
import { countryName } from "@/lib/countries";
import { cx } from "@/lib/cx";
import { isPreview } from "@/lib/env";
import { mediaUrl } from "@/lib/media";
import { formatMoney } from "@/lib/money";
import { getUser, serviceClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Your order", robots: { index: false }, referrer: "no-referrer" };
const STEPS = ["received", "processing", "shipped", "delivered"] as const;
const LABEL = { received: "Received", processing: "Being prepared", shipped: "On its way", delivered: "Delivered", cancelled: "Cancelled" } as const;

export default async function OrderPage({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ key?: string }> }) {
  const [{ number }, { key }, user, { payment, store, notices }] = await Promise.all([params, searchParams, getUser(), getContent()]);
  if (isPreview) notFound();
  const { data: o } = await serviceClient().from("orders").select("*, items:order_items(*), events:order_events(*)").eq("number", number.toUpperCase()).maybeSingle();
  // opened with the private link from checkout, or by the account that placed it
  if (!o || !(key === o.access_token || (user && o.user_id === user.id))) notFound();
  const a = o.address as Record<string, string>;
  const status = o.status as keyof typeof LABEL;
  const unpaid = o.payment_status === "unpaid" && status !== "cancelled";
  const first = o.full_name.split(" ")[0];
  const title = status === "cancelled" ? "This order was cancelled" : unpaid ? (o.payment_provider === "stripe" ? "Your order is waiting for payment" : `Thank you, ${first}. We have your order.`) : status === "delivered" ? "Your order has arrived" : status === "shipped" ? "Your order is on its way" : `Thank you, ${first}. Your order is confirmed.`;
  const at = STEPS.indexOf(status as (typeof STEPS)[number]);
  const row = "flex justify-between";
  return (
    <div className="wrap grid gap-x-20 gap-y-12 pb-44 pt-14 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <p className="text-stone">Order {o.number}</p>
        <h1 className="mt-2 text-d2">{title}</h1>
        {unpaid && o.payment_provider === "stripe" && (
          <div className="mt-7 bg-linen p-6"><p>We have not received a payment yet. If you have just paid, this page will update within a minute. Otherwise you can pay now.</p>
            <form action={retryPayment} className="mt-5"><input type="hidden" name="number" value={o.number} /><input type="hidden" name="key" value={o.access_token} /><Submit pending="Opening payment page…">Pay {formatMoney(o.total, o.currency)}</Submit></form></div>
        )}
        {unpaid && o.payment_provider === "transfer" && <div className="mt-7 bg-linen p-6"><h2 className="text-d4">How to pay</h2><p className="mt-2 whitespace-pre-line">{payment.transfer_instructions}</p><p className="mt-3">Use <strong className="font-medium">{o.number}</strong> as your payment reference.</p></div>}
        {status !== "cancelled" && (
          <ol className="mt-10 grid grid-cols-4 gap-2" aria-label="Order progress">
            {STEPS.map((s, i) => <li key={s} aria-current={i === at ? "step" : undefined} className={cx("border-t-2 pt-3 text-sm", i <= at ? "border-bronze" : "border-beige text-stone")}>{LABEL[s]}</li>)}
          </ol>
        )}
        {(o.tracking_number || o.tracking_url) && <p className="mt-8">{o.carrier && `${o.carrier}: `}{o.tracking_number} {o.tracking_url && <a href={o.tracking_url} rel="noopener" className="link ml-2">Track your parcel</a>}</p>}
        <section className="mt-12"><h2 className="mb-4 text-d4">Updates</h2>
          <ul className="space-y-3">{o.events.filter((e) => e.is_public).sort((x, y) => y.created_at.localeCompare(x.created_at)).map((e) => <li key={e.id} className="flex gap-6"><time dateTime={e.created_at} className="w-32 shrink-0 text-stone">{new Date(e.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</time>{e.message}</li>)}</ul>
        </section>
        {status !== "cancelled" && (
          <section className="mt-12 bg-linen p-6 md:p-7"><h2 className="text-d4">{unpaid ? "Before you pay" : "Good to know"}</h2>
            <p className="mt-2.5 empty:hidden">{unpaid ? notices.final : o.payment_status === "paid" && "This order has been paid for, so it can no longer be changed or cancelled. For help with anything else about it, contact us."}</p>
            <p className="mt-2.5">{notices.faulty}</p>
            <p className="mt-4 flex flex-wrap gap-x-7 gap-y-2"><Link href={`/contact?subject=${encodeURIComponent(`Faulty item, order ${o.number}`)}`} className="link">Report a faulty item</Link><Link href="/policies/returns" className="link">Returns policy</Link></p></section>
        )}
        <p className="mt-12 text-stone">Keep this page’s address to check on your order, or use <Link href="/track" className="text-charcoal underline underline-offset-4">order tracking</Link> with your order number and email. Questions? <Link href={`/contact?subject=${o.number}`} className="text-charcoal underline underline-offset-4">Contact us</Link>.</p>
      </div>
      <aside className="self-start bg-linen p-6 md:p-8">
        <h2 className="mb-5 text-d4">Summary</h2>
        <ul className="space-y-4">{o.items.map((i) => (
          <li key={i.id} className="flex gap-4"><span className="relative h-20 w-16 shrink-0 bg-beige">{i.image_path && <Image src={mediaUrl(i.image_path)} alt="" fill sizes="64px" className="object-cover" />}</span>
            <span className="flex-1"><span className="display block text-lg leading-tight">{i.name}</span><span className="text-sm text-stone">{[i.variant_label, `Quantity ${i.quantity}`].filter(Boolean).join(" · ")}</span></span><span className="tabular-nums">{formatMoney(i.unit_price * i.quantity, o.currency)}</span></li>
        ))}</ul>
        <dl className="mt-6 space-y-2.5 border-t border-beige pt-5">
          <div className={row}><dt>Subtotal</dt><dd>{formatMoney(o.subtotal, o.currency)}</dd></div>
          {o.discount_total > 0 && <div className={cx(row, "text-sage")}><dt>Discount ({o.discount_code})</dt><dd>−{formatMoney(o.discount_total, o.currency)}</dd></div>}
          <div className={row}><dt>{o.shipping_method}</dt><dd>{o.shipping_total ? formatMoney(o.shipping_total, o.currency) : "Free"}</dd></div>
          <div className={cx(row, "border-t border-beige pt-3 text-lg")}><dt>Total</dt><dd>{formatMoney(o.total, o.currency)}</dd></div>
          <div className={cx(row, "text-sm text-stone")}><dt>Payment</dt><dd>{o.payment_status === "paid" ? "Paid" : o.payment_status === "refunded" ? "Refunded" : status === "cancelled" ? "Not taken" : "Not yet received"}</dd></div>
        </dl>
        <div className="mt-6 border-t border-beige pt-5 text-[0.9375rem]"><h3 className="font-sans font-medium">Delivering to</h3><address className="mt-1.5 not-italic text-stone">{[o.full_name, a.line1, a.line2, [a.city, a.region, a.postcode].filter(Boolean).join(", "), countryName(a.country)].filter(Boolean).map((l) => <span key={l} className="block">{l}</span>)}</address></div>
        {store.email && <p className="mt-5 text-sm text-stone">{store.email}</p>}
      </aside>
    </div>
  );
}
