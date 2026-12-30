import type { Metadata } from "next";
import Link from "next/link";
import { Fill } from "@/components/motion/fill";
import { Arc, Words } from "@/components/motion/words";
import { Photo } from "@/components/shop/bits";
import { getContent } from "@/lib/content";
import { cx } from "@/lib/cx";
import { isSample } from "@/lib/media";
import { PageCover } from "@/components/ui/page";
export async function generateMetadata(): Promise<Metadata> {
  const { about } = await getContent();
  return { title: "About us", description: about.intro, alternates: { canonical: "/about" } };
}
export default async function AboutPage() {
  const { about } = await getContent();
  return (
    <>
      <PageCover title={about.title} text={about.intro} sample={isSample(about.image)}><Photo path={about.image} alt="" sizes="100vw" priority label={false} /></PageCover>
      {about.sections.map((x, i) => (
        <section key={x.title} className={cx("relative", i % 2 ? "bg-night text-ivory" : "bg-ivory", i > 0 && "z-[1]")}>
          {i > 0 && <Arc />}
          <div className="wrap grid items-center gap-x-[clamp(2rem,7vw,8rem)] gap-y-10 py-[clamp(5rem,11vw,12rem)] md:grid-cols-12">
            <h2 className={cx("relative z-10 text-d0 md:col-span-12", i % 2 === 1 && "md:text-right")}><Words text={x.title} /></h2>
            <div className={cx("relative aspect-[4/5] overflow-hidden", i % 2 ? "md:order-2 md:col-span-5 md:col-start-8 md:-mt-[5vw]" : "md:col-span-6 md:-mt-[4vw]")} data-reveal="mask"><div className="absolute inset-0 overflow-hidden bg-linen"><div data-parallax="6" className="absolute -inset-y-[9%] inset-x-0"><Photo path={x.image} alt="" sizes="(min-width: 768px) 48vw, 100vw" /></div></div></div>
            <div className={i % 2 ? "md:col-span-6" : "md:col-span-5"}><Fill text={x.text} className="display text-[clamp(1.625rem,2.5vw,2.625rem)] leading-[1.18]" /></div>
          </div>
        </section>
      ))}
      <section className="wrap pb-[clamp(8rem,16vw,16rem)] pt-10 text-center"><h2 className="mx-auto max-w-[9em] text-d1"><Words text="Find the piece they will ask you about" /></h2><Link href="/shop" className="btn mt-10" data-magnetic>Shop all jewellery</Link></section>
    </>
  );
}
