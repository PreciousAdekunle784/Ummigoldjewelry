import Link from "next/link";
import { Trend } from "@/components/admin/trend";
import { date, Head, Panel, Status, Table } from "@/components/admin/ui";
import { getContent } from "@/lib/content";
import { cx } from "@/lib/cx";
import { requireAdmin } from "@/lib/guard";
import { formatMoney } from "@/lib/money";

type Analytics = { sales: number; orders: number; paid_orders: number; average: number; awaiting: number; awaiting_orders: number; trend: { day: string; sales: number; orders: number }[]; bestsellers: { product_id: string | null; name: string; units: number; revenue: number }[] };
const RANGES = [["7", "7 days"], ["30", "30 days"], ["90", "90 days"], ["365", "12 months"]] as const;

export default async function Overview({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const { days: d } = await searchParams;
  const days = RANGES.some(([v]) => v === d) ? d! : "30";
  const db = await requireAdmin();
  const n = { count: "exact" as const, head: true };
  const [stats, recent, low, samples, drafts, content] = await Promise.all([
    db.rpc("admin_analytics", { p_days: Number(days) }),
    db.from("orders").select("id, number, full_name, total, currency, status, payment_status, created_at").order("created_at", { ascending: false }).limit(6),
    db.from("product_variants").select("id, stock, purity, size, color, material, products!inner(id, name, status)").eq("products.status", "active").lte("stock", 2).order("stock").limit(8),
    db.from("product_images").select("id", n).like("path", "/samples/%"), db.from("pages").select("slug", n).eq("is_draft", true), getContent(),
  ]);
  if (stats.error) throw new Error(stats.error.message);
  const a = stats.data as unknown as Analytics, { store } = content, money = (v: number) => formatMoney(v, store.currency);
  const todo = [
    [!!samples.count, "Replace sample product images with your own photographs", "/admin/products"],
    [JSON.stringify(content).includes("/samples/"), "Replace sample banners and editorial images", "/admin/content"],
    [!store.email || !(store.phone || store.whatsapp), "Add your contact details", "/admin/content/store"],
    [!store.instagram && !store.tiktok && !store.facebook, "Link your social accounts", "/admin/content/store"],
    [!content.ring_guide.file && !content.ring_guide.text, "Upload your ring sizing guide", "/admin/content/ring_guide"],
    [!!drafts.count, `Review ${drafts.count} starter ${drafts.count === 1 ? "policy" : "policies"}`, "/admin/pages"],
    [!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET, "Connect Stripe to take card payments (see README)", null],
    [!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM, "Connect email so customers get order updates (see README)", null],
  ].filter(([on]) => on) as [true, string, string | null][];
  const tiles = [["Total sales", money(a.sales), `${a.paid_orders} paid ${a.paid_orders === 1 ? "order" : "orders"}`], ["Orders", String(a.orders), "Excluding cancelled"], ["Average order", a.paid_orders ? money(a.average) : "None yet", "Paid orders"], ["Awaiting payment", money(a.awaiting), `${a.awaiting_orders} ${a.awaiting_orders === 1 ? "order" : "orders"}`]];
  return (
    <>
      <Head title="Overview"><nav aria-label="Period" className="flex max-w-full overflow-x-auto border border-beige bg-white">{RANGES.map(([v, l]) => <Link key={v} href={`/admin?days=${v}`} aria-current={v === days ? "true" : undefined} className={cx("px-3.5 py-2 text-sm", v === days ? "bg-charcoal text-ivory" : "hover:bg-linen")}>{l}</Link>)}</nav></Head>
      {todo.length > 0 && <Panel title="Before you launch" className="mb-5" aside={<span className="text-sm text-stone">{todo.length} left</span>}><ul className="grid gap-x-8 gap-y-2 md:grid-cols-2">{todo.map(([, t, h]) => <li key={t} className="flex gap-3"><span aria-hidden className="mt-1.5 size-3 shrink-0 rounded-full border border-bronze" />{h ? <Link href={h} className="underline decoration-champagne underline-offset-4 hover:decoration-charcoal">{t}</Link> : t}</li>)}</ul></Panel>}
      <dl className="grid grid-cols-2 gap-px border border-beige bg-beige xl:grid-cols-4">{tiles.map(([k, v, s]) => <div key={k} className="bg-white p-5"><dt className="text-sm text-stone">{k}</dt><dd className="mt-1.5 text-2xl font-medium md:text-[1.75rem]">{v}</dd><dd className="mt-1 text-sm text-stone">{s}</dd></div>)}</dl>
      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[1.8fr_1fr]">
        <Panel title={Number(days) > 45 ? "Paid sales by week" : "Paid sales by day"}><Trend key={days} days={a.trend} currency={store.currency} /></Panel>
        <Panel title="Bestselling products">{a.bestsellers.length ? <ol className="divide-y divide-beige">{a.bestsellers.map((b) => <li key={`${b.product_id}${b.name}`} className="flex justify-between gap-4 py-2.5"><span>{b.product_id ? <Link href={`/admin/products/${b.product_id}`} className="hover:underline">{b.name}</Link> : b.name}<span className="block text-sm text-stone">{b.units} sold</span></span><span className="tabular-nums">{money(b.revenue)}</span></li>)}</ol> : <p className="text-stone">Your most sold products will be listed here.</p>}</Panel>
      </div>
      <div className="mt-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-[1.8fr_1fr]">
        <section><div className="mb-3 flex items-baseline justify-between"><h2 className="font-sans text-base font-medium">Recent orders</h2><Link href="/admin/orders" className="text-sm underline underline-offset-4">All orders</Link></div>
          <Table head={["Order", "Customer", "Status", "Payment", "Total"]} empty={!recent.data?.length && "No orders yet."}>{recent.data?.map((o) => <tr key={o.id}><td><Link href={`/admin/orders/${o.id}`} className="font-medium hover:underline">{o.number}</Link><span className="block text-sm text-stone">{date(o.created_at)}</span></td><td>{o.full_name}</td><td><Status value={o.status} /></td><td><Status value={o.payment_status} /></td><td className="tabular-nums">{formatMoney(o.total, o.currency)}</td></tr>)}</Table></section>
        <Panel title="Low stock">{low.data?.length ? <ul className="divide-y divide-beige">{low.data.map((v) => <li key={v.id} className="flex justify-between gap-4 py-2.5"><Link href={`/admin/products/${v.products.id}`} className="hover:underline">{v.products.name}<span className="block text-sm text-stone">{[v.purity, /^([\d.]+|[XSML]+)$/.test(v.size) ? `Size ${v.size}` : v.size, v.color, v.material].filter(Boolean).join(" · ")}</span></Link><span className={v.stock ? "" : "text-alert"}>{v.stock ? `${v.stock} left` : "Sold out"}</span></li>)}</ul> : <p className="text-stone">Everything is well stocked.</p>}</Panel>
      </div>
    </>
  );
}
