function required(name: string, value: string | undefined) {
  if (!value) throw new Error(`Missing environment variable ${name}. Copy .env.example to .env.local and fill it in (see README).`);
  return value;
}
// NEXT_PUBLIC_ values must be written out in full so Next.js can inline them in the browser bundle.
export const env = {
  get supabaseUrl() { return required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL); },
  get supabaseKey() { return required("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY); },
  get supabaseSecret() { return required("SUPABASE_SECRET_KEY", process.env.SUPABASE_SECRET_KEY); },
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
};
