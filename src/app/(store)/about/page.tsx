import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/shop/bits";
import { getContent } from "@/lib/content";
import { cx } from "@/lib/cx";
export async function generateMetadata(): Promise<Metadata> {
  const { about } = await getContent();
  return { title: "About us", description: about.intro, alternates: { canonical: "/about" } };
}
export default async function AboutPage() {
  const { about } = await getContent();
  return (
    <>
      <section className="wrap grid gap-x-16 gap-y-8 pb-14 pt-14 md:grid-cols-[1.5fr_1fr] md:items-end md:pb-20 md:pt-24"><h1 className="text-d1">{about.title}</h1><p className="text-lg text-stone md:pb-3">{about.intro}</p></section>
      <div className="settle relative aspect-[4/5] overflow-hidden bg-linen md:aspect-[21/9]"><Photo path={about.image} alt="" sizes="100vw" priority label={false} /></div>
      <div className="wrap section-gap space-y-[clamp(4.5rem,9vw,9rem)]">
        {about.sections.map((s, i) => (
          <section key={s.title} className="grid items-center gap-x-[clamp(2rem,7vw,8rem)] gap-y-8 md:grid-cols-12">
            <div className={cx("settle relative aspect-[4/5] overflow-hidden bg-linen", i % 2 ? "md:order-2 md:col-span-5 md:col-start-8" : "md:col-span-6")}><Photo path={s.image} alt="" sizes="(min-width: 768px) 48vw, 100vw" label={false} /></div>
            <div className={cx("max-w-lg", i % 2 ? "md:col-span-6" : "md:col-span-5")}><h2 className="text-d2">{s.title}</h2><p className="mt-6 whitespace-pre-line text-lg text-[#4a443d]">{s.text}</p></div>
          </section>
        ))}
      </div>
      <section className="bg-linen"><div className="wrap flex flex-wrap items-center justify-between gap-8 py-16 md:py-24"><h2 className="max-w-[12em] text-d2">Find the piece they will ask you about</h2><Link href="/shop" className="btn">Shop all jewellery</Link></div></section>
    </>
  );
}
