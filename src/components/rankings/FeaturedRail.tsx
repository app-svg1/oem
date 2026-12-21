"use client";

import { useEffect, useRef, useState } from "react";

export type FeaturedRailItem = {
  /** id of the section it jumps to, e.g. "winner-01". */
  id: string;
  /** "01", "02"… */
  number: string;
  /** Category name, shown in the active label. */
  title: string;
  /** First item of a new department: a thin divider goes before it. */
  startsGroup?: boolean;
};

/**
 * Sticky jump rail from design/featured-list.html: numbered links (the current one in a navy pill),
 * "01 / 47 · Lithium batteries" at the right, a thin divider between departments, and a 4px orange progress bar for the page scroll.
 * Sticks to the top on phones (the nav is a dock at the bottom there) and under the floating glass nav pill (80px) on desktop.
 */
export function FeaturedRail({ items }: { items: FeaturedRailItem[] }) {
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const railRef = useRef<HTMLElement>(null);

  // Keep the current number in view when the rail scrolls sideways (phones). Only the rail
  // scrolls, never the page.
  useEffect(() => {
    const rail = railRef.current;
    const pill = rail?.querySelectorAll("a")[active];
    if (!rail || !pill) return;
    const r = rail.getBoundingClientRect();
    const p = pill.getBoundingClientRect();
    if (p.left < r.left || p.right > r.right) {
      rail.scrollTo({ left: rail.scrollLeft + p.left - r.left - (r.width - p.width) / 2, behavior: "smooth" });
    }
  }, [active]);

  // Which section is in the middle band of the screen.
  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!sections.length || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const i = items.findIndex((item) => item.id === entry.target.id);
          if (i >= 0) setActive(i);
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.01 },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [items]);

  // Page scroll progress.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  if (!items.length) return null;
  const current = items[active] ?? items[0];
  const total = String(items.length).padStart(2, "0");

  return (
    <div className="sticky top-[env(safe-area-inset-top,0px)] z-40 border-b border-hairline bg-paper/95 backdrop-blur-sm lg:top-[80px]">
      <div className="page-container flex h-[52px] items-center justify-between gap-lg">
        <nav ref={railRef} aria-label="Jump to a category" className="-mx-xs min-w-0 overflow-x-auto [mask-image:linear-gradient(to_right,black_calc(100%-24px),transparent)] [scrollbar-width:none]">
          <ol className="flex items-center gap-xs px-xs">
            {items.map((item, i) => {
              const on = i === active;
              return (
                <li
                  key={item.id}
                  className={
                    "shrink-0" +
                    (item.startsGroup ? " ml-xs border-l border-hairline pl-sm" : "")
                  }
                >
                  <a
                    href={`#${item.id}`}
                    aria-current={on ? "location" : undefined}
                    aria-label={`${item.number} ${item.title}`}
                    onClick={() => setActive(i)}
                    className={
                      "relative inline-flex h-9 min-w-11 items-center justify-center rounded-sm px-sm font-data text-data tabular-nums transition-colors duration-150 after:absolute after:-inset-y-1 after:inset-x-0 after:content-[''] " +
                      (on ? "bg-navy text-paper" : "text-ink-muted hover:text-ink")
                    }
                  >
                    {item.number}
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
        <p className="hidden shrink-0 font-label text-label-caps uppercase tabular-nums text-ink-muted sm:block">
          {current.number} / {total} · {current.title}
        </p>
      </div>
      <div className="h-xs w-full bg-hairline" aria-hidden="true">
        <div className="h-full bg-accent transition-[width] duration-75 ease-out" style={{ width: `${(progress * 100).toFixed(1)}%` }} />
      </div>
    </div>
  );
}
