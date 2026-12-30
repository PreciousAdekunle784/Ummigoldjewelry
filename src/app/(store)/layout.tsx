import { Intro } from "@/components/motion/intro";
import { MotionRuntime } from "@/components/motion/runtime";
import { CartDrawer } from "@/components/shop/cart-drawer";
import { Footer } from "@/components/shop/footer";
import { Announcement, Header } from "@/components/shop/header";
import { ShopProvider } from "@/components/shop/provider";
import { RingGuideProvider } from "@/components/shop/ring-guide";
import { QuickView } from "@/components/shop/quick-view";
import { getCollections, getLive } from "@/lib/catalog";
import { getContent } from "@/lib/content";

export const revalidate = 600;

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [collections, content, live] = await Promise.all([getCollections(), getContent(), getLive()]);
  return (
    <ShopProvider currency={content.store.currency}>
    <RingGuideProvider guide={content.ring_guide}>
      <a href="#main" className="sr-only z-50 bg-charcoal px-4 py-3 text-ivory focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <Intro />
      <div id="site">
      {content.announcement.enabled && <Announcement messages={content.announcement.messages} />}
      <Header collections={collections} live={live} />
      <main id="main">{children}</main>
      <Footer collections={collections} store={content.store} />
      </div>
      <MotionRuntime />
      <CartDrawer />
      <QuickView />
    </RingGuideProvider>
    </ShopProvider>
  );
}
