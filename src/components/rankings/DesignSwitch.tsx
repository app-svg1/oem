"use client";

import { useEffect, useState, type ReactNode } from "react";
import s from "./DepartmentDesigns.module.css";

const designs = [
  { id: "tide", label: "Tide" },
  { id: "harbor", label: "Harbor" },
  { id: "shelf", label: "Shelf" },
] as const;
type DesignId = (typeof designs)[number]["id"];
const isDesign = (v: string): v is DesignId => designs.some((d) => d.id === v);

/**
 * Prototype switch for the Rankings hub departments (owner's ask 2026-12-19: three designs to compare on a
 * phone). Shows one `[data-variant]` child at a time; a small floating glass pill switches, and the choice
 * lives in the address (#tide, #harbor, #shelf) so a link opens straight on one design. Remove once one is picked.
 */
export function DesignSwitch({ children }: { children: ReactNode }) {
  const [design, setDesign] = useState<DesignId>("tide");

  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1);
      if (isDesign(h)) setDesign(h);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  function pick(id: DesignId) {
    setDesign(id);
    history.replaceState(null, "", `#${id}`);
    document.getElementById("departments")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div id="departments" className={`${s.switchRoot} scroll-mt-[80px]`} data-design={design}>
      {children}
      <div role="group" aria-label="Department design" className={s.switch}>
        {designs.map((d) => (
          <button key={d.id} type="button" aria-pressed={design === d.id} onClick={() => pick(d.id)} className={s.switchBtn}>
            {d.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Previous and next buttons for the Shelf design's sideways track (desktop; phones swipe). */
export function ShelfArrows({ target }: { target: string }) {
  function move(dir: 1 | -1) {
    const track = document.getElementById(target);
    if (!track) return;
    const card = track.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 20 : 320;
    track.scrollBy({ left: dir * step, behavior: "smooth" });
  }
  return (
    <div className="hidden shrink-0 gap-2 sm:flex">
      <button type="button" aria-label="Previous departments" onClick={() => move(-1)} className={s.arrow}>
        ←
      </button>
      <button type="button" aria-label="Next departments" onClick={() => move(1)} className={s.arrow}>
        →
      </button>
    </div>
  );
}
