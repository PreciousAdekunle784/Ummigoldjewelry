"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Collection } from "@/lib/catalog";
import { cx } from "@/lib/cx";
import { Layers } from "../motion/layers";
import { Words } from "../motion/words";
import { Photo } from "../shop/bits";
import { Icon } from "../ui/icons";

/** The names scroll; one tall picture beside them keeps changing to match. On phones each name brings its own picture. */
export function CollectionIndex({ collections, live }: { collections: Collection[]; live: string[] }) {
  const [at, setAt] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const o = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAt(Number((e.target as HTMLElement).dataset.i))), { rootMargin: "-50% 0px -50% 0px" });
    [...list.current!.children].forEach((li) => o.observe(li));
    return () => o.disconnect();
  }, []);
  return (
    <section aria-labelledby="by-type" className="relative bg-ivory">
      <h2 id="by-type" className="wrap pb-6 font-sans text-lg text-stone md:pb-0">Shop by type</h2>
      <div className="md:grid md:grid-cols-[1.05fr_1fr]">
        <ol ref={list} className="md:py-[18svh]">
          {collections.map((c, i) => (
            <li key={c.id} data-i={i} className="group relative md:flex md:min-h-[58svh] md:items-center" data-cursor="Shop">
              <div className="relative overflow-hidden bg-linen max-md:aspect-[4/5] md:hidden" data-reveal="mask"><div className="absolute inset-0"><Photo path={c.image_path} alt="" sizes="100vw" labelTop /></div></div>
              <div className={cx("wrap transition-opacity duration-700 max-md:relative max-md:z-10 max-md:-mt-[0.62em] max-md:pb-14 max-md:leading-none md:pr-6", i !== at && "md:opacity-25")}>
                <h3 className={cx("leading-[0.86]", c.name.length > 10 ? "max-md:text-[16.5vw]" : "max-md:text-[21vw]", "md:[font-size:var(--size)]")} style={{ "--size": c.name.length > 10 ? "clamp(3.5rem, 8.2vw, 9rem)" : "clamp(4rem, 10.4vw, 11.5rem)" } as React.CSSProperties}><Link href={`/collections/${c.slug}`} className="after:absolute after:inset-0"><Words text={c.name} /></Link></h3>
                <p className="mt-4 flex max-w-md items-start justify-between gap-6 text-lg leading-snug text-stone md:mt-7"><span>{c.description}{!live.includes(c.slug) && <span className="mt-1.5 block text-base text-bronze">Arriving soon</span>}</span><Icon name="right" className="mt-0.5 size-6 shrink-0 text-charcoal transition-transform duration-700 ease-out group-hover:translate-x-3" /></p>
              </div>
            </li>
          ))}
        </ol>
        <div className="hidden md:block"><div className="sticky top-0 h-svh overflow-hidden bg-linen" aria-hidden>
          <Layers at={at}>{collections.map((c) => <Photo key={c.id} path={c.image_path} alt="" sizes="50vw" />)}</Layers>
        </div></div>
      </div>
    </section>
  );
}
