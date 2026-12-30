import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/shop/checkout-form";
import { Wordmark } from "@/components/ui/brand";
import { Icon } from "@/components/ui/icons";
import { countries } from "@/lib/countries";
import { getQuote } from "@/lib/cart";
import { getContent, getShippingMethods } from "@/lib/content";
import { getPaymentOptions } from "@/lib/payments";
import { getUser, serviceClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const [quote, methods, payments, user, { store, notices }] = await Promise.all([getQuote(), getShippingMethods(), getPaymentOptions(), getUser(), getContent()]);
  let saved: Record<string, string> = {};
  if (user) {
    const db = serviceClient();
    const [{ data: profile }, { data: last }] = await Promise.all([
      db.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle(),
      db.from("orders").select("address").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    ]);
    saved = { email: user.email ?? "", full_name: profile?.full_name ?? "", phone: profile?.phone ?? "", ...(last?.address as Record<string, string> | undefined) };
  }
  return (
    <>
      <header className="border-b border-beige">
        <div className="wrap grid h-[4.75rem] grid-cols-[1fr_auto_1fr] items-center">
          <Link href="/cart" className="inline-flex items-center gap-2 text-sm"><Icon name="left" className="size-4" /><span className="max-sm:sr-only">Back to cart</span></Link>
          <Link href="/" aria-label="UMMIGOLD JEWELRY, home" className="text-[1.4rem]"><Wordmark /></Link>
          <p className="flex items-center justify-end gap-2 text-sm text-stone"><Icon name="lock" className="size-4" /><span className="max-sm:sr-only">Secure checkout</span></p>
        </div>
      </header>
      <main>
        {quote.items.length ? <CheckoutForm initial={quote} methods={methods} payments={payments} saved={saved} signedIn={!!user} currency={store.currency} notices={notices} countries={countries} /> : (
          <div className="wrap py-28 text-center"><h1 className="text-d2">Your cart is empty</h1><p className="mt-4 text-stone">Add something and come back to check out.</p><Link href="/shop" className="btn mt-8">Shop everything</Link></div>
        )}
      </main>
    </>
  );
}
