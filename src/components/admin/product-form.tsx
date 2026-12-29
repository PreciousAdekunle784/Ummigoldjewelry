"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { deleteProduct, saveProduct, type AdminState, type ProductInput } from "@/lib/actions/admin";
import { cx } from "@/lib/cx";
import { isSample, mediaUrl } from "@/lib/media";
import { toMajor, toMinor } from "@/lib/money";
import { Icon } from "../ui/icons";
import { uploadImages } from "./image-field";
import { Panel } from "./ui";

type Row = { key: string; id: string | null; sku: string; size: string; color: string; material: string; price: string; stock: string; stock_was: number };
type Draft = Omit<ProductInput, "price" | "compare_at_price" | "weight_grams" | "variants" | "specs"> & { price: string; compare_at_price: string; weight_grams: string; variants: Row[]; specs: { key: string; label: string; value: string }[] };
const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").replace(/^-|-$/g, "");
const key = () => crypto.randomUUID();
const blank = (): Row => ({ key: key(), id: null, sku: "", size: "", color: "", material: "", price: "", stock: "0", stock_was: 0 });

export function ProductForm({ product, collections, currency }: { product: ProductInput | null; collections: { id: string; name: string; kind: string; rule: string | null }[]; currency: string }) {
  const major = (n: number | null) => (n == null ? "" : String(toMajor(n, currency)));
  const minor = (s: string) => (s.trim() === "" ? null : toMinor(Number(s.replace(/,/g, "")), currency));
  const [d, setD] = useState<Draft>(() => product
    ? { ...product, price: major(product.price), compare_at_price: major(product.compare_at_price), weight_grams: product.weight_grams == null ? "" : String(product.weight_grams), specs: product.specs.map((s) => ({ key: key(), ...s })), variants: product.variants.map((v) => ({ ...v, key: v.id ?? key(), price: major(v.price), stock: String(v.stock) })) }
    : { id: null, slug: "", name: "", tagline: "", description: "", status: "draft", price: "", compare_at_price: "", metal: "18k yellow gold", fineness: "750", weight_grams: "", care: "", is_featured: false, is_bestseller: false, seo_title: "", seo_description: "", specs: [], collections: [], images: [], variants: [blank()] });
  const [dirty, setDirty] = useState(false);
  const [state, setState] = useState<AdminState>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, start] = useTransition();
  const router = useRouter();
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => { setD((x) => ({ ...x, [k]: v })); setDirty(true); setState(null); };
  const errors = state?.errors ?? {};
  useEffect(() => { if (!dirty) return; const warn = (e: BeforeUnloadEvent) => e.preventDefault(); addEventListener("beforeunload", warn); return () => removeEventListener("beforeunload", warn); }, [dirty]);

  const save = () => {
    const price = minor(d.price), numbers = [price, minor(d.compare_at_price), ...d.variants.map((v) => minor(v.price)), Number(d.weight_grams || 0), ...d.variants.map((v) => Number(v.stock || 0))];
    if (price == null) return setState({ message: "Some fields need your attention.", errors: { price: "Enter a price." } });
    if (numbers.some((n) => Number.isNaN(n))) return setState({ message: "Prices, weight and stock must be numbers." });
    const input: ProductInput = {
      ...d, slug: d.slug || slugify(d.name), price, compare_at_price: minor(d.compare_at_price) || null, weight_grams: d.weight_grams ? Number(d.weight_grams) : null,
      specs: d.specs.filter((s) => s.label.trim() && s.value.trim()).map(({ label, value }) => ({ label, value })), images: d.images.map(({ path, alt }) => ({ path, alt })),
      variants: d.variants.map(({ key: _, ...v }) => ({ ...v, price: minor(v.price), stock: Number(v.stock || 0) })),
    };
    start(async () => {
      const r = await saveProduct(input).catch(() => ({ message: "Not saved. Check your connection and try again." }) as AdminState & { id?: string });
      setState(r);
      if (!r?.ok) return;
      setDirty(false);
      if (!product && r.id) router.replace(`/admin/products/${r.id}?saved=1`);
      else router.refresh();
    });
  };
  const text = (k: "name" | "slug" | "tagline" | "price" | "compare_at_price" | "metal" | "fineness" | "weight_grams" | "seo_title", label: string, hint?: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div><label htmlFor={`p-${k}`} className="mb-1.5 block text-sm font-medium">{label}</label><input id={`p-${k}`} className="field" value={d[k]} onChange={(e) => set(k, e.target.value)} aria-invalid={errors[k] ? true : undefined} {...props} />{errors[k] ? <p className="mt-1.5 text-sm text-alert">{errors[k]}</p> : hint && <p className="mt-1.5 text-sm text-stone">{hint}</p>}</div>
  );
  const area = (k: "description" | "care" | "seo_description", label: string, rows = 4) => <div><label htmlFor={`p-${k}`} className="mb-1.5 block text-sm font-medium">{label}</label><textarea id={`p-${k}`} rows={rows} className="field" value={d[k]} onChange={(e) => set(k, e.target.value)} /></div>;
  const move = (i: number, by: number) => { const l = [...d.images]; const [x] = l.splice(i, 1); l.splice(i + by, 0, x); set("images", l); };
  const row = (i: number, change: Partial<Row>) => set("variants", d.variants.map((v, n) => (n === i ? { ...v, ...change } : v)));
  const small = "field min-h-11 px-2.5 text-[0.9375rem]";
  const tiny = "grid size-8 place-items-center bg-ivory disabled:opacity-30";

  return (
    <div className="grid grid-cols-1 items-start gap-5 pb-24 xl:grid-cols-[1.9fr_1fr]">
      <div className="min-w-0 space-y-5">
        <Panel title="Details"><div className="space-y-5">{text("name", "Name")}{text("tagline", "One-line summary")}{area("description", "Description", 7)}</div></Panel>
        <Panel title="Images" aside={<span className="text-sm text-stone">The first image is the main one</span>}>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {d.images.map((im, i) => (
              <li key={im.path}><div className="relative aspect-[4/5] bg-linen"><Image src={mediaUrl(im.path)} alt="" fill sizes="200px" className="object-cover" />
                {isSample(im.path) && <span className="absolute left-1.5 top-1.5 bg-ivory px-1.5 text-xs text-bronze">Sample</span>}
                <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between"><span className="flex gap-1"><button type="button" className={tiny} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move image ${i + 1} earlier`}><Icon name="left" className="size-4" /></button><button type="button" className={tiny} disabled={i === d.images.length - 1} onClick={() => move(i, 1)} aria-label={`Move image ${i + 1} later`}><Icon name="right" className="size-4" /></button></span><button type="button" className={tiny} onClick={() => set("images", d.images.filter((_, n) => n !== i))} aria-label={`Remove image ${i + 1}`}><Icon name="close" className="size-4" /></button></div></div>
                <input aria-label={`Description of image ${i + 1}`} placeholder="Describe the image" value={im.alt} onChange={(e) => set("images", d.images.map((x, n) => (n === i ? { ...x, alt: e.target.value } : x)))} className="field mt-2 min-h-9 px-2 py-1 text-sm" /></li>
            ))}
            <li><input id="p-images" type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="peer sr-only" disabled={uploading} onChange={async (e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (!files.length) return; setUploading(true); const r = await uploadImages(files, "products"); setUploading(false); if (r.paths.length) { setD((x) => ({ ...x, images: [...x.images, ...r.paths.map((path) => ({ path, alt: "" }))] })); setDirty(true); } setState(r.problems.length ? { message: r.problems.join(" ") } : null); }} />
              <label htmlFor="p-images" className="grid aspect-[4/5] cursor-pointer place-items-center border border-dashed border-stone p-3 text-center text-sm hover:bg-linen peer-focus-visible:outline-2 peer-focus-visible:outline-bronze"><span><Icon name="plus" className="mx-auto mb-2 size-5" />{uploading ? "Uploading…" : "Upload images"}<span className="mt-1 block text-stone">4:5 portrait looks best</span></span></label></li>
          </ul>
        </Panel>
        <Panel title="Options and stock">
          <p className="-mt-2 mb-4 text-sm text-stone">One row for each combination you sell. If the piece comes one way only, keep a single row and leave size, colour and metal empty. Leave price empty to use the main price.</p>
          {errors.variants && <p role="alert" className="mb-3 text-sm text-alert">{errors.variants}</p>}
          <div className="overflow-x-auto"><table className="w-full min-w-[44rem] text-left text-sm"><thead><tr>{["Size", "Colour", "Metal", "Price", "Stock", "SKU", ""].map((h) => <th key={h} className="px-1 pb-2 font-medium">{h}</th>)}</tr></thead>
            <tbody>{d.variants.map((v, i) => <tr key={v.key}>
              {(["size", "color", "material"] as const).map((k) => <td key={k} className="p-1"><input aria-label={`${{ size: "Size", color: "Colour", material: "Metal" }[k]}, option ${i + 1}`} className={small} value={v[k]} onChange={(e) => row(i, { [k]: e.target.value })} /></td>)}
              <td className="p-1"><input aria-label={`Price, option ${i + 1}`} inputMode="decimal" className={cx(small, "w-24")} placeholder={d.price || "Main"} value={v.price} onChange={(e) => row(i, { price: e.target.value })} /></td>
              <td className="p-1"><input aria-label={`Stock, option ${i + 1}`} inputMode="numeric" className={cx(small, "w-20")} value={v.stock} onChange={(e) => row(i, { stock: e.target.value.replace(/\D/g, "") })} /></td>
              <td className="p-1"><input aria-label={`SKU, option ${i + 1}`} className={small} value={v.sku} onChange={(e) => row(i, { sku: e.target.value })} /></td>
              <td className="p-1"><button type="button" aria-label={`Remove option ${i + 1}`} disabled={d.variants.length === 1} className="grid size-10 place-items-center disabled:opacity-30" onClick={() => set("variants", d.variants.filter((_, n) => n !== i))}><Icon name="close" className="size-4" /></button></td></tr>)}</tbody></table></div>
          <button type="button" className="btn btn-line btn-sm mt-3" onClick={() => set("variants", [...d.variants, { ...blank(), material: d.variants.at(-1)?.material ?? "", color: d.variants.at(-1)?.color ?? "" }])}>Add option</button>
        </Panel>
        <Panel title="Specifications"><div className="space-y-2">{d.specs.map((s, i) => <div key={s.key} className="flex gap-2"><input aria-label={`Specification ${i + 1} name`} placeholder="Width" className={small} value={s.label} onChange={(e) => set("specs", d.specs.map((x, n) => (n === i ? { ...x, label: e.target.value } : x)))} /><input aria-label={`Specification ${i + 1} value`} placeholder="5 mm" className={small} value={s.value} onChange={(e) => set("specs", d.specs.map((x, n) => (n === i ? { ...x, value: e.target.value } : x)))} /><button type="button" aria-label={`Remove specification ${i + 1}`} className="grid size-11 shrink-0 place-items-center" onClick={() => set("specs", d.specs.filter((_, n) => n !== i))}><Icon name="close" className="size-4" /></button></div>)}</div>
          <button type="button" className="btn btn-line btn-sm mt-3" onClick={() => set("specs", [...d.specs, { key: key(), label: "", value: "" }])}>Add specification</button><div className="mt-6">{area("care", "Care advice", 3)}</div></Panel>
        <Panel title="Search engines"><div className="space-y-5">{text("slug", "Web address", `/products/${d.slug || slugify(d.name) || "name-of-piece"}`, { placeholder: slugify(d.name) })}{text("seo_title", "Page title", "Leave empty to use the product name")}{area("seo_description", "Page description", 2)}</div></Panel>
      </div>
      <div className="space-y-5 min-w-0 xl:sticky xl:top-8">
        <Panel title="Visibility"><label htmlFor="p-status" className="sr-only">Visibility</label><select id="p-status" className="field" value={d.status} onChange={(e) => set("status", e.target.value as Draft["status"])}><option value="draft">Draft, hidden from the shop</option><option value="active">Live in the shop</option><option value="archived">Archived</option></select>
          <div className="mt-4 space-y-2.5">{([["is_featured", "Featured"], ["is_bestseller", "Bestseller"]] as const).map(([k, l]) => <label key={k} className="flex cursor-pointer items-center gap-3"><input type="checkbox" className="size-4 accent-charcoal" checked={d[k]} onChange={(e) => set(k, e.target.checked)} />{l}</label>)}</div></Panel>
        <Panel title={`Price (${currency})`}><div className="grid grid-cols-2 gap-3">{text("price", "Price", undefined, { inputMode: "decimal" })}{text("compare_at_price", "Was", undefined, { inputMode: "decimal" })}</div><p className="mt-2 text-sm text-stone">Fill in “Was” to show a reduction.</p></Panel>
        <Panel title="Metal"><div className="space-y-4">{text("metal", "Metal")}<div className="grid grid-cols-2 gap-3">{text("fineness", "Fineness", "750 is 18k")}{text("weight_grams", "Weight (g)", undefined, { inputMode: "decimal" })}</div></div></Panel>
        <Panel title="Collections"><ul className="space-y-2">{collections.filter((c) => !c.rule).map((c) => <li key={c.id}><label className="flex cursor-pointer items-center gap-3"><input type="checkbox" className="size-4 accent-charcoal" checked={d.collections.includes(c.id)} onChange={(e) => set("collections", e.target.checked ? [...d.collections, c.id] : d.collections.filter((x) => x !== c.id))} />{c.name}<span className="text-sm text-stone">{c.kind === "category" ? "category" : ""}</span></label></li>)}</ul></Panel>
        {product?.id && <button type="button" className="text-sm text-alert underline underline-offset-4" onClick={() => { if (confirm(`Delete ${product.name}? This cannot be undone. To hide it but keep it, set it to Archived.`)) { setDirty(false); start(async () => { const r = await deleteProduct(product.id!); if (r) setState(r); }); } }}>Delete product</button>}
      </div>
      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-end gap-4 border-t border-beige bg-ivory px-4 py-3 md:px-10">
        <p role="status" className={cx("mr-auto text-sm lg:ml-[15.5rem]", state?.ok ? "text-sage" : "text-alert")}>{state?.message}</p>
        {product && product.status === "active" && <Link href={`/products/${product.slug}`} className="text-sm underline underline-offset-4 max-sm:hidden">View in shop</Link>}
        <button type="button" className="btn btn-sm min-w-36" disabled={saving || uploading} onClick={save}>{saving ? "Saving…" : "Save product"}</button>
      </div>
    </div>
  );
}
