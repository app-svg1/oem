"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** True when a computed colour paints nothing (transparent or fully see-through). */
function isClear(color: string): boolean {
  if (!color || color === "transparent") return true;
  const slash = color.match(/\/\s*([\d.]+)%?\s*\)$/);
  if (slash) return parseFloat(slash[1]) === 0;
  const rgba = color.match(/^rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)$/);
  return rgba ? parseFloat(rgba[1]) === 0 : false;
}

/** The last child that takes part in the page's flow (not fixed, absolute or hidden). */
function lastInFlow(el: Element): Element | null {
  for (let c = el.lastElementChild; c; c = c.previousElementSibling) {
    const cs = getComputedStyle(c);
    if (cs.display === "none" || cs.position === "fixed" || cs.position === "absolute") continue;
    if (c.getBoundingClientRect().height === 0) continue;
    return c;
  }
  return null;
}

/** The colour an element paints at its foot: the end of its base linear gradient, else its background colour. */
function footColor(el: Element): string {
  const cs = getComputedStyle(el);
  const image = cs.backgroundImage;
  if (image && image.includes("linear-gradient(")) {
    const base = image.slice(image.lastIndexOf("linear-gradient("));
    const stops = base.match(/(?:rgba?|oklab|oklch|lab|lch|color)\([^)]*\)/g);
    const end = stops?.[stops.length - 1];
    if (end && !isClear(end)) return end;
  }
  return isClear(cs.backgroundColor) ? "" : cs.backgroundColor;
}

/**
 * Finds the background colour at the foot of the page (the last painted full-width section inside #main,
 * walking down through last children that reach the bottom and span the page) and sets it as --footer-from on <html>, so the footer's top fades out of that
 * colour instead of starting with a hard edge (owner's ask 2026-12-21). Falls back to the body colour.
 * Re-runs on every in-site navigation. Renders an empty, hidden marker inside the footer.
 */
export function FooterBlend() {
  const ref = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!ref.current) return;
    const root = document.documentElement;
    const run = () => {
      let color = "";
      const main = document.getElementById("main");
      const fullWidth = (main?.getBoundingClientRect().width ?? window.innerWidth) * 0.9;
      let el: Element | null = main;
      while (el && el.getBoundingClientRect().width >= fullWidth) {
        const bg = footColor(el);
        if (bg) color = bg;
        // Only keep walking into the last child when it reaches the bottom of its parent.
        const last = lastInFlow(el);
        if (!last) break;
        if (el.getBoundingClientRect().bottom - last.getBoundingClientRect().bottom > 24) break;
        el = last;
      }
      if (!color) color = getComputedStyle(document.body).backgroundColor;
      root.style.setProperty("--footer-from", color);
    };
    run();
    // Again once late content (client sections, fonts) has settled.
    const t = window.setTimeout(run, 600);
    return () => window.clearTimeout(t);
  }, [pathname]);

  return <span ref={ref} hidden />;
}
