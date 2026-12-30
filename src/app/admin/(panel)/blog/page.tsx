import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { date, Head, Pager, Saved, Status, Table, term } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/guard";
import { mediaUrl } from "@/lib/media";
export const metadata: Metadata = { title: "Articles" };
const SIZE = 25;
export default async function Articles({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const s = await searchParams, page = Math.max(1, Number(s.page) || 1), q = term(s.q ?? ""), db = await requireAdmin();
  let query = db.from("blog_posts").select("id, title, status, published_at, updated_at, image_path, is_featured, author, category:blog_categories(name)", { count: "exact" });
  if (q) query = query.ilike("title", `%${q}%`);
  if (s.status === "draft" || s.status === "published") query = query.eq("status", s.status);
  const { data, count, error } = await query.order("updated_at", { ascending: false }).range((page - 1) * SIZE, page * SIZE - 1);
  if (error) throw new Error(error.message);
  const now = new Date();
  return (
    <>
      <Head title="Articles" text="Write, preview and publish articles for the blog. Drafts are only visible here."><Link href="/admin/blog/new" className="btn btn-sm">Write an article</Link></Head><Saved search={s} />
      <form className="mb-4 flex flex-wrap gap-2"><input name="q" type="search" defaultValue={s.q} aria-label="Search articles" placeholder="Search by title" className="field max-w-xs" /><select name="status" defaultValue={s.status ?? ""} aria-label="Status" className="field w-auto"><option value="">All</option><option value="published">Published</option><option value="draft">Drafts</option></select><button className="btn btn-line px-5">Search</button></form>
      <Table head={["Article", "Status", "Category", "Author", "Published"]} empty={!data.length && (q || s.status ? "No articles match." : "No articles yet. Write your first one.")}>
        {data.map((p) => <tr key={p.id}><td><Link href={`/admin/blog/${p.id}`} className="flex items-center gap-4 font-medium hover:underline"><span className="relative h-14 w-11 shrink-0 bg-linen">{p.image_path && <Image src={mediaUrl(p.image_path)} alt="" fill sizes="44px" className="object-cover" />}</span>{p.title}{p.is_featured && <span className="text-sm font-normal text-bronze">Featured</span>}</Link></td>
          <td><Status value={p.status === "published" && new Date(p.published_at!) > now ? "scheduled" : p.status} /></td><td>{p.category?.name}</td><td>{p.author}</td><td className="whitespace-nowrap">{p.status === "published" && date(p.published_at)}</td></tr>)}
      </Table><Pager page={page} pages={Math.ceil((count ?? 0) / SIZE)} query={{ q: s.q, status: s.status }} />
    </>
  );
}
