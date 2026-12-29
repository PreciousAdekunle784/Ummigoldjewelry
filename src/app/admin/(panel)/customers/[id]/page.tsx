import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CustomerForm } from "@/components/admin/forms";
import { date, Head, Panel, Status, Table } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/guard";
import { formatMoney } from "@/lib/money";
export const metadata: Metadata = { title: "Customer" };
export default async function Customer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, db = await requireAdmin();
  const [{ data: c }, { data: note }, { data: orders }] = await Promise.all([db.from("admin_customers").select("*").eq("id", id).maybeSingle(), db.from("customer_notes").select("note").eq("user_id", id).maybeSingle(), db.from("orders").select("id, number, created_at, status, payment_status, total, currency").eq("user_id", id).order("created_at", { ascending: false })]);
  if (!c) notFound();
  return (
    <>
      <p className="mb-2 text-sm"><Link href="/admin/customers" className="text-stone hover:underline">Customers</Link></p><Head title={c.full_name || c.email!} text={`${c.email}, joined ${date(c.created_at)}`} />
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[1.7fr_1fr]"><section><h2 className="mb-3 font-sans text-base font-medium">Order history</h2><Table head={["Order", "Date", "Status", "Payment", "Total"]} empty={!orders?.length && "No orders yet."}>{orders?.map((o) => <tr key={o.id}><td><Link href={`/admin/orders/${o.id}`} className="font-medium hover:underline">{o.number}</Link></td><td>{date(o.created_at)}</td><td><Status value={o.status} /></td><td><Status value={o.payment_status} /></td><td>{formatMoney(o.total, o.currency)}</td></tr>)}</Table></section>
        <Panel title="Details"><CustomerForm id={id} name={c.full_name ?? ""} phone={c.phone ?? ""} note={note?.note ?? ""} /></Panel></div>
    </>
  );
}
