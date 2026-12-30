"use client";
import { useRef } from "react";
import type { SiteContent } from "@/lib/site-content";
import { useScene } from "../motion/scene";
import { Arc, Words } from "../motion/words";

const FRAMES = 64;
const src = (i: number, small: boolean) => `/samples/ring/${small ? "s" : "l"}${String(i).padStart(2, "0")}.avif`;
const STILL = "/samples/ring/still.webp";

/**
 * A ring turns in the dark as you scroll, stops facing you with its fineness inside, and the page passes through it.
 * Without motion this is a still picture and three paragraphs.
 */
export function Craft({ craft }: { craft: SiteContent["craft"] }) {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, (el, { gsap, ScrollTrigger }) => {
    const $ = (s: string) => el.querySelector(s)!;
    const canvas = $("canvas") as HTMLCanvasElement, pen = canvas.getContext("2d")!, still = $("[data-still]"), ring = $(".craft-ring") as HTMLElement, disc = $(".craft-disc");
    const wide = matchMedia("(min-width: 768px)").matches;
    const step = wide ? 1 : 2, count = Math.ceil(FRAMES / step), pics: HTMLImageElement[] = [];
    canvas.width = canvas.height = wide ? 1000 : 640;
    gsap.set(ring, { x: 0, y: 0, xPercent: wide ? -30 : -50, yPercent: -50 }); // GSAP owns the centring from here on
    const turn = { at: 0 };
    const draw = () => {
      // the nearest frame that has arrived, so a slow connection shows a coarser turn and never a gap
      const want = Math.round(turn.at * (count - 1));
      for (let d = 0; d < count; d++) for (const i of [want - d, want + d]) {
        const p = pics[i];
        if (!p?.complete || !p.naturalWidth) continue;
        pen.clearRect(0, 0, canvas.width, canvas.height); pen.drawImage(p, 0, 0, canvas.width, canvas.height);
        (still as HTMLElement).style.visibility = "hidden";
        return;
      }
    };
    const fetchAll = () => {
      if (pics.length) return;
      // every eighth frame first, then the rest
      const order = [...Array(count).keys()].sort((a, b) => Number(a % 8 > 0 && a !== count - 1) - Number(b % 8 > 0 && b !== count - 1) || a - b);
      for (const i of order) { const p = new Image(); p.decoding = "async"; p.onload = draw; p.src = src(Math.min(FRAMES - 1, i === count - 1 ? FRAMES - 1 : i * step), !wide); pics[i] = p; }
    };
    ScrollTrigger.create({ trigger: el, start: "top bottom+=150%", once: true, onEnter: fetchAll });

    const beats = gsap.utils.toArray<HTMLElement>(".craft-beats > li"), n = Math.max(beats.length, 1), room = 0.54 / n;
    const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true } });
    tl.to(turn, { at: 1, duration: 0.74, onUpdate: draw }, 0);
    tl.fromTo(".craft-title", { opacity: 1, y: 0 }, { opacity: 0, y: -60, duration: 0.06 }, 0.07);
    beats.forEach((b, i) => {
      const from = 0.15 + i * room;
      if (wide) tl.to(ring, { xPercent: i % 2 ? -92 : -8, duration: 0.09, ease: "power1.inOut" }, from - 0.05);
      tl.fromTo(b, { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: 0.05, ease: "power2.out" }, from).to(b, { opacity: 0, y: -50, duration: 0.04, ease: "power1.in" }, from + room - 0.05);
    });
    if (wide) tl.to(ring, { xPercent: -50, duration: 0.09, ease: "power1.inOut" }, 0.69);
    else tl.to(ring, { y: () => ring.parentElement!.clientHeight / 2 - ring.offsetTop, duration: 0.09, ease: "power1.inOut" }, 0.69);
    tl.fromTo(disc, { scale: 0 }, { scale: 1, duration: 0.07, ease: "power2.out" }, 0.76)
      .fromTo("[data-number]", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.05 }, 0.79)
      .to("[data-number]", { opacity: 0, duration: 0.04 }, 0.9)
      .to(ring, { scale: wide ? 4 : 3.8, duration: 0.12, ease: "power2.in" }, 0.88);
  });
  return (
    <section ref={ref} className="craft relative z-[1] bg-night text-ivory" aria-labelledby="craft">
      <Arc />
      <div className="craft-stage max-md:pb-20 [html:not([data-motion=on])_&]:py-24">
        <h2 id="craft" className="craft-title wrap z-10 text-d1 md:inset-x-0 md:top-1/2 md:-translate-y-1/2 max-md:bottom-[9svh] max-md:left-0"><Words text={craft.title} className="max-w-[8em]" /></h2>
        <div className="craft-ring">
          <div className="craft-disc absolute inset-[15.4%] content-center justify-items-center rounded-full bg-ivory text-center text-charcoal">
            <div data-number><p className="display text-[clamp(4.5rem,13vw,14rem)] leading-[0.8]">{craft.number}</p><p className="mx-auto mt-4 max-w-[15rem] text-[0.9375rem] leading-snug text-stone md:text-lg">{craft.number_text}</p></div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- a pre-sized frame of the sequence below */}
          <img data-still src={STILL} alt="" width={640} height={640} loading="lazy" className="absolute inset-0 h-full w-full" />
          <canvas aria-hidden className="absolute inset-0 h-full w-full" />
        </div>
        <ol className="craft-beats wrap grid gap-10">
          {craft.items.map((b, i) => (
            <li key={i} className={`max-w-[25rem] md:top-1/2 md:-translate-y-1/2 max-md:inset-x-5 max-md:bottom-[8svh] ${i % 2 ? "md:right-[clamp(1.25rem,7vw,8rem)]" : "md:left-[clamp(1.25rem,7vw,8rem)]"}`}>
              <h3 className="text-d2">{b.title}</h3><p className="mt-4 text-lg text-ivory/80">{b.text}</p>
            </li>
          ))}
        </ol>
        <p className="absolute bottom-5 right-6 text-xs text-ivory/45">Sample rendering</p>
      </div>
    </section>
  );
}
