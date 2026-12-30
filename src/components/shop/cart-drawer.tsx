"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { formatMoney } from "@/lib/money";
import { CloseButton, Sheet } from "../ui/sheet";
import { CartLines } from "./cart-lines";
import { useShop } from "./provider";

export function CartDrawer() {
  const { shop, drawer, setDrawer, currency, count, notice } = useShop();
  const path = usePathname();
  useEffect(() => setDrawer(false), [path]); // eslint-disable-line react-hooks/exhaustive-deps
  const close = () => setDrawer(false);
  return (
    <Sheet open={drawer} onClose={close} side="right" label="Your cart">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-beige py-3 pl-6 pr-3">
          <h2 className="text-d4">Your cart{count > 0 && <span className="text-stone"> ({count})</span>}</h2>
          <CloseButton onClick={close} label="Close cart" />
        </div>
        <p role="status" className="bg-linen px-6 py-3 text-sm empty:hidden">{notice}</p>
        {!count ? (
          <div className="grid flex-1 content-center justify-items-center gap-6 p-8 text-center">
            <p className="display text-d3">Nothing here yet</p>
            <Link href="/shop" onClick={close} className="btn">Start with the full collection</Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto overscroll-contain px-6"><CartLines onNavigate={close} /></div>
            <div className="border-t border-beige p-6">
              <p className="flex justify-between text-lg"><span>Subtotal</span><span className="tabular-nums">{formatMoney(shop!.cart.subtotal, currency)}</span></p>
              <p className="mt-1 text-sm text-stone">Delivery and discount codes are worked out in your cart. Paid orders cannot be changed or cancelled.</p>
              <Link href="/checkout" onClick={close} className="btn mt-5 w-full">Check out</Link>
              <Link href="/cart" onClick={close} className="btn btn-line mt-2.5 w-full">View cart</Link>
            </div>
          </>
        )}
      </div>
    </Sheet>
  );
}
