"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { mediaUrl } from "@/lib/media";
import { Icon } from "../ui/icons";
import { CloseButton, Sheet } from "../ui/sheet";
import { Photo } from "./bits";

export function Gallery({ images, name }: { images: { path: string; alt: string }[]; name: string }) {
  const [at, setAt] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [close, setClose] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const last = useRef(-1);
  const go = (n: number) => { if (n !== at) last.current = at; setAt(n); };
  const show = (i: number) => {
    const n = (i + images.length) % images.length;
    go(n);
    setClose(false);
    strip.current?.scrollTo({ left: n * strip.current.clientWidth, behavior: "smooth" });
  };
  if (!images.length) return <div className="relative aspect-[4/5] bg-linen"><Photo path={null} alt="" sizes="50vw" /></div>;
  return (
    <div className="relative lg:h-full">
      {/* a strip to swipe on touch screens; on larger ones the same pictures are stacked and open over each other */}
      <div ref={strip} data-shot className="no-bar relative flex snap-x snap-mandatory overflow-x-auto bg-linen lg:h-full lg:overflow-hidden" onScroll={(e) => { const n = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth); if (n !== at && matchMedia("(max-width: 1023px)").matches) go(n); }}>
        {images.map((im, i) => (
          <button key={im.path} type="button" data-cursor="Zoom" data-state={i === at ? "now" : i === last.current ? "last" : undefined} onClick={() => { go(i); setZoom(true); }} aria-label={`Zoom in on image ${i + 1}: ${im.alt || name}`}
            className="gallery-shot group relative aspect-[4/5] w-full shrink-0 cursor-zoom-in snap-center overflow-hidden bg-linen lg:aspect-auto" style={{ "--px": "50%", "--py": "50%" } as React.CSSProperties}
            onPointerMove={(e) => { if (e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--px", `${((e.clientX - r.left) / r.width) * 100}%`); e.currentTarget.style.setProperty("--py", `${((e.clientY - r.top) / r.height) * 100}%`); }}>
            <span className="absolute inset-0 origin-[var(--px)_var(--py)] transition-transform duration-700 ease-out [@media(hover:hover)]:group-hover:scale-[1.55]"><Photo path={im.path} alt={im.alt || name} sizes="(min-width: 1024px) 60vw, 100vw" priority={i === 0} /></span>
          </button>
        ))}
      </div>
      {images.length > 1 && (
        <ul className="z-10 flex gap-2 max-lg:mt-3 max-lg:px-[clamp(1.25rem,4vw,4rem)] lg:absolute lg:bottom-8 lg:left-[clamp(1.25rem,4vw,4rem)]">
          {images.map((im, i) => (
            <li key={im.path} className="w-16"><button type="button" onClick={() => show(i)} aria-label={`Show image ${i + 1} of ${images.length}`} aria-current={i === at}
              className={cx("relative block aspect-[4/5] w-full overflow-hidden bg-linen outline-offset-0 transition-[opacity,translate] duration-500 ease-out", i === at ? "outline-1 outline-charcoal lg:-translate-y-1.5" : "opacity-60 outline-1 outline-beige hover:opacity-100")}><Photo path={im.path} alt="" sizes="80px" label={false} /></button></li>
          ))}
        </ul>
      )}
      <Sheet open={zoom} onClose={() => { setZoom(false); setClose(false); }} side="full" label={`${name}, enlarged images`}>
        <div className="relative h-full overflow-auto overscroll-contain bg-ivory" onKeyDown={(e) => { if (e.key === "ArrowRight") show(at + 1); if (e.key === "ArrowLeft") show(at - 1); }}>
          <button type="button" onClick={() => setClose(!close)} aria-label={close ? "Zoom out" : "Zoom in"} className={cx("relative block", close ? "h-[220%] w-[220%] cursor-zoom-out" : "h-full w-full cursor-zoom-in")}>
            {zoom && <Image src={mediaUrl(images[at].path)} alt={images[at].alt || name} fill sizes={close ? "220vw" : "100vw"} className="object-contain" />}
          </button>
        </div>
        <CloseButton onClick={() => setZoom(false)} label="Close enlarged image" className="absolute right-4 top-4 bg-ivory" />
        {images.length > 1 && (
          <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-3">
            <button type="button" className="grid size-11 place-items-center bg-ivory" onClick={() => show(at - 1)} aria-label="Previous image"><Icon name="left" /></button>
            <span className="bg-ivory px-3 py-1.5 text-sm tabular-nums">{at + 1} of {images.length}</span>
            <button type="button" className="grid size-11 place-items-center bg-ivory" onClick={() => show(at + 1)} aria-label="Next image"><Icon name="right" /></button>
          </div>
        )}
      </Sheet>
    </div>
  );
}
