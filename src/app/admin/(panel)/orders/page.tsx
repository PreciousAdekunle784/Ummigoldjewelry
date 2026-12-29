import type { Metadata } from "next";
import Link from "next/link";
import { date, Head, Pager, Status, Table, term } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/guard";
import { formatMoney } from "@/lib/money";
export const metadata: Metadata = { title: "Orders" };
const SIZE = 25;
export default async function Orders({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const s = await searchParams, page = Math.max(1, Number(s.page) || 1), q = term(s.q ?? "");
  const db = await requireAdmin();
  let query = db.from("orders").select("id, number, full_name, email, total, currency, status, payment_status, created_at, items:order_items(quantity)", { count: "exact" });
  if (s.q && q) { const raw = q.replace(/\s+/g, "%"); query = query.or(`number.ilike.%${raw}%,full_name.ilike.%${raw}%,email.ilike.%${raw}%,phone.ilike.%${raw}%`); }
  if (["received", "processing", "shipped", "delivered", "cancelled"].includes(s.status ?? "")) query = query.eq("status", s.status!);
  if (["unpaid", "paid", "refunded"].includes(s.payment ?? "")) query = query.eq("payment_status", s.payment!);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s.from ?? "")) query = query.gte("created_at", s.from!);
  const { data, count, error } = await query.order("created_at", { ascending: false }).range((page - 1) * SIZE, page * SIZE - 1);
  if (error) throw new Error(error.message);
  const filtered = !!(q || s.status || s.payment || s.from);
  return (
    <>
      <Head title="Orders" text={`${count} ${count === 1 ? "order" : "orders"}${filtered ? " found" : ""}`} />
      <form className="mb-4 flex flex-wrap items-end gap-2">
        <input name="q" type="search" defaultValue={s.q} aria-label="Search orders" placeholder="Order number, name, email or phone" className="field max-w-sm" />
        <select name="status" defaultValue={s.status ?? ""} aria-label="Order status" className="field w-auto"><option value="">Any status</option><option value="received">Received</option><option value="processing">Preparing</option><option value="shipped">Sent</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option></select>
        <select name="payment" defaultValue={s.payment ?? ""} aria-label="Payment" className="field w-auto"><option value="">Any payment</option><option value="unpaid">Awaiting payment</option><option value="paid">Paid</option><option value="refunded">Refunded</option></select>
        <label className="flex items-center gap-2 text-sm">Since<input name="from" type="date" defaultValue={s.from} className="field w-auto" /></label><button className="btn btn-line px-5">Search</button>{filtered && <Link href="/admin/orders" className="px-2 py-3 text-sm underline underline-offset-4">Clear</Link>}
      </form>
      <Table head={["Order", "Customer", "Pieces", "Status", "Payment", "Total"]} empty={!data.length && (filtered ? "No orders match." : "No orders yet. They will appear here the moment one is placed.")}>
        {data.map((o) => <tr key={o.id}><td><Link href={`/admin/orders/${o.id}`} className="font-medium hover:underline">{o.number}</Link><span className="block whitespace-nowrap text-sm text-stone">{date(o.created_at, true)}</span></td><td>{o.full_name}<span className="block text-sm text-stone">{o.email}</span></td><td>{o.items.reduce((n, i) => n + i.quantity, 0)}</td><td><Status value={o.status} /></td><td><Status value={o.payment_status} /></td><td className="tabular-nums">{formatMoney(o.total, o.currency)}</td></tr>)}
      </Table><Pager page={page} pages={Math.ceil((count ?? 0) / SIZE)} query={{ q: s.q, status: s.status, payment: s.payment, from: s.from }} />
    </>
  );
}
