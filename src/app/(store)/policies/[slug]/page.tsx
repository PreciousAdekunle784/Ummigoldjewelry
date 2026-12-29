import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { PageHead } from "@/components/ui/page";
import { getPages } from "@/lib/content";
type Props = { params: Promise<{ slug: string }> };
const find = async (p: Props["params"]) => { const { slug } = await p; return (await getPages()).find((x) => x.slug === slug); };
export const generateStaticParams = () => [];
export async function generateMetadata({ params }: Props): Promise<Metadata> { const p = await find(params); return p ? { title: p.title, description: p.intro, alternates: { canonical: `/policies/${p.slug}` } } : {}; }
export default async function PolicyPage({ params }: Props) {
  const page = await find(params);
  if (!page) notFound();
  const pages = await getPages();
  return (
    <>
      <PageHead title={page.title} text={page.intro} crumbs={[["Home", "/"], [page.title]]} />
      <div className="wrap grid gap-x-16 gap-y-10 pb-28 md:grid-cols-[13rem_1fr]">
        <nav aria-label="Policies"><ul className="flex flex-wrap gap-x-6 gap-y-2 md:sticky md:top-28 md:flex-col">{pages.map((p) => <li key={p.slug}><Link href={`/policies/${p.slug}`} aria-current={p.slug === page.slug ? "page" : undefined} className={p.slug === page.slug ? "underline decoration-champagne underline-offset-8" : "text-stone hover:text-charcoal"}>{p.title}</Link></li>)}</ul></nav>
        <article className="prose max-w-2xl"><Markdown>{page.body}</Markdown></article>
      </div>
    </>
  );
}
