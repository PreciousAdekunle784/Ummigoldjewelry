import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { cache } from "react";
import type { Database } from "@/lib/database.types";
import { env, isPreview } from "@/lib/env";

/** Anonymous client for public, cacheable reads. Row security limits it to published data. */
export const publicClient = () =>
  createClient<Database>(env.supabaseUrl, env.supabaseKey, { auth: { persistSession: false, autoRefreshToken: false } });

/** Acts as the signed-in visitor. Row security decides what they can see. */
export async function sessionClient() {
  const jar = await cookies();
  return createServerClient<Database>(env.supabaseUrl, env.supabaseKey, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // Server Components cannot set cookies; src/proxy.ts refreshes the session instead.
        }
      },
    },
  });
}

/** Bypasses row security. Only for carts, checkout and payment webhooks, after the caller has been checked. */
export const serviceClient = () =>
  createClient<Database>(env.supabaseUrl, env.supabaseSecret, { auth: { persistSession: false, autoRefreshToken: false } });

/** The signed-in user, verified with the auth server, or null. */
export const getUser = cache(async () => {
  if (isPreview) return null;
  const jar = await cookies();
  if (!jar.getAll().some((c) => c.name.startsWith("sb-"))) return null;
  const { data } = await (await sessionClient()).auth.getUser();
  return data.user;
});

export const getIsAdmin = cache(async () => {
  if (!(await getUser())) return false;
  const { data } = await (await sessionClient()).rpc("is_admin");
  return data === true;
});
