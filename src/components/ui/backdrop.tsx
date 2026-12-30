import { getImageProps } from "next/image";
import { cx } from "@/lib/cx";
import { mediaUrl } from "@/lib/media";

/** One picture element: phones download the portrait crop, everything else the wide one. */
export function Backdrop({ wide, tall, priority, className }: { wide: string; tall?: string; priority?: boolean; className?: string }) {
  const common = { alt: "", sizes: "100vw", quality: 82 };
  const { props: desktop } = getImageProps({ ...common, src: mediaUrl(wide), width: 2200, height: 1210 });
  const { props: { srcSet, ...mobile } } = getImageProps({ ...common, src: mediaUrl(tall || wide), width: 1000, height: 1500, ...(priority ? { loading: "eager", fetchPriority: "high" } : {}) });
  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={desktop.srcSet} sizes="100vw" />
      <source srcSet={srcSet} sizes="100vw" />
      <img {...mobile} alt="" className={cx("absolute inset-0 h-full w-full object-cover", className)} />
    </picture>
  );
}
