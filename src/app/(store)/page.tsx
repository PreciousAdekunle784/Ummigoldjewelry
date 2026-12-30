import type { Metadata } from "next";
import Link from "next/link";
import { Campaign } from "@/components/home/campaign";
import { CollectionIndex } from "@/components/home/collections";
import { Craft } from "@/components/home/craft";
import { Hero } from "@/components/home/hero";
import { Quotes } from "@/components/home/quotes";
import { Fill } from "@/components/motion/fill";
import { Arc, Words } from "@/components/motion/words";
import { Photo } from "@/components/shop/bits";
import { PostTile } from "@/components/blog/post";
import { Newsletter } from "@/components/shop/newsletter";
import { ProductCard } from "@/components/shop/product-card";
import { Rail } from "@/components/shop/rail";
import { Backdrop } from "@/components/ui/backdrop";
import { getCollections, getLive, searchProducts } from "@/lib/catalog";
import { getContent, getPosts, getTestimonials } from "@/lib/content";
import { cx } from "@/lib/cx";
import { isSample } from "@/lib/media";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// where each bestseller hangs on the wall, so four pieces never read as a grid
const HANG = ["md:col-span-7 md:row-span-2", "md:col-span-4 md:col-start-9 md:pt-[4vw]", "md:col-span-4 md:col-start-9 md:pt-[3vw]", "md:col-span-5 md:col-start-3 md:pt-[2vw]"];
const COLLAGE = [["md:col-span-4 md:mt-28", "aspect-[4/5]", 50], ["md:col-span-3", "aspect-square", -30], ["md:col-span-5 md:mt-44", "aspect-[5/4]", 70], ["md:col-span-3 md:col-start-2 md:-mt-10", "aspect-square", -20], ["md:col-span-4 md:col-start-6 md:mt-8", "aspect-[4/5]", 40]] as const;

export default async function Home() {
  const [content, collections, best, fresh, testimonials, live, posts] = await Promise.all([
    getContent(), getCollections(), searchProducts({ rule: "bestseller", size: 4 }), searchProducts({ sort: "newest", size: 8 }), getTestimonials(), getLive(), getPosts(),
  ]);
  const { hero, story, craft, campaign, promises, social, newsletter, store } = content;
  const featured = collections.filter((c) => c.is_featured);
  const socialUrl = store.instagram || store.tiktok || store.facebook || store.pinterest;

  return (
    <>
      <div className="relative">
        <Hero hero={hero} sample={isSample(hero.image)}><Backdrop wide={hero.image} tall={hero.image_mobile} priority /></Hero>
        <section className="relative z-10 bg-ivory">
          <Arc />
          <div className="wrap pb-[clamp(6rem,13vw,14rem)] pt-[clamp(3rem,7vw,7rem)]">
            <h2 className="relative z-10 text-d0 md:ml-[8vw]"><Words text={story.title} /></h2>
            <div className="mt-[clamp(3rem,7vw,7rem)] grid gap-x-[clamp(2rem,6vw,7rem)] gap-y-12 md:grid-cols-12">
              <div className="relative aspect-[4/5] overflow-hidden md:col-span-5 md:-mt-[6vw]" data-reveal="mask">
                <div className="absolute inset-0 overflow-hidden bg-linen"><div data-parallax="6" className="absolute -inset-y-[10%] inset-x-0"><Photo path={story.image} alt="" sizes="(min-width: 768px) 42vw, 100vw" label={false} /></div></div>
              </div>
              <div className="self-center md:col-span-7">
                <Fill text={story.text} className="display text-d3 md:text-[clamp(1.75rem,2.9vw,3rem)] md:leading-[1.14]" />
                <Link href={story.link_href} className="link mt-10 inline-block text-lg font-medium">{story.link_label}</Link>
              </div>
            </div>
          </div>
        </section>
      </div>

      {featured.length > 0 && <CollectionIndex collections={featured} live={live} />}

      {best.products.length > 0 && (
        <section className="wrap section-gap">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 md:mb-20">
            <h2 className="text-d1"><Words text="The ones people come back for" className="max-w-[8em]" /></h2>
            <Link href="/collections/bestsellers" className="link mb-2 text-lg">All bestsellers</Link>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-12 md:grid-cols-12 md:gap-x-6">
            {best.products.map((p, i) => <div key={p.id} className={cx(i % 3 === 0 && "max-md:col-span-2", HANG[i])}><ProductCard product={p} sizes={i ? "(min-width: 768px) 32vw, 50vw" : "(min-width: 768px) 56vw, 100vw"} /></div>)}
          </div>
        </section>
      )}

      {craft.enabled && <Craft craft={craft} />}

      {fresh.products.length > 0 && (
        <section className="overflow-hidden bg-ivory pb-[clamp(5rem,10vw,10rem)] pt-[clamp(3rem,6vw,6rem)]">
          <Rail title="Just arrived" href="/shop?sort=newest" label="Shop new arrivals">
            {fresh.products.map((p, i) => <li key={p.id} className={cx("w-[70vw] shrink-0 snap-start sm:w-[42vw] lg:w-[25vw]", i % 2 === 1 && "md:pt-20")}><ProductCard product={p} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 42vw, 70vw" /></li>)}
          </Rail>
        </section>
      )}

      {campaign.enabled && <Campaign campaign={campaign} sample={isSample(campaign.image)}><Backdrop wide={campaign.image} tall={campaign.image_mobile} /></Campaign>}

      <section className="wrap section-gap">
        <h2 className="text-d2 md:ml-[33.3%]"><Words text={promises.title} className="max-w-[12em]" /></h2>
        <ul className="mt-14 md:mt-20">
          {promises.items.map((i) => (
            <li key={i.title} data-reveal="rule" className="rule group grid gap-x-12 gap-y-2 py-7 before:bg-beige md:grid-cols-[2fr_1fr] md:py-9">
              <h3 className="text-d3 transition-transform duration-700 ease-out md:text-[clamp(2rem,3.4vw,3.25rem)] md:leading-none md:group-hover:translate-x-6">{i.title}</h3>
              <p className="max-w-md text-stone">{i.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {posts.length > 0 && (
        <section className="wrap pb-[clamp(5rem,10vw,10rem)]">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 md:mb-16"><h2 className="text-d1"><Words text="From the blog" /></h2><Link href="/blog" className="link mb-2 text-lg">All articles</Link></div>
          <ul className="grid gap-x-6 gap-y-14 md:grid-cols-3">{posts.slice(0, 3).map((p, i) => <li key={p.id} className={i === 1 ? "md:pt-16" : ""}><PostTile post={p} /></li>)}</ul>
        </section>
      )}

      {testimonials.length > 0 && <Quotes quotes={testimonials} />}

      {social.images.length > 0 && (
        <section className={cx("overflow-hidden", testimonials.length > 0 ? "pt-[clamp(5rem,10vw,10rem)]" : "", "pb-[clamp(8rem,16vw,18rem)]")}>
          <div className="wrap mb-12 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <h2 className="text-d1"><Words text={social.title} className="max-w-[6em]" /></h2>
            {socialUrl && <a href={socialUrl} rel="noopener" className="link mb-2 text-lg">Follow UMMIGOLD</a>}
          </div>
          <ul className="no-bar flex snap-x gap-3 overflow-x-auto px-[clamp(1.25rem,4vw,4rem)] md:grid md:grid-cols-12 md:gap-6 md:overflow-visible">
            {social.images.slice(0, 5).map((s, i) => {
              const [place, shape, drift] = COLLAGE[i];
              const photo = <span className="absolute inset-0"><Photo path={s.image} alt={s.alt} sizes="(min-width: 768px) 40vw, 70vw" /></span>;
              const box = cx("relative block overflow-hidden", shape);
              return <li key={i} className={cx("w-[70vw] shrink-0 snap-center self-start md:w-auto", place)}><div data-drift={drift}>{s.href ? <a href={s.href} rel="noopener" className={box} data-reveal="mask">{photo}</a> : <div className={box} data-reveal="mask">{photo}</div>}</div></li>;
            })}
          </ul>
        </section>
      )}

      <section className="relative z-[1] bg-night text-ivory">
        <Arc />
        <div className="wrap grid items-end gap-x-16 gap-y-12 pb-20 pt-[clamp(3rem,7vw,7rem)] md:grid-cols-[1.5fr_1fr] md:pb-28">
          <div><h2 className="text-d1"><Words text={newsletter.title} className="max-w-[7em]" /></h2><p className="mt-6 max-w-md text-lg text-ivory/75">{newsletter.text}</p></div>
          <Newsletter />
        </div>
      </section>
    </>
  );
}
