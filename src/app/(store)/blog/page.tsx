import type { Metadata } from "next";
import Link from "next/link";
import { Meta, Plate, PostTile } from "@/components/blog/post";
import { Words } from "@/components/motion/words";
import { Photo } from "@/components/shop/bits";
import { Crumbs } from "@/components/ui/page";
import { getPosts } from "@/lib/content";
import { cx } from "@/lib/cx";

export const metadata: Metadata = { title: "Blog", description: "Stories, care advice and new arrivals from UMMIGOLD.", alternates: { canonical: "/blog" } };
const PAGE = 9;
// a magazine spread rather than a grid: widths and offsets repeat every five
const SPREAD: [string, string][] = [["md:col-span-5", "aspect-[4/5]"], ["md:col-span-6 md:col-start-7 md:mt-[11vw]", "aspect-[5/4]"], ["md:col-span-4", "aspect-[4/5]"], ["md:col-span-4 md:mt-[6vw]", "aspect-square"], ["md:col-span-4", "aspect-[4/5]"]];

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ category?: string; page?: string }> }) {
  const [{ category, page }, all] = await Promise.all([searchParams, getPosts()]);
  const categories = [...new Map(all.flatMap((p) => (p.category ? [[p.category.slug, p.category.name] as const] : [])))];
  const current = categories.find(([s]) => s === category);
  const posts = current ? all.filter((p) => p.category?.slug === current[0]) : all;
  const lead = posts.find((p) => p.is_featured) ?? posts[0];
  const rest = posts.filter((p) => p !== lead), shown = PAGE * Math.min(Math.max(Number(page) || 1, 1), 60);
  return (
    <>
      <div className="wrap pt-8 md:pt-10">
        <Crumbs items={[["Home", "/"], ["Blog"]]} />
        <div className="mt-10 flex flex-wrap items-end justify-between gap-x-12 gap-y-6 md:mt-14"><h1 className="text-d0"><Words text="Blog" /></h1>
          {categories.length > 0 && <nav aria-label="Article categories" className="md:pb-3"><ul className="flex flex-wrap gap-x-7 gap-y-2 text-lg">{[["", "Everything"], ...categories].map(([s, n]) => <li key={s}><Link href={s ? `/blog?category=${s}` : "/blog"} scroll={false} aria-current={(current?.[0] ?? "") === s ? "page" : undefined} className="text-stone transition-colors hover:text-charcoal aria-[current]:text-charcoal aria-[current]:underline aria-[current]:decoration-champagne aria-[current]:underline-offset-8">{n}</Link></li>)}</ul></nav>}</div>
      </div>
      {!lead ? (
        <section className="wrap grid items-end gap-x-16 gap-y-8 pb-[clamp(9rem,18vw,18rem)] pt-16 md:grid-cols-[1.4fr_1fr] md:pt-28"><h2 className="max-w-[9em] text-d1"><Words text="The first article is being written" /></h2>
          <div className="text-lg text-stone"><p>We will write here now and then, about gold, how to look after it and the people who wear it.</p><Link href="/about" className="link mt-6 inline-block text-charcoal">Read our story meanwhile</Link></div></section>
      ) : (
        <>
          <section aria-label="Featured article" className="mt-12 md:mt-16">
            <article className="group relative" data-cursor="Read">
              <div className="relative aspect-[4/5] overflow-hidden md:ml-[16vw] md:aspect-[2/1]" data-reveal="mask"><div className="absolute inset-0 overflow-hidden bg-linen"><div data-parallax="6" className="absolute -inset-y-[8%] inset-x-0">{lead.image_path ? <Photo path={lead.image_path} alt={lead.image_alt} sizes="(min-width: 768px) 84vw, 100vw" priority labelTop /> : <Plate title={lead.title} />}</div></div></div>
              <div className="relative z-10 mx-5 -mt-16 max-w-[52rem] bg-ivory p-6 pb-0 md:mx-[clamp(1.25rem,4vw,4rem)] md:-mt-[13vw] md:p-12 md:pb-0">
                <Meta post={lead} /><h2 className="mt-4 text-d1"><Link href={`/blog/${lead.slug}`} className="after:absolute after:inset-0"><Words text={lead.title} /></Link></h2>
                {lead.excerpt && <p className="mt-6 max-w-xl text-lg text-stone">{lead.excerpt}</p>}<p className="mt-6"><span className="link text-lg font-medium" aria-hidden>Read more</span></p>
              </div>
            </article>
          </section>
          <section aria-labelledby="latest" className="wrap pb-[clamp(8rem,15vw,15rem)] pt-[clamp(5rem,10vw,10rem)]">
            {rest.length > 0 && <h2 id="latest" className="mb-12 text-d2 md:mb-16"><Words text="Latest articles" /></h2>}
            <ul className="grid gap-x-6 gap-y-16 md:grid-cols-12 md:gap-y-[7vw]">{rest.slice(0, shown).map((p, i) => <li key={p.id} className={SPREAD[i % 5][0]}><PostTile post={p} shape={SPREAD[i % 5][1]} large={i % 5 === 1} sizes={cx("(min-width: 768px)", i % 5 === 1 ? "50vw," : "42vw,", "100vw")} /></li>)}</ul>
            {rest.length > shown && <p className="mt-20 text-center"><Link href={`/blog?${new URLSearchParams({ ...(current && { category: current[0] }), page: String(shown / PAGE + 1) })}`} scroll={false} className="btn btn-line">Older articles</Link></p>}
          </section>
        </>
      )}
    </>
  );
}
