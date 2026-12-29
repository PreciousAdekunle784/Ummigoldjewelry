import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { date, Head, Saved, Table, Tag } from "@/components/admin/ui";
import { resources } from "@/lib/admin-resources";
import { getContent } from "@/lib/content";
import { requireAdmin } from "@/lib/guard";
import { formatMoney } from "@/lib/money";
type Props = { params: Promise<{ resource: string }>; searchParams: Promise<{ saved?: string; deleted?: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { return { title: resources[(await params).resource]?.title }; }
export default async function ManageList({ params, searchParams }: Props) {
  const { resource } = await params;
  if (!Object.hasOwn(resources, resource)) notFound();
  const r = resources[resource], db = await requireAdmin(), { store } = await getContent();
  const { data, error } = await db.from(r.table as "faqs").select("*").order(r.order as "position");
  if (error) throw new Error(error.message);
  const show = (row: Record<string, unknown>, k: string) => {
    const f = r.fields.find((x) => x.name === k), v = row[k];
    if (r.table === "discounts" && k === "value") return row.type === "percent" ? `${v}%` : row.type === "fixed" ? formatMoney(Number(v), store.currency) : "";
    if (f?.type === "toggle") return <Tag tone={v ? "good" : "plain"}>{v ? "Yes" : "No"}</Tag>;
    if (f?.type === "select") return f.options!.find(([o]) => o === (v ?? ""))?.[1];
    if (f?.type === "money") return v == null ? "" : formatMoney(Number(v), store.currency);
    if (f?.type === "datetime") return date(v as string | null);
    if (f?.type === "countries") return (v as string[]).join(", ") || "Everywhere";
    return <span className="line-clamp-2 max-w-md">{String(v ?? "")}</span>;
  };
  return (
    <>
      <Head title={r.title} text={r.intro}><Link href={`/admin/manage/${resource}/new`} className="btn btn-sm">Add {r.one}</Link></Head><Saved search={await searchParams} />
      <Table head={r.columns.map(([, l]) => l)} empty={!data.length && `Nothing here yet. Add your first ${r.one}.`}>{(data as unknown as Record<string, unknown>[]).map((row) => <tr key={String(row.id)}>{r.columns.map(([k], i) => <td key={k}>{i ? show(row, k) : <Link href={`/admin/manage/${resource}/${row.id}`} className="font-medium hover:underline">{show(row, k)}</Link>}</td>)}</tr>)}</Table>
    </>
  );
}
