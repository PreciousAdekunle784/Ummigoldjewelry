import type { NextConfig } from "next";

// Hosts can use the plain names instead of the NEXT_PUBLIC_ ones. Only these three, which are safe to show in
// a browser, are passed on. The secret key must never be added here.
const shared: Record<string, string> = {};
for (const name of ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "SITE_URL"]) {
  const value = process.env[`NEXT_PUBLIC_${name}`] || process.env[name];
  if (value) shared[`NEXT_PUBLIC_${name}`] = value;
}
const supabase = new URL(shared.NEXT_PUBLIC_SUPABASE_URL || "http://127.0.0.1:54321");
const isLocal = ["127.0.0.1", "localhost"].includes(supabase.hostname);

const nextConfig: NextConfig = {
  env: shared,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
    qualities: [75, 82],
    remotePatterns: [
      {
        protocol: supabase.protocol.replace(":", "") as "http" | "https",
        hostname: supabase.hostname,
        port: supabase.port,
        pathname: "/storage/v1/object/public/media/**",
      },
    ],
    // only so a local Supabase works in development; never on for a hosted project
    dangerouslyAllowLocalIP: isLocal,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      // the sizing guide PDF opens inside our own page
      { source: "/ring-size-guide", headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }] },
    ];
  },
};

export default nextConfig;
