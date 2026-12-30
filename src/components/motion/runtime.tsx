"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { MakersMark } from "../ui/brand";
import { loadMotion, motionOn } from "./scene";

declare global { interface Window { __ug?: boolean } }

/** Checkout and account pages change instantly: nothing should stand between a customer and paying. */
const INSTANT = /^\/(checkout|cart|order|account|admin|api)/;
const COVER = 460;

/** One runtime for the whole shop: reveals, section arcs, parallax, the cursor, magnetic buttons and page changes. */
export function MotionRuntime() {
  const path = usePathname(), router = useRouter();
  const curtain = useRef<HTMLDivElement>(null), cursor = useRef<HTMLDivElement>(null), label = useRef<HTMLSpanElement>(null);
  const covered = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Reveals. One observer for every page, following content that arrives later (filters, load more, next page).
  useEffect(() => {
    window.__ug = true;
    if (!motionOn()) return;
    const main = document.getElementById("site")!;
    const seen = new IntersectionObserver((list) => {
      for (const e of list) if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add("in"); seen.unobserve(e.target); }
    }, { rootMargin: "0px 0px -9% 0px" });
    const watch = (root: ParentNode) => root.querySelectorAll("[data-reveal]:not(.in)").forEach((el) => seen.observe(el));
    watch(main);
    const added = new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => {
      if (!(n instanceof HTMLElement)) return;
      if (n.matches("[data-reveal]:not(.in)")) seen.observe(n);
      watch(n);
    })));
    added.observe(main, { childList: true, subtree: true });
    return () => { seen.disconnect(); added.disconnect(); };
  }, []);

  // Scroll-linked depth, rebuilt for each page.
  useEffect(() => {
    if (!motionOn()) return;
    let gone = false, undo: (() => void) | undefined;
    loadMotion().then(({ gsap, ScrollTrigger }) => {
      if (gone) return;
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-arc]").forEach((el) => {
          // flat at the foot of the screen, full as it climbs, flat again when it lands
          gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: el.classList.contains("arc-end") ? "bottom bottom" : "top 12%", scrub: 0.4 } })
            .fromTo(el, { scaleY: 0 }, { scaleY: 1, duration: 0.3 }).to(el, { scaleY: 0, duration: 0.7 });
        });
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          const by = Number(el.dataset.parallax) || 10;
          gsap.fromTo(el, { yPercent: -by }, { yPercent: by, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 0.5 } });
        });
        gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el) => gsap.fromTo(el, { y: Number(el.dataset.drift) }, { y: -Number(el.dataset.drift), ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.8 } }));
      });
      let t: ReturnType<typeof setTimeout>, height = document.body.offsetHeight;
      const grew = new ResizeObserver(() => { if (Math.abs(document.body.offsetHeight - height) < 4) return; height = document.body.offsetHeight; clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 200); });
      grew.observe(document.body);
      undo = () => { clearTimeout(t); grew.disconnect(); ctx.revert(); };
    }).catch(() => {});
    return () => { gone = true; undo?.(); };
  }, [path]);

  // A ring that trails the pointer and says what a click will do. The real cursor always stays visible.
  useEffect(() => {
    if (!motionOn() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let undo: (() => void) | undefined, gone = false;
    loadMotion().then(({ gsap }) => {
      const el = cursor.current;
      if (gone || !el) return;
      const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" }), y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
      let held: HTMLElement | null = null;
      const free = () => { if (held) gsap.to(held, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.5)", overwrite: true, clearProps: "transform" }); held = null; };
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        x(e.clientX); y(e.clientY);
        const t = e.target instanceof Element ? e.target : null;
        const says = t?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? "";
        const over = t?.closest("button, .btn, input, select, textarea, label") ? "" : says;
        if (label.current && over && label.current.textContent !== over) label.current.textContent = over;
        el.dataset.state = over ? "label" : t?.closest("a, button, label, summary") ? "link" : "on";
        const magnet = t?.closest<HTMLElement>("[data-magnetic]") ?? null;
        if (magnet !== held) { free(); held = magnet; }
        if (held) {
          const r = held.getBoundingClientRect();
          gsap.to(held, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.5, ease: "power3", overwrite: true });
        }
      };
      const leave = () => { el.dataset.state = "off"; free(); };
      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      undo = () => { window.removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", leave); };
    }).catch(() => {});
    return () => { gone = true; undo?.(); };
  }, []);

  // Page changes: an arc of night rises over the old page and lifts off the new one.
  useEffect(() => {
    if (!motionOn()) return;
    const go = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !(e.target instanceof Element)) return;
      const a = e.target.closest("a");
      if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin || a.pathname === location.pathname || INSTANT.test(a.pathname) || INSTANT.test(location.pathname)) return;
      const el = curtain.current;
      if (!el || el.dataset.state === "cover") { e.preventDefault(); return; }
      e.preventDefault(); // Next's Link sees this and leaves the navigation to us
      const to = a.pathname + a.search + a.hash;
      router.prefetch(to);
      el.dataset.state = "cover";
      setTimeout(() => router.push(to), COVER);
      covered.current = setTimeout(() => { el.dataset.state = "lift"; }, 6000); // never leave anyone behind a curtain
    };
    document.addEventListener("click", go, true);
    return () => document.removeEventListener("click", go, true);
  }, [router]);
  useEffect(() => {
    const el = curtain.current;
    clearTimeout(covered.current);
    if (el?.dataset.state !== "cover") return;
    const t = setTimeout(() => { el.dataset.state = "lift"; }, 60);
    return () => clearTimeout(t);
  }, [path]);

  return (
    <>
      <div ref={curtain} aria-hidden className="curtain"><span><MakersMark className="size-16" /></span></div>
      <div ref={cursor} aria-hidden className="cursor" data-state="off"><span><span ref={label} /></span></div>
    </>
  );
}
