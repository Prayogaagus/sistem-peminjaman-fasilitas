"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import styles from "./Modal.module.css";

type Props = { titleId: string; onClose: () => void; children: React.ReactNode; width: 560 | 600; className?: string; returnFocus?: HTMLElement | null };
export default function Modal({ titleId, onClose, children, width, className = "", returnFocus }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusables = () => Array.from(panel.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? []);
    const first = focusables()[0];
    (first ?? panel.current)?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); onClose(); }
      if (event.key === "Tab") {
        const items = focusables();
        if (!items.length) { event.preventDefault(); return; }
        if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items.at(-1)?.focus(); }
        else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0].focus(); }
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => { document.removeEventListener("keydown", handleKey); document.body.style.overflow = oldOverflow; (returnFocus?.isConnected ? returnFocus : previous)?.focus(); };
  }, [onClose, returnFocus]);
  if (typeof document === "undefined") return null;
  const printRoot = className.includes("pkp-print-modal");
  return createPortal(<div className={`${styles.overlay} ${printRoot ? "pkp-print-overlay" : ""}`} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div ref={panel} className={`${styles.panel} ${className}`} style={{ "--modal-width": `${width}px` } as React.CSSProperties} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>{children}</div>
  </div>, document.body);
}
