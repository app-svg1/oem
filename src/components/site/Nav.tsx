"use client";


import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { cx } from "@/components/ui/cx";
import { mainNav } from "@/lib/site";
import s from "./Nav.module.css";
import { Logo } from "./Wordmark";

export type NavDepartment = { name: string; href: string; count: number };

export type NavProps = {
  /** Departments for the Rankings menus, in order. */
  departments: NavDepartment[];
  /** Number of ranking categories, for the menus' summary line. */
  categoryCount: number;
};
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
function colorAt(x: number, y: number, skip: HTMLElement | null): RGB | null {
  const stack = document.elementsFromPoint(x, y).filter((el) => !skip?.contains(el));
  for (const top of stack) {
    if (top.tagName === "VIDEO") return [12, 30, 36, 1];
    let el: Element | null = top;
    while (el) {
      const cs = getComputedStyle(el);
      for (const pseudo of [getComputedStyle(el, "::before"), cs]) {
        const img = pseudo.backgroundImage;
        if (img && img !== "none" && img.includes("gradient")) {
          const cols = parseColors(img).filter((c) => c[3] > 0.35);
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
function useToneUnder(ref: RefObject<HTMLElement | null>, deps: unknown[] = []): Tone {
  const [tone, setTone] = useState<Tone>("light");
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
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
    const on = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const t = window.setTimeout(measure, 60);
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      if (frame) cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, ...deps]);
  return tone;
}

/** Like useToneUnder, but also returns the page colour behind the element, so the glass can pick it up. */
function useGlassUnder(ref: RefObject<HTMLElement | null>, deps: unknown[] = []): { tone: Tone; tint: string } {
  const [state, setState] = useState<{ tone: Tone; tint: string }>({ tone: "light", tint: "255 255 255" });
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const space = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-space")) || 0;
      const mid = r.top + r.height / 2;
      const y = mid < space - window.scrollY ? space - window.scrollY + 8 : mid;
      const cols = [0.12, 0.35, 0.5, 0.65, 0.88]
        .map((f) => colorAt(r.left + r.width * f, y, el))
        .filter((c): c is RGB => c !== null);
      if (!cols.length) return;
      const avg = [0, 1, 2].map((i) => Math.round(cols.reduce((a, c) => a + c[i], 0) / cols.length));
      const l = cols.reduce((a, c) => a + lum(c), 0) / cols.length;
      setState({ tone: l < 0.35 ? "dark" : "light", tint: avg.join(" ") });
    };
    const on = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const t = window.setTimeout(measure, 60);
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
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
    html.style.setProperty("--nav-space", pathname === "/" ? "0px" : space);
    html.style.setProperty("--nav-bottom-space", bottom);
    return () => {
      delete html.dataset.navFloat;
      html.style.removeProperty("--nav-space");
      html.style.removeProperty("--nav-bottom-space");
    };
  }, [pathname, space, bottom]);
}

function useEscape(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);
}

function useCloseOnRoute(close: () => void) {
  const pathname = usePathname();
  const [last, setLast] = useState(pathname);
  if (pathname !== last) {
    setLast(pathname);
    close();
  }
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className={cx("transition-transform duration-300", open && "rotate-180")}
    >
      <path d="m2 3.5 3 3 3-3" />
    </svg>
  );
}

function muted(tone: Tone) {
  return tone === "dark" ? "text-white/70" : "text-ink-muted";
}
function line(tone: Tone) {
  return tone === "dark" ? "border-white/12" : "border-ink/10";
}

function InlineLinks({ pathname, tone, rankingsOpen, onRankings }: { pathname: string; tone: Tone; rankingsOpen: boolean; onRankings: () => void }) {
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
        if (item.href === "/rankings")
          return (
            <button
              key={item.href}
              type="button"
              aria-expanded={rankingsOpen}
              onClick={onRankings}
              className={cx("flex h-11 items-center gap-[6px] px-xs", navType, color)}
            >
              <span className="relative">
                {item.label}
                {underline}
              </span>
              <Chevron open={rankingsOpen} />
            </button>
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

/** Departments grouped for scanning (prototype grouping; slugs from content/departments.json). */
const deptGroups: { title: string; slugs: string[] }[] = [
  {
    title: "Systems aboard",
    slugs: ["electrical-and-power", "lighting-and-navigation", "audio-and-electronics", "pumps-and-plumbing", "propulsion-trim-and-anodes"],
  },
  { title: "On deck and at the dock", slugs: ["docking-mooring-and-anchoring", "safety-and-flotation", "hardware-and-boatbuilding"] },
  { title: "Care and haul-out", slugs: ["cleaning-polishing-and-coatings", "trailering-and-tools"] },
];
function grouped(departments: NavDepartment[]) {
  const bySlug = new Map(departments.map((d) => [d.href.split("/").pop() ?? "", d]));
  const used = new Set<string>();
  const groups = deptGroups.map((g) => ({
    title: g.title,
    items: g.slugs.flatMap((sl) => {
      const d = bySlug.get(sl);
      if (!d) return [];
      used.add(sl);
      return [d];
    }),
  }));
  const rest = departments.filter((d) => !used.has(d.href.split("/").pop() ?? ""));
  if (rest.length) groups.push({ title: "More", items: rest });
  return groups.filter((g) => g.items.length);
}

function SearchField({ tone, onDone }: { tone: Tone; onDone?: () => void }) {
  return (
    <form action="/rankings" role="search" onSubmit={() => onDone?.()} className="relative">
      <label htmlFor="nav-q" className="sr-only">
        Search products and problems
      </label>
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className={cx("pointer-events-none absolute top-1/2 left-md -translate-y-1/2", muted(tone))}
      >
        <circle cx="11" cy="11" r="6.5" />
        <path d="m16 16 4 4" strokeLinecap="round" />
      </svg>
      <input
        id="nav-q"
        name="q"
        type="search"
        placeholder="Search products or problems"
        data-tone={tone}
        className={cx(
          s.tile,
          "h-12 w-full rounded-full pr-md pl-[44px] font-body text-[16px] outline-none placeholder:opacity-70 focus-visible:ring-2 focus-visible:ring-accent",
          tone === "dark" ? "text-white placeholder:text-white" : "text-ink placeholder:text-ink-muted",
        )}
      />
    </form>
  );
}

function GroupedDepts({ departments, tone, onPick, wide = false }: { departments: NavDepartment[]; tone: Tone; onPick: () => void; wide?: boolean }) {
  return (
    <div className={cx("flex flex-col gap-lg", wide && "grid grid-cols-3 gap-lg")}>
      {grouped(departments).map((g) => (
        <section key={g.title}>
          <h3 className={cx(navType, "mb-sm text-[11px]", muted(tone))}>{g.title}</h3>
          <ul className={cx("grid gap-[6px]", wide ? "grid-cols-1" : "grid-cols-2")}>
            {g.items.map((d) => (
              <li key={d.href}>
                <Link
                  href={d.href}
                  onClick={onPick}
                  data-tone={tone}
                  className={cx(
                    s.tile,
                    "flex h-full min-h-[56px] flex-col justify-center gap-[2px] rounded-[16px] px-md py-[10px] transition-transform active:scale-[0.97]",
                  )}
                >
                  <span className="font-body text-[14px] leading-[18px] font-semibold">{d.name}</span>
                  <span className={cx("font-body text-[12px] tabular-nums", muted(tone))}>
                    {d.count} {d.count === 1 ? "ranking" : "rankings"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/**
 * Site navigation in "liquid glass" (owner's pick, 2026-12-17).
 * Desktop (lg+): a floating glass pill at the top; Rankings opens a glass dropdown of departments in groups.
 * Phones and tablets: the logo sits on the page and scrolls away; a floating glass dock at the bottom holds
 * the four main links, and Rankings opens a glass sheet with search and the grouped departments.
 * The glass is very clear: it samples the page colour behind it (useGlassUnder) to tint itself and to pick
 * light or dark type. Chrome and Edge also bend the page through an SVG lens; other browsers get blur only.
 * The nav floats over the page, so the first section's own background runs up under it (globals.css, data-nav-float).
 */
export function Nav({ departments, categoryCount }: NavProps) {
  const pathname = usePathname() || "/";
  const pillRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const [sheet, setSheet] = useState(false);
  const [panel, setPanel] = useState(false);
  const [wide, setWide] = useState(true);
  const close = () => {
    setSheet(false);
    setPanel(false);
  };
  useCloseOnRoute(close);
  useEscape(sheet || panel, close);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => {
      setWide(mq.matches);
      setSheet(false);
      setPanel(false);
    };
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useNavSpace(wide ? "84px" : "64px", wide ? "0px" : "100px");
  const pill = useGlassUnder(pillRef, [pathname, wide]);
  const dock = useGlassUnder(dockRef, [pathname, wide]);
  const logoTone = useToneUnder(logoRef, [pathname, wide]);

  // The sheet locks the page behind it.
  useEffect(() => {
    if (!sheet) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [sheet]);

  const tint = (t: string) => ({ ["--tint" as string]: t });

  return (
    <>
      <LiquidLens />

      {/* ---------- Desktop: liquid glass pill ---------- */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 hidden px-md pt-md lg:block">
        <div ref={pillRef} data-tone={pill.tone} style={tint(pill.tint)} className={cx(s.liquid, "pointer-events-auto mx-auto max-w-[1120px] rounded-full")}>
          <div className="relative z-[2] flex h-14 items-center gap-md pr-xs pl-lg">
            <Link href="/" className="flex shrink-0 items-center">
              <Logo className="block h-[22px] w-auto" />
              <span className="sr-only">bestfor.boats, home</span>
            </Link>
            <nav aria-label="Primary" className="ml-auto flex items-center gap-md">
              <InlineLinks pathname={pathname} tone={pill.tone} rankingsOpen={panel} onRankings={() => setPanel((v) => !v)} />
            </nav>
            <Link href="/rankings" className={cx("ml-sm flex h-11 items-center gap-sm rounded-full bg-accent px-lg text-on-accent [text-shadow:none]", navType)}>
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4 4" strokeLinecap="round" />
              </svg>
              Search
            </Link>
          </div>
        </div>
        {panel && (
          <div
            data-tone={pill.tone}
            style={tint(pill.tint)}
            className={cx(s.liquid, s.liquidThick, "pointer-events-auto mx-auto mt-sm max-w-[1120px] rounded-[28px] p-xl")}
          >
            <div className="relative z-[2] grid grid-cols-12 gap-xl">
              <div className={cx("col-span-3 flex flex-col gap-md border-r pr-xl", line(pill.tone))}>
                <p className={cx(navType, "text-[12px]", muted(pill.tone))}>Rankings</p>
                <p className="font-body text-[26px] leading-[30px] font-medium tracking-[-0.02em] text-balance">
                  {categoryCount} categories in {departments.length} departments.
                </p>
                <Link
                  href="/rankings"
                  onClick={close}
                  className={cx("mt-sm inline-flex h-11 w-fit items-center rounded-full bg-accent px-lg text-on-accent [text-shadow:none]", navType)}
                >
                  All rankings →
                </Link>
              </div>
              <div className="col-span-9">
                <GroupedDepts departments={departments} tone={pill.tone} onPick={close} wide />
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ---------- Phones: logo on the page (scrolls away) ---------- */}
      <div className="absolute inset-x-0 top-0 z-40 lg:hidden">
        <div className="page-container flex h-16 items-center">
          <Link ref={logoRef} href="/" className={cx("flex items-center transition-colors", logoTone === "dark" || pathname === "/" ? "text-white" : "text-ink")}>
            <Logo className="block h-[24px] w-auto" />
            <span className="sr-only">bestfor.boats, home</span>
          </Link>
        </div>
      </div>

      {/* ---------- Phones: liquid glass dock + Rankings sheet ---------- */}
      {sheet && <div className="fixed inset-0 z-40 bg-navy/20 lg:hidden" onClick={close} aria-hidden="true" />}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(12px,env(safe-area-inset-bottom))] *:pointer-events-auto lg:hidden">
        {sheet && (
          <div
            role="dialog"
            aria-label="Rankings"
            data-tone={dock.tone}
            style={tint(dock.tint)}
            className={cx(s.liquid, s.liquidThick, "mx-auto mb-sm max-w-[480px] rounded-[30px]")}
          >
            <div className="relative z-[2] max-h-[calc(100dvh-140px)] overflow-y-auto px-md pt-sm pb-lg">
              <div aria-hidden="true" className={cx("mx-auto mb-md h-[5px] w-10 rounded-full", dock.tone === "dark" ? "bg-white/30" : "bg-ink/20")} />
              <div className="mb-md flex items-baseline justify-between px-xs">
                <h2 className="font-body text-[22px] leading-7 font-semibold tracking-[-0.01em]">Rankings</h2>
                <Link href="/rankings" onClick={close} className={cx(navType, "text-[12px]", dock.tone === "dark" ? "text-accent" : "text-accent-ink")}>
                  All {categoryCount} →
                </Link>
              </div>
              <div className="mb-lg">
                <SearchField tone={dock.tone} onDone={close} />
              </div>
              <GroupedDepts departments={departments} tone={dock.tone} onPick={close} />
            </div>
          </div>
        )}
        <div ref={dockRef} data-tone={dock.tone} style={tint(dock.tint)} className={cx(s.liquid, s.dock, "mx-auto max-w-[480px] rounded-[30px]")}>
          <nav aria-label="Primary" className="relative z-[2] grid h-[66px] grid-cols-4 gap-[2px] p-[5px]">
            {mainNav.map((item) => {
              const active = item.href === "/rankings" ? sheet || (isActive(pathname, item.href) && !sheet) : !sheet && isActive(pathname, item.href);
              const icon = (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  {dockIcons[item.href]}
                </svg>
              );
              const cls = cx(
                "flex min-h-11 flex-col items-center justify-center gap-[3px] rounded-[24px] font-label text-[11px] font-semibold tracking-[0.04em] transition-colors",
                active ? cx(s.bubble, dock.tone === "dark" ? "text-accent" : "text-accent-ink") : dock.tone === "dark" ? "text-white" : "text-ink",
              );
              if (item.href === "/rankings")
                return (
                  <button key={item.href} type="button" data-tone={dock.tone} aria-expanded={sheet} onClick={() => setSheet((v) => !v)} className={cls}>
                    {icon}
                    {dockLabels[item.href]}
                  </button>
                );
              return (
                <Link key={item.href} href={item.href} data-tone={dock.tone} aria-current={active ? "page" : undefined} className={cls}>
                  {icon}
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
