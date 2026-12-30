"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { claimCart, forgetCart } from "@/lib/cart";
import { env, isPreview } from "@/lib/env";
import { allowAttempt } from "@/lib/guard";
import { getUser, serviceClient, sessionClient } from "@/lib/supabase/server";
import type { FormState } from "./forms";

const email = z.string().trim().max(200).pipe(z.email("Enter an email address like name@example.com."));
const password = z.string().min(8, "Use at least 8 characters.").max(72, "Use 72 characters or fewer.");
/** Only ever redirect within this site. */
const safeNext = (v: FormDataEntryValue | null, fallback: string) => (typeof v === "string" && /^\/(?![/\\])/.test(v) ? v : fallback);

const CLOSED = "Accounts open when the shop does. Please check back soon.";

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const values = { email: String(form.get("email") ?? "") };
  const e = email.safeParse(values.email);
  if (!e.success) return { errors: { email: e.error.issues[0].message }, values };
  if (isPreview) return { message: form.get("area") === "admin" ? "The dashboard needs a database. Connect Supabase first (see README)." : CLOSED, values };
  if (!(await allowAttempt("signin", 10, 600))) return { message: "Too many attempts. Please wait ten minutes and try again.", values };
  const db = await sessionClient();
  const { data, error } = await db.auth.signInWithPassword({ email: e.data, password: String(form.get("password") ?? "") });
  if (error) return { message: error.code === "email_not_confirmed" ? "Confirm your email first. We sent you a link when you signed up." : "That email and password do not match.", values };
  if (form.get("area") === "admin") {
    const { data: ok } = await db.rpc("is_admin");
    if (!ok) {
      await db.auth.signOut();
      return { message: "This account does not have access to the dashboard.", values };
    }
    redirect(safeNext(form.get("next"), "/admin"));
  }
  await claimCart(data.user.id);
  redirect(safeNext(form.get("next"), "/account"));
}

export async function register(_: FormState, form: FormData): Promise<FormState> {
  const raw = Object.fromEntries(form) as Record<string, string>;
  const values = { email: raw.email ?? "", full_name: raw.full_name ?? "" };
  const p = z.object({ full_name: z.string().trim().min(1, "Enter your name.").max(120), email, password }).safeParse(raw);
  if (!p.success) return { errors: Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message])), values };
  if (isPreview) return { message: CLOSED, values };
  if (!(await allowAttempt("register", 6, 3600))) return { message: "Too many attempts. Please try again later.", values };
  const db = await sessionClient();
  const { data, error } = await db.auth.signUp({ email: p.data.email, password: p.data.password, options: { data: { full_name: p.data.full_name }, emailRedirectTo: `${env.siteUrl}/account/callback` } });
  if (error) return { message: error.code === "user_already_exists" ? "There is already an account with that email. Sign in instead." : error.code === "weak_password" ? "Choose a stronger password." : "Your account could not be created. Please try again.", values };
  if (!data.session) return { ok: true, message: "Check your email for a link to confirm your account." };
  await claimCart(data.user!.id);
  redirect("/account");
}

export async function signOut() {
  await (await sessionClient()).auth.signOut();
  await forgetCart();
  redirect("/");
}

export async function requestReset(_: FormState, form: FormData): Promise<FormState> {
  const p = email.safeParse(form.get("email") ?? "");
  if (!p.success) return { errors: { email: p.error.issues[0].message } };
  if (isPreview) return { message: CLOSED };
  if (!(await allowAttempt("reset", 5, 3600))) return { message: "Too many attempts. Please try again later." };
  await (await sessionClient()).auth.resetPasswordForEmail(p.data, { redirectTo: `${env.siteUrl}/account/callback?next=/account/new-password` });
  return { ok: true, message: "If there is an account with that email, a link to choose a new password is on its way." };
}

export async function setPassword(_: FormState, form: FormData): Promise<FormState> {
  const p = password.safeParse(form.get("password") ?? "");
  if (!p.success) return { errors: { password: p.error.issues[0].message } };
  if (isPreview) return { message: CLOSED };
  const { error } = await (await sessionClient()).auth.updateUser({ password: p.data });
  if (error) return { message: error.code === "same_password" ? "Choose a password you have not used here before." : "This link has expired. Request a new one." };
  redirect("/account");
}

export async function saveProfile(_: FormState, form: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) redirect("/account/login");
  const p = z.object({ full_name: z.string().trim().min(1, "Enter your name.").max(120), phone: z.string().trim().max(30) }).safeParse(Object.fromEntries(form));
  if (!p.success) return { errors: { full_name: p.error.issues[0].message } };
  const { error } = await serviceClient().from("profiles").update(p.data).eq("id", user.id);
  revalidatePath("/account");
  return error ? { message: "Your details could not be saved." } : { ok: true, message: "Details saved." };
}

/** Reviews come only from customers whose order was delivered, and wait for the owner's approval. */
export async function submitReview(_: FormState, form: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) redirect("/account/login");
  const p = z.object({ product_id: z.uuid(), rating: z.coerce.number().int().min(1, "Choose a rating.").max(5), body: z.string().trim().min(5, "Tell others a little about the piece.").max(2000) }).safeParse(Object.fromEntries(form));
  if (!p.success) return { message: p.error.issues[0].message };
  const db = serviceClient();
  const { data: bought } = await db.from("order_items").select("id, orders!inner(user_id, status)").eq("product_id", p.data.product_id).eq("orders.user_id", user.id).eq("orders.status", "delivered").limit(1);
  if (!bought?.length) return { message: "You can review a piece once it has been delivered." };
  const { data: profile } = await db.from("profiles").select("full_name").eq("id", user.id).single();
  const { error } = await db.from("reviews").upsert({ ...p.data, user_id: user.id, author_name: profile?.full_name.split(" ")[0] || "Customer", status: "pending" }, { onConflict: "product_id,user_id" });
  return error ? { message: "Your review could not be saved." } : { ok: true, message: "Thank you. Your review will appear once we have read it." };
}
