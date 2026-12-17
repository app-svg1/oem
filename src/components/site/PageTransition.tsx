"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

/**
 * Page transitions (owner's call 2026-12-17: smooth, high-end, subtle). After each in-site navigation the new
 * page's content rises a few pixels into place out of a short soft-focus fade. Only the content moves: the glass
 * nav stays put and keeps its live blur (a View Transitions snapshot would freeze the glass). Never on the first
 * load (the page's largest element must not start invisible) and off for reduced motion.
 */
export function PageTransition() {
  const pathname = usePathname();
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const main = document.getElementById("main");
    if (!main?.animate) return;
    main.animate(
      [
        { opacity: 0, transform: "translateY(12px)", filter: "blur(6px)" },
        { opacity: 1, transform: "none", filter: "blur(0)" },
      ],
      { duration: 420, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );
  }, [pathname]);
  return null;
}
