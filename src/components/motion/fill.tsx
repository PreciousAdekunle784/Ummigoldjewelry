"use client";
import { useRef } from "react";
import { cx } from "@/lib/cx";
import { useScene } from "./scene";

/** Text that fills with ink at the pace you read it. */
export function Fill({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useScene(ref, (el, { gsap }) => {
    gsap.fromTo(el.querySelectorAll("[data-w]"), { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 55%", scrub: 0.5 } });
  });
  return (
    <div ref={ref} className={cx("space-y-[0.9em]", className)}>
      {text.split(/\n+/).filter(Boolean).map((p, i) => <p key={i}>{p.split(/\s+/).map((w, j) => <span key={j} data-w>{w} </span>)}</p>)}
    </div>
  );
}
