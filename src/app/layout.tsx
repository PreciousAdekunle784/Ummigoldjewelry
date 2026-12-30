import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { env, isPreview } from "@/lib/env";
import { MOTION_BOOT } from "@/components/motion/boot";
import "./globals.css";

const bellefair = localFont({ variable: "--font-bellefair", src: "./fonts/bellefair-latin-400-normal.woff2", weight: "400", display: "swap", adjustFontFallback: "Times New Roman" });
const hanken = localFont({ variable: "--font-hanken", src: "./fonts/hanken-grotesk-latin-wght-normal.woff2", weight: "100 900", display: "swap" });

const description = "Gold and diamond jewellery made to be worn every day and handed down. Rings, necklaces, bracelets and earrings with fineness, weight and stones listed on every piece.";
export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: "UMMIGOLD JEWELRY | Gold worth handing down", template: "%s | UMMIGOLD JEWELRY" },
  description,
  ...(isPreview && { robots: { index: false } }),
  applicationName: "UMMIGOLD JEWELRY",
  openGraph: { type: "website", siteName: "UMMIGOLD JEWELRY", title: "UMMIGOLD JEWELRY", description, images: [{ url: "/samples/hero-desktop.webp", width: 2200, height: 1210 }] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#14100d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className={`${bellefair.variable} ${hanken.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: MOTION_BOOT }} /></head>
      <body>{children}</body>
    </html>
  );
}
