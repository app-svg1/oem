"use client";

import { useEffect } from "react";

/**
 * Desktop mouse wheels and trackpads: one wheel gesture flips exactly one screen (data-screen), like a
 * picker wheel locking into place. Touch, keyboard and scrollbars use the page's CSS scroll snapping.
 * Past the last screen the wheel scrolls normally, so the installers band and footer stay reachable.
 */
export function PickerScroll() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let lockedUntil = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const screens = [...document.querySelectorAll<HTMLElement>("[data-screen]")];
      if (!screens.length) return;
      const navH = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const tops = screens.map((el) => el.getBoundingClientRect().top + window.scrollY - navH);
      const y = window.scrollY;
      let cur = 0;
      tops.forEach((t, i) => {
        if (t <= y + 4) cur = i;
      });
      const dir = e.deltaY > 0 ? 1 : -1;
      const lastBottom = tops.at(-1)! + screens.at(-1)!.offsetHeight;
      if (y > tops.at(-1)! + 4 && !(dir < 0 && y <= lastBottom)) return; // in the footer area: scroll freely
      const next = cur + dir;
      if (next < 0 || next >= screens.length) return;
      e.preventDefault();
      const now = performance.now();
      if (now < lockedUntil) return;
      lockedUntil = now + 650;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: tops[next], behavior: reduce ? "auto" : "smooth" });
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, []);
  return null;
}
