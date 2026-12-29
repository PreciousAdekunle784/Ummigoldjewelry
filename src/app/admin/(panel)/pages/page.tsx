import type { Metadata } from "next";
import Link from "next/link";
import { date, Head, Table, Tag } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/guard";
export const metadata: Metadata = { title: "Policies" };
export default async function Pages() {
  const { data } = await (await requireAdmin()).from("pages").select("slug, title, is_draft, updated_at").order("slug");
  return <><Head title="Policies" text="The starter text is a general draft, not legal advice. Make sure it matches how you work and the law where you sell." /><Table head={["Page", "Review", "Last changed"]}>{data?.map((p) => <tr key={p.slug}><td><Link href={`/admin/pages/${p.slug}`} className="font-medium hover:underline">{p.title}</Link></td><td><Tag tone={p.is_draft ? "wait" : "good"}>{p.is_draft ? "Starter text, please review" : "Reviewed"}</Tag></td><td>{date(p.updated_at)}</td></tr>)}</Table></>;
}
