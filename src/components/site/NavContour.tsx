"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * The "you are here" contour on the nav glass (owner's ask 2026-12-22, after the 21st.dev "Liquid Glass Contour
 * Navigation" by Troy Lorents / AutomateFlows, MIT; shape and travel adapted, colours are ours).
 * One thin orange line runs along the bottom of the glass and rises into a rounded dome around the current page's
 * link. When the page changes, the edge facing the new link leaves first and the other follows, so the dome stretches
 * across. With no current link (home on desktop) the line hides.
 *
 * Drop it inside the glass element (position: relative, rounded): it fills it, clips to its corners and sits under
 * the links. `host` is the element holding the links; the current one is the link with aria-current="page".
 */

const SHOULDER = 14;
const CROWN = 30;
const REACH = 6;

type Span = { left: number; right: number };

function contour(width: number, { left, right }: Span, crest: number, floor: number) {
  const crown = Math.min(CROWN, (right - left) / 2);
  const run = SHOULDER + crown;
  const foot = run * 0.42;
  const roll = run * 0.62;
  return (
    `M0 ${floor}H${left - SHOULDER}` +
    `C${left - SHOULDER + foot} ${floor} ${left + crown - roll} ${crest} ${left + crown} ${crest}` +
    `H${right - crown}` +
    `C${right - crown + roll} ${crest} ${right + SHOULDER - foot} ${floor} ${right + SHOULDER} ${floor}H${width}`
  );
}

export function NavContour({
  host,
  pathname,
  inset = 6,
  lift = 6,
  fit = "link",
}: {
  host: RefObject<HTMLElement | null>;
  pathname: string;
  /** Distance of the flat line from the bottom of the glass, px. */
  inset?: number;
  /** Distance of the dome's top from the top of the glass, px. */
  lift?: number;
  /** "link": the dome wraps the whole link; "content": only what is inside it (icon and label). */
  fit?: "link" | "content";
}) {
  const svg = useRef<SVGSVGElement>(null);
  const stroke = useRef<SVGPathElement>(null);
  const halo = useRef<SVGPathElement>(null);
  const area = useRef<SVGPathElement>(null);
  const pose = useRef<(Span & { width: number }) | null>(null);
  const [layout, setLayout] = useState<{ width: number; height: number; span: Span | null }>({ width: 0, height: 0, span: null });

  // Measure the current link against the glass, on load, on resize and when the page changes.
  useEffect(() => {
    const box = svg.current?.parentElement;
    const links = host.current;
    if (!box || !links) return;
    const measure = () => {
      const b = box.getBoundingClientRect();
      const cur = links.querySelector<HTMLElement>('[aria-current="page"]');
      let r = cur?.getBoundingClientRect();
      if (cur && fit === "content") {
        // Hug the icon and label, not the whole cell (the dock's edge cells run into its rounded corners).
        const range = document.createRange();
        range.selectNodeContents(cur);
        r = range.getBoundingClientRect();
      }
      const span = r && r.width ? { left: r.left - b.left - REACH, right: r.right - b.left + REACH } : null;
      const width = Math.round(b.width);
      const height = Math.round(b.height);
      setLayout((old) =>
        old.width === width && old.height === height && old.span?.left === span?.left && old.span?.right === span?.right
          ? old
          : { width, height, span },
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(links);
    measure();
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [host, pathname, fit]);

  useEffect(() => {
    const el = svg.current;
    const { width, height, span } = layout;
    if (!el || !width || !height) return;
    const floor = height - inset;
    const crest = lift;

    const paint = (cur: Span | null) => {
      const line = cur ? contour(width, cur, crest, floor) : "";
      stroke.current?.setAttribute("d", line);
      halo.current?.setAttribute("d", line);
      area.current?.setAttribute("d", cur ? `${line}V${height}H0Z` : "");
    };
    const rest = () => {
      pose.current = span ? { ...span, width } : null;
      paint(span);
      el.dataset.ready = span ? "true" : "";
    };

    const from = pose.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!span || !from || from.width !== width || reduced || (Math.abs(from.left - span.left) < 0.5 && Math.abs(from.right - span.right) < 0.5)) {
      rest();
      return;
    }

    // The edge facing the destination leaves first; the other follows after a beat.
    const origin = { left: from.left, right: from.right };
    const forward = span.left + span.right > origin.left + origin.right;
    const lag = 0.17;
    const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
    const part = (t: number, delay: number) => ease(Math.min(1, Math.max(0, (t - delay) / (1 - lag))));
    const duration = 560;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const lead = part(t, 0);
      const trail = part(t, lag);
      const cur = {
        left: origin.left + (span.left - origin.left) * (forward ? trail : lead),
        right: origin.right + (span.right - origin.right) * (forward ? lead : trail),
      };
      pose.current = { ...cur, width };
      paint(cur);
      if (t < 1) frame = requestAnimationFrame(tick);
      else rest();
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [layout, inset, lift]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden rounded-[inherit]">
    <svg ref={svg} focusable="false" width={layout.width} height={layout.height} className="absolute inset-0 overflow-visible">
      <defs>
        <linearGradient id="bfb-contour-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--color-accent)" stopOpacity="0.16" />
          <stop offset="1" stopColor="var(--color-accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path ref={area} fill="url(#bfb-contour-fill)" />
      <path ref={halo} fill="none" stroke="var(--color-accent)" strokeWidth="5" strokeLinecap="round" opacity="0.25" style={{ filter: "blur(3px)" }} />
      <path ref={stroke} fill="none" stroke="var(--color-accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    </div>
  );
}
