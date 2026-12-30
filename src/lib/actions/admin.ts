"use server";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ownRows } from "@/lib/admin-choices";
import { resources, slugify } from "@/lib/admin-resources";
import type { Json } from "@/lib/database.types";
import { emailOrderPaid, emailOrderShipped } from "@/lib/email";
import { getContent } from "@/lib/content";
import { requireAdmin } from "@/lib/guard";
import { toMinor } from "@/lib/money";
import { editor, type ContentKey, type Field } from "@/lib/site-content";

export type AdminState = { ok?: boolean; message?: string; errors?: Record<string, string> } | null;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const dbMessage = (e: { code?: string; message: string }) =>
  e.message.includes("CATEGORY_DEPTH") ? "A category with others inside it must stay a main category, and a category can only sit inside a main one." : e.message.includes("SYSTEM_FIELD") ? "This specification is built in and cannot be deleted. Untick it under Categories to stop using it." :
  e.code === "23503" ? "This is still in use. Move or change the products or categories that use it first." : e.code === "23514" ? "One of the values is not allowed. Check the form and try again." :
  e.code === "23505" ? "That web address, code or SKU is already in use. Choose a different one." : e.code === "42501" ? "You do not have permission to do that." : `Not saved: ${e.message}`;

/* ── Products ─────────────────────────────────────────── */
const money = z.int().min(0).max(2_000_000_000);
const productSchema = z.object({
  id: z.uuid().nullable(), slug: z.string().regex(SLUG, "Use lowercase letters, numbers and hyphens."), name: z.string().trim().min(1, "Enter a name.").max(120),
  tagline: z.string().trim().max(200), description: z.string().trim().max(5000), status: z.enum(["draft", "active", "archived"]),
  price: money, compare_at_price: money.min(1).nullable(), metal: z.string().trim().max(60), purity: z.string().trim().max(4).nullable(), diamond_carat: z.number().gt(0, "Enter a weight above 0, or leave it empty.").max(9999).nullable(),
  department_id: z.uuid("Choose what kind of product this is."), attributes: z.record(z.string().regex(/^[a-z][a-z0-9_]*$/), z.string().trim().min(1).max(300)), weight_grams: z.number().min(0).max(99999).nullable(),
  care: z.string().trim().max(2000), is_featured: z.boolean(), is_bestseller: z.boolean(), seo_title: z.string().trim().max(120), seo_description: z.string().trim().max(300),
  specs: z.array(z.object({ label: z.string().trim().min(1), value: z.string().trim().min(1) })).max(30),
  collections: z.array(z.uuid()), images: z.array(z.object({ path: z.string().min(1).max(300), alt: z.string().trim().max(200) })).max(20),
  variants: z.array(z.object({ id: z.uuid().nullable(), sku: z.string().trim().max(60), purity: z.string().trim().max(4).nullable(), size: z.string().trim().max(40), color: z.string().trim().max(40), material: z.string().trim().max(60), price: money.nullable(), stock: z.int().min(0).max(100000), stock_was: z.int().min(0) })).min(1, "Add at least one option so stock can be tracked.").max(100),
}).refine((p) => new Set(p.variants.map((v) => `${v.purity ?? p.purity}|${v.size}|${v.color}|${v.material}`.toLowerCase())).size === p.variants.length, { path: ["variants"], message: "Two options are the same. Change the purity, size, colour or material of one." });
export type ProductInput = z.infer<typeof productSchema>;

export async function saveProduct(input: ProductInput): Promise<AdminState & { id?: string }> {
  const db = await requireAdmin();
  const p = productSchema.safeParse(input);
  if (!p.success) return { message: "Some fields need your attention.", errors: Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const { data, error } = await db.rpc("save_product", { p: p.data as unknown as Json });
  if (error) return { message: dbMessage(error) };
  updateTag("catalog");
  revalidatePath("/admin/products", "layout");
  return { ok: true, id: data, message: "Product saved." };
}
export async function deleteProduct(id: string) {
  const db = await requireAdmin();
  const { data: images } = await db.from("product_images").select("path").eq("product_id", id);
  const { error } = await db.from("products").delete().eq("id", id);
  if (error) return { message: dbMessage(error) };
  // past orders keep showing the picture, so only remove files no order refers to
  const own = (images ?? []).map((i) => i.path).filter((p) => !p.startsWith("/"));
  if (own.length) {
    const [{ data: used }, { data: shared }] = await Promise.all([db.from("order_items").select("image_path").in("image_path", own), db.from("product_images").select("path").in("path", own)]);
    const keep = new Set([...(used ?? []).map((u) => u.image_path), ...(shared ?? []).map((s) => s.path)]);
    const gone = own.filter((p) => !keep.has(p));
    if (gone.length) await db.storage.from("media").remove(gone);
  }
  updateTag("catalog");
  redirect("/admin/products?deleted=1");
}

/* ── Orders ───────────────────────────────────────────── */
export async function updateOrder(_: AdminState, form: FormData): Promise<AdminState> {
  const db = await requireAdmin();
  const p = z.object({
    id: z.uuid(), status: z.enum(["received", "processing", "shipped", "delivered", "cancelled"]), carrier: z.string().trim().max(80), tracking_number: z.string().trim().max(120),
    tracking_url: z.string().trim().max(500).refine((u) => !u || /^https?:\/\//.test(u), "Start the tracking link with https://"), admin_note: z.string().trim().max(2000), notify: z.string().optional(),
  }).safeParse(Object.fromEntries(form));
  if (!p.success) return { message: p.error.issues[0].message };
  const { id, status, notify, ...details } = p.data;
  const { data: before } = await db.from("orders").select("status").eq("id", id).single();
  if (!before) return { message: "Order not found." };
  if (before.status === "cancelled" && status !== "cancelled") return { message: "A cancelled order cannot be reopened, because its stock was released. Ask the customer to order again." };
  if (status === "cancelled" && before.status !== "cancelled") {
    const { data: done, error } = await db.rpc("cancel_order", { p_order: id, p_reason: "Order cancelled" });
    if (error) return { message: dbMessage(error) };
    if (!done) return { message: "Orders that have been sent cannot be cancelled here. Mark the payment as refunded once the piece is back." };
    updateTag("catalog");
  }
  const { data: order, error } = await db.from("orders").update({ ...details, status, updated_at: new Date().toISOString() }).eq("id", id).select().single();
  if (error) return { message: dbMessage(error) };
  let mailed = false;
  if (status !== before.status && status !== "cancelled") {
    const said = { received: "Order received", processing: "Your order is being prepared", shipped: "Your order has been sent", delivered: "Your order was delivered" }[status];
    await db.from("order_events").insert({ order_id: id, message: said });
    if (status === "shipped" && notify) mailed = await emailOrderShipped(order);
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: `Order updated.${mailed ? " The customer has been emailed." : ""}` };
}
export async function setPayment(_: AdminState, form: FormData): Promise<AdminState> {
  const db = await requireAdmin();
  const p = z.object({ id: z.uuid(), to: z.enum(["paid", "refunded"]), reference: z.string().trim().max(120).default("") }).safeParse(Object.fromEntries(form));
  if (!p.success) return { message: "That could not be recorded." };
  if (p.data.to === "paid") {
    const { data, error } = await db.rpc("mark_order_paid", { p_order: p.data.id, p_reference: p.data.reference });
    if (error) return { message: dbMessage(error) };
    if (data) { const { data: o } = await db.from("orders").select().eq("id", p.data.id).single(); if (o) await emailOrderPaid(o); }
  } else {
    const { data } = await db.from("orders").update({ payment_status: "refunded", updated_at: new Date().toISOString() }).eq("id", p.data.id).eq("payment_status", "paid").select("id");
    if (data?.length) await db.from("order_events").insert({ order_id: p.data.id, message: "Payment refunded" });
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: p.data.to === "paid" ? "Payment recorded." : "Marked as refunded." };
}

/* ── Customers, reviews, messages ─────────────────────── */
export async function saveCustomer(_: AdminState, form: FormData): Promise<AdminState> {
  const db = await requireAdmin();
  const p = z.object({ id: z.uuid(), full_name: z.string().trim().max(120), phone: z.string().trim().max(30), note: z.string().trim().max(3000) }).safeParse(Object.fromEntries(form));
  if (!p.success) return { message: p.error.issues[0].message };
  const { id, note, ...profile } = p.data;
  const [a, b] = await Promise.all([db.from("profiles").update(profile).eq("id", id), db.from("customer_notes").upsert({ user_id: id, note, updated_at: new Date().toISOString() })]);
  if (a.error ?? b.error) return { message: dbMessage((a.error ?? b.error)!) };
  revalidatePath("/admin/customers", "layout");
  return { ok: true, message: "Customer saved." };
}
export async function moderateReview(form: FormData) {
  const db = await requireAdmin();
  const p = z.object({ id: z.uuid(), status: z.enum(["published", "rejected"]) }).parse(Object.fromEntries(form));
  await db.from("reviews").update({ status: p.status }).eq("id", p.id);
  updateTag("catalog");
  revalidatePath("/admin/reviews");
}
export async function handleMessage(form: FormData) {
  const db = await requireAdmin();
  const id = z.uuid().parse(form.get("id"));
  await db.from("contact_messages").update({ is_handled: form.get("handled") === "1" }).eq("id", id);
  revalidatePath("/admin", "layout");
}

/* ── Blog ─────────────────────────────────────────────── */
const postSchema = z.object({
  id: z.uuid().nullable(), title: z.string().trim().min(1, "Enter a title.").max(160), slug: z.string().regex(SLUG, "Use lowercase letters, numbers and hyphens."), excerpt: z.string().trim().max(400), body: z.string().max(100_000),
  image_path: z.string().max(300).nullable(), image_alt: z.string().trim().max(200), author: z.string().trim().max(80), category_id: z.uuid().nullable(), status: z.enum(["draft", "published"]), is_featured: z.boolean(),
  published_at: z.iso.datetime({ offset: true }).nullable(), seo_title: z.string().trim().max(120), seo_description: z.string().trim().max(300),
}).refine((p) => p.status === "draft" || p.body.trim(), { path: ["body"], message: "Write the article before publishing it." });
export type PostInput = z.infer<typeof postSchema>;
export async function savePost(input: PostInput): Promise<AdminState & { id?: string; published_at?: string | null }> {
  const db = await requireAdmin();
  const p = postSchema.safeParse(input);
  if (!p.success) return { message: "Some fields need your attention.", errors: Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const { id, ...post } = p.data;
  const row = { ...post, updated_at: new Date().toISOString(), published_at: post.published_at ?? (post.status === "published" ? new Date().toISOString() : null) };
  const { data, error } = await (id ? db.from("blog_posts").update(row).eq("id", id) : db.from("blog_posts").insert(row)).select("id, published_at").single();
  if (error) return { message: dbMessage(error) };
  updateTag("blog");
  revalidatePath("/admin/blog", "layout");
  const later = row.published_at && new Date(row.published_at) > new Date();
  return { ok: true, ...data, message: post.status === "draft" ? "Draft saved. It is not on the blog." : later ? "Scheduled. It appears on the blog on its publication date." : "Published. It is on the blog now." };
}
export async function deletePost(id: string): Promise<AdminState> {
  const db = await requireAdmin();
  const { error } = await db.from("blog_posts").delete().eq("id", z.uuid().parse(id));
  if (error) return { message: dbMessage(error) };
  updateTag("blog");
  redirect("/admin/blog?deleted=1");
}

/* ── Simple records ───────────────────────────────────── */
export async function saveRecord(_: AdminState, form: FormData): Promise<AdminState> {
  const db = await requireAdmin();
  const key = String(form.get("_resource")), id = String(form.get("_id"));
  const r = Object.hasOwn(resources, key) ? resources[key] : null;
  if (!r) return { message: "Unknown record." };
  const { store } = await getContent();
  const row: Record<string, unknown> = {}, errors: Record<string, string> = {};
  for (const f of r.fields) {
    if (f.type === "multi") { row[f.name] = form.getAll(f.name).map(String).filter((v) => /^[a-z][a-z0-9_]*$/.test(v)); continue; }
    if (f.locked && id !== "new") continue;
    let raw = String(form.get(f.name) ?? "").trim();
    if (f.upper) raw = raw.toUpperCase();
    if (f.type === "slug" && !raw) raw = slugify(String(form.get("name") ?? ""));
    if (f.type === "reference") { if (raw && !z.uuid().safeParse(raw).success) errors[f.name] = "Choose an option."; row[f.name] = raw || null; continue; }
    if (f.type === "toggle") { row[f.name] = raw === "on"; continue; }
    if (f.required && !raw) { errors[f.name] = `Enter the ${f.label.toLowerCase()}.`; continue; }
    if (f.max && raw.length > f.max) { errors[f.name] = `Use ${f.max} characters or fewer.`; continue; }
    if (!raw && f.nullable) { row[f.name] = null; continue; }
    if (f.pattern && raw && !new RegExp(f.pattern[0]).test(raw)) { errors[f.name] = f.pattern[1]; continue; }
    if (f.type === "slug" && !SLUG.test(raw)) { errors[f.name] = "Use lowercase letters, numbers and hyphens."; continue; }
    if (f.type === "select" && !f.options!.some(([v]) => v === raw)) { errors[f.name] = "Choose an option."; continue; }
    if (f.type === "money" || f.type === "number") {
      const n = Number(raw || 0);
      if (!Number.isFinite(n) || n < 0 || (f.type === "number" && !Number.isInteger(n) && f.name !== "value")) { errors[f.name] = "Enter a number of 0 or more."; continue; }
      row[f.name] = f.type === "money" ? toMinor(n, store.currency) : n;
      continue;
    }
    if (f.type === "code") { const code = raw.toUpperCase(); if (!/^[A-Z0-9_-]{3,32}$/.test(code)) { errors[f.name] = "Use 3 to 32 letters, numbers or hyphens."; continue; } row[f.name] = code; continue; }
    if (f.type === "datetime") { row[f.name] = `${raw}:00Z`; continue; }
    if (f.type === "countries") { const list = raw.toUpperCase().split(/[\s,]+/).filter(Boolean); if (list.some((c) => !/^[A-Z]{2}$/.test(c))) { errors[f.name] = "Use two-letter country codes."; continue; } row[f.name] = list; continue; }
    row[f.name] = raw;
  }
  if (r.table === "discounts" && !errors.value) {
    if (row.type === "percent" && (Number(row.value) < 1 || Number(row.value) > 100 || !Number.isInteger(row.value))) errors.value = "Enter a whole percentage from 1 to 100.";
    if (row.type === "fixed") row.value = toMinor(Number(row.value), store.currency);
    if (row.type === "free_shipping") row.value = 0;
    if (row.max_uses === 0) row.max_uses = null;
  }
  if (Object.keys(errors).length) return { message: "Some fields need your attention.", errors };
  Object.assign(row, r.fixed);
  // the table name comes from our own configuration, never from the form
  const table = db.from(r.table as "faqs");
  const { error } = id === "new" ? await table.insert(row as never) : await table.update(row as never).eq("id", id).match(ownRows(r));
  if (error) return { message: dbMessage(error) };
  if (r.tag) updateTag(r.tag);
  redirect(`/admin/manage/${key}?saved=1`);
}
export async function deleteRecord(key: string, id: string) {
  const db = await requireAdmin();
  const r = Object.hasOwn(resources, key) ? resources[key] : null;
  if (!r) return { message: "Unknown record." };
  const { error } = await db.from(r.table as "faqs").delete().eq("id", z.uuid().parse(id)).match(ownRows(r));
  if (error) return { message: dbMessage(error) };
  if (r.tag) updateTag(r.tag);
  redirect(`/admin/manage/${key}?deleted=1`);
}

/* ── Site content ─────────────────────────────────────── */
/** Rebuilds the value from the known fields, so nothing unexpected can be stored. */
function clean(fields: Field[], value: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(fields.map((f) => {
    const v = value?.[f.name];
    if (f.type === "toggle") return [f.name, v === true];
    if (f.type === "list") return [f.name, (Array.isArray(v) ? v : []).slice(0, 20).map((x) => clean(f.fields, x))];
    let s = typeof v === "string" ? v.trim().slice(0, 5000) : "";
    if (f.type === "url" && s && !/^(\/(?!\/)|https?:\/\/|#)/.test(s)) s = `https://${s.replace(/^[a-z]+:\/*/i, "")}`;
    if (f.type === "select" && !f.options.some(([o]) => o === s)) s = f.options[0][0];
    return [f.name, s];
  }));
}
export async function saveContent(key: ContentKey, value: Record<string, unknown>): Promise<AdminState> {
  const db = await requireAdmin();
  if (!Object.hasOwn(editor, key)) return { message: "Unknown section." };
  const { error } = await db.from("site_content").upsert({ key, value: clean(editor[key].fields, value) as NonNullable<Json>, updated_at: new Date().toISOString() });
  if (error) return { message: dbMessage(error) };
  updateTag("content");
  revalidatePath("/admin/content", "layout");
  return { ok: true, message: "Saved. The shop now shows this version." };
}
export async function savePage(_: AdminState, form: FormData): Promise<AdminState> {
  const db = await requireAdmin();
  const p = z.object({ slug: z.string(), title: z.string().trim().min(1, "Enter a title.").max(120), intro: z.string().trim().max(300), body: z.string().trim().max(60000) }).safeParse(Object.fromEntries(form));
  if (!p.success) return { message: p.error.issues[0].message };
  const { slug, ...page } = p.data;
  const { error } = await db.from("pages").update({ ...page, is_draft: false, updated_at: new Date().toISOString() }).eq("slug", slug);
  if (error) return { message: dbMessage(error) };
  updateTag("content");
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Saved and marked as reviewed." };
}
