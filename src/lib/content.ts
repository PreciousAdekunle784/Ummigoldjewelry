import "server-only";
import { unstable_cache } from "next/cache";
import { isPreview, PREVIEW_ORDERS } from "./env";
import * as preview from "./preview";
import { publicClient } from "./supabase/server";
import type { Tables } from "./database.types";
import { defaults, type ContentKey, type SiteContent } from "./site-content";

const load = unstable_cache(
  async () => {
    const { data, error } = await publicClient().from("site_content").select("key, value");
    if (error) throw new Error(`Could not load site content: ${error.message}`);
    return data;
  },
  ["site-content"],
  { tags: ["content"], revalidate: 600 },
);

/** Saved content over defaults, so a field added later still has a value. */
export async function getContent(): Promise<SiteContent> {
  if (isPreview) return { ...(defaults as unknown as SiteContent), announcement: { enabled: true, messages: [{ text: PREVIEW_ORDERS, href: "" }] } };
  const rows = await load();
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(defaults) as ContentKey[]) {
    out[key] = { ...defaults[key], ...(rows.find((r) => r.key === key)?.value as object | undefined) };
  }
  return out as SiteContent;
}

const cached = <T>(name: string, sample: T, fn: () => PromiseLike<{ data: T | null; error: { message: string } | null }>) => {
  const live = unstable_cache(
    async () => {
      const { data, error } = await fn();
      if (error) throw new Error(`Could not load ${name}: ${error.message}`);
      return data as T;
    },
    [name],
    { tags: ["content"], revalidate: 600 },
  );
  return async () => (isPreview ? sample : live());
};

export const getTestimonials = cached("testimonials", [], () =>
  publicClient().from("testimonials").select("id, author, detail, quote").eq("is_published", true).order("position").limit(9));
export const getFaqs = cached("faqs", preview.faqs, () => publicClient().from("faqs").select("*").order("position"));
export const getPages = cached("pages", preview.pages, () => publicClient().from("pages").select("*"));
/** Published articles, newest first. A date in the future keeps an article back until then. */
const POST = "id, slug, title, excerpt, image_path, image_alt, author, is_featured, published_at, category:blog_categories(slug, name)";
export type PostCard = Pick<Tables<"blog_posts">, "id" | "slug" | "title" | "excerpt" | "image_path" | "image_alt" | "author" | "is_featured" | "published_at"> & { category: Pick<Tables<"blog_categories">, "slug" | "name"> | null };
export type Post = PostCard & Pick<Tables<"blog_posts">, "body" | "seo_title" | "seo_description" | "updated_at">;
const livePosts = unstable_cache(
  async (): Promise<PostCard[]> => {
    const { data, error } = await publicClient().from("blog_posts").select(POST).eq("status", "published").lte("published_at", new Date().toISOString()).order("published_at", { ascending: false }).limit(500);
    if (error) throw new Error(`Could not load articles: ${error.message}`);
    return data;
  },
  ["posts"],
  { tags: ["blog"], revalidate: 300 },
);
export const getPosts = async () => (isPreview ? [] : livePosts());
const livePost = unstable_cache(
  async (slug: string): Promise<Post | null> => {
    const { data, error } = await publicClient().from("blog_posts").select("*, category:blog_categories(slug, name)").eq("slug", slug).eq("status", "published").lte("published_at", new Date().toISOString()).maybeSingle();
    if (error) throw new Error(`Could not load the article: ${error.message}`);
    return data;
  },
  ["post"],
  { tags: ["blog"], revalidate: 300 },
);
export const getPost = async (slug: string) => (isPreview ? null : livePost(slug));
export const getShippingMethods = cached("shipping", preview.shipping, () =>
  publicClient().from("shipping_methods").select("*").eq("is_active", true).order("position"));
