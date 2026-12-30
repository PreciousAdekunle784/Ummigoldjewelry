import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ProfileForm, ReviewForm } from "@/components/shop/forms";
import { signOut } from "@/lib/actions/account";
import { formatMoney } from "@/lib/money";
import { getUser, serviceClient, sessionClient } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "Your account", robots: { index: false } };
const LABEL: Record<string, string> = { received: "Received", processing: "Being prepared", shipped: "On its way", delivered: "Delivered", cancelled: "Cancelled" };

export default async function AccountPage() {
  const user = await getUser();
  if (!user) redirect("/account/login");
  const db = await sessionClient(); // row security returns only this customer's records
  const [{ data: profile }, { data: orders }, { data: reviews }] = await Promise.all([
    db.from("profiles").select("*").eq("id", user.id).single(),
    db.from("orders").select("*, items:order_items(id, product_id, name, quantity)").eq("user_id", user.id).order("created_at", { ascending: false }),
    serviceClient().from("reviews").select("product_id").eq("user_id", user.id),
  ]);
  const reviewed = new Set(reviews?.map((r) => r.product_id));
  return (
    <div className="wrap pb-44 pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4"><h1 className="text-d2">{profile?.full_name ? `Hello, ${profile.full_name.split(" ")[0]}` : "Your account"}</h1><form action={signOut}><button className="link">Sign out</button></form></div>
      <div className="mt-12 grid gap-x-20 gap-y-14 lg:grid-cols-[1.7fr_1fr]">
        <section><h2 className="text-d3">Orders</h2>
          {!orders?.length ? <p className="mt-4 text-stone">No orders yet. <Link href="/shop" className="text-charcoal underline underline-offset-4">Browse the collection</Link></p> : (
            <ul className="mt-5 divide-y divide-beige border-y border-beige">{orders.map((o) => (
              <li key={o.id} className="py-6"><div className="flex flex-wrap justify-between gap-x-6 gap-y-1"><p><Link href={`/order/${o.number}`} className="link font-medium">{o.number}</Link><span className="ml-4 text-stone">{new Date(o.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span></p><p>{LABEL[o.status]}{o.payment_status === "unpaid" && o.status !== "cancelled" && ", awaiting payment"}<span className="ml-5 tabular-nums">{formatMoney(o.total, o.currency)}</span></p></div>
                <p className="mt-2 text-stone">{o.items.map((i) => (i.quantity > 1 ? `${i.quantity} × ${i.name}` : i.name)).join(", ")}</p>
                {o.status === "delivered" && o.items.filter((i) => i.product_id && !reviewed.has(i.product_id)).map((i) => <ReviewForm key={i.id} productId={i.product_id!} name={i.name} />)}</li>
            ))}</ul>
          )}</section>
        <section><h2 className="mb-5 text-d3">Your details</h2><p className="mb-5 text-stone">{user.email}</p><ProfileForm name={profile?.full_name ?? ""} phone={profile?.phone ?? ""} /></section>
      </div>
    </div>
  );
}
