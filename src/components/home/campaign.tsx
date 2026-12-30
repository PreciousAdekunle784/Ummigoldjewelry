"use client";
import Link from "next/link";
import { useRef } from "react";
import type { SiteContent } from "@/lib/site-content";
import { useScene } from "../motion/scene";
import { Words } from "../motion/words";

/** A window that widens until the picture fills the screen. */
export function Campaign({ campaign, sample, children }: { campaign: SiteContent["campaign"]; sample: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, (el, { gsap }) => {
    gsap.fromTo(el.querySelector("[data-window]"), { clipPath: matchMedia("(min-width: 768px)").matches ? "inset(16% 24% 16% 24%)" : "inset(10% 7% 10% 7%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: el, start: "top 85%", end: "top top", scrub: 0.5 } });
    gsap.fromTo(el.querySelector("[data-picture]"), { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: 0.5 } });
    gsap.fromTo(el.querySelector("[data-copy]"), { opacity: 0, y: 60 }, { opacity: 1, y: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 38%", end: "top 4%", scrub: 0.5 } });
  });
  return (
    <section ref={ref} className="relative text-ivory" data-cursor="Shop">
      <div data-window className="relative flex min-h-svh items-end overflow-hidden bg-night">
        <div data-picture className="absolute inset-0">{children}</div>
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/55 to-transparent md:bg-gradient-to-r md:from-night/80 md:via-night/30" />
        <div data-copy className="wrap relative grid gap-x-12 gap-y-8 pb-16 pt-40 md:grid-cols-[1.6fr_1fr] md:items-end md:pb-24">
          <h2 className="text-d1"><Words text={campaign.title} className="max-w-[7em]" /></h2>
          <div className="max-w-sm md:justify-self-end">
            <p className="text-lg text-ivory/90">{campaign.text}</p>
            <Link href={campaign.cta_href} className="btn btn-light mt-8" data-magnetic>{campaign.cta_label}</Link>
            {sample && <p className="mt-5 text-xs text-ivory/50">Sample image</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
