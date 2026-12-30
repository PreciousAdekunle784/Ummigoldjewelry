"use client";
import Link from "next/link";
import { useRef } from "react";
import { Words } from "../motion/words";
import { Icon } from "../ui/icons";

/** A row that scrolls sideways by touch, trackpad, keyboard or the arrow buttons. */
export function Rail({ title, href, label, children }: { title: string; href?: string; label?: string; children: React.ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const move = (dir: number) => list.current?.scrollBy({ left: dir * list.current.clientWidth * 0.7, behavior: "smooth" });
  // dragging with a mouse, the way a finger already works; a real drag never counts as a click
  const hold = useRef<{ x: number; from: number; moved: boolean } | null>(null);
  const drag = {
    onPointerDown: (e: React.PointerEvent) => { if (e.pointerType === "mouse" && !e.button) hold.current = { x: e.clientX, from: list.current!.scrollLeft, moved: false }; },
    onPointerMove: (e: React.PointerEvent) => {
      const h = hold.current, el = list.current!;
      if (!h || !(e.buttons & 1)) return;
      if (!h.moved && Math.abs(e.clientX - h.x) < 6) return;
      if (!h.moved) { h.moved = true; el.setPointerCapture(e.pointerId); el.style.scrollSnapType = "none"; }
      el.scrollLeft = h.from - (e.clientX - h.x) * 1.4;
    },
    onPointerUp: () => { if (list.current) list.current.style.scrollSnapType = ""; if (hold.current?.moved) setTimeout(() => { hold.current = null; }); else hold.current = null; },
    onClickCapture: (e: React.MouseEvent) => { if (hold.current?.moved) { e.preventDefault(); e.stopPropagation(); } },
    onDragStart: (e: React.DragEvent) => e.preventDefault(),
  };
  const b = "grid size-11 place-items-center border border-charcoal transition-colors hover:bg-charcoal hover:text-ivory";
  return (
    <>
      <div className="wrap mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 md:mb-14">
        <h2 className="text-d1"><Words text={title} /></h2>
        <div className="flex items-center gap-6">
          {href && <Link href={href} className="link">{label}</Link>}
          <div className="hidden gap-2 md:flex">
            <button type="button" className={b} onClick={() => move(-1)} aria-label="Scroll back"><Icon name="left" className="size-4" /></button>
            <button type="button" className={b} onClick={() => move(1)} aria-label="Scroll forward"><Icon name="right" className="size-4" /></button>
          </div>
        </div>
      </div>
      <ul ref={list} {...drag} tabIndex={0} data-cursor="Drag" aria-label={title} className="no-bar flex cursor-grab snap-x active:cursor-grabbing gap-3 overflow-x-auto px-[clamp(1.25rem,4vw,4rem)] [scroll-padding-inline:clamp(1.25rem,4vw,4rem)] md:gap-5 2xl:px-[max(4rem,calc((100vw-94rem)/2+4rem))]">{children}</ul>
    </>
  );
}
