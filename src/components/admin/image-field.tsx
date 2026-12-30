"use client";
import Image from "next/image";
import { useId, useState } from "react";
import { isPdf, isSample, mediaUrl } from "@/lib/media";
import { browserClient } from "@/lib/supabase/browser";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const PDF = "application/pdf";
const MAX = 15 * 1024 * 1024;
/** Uploads straight to storage as the signed-in owner. The storage policy refuses anyone else. */
export async function uploadImages(files: File[], folder: string, pdf = false) {
  const db = browserClient(), paths: string[] = [], problems: string[] = [];
  await Promise.all(files.map(async (f, i) => {
    if (!(TYPES.includes(f.type) || (pdf && f.type === PDF))) return void problems.push(`${f.name}: use a JPG, PNG, WebP or AVIF image${pdf ? ", or a PDF" : ""}.`);
    if (f.size > MAX) return void problems.push(`${f.name}: larger than 15 MB.`);
    const path = `${folder}/${crypto.randomUUID()}.${f.type.split("/")[1].replace("jpeg", "jpg")}`;
    const { error } = await db.storage.from("media").upload(path, f, { contentType: f.type, cacheControl: "31536000" });
    if (error) problems.push(`${f.name}: ${error.message}`); else paths[i] = path;
  }));
  return { paths: paths.filter(Boolean), problems };
}

export function ImageField({ label, hint, name, value, onChange, folder = "site", pdf }: { label: string; hint?: string; name?: string; value: string; onChange?: (path: string) => void; folder?: string; pdf?: boolean }) {
  const id = useId();
  const [path, setPath] = useState(value), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const set = (p: string) => { setPath(p); onChange?.(p); };
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      {name && <input type="hidden" name={name} value={path} />}
      <div className="flex items-center gap-4">
        <div className="relative size-24 shrink-0 bg-linen">{isPdf(path) ? <a href={mediaUrl(path)} target="_blank" rel="noopener" className="absolute inset-0 grid place-items-center text-sm underline underline-offset-4">Open PDF</a> : path && <Image src={mediaUrl(path)} alt="" fill sizes="96px" className="object-cover" />}</div>
        <div className="text-sm"><input id={id} type="file" accept={[...TYPES, ...(pdf ? [PDF] : [])].join(",")} className="peer sr-only" disabled={busy} onChange={async (e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (!files.length) return; setBusy(true); setError(""); const r = await uploadImages(files.slice(0, 1), folder, pdf); setBusy(false); if (r.paths[0]) set(r.paths[0]); setError(r.problems[0] ?? ""); }} />
          <label htmlFor={id} className="btn btn-line btn-sm cursor-pointer peer-focus-visible:outline-2 peer-focus-visible:outline-bronze">{busy ? "Uploading…" : `${path ? "Replace" : "Upload"} ${pdf ? "image or PDF" : "image"}`}</label>
          {path && <button type="button" className="ml-3 underline underline-offset-4" onClick={() => set("")}>Remove</button>}
          {isSample(path) && <p className="mt-2 text-bronze">Sample image</p>}{hint && <p className="mt-2 max-w-sm text-stone">{hint}</p>}{error && <p role="alert" className="mt-2 text-alert">{error}</p>}</div>
      </div>
    </div>
  );
}
