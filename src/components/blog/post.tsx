import Image from "next/image";
import Link from "next/link";
import Markdown from "react-markdown";
import type { PostCard } from "@/lib/content";
import { cx } from "@/lib/cx";
import { mediaUrl } from "@/lib/media";
import { Photo } from "../shop/bits";

export const longDate = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "");
export const Meta = ({ post: p, className }: { post: Pick<PostCard, "published_at" | "category">; className?: string }) => (
  <p className={cx("flex flex-wrap gap-x-4 text-sm text-stone", className)}>{p.category && <span className="text-bronze">{p.category.name}</span>}{p.published_at && <time dateTime={p.published_at}>{longDate(p.published_at)}</time>}</p>
);

export function PostTile({ post: p, shape = "aspect-[4/5]", large, sizes = "(min-width: 768px) 33vw, 100vw" }: { post: PostCard; shape?: string; large?: boolean; sizes?: string }) {
  return (
    <article className="group relative" data-cursor="Read">
      <div className={cx("relative overflow-hidden", shape)} data-reveal="mask"><div className="absolute inset-0 overflow-hidden bg-linen">{p.image_path ? <Photo path={p.image_path} alt={p.image_alt} sizes={sizes} className="transition-transform duration-[1.6s] ease-out group-hover:scale-105" /> : <Plate title={p.title} />}</div></div>
      <Meta post={p} className="mt-5" />
      <h3 className={cx("mt-2.5", large ? "text-d2" : "text-[clamp(1.75rem,2.6vw,2.5rem)] leading-[1.05]")}><Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link></h3>
      {p.excerpt && <p className="mt-3 line-clamp-3 max-w-md text-stone">{p.excerpt}</p>}
      <p className="mt-4"><span className="link text-[0.9375rem] font-medium" aria-hidden>Read more</span></p>
    </article>
  );
}
/** Stands in when an article has no picture: its first letter, set like a plate in a book. */
export const Plate = ({ title }: { title: string }) => <span aria-hidden className="display absolute inset-0 grid place-items-center text-[clamp(8rem,22vw,20rem)] leading-none text-champagne/60">{[...title][0]}</span>;

type Article = { title: string; excerpt: string; body: string; image_path: string | null; image_alt: string; author: string; published_at: string | null; category: { slug: string; name: string } | null };
/** The article itself. The public page and the dashboard preview both use it, so a preview is exactly what readers get. */
export function ArticleView({ article: a, heading: H = "h1", crumbs }: { article: Article; heading?: "h1" | "h2"; crumbs?: React.ReactNode }) {
  return (
    <article>
      <header className="wrap pb-12 pt-8 md:pb-16 md:pt-10">
        {crumbs}
        <div className="mx-auto mt-12 max-w-[64rem] text-center md:mt-20">
          <p className="flex flex-wrap justify-center gap-x-4 text-stone">{a.category && <span className="text-bronze">{a.category.name}</span>}{a.published_at && <time dateTime={a.published_at}>{longDate(a.published_at)}</time>}</p>
          <H className="mt-6 text-[clamp(2.75rem,6.6vw,6.75rem)] leading-[0.95] tracking-[-0.015em]">{a.title || "Untitled"}</H>
          {a.excerpt && <p className="mx-auto mt-8 max-w-2xl text-[clamp(1.1875rem,1.6vw,1.4375rem)] leading-relaxed text-stone">{a.excerpt}</p>}
          {a.author && <p className="mt-7">By {a.author}</p>}
        </div>
      </header>
      {a.image_path && <div className="relative aspect-[4/5] overflow-hidden md:aspect-[2/1]" data-reveal="mask"><div className="absolute inset-0 overflow-hidden bg-linen"><div data-parallax="6" className="absolute -inset-y-[8%] inset-x-0"><Photo path={a.image_path} alt={a.image_alt} sizes="100vw" priority /></div></div></div>}
      <div className="article mx-auto max-w-[43rem] px-5 py-16 md:py-24">
        <Markdown components={{
          // the page title is the only first-level heading
          h1: ({ children }) => <h2>{children}</h2>,
          img: ({ src, alt }) => typeof src === "string" && src ? <Image src={src.startsWith("http") ? src : mediaUrl(src)} alt={alt ?? ""} width={1600} height={1067} sizes="(min-width: 1024px) 60rem, 100vw" unoptimized={src.startsWith("http")} /> : null,
          a: ({ href, children }) => href?.startsWith("/") ? <Link href={href}>{children}</Link> : <a href={href} rel="noopener">{children}</a>,
        }}>{a.body}</Markdown>
      </div>
    </article>
  );
}
