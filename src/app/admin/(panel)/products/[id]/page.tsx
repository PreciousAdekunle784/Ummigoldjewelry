import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { Head, Saved } from "@/components/admin/ui";
import type { ProductInput } from "@/lib/actions/admin";
import { getContent } from "@/lib/content";
import { requireAdmin } from "@/lib/guard";
export const metadata: Metadata = { title: "Edit product" };
export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const [{ id }, s, db, { store }] = await Promise.all([params, searchParams, requireAdmin(), getContent()]);
  const [{ data: collections }, { data: fields }, { data: purities }] = await Promise.all([db.from("collections").select("id, name, kind, rule, parent_id, spec_keys").order("position"), db.from("spec_fields").select("*").order("position"), db.from("gold_purities").select("code, fineness, is_active").order("position")]);
  let product: ProductInput | null = null, stamp = "new";
  if (id !== "new") {
    const { data } = await db.from("products").select("*, product_variants(*), product_images(path, alt, position), product_collections(collection_id)").eq("id", id).maybeSingle();
    if (!data) notFound();
    const { product_variants: v, product_images: im, product_collections: c, ...p } = data;
    stamp = data.updated_at;
    product = {
      id: p.id, slug: p.slug, name: p.name, tagline: p.tagline, description: p.description, status: p.status as ProductInput["status"], price: p.price, compare_at_price: p.compare_at_price, metal: p.metal, purity: p.purity, diamond_carat: p.diamond_carat, department_id: p.department_id ?? "", attributes: p.attributes as ProductInput["attributes"], weight_grams: p.weight_grams, care: p.care, is_featured: p.is_featured, is_bestseller: p.is_bestseller, seo_title: p.seo_title, seo_description: p.seo_description,
      specs: p.specs as ProductInput["specs"], collections: c.map((x) => x.collection_id), images: im.sort((a, b) => a.position - b.position).map(({ path, alt }) => ({ path, alt })),
      variants: v.sort((a, b) => a.position - b.position).map((x) => ({ id: x.id, sku: x.sku ?? "", purity: x.purity, size: x.size, color: x.color, material: x.material, price: x.price, stock: x.stock, stock_was: x.stock })),
    };
  }
  // a new key after each save reloads option ids and current stock into the form
  return <><p className="mb-2 text-sm"><Link href="/admin/products" className="text-stone hover:underline">Products</Link></p><Head title={product?.name ?? "Add product"} /><Saved search={s} /><ProductForm key={stamp} product={product} collections={collections ?? []} fields={fields ?? []} purities={purities ?? []} currency={store.currency} /></>;
}
