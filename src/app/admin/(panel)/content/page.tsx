import type { Metadata } from "next";
import Link from "next/link";
import { Head } from "@/components/admin/ui";
import { editor } from "@/lib/site-content";
export const metadata: Metadata = { title: "Banners and text" };
export default function Content() {
  return <><Head title="Banners and text" text="Changes appear in the shop as soon as you save." /><ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{Object.entries(editor).map(([k, s]) => <li key={k}><Link href={`/admin/content/${k}`} className="block h-full border border-beige bg-white p-5 transition-colors hover:border-charcoal"><span className="font-medium">{s.title}</span><span className="mt-1 block text-sm text-stone">{s.description}</span></Link></li>)}</ul></>;
}
