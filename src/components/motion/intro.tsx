"use client";
import { useEffect, useState } from "react";
import { MakersMark } from "../ui/brand";

/** The opening: the maker's mark is struck, the name rises, and the page is uncovered. Once per visit, two seconds. */
export function Intro() {
  const [done, setDone] = useState(false);
  const lift = () => { const d = document.documentElement.dataset; if (d.intro === "on") d.intro = "out"; };
  useEffect(() => {
    const root = document.documentElement;
    if (!root.dataset.intro) { setDone(true); return; }
    const end = () => { delete root.dataset.intro; setDone(true); };
    const t = setTimeout(lift, 1900);
    // however it was dismissed, the panel is taken away once it has lifted
    let last: ReturnType<typeof setTimeout>;
    const watch = new MutationObserver(() => { if (root.dataset.intro !== "on") { watch.disconnect(); last = setTimeout(end, 950); } });
    if (root.dataset.intro !== "on") last = setTimeout(end, 950); // skipped before this script arrived
    else watch.observe(root, { attributeFilter: ["data-intro"] });
    const key = (e: KeyboardEvent) => e.key === "Escape" && lift();
    window.addEventListener("keydown", key);
    window.addEventListener("wheel", lift, { once: true, passive: true });
    window.addEventListener("touchmove", lift, { once: true, passive: true });
    return () => { clearTimeout(t); clearTimeout(last); watch.disconnect(); window.removeEventListener("keydown", key); window.removeEventListener("wheel", lift); window.removeEventListener("touchmove", lift); };
  }, []);
  if (done) return null;
  return (
    <div className="intro">
      <div aria-hidden className="intro-in">
        <MakersMark className="intro-mark size-20 md:size-24" />
        <p className="display intro-name">{[..."UMMIGOLD"].map((c, i) => <span key={i} className="word"><span style={{ "--i": i } as React.CSSProperties}>{c}</span></span>)}</p>
      </div>
      <button type="button" className="intro-skip">Skip intro</button>
    </div>
  );
}
