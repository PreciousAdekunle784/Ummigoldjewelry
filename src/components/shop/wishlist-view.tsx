"use client";
import Link from "next/link";
import type { Card } from "@/lib/catalog";
import { ProductCard } from "./product-card";
import { useShop } from "./provider";

export function WishlistView({ products }: { products: Card[] }) {
  const { shop } = useShop();
  const kept = shop ? products.filter((p) => shop.wishlist.includes(p.id)) : products;
  if (!kept.length) return <div className="wrap pb-44"><p className="max-w-md text-lg text-stone">Nothing saved yet. Use the heart on anything you like to keep it here while you decide.</p><Link href="/shop" className="btn mt-8">Browse the shop</Link></div>;
  return <div className="wrap grid grid-cols-2 gap-x-3 gap-y-10 pb-44 md:gap-x-5 lg:grid-cols-4">{kept.map((p) => <ProductCard key={p.id} product={p} />)}</div>;
}
