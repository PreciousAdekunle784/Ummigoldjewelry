import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyBar } from "@/components/shop/buy-bar";
import { Stars } from "@/components/shop/bits";
import { Gallery } from "@/components/shop/gallery";
import { ProductCard } from "@/components/shop/product-card";
import { Purchase } from "@/components/shop/purchase";
import { RecentlyViewed } from "@/components/shop/recent";
import { Fineness } from "@/components/ui/brand";
import { Icon } from "@/components/ui/icons";
import { Crumbs, JsonLd } from "@/components/ui/page";
import { getProduct, getRelated } from "@/lib/catalog";
import { getContent } from "@/lib/content";
import { env } from "@/lib/env";
import { isSample, mediaUrl } from "@/lib/media";
import { toMajor } from "@/lib/money";

type Props = { params: Promise<{ slug: string }> };
// built on first visit, then served from cache until the catalogue changes
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  const title = p.seo_title || p.name, description = p.seo_description || `${p.tagline} ${p.metal}${p.weight_grams ? `, ${p.weight_grams} g` : ""}.`;
  return { title, description, alternates: { canonical: `/products/${p.slug}` }, openGraph: { title, description, ...(p.images[0] && { images: [mediaUrl(p.images[0].path)] }) } };
}

const Section = ({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) => (
  <details open={open} className="group border-b border-beige">
    <summary className="flex items-center justify-between py-5 font-medium">{title}<Icon name="chevron" className="size-4 transition-transform duration-300 group-open:rotate-180" /></summary>
    <div className="pb-6 text-[#4a443d]">{children}</div>
  </details>
);

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [related, { product: notes, store }] = await Promise.all([getRelated(p), getContent()]);
  const category = p.collections.find((c) => c.kind === "category");
  const rating = p.reviews.length ? p.reviews.reduce((n, r) => n + r.rating, 0) / p.reviews.length : 0;
  const prices = p.variants.map((v) => v.price ?? p.price);
  const facts: [string, React.ReactNode][] = [
    ...(p.fineness ? [["Fineness", <Fineness key="f" value={p.fineness} className="text-base" />] as [string, React.ReactNode]] : []),
    ...(p.metal ? [["Metal", p.metal] as [string, string]] : []),
    ...(p.weight_grams ? [["Weight", `${p.weight_grams} g`] as [string, string]] : []),
  ];
  const photos = p.images.filter((i) => !isSample(i.path));

  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description || p.tagline, material: p.metal, brand: { "@type": "Brand", name: "UMMIGOLD JEWELRY" },
        ...(photos.length && { image: photos.map((i) => new URL(mediaUrl(i.path), env.siteUrl).href) }),
        ...(prices.length && { offers: { "@type": "AggregateOffer", priceCurrency: store.currency, lowPrice: toMajor(Math.min(...prices), store.currency), highPrice: toMajor(Math.max(...prices), store.currency), offerCount: prices.length, availability: `https://schema.org/${p.variants.some((v) => v.stock > 0) ? "InStock" : "OutOfStock"}` } }),
        ...(rating && { aggregateRating: { "@type": "AggregateRating", ratingValue: rating.toFixed(1), reviewCount: p.reviews.length } }),
      }} />
      <div className="wrap pb-6 pt-8"><Crumbs items={[["Home", "/"], ...(category ? [[category.name, `/collections/${category.slug}`] as [string, string]] : [["Shop", "/shop"] as [string, string]]), [p.name]]} /></div>
      <section className="wrap grid gap-x-[clamp(2rem,5vw,5.5rem)] gap-y-10 pb-20 lg:grid-cols-[1.35fr_1fr]">
        <div className="lg:sticky lg:top-28 lg:self-start"><Gallery images={p.images} name={p.name} />
          {p.images.some((i) => isSample(i.path)) && <p className="mt-4 text-sm text-stone">These are sample renderings, not photographs of the finished piece.</p>}</div>
        <div className="max-w-xl">
          <h1 className="text-d2">{p.name}</h1>
          <p className="mt-3 text-lg text-stone">{p.tagline}</p>
          {rating > 0 && <a href="#reviews" className="mt-4 inline-flex items-center gap-2.5 text-sm"><Stars rating={rating} />{p.reviews.length} {p.reviews.length === 1 ? "review" : "reviews"}</a>}
          {facts.length > 0 && <dl className="my-7 flex flex-wrap gap-x-10 gap-y-4 border-y border-beige py-5">{facts.map(([k, v]) => <div key={k}><dt className="mb-1.5 text-sm text-stone">{k}</dt><dd className="flex min-h-7 items-center">{v}</dd></div>)}</dl>}
          <div id="buy"><Purchase product={p} /></div>
          <ul className="mt-9 space-y-3 bg-linen p-5 text-[0.9375rem]">
            <li className="flex gap-3.5"><Icon name="truck" className="mt-0.5 size-5 shrink-0" /><span>{notes.delivery} <Link href="/policies/shipping" className="underline underline-offset-4">Delivery details</Link></span></li>
            <li className="flex gap-3.5"><Icon name="back" className="mt-0.5 size-5 shrink-0" /><span>{notes.returns} <Link href="/policies/returns" className="underline underline-offset-4">Returns policy</Link></span></li>
            <li className="flex gap-3.5"><Icon name="lock" className="mt-0.5 size-5 shrink-0" /><span>Checkout is encrypted, and we never see your card number.</span></li>
          </ul>
          <div className="mt-8 border-t border-beige">
            {p.description && <Section title="Description" open><p className="whitespace-pre-line">{p.description}</p></Section>}
            {p.specs.length > 0 && <Section title="Specifications" open><dl>{p.specs.map((s) => <div key={s.label} className="flex justify-between gap-6 border-t border-beige/70 py-2.5 first:border-0 first:pt-0"><dt className="text-stone">{s.label}</dt><dd className="text-right text-charcoal">{s.value}</dd></div>)}</dl></Section>}
            {p.care && <Section title="Care"><p>{p.care}</p></Section>}
            {p.fineness && <Section title="What the numbers mean"><p>Fineness is the share of pure gold in the metal, in parts per thousand. {p.fineness} means {Number(p.fineness) / 10}% of this alloy is gold. The rest is there for strength and colour.</p></Section>}
          </div>
        </div>
      </section>
      <section id="reviews" className="wrap border-t border-beige py-16 md:py-20">
        <h2 className="text-d3">Reviews</h2>
        {p.reviews.length ? (
          <ul className="mt-8 grid gap-10 md:grid-cols-2 lg:grid-cols-3">{p.reviews.slice(0, 9).map((r) => <li key={r.id}><Stars rating={r.rating} /><p className="mt-3">{r.body}</p><p className="mt-3 text-sm text-stone">{r.author_name}, verified purchase</p></li>)}</ul>
        ) : <p className="mt-3 max-w-lg text-stone">No reviews yet. Customers can review this piece from their account once it has been delivered.</p>}
      </section>
      {related.length > 0 && <section className="bg-linen section-gap"><div className="wrap"><h2 className="mb-10 text-d2">Goes well with</h2><div className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-5 lg:grid-cols-4">{related.map((r) => <ProductCard key={r.id} product={r} />)}</div></div></section>}
      <div className="pt-[clamp(3rem,6vw,6rem)]"><RecentlyViewed slug={p.slug} /></div>
      <BuyBar product={p} />
    </>
  );
}
