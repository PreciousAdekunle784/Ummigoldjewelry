import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/shop/bits";
import { PageHead } from "@/components/ui/page";
import { getCollections, type Collection } from "@/lib/catalog";
import { cx } from "@/lib/cx";

export const metadata: Metadata = { title: "Collections", description: "Rings, necklaces, bracelets and earrings, plus edits of gold, diamonds and gifts.", alternates: { canonical: "/collections" } };

const Tile = ({ c, tall }: { c: Collection; tall?: boolean }) => (
  <Link href={`/collections/${c.slug}`} className="group block">
    <div className={cx("settle relative overflow-hidden bg-linen", tall ? "aspect-[4/5]" : "aspect-[5/4]")}><Photo path={c.image_path} alt="" sizes={tall ? "(min-width: 768px) 25vw, 50vw" : "(min-width: 768px) 33vw, 100vw"} label={false} className="transition-transform duration-[1.4s] ease-silk group-hover:scale-[1.03]" /></div>
    <h3 className="mt-4 text-d3">{c.name}</h3>
    <p className="mt-1.5 max-w-sm text-stone">{c.description}</p>
  </Link>
);

export default async function CollectionsPage() {
  const all = await getCollections();
  const types = all.filter((c) => c.kind === "category"), edits = all.filter((c) => c.kind === "edit");
  return (
    <>
      <PageHead title="Collections" text="Start with where you will wear it, or with what it is made of." crumbs={[["Home", "/"], ["Collections"]]} />
      <section className="wrap pb-20" aria-label="By type"><div className="grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-5 lg:grid-cols-4">{types.map((c) => <Tile key={c.id} c={c} tall />)}</div></section>
      {edits.length > 0 && <section className="bg-linen section-gap"><div className="wrap"><h2 className="mb-12 text-d2">Edits</h2><div className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{edits.map((c) => <Tile key={c.id} c={c} />)}</div></div></section>}
    </>
  );
}
