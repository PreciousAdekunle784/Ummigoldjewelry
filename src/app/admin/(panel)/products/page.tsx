import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Head, Pager, Saved, Status, Table, term } from "@/components/admin/ui";
import { getContent } from "@/lib/content";
import { requireAdmin } from "@/lib/guard";
import { mediaUrl } from "@/lib/media";
import { formatMoney } from "@/lib/money";
import { materialLine } from "@/lib/specs";
export const metadata: Metadata = { title: "Products" };
const SIZE = 25;
export default async function Products({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const s = await searchParams, page = Math.max(1, Number(s.page) || 1), q = term(s.q ?? "");
  const db = await requireAdmin(), { store } = await getContent();
  let query = db.from("product_cards").select("id, name, status, metal, purities, department_name, category_name, min_price, max_price, stock, images, is_featured, is_bestseller, units_sold", { count: "exact" });
  if (q) query = query.ilike("search_text", `%${q.toLowerCase()}%`);
  if (["active", "draft", "archived"].includes(s.status ?? "")) query = query.eq("status", s.status!);
  const { data, count, error } = await query.order("created_at", { ascending: false }).range((page - 1) * SIZE, page * SIZE - 1);
  if (error) throw new Error(error.message);
  return (
    <>
      <Head title="Products"><Link href="/admin/products/new" className="btn btn-sm">Add product</Link></Head><Saved search={s} />
      <form className="mb-4 flex flex-wrap gap-2"><input name="q" type="search" defaultValue={s.q} aria-label="Search products" placeholder="Search by name or material" className="field max-w-xs" /><select name="status" defaultValue={s.status ?? ""} aria-label="Visibility" className="field w-auto"><option value="">All</option><option value="active">Live</option><option value="draft">Drafts</option><option value="archived">Archived</option></select><button className="btn btn-line px-5">Search</button></form>
      <Table head={["Product", "Visibility", "Stock", "Price", "Sold", "Shown as"]} empty={!data.length && (q || s.status ? "No products match." : "No products yet. Add your first one.")}>
        {data.map((p) => { const im = (p.images as { path: string }[] | null)?.[0]; return <tr key={p.id}><td><Link href={`/admin/products/${p.id}`} className="flex items-center gap-4 font-medium hover:underline"><span className="relative h-14 w-11 shrink-0 bg-linen">{im && <Image src={mediaUrl(im.path)} alt="" fill sizes="44px" className="object-cover" />}</span><span>{p.name}<span className="block text-sm font-normal text-stone">{[p.category_name ?? p.department_name, materialLine(p)].filter(Boolean).join(", ")}</span></span></Link></td><td><Status value={p.status!} /></td><td className={(p.stock ?? 0) === 0 ? "text-alert" : ""}>{p.stock || "Sold out"}</td><td className="whitespace-nowrap tabular-nums">{p.max_price! > p.min_price! && "From "}{formatMoney(p.min_price!, store.currency)}</td><td>{p.units_sold}</td><td className="text-sm text-stone">{[p.is_featured && "Featured", p.is_bestseller && "Bestseller"].filter(Boolean).join(", ")}</td></tr>; })}
      </Table><Pager page={page} pages={Math.ceil((count ?? 0) / SIZE)} query={{ q: s.q, status: s.status }} />
    </>
  );
}
