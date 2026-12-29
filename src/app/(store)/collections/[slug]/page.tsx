import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Photo } from "@/components/shop/bits";
import { ListingPage, type Search } from "@/components/shop/listing-page";
import { Crumbs } from "@/components/ui/page";
import { getCollections } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Search> };
const find = async (slug: string) => (await getCollections()).find((c) => c.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await find((await params).slug);
  return c ? { title: c.name, description: c.description, alternates: { canonical: `/collections/${c.slug}` } } : {};
}
export default async function CollectionPage({ params, searchParams }: Props) {
  const c = await find((await params).slug);
  if (!c) notFound();
  return (
    <>
      <div className="mb-12 grid bg-linen md:grid-cols-2">
        <div className="flex flex-col justify-between gap-12 px-[clamp(1.25rem,4vw,4rem)] pb-12 pt-8 md:min-h-[26rem]">
          <Crumbs items={[["Home", "/"], ["Collections", "/collections"], [c.name]]} />
          <div><h1 className="text-d2">{c.name}</h1><p className="mt-4 max-w-md text-lg text-stone">{c.description}</p></div>
        </div>
        <div className="relative min-h-64 overflow-hidden"><Photo path={c.image_path} alt="" sizes="(min-width: 768px) 50vw, 100vw" priority label={false} /></div>
      </div>
      <ListingPage search={await searchParams} within={c} />
    </>
  );
}
