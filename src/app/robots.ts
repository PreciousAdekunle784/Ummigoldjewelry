import type { MetadataRoute } from "next";
import { env, isPreview } from "@/lib/env";
export default function robots(): MetadataRoute.Robots {
  if (isPreview) return { rules: { userAgent: "*", disallow: "/" } }; // sample pieces should not reach search engines
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/cart", "/checkout", "/order", "/api"] }, sitemap: `${env.siteUrl}/sitemap.xml` };
}
