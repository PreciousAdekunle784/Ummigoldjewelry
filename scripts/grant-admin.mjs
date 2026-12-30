// Gives an existing account access to /admin:  npm run admin:grant -- owner@example.com
// With a password as the second argument, the account is created if it does not exist yet.
import { createClient } from "@supabase/supabase-js";

const [email, password] = process.argv.slice(2);
const { SUPABASE_SECRET_KEY: key } = process.env, url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
if (!email || !url || !key) {
  console.error("Usage: npm run admin:grant -- owner@example.com [password]\nSUPABASE_URL and SUPABASE_SECRET_KEY must be set in .env.local");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });
if (password) {
  const { error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error && error.code !== "email_exists") { console.error(error.message); process.exit(1); }
}
const { data: profile } = await db.from("profiles").select("id").eq("email", email.toLowerCase()).maybeSingle();
if (!profile) { console.error(`No account for ${email}. Register on the site first, or pass a password to create one.`); process.exit(1); }
const { error } = await db.from("admin_users").upsert({ user_id: profile.id });
if (error) { console.error(error.message); process.exit(1); }
console.log(`${email} can now sign in at /admin`);
