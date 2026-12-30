import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView, PostTile } from "@/components/blog/post";
import { Share } from "@/components/blog/share";
import { Words } from "@/components/motion/words";
import { Crumbs, JsonLd } from "@/components/ui/page";
import { getPost, getPosts } from "@/lib/content";
import { env } from "@/lib/env";
import { mediaUrl } from "@/lib/media";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => [];
const image = (path: string | null) => (path ? new URL(mediaUrl(path), env.siteUrl).href : undefined);
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPost((await params).slug);
  if (!p) return {};
  const title = p.seo_title || p.title, description = p.seo_description || p.excerpt, src = image(p.image_path);
  return { title, description, alternates: { canonical: `/blog/${p.slug}` }, openGraph: { type: "article", title, description, publishedTime: p.published_at ?? undefined, modifiedTime: p.updated_at, ...(p.author && { authors: [p.author] }), ...(src && { images: [src] }) } };
}
export default async function ArticlePage({ params }: Props) {
  const p = await getPost((await params).slug);
  if (!p) notFound();
  const others = (await getPosts()).filter((x) => x.id !== p.id);
  const related = [...others.filter((x) => x.category && x.category.slug === p.category?.slug), ...others.filter((x) => !x.category || x.category.slug !== p.category?.slug)].slice(0, 3);
  const url = `${env.siteUrl}/blog/${p.slug}`, src = image(p.image_path);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.seo_description || p.excerpt, datePublished: p.published_at, dateModified: p.updated_at, mainEntityOfPage: url, ...(src && { image: [src] }), author: p.author ? { "@type": "Person", name: p.author } : { "@type": "Organization", name: "UMMIGOLD JEWELRY" }, publisher: { "@type": "Organization", name: "UMMIGOLD JEWELRY" } }} />
      <ArticleView article={p} crumbs={<Crumbs items={[["Home", "/"], ["Blog", "/blog"], [p.title]]} />} />
      <Share url={url} title={p.title} image={src} />
      {related.length > 0 ? (
        <section className="wrap pb-[clamp(8rem,15vw,15rem)] pt-[clamp(5rem,9vw,9rem)]"><h2 className="mb-12 text-d2 md:mb-16"><Words text="Read next" /></h2>
          <ul className="grid gap-x-6 gap-y-14 md:grid-cols-3">{related.map((r, i) => <li key={r.id} className={i === 1 ? "md:pt-16" : ""}><PostTile post={r} /></li>)}</ul></section>
      ) : <div className="pb-[clamp(8rem,15vw,15rem)]" />}
    </>
  );
}
