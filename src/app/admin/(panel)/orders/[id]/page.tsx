import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderForm, PaymentForm } from "@/components/admin/forms";
import { date, Head, Panel, Status } from "@/components/admin/ui";
import { countryName } from "@/lib/countries";
import { requireAdmin } from "@/lib/guard";
import { mediaUrl } from "@/lib/media";
import { formatMoney } from "@/lib/money";
export const metadata: Metadata = { title: "Order" };
export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, db = await requireAdmin();
  const { data: o } = await db.from("orders").select("*, items:order_items(*), events:order_events(*)").eq("id", id).maybeSingle();
  if (!o) notFound();
  const a = o.address as Record<string, string>, m = (n: number) => formatMoney(n, o.currency), row = "flex justify-between py-1";
  return (
    <>
      <p className="mb-2 text-sm"><Link href="/admin/orders" className="text-stone hover:underline">Orders</Link></p>
      <Head title={o.number} text={`Placed ${date(o.created_at, true)} UTC`}><div className="flex gap-2"><Status value={o.status} /><Status value={o.payment_status} /></div></Head>
      {o.status === "cancelled" && o.payment_status === "paid" && <p className="mb-5 bg-[#f5dfda] p-4">This order was cancelled but has been paid. Refund the customer, then mark it as refunded.</p>}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[1.7fr_1fr]">
        <div className="space-y-5">
          <Panel title="Pieces"><ul className="divide-y divide-beige">{o.items.map((i) => <li key={i.id} className="flex gap-4 py-3"><span className="relative h-16 w-13 shrink-0 bg-linen">{i.image_path && <Image src={mediaUrl(i.image_path)} alt="" fill sizes="52px" className="object-cover" />}</span><span className="flex-1">{i.product_id ? <Link href={`/admin/products/${i.product_id}`} className="font-medium hover:underline">{i.name}</Link> : <span className="font-medium">{i.name}</span>}<span className="block text-sm text-stone">{[i.variant_label, i.sku].filter(Boolean).join(" · ")}</span></span><span className="text-stone">{i.quantity} × {m(i.unit_price)}</span><span className="w-20 text-right tabular-nums">{m(i.quantity * i.unit_price)}</span></li>)}</ul>
            <dl className="mt-3 border-t border-beige pt-3"><div className={row}><dt>Subtotal</dt><dd>{m(o.subtotal)}</dd></div>{o.discount_total > 0 && <div className={row}><dt>Discount ({o.discount_code})</dt><dd>−{m(o.discount_total)}</dd></div>}<div className={row}><dt>{o.shipping_method}</dt><dd>{m(o.shipping_total)}</dd></div><div className={`${row} text-lg font-medium`}><dt>Total</dt><dd>{m(o.total)}</dd></div></dl></Panel>
          <Panel title="Fulfilment"><OrderForm key={o.updated_at} order={o} canEmail={!!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)} /></Panel>
        </div>
        <div className="space-y-5">
          <Panel title="Customer"><p className="font-medium">{o.user_id ? <Link href={`/admin/customers/${o.user_id}`} className="underline underline-offset-4">{o.full_name}</Link> : o.full_name}</p><p><a href={`mailto:${o.email}`} className="hover:underline">{o.email}</a></p><p><a href={`tel:${o.phone.replace(/[^\d+]/g, "")}`} className="hover:underline">{o.phone}</a></p>{!o.user_id && <p className="mt-1 text-sm text-stone">Ordered as a guest</p>}
            <h3 className="mb-1 mt-5 font-sans text-sm text-stone">Delivery address</h3><address className="not-italic">{[a.line1, a.line2, a.city, a.region, a.postcode, countryName(a.country)].filter(Boolean).map((l, i) => <span key={i} className="block">{l}</span>)}</address>
            {o.customer_note && <><h3 className="mb-1 mt-5 font-sans text-sm text-stone">Note from customer</h3><p className="whitespace-pre-line">{o.customer_note}</p></>}</Panel>
          <Panel title="Payment"><dl><div className={row}><dt className="text-stone">Method</dt><dd>{o.payment_provider === "stripe" ? "Card (Stripe)" : "Bank transfer"}</dd></div><div className={row}><dt className="text-stone">Status</dt><dd><Status value={o.payment_status} /></dd></div>{o.paid_at && <div className={row}><dt className="text-stone">Paid</dt><dd>{date(o.paid_at, true)}</dd></div>}{o.payment_reference && <div className={`${row} gap-4`}><dt className="text-stone">Reference</dt><dd className="break-all text-right text-sm">{o.payment_reference}</dd></div>}</dl><PaymentForm order={o} /></Panel>
          <Panel title="History"><ul className="space-y-2.5">{o.events.sort((x, y) => y.id - x.id).map((e) => <li key={e.id}>{e.message}<span className="block text-sm text-stone">{date(e.created_at, true)}</span></li>)}</ul></Panel>
        </div>
      </div>
    </>
  );
}
