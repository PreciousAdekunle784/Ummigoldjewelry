import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

export const env = Object.fromEntries(readFileSync(".env.local", "utf8").split("\n").filter((l) => /^\w+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^"|"$/g, "")]));
export const service = () => createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
export const anon = () => createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
export const OWNER = { email: "owner@ummigold.test", password: "Heirloom-750-gold" };

export default async function setup() {
  if (!/127\.0\.0\.1|localhost/.test(env.NEXT_PUBLIC_SUPABASE_URL)) throw new Error("These tests write data, so they only run against a local Supabase.");
  const db = service();
  await db.from("rate_limits").delete().neq("key", "");
  await db.auth.admin.createUser({ ...OWNER, email_confirm: true });
  const { data } = await db.from("profiles").select("id").eq("email", OWNER.email).single();
  await db.from("admin_users").upsert({ user_id: data!.id });
}
