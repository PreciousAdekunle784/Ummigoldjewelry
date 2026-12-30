"use client";
import { useEffect, useRef } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./icons";

/** A native dialog: focus is trapped, Escape closes it, and focus returns to where it was. */
export function Sheet({ open, onClose, side, label, className, children }: {
  open: boolean; onClose: () => void; side: "left" | "right" | "top" | "center" | "full" | "menu"; label: string; className?: string; children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} aria-label={label} className={cx("sheet", `sheet-${side}`, className)} onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}>
      {children}
    </dialog>
  );
}
export function CloseButton({ onClick, label = "Close", className }: { onClick: () => void; label?: string; className?: string }) {
  return <button type="button" onClick={onClick} aria-label={label} className={cx("grid size-11 place-items-center transition-colors hover:text-bronze", className)}><Icon name="close" /></button>;
}
