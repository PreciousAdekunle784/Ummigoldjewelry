import type { Metadata } from "next";
import { date, Head, Table } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/guard";
export const metadata: Metadata = { title: "Newsletter" };
export default async function Subscribers() {
  const { data, count } = await (await requireAdmin()).from("newsletter_subscribers").select("*", { count: "exact" }).order("created_at", { ascending: false }).limit(200);
  return <><Head title="Newsletter" text={`${count ?? 0} ${count === 1 ? "person has" : "people have"} signed up. Download the list to use it in your email tool.`}>{!!count && <a href="/admin/subscribers/export" className="btn btn-sm">Download list</a>}</Head><Table head={["Email", "Joined"]} empty={!data?.length && "No sign-ups yet."}>{data?.map((s) => <tr key={s.email}><td>{s.email}</td><td>{date(s.created_at)}</td></tr>)}</Table></>;
}
