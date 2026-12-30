import type { Metadata } from "next";
import Link from "next/link";
import { Words } from "@/components/motion/words";
import { Photo } from "@/components/shop/bits";
import { PageHead } from "@/components/ui/page";
import { getCollections, type Collection } from "@/lib/catalog";
import { cx } from "@/lib/cx";

export const metadata: Metadata = { title: "Collections", description: "Rings, necklaces, bracelets and earrings, plus edits of gold, diamonds and gifts.", alternates: { canonical: "/collections" } };

// sizes and offsets that repeat every five, so the page walks from side to side
const WALL = ["md:col-span-7", "md:col-span-4 md:col-start-9 md:mt-[14vw]", "md:col-span-5 md:col-start-2", "md:col-span-5 md:col-start-8 md:mt-[9vw]", "md:col-span-8 md:col-start-3"];
const SHAPE = ["aspect-[5/6] md:aspect-[6/5]", "aspect-[4/5]", "aspect-[4/5]", "aspect-square", "aspect-[5/6] md:aspect-[16/9]"];

const Tile = ({ c, i }: { c: Collection; i: number }) => (
  <Link href={`/collections/${c.slug}`} data-cursor="Open" className={cx("group block", WALL[i % 5])}>
    <div className={cx("relative overflow-hidden", SHAPE[i % 5])} data-reveal="mask"><div className="absolute inset-0 overflow-hidden bg-linen"><div data-parallax="5" className="absolute -inset-y-[8%] inset-x-0"><Photo path={c.image_path} alt="" labelTop sizes="(min-width: 768px) 60vw, 100vw" className="transition-transform duration-[1.6s] ease-out group-hover:scale-105" /></div></div></div>
    <h2 className={cx("relative z-10 -mt-[0.42em] leading-[0.9] transition-transform duration-900 ease-out group-hover:translate-x-4", i >= 4 ? "text-[clamp(3rem,6vw,6.5rem)]" : i % 5 === 1 ? "text-[clamp(4rem,7.4vw,8rem)]" : "text-[clamp(4rem,9vw,10rem)]")}><Words text={c.name} /></h2>
    <p className="mt-4 max-w-sm text-lg text-stone">{c.description}</p>
  </Link>
);

export default async function CollectionsPage() {
  const all = await getCollections();
  const types = all.filter((c) => c.kind === "category"), edits = all.filter((c) => c.kind === "edit");
  return (
    <>
      <PageHead title="Collections" text="Start with where you will wear it, or with what it is made of." crumbs={[["Home", "/"], ["Collections"]]} />
      <section className="wrap grid gap-x-6 gap-y-16 pb-[clamp(8rem,14vw,14rem)] md:grid-cols-12 md:gap-y-[7vw]">
        {[...types, ...edits].map((c, i) => <Tile key={c.id} c={c} i={i} />)}
      </section>
    </>
  );
}
