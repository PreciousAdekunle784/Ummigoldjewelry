"use client";
import { useEffect, useState } from "react";
import { Icon } from "../ui/icons";

export function Share({ url, title, image }: { url: string; title: string; image?: string }) {
  const [said, setSaid] = useState(""), [native, setNative] = useState(false);
  useEffect(() => setNative(!!navigator.share), []);
  const u = encodeURIComponent(url), t = encodeURIComponent(title);
  const places = [
    ["WhatsApp", `https://wa.me/?text=${t}%20${u}`, "whatsapp"], ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`, "facebook"], ["Pinterest", `https://pinterest.com/pin/create/button/?url=${u}&description=${t}${image ? `&media=${encodeURIComponent(image)}` : ""}`, "pinterest"],
    ["X", `https://twitter.com/intent/tweet?url=${u}&text=${t}`, null],
  ] as const;
  const item = "inline-flex min-h-11 items-center gap-2 transition-colors hover:text-bronze";
  return (
    <section aria-label="Share this article" className="mx-auto flex max-w-[43rem] flex-wrap items-center gap-x-6 gap-y-1 border-y border-beige px-5 py-4 md:px-0">
      <h2 className="font-sans text-base text-stone">Share</h2>
      {places.map(([l, h, icon]) => <a key={l} href={h} target="_blank" rel="noopener noreferrer" className={item} aria-label={`Share on ${l}`}>{icon && <Icon name={icon} />}{l}</a>)}
      <button type="button" className={item} onClick={async () => { try { await navigator.clipboard.writeText(url); setSaid("Link copied"); } catch { setSaid(url); } }}>Copy link</button>
      {native && <button type="button" className={item} onClick={() => navigator.share({ title, url }).catch(() => {})}>More</button>}
      <p role="status" className="text-sm text-sage empty:hidden">{said}</p>
    </section>
  );
}
