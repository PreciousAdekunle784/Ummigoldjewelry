import Link from "next/link";
export default function NotFound() {
  return <div className="wrap py-28 text-center"><h1 className="text-d2">We could not find that page</h1><p className="mx-auto mt-4 max-w-md text-stone">It may have moved, or the piece may no longer be available.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/shop" className="btn">Shop all jewellery</Link><Link href="/track" className="btn btn-line">Track an order</Link></div></div>;
}
