// Runs before every build. The site and its database have to match: if the newest database update has not been run yet,
// the build stops here, so the version that is already online stays online instead of being replaced by one that cannot load.
import { existsSync } from "node:fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) process.exit(0); // preview mode: no database

const has = async (table) => {
  const r = await fetch(`${url}/rest/v1/${table}?select=id&limit=1`, { headers: { apikey: key }, signal: AbortSignal.timeout(15_000) });
  if (r.ok) return true;
  const { code } = await r.json().catch(() => ({}));
  if (code === "PGRST205" || code === "42P01") return false; // "there is no such table"
  throw new Error(`the database answered ${r.status}`);
};
try {
  if (!(await has("gold_purities"))) {
    const file = (await has("collections")) ? "supabase/migrations/20260201000000_departments_and_blog.sql" : "the files in supabase/migrations, in order, and then supabase/seed.sql";
    console.error(`\nThe database is not ready for this version of the site.\n\n  1. Open your Supabase project and choose SQL Editor.\n  2. Paste and run ${file}\n  3. Deploy again.\n\nNothing online has changed.\n`);
    process.exit(1);
  }
} catch (e) {
  console.warn(`Could not check the database before building (${e.message}). Continuing.`);
}
