import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostForm } from "@/components/admin/post-form";
import { Head } from "@/components/admin/ui";
import type { PostInput } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/guard";
export const metadata: Metadata = { title: "Edit article" };
export default async function EditArticle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, db = await requireAdmin();
  const [{ data: post }, { data: categories }] = await Promise.all([
    id === "new" ? { data: null } : db.from("blog_posts").select("id, title, slug, excerpt, body, image_path, image_alt, author, category_id, status, published_at, is_featured, seo_title, seo_description").eq("id", id).maybeSingle(),
    db.from("blog_categories").select("id, name, slug").order("position"),
  ]);
  if (id !== "new" && !post) notFound();
  return <><p className="mb-2 text-sm"><Link href="/admin/blog" className="text-stone hover:underline">Articles</Link></p><Head title={post ? "Edit article" : "Write an article"} /><PostForm post={post as PostInput | null} categories={categories ?? []} scheduled={!!post?.published_at && new Date(post.published_at) > new Date()} /></>;
}
