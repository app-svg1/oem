"use client";


import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { cx } from "@/components/ui/cx";
import { mainNav } from "@/lib/site";
import s from "./Nav.module.css";
import { Logo } from "./Wordmark";

type Tone = "light" | "dark";

const navType = "font-label text-[13px] leading-none font-semibold tracking-[0.14em] uppercase";

function isActive(pathname: string, href: string): boolean {
  if (href === "/rankings") return pathname.startsWith("/rankings") || pathname.startsWith("/products/");
  if (href === "/find-a-pro") return pathname.startsWith("/find-a-pro") || pathname.startsWith("/pros/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

/* ---------- Tone under the nav: the glass tints light or dark to match what is behind it ---------- */

function parseColors(str: string): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  let m: RegExpExecArray | null;
  // rgb()/rgba() and color(srgb r g b / a) (what color-mix() computes to), in the order they appear.
  const re2 = /rgba?\(([^)]+)\)|color\(srgb ([^)]+)\)/g;
  while ((m = re2.exec(str))) {
    if (m[1]) {
      const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
      out.push([parts[0], parts[1], parts[2], parts[3] ?? 1]);
    } else {
      const parts = m[2].split(/[\s/]+/).filter(Boolean).map(Number);
      out.push([parts[0] * 255, parts[1] * 255, parts[2] * 255, parts[3] ?? 1]);
    }
  }
  return out;
}
function lum([r, g, b]: [number, number, number, number]) {
  const f = (c: number) => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
type RGB = [number, number, number, number];
/** Luminance of what is painted at one point, ignoring the nav itself. */
function lumAt(x: number, y: number, skip: HTMLElement | null): number | null {
  const c = colorAt(x, y, skip);
  return c ? lum(c) : null;
}
/** The colour painted at one point (first solid background or gradient stop), ignoring the nav itself. */
function colorAt(x: number, y: number, skip: HTMLElement | null, base = false): RGB | null {
  const stack = document.elementsFromPoint(x, y).filter((el) => !skip?.contains(el));
  for (const top of stack) {
    if (top.tagName === "VIDEO") return [12, 30, 36, 1];
    let el: Element | null = top;
    while (el) {
      const cs = getComputedStyle(el);
      for (const pseudo of [getComputedStyle(el, "::before"), cs]) {
        const img = pseudo.backgroundImage;
        if (img && img !== "none" && img.includes("gradient")) {
          // base: use the last gradient layer (the base colour; layers before it are glows painted on top).
          const cols = parseColors(base ? img.slice(img.lastIndexOf("gradient(")) : img).filter((c) => c[3] > 0.35);
          if (cols.length) return cols[0];
        }
      }
      const bg = parseColors(cs.backgroundColor)[0];
      if (bg && bg[3] > 0.5) return bg;
      el = el.parentElement;
    }
  }
  return null;
}
/**
 * Sampling what is under the glass (elementsFromPoint + getComputedStyle up the tree) is the most expensive script
 * on a scroll, so it runs at most every SAMPLE_MS while scrolling, at 3 points per piece, plus once when the scroll
 * stops, not every frame (speed audit 2026-12-21).
 */
const SAMPLE_MS = 200;
function throttledSampler(run: () => void) {
  let last = 0;
  let trail: number | undefined;
  return {
    on() {
      const now = performance.now();
      window.clearTimeout(trail);
      if (now - last >= SAMPLE_MS) {
        last = now;
        run();
      } else {
        trail = window.setTimeout(() => {
          last = performance.now();
          run();
        }, SAMPLE_MS - (now - last));
      }
    },
    stop() {
      window.clearTimeout(trail);
    },
  };
}
function useToneUnder(ref: RefObject<HTMLElement | null>, deps: unknown[] = []): Tone {
  const [tone, setTone] = useState<Tone>("light");
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      // Hidden at this width, or (the phone logo) scrolled off the screen: nothing to match.
      if (!r.width || r.bottom < 0 || r.top > window.innerHeight) return;
      // Near the top, the space above the page is the first section's transparent border: look just below it.
      const space = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-space")) || 0;
      const mid = r.top + r.height / 2;
      const ys = [mid < space - window.scrollY ? space - window.scrollY + 8 : mid];
      const xs = [r.left + r.width * 0.15, r.left + r.width * 0.5, r.left + r.width * 0.85];
      const vals = xs.flatMap((x) => ys.map((y) => lumAt(x, y, el))).filter((v): v is number => v !== null);
      if (!vals.length) return;
      const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
      setTone(avg < 0.35 ? "dark" : "light");
    };
    const sampler = throttledSampler(() => {
      if (!frame) frame = requestAnimationFrame(measure);
    });
    const t = window.setTimeout(measure, 60);
    window.addEventListener("scroll", sampler.on, { passive: true });
    window.addEventListener("resize", sampler.on);
    return () => {
      window.clearTimeout(t);
      sampler.stop();
      window.removeEventListener("scroll", sampler.on);
      window.removeEventListener("resize", sampler.on);
      if (frame) cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, ...deps]);
  return tone;
}

/** Like useToneUnder, but also returns the page colour behind the element, so the glass can pick it up. */
function useGlassUnder(
  ref: RefObject<HTMLElement | null>,
  deps: unknown[] = [],
  base = false,
  initial: { tone: Tone; tint: string } = { tone: "light", tint: "255 255 255" },
): { tone: Tone; tint: string } {
  const [state, setState] = useState<{ tone: Tone; tint: string }>(initial);
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (!r.width) return; // hidden at this width (pill on phones, dock on desktop)
      const space = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-space")) || 0;
      const mid = r.top + r.height / 2;
      const y = mid < space - window.scrollY ? space - window.scrollY + 8 : mid;
      const cols = [0.15, 0.5, 0.85]
        .map((f) => colorAt(r.left + r.width * f, y, el, base))
        .filter((c): c is RGB => c !== null);
      if (!cols.length) return;
      const avg = [0, 1, 2].map((i) => Math.round(cols.reduce((a, c) => a + c[i], 0) / cols.length));
      const l = cols.reduce((a, c) => a + lum(c), 0) / cols.length;
      const next = { tone: (l < 0.35 ? "dark" : "light") as Tone, tint: avg.join(" ") };
      // Same colour as last time: keep the old object so the nav doesn't re-render.
      setState((prev) => (prev.tone === next.tone && prev.tint === next.tint ? prev : next));
    };
    const sampler = throttledSampler(() => {
      if (!frame) frame = requestAnimationFrame(measure);
    });
    const t = window.setTimeout(measure, 60);
    window.addEventListener("scroll", sampler.on, { passive: true });
    window.addEventListener("resize", sampler.on);
    return () => {
      window.clearTimeout(t);
      sampler.stop();
      window.removeEventListener("scroll", sampler.on);
      window.removeEventListener("resize", sampler.on);
      if (frame) cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, ...deps]);
  return state;
}

/* ---------- Shared bits ---------- */

/** Space the page leaves for a floating nav: the first section's own background runs up under the glass. */
function useNavSpace(space: string, bottom = "0px") {
  const pathname = usePathname() || "/";
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.navFloat = "";
    // The SVG lens in the glass works in Chromium only (Safari accepts it and then draws no blur): flag Chromium.
    if ("userAgentData" in navigator) html.dataset.navLens = "";
    html.style.setProperty("--nav-space", pathname === "/" ? "0px" : space);
    html.style.setProperty("--nav-bottom-space", bottom);
    return () => {
      delete html.dataset.navFloat;
      html.style.removeProperty("--nav-space");
      html.style.removeProperty("--nav-bottom-space");
    };
  }, [pathname, space, bottom]);
}

function InlineLinks({ pathname, tone }: { pathname: string; tone: Tone }) {
  return (
    <>
      {mainNav.map((item) => {
        const active = isActive(pathname, item.href);
        const color = active ? "" : tone === "dark" ? "text-white/80 hover:text-white" : "text-ink-muted hover:text-ink";
        const underline = (
          <span
            aria-hidden="true"
            className={cx("absolute inset-x-0 -bottom-[3px] h-[2px] origin-left bg-accent transition-transform", active ? "scale-x-100" : "scale-x-0")}
          />
        );
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cx("flex h-11 items-center px-xs", navType, color)}>
            <span className="relative">
              {item.label}
              {underline}
            </span>
          </Link>
        );
      })}
    </>
  );
}

const dockIcons: Record<string, ReactNode> = {
  "/rankings": (
    <path d="M5 20V10M12 20V4M19 20v-7" strokeLinecap="round" />
  ),
  "/find-a-pro": (
    <path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L4 16.8V20h3.2l5.3-5.3a4 4 0 0 0 5.2-5.4l-2.4 2.4-2.3-.6-.6-2.3 2.3-2.5Z" strokeLinejoin="round" />
  ),
  "/field-studies": (
    <path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5V5.5ZM12 6v13.5" strokeLinejoin="round" />
  ),
  "/how-we-rank": (
    <>
      <path d="M12 3v18M5 7h14M5 7l-2.5 6a2.5 2.5 0 0 0 5 0L5 7Zm14 0-2.5 6a2.5 2.5 0 0 0 5 0L19 7ZM8 21h8" strokeLinejoin="round" />
    </>
  ),
};
const dockLabels: Record<string, string> = {
  "/rankings": "Rankings",
  "/find-a-pro": "Find a pro",
  "/field-studies": "Studies",
  "/how-we-rank": "Method",
};


/** The "b." badge (same outlines as src/app/icon.svg and design/brand/bestfor-boats-mark.svg), for the dock's home button. */
const MARK_B = "M27.19 -15.22Q27.19 -11.34 26.68 -8.95Q25.76 -4.5 23.54 -2.02Q21.32 0.46 17.78 0.46Q13.96 0.46 11.91 -1.77Q11.8 -1.88 11.69 -1.85Q11.57 -1.82 11.57 -1.65V-0.68Q11.57 -0.4 11.37 -0.2Q11.17 0 10.89 0H2.79Q2.51 0 2.31 -0.2Q2.11 -0.4 2.11 -0.68V-39.22Q2.11 -39.5 2.31 -39.7Q2.51 -39.9 2.79 -39.9H10.89Q11.17 -39.9 11.37 -39.7Q11.57 -39.5 11.57 -39.22V-27.93Q11.57 -27.76 11.69 -27.73Q11.8 -27.7 11.91 -27.82Q13.85 -29.93 17.73 -29.93Q21.38 -29.93 23.63 -27.56Q25.88 -25.19 26.73 -20.86Q27.19 -18.41 27.19 -15.22ZM17.44 -19.04Q17.16 -20.35 16.42 -21.09Q15.68 -21.83 14.65 -21.83Q13.51 -21.83 12.8 -21.06Q12.08 -20.29 11.86 -18.98Q11.57 -17.44 11.57 -14.82Q11.57 -11.97 11.86 -10.66Q12.14 -9.29 12.85 -8.46Q13.57 -7.64 14.65 -7.64Q15.79 -7.64 16.5 -8.46Q17.21 -9.29 17.5 -10.66Q17.73 -12.31 17.73 -15.9Q17.73 -18.07 17.44 -19.04Z";
const MARK_DOT = "M30.03 -5.18a5.87 5.87 0 1 0 11.73 0a5.87 5.87 0 1 0 -11.73 0Z";
function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" className={className}>
      <rect width="64" height="64" rx="16" fill="#0C1E24" />
      <g transform="translate(10.07 51.95)">
        <path fill="#fff" d={MARK_B} />
        <path fill="#FF7F4D" d={MARK_DOT} />
      </g>
    </svg>
  );
}

/** The SVG lens the liquid glass bends the page through (Chrome and Edge; others get blur only). */
function LiquidLens() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
      <filter id="bfb-liquid-lens" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.014" numOctaves="2" seed="11" result="noise" />
        <feGaussianBlur in="noise" stdDeviation="2.5" result="soft" />
        <feDisplacementMap in="SourceGraphic" in2="soft" scale="34" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

/** The top-edge colour a page opens with, before the sampler runs (see the edge hairline in Nav). */
function edgeStart(pathname: string): { tone: Tone; tint: string } {
  return /^\/rankings\/[^/]+\/?$/.test(pathname) ? { tone: "light", tint: "244 246 247" } : { tone: "dark", tint: "12 30 36" };
}

/**
 * Site navigation in "liquid glass" (owner's picks, 2026-12-17).
 * Desktop (lg+): a floating glass pill at the top with the logo and the four main links (no Search button: owner's call).
 * Phones and tablets: the logo sits on the page and scrolls away; a floating glass dock at the bottom holds the
 * four main links. Every link goes straight to its page (no dropdowns or sheets: owner's call).
 * The glass is very clear: it samples the page colour behind it (useGlassUnder) to tint itself and to pick
 * light or dark type. Chrome and Edge also bend the page through an SVG lens; other browsers get blur only.
 * The nav floats over the page, so the first section's own background runs up under it (globals.css, data-nav-float).
 */
export function Nav() {
  const pathname = usePathname() || "/";
  const pillRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useNavSpace(wide ? "calc(84px + env(safe-area-inset-top, 0px))" : "calc(64px + env(safe-area-inset-top, 0px))", wide ? "0px" : "100px");
  const pill = useGlassUnder(pillRef, [pathname, wide]);
  const dock = useGlassUnder(dockRef, [pathname, wide]);
  const logoTone = useToneUnder(logoRef, [pathname, wide]);
  // iOS Safari 26 tints its status bar area from a fixed element touching the top edge, else from the (white) body:
  // this hairline at the top carries the colour of the page right under it, so the top edge matches the page.
  const edgeRef = useRef<HTMLDivElement>(null);
  // It must be right in the server HTML: Safari picks the colour as the page loads, before any script measures
  // (owner's iPhone 17, 2026-12-21: a white band over the home video). Every page opens dark today except the
  // department pages, which open on fog; the sampler then keeps it in step as you scroll.
  const edge = useGlassUnder(edgeRef, [pathname, wide], true, edgeStart(pathname));

  const tint = (t: string) => ({ ["--tint" as string]: t });

  return (
    <>
      <LiquidLens />
      {/* Not on the home page: with nothing fixed at the top edge, Safari lets the hero video show behind the status
          bar instead of a flat fill (owner's ask 2026-12-21; viewport-fit=cover in layout.tsx). */}
      {pathname !== "/" && (
        <div
          ref={edgeRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-px"
          style={{ backgroundColor: `rgb(${edge.tint})` }}
        />
      )}

      {/* ---------- Desktop: liquid glass pill ---------- */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 hidden px-md pt-md lg:block">
        <div ref={pillRef} data-tone={pill.tone} style={tint(pill.tint)} className={cx(s.liquid, "pointer-events-auto mx-auto max-w-[920px] rounded-full")}>
          <div className="relative z-[2] flex h-14 items-center gap-md pr-md pl-lg">
            <Link href="/" className="flex shrink-0 items-center">
              <Logo className="block h-[22px] w-auto" />
              <span className="sr-only">bestfor.boats, home</span>
            </Link>
            <nav aria-label="Primary" className="ml-auto flex items-center gap-md">
              <InlineLinks pathname={pathname} tone={pill.tone} />
            </nav>
          </div>
        </div>
      </header>

      {/* ---------- Phones: logo on the page (scrolls away) ---------- */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top,0px)] lg:hidden [&_a]:pointer-events-auto">
        <div className="page-container flex h-16 items-center">
          <Link ref={logoRef} href="/" className={cx("flex items-center transition-colors", logoTone === "dark" || pathname === "/" ? "text-white" : "text-ink")}>
            <Logo className="block h-[24px] w-auto" />
            <span className="sr-only">bestfor.boats, home</span>
          </Link>
        </div>
      </div>

      {/* ---------- Phones: liquid glass dock ---------- */}
      {/* Floats 12px above the screen edge and never touches it: iOS Safari 26 paints the background of any fixed
          element touching the bottom edge into its toolbar area (a white band); this way the page shows there instead. */}
      <div className="pointer-events-none fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-50 *:pointer-events-auto lg:hidden">
        <div ref={dockRef} data-tone={dock.tone} style={tint(dock.tint)} className={cx(s.liquid, s.dock, "mx-auto max-w-[480px] rounded-[30px]")}>
          <nav aria-label="Primary" className="relative z-[2] grid h-[66px] grid-cols-5 items-center gap-[2px] p-[5px]">
            {[...mainNav.slice(0, 2), null, ...mainNav.slice(2)].map((item) => {
              if (!item)
                return (
                  <Link
                    key="home"
                    href="/"
                    aria-current={pathname === "/" ? "page" : undefined}
                    className="group mx-auto flex size-[52px] items-center justify-center rounded-[18px] transition-transform duration-200 ease-out active:scale-95"
                  >
                    <Mark
                      className={cx(
                        "size-11 rounded-[14px] shadow-[0_0_0_1px_rgb(255_255_255/0.35),0_6px_16px_-6px_rgb(0_0_0/0.6)] transition-shadow",
                        pathname === "/" && "shadow-[0_0_0_2px_var(--color-accent),0_6px_16px_-6px_rgb(0_0_0/0.6)]",
                      )}
                    />
                    <span className="sr-only">Home</span>
                  </Link>
                );
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-tone={dock.tone}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "flex min-h-11 flex-col items-center justify-center gap-[3px] rounded-[24px] font-label text-[11px] font-semibold tracking-[0.04em] transition-colors",
                    active ? cx(s.bubble, dock.tone === "dark" ? "text-accent" : "text-accent-ink") : dock.tone === "dark" ? "text-white" : "text-ink",
                  )}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    {dockIcons[item.href]}
                  </svg>
                  {dockLabels[item.href]}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </>
  );
}
