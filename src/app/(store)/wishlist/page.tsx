import type { Metadata } from "next";
import { WishlistView } from "@/components/shop/wishlist-view";
import { PageHead } from "@/components/ui/page";
import { getWishlistIds } from "@/lib/cart";
import { serviceClient } from "@/lib/supabase/server";
import { getCardsBySlug } from "@/lib/catalog";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };
export default async function WishlistPage() {
  const ids = await getWishlistIds();
  const { data } = ids.length ? await serviceClient().from("products").select("id, slug").in("id", ids) : { data: [] };
  const products = await getCardsBySlug(ids.flatMap((id) => data?.find((p) => p.id === id)?.slug ?? []));
  return <><PageHead title="Wishlist" crumbs={[["Home", "/"], ["Wishlist"]]} /><WishlistView products={products} /></>;
}
