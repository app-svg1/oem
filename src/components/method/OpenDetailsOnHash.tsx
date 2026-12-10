"use client";

import { useEffect } from "react";

/**
 * Opens the closed <details> that hold the element named in the URL hash, so deep links such as
 * /how-we-rank#lithium-batteries land on an open, visible section. Runs on load and on hash
 * changes. Without JavaScript, browsers that auto-expand <details> on fragment links still work.
 */
export function OpenDetailsOnHash() {
  useEffect(() => {
    function openTarget() {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      let opened = false;
      for (let node: HTMLElement | null = target; node; node = node.parentElement) {
        if (node instanceof HTMLDetailsElement && !node.open) {
          node.open = true;
          opened = true;
        }
      }
      if (opened) target.scrollIntoView({ block: "start" });
    }
    openTarget();
    window.addEventListener("hashchange", openTarget);
    return () => window.removeEventListener("hashchange", openTarget);
  }, []);
  return null;
}
