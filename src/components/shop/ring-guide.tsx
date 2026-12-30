"use client";
import Image from "next/image";
import Link from "next/link";
import { createContext, use, useState } from "react";
import Markdown from "react-markdown";
import { isPdf, mediaUrl } from "@/lib/media";
import type { SiteContent } from "@/lib/site-content";
import { MakersMark } from "../ui/brand";
import { CloseButton, Sheet } from "../ui/sheet";

const Open = createContext<() => void>(() => {});
/** One guide for the whole shop, edited in the dashboard: an image or PDF, written instructions, or both. */
export function RingGuideProvider({ guide, children }: { guide: SiteContent["ring_guide"]; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return <Open value={() => setOpen(true)}>{children}<RingGuide guide={guide} open={open} onClose={() => setOpen(false)} /></Open>;
}
export function RingGuideButton() {
  const open = use(Open);
  return <button type="button" onClick={open} className="link inline-flex items-center gap-2 font-medium"><svg viewBox="0 0 20 20" className="size-4 text-bronze" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden><circle cx="10" cy="10" r="7.5" /><path d="M2.5 10h15M5 8.2 2.5 10 5 11.8M15 8.2l2.5 1.8-2.5 1.8" /></svg>Find your ring size</button>;
}

function RingGuide({ guide: g, open, onClose }: { guide: SiteContent["ring_guide"]; open: boolean; onClose: () => void }) {
  const ready = !!(g.file || g.text);
  return (
    <Sheet open={open} onClose={onClose} side="right" label={g.title} className="!w-[min(44rem,100%)]">
      <div className="flex min-h-full flex-col">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-beige bg-ivory py-3 pl-6 pr-3"><h2 className="text-d4">{g.title}</h2><CloseButton onClick={onClose} label="Close sizing guide" /></div>
        {ready ? (
          <div className="flex flex-1 flex-col gap-8 p-6 md:p-10">
            {g.text && <div className="prose"><Markdown>{g.text}</Markdown></div>}
            {isPdf(g.file) ? (
              <>
                {open && <iframe src="/ring-size-guide" title={g.title} className="min-h-[60vh] w-full flex-1 border border-beige bg-white max-md:hidden" />}
                <a href="/ring-size-guide" target="_blank" rel="noopener" className="btn w-full md:btn-line">Open the sizing guide (PDF)</a>
              </>
            ) : g.file && (
              <a href={mediaUrl(g.file)} target="_blank" rel="noopener" className="block" aria-label="Open the sizing guide at full size">
                <Image src={mediaUrl(g.file)} alt={g.title} width={1240} height={1600} sizes="(min-width: 768px) 40rem, 100vw" className="h-auto w-full" /><span className="mt-3 block text-sm text-stone">Open at full size</span></a>
            )}
          </div>
        ) : (
          <div className="grid flex-1 content-center justify-items-center px-8 py-16 text-center">
            <span className="relative grid size-56 place-items-center text-champagne" aria-hidden>
              <span className="absolute inset-0 rounded-full border-[10px] border-champagne/35" /><span className="absolute inset-[10px] rounded-full border border-champagne" /><MakersMark className="size-14" />
            </span>
            <p className="display mt-10 text-d2">Available soon</p>
            <p className="mt-5 max-w-sm text-lg text-stone">{g.pending}</p>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-beige p-6"><p className="text-stone">Unsure between two sizes?</p><Link href="/contact?subject=Ring%20size" onClick={onClose} className="btn btn-sm">Ask us about your size</Link></div>
      </div>
    </Sheet>
  );
}
