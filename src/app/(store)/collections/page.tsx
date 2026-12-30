import type { Metadata } from "next";
import Link from "next/link";
import { Arc, Words } from "@/components/motion/words";
import { Photo } from "@/components/shop/bits";
import { PageHead } from "@/components/ui/page";
import { getCollections, getLive, type Collection } from "@/lib/catalog";
import { cx } from "@/lib/cx";

export const metadata: Metadata = { title: "Collections", description: "Jewellery, bags and wristwatches by category, plus edits of gold, diamonds and gifts.", alternates: { canonical: "/collections" } };

// sizes and offsets that repeat every five, so the page walks from side to side
const WALL = ["md:col-span-7", "md:col-span-4 md:col-start-9 md:mt-[14vw]", "md:col-span-5 md:col-start-2", "md:col-span-5 md:col-start-8 md:mt-[9vw]", "md:col-span-8 md:col-start-3"];
const SHAPE = ["aspect-[5/6] md:aspect-[6/5]", "aspect-[4/5]", "aspect-[4/5]", "aspect-square", "aspect-[5/6] md:aspect-[16/9]"];

const Tile = ({ c, i, soon, alone }: { c: Collection; i: number; soon: boolean; alone?: boolean }) => (
  <Link href={`/collections/${c.slug}`} data-cursor="Open" className={cx("group block", alone ? "md:col-span-8 md:col-start-5" : WALL[i % 5])}>
    <div className={cx("relative overflow-hidden", SHAPE[i % 5])} data-reveal="mask"><div className="absolute inset-0 overflow-hidden bg-linen"><div data-parallax="5" className="absolute -inset-y-[8%] inset-x-0"><Photo path={c.image_path} alt="" labelTop sizes="(min-width: 768px) 60vw, 100vw" className="transition-transform duration-[1.6s] ease-out group-hover:scale-105" /></div></div></div>
    <h3 className={cx("relative z-10 -mt-[0.42em] leading-[0.9] transition-transform duration-900 ease-out group-hover:translate-x-4", c.name.length > 11 ? "text-[clamp(3rem,5.6vw,6rem)]" : "text-[clamp(3.5rem,7.4vw,8rem)]")}><Words text={c.name} /></h3>
    <p className="mt-4 max-w-sm text-lg text-stone">{c.description}{soon && <span className="block text-base text-bronze">Arriving soon</span>}</p>
  </Link>
);

export default async function CollectionsPage() {
  const [all, live] = await Promise.all([getCollections(), getLive()]);
  const departments = all.filter((c) => c.kind === "category" && !c.parent_id), edits = all.filter((c) => c.kind === "edit");
  const soon = (c: Collection) => c.kind === "category" && !live.includes(c.slug);
  const grid = "wrap grid gap-x-6 gap-y-16 md:grid-cols-12 md:gap-y-[7vw]";
  return (
    <>
      <PageHead title="Collections" text="Gold first, and now what you carry and what you keep time by." crumbs={[["Home", "/"], ["Collections"]]} />
      <nav aria-label="Departments" className="wrap pb-14 md:pb-24"><ul className="flex flex-wrap gap-x-9 gap-y-3 border-t border-beige pt-5">{[...departments.map((d) => [d.name, `#${d.slug}`]), ...(edits.length ? [["Edits", "#edits"]] : [])].map(([l, h]) => <li key={h}><a href={h} className="link text-lg">{l}</a></li>)}</ul></nav>
      {departments.map((d) => {
        const inside = all.filter((c) => c.parent_id === d.id);
        return (
          <section key={d.id} id={d.slug} aria-label={d.name} className="scroll-mt-24 pb-[clamp(7rem,13vw,13rem)]">
            <div className="wrap mb-12 md:mb-[6vw]">
              <h2 className="text-d0"><Link href={`/collections/${d.slug}`}><Words text={d.name} /></Link></h2>
              <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-4"><p className="max-w-md text-lg text-stone">{d.description}</p><Link href={`/collections/${d.slug}`} className="link text-lg">{soon(d) ? "Arriving soon" : `All ${d.name.toLowerCase()}`}</Link></div>
            </div>
            <div className={grid}>{(inside.length ? inside : [d]).map((c, i) => <Tile key={c.id} c={c} i={i} soon={soon(c)} alone={inside.length < 2} />)}</div>
          </section>
        );
      })}
      {edits.length > 0 && (
        <section id="edits" aria-label="Edits" className="relative scroll-mt-24 bg-linen pb-[clamp(10rem,16vw,17rem)] pt-[clamp(2rem,5vw,5rem)]"><Arc />
          <div className="wrap"><h2 className="mb-10 text-d1 md:mb-16"><Words text="Edits" /></h2>
            <ul>{edits.map((c) => (
              <li key={c.id} data-reveal="rule" className="rule group before:bg-[#cdbfaa]"><Link href={`/collections/${c.slug}`} data-cursor="Open" className="grid items-center gap-x-8 gap-y-2 py-6 md:grid-cols-[1.5fr_1fr_9rem]">
                <h3 className="text-[clamp(2.25rem,4.4vw,4.5rem)] leading-none transition-transform duration-700 ease-out md:group-hover:translate-x-6">{c.name}</h3><p className="max-w-xs text-stone">{c.description}</p>
                <span className="relative block aspect-[5/4] overflow-hidden bg-beige max-md:hidden"><Photo path={c.image_path} alt="" sizes="9rem" label={false} className="transition-transform duration-[1.2s] ease-out group-hover:scale-110" /></span></Link></li>
            ))}</ul></div>
        </section>
      )}
    </>
  );
}
