function required(name: string, value: string | undefined) {
  if (!value) throw new Error(`Missing environment variable ${name}. Add it in your host's environment variables, or in .env.local on your computer (see README).`);
  return value;
}
/**
 * Until Supabase is connected the shop runs as a preview: sample pieces can be browsed, and anything that
 * would need to be saved (cart, orders, accounts, messages) says so instead. Setting NEXT_PUBLIC_SUPABASE_URL ends it.
 */
export const isPreview = !process.env.NEXT_PUBLIC_SUPABASE_URL;
export const PREVIEW_ORDERS = "This is a preview of our new shop. Ordering opens soon.";

// NEXT_PUBLIC_ values must be written out in full so Next.js can inline them in the browser bundle.
export const env = {
  get supabaseUrl() { return required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL); },
  get supabaseKey() { return required("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY); },
  get supabaseSecret() { return required("SUPABASE_SECRET_KEY", process.env.SUPABASE_SECRET_KEY); },
  // server only: Vercel provides its own address until NEXT_PUBLIC_SITE_URL is set
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")).replace(/\/$/, ""),
};
