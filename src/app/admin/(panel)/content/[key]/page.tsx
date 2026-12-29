import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentForm } from "@/components/admin/forms";
import { Head } from "@/components/admin/ui";
import { getContent } from "@/lib/content";
import { editor, type ContentKey } from "@/lib/site-content";
export default async function EditContent({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!Object.hasOwn(editor, key)) notFound();
  const k = key as ContentKey, content = await getContent();
  return <><p className="mb-2 text-sm"><Link href="/admin/content" className="text-stone hover:underline">Banners and text</Link></p><Head title={editor[k].title} text={editor[k].description} /><ContentForm section={k} fields={editor[k].fields} initial={content[k] as Record<string, unknown>} /></>;
}
