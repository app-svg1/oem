"use client";

import { useEffect, useId, useRef, useState } from "react";
import s from "./CategoryPoster.module.css";

/**
 * "Points rule" disclosure on a How we rank card (owner 2026-12-22: smooth, Apple-like, in every browser).
 * Phones and tablets: the row opens in place, its height easing from 0fr to 1fr (Safari can animate this; it can't
 * animate details/summary). Desktop: the same body floats as a glass popover under the row, closing on Escape or a
 * click outside. The body stays in the page and is inert while shut.
 */
export function RuleFold({ name, rule, description }: { name: string; rule?: string; description: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!window.matchMedia("(min-width: 1024px)").matches) return;
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div ref={root} className={s.ruleFold} data-open={open ? "" : undefined}>
      <button
        type="button"
        className={s.ruleBtn}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        <span>
          Points rule<span className="sr-only"> for {name}</span>
        </span>
        <span aria-hidden="true" className={s.chev}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </button>
      <div id={id} className={s.ruleDrawer} inert={!open}>
        <div className={s.ruleInner}>
          <div className={s.ruleBody}>
            {rule && (
              <p>
                <span className={s.ruleLabel}>Points</span>
                {rule}
              </p>
            )}
            <p>
              <span className={s.ruleLabel}>How it&rsquo;s measured</span>
              {description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
