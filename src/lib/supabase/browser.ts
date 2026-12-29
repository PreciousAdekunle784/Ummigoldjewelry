import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/database.types";
import { env } from "@/lib/env";

export const browserClient = () => createBrowserClient<Database>(env.supabaseUrl, env.supabaseKey);
