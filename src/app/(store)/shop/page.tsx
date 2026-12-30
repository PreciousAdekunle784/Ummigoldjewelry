import type { Metadata } from "next";
import { ListingPage, type Search } from "@/components/shop/listing-page";
import { PageHead } from "@/components/ui/page";

export const metadata: Metadata = { title: "Shop everything", description: "Jewellery, bags and wristwatches. Filter by type, material, price and availability.", alternates: { canonical: "/shop" } };

export default async function ShopPage({ searchParams }: { searchParams: Promise<Search> }) {
  const search = await searchParams;
  const q = typeof search.q === "string" ? search.q : "";
  return (
    <>
      <PageHead title={q ? `Results for “${q}”` : "Everything"} crumbs={[["Home", "/"], ["Shop"]]} />
      <ListingPage search={search} />
    </>
  );
}
