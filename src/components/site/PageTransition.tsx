"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import styles from "./PageTransition.module.css";

/**
 * Page transitions (owner's reference video, 2026-12-21; replaces the 2026-12-17 soft rise).
 *
 * On an in-site link: the page sinks back (scales to 96.5%, corners round, a navy shade dims it), then a dark navy
 * curtain wipes up from the bottom edge and covers it, with our mark and a thin coral ring turning in the middle
 * while the next page loads. Once the new page is in, the curtain lifts off the top and the new content slides up
 * into place, its headline a beat behind.
 *
 * - Clicks are caught in the capture phase, so Next's <Link> sees `defaultPrevented` and leaves the navigation to us
 *   (we prefetch at once and `router.push` when the curtain is down).
 * - Back/forward drops the curtain at once (the address has already changed) and then lifts it as usual.
 *   A link with `data-transition-hold="<ms>"` (max 300) waits that long before sinking (FlowButton on phones).
 *   Programmatic pushes and search forms skip the curtain and only get the slide on arrival.
 * - No opacity or blur on #main: fading the whole page flashed the white body and lagged on phones.
 * - Never on the first load (the page's largest element must not start invisible) and off for reduced motion.
 * - Not the View Transitions API: its snapshots freeze the nav's live glass blur.
 */

const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
const EASE_IN_OUT = "cubic-bezier(0.65, 0, 0.35, 1)";
// Owner 2026-12-21: must feel as quick as the browser's own back button. Link to covered ≈ 300 ms, the lift
// starts the moment the new page is in (no extra hold) and takes 380 ms.
const SINK_MS = 240;
const WIPE_MS = 280;
const WIPE_DELAY_MS = 30;
const MIN_HOLD_MS = 0;
const LIFT_MS = 380;
const FAILSAFE_MS = 8000;

type Phase = "idle" | "leaving" | "covered";

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** The page's own layers: nav pieces, #main and the footer (not our curtain, not the skip link). */
function pageLayers(): HTMLElement[] {
  return Array.from(document.body.children).filter(
    (el): el is HTMLElement =>
      el instanceof HTMLElement &&
      el.matches("header, nav, main, footer, div") &&
      !el.hasAttribute("data-bfb-transition") &&
      // Skip empty wrappers: scaling one would re-anchor any fixed child to it.
      el.getBoundingClientRect().width > 0 &&
      el.getBoundingClientRect().height > 0,
  );
}

/** Internal link the transition should take over, or null. */
function transitionTarget(e: MouseEvent): URL | null {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!a || a.hasAttribute("download") || a.dataset.noTransition !== undefined) return null;
  if (a.target && a.target !== "_self") return null;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return null;
  // Same page (hash jumps, ?q= changes): leave to the browser / Next.
  if (url.pathname === location.pathname) return null;
  // Files and API routes are not pages.
  if (/\.[a-z0-9]{2,5}$/i.test(url.pathname) || url.pathname.startsWith("/api/")) return null;
  return url;
}

export function PageTransition() {
  const pathname = usePathname();
  const router = useRouter();
  const curtainRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const phase = useRef<Phase>("idle");
  const coveredAt = useRef(0);
  const sinkAnims = useRef<Animation[]>([]);
  const failsafe = useRef<number | undefined>(undefined);
  const first = useRef(true);
  const lastPath = useRef(pathname);

  // Exit: sink the page, then drop the curtain, then navigate.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (phase.current !== "idle") {
        // A second click mid-transition: ignore it rather than stack navigations.
        if (transitionTarget(e)) e.preventDefault();
        return;
      }
      const url = transitionTarget(e);
      if (!url || reducedMotion()) return;
      const curtain = curtainRef.current;
      const frame = frameRef.current;
      if (!curtain || !frame || !curtain.animate) return;

      e.preventDefault();
      const href = url.pathname + url.search + url.hash;
      // A link may ask for a short beat before the page sinks (FlowButton on phones: its tap fill needs ~200 ms
      // to read before the page moves). Capped so nothing can stall a navigation.
      const holdAttr = ((e.target as Element | null)?.closest?.("a[href]") as HTMLElement | null)?.dataset.transitionHold;
      const hold = Math.min(Math.max(Number(holdAttr) || 0, 0), 300);
      router.prefetch(href);
      phase.current = "leaving";
      document.documentElement.dataset.bfbLeaving = "";

      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      sinkAnims.current = pageLayers().map((el) => {
        const r = el.getBoundingClientRect();
        el.style.transformOrigin = `${cx - r.left}px ${cy - r.top}px`;
        return el.animate([{ transform: "none" }, { transform: "scale(0.965)" }], {
          duration: SINK_MS,
          delay: hold,
          easing: EASE_OUT,
          fill: "forwards",
        });
      });
      frame.animate(
        [
          { opacity: 0, inset: "0px", borderRadius: "0px" },
          { opacity: 1, inset: "1.75vh 1.75vw", borderRadius: "22px" },
        ],
        { duration: SINK_MS, delay: hold, easing: EASE_OUT, fill: "forwards" },
      );

      const wipe = curtain.animate(
        [
          { clipPath: "inset(100% 0 0 0)", visibility: "visible" },
          { clipPath: "inset(0% 0 0 0)", visibility: "visible" },
        ],
        { duration: WIPE_MS, delay: WIPE_DELAY_MS + hold, easing: EASE_IN_OUT, fill: "forwards" },
      );
      wipe.finished
        .then(() => {
          phase.current = "covered";
          coveredAt.current = performance.now();
          // The page underneath is hidden now: put it back as it was so the new page arrives untouched.
          for (const a of sinkAnims.current) a.cancel();
          sinkAnims.current = [];
          for (const el of pageLayers()) el.style.transformOrigin = "";
          frame.getAnimations().forEach((a) => a.cancel());
          router.push(href);
          window.clearTimeout(failsafe.current);
          failsafe.current = window.setTimeout(() => lift(), FAILSAFE_MS);
        })
        .catch(() => reset());
    }
    // Back/forward: the browser has already changed the address, so there is no time for the exit. Drop the
    // curtain at once (before Next renders the old page) and let the arrival lift it like any other move.
    function onPopState() {
      if (location.pathname === lastPath.current || reducedMotion()) return;
      const curtain = curtainRef.current;
      if (!curtain?.animate) return;
      if (phase.current !== "idle") reset();
      curtain.animate(
        [
          { clipPath: "inset(0 0 0 0)", visibility: "visible" },
          { clipPath: "inset(0 0 0 0)", visibility: "visible" },
        ],
        { duration: 1, fill: "forwards" },
      );
      phase.current = "covered";
      coveredAt.current = performance.now();
      window.clearTimeout(failsafe.current);
      failsafe.current = window.setTimeout(() => lift(), FAILSAFE_MS);
    }
    // Fetch the next page as soon as a finger or mouse goes down on a link (Next only prefetches links in view, and
    // only part of a dynamic page), so it is ready by the time the curtain is down.
    function onPointerDown(e: PointerEvent) {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.origin === location.origin && url.pathname !== location.pathname) router.prefetch(url.pathname + url.search);
    }
    document.addEventListener("pointerdown", onPointerDown, { capture: true, passive: true });
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  function reset() {
    phase.current = "idle";
    delete document.documentElement.dataset.bfbLeaving;
    for (const a of sinkAnims.current) a.cancel();
    sinkAnims.current = [];
    for (const el of pageLayers()) el.style.transformOrigin = "";
    frameRef.current?.getAnimations().forEach((a) => a.cancel());
    curtainRef.current?.getAnimations().forEach((a) => a.cancel());
  }

  function riseIn() {
    const main = document.getElementById("main");
    if (!main?.animate) return;
    main.animate(
      [
        { transform: "translateY(28px)" },
        { transform: "none" },
      ],
      { duration: 480, easing: EASE_OUT },
    );
    const h1 = main.querySelector("h1");
    h1?.animate(
      [
        { opacity: 0, transform: "translateY(0.45em)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 520, delay: 60, easing: EASE_OUT, fill: "backwards" },
    );
  }

  function lift() {
    window.clearTimeout(failsafe.current);
    const curtain = curtainRef.current;
    if (!curtain || phase.current !== "covered") return;
    phase.current = "idle";
    delete document.documentElement.dataset.bfbLeaving;
    const wait = Math.max(0, MIN_HOLD_MS - (performance.now() - coveredAt.current));
    const out = curtain.animate(
      [
        { clipPath: "inset(0 0 0% 0)", visibility: "visible" },
        { clipPath: "inset(0 0 100% 0)", visibility: "visible" },
      ],
      { duration: LIFT_MS, delay: wait, easing: EASE_IN_OUT, fill: "forwards" },
    );
    window.setTimeout(riseIn, wait);
    out.finished.then(() => curtain.getAnimations().forEach((a) => a.cancel())).catch(() => {});
  }

  // Arrival.
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (pathname === lastPath.current) return;
    lastPath.current = pathname;
    if (reducedMotion()) {
      reset();
      return;
    }
    if (phase.current === "covered") lift();
    else if (phase.current === "idle") riseIn();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <>
      <div ref={frameRef} data-bfb-transition="" aria-hidden="true" className={styles.frame} />
      <div ref={curtainRef} data-bfb-transition="" aria-hidden="true" className={styles.curtain}>
        <span className={styles.loader}>
          <svg viewBox="0 0 64 64" className={styles.mark} aria-hidden="true">
            <g transform="translate(10.07 51.95)">
              <path
                fill="#FFFFFF"
                d="M27.19 -15.22Q27.19 -11.34 26.68 -8.95Q25.76 -4.5 23.54 -2.02Q21.32 0.46 17.78 0.46Q13.96 0.46 11.91 -1.77Q11.8 -1.88 11.69 -1.85Q11.57 -1.82 11.57 -1.65V-0.68Q11.57 -0.4 11.37 -0.2Q11.17 0 10.89 0H2.79Q2.51 0 2.31 -0.2Q2.11 -0.4 2.11 -0.68V-39.22Q2.11 -39.5 2.31 -39.7Q2.51 -39.9 2.79 -39.9H10.89Q11.17 -39.9 11.37 -39.7Q11.57 -39.5 11.57 -39.22V-27.93Q11.57 -27.76 11.69 -27.73Q11.8 -27.7 11.91 -27.82Q13.85 -29.93 17.73 -29.93Q21.38 -29.93 23.63 -27.56Q25.88 -25.19 26.73 -20.86Q27.19 -18.41 27.19 -15.22ZM17.44 -19.04Q17.16 -20.35 16.42 -21.09Q15.68 -21.83 14.65 -21.83Q13.51 -21.83 12.8 -21.06Q12.08 -20.29 11.86 -18.98Q11.57 -17.44 11.57 -14.82Q11.57 -11.97 11.86 -10.66Q12.14 -9.29 12.85 -8.46Q13.57 -7.64 14.65 -7.64Q15.79 -7.64 16.5 -8.46Q17.21 -9.29 17.5 -10.66Q17.73 -12.31 17.73 -15.9Q17.73 -18.07 17.44 -19.04Z"
              />
              <path fill="#FF7F4D" d="M30.03 -5.18a5.87 5.87 0 1 0 11.73 0a5.87 5.87 0 1 0 -11.73 0Z" />
            </g>
          </svg>
          <svg viewBox="0 0 100 100" className={styles.ring} aria-hidden="true">
            <circle cx="50" cy="50" r="46" className={styles.ringTrack} />
            <circle cx="50" cy="50" r="46" className={styles.ringArc} />
          </svg>
        </span>
      </div>
    </>
  );
}
