import type { Metadata } from "next";
import { date, Head, Panel, Tag } from "@/components/admin/ui";
import { moderateReview } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/guard";
export const metadata: Metadata = { title: "Reviews" };
export default async function Reviews() {
  const { data } = await (await requireAdmin()).from("reviews").select("*, products(name)").order("created_at", { ascending: false }).limit(100);
  const rank = { pending: 0, published: 1, rejected: 2 } as Record<string, number>;
  return <><Head title="Reviews" text="Only customers whose order was delivered can write one. Nothing appears in the shop until you publish it." />
    {!data?.length ? <Panel><p className="text-stone">No reviews yet.</p></Panel> : <ul className="space-y-4">{data.sort((a, b) => rank[a.status] - rank[b.status]).map((r) => <li key={r.id}><Panel><div className="flex flex-wrap items-start justify-between gap-4"><div className="max-w-2xl"><p className="font-medium">{r.products?.name}, {r.rating} out of 5</p><p className="mt-2 whitespace-pre-line">{r.body}</p><p className="mt-2 text-sm text-stone">{r.author_name}, {date(r.created_at)}</p></div>
      <form action={moderateReview} className="flex items-center gap-2"><Tag tone={r.status === "published" ? "good" : r.status === "pending" ? "wait" : "plain"}>{{ pending: "Waiting", published: "Published", rejected: "Hidden" }[r.status]}</Tag><input type="hidden" name="id" value={r.id} />{r.status !== "published" && <button name="status" value="published" className="btn btn-sm">Publish</button>}{r.status !== "rejected" && <button name="status" value="rejected" className="btn btn-line btn-sm">Hide</button>}</form></div></Panel></li>)}</ul>}</>;
}
