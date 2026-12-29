import type { Metadata } from "next";
import Link from "next/link";
import { date, Head, Pager, Table, term } from "@/components/admin/ui";
import { getContent } from "@/lib/content";
import { requireAdmin } from "@/lib/guard";
import { formatMoney } from "@/lib/money";
export const metadata: Metadata = { title: "Customers" };
const SIZE = 25;
export default async function Customers({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const s = await searchParams, page = Math.max(1, Number(s.page) || 1), q = term(s.q ?? "").replace(/\s+/g, "%");
  const db = await requireAdmin(), { store } = await getContent();
  let query = db.from("admin_customers").select("*", { count: "exact" });
  if (q) query = query.or(`full_name.ilike.%${q}%,email.ilike.%${q}%,phone.ilike.%${q}%`);
  const { data, count, error } = await query.order("created_at", { ascending: false }).range((page - 1) * SIZE, page * SIZE - 1);
  if (error) throw new Error(error.message);
  return (
    <>
      <Head title="Customers" text="People with an account. Guests appear on their orders." />
      <form className="mb-4 flex gap-2"><input name="q" type="search" defaultValue={s.q} aria-label="Search customers" placeholder="Name, email or phone" className="field max-w-sm" /><button className="btn btn-line px-5">Search</button></form>
      <Table head={["Customer", "Joined", "Orders", "Spent", "Last order"]} empty={!data.length && (q ? "No customers match." : "No one has registered yet.")}>{data.map((c) => <tr key={c.id}><td><Link href={`/admin/customers/${c.id}`} className="font-medium hover:underline">{c.full_name || c.email}</Link><span className="block text-sm text-stone">{c.email}</span></td><td>{date(c.created_at)}</td><td>{c.orders}</td><td className="tabular-nums">{formatMoney(c.spent ?? 0, store.currency)}</td><td>{date(c.last_order_at)}</td></tr>)}</Table>
      <Pager page={page} pages={Math.ceil((count ?? 0) / SIZE)} query={{ q: s.q }} />
    </>
  );
}
