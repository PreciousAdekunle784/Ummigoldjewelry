import type { NextRequest } from "next/server";
import { getCardsBySlug, searchProducts } from "@/lib/catalog";
/** ?q= powers the search panel, ?slugs= powers recently viewed. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const slugs = searchParams.get("slugs");
  if (slugs) return Response.json({ products: await getCardsBySlug(slugs.split(",")) });
  const q = (searchParams.get("q") ?? "").slice(0, 80);
  return Response.json(q.trim().length < 2 ? { products: [], total: 0 } : await searchProducts({ q, size: 4 }));
}
