import { getCollections, getMetals, PAGE_SIZE, searchProducts, SORTS, type Collection, type Sort } from "@/lib/catalog";
import { getContent } from "@/lib/content";
import { cx } from "@/lib/cx";
import { toMinor } from "@/lib/money";
import { Listing } from "./filters";
import { ProductCard } from "./product-card";

export type Search = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.slice(0, 200);
const many = (v: string | string[] | undefined) => one(v)?.split(",").filter(Boolean);
const amount = (v: string | undefined) => (v && /^\d{1,9}$/.test(v) ? Number(v) : undefined);

export async function ListingPage({ search, within }: { search: Search; within?: Collection }) {
  const [collections, metals, { store }] = await Promise.all([getCollections(), getMetals(), getContent()]);
  const sort = one(search.sort), page = Math.min(Math.max(amount(one(search.page)) ?? 1, 1), 40);
  const min = amount(one(search.min)), max = amount(one(search.max));
  const { products, total } = await searchProducts({
    q: one(search.q), page, metals: many(search.metal), inStock: !!one(search.stock), sort: sort && sort in SORTS ? (sort as Sort) : undefined,
    collections: within && !within.rule ? [within.slug] : many(search.type), rule: within?.rule,
    min: min == null ? undefined : toMinor(min, store.currency), max: max == null ? undefined : toMinor(max, store.currency),
  });
  const manual = collections.filter((c) => !c.rule);
  const option = (c: Collection) => ({ value: c.slug, label: c.name });
  // inside a hand-picked collection the type filter would fight with it, so it is left out
  const show = !within || !!within.rule;
  return (
    <Listing categories={show ? manual.filter((c) => c.kind === "category").map(option) : []} edits={show ? manual.filter((c) => c.kind === "edit").map(option) : []}
      metals={metals} sorts={Object.entries(SORTS).map(([value, label]) => ({ value, label }))} total={total} shown={products.length} more={products.length < total && products.length >= PAGE_SIZE * page}>
      <div className="grid grid-flow-row-dense grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-5 md:gap-y-14">
        {products.map((p, i) => {
          const large = products.length > 6 && (i % 9 === 0 || i % 9 === 7);
          return <div key={p.id} className={cx(large && "col-span-2 md:row-span-2", large && i % 9 === 7 && "md:col-start-2")}><ProductCard product={p} priority={i < 2} sizes={large ? "(min-width: 1024px) 54vw, 100vw" : "(min-width: 1024px) 27vw, (min-width: 768px) 32vw, 50vw"} /></div>;
        })}
      </div>
    </Listing>
  );
}
