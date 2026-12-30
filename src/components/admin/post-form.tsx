"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { deletePost, savePost, type AdminState, type PostInput } from "@/lib/actions/admin";
import { slugify } from "@/lib/admin-resources";
import { cx } from "@/lib/cx";
import { ArticleView } from "../blog/post";
import { CloseButton, Sheet } from "../ui/sheet";
import { ImageField, uploadImages } from "./image-field";
import { Panel, Status } from "./ui";

/** Wraps the selection, or starts the current line with a mark. */
const TOOLS: [string, string, string, string, boolean][] = [
  ["Heading", "## ", "", "Heading", true], ["Subheading", "### ", "", "Subheading", true], ["Bold", "**", "**", "bold text", false], ["Italic", "*", "*", "italic text", false],
  ["Quote", "> ", "", "A line worth pulling out", true], ["List", "- ", "", "First point", true], ["Link", "[", "](https://)", "link text", false],
];
export function PostForm({ post, categories, scheduled }: { post: PostInput | null; categories: { id: string; name: string; slug: string }[]; scheduled?: boolean }) {
  const [d, setD] = useState<PostInput>(() => post ?? { id: null, title: "", slug: "", excerpt: "", body: "", image_path: null, image_alt: "", author: "", category_id: null, status: "draft", published_at: null, is_featured: false, seo_title: "", seo_description: "" });
  const [state, setState] = useState<AdminState>(null), [dirty, setDirty] = useState(false), [preview, setPreview] = useState(false), [uploading, setUploading] = useState(false), [saving, start] = useTransition();
  const area = useRef<HTMLTextAreaElement>(null), shown = useRef<HTMLDivElement>(null), router = useRouter();
  const set = (change: Partial<PostInput>) => { setD((x) => ({ ...x, ...change })); setDirty(true); setState(null); };
  const errors = state?.errors ?? {}, slug = d.slug || slugify(d.title);
  useEffect(() => { if (!dirty) return; const warn = (e: BeforeUnloadEvent) => e.preventDefault(); addEventListener("beforeunload", warn); return () => removeEventListener("beforeunload", warn); }, [dirty]);
  // the shop reveals pictures on scroll; in the preview everything is simply there
  useEffect(() => { if (preview) shown.current?.querySelectorAll("[data-reveal]").forEach((e) => e.classList.add("in")); }, [preview]);

  const insert = (before: string, after: string, sample: string, line: boolean) => {
    const t = area.current!; let { selectionStart: a } = t; const b = t.selectionEnd;
    if (line) a = d.body.lastIndexOf("\n", a - 1) + 1;
    const chosen = d.body.slice(a, b) || sample, gap = line && a > 0 && d.body.slice(a - 2, a) !== "\n\n" ? "\n" : "";
    const block = line && before === "- " ? chosen.split("\n").map((l) => before + l).join("\n") : before + chosen + after;
    set({ body: d.body.slice(0, a) + gap + block + d.body.slice(b) });
    const from = a + gap.length + before.length;
    requestAnimationFrame(() => { t.focus(); t.setSelectionRange(from, from + chosen.length); });
  };
  const addPictures = async (files: File[]) => {
    if (!files.length) return;
    // after the paragraph being written, so a picture never lands inside a sentence
    const end = d.body.indexOf("\n\n", area.current!.selectionEnd), at = end < 0 ? d.body.length : end;
    setUploading(true);
    const r = await uploadImages(files, "blog");
    setUploading(false);
    if (r.paths.length) { setDirty(true); setD((x) => ({ ...x, body: `${x.body.slice(0, at).trimEnd()}\n\n${r.paths.map((p) => `![Describe this picture](${p})`).join("\n\n")}\n\n${x.body.slice(at).trimStart()}`.trimStart() })); }
    setState(r.problems.length ? { message: r.problems.join(" ") } : null);
  };
  const save = (status: PostInput["status"]) => start(async () => {
    const r = await savePost({ ...d, slug, status }).catch(() => ({ message: "Not saved. Check your connection and try again." }) as Awaited<ReturnType<typeof savePost>>);
    setState(r);
    if (!r?.ok) return;
    setD((x) => ({ ...x, id: r.id ?? x.id, slug, status, published_at: r.published_at ?? null }));
    setDirty(false);
    if (!d.id && r.id) history.replaceState(null, "", `/admin/blog/${r.id}`);
    router.refresh();
  });
  const live = d.status === "published";
  const field = (k: "title" | "slug" | "author" | "image_alt" | "seo_title", label: string, hint?: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div><label htmlFor={`b-${k}`} className="mb-1.5 block text-sm font-medium">{label}</label><input id={`b-${k}`} className="field" value={d[k]} onChange={(e) => set({ [k]: e.target.value })} aria-invalid={errors[k] ? true : undefined} {...props} />{errors[k] ? <p className="mt-1.5 text-sm text-alert">{errors[k]}</p> : hint && <p className="mt-1.5 text-sm text-stone">{hint}</p>}</div>
  );
  return (
    <div className="grid grid-cols-1 items-start gap-5 pb-24 xl:grid-cols-[1.9fr_1fr]">
      <div className="min-w-0 space-y-5">
        <Panel><div className="space-y-5">
          <div><label htmlFor="b-title" className="mb-1.5 block text-sm font-medium">Title</label><input id="b-title" className="field display h-auto py-3 text-[1.75rem]" value={d.title} onChange={(e) => set({ title: e.target.value })} aria-invalid={errors.title ? true : undefined} />{errors.title && <p className="mt-1.5 text-sm text-alert">{errors.title}</p>}</div>
          <div><label htmlFor="b-excerpt" className="mb-1.5 block text-sm font-medium">Excerpt</label><textarea id="b-excerpt" rows={2} maxLength={400} className="field" value={d.excerpt} onChange={(e) => set({ excerpt: e.target.value })} /><p className="mt-1.5 text-sm text-stone">One or two sentences shown on the blog page and under the title</p></div>
          <div><label htmlFor="b-body" className="mb-1.5 block text-sm font-medium">Article</label>
            <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-1 border border-b-0 border-beige bg-linen p-1.5">
              {TOOLS.map(([l, ...t]) => <button key={l} type="button" className="min-h-9 px-3 text-sm transition-colors hover:bg-ivory" onClick={() => insert(...t)}>{l}</button>)}
              <input id="b-pictures" type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="peer sr-only" disabled={uploading} onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; addPictures(files); }} />
              <label htmlFor="b-pictures" className="grid min-h-9 cursor-pointer place-items-center px-3 text-sm transition-colors hover:bg-ivory peer-focus-visible:outline-2 peer-focus-visible:outline-bronze">{uploading ? "Uploading…" : "Add picture"}</label>
            </div>
            <textarea ref={area} id="b-body" rows={26} className="field leading-relaxed" value={d.body} onChange={(e) => set({ body: e.target.value })} aria-invalid={errors.body ? true : undefined} />
            {errors.body ? <p className="mt-1.5 text-sm text-alert">{errors.body}</p> : <p className="mt-1.5 text-sm text-stone">Leave an empty line between paragraphs. Change the words inside ![…] to describe a picture. Use Preview to see the result.</p>}</div>
        </div></Panel>
        <Panel title="Search engines"><div className="space-y-5">{field("slug", "Web address", `/blog/${slug || "title-of-article"}`, { placeholder: slugify(d.title) })}{field("seo_title", "SEO title", "Leave empty to use the article title")}
          <div><label htmlFor="b-seo" className="mb-1.5 block text-sm font-medium">SEO description</label><textarea id="b-seo" rows={2} maxLength={300} className="field" value={d.seo_description} onChange={(e) => set({ seo_description: e.target.value })} /><p className="mt-1.5 text-sm text-stone">Leave empty to use the excerpt</p></div></div></Panel>
      </div>
      <div className="min-w-0 space-y-5 xl:sticky xl:top-8">
        <Panel title="Publishing" aside={<Status value={live ? (scheduled ? "scheduled" : "published") : "draft"} />}><div className="space-y-4">
          <div><label htmlFor="b-date" className="mb-1.5 block text-sm font-medium">Publication date (UTC)</label><input id="b-date" type="datetime-local" className="field" value={d.published_at ? new Date(d.published_at).toISOString().slice(0, 16) : ""} onChange={(e) => set({ published_at: e.target.value ? new Date(`${e.target.value}:00Z`).toISOString() : null })} /><p className="mt-1.5 text-sm text-stone">Leave empty to use the moment you publish. A future date keeps the article back until then.</p></div>
          <label className="flex cursor-pointer items-center gap-3"><input type="checkbox" className="size-4 accent-charcoal" checked={d.is_featured} onChange={(e) => set({ is_featured: e.target.checked })} />Feature at the top of the blog</label>
          {live && <button type="button" className="text-sm underline underline-offset-4" disabled={saving} onClick={() => save("draft")}>Unpublish and keep as a draft</button>}</div></Panel>
        <Panel title="Featured image"><div className="space-y-4"><ImageField label="Image" value={d.image_path ?? ""} folder="blog" hint="Wide or tall, at least 1600 pixels" onChange={(p) => set({ image_path: p || null })} />{d.image_path && field("image_alt", "Describe the image", "For people who cannot see it")}</div></Panel>
        <Panel title="Details"><div className="space-y-4">{field("author", "Author")}
          <div><label htmlFor="b-category" className="mb-1.5 block text-sm font-medium">Category</label><select id="b-category" className="field" value={d.category_id ?? ""} onChange={(e) => set({ category_id: e.target.value || null })}><option value="">None</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select><p className="mt-1.5 text-sm text-stone"><Link href="/admin/manage/topics" className="underline underline-offset-4">Manage article categories</Link></p></div></div></Panel>
        {d.id && <button type="button" className="text-sm text-alert underline underline-offset-4" onClick={() => { if (confirm(`Delete “${d.title}”? This cannot be undone. To take it off the blog but keep it, unpublish it.`)) { setDirty(false); start(async () => { const r = await deletePost(d.id!); if (r) setState(r); }); } }}>Delete article</button>}
      </div>
      <div className="fixed inset-x-0 bottom-0 z-20 flex flex-wrap items-center justify-end gap-3 border-t border-beige bg-ivory px-4 py-3 md:px-10">
        <p role="status" className={cx("mr-auto text-sm lg:ml-[15.5rem]", state?.ok ? "text-sage" : "text-alert")}>{state?.message}</p>
        {live && !scheduled && <Link prefetch={false} href={`/blog/${d.slug}`} className="text-sm underline underline-offset-4 max-sm:hidden">View on the blog</Link>}
        <button type="button" className="btn btn-line btn-sm" onClick={() => setPreview(true)}>Preview</button>
        {!live && <button type="button" className="btn btn-line btn-sm" disabled={saving || uploading} onClick={() => save("draft")}>Save draft</button>}
        <button type="button" className="btn btn-sm min-w-32" disabled={saving || uploading} onClick={() => save("published")}>{saving ? "Saving…" : live ? "Save changes" : "Publish"}</button>
      </div>
      <Sheet open={preview} onClose={() => setPreview(false)} side="full" label="Article preview">
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-beige bg-ivory py-2 pl-5 pr-3"><p className="text-sm">Preview. Only you can see this, and it has not been saved.</p><CloseButton onClick={() => setPreview(false)} label="Close preview" /></div>
        {preview && <div ref={shown} className="bg-ivory text-charcoal"><ArticleView heading="h2" article={{ ...d, published_at: d.published_at ?? new Date().toISOString(), category: categories.find((c) => c.id === d.category_id) ?? null }} /></div>}
      </Sheet>
    </div>
  );
}
