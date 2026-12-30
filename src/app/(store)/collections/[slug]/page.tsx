import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Words } from "@/components/motion/words";
import { Photo } from "@/components/shop/bits";
import { ListingPage, type Search } from "@/components/shop/listing-page";
import { Crumbs } from "@/components/ui/page";
import { getCollections, getLive } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Search> };
const find = async (slug: string) => (await getCollections()).find((c) => c.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await find((await params).slug);
  return c ? { title: c.name, description: c.description, alternates: { canonical: `/collections/${c.slug}` } } : {};
}
export default async function CollectionPage({ params, searchParams }: Props) {
  const c = await find((await params).slug);
  if (!c) notFound();
  const [all, live] = await Promise.all([getCollections(), getLive()]);
  const parent = all.find((x) => x.id === c.parent_id), beside = all.filter((x) => x.parent_id && x.parent_id === (c.parent_id ?? c.id));
  return (
    <>
      <section className="relative mb-14 grid overflow-hidden md:mb-20 md:min-h-[min(82svh,54rem)] md:grid-cols-[1fr_1.15fr]">
        <div className="relative z-10 flex flex-col justify-between gap-12 pt-8 [padding-inline:clamp(1.25rem,4vw,4rem)] md:order-1 md:pb-10">
          <Crumbs items={[["Home", "/"], parent ? [parent.name, `/collections/${parent.slug}`] : ["Collections", "/collections"], [c.name]]} />
          <div className="max-md:order-first max-md:pt-4">
            <h1 className={c.name.length > 10 ? "text-d1" : "text-d0"}><Words text={c.name} /></h1>
            <p className="mt-6 max-w-sm text-lg text-stone" data-reveal="up">{c.description}</p>
            {beside.length > 1 && <nav aria-label={parent?.name ?? c.name} className="mt-8" data-reveal="up"><ul className="flex max-w-md flex-wrap gap-x-6 gap-y-2">{beside.map((x) => <li key={x.id}>{x.id === c.id ? <span aria-current="page" className="text-bronze">{x.name}</span> : <Link href={`/collections/${x.slug}`} className={live.includes(x.slug) ? "link" : "text-stone hover:text-charcoal"}>{x.name}</Link>}</li>)}</ul></nav>}
          </div>
        </div>
        <div className="relative min-h-[24rem] overflow-hidden max-md:mt-10 md:order-2" data-reveal="mask"><div className="absolute inset-0 overflow-hidden bg-linen"><div data-parallax="5" className="absolute -inset-y-[8%] inset-x-0"><Photo path={c.image_path} alt="" sizes="(min-width: 768px) 54vw, 100vw" priority /></div></div></div>
      </section>
      <ListingPage search={await searchParams} within={c} />
    </>
  );
}
