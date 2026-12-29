"use client";
import Link from "next/link";
import { useRef } from "react";
import { Icon } from "../ui/icons";

/** A row that scrolls sideways by touch, trackpad, keyboard or the arrow buttons. */
export function Rail({ title, href, label, children }: { title: string; href?: string; label?: string; children: React.ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const move = (dir: number) => list.current?.scrollBy({ left: dir * list.current.clientWidth * 0.7, behavior: "smooth" });
  const b = "grid size-11 place-items-center border border-charcoal transition-colors hover:bg-charcoal hover:text-ivory";
  return (
    <>
      <div className="wrap mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 md:mb-14">
        <h2 className="text-d2">{title}</h2>
        <div className="flex items-center gap-6">
          {href && <Link href={href} className="link">{label}</Link>}
          <div className="hidden gap-2 md:flex">
            <button type="button" className={b} onClick={() => move(-1)} aria-label="Scroll back"><Icon name="left" className="size-4" /></button>
            <button type="button" className={b} onClick={() => move(1)} aria-label="Scroll forward"><Icon name="right" className="size-4" /></button>
          </div>
        </div>
      </div>
      <ul ref={list} tabIndex={0} aria-label={title} className="no-bar flex snap-x gap-3 overflow-x-auto px-[clamp(1.25rem,4vw,4rem)] [scroll-padding-inline:clamp(1.25rem,4vw,4rem)] md:gap-5 2xl:px-[max(4rem,calc((100vw-94rem)/2+4rem))]">{children}</ul>
    </>
  );
}
