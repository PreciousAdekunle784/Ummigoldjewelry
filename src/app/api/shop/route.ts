import { getShop } from "@/lib/cart";
export const dynamic = "force-dynamic";
/** The visitor's cart and wishlist. Pages stay cacheable because this loads separately. */
export async function GET() {
  return Response.json(await getShop(), { headers: { "Cache-Control": "no-store" } });
}
