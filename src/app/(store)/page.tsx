import type { Metadata } from "next";
import { getImageProps } from "next/image";
import Link from "next/link";
import { Photo } from "@/components/shop/bits";
import { Newsletter } from "@/components/shop/newsletter";
import { ProductCard } from "@/components/shop/product-card";
import { Rail } from "@/components/shop/rail";
import { Icon } from "@/components/ui/icons";
import { getCollections, searchProducts, type Collection } from "@/lib/catalog";
import { getContent, getTestimonials } from "@/lib/content";
import { cx } from "@/lib/cx";
import { mediaUrl } from "@/lib/media";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** One picture element: phones download the portrait crop, everything else the wide one. */
function Backdrop({ wide, tall, priority, className }: { wide: string; tall: string; priority?: boolean; className?: string }) {
  const common = { alt: "", sizes: "100vw", quality: 82 };
  const { props: desktop } = getImageProps({ ...common, src: mediaUrl(wide), width: 2200, height: 1210 });
  const { props: { srcSet, ...mobile } } = getImageProps({ ...common, src: mediaUrl(tall || wide), width: 1000, height: 1500, ...(priority ? { loading: "eager", fetchPriority: "high" } : {}) });
  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={desktop.srcSet} sizes="100vw" />
      <source srcSet={srcSet} sizes="100vw" />
      <img {...mobile} alt="" className={cx("absolute inset-0 h-full w-full object-cover", className)} />
    </picture>
  );
}

function CollectionTile({ c, className, sizes }: { c: Collection; className?: string; sizes: string }) {
  return (
    <Link href={`/collections/${c.slug}`} className={cx("group relative block overflow-hidden bg-linen settle", className)}>
      <Photo path={c.image_path} alt="" sizes={sizes} label={false} className="transition-transform duration-[1.6s] ease-silk group-hover:scale-[1.03]" />
      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-linen/95 to-transparent p-5 pt-16 md:p-7 md:pt-20">
        <span className="display text-d3">{c.name}</span>
        <Icon name="right" className="mb-1 size-6 -translate-x-2 opacity-0 transition duration-500 ease-silk group-hover:translate-x-0 group-hover:opacity-100" />
      </span>
    </Link>
  );
}

function Heading({ title, href, label }: { title: string; href: string; label: string }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 md:mb-14">
      <h2 className="text-d2">{title}</h2>
      <Link href={href} className="link mb-1.5">{label}</Link>
    </div>
  );
}

export default async function Home() {
  const [content, collections, best, fresh, testimonials] = await Promise.all([
    getContent(), getCollections(), searchProducts({ rule: "bestseller", size: 4 }), searchProducts({ sort: "newest", size: 8 }), getTestimonials(),
  ]);
  const { hero, story, campaign, promises, social, newsletter, store } = content;
  const [first, second, ...rest] = collections.filter((c) => c.is_featured);
  const socialUrl = store.instagram || store.tiktok || store.facebook || store.pinterest;

  return (
    <>
      <section className="relative flex min-h-[min(46rem,calc(100svh-2.4rem))] overflow-hidden bg-linen md:min-h-[min(56rem,calc(100svh-2.4rem))]">
        <Backdrop wide={hero.image} tall={hero.image_mobile} priority className="drift" />
        <div className="wrap relative flex pb-14 pt-32 md:items-end md:pb-[9vh] md:pt-40">
          <div className="max-w-[40rem]">
            <h1 className="rise max-w-[8.5em] text-d1">{hero.title}</h1>
            <p className="rise mt-6 max-w-[25rem] text-lg [animation-delay:140ms] max-md:max-w-[19rem]">{hero.text}</p>
            <div className="rise mt-8 flex flex-wrap items-center gap-x-8 gap-y-5 [animation-delay:240ms]">
              <Link href={hero.cta_href} className="btn min-w-44">{hero.cta_label}</Link>
              {hero.link_label && <Link href={hero.link_href} className="link font-medium max-md:hidden">{hero.link_label}</Link>}
            </div>
          </div>
        </div>
      </section>

      {first && (
        <section className="wrap section-gap">
          <Heading title="Find your first piece" href="/collections" label="All collections" />
          <div className="grid gap-3 md:grid-cols-12 md:grid-rows-[repeat(2,minmax(0,1fr))] md:gap-4 md:[height:min(56rem,64vw)]">
            <CollectionTile c={first} className="aspect-[4/5] md:col-span-5 md:row-span-2 md:aspect-auto" sizes="(min-width: 768px) 42vw, 100vw" />
            {second && <CollectionTile c={second} className="aspect-[5/4] md:col-span-7 md:aspect-auto" sizes="(min-width: 768px) 58vw, 100vw" />}
            <div className="grid grid-cols-2 gap-3 md:col-span-7 md:gap-4">
              {rest.slice(0, 2).map((c) => <CollectionTile key={c.id} c={c} className="max-md:aspect-[4/5]" sizes="(min-width: 768px) 29vw, 50vw" />)}
            </div>
          </div>
        </section>
      )}

      {best.products.length > 0 && (
        <section className="wrap pb-[clamp(4.5rem,9vw,9rem)]">
          <Heading title="The ones people come back for" href="/collections/bestsellers" label="All bestsellers" />
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-5 lg:grid-cols-4">{best.products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}

      <section className="bg-linen">
        <div className="grid md:grid-cols-2">
          <div className="settle relative min-h-[28rem] overflow-hidden md:min-h-[46rem]"><Photo path={story.image} alt="" sizes="(min-width: 768px) 50vw, 100vw" label={false} /></div>
          <div className="flex items-center px-[clamp(1.25rem,7vw,8rem)] py-16 md:py-24">
            <div className="max-w-[30rem]">
              <h2 className="text-d2">{story.title}</h2>
              <p className="mt-7 whitespace-pre-line text-lg text-[#4a443d]">{story.text}</p>
              <Link href={story.link_href} className="link mt-9 inline-block font-medium">{story.link_label}</Link>
            </div>
          </div>
        </div>
      </section>

      {fresh.products.length > 0 && (
        <section className="section-gap overflow-hidden">
          <Rail title="Just arrived" href="/shop?sort=newest" label="Shop new arrivals">
            {fresh.products.map((p) => <li key={p.id} className="w-[68vw] shrink-0 snap-start sm:w-[42vw] lg:w-[23.5vw] 2xl:w-[22rem]"><ProductCard product={p} sizes="(min-width: 1024px) 24vw, (min-width: 640px) 42vw, 68vw" /></li>)}
          </Rail>
        </section>
      )}

      {campaign.enabled && (
        <section className="relative flex min-h-[44rem] items-end overflow-hidden bg-charcoal text-ivory md:min-h-[44rem]">
          <Backdrop wide={campaign.image} tall={campaign.image_mobile} className="object-top max-md:-translate-y-[12%]" />
          <div className="absolute inset-0 bg-charcoal/85 md:bg-charcoal/45 [mask-image:linear-gradient(to_top,black_20%,transparent_65%)] md:[mask-image:linear-gradient(to_right,black,transparent_60%)]" />
          <div className="wrap relative flex py-10 md:self-center md:py-16">
            <div className="max-w-[27rem]">
              <h2 className="text-d2">{campaign.title}</h2>
              <p className="mt-5 text-lg text-ivory/90">{campaign.text}</p>
              <Link href={campaign.cta_href} className="btn btn-light mt-9">{campaign.cta_label}</Link>
            </div>
          </div>
        </section>
      )}

      <section className="wrap section-gap">
        <h2 className="max-w-[14em] text-d2">{promises.title}</h2>
        <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
          {promises.items.map((i) => (
            <li key={i.title} className="border-t border-charcoal pt-5">
              <h3 className="text-d4">{i.title}</h3>
              <p className="mt-2.5 text-stone">{i.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {testimonials.length > 0 && (
        <section className="bg-linen section-gap">
          <div className="wrap">
            <h2 className="text-d2">From the people wearing it</h2>
            <ul className={cx("mt-12 grid gap-x-12 gap-y-12", testimonials.length > 1 && "md:grid-cols-2", testimonials.length > 2 && "lg:grid-cols-3")}>
              {testimonials.map((t) => (
                <li key={t.id}><figure>
                  <blockquote className="display max-w-[32em] text-d3">“{t.quote}”</blockquote>
                  <figcaption className="mt-5 text-stone">{t.author}{t.detail && `, ${t.detail}`}</figcaption>
                </figure></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {social.images.length > 0 && (
        <section className={cx("overflow-hidden", testimonials.length > 0 ? "section-gap" : "pb-[clamp(4.5rem,9vw,9rem)]")}>
          <div className="wrap mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <h2 className="text-d2">{social.title}</h2>
            {socialUrl && <a href={socialUrl} rel="noopener" className="link mb-1.5">Follow UMMIGOLD</a>}
          </div>
          <ul className="no-bar flex snap-x gap-3 overflow-x-auto px-[clamp(1.25rem,4vw,4rem)] md:grid md:grid-cols-5 md:gap-4 md:px-0">
            {social.images.slice(0, 5).map((s, i) => {
              const photo = <Photo path={s.image} alt={s.alt} sizes="(min-width: 768px) 20vw, 60vw" label={false} />;
              const box = cx("settle relative block overflow-hidden bg-linen", i % 2 ? "aspect-[4/5]" : "aspect-square");
              return <li key={i} className="w-[60vw] shrink-0 snap-center self-center md:w-auto">{s.href ? <a href={s.href} rel="noopener" className={box}>{photo}</a> : <div className={box}>{photo}</div>}</li>;
            })}
          </ul>
        </section>
      )}

      <section className="border-t border-beige">
        <div className="wrap grid items-end gap-x-16 gap-y-8 py-16 md:grid-cols-2 md:py-24">
          <div><h2 className="text-d2">{newsletter.title}</h2><p className="mt-3 max-w-md text-stone">{newsletter.text}</p></div>
          <div className="md:justify-self-end md:w-full md:max-w-xl"><Newsletter /></div>
        </div>
      </section>
    </>
  );
}
