import Link from "next/link";
import { getCollections, getFacets, getSpecFields, PAGE_SIZE, searchProducts, SORTS, type Collection, type Sort } from "@/lib/catalog";
import { getContent } from "@/lib/content";
import { cx } from "@/lib/cx";
import { toMinor } from "@/lib/money";
import { specText, specValues } from "@/lib/specs";
import { Listing, type Group, type SpecFilter } from "./filters";
import { Newsletter } from "./newsletter";
import { ProductCard } from "./product-card";

export type Search = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.slice(0, 400);
const many = (v: string | string[] | undefined, by = ",") => one(v)?.split(by).filter(Boolean) ?? [];
const amount = (v: string | undefined) => (v && /^\d{1,9}$/.test(v) ? Number(v) : undefined);

export async function ListingPage({ search, within }: { search: Search; within?: Collection }) {
  const [collections, fields, facets, { store }] = await Promise.all([getCollections(), getSpecFields(), getFacets(), getContent()]);
  const live = new Set(facets.flatMap((f) => f.collection_slugs ?? []));
  const department = within?.kind === "category" && !within.parent_id ? within : undefined;
  if (within?.kind === "category" && !live.has(within.slug)) return <Soon category={within} />;

  // inside a department the type filter lists its own categories; inside a single category or a hand-picked edit it is left out
  const top = collections.filter((c) => c.kind === "category" && !c.parent_id);
  const inside = (d: Collection) => collections.filter((c) => c.parent_id === d.id && live.has(c.slug));
  const option = (c: Collection) => ({ value: c.slug, label: c.name });
  const open = !within || !!within.rule;
  const groups: Group[] = department ? [{ items: inside(department).map(option) }] : open ? top.filter((d) => live.has(d.slug)).map((d) => ({ department: option(d), items: inside(d).map(option) })) : [];
  const edits = open ? collections.filter((c) => c.kind === "edit" && !c.rule && live.has(c.slug)).map(option) : [];
  const chosen = many(search.type).filter((s) => groups.some((g) => g.department?.value === s || g.items.some((i) => i.value === s)) || edits.some((e) => e.value === s));

  // only specifications that every department in view uses are offered, so bags are never filtered by gold purity
  const base = within && !within.rule ? [within.slug] : [];
  const scope = facets.filter((f) => [base, chosen].every((l) => !l.length || l.some((s) => f.collection_slugs?.includes(s))));
  const keys = top.filter((d) => scope.some((f) => f.department_slug === d.slug)).map((d) => d.spec_keys);
  const specs: SpecFilter[] = fields.filter((f) => f.is_filter && keys.length && keys.every((k) => k.includes(f.key))).map((f) => ({
    key: f.key, label: f.label,
    options: [...new Set(scope.flatMap((p) => specValues(p, f.key)))].sort((a, b) => a.localeCompare(b, "en", { numeric: true })).map((value) => ({ value, label: specText(f, value) })),
  })).filter((f) => f.options.length > (f.key === "purity" || search[`s_${f.key}`] ? 0 : 1)); // one choice is not a filter, but customers look for the purity

  const sort = one(search.sort), page = Math.min(Math.max(amount(one(search.page)) ?? 1, 1), 40);
  const min = amount(one(search.min)), max = amount(one(search.max));
  const { products, total } = await searchProducts({
    q: one(search.q), page, inStock: !!one(search.stock), sort: sort && sort in SORTS ? (sort as Sort) : undefined,
    collections: chosen.length ? chosen : base, rule: within?.rule,
    specs: Object.fromEntries(specs.map((f) => [f.key, many(search[`s_${f.key}`], "|")])),
    min: min == null ? undefined : toMinor(min, store.currency), max: max == null ? undefined : toMinor(max, store.currency),
  });
  return (
    <Listing groups={groups} edits={edits} specs={specs} sorts={Object.entries(SORTS).map(([value, label]) => ({ value, label }))} total={total} shown={products.length} more={products.length < total && products.length >= PAGE_SIZE * page}>
      <div className="grid grid-flow-row-dense grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-5 md:gap-y-14">
        {products.map((p, i) => {
          const large = products.length > 6 && (i % 9 === 0 || i % 9 === 7);
          return <div key={p.id} className={cx(large && "col-span-2 md:row-span-2", large && i % 9 === 7 && "md:col-start-2")}><ProductCard product={p} priority={i < 2} sizes={large ? "(min-width: 1024px) 54vw, 100vw" : "(min-width: 1024px) 27vw, (min-width: 768px) 32vw, 50vw"} /></div>;
        })}
      </div>
    </Listing>
  );
}

/** A category with nothing in it yet says so, instead of showing an empty grid and filters. */
const Soon = ({ category: c }: { category: Collection }) => (
  <section className="wrap grid items-end gap-x-16 gap-y-10 pb-[clamp(8rem,14vw,13rem)] md:grid-cols-[1.4fr_1fr]">
    <div><h2 className="max-w-[12em] text-d2">{c.name} are on their way</h2><p className="mt-5 max-w-md text-lg text-stone">Nothing is on sale here yet. Leave your email and we will write when the first ones arrive.</p>
      <Link href="/shop" className="link mt-7 inline-block">See what is in the shop today</Link></div>
    <Newsletter light />
  </section>
);
