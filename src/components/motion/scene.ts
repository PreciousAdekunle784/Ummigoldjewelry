"use client";
import { useEffect, type RefObject } from "react";

type Tools = { gsap: typeof import("gsap").gsap; ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger };
let loading: Promise<Tools> | undefined;

/** GSAP arrives after the page is usable, once, and only for people who have not asked for less motion. */
export const loadMotion = () => (loading ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  return { gsap, ScrollTrigger };
}));
export const motionOn = () => document.documentElement.dataset.motion === "on";

/**
 * Runs a GSAP scene for as long as its element is on the page. Everything created inside is undone on the way
 * out, so nothing leaks from one page to the next. Pinning is done with CSS `sticky`, never by moving DOM nodes.
 */
export function useScene<T extends HTMLElement>(ref: RefObject<T | null>, build: (el: T, tools: Tools) => void | (() => void)) {
  useEffect(() => {
    if (!motionOn() || !ref.current) return;
    let gone = false, undo: (() => void) | undefined;
    loadMotion().then((tools) => {
      const el = ref.current;
      if (gone || !el) return;
      let extra: void | (() => void);
      const ctx = tools.gsap.context(() => { extra = build(el, tools); }, el);
      undo = () => { extra?.(); ctx.revert(); };
    }).catch(() => {});
    return () => { gone = true; undo?.(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}
