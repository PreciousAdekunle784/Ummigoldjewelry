import { ViewTransition } from "react";
import { CartDrawer } from "@/components/shop/cart-drawer";
import { Footer } from "@/components/shop/footer";
import { Announcement, Header } from "@/components/shop/header";
import { ShopProvider } from "@/components/shop/provider";
import { QuickView } from "@/components/shop/quick-view";
import { getCollections } from "@/lib/catalog";
import { getContent } from "@/lib/content";

export const revalidate = 600;

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [collections, content] = await Promise.all([getCollections(), getContent()]);
  return (
    <ShopProvider currency={content.store.currency}>
      <a href="#main" className="sr-only z-50 bg-charcoal px-4 py-3 text-ivory focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      {content.announcement.enabled && <Announcement messages={content.announcement.messages} />}
      <Header collections={collections} />
      <ViewTransition><main id="main">{children}</main></ViewTransition>
      <Footer collections={collections} store={content.store} />
      <CartDrawer />
      <QuickView />
    </ShopProvider>
  );
}
