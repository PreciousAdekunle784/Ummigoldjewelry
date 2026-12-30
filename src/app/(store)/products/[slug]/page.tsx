import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyBar } from "@/components/shop/buy-bar";
import { Photo, Stars } from "@/components/shop/bits";
import { Gallery } from "@/components/shop/gallery";
import { ProductCard } from "@/components/shop/product-card";
import { Purchase } from "@/components/shop/purchase";
import { RecentlyViewed } from "@/components/shop/recent";
import { Fill } from "@/components/motion/fill";
import { Words } from "@/components/motion/words";
import { Fineness } from "@/components/ui/brand";
import { Icon } from "@/components/ui/icons";
import { Crumbs, JsonLd } from "@/components/ui/page";
import { getProduct, getRelated, getSpecFields } from "@/lib/catalog";
import { getContent } from "@/lib/content";
import { env } from "@/lib/env";
import { isSample, mediaUrl } from "@/lib/media";
import { toMajor } from "@/lib/money";
import { fieldsFor, materialLine, specText, specValues } from "@/lib/specs";

type Props = { params: Promise<{ slug: string }> };
// built on first visit, then served from cache until the catalogue changes
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  const title = p.seo_title || p.name, description = p.seo_description || `${p.tagline} ${materialLine(p)}${p.weight_grams ? `, ${p.weight_grams} g` : ""}.`;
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
  const [related, { product: notes, notices, store }, allFields] = await Promise.all([getRelated(p), getContent(), getSpecFields()]);
  const category = p.collections.find((c) => c.kind === "category");
  const rating = p.reviews.length ? p.reviews.reduce((n, r) => n + r.rating, 0) / p.reviews.length : 0;
  const prices = p.variants.map((v) => v.price ?? p.price);
  // only the specifications this department uses, and only the ones filled in
  const fields = fieldsFor(p.department?.spec_keys, allFields).map((f) => ({ ...f, values: specValues(p, f.key) })).filter((f) => f.values.length);
  const facts = fields.filter((f) => f.is_highlight), details = fields.filter((f) => !f.is_highlight);
  const marks = Object.entries(p.marks);
  const rows = [...details.map((f) => ({ label: f.label, value: f.values.map((v) => specText(f, v)).join(", ") })), ...p.specs];
  const close = p.images[2] ?? p.images[1];
  const photos = p.images.filter((i) => !isSample(i.path));

  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description || p.tagline, ...(p.metal && { material: materialLine(p) }), ...(p.department && { category: p.department.name }), brand: { "@type": "Brand", name: "UMMIGOLD JEWELRY" },
        ...(photos.length && { image: photos.map((i) => new URL(mediaUrl(i.path), env.siteUrl).href) }),
        ...(prices.length && { offers: { "@type": "AggregateOffer", priceCurrency: store.currency, lowPrice: toMajor(Math.min(...prices), store.currency), highPrice: toMajor(Math.max(...prices), store.currency), offerCount: prices.length, availability: `https://schema.org/${p.variants.some((v) => v.stock > 0) ? "InStock" : "OutOfStock"}` } }),
        ...(rating && { aggregateRating: { "@type": "AggregateRating", ratingValue: rating.toFixed(1), reviewCount: p.reviews.length } }),
      }} />
      <section data-piece className="grid lg:grid-cols-[1.45fr_1fr]">
        <div className="lg:sticky lg:top-[4.25rem] lg:h-[calc(100svh-4.25rem)] lg:min-h-[34rem] lg:self-start"><Gallery images={p.images} name={p.name} /></div>
        <div className="px-[clamp(1.25rem,4vw,4.5rem)] pb-20 pt-7 lg:pt-9">
          <Crumbs items={[["Home", "/"], ...(category ? [[category.name, `/collections/${category.slug}`] as [string, string]] : [["Shop", "/shop"] as [string, string]]), [p.name]]} />
          <h1 className="mt-8 text-[clamp(3rem,5.6vw,6rem)] leading-[0.92] lg:mt-14"><Words text={p.name} /></h1>
          <p className="mt-5 text-lg text-stone">{p.tagline}</p>
          {rating > 0 && <a href="#reviews" className="mt-4 inline-flex items-center gap-2.5 text-sm"><Stars rating={rating} />{p.reviews.length} {p.reviews.length === 1 ? "review" : "reviews"}</a>}
          {facts.length > 0 && <dl className="my-7 flex flex-wrap gap-x-10 gap-y-4 border-y border-beige py-5">{facts.map((f) => <div key={f.key}><dt className="mb-1.5 text-sm text-stone">{f.label}</dt>
            <dd className="flex min-h-7 flex-wrap items-center gap-x-4 gap-y-1.5">{f.type === "purity" ? f.values.map((v) => <span key={v} className="inline-flex items-center gap-2">{v}<Fineness value={p.marks[v]} className="text-sm" /></span>) : f.values.map((v) => specText(f, v)).join(", ")}</dd></div>)}</dl>}
          <div id="buy"><Purchase product={p} /></div>
          <ul className="mt-9 space-y-3 bg-linen p-5 text-[0.9375rem]">
            <li className="flex gap-3.5"><Icon name="truck" className="mt-0.5 size-5 shrink-0" /><span>{notes.delivery} <Link href="/policies/shipping" className="underline underline-offset-4">Delivery details</Link></span></li>
            <li className="flex gap-3.5"><Icon name="back" className="mt-0.5 size-5 shrink-0" /><span>{notices.faulty} <Link href="/policies/returns" className="underline underline-offset-4">Returns policy</Link> or <Link href="/contact?subject=Faulty%20item" className="underline underline-offset-4">report a faulty item</Link></span></li>
            <li className="flex gap-3.5"><Icon name="lock" className="mt-0.5 size-5 shrink-0" /><span>Checkout is encrypted, and we never see your card number.</span></li>
          </ul>
          <div className="mt-8 border-t border-beige">
            {rows.length > 0 && <Section title="Specifications" open><dl>{rows.map((s) => <div key={s.label} className="flex justify-between gap-6 border-t border-beige/70 py-2.5 first:border-0 first:pt-0"><dt className="text-stone">{s.label}</dt><dd className="text-right text-charcoal">{s.value}</dd></div>)}</dl></Section>}
            {p.care && <Section title="Care"><p>{p.care}</p></Section>}
            {p.images.some((i) => isSample(i.path)) && <p className="py-5 text-sm text-stone">The pictures on this page are sample renderings, not photographs of the real thing.</p>}
            {marks.length > 0 && <Section title="What the numbers mean"><p>Fineness is the share of pure gold in the metal, in parts per thousand. {marks.map(([k, n]) => `${k} gold is stamped ${n}: ${Number(n) / 10}% of it is pure gold.`).join(" ")}{p.diamond_carat ? " Carat (ct) is something else: it is the weight of the diamonds." : ""}</p></Section>}
          </div>
        </div>
      </section>
      {p.description && (
        <section aria-labelledby="about-piece" className="relative overflow-hidden bg-night text-ivory">
          <div className="grid items-stretch md:grid-cols-2">
            {close && <div className="relative min-h-[26rem] overflow-hidden md:min-h-svh" data-reveal="mask"><div className="absolute inset-0 overflow-hidden bg-linen"><div data-parallax="5" className="absolute -inset-y-[8%] inset-x-0"><Photo path={close.path} alt={close.alt} sizes="(min-width: 768px) 50vw, 100vw" /></div></div></div>}
            <div className="flex flex-col justify-center px-[clamp(1.25rem,6vw,7rem)] py-20"><h2 id="about-piece" className="mb-7 font-sans text-base text-champagne">Description</h2><Fill text={p.description} className="display text-[clamp(1.625rem,2.5vw,2.625rem)] leading-[1.18]" /></div>
          </div>
        </section>
      )}
      <section id="reviews" className="wrap py-20 md:py-28">
        <h2 className="text-d2"><Words text="Reviews" /></h2>
        {p.reviews.length ? (
          <ul className="mt-8 grid gap-10 md:grid-cols-2 lg:grid-cols-3">{p.reviews.slice(0, 9).map((r) => <li key={r.id}><Stars rating={r.rating} /><p className="mt-3">{r.body}</p><p className="mt-3 text-sm text-stone">{r.author_name}, verified purchase</p></li>)}</ul>
        ) : <p className="mt-3 max-w-lg text-stone">No reviews yet. Customers can review this from their account once it has been delivered.</p>}
      </section>
      {related.length > 0 && <section className="bg-linen section-gap"><div className="wrap"><h2 className="mb-12 text-d1"><Words text="Goes well with" /></h2><div className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-5 lg:grid-cols-4">{related.map((r, i) => <div key={r.id} className={i % 2 ? "lg:pt-20" : ""}><ProductCard product={r} /></div>)}</div></div></section>}
      <div className="pt-[clamp(3rem,6vw,6rem)]"><RecentlyViewed slug={p.slug} /></div>
      <BuyBar product={p} />
    </>
  );
}
