"use client";
import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import { addToCart, applyDiscount, removeDiscount, setQuantity, toggleWishlist } from "@/lib/actions/shop";
import type { Shop } from "@/lib/cart";

type Result = Shop & { error?: string };
type Ctx = {
  shop: Shop | null; count: number; currency: string; busy: boolean; notice: string | null;
  drawer: boolean; setDrawer: (open: boolean) => void;
  quickView: string | null; setQuickView: (slug: string | null) => void;
  add: (variantId: string, quantity?: number, quiet?: boolean, from?: Element) => Promise<boolean>;
  /** From a card: straight in when there is nothing to choose, otherwise the choices open. */
  addBySlug: (slug: string, from: Element) => Promise<void>;
  setQty: (variantId: string, quantity: number) => Promise<void>;
  discount: (code: string | null) => Promise<string | undefined>;
  wish: (productId: string) => Promise<void>;
};
/** Once a piece is really in the cart, its picture travels to the bag. */
async function fly(from?: Element) {
  const bag = document.querySelector("[data-bag]"), shot = from?.closest("article, [data-piece]")?.querySelector<HTMLElement>("[data-shot]"), src = shot?.querySelector("img")?.currentSrc;
  if (!bag || !shot || !src || document.documentElement.dataset.motion !== "on") return;
  const a = shot.getBoundingClientRect(), b = bag.getBoundingClientRect(), w = Math.min(a.width, 260), h = w * 1.25;
  if (a.bottom < 0 || a.top > innerHeight) return;
  const el = document.createElement("div"), img = document.createElement("img");
  el.className = "flight"; el.style.width = `${w}px`; el.style.height = `${h}px`; img.src = src; img.alt = ""; el.append(img);
  document.body.append(el);
  const x0 = a.left + (a.width - w) / 2, y0 = Math.max(80, Math.min(a.top + (a.height - h) / 2, innerHeight - h)), x1 = b.left + b.width / 2 - w / 2, y1 = b.top + b.height / 2 - h / 2;
  await el.animate([
    { transform: `translate(${x0}px, ${y0}px) scale(1)`, borderRadius: "0%", opacity: 1 },
    { transform: `translate(${x0 + (x1 - x0) * 0.35}px, ${y0 - 40}px) scale(0.62)`, borderRadius: "50%", opacity: 1, offset: 0.45 },
    { transform: `translate(${x1}px, ${y1}px) scale(0.08)`, borderRadius: "50%", opacity: 0.9 },
  ], { duration: 820, easing: "cubic-bezier(0.6, 0, 0.2, 1)" }).finished.catch(() => {});
  el.remove();
}

const ShopContext = createContext<Ctx | null>(null);
export const useShop = () => use(ShopContext)!;

export function ShopProvider({ currency, children }: { currency: string; children: React.ReactNode }) {
  const [shop, setShop] = useState<Shop | null>(null);
  const [pending, setPending] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [drawer, setDrawerState] = useState(false);
  const [quickView, setQuickView] = useState<string | null>(null);

  const refresh = useCallback(() => {
    fetch("/api/shop").then((r) => (r.ok ? r.json() : null)).then((s: Shop | null) => s && setShop(s)).catch(() => {});
  }, []);
  useEffect(() => {
    refresh();
    // another tab, or the back button after checkout, may have changed the cart
    const onShow = (e: PageTransitionEvent) => e.persisted && refresh();
    const onVisible = () => document.visibilityState === "visible" && refresh();
    window.addEventListener("pageshow", onShow);
    document.addEventListener("visibilitychange", onVisible);
    return () => { window.removeEventListener("pageshow", onShow); document.removeEventListener("visibilitychange", onVisible); };
  }, [refresh]);

  const run = useCallback(async (work: Promise<Result>, quiet = false) => {
    setPending((n) => n + 1);
    setNotice(null);
    try {
      const { error, ...next } = await work;
      setShop(next);
      if (!quiet) setNotice(error ?? null);
      return error;
    } catch {
      const message = "We could not reach the shop. Check your connection and try again.";
      setNotice(message);
      return message;
    } finally {
      setPending((n) => n - 1);
    }
  }, []);

  const add = useCallback<Ctx["add"]>(async (id, quantity = 1, quiet, from) => {
    const error = await run(addToCart(id, quantity));
    if (!quiet) {
      if (!error) await fly(from);
      setQuickView(null);
      setDrawerState(true);
    }
    return !error;
  }, [run]);

  const value = useMemo<Ctx>(() => ({
    shop, currency, busy: pending > 0, notice, drawer, quickView, setQuickView,
    count: shop?.cart.items.reduce((n, i) => n + i.quantity, 0) ?? 0,
    setDrawer: (open) => { if (open) setNotice(null); setDrawerState(open); },
    add,
    addBySlug: async (slug, from) => {
      const p: { variants?: { id: string; stock: number }[] } | null = await fetch(`/api/products/${slug}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (p?.variants?.length === 1 && p.variants[0].stock > 0) await add(p.variants[0].id, 1, false, from);
      else setQuickView(slug);
    },
    setQty: async (id, quantity) => { await run(setQuantity(id, quantity)); },
    discount: (code) => run(code ? applyDiscount(code) : removeDiscount(), true),
    wish: async (id) => {
      setShop((s) => s && { ...s, wishlist: s.wishlist.includes(id) ? s.wishlist.filter((x) => x !== id) : [id, ...s.wishlist] });
      if (await run(toggleWishlist(id))) setDrawerState(true); // the drawer is where the reason is shown
    },
  }), [shop, currency, pending, notice, drawer, quickView, run, add]);
  return <ShopContext value={value}>{children}</ShopContext>;
}
