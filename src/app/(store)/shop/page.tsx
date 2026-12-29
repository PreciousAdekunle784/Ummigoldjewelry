import type { Metadata } from "next";
import { ListingPage, type Search } from "@/components/shop/listing-page";
import { PageHead } from "@/components/ui/page";

export const metadata: Metadata = { title: "Shop all jewellery", description: "Browse every ring, necklace, bracelet and pair of earrings. Filter by type, metal, price and availability.", alternates: { canonical: "/shop" } };

export default async function ShopPage({ searchParams }: { searchParams: Promise<Search> }) {
  const search = await searchParams;
  const q = typeof search.q === "string" ? search.q : "";
  return (
    <>
      <PageHead title={q ? `Results for “${q}”` : "All jewellery"} crumbs={[["Home", "/"], ["Shop"]]} />
      <ListingPage search={search} />
    </>
  );
}
