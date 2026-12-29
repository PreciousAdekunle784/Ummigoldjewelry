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
  const show = (i: number) => {
    const n = (i + images.length) % images.length;
    setAt(n);
    setClose(false);
    strip.current?.scrollTo({ left: n * strip.current.clientWidth, behavior: "smooth" });
  };
  if (!images.length) return <div className="relative aspect-[4/5] bg-linen"><Photo path={null} alt="" sizes="50vw" /></div>;
  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {images.length > 1 && (
        <ul className="flex gap-2 md:w-20 md:flex-col">
          {images.map((im, i) => (
            <li key={im.path} className="max-md:w-16"><button type="button" onClick={() => show(i)} aria-label={`Show image ${i + 1} of ${images.length}`} aria-current={i === at}
              className={cx("relative block aspect-[4/5] w-full bg-linen transition-opacity", i === at ? "outline outline-1 outline-offset-2 outline-charcoal" : "opacity-70 hover:opacity-100")}><Photo path={im.path} alt="" sizes="80px" label={false} /></button></li>
          ))}
        </ul>
      )}
      <div className="relative min-w-0 flex-1">
        <div ref={strip} className="no-bar flex snap-x snap-mandatory overflow-x-auto" onScroll={(e) => { const n = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth); if (n !== at) setAt(n); }}>
          {images.map((im, i) => (
            <button key={im.path} type="button" onClick={() => { setAt(i); setZoom(true); }} aria-label={`Zoom in on image ${i + 1}: ${im.alt || name}`}
              className="group relative aspect-[4/5] w-full shrink-0 cursor-zoom-in snap-center overflow-hidden bg-linen" style={{ "--x": "50%", "--y": "50%" } as React.CSSProperties}
              onPointerMove={(e) => { if (e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--x", `${((e.clientX - r.left) / r.width) * 100}%`); e.currentTarget.style.setProperty("--y", `${((e.clientY - r.top) / r.height) * 100}%`); }}>
              <Photo path={im.path} alt={im.alt || name} sizes="(min-width: 1024px) 52vw, 100vw" priority={i === 0} className="origin-[var(--x)_var(--y)] transition-transform duration-500 ease-silk [@media(hover:hover)]:group-hover:scale-[1.8]" />
            </button>
          ))}
        </div>
      </div>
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
