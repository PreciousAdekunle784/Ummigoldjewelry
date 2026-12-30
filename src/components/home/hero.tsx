"use client";
import Link from "next/link";
import { useRef } from "react";
import type { SiteContent } from "@/lib/site-content";
import { useScene } from "../motion/scene";
import { Words } from "../motion/words";

/** The first frame of the film: the picture leans with the pointer and sinks as the next chapter rises over it. */
export function Hero({ hero, sample, children }: { hero: SiteContent["hero"]; sample: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, (el, { gsap }) => {
    const art = el.querySelector("[data-art]"), lean = el.querySelector("[data-lean]"), type = el.querySelector("[data-type]");
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "+=100%", scrub: 0.4 } })
      .to(art, { scale: 1.16, yPercent: 5, opacity: 0.45 }, 0).to(type, { yPercent: -16, opacity: 0 }, 0);
    if (!matchMedia("(hover: hover)").matches) return;
    const x = gsap.quickTo(lean, "x", { duration: 1.4, ease: "power3" }), y = gsap.quickTo(lean, "y", { duration: 1.4, ease: "power3" });
    const move = (e: PointerEvent) => { x((0.5 - e.clientX / innerWidth) * 34); y((0.5 - e.clientY / innerHeight) * 22); };
    el.addEventListener("pointermove", move, { passive: true });
    return () => el.removeEventListener("pointermove", move);
  });
  return (
    <section ref={ref} className="sticky top-0 h-[calc(100svh-2.35rem)] min-h-[34rem] overflow-hidden bg-night text-ivory">
      <div data-art className="absolute inset-0"><div data-lean className="hero-art absolute -inset-6">{children}</div></div>
      <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/25 to-night/40 md:bg-gradient-to-r md:from-night/75 md:via-night/20 md:to-transparent" />
      <div data-type className="wrap relative flex h-full flex-col justify-end pb-[max(2rem,5svh)] pt-28">
        <h1 className="max-w-[7em] text-d0 [text-wrap:balance]"><Words text={hero.title} /></h1>
        <div className="mt-7 flex flex-wrap items-end justify-between gap-x-12 gap-y-7 md:mt-10" data-reveal="up" style={{ "--wait": "420ms" } as React.CSSProperties}>
          <p className="max-w-[27rem] text-lg text-ivory/85">{hero.text}</p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href={hero.cta_href} className="btn btn-light min-w-44" data-magnetic>{hero.cta_label}</Link>
            {hero.link_label && <Link href={hero.link_href} className="link font-medium">{hero.link_label}</Link>}
          </div>
        </div>
        {sample && <p className="mt-5 text-xs text-ivory/50">Sample image</p>}
      </div>
    </section>
  );
}
