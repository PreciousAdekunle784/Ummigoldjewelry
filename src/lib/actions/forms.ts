"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getContent } from "@/lib/content";
import { isPreview } from "@/lib/env";
import { sendEmail } from "@/lib/email";
import { allowAttempt } from "@/lib/guard";
import { serviceClient } from "@/lib/supabase/server";

export type FormState = { ok?: boolean; message?: string; errors?: Record<string, string>; values?: Record<string, string> } | null;
const email = z.string().trim().max(200).pipe(z.email("Enter an email address like name@example.com."));
const problems = (e: z.ZodError) => Object.fromEntries(e.issues.map((i) => [String(i.path[0]), i.message]));

export async function sendMessage(_: FormState, form: FormData): Promise<FormState> {
  const raw = Object.fromEntries(form) as Record<string, string>;
  if (raw.website) return { ok: true, message: "Message sent." }; // hidden field: only bots fill it in
  const p = z.object({
    name: z.string().trim().min(1, "Enter your name.").max(120), email,
    phone: z.string().trim().max(30).default(""), subject: z.string().trim().max(120).default(""),
    message: z.string().trim().min(10, "Write a little more so we can help.").max(4000),
  }).safeParse(raw);
  if (!p.success) return { errors: problems(p.error), values: raw };
  if (isPreview) return { message: "Messages open when the shop does, so this was not sent. Please check back soon.", values: raw };
  if (!(await allowAttempt("contact", 5, 3600))) return { message: "You have sent several messages already. Please try again in an hour.", values: raw };
  const { error } = await serviceClient().from("contact_messages").insert(p.data);
  if (error) return { message: "Your message could not be sent. Please try again.", values: raw };
  const { store } = await getContent();
  if (store.email) await sendEmail(store.email, `Message from ${p.data.name}${p.data.subject ? `: ${p.data.subject}` : ""}`, [p.data.message, `${p.data.name}\n${p.data.email}\n${p.data.phone}`], undefined, p.data.email);
  return { ok: true, message: "Message sent. We will reply to the email address you gave us." };
}

export async function subscribe(_: FormState, form: FormData): Promise<FormState> {
  if (form.get("website")) return { ok: true, message: "You are on the list." };
  const p = email.safeParse(form.get("email") ?? "");
  if (!p.success) return { errors: { email: p.error.issues[0].message } };
  if (isPreview) return { message: "Sign-up opens when the shop does. Please check back soon." };
  if (!(await allowAttempt("newsletter", 8, 3600))) return { message: "Please try again later." };
  const { error } = await serviceClient().from("newsletter_subscribers").upsert({ email: p.data.toLowerCase() }, { ignoreDuplicates: true });
  return error ? { message: "That did not work. Please try again." } : { ok: true, message: "You are on the list." };
}

export async function trackOrder(_: FormState, form: FormData): Promise<FormState> {
  const values = { number: String(form.get("number") ?? "").trim().toUpperCase(), email: String(form.get("email") ?? "").trim().toLowerCase() };
  if (!values.number || !values.email) return { message: "Enter both your order number and email address.", values };
  if (isPreview) return { message: "The shop has not opened yet, so there are no orders to track.", values };
  if (!(await allowAttempt("track", 10, 900))) return { message: "Too many attempts. Please try again in 15 minutes.", values };
  const number = values.number.startsWith("UG-") ? values.number : `UG-${values.number}`;
  const { data } = await serviceClient().from("orders").select("number, access_token").eq("number", number).eq("email", values.email).maybeSingle();
  if (!data) return { message: "We could not find an order with that number and email. Check your confirmation and try again.", values };
  redirect(`/order/${data.number}?key=${data.access_token}`);
}
