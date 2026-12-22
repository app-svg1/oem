"use client";

import { useEffect, useId, useRef, useState } from "react";
import s from "./SplitRankings.module.css";

export type JumpItem = { slug: string; name: string };

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The Rankings hub's 01–10 department quick-jump list.
 * Desktop: always open, a plain vertical list. Phones and tablets (owner 2026-12-22): folded behind a "Departments"
 * row with a hamburger that turns into a cross; the list eases open (grid row 0fr -> 1fr, which iPhone Safari animates,
 * as the category page drawers do) and its rows drift in one after another. Tapping a department closes it.
 */
export function JumpMenu({ items }: { items: JumpItem[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <nav ref={root} aria-label="Jump to a department" className={s.jump} data-open={open ? "" : undefined}>
      <button type="button" className={s.jumpToggle} aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <span>Departments</span>
        <span aria-hidden="true" className={s.burger}>
          <i />
          <i />
          <i />
        </span>
      </button>
      <div id={id} className={s.jumpDrawer}>
        <div className={s.jumpInner}>
          <ul>
            {items.map((d, i) => (
              <li key={d.slug} style={{ "--i": i } as React.CSSProperties}>
                <a href={`#dept-${d.slug}`} className={s.jumpLink} onClick={() => setOpen(false)}>
                  <span className={s.mono}>{pad(i + 1)}</span>
                  <span>{d.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
}
