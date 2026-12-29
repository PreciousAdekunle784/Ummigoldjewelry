import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/admin/nav";
import { Wordmark } from "@/components/ui/brand";
import { signOut } from "@/lib/actions/account";
import { requireAdmin } from "@/lib/guard";
export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | UMMIGOLD dashboard" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const db = await requireAdmin();
  const count = { count: "exact" as const, head: true };
  const [orders, messages, reviews] = await Promise.all([
    db.from("orders").select("id", count).in("status", ["received", "processing"]), db.from("contact_messages").select("id", count).eq("is_handled", false), db.from("reviews").select("id", count).eq("status", "pending"),
  ]);
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15.5rem_1fr]">
      <aside className="flex flex-wrap items-center justify-between bg-charcoal p-3 text-ivory lg:sticky lg:top-0 lg:h-screen lg:flex-col lg:flex-nowrap lg:items-stretch lg:justify-start lg:overflow-y-auto lg:px-4 lg:py-7">
        <Link href="/admin" className="px-3 text-xl lg:self-start" aria-label="Dashboard overview"><Wordmark /></Link>
        <AdminNav counts={{ "/admin/orders": orders.count ?? 0, "/admin/messages": messages.count ?? 0, "/admin/reviews": reviews.count ?? 0 }}>
          <Link href="/" className="block px-3 py-1.5 text-ivory/75 hover:text-ivory">View the shop</Link>
          <form action={signOut}><button className="px-3 py-1.5 text-ivory/75 hover:text-ivory">Sign out</button></form>
        </AdminNav>
      </aside>
      <main className="min-w-0 px-4 py-8 md:px-8 lg:px-10">{children}</main>
    </div>
  );
}
