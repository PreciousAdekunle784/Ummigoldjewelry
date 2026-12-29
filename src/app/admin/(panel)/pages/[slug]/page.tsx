import Link from "next/link";
import { notFound } from "next/navigation";
import { PageForm } from "@/components/admin/forms";
import { Head, Panel } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/guard";
export default async function EditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params, { data } = await (await requireAdmin()).from("pages").select("*").eq("slug", slug).maybeSingle();
  if (!data) notFound();
  return <><p className="mb-2 text-sm"><Link href="/admin/pages" className="text-stone hover:underline">Policies</Link></p><Head title={data.title}><Link href={`/policies/${slug}`} className="text-sm underline underline-offset-4">View in shop</Link></Head><Panel className="max-w-3xl"><PageForm page={data} /></Panel></>;
}
