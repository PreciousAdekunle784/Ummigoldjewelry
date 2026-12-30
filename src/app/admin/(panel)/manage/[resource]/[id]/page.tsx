import Link from "next/link";
import { notFound } from "next/navigation";
import { RecordForm } from "@/components/admin/forms";
import { Head } from "@/components/admin/ui";
import { getChoices, ownRows } from "@/lib/admin-choices";
import { resources } from "@/lib/admin-resources";
import { getContent } from "@/lib/content";
import { requireAdmin } from "@/lib/guard";
export default async function ManageRecord({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  if (!Object.hasOwn(resources, resource)) notFound();
  const r = resources[resource], db = await requireAdmin(), { store } = await getContent();
  const { data } = id === "new" ? { data: null } : await db.from(r.table as "faqs").select("*").eq("id", id).match(ownRows(r)).maybeSingle();
  if (id !== "new" && !data) notFound();
  // a new record goes to the end of its list, not ahead of everything already arranged
  const last = id === "new" && r.order === "position" ? (await db.from(r.table as "faqs").select("position").match(ownRows(r)).order("position", { ascending: false }).limit(1)).data?.[0]?.position : null;
  return <><p className="mb-2 text-sm"><Link href={`/admin/manage/${resource}`} className="text-stone hover:underline">{r.title}</Link></p><Head title={data ? String((data as Record<string, unknown>)[r.name]) : `Add ${r.one}`} /><RecordForm resource={resource} record={data} currency={store.currency} choices={await getChoices(r, db, id)} next={(last ?? 0) + 1} /></>;
}
