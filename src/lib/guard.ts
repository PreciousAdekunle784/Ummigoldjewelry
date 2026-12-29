import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getIsAdmin, serviceClient, sessionClient } from "./supabase/server";

/** First line of every admin page and action. Returns a client that acts as the signed-in owner. */
export async function requireAdmin() {
  if (!(await getIsAdmin())) redirect("/admin/login");
  return sessionClient();
}

/** Slows down guessing and form spam. The address is hashed, never stored. */
export async function allowAttempt(action: string, max: number, seconds: number) {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const key = `${action}:${createHash("sha256").update(ip).digest("hex").slice(0, 24)}`;
  const { data } = await serviceClient().rpc("allow_attempt", { p_key: key, p_max: max, p_seconds: seconds });
  return data !== false;
}
