import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/shop/forms";
import { Wordmark } from "@/components/ui/brand";
import { getIsAdmin } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "Store sign in", robots: { index: false } };
export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getIsAdmin()) redirect("/admin");
  const { next } = await searchParams;
  return <main className="grid min-h-screen place-items-center bg-linen px-5 py-12"><div className="w-full max-w-md bg-ivory p-8 md:p-11"><Wordmark className="text-2xl" /><h1 className="mb-7 mt-10 text-d3">Sign in to your store</h1><SignInForm area="admin" next={next?.startsWith("/admin") ? next : "/admin"} /></div></main>;
}
