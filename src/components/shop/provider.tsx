"use client";
import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import { addToCart, applyDiscount, removeDiscount, setQuantity, toggleWishlist } from "@/lib/actions/shop";
import type { Shop } from "@/lib/cart";

type Result = Shop & { error?: string };
type Ctx = {
  shop: Shop | null; count: number; currency: string; busy: boolean; notice: string | null;
  drawer: boolean; setDrawer: (open: boolean) => void;
  quickView: string | null; setQuickView: (slug: string | null) => void;
  add: (variantId: string, quantity?: number, quiet?: boolean) => Promise<boolean>;
  setQty: (variantId: string, quantity: number) => Promise<void>;
  discount: (code: string | null) => Promise<string | undefined>;
  wish: (productId: string) => Promise<void>;
};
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

  const value = useMemo<Ctx>(() => ({
    shop, currency, busy: pending > 0, notice, drawer, quickView, setQuickView,
    count: shop?.cart.items.reduce((n, i) => n + i.quantity, 0) ?? 0,
    setDrawer: (open) => { if (open) setNotice(null); setDrawerState(open); },
    add: async (id, quantity = 1, quiet) => {
      const error = await run(addToCart(id, quantity));
      if (!quiet) { setQuickView(null); setDrawerState(true); }
      return !error;
    },
    setQty: async (id, quantity) => { await run(setQuantity(id, quantity)); },
    discount: (code) => run(code ? applyDiscount(code) : removeDiscount(), true),
    wish: async (id) => {
      setShop((s) => s && { ...s, wishlist: s.wishlist.includes(id) ? s.wishlist.filter((x) => x !== id) : [id, ...s.wishlist] });
      if (await run(toggleWishlist(id))) setDrawerState(true); // the drawer is where the reason is shown
    },
  }), [shop, currency, pending, notice, drawer, quickView, run]);
  return <ShopContext value={value}>{children}</ShopContext>;
}
