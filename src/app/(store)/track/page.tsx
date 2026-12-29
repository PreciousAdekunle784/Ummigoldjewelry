import type { Metadata } from "next";
import { TrackForm } from "@/components/shop/forms";
import { PageHead } from "@/components/ui/page";
export const metadata: Metadata = { title: "Track an order", description: "Check the status of your UMMIGOLD order with your order number and email.", alternates: { canonical: "/track" } };
export default function TrackPage() {
  return <><PageHead title="Track an order" text="Your order number starts with UG and is on your order confirmation page." crumbs={[["Home", "/"], ["Track an order"]]} /><div className="wrap pb-28"><TrackForm /></div></>;
}
