import { getProduct } from "@/lib/catalog";
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const product = await getProduct((await params).slug);
  return product ? Response.json(product) : Response.json({ error: "Not found" }, { status: 404 });
}
