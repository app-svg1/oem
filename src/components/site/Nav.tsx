"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FocusEvent, type PointerEvent as ReactPointerEvent } from "react";
import { cx } from "@/components/ui/cx";
import { listYourShop, mainNav } from "@/lib/site";
import { Wordmark } from "./Wordmark";

export type NavDepartment = { name: string; href: string; count: number };

export type NavProps = {
  /** Departments for the Rankings panel, in order. */
  departments: NavDepartment[];
  /** Number of ranking categories, for the panel's summary line. */
  categoryCount: number;
};

function isActive(pathname: string, href: string): boolean {
  if (href === "/rankings") return pathname.startsWith("/rankings") || pathname.startsWith("/products/");
  if (href === "/find-a-pro") return pathname.startsWith("/find-a-pro") || pathname.startsWith("/pros/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Uppercase, letter-spaced nav type, as on arcboats.com. */
const navType = "font-label text-[13px] leading-none font-semibold tracking-[0.14em] uppercase";

/** Link text with an underline that wipes in from the left on hover; the current page keeps an orange one. */
function Label({ text, active, dark }: { text: string; active: boolean; dark: boolean }) {
  return (
    <span className="relative py-[6px]">
      {text}
      <span
        aria-hidden="true"
        className={cx(
          "absolute inset-x-0 bottom-0 h-[2px] origin-left transition-transform duration-300 ease-out motion-reduce:transition-none",
          active ? "scale-x-100 bg-accent" : cx("scale-x-0 group-hover:scale-x-100", dark ? "bg-paper" : "bg-ink"),
        )}
      />
    </span>
  );
}

/**
 * Site navigation, after arcboats.com: logo, then uppercase letter-spaced links, "List your shop" at
 * right. On the home page it floats over the hero video, transparent with white type, turns solid
 * white once the page scrolls, tucks away while scrolling down and comes back on any scroll up.
 * Elsewhere it is a solid sticky bar (the Rankings rail sits under it, so it never tucks away there).
 * "Rankings" opens a panel of all departments (hover with a mouse, or click; Escape or a click
 * outside closes it). Phones get a full-screen navy menu that locks the page behind it.
 */
export function Nav({ departments, categoryCount }: NavProps) {
  const pathname = usePathname() || "/";
  const overHero = pathname === "/";

  const [atTop, setAtTop] = useState(true);
  const [tucked, setTucked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  // Close everything when the page changes (adjusting state during render, as React recommends).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
    setPanelOpen(false);
    setTucked(false);
  }

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const panelButtonRef = useRef<HTMLButtonElement>(null);
  const panelWrapRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const hoverOpenedAt = useRef(0);

  // Scroll position: solid bar once scrolled; on the home page, tuck away scrolling down, return scrolling up.
  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      setAtTop(y < 24);
      const dy = y - lastY;
      if (Math.abs(dy) < 8) return;
      lastY = y;
      setPanelOpen(false);
      if (overHero) setTucked(dy > 0 && y > 160);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [overHero]);

  // Phone menu: lock the page, close on Escape, and close if the window grows to desktop width.
  useEffect(() => {
    if (!menuOpen) return;
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => {
      if (wide.matches) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      html.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [menuOpen]);

  // Rankings panel: Escape (focus back to its button) or a click outside closes it.
  useEffect(() => {
    if (!panelOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPanelOpen(false);
        panelButtonRef.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!panelWrapRef.current?.contains(e.target as Node)) setPanelOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [panelOpen]);

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  // Mouse hover opens the panel after a beat and closes it a little after leaving, so crossing the gap is safe.
  function onPanelPointerEnter(e: ReactPointerEvent) {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => {
      hoverOpenedAt.current = Date.now();
      setPanelOpen(true);
    }, 90);
  }
  function onPanelPointerLeave(e: ReactPointerEvent) {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setPanelOpen(false), 220);
  }
  function onPanelBlur(e: FocusEvent<HTMLDivElement>) {
    // Keyboard focus moving elsewhere closes it (clicks outside are handled above).
    const next = e.relatedTarget as Node | null;
    if (next && !e.currentTarget.contains(next)) setPanelOpen(false);
  }
  function onPanelButtonClick() {
    window.clearTimeout(hoverTimer.current);
    // A click right after hover opened it should not shut it again.
    setPanelOpen((open) => (Date.now() - hoverOpenedAt.current < 600 ? true : !open));
  }

  const dark = menuOpen || (overHero && atTop && !panelOpen);
  const shopActive = isActive(pathname, listYourShop.href);
  const hide = tucked && !menuOpen && !panelOpen;

  return (
    <>
      <header
        className={cx(
          overHero ? "fixed inset-x-0 top-0" : "sticky top-0",
          "z-50 transition-[background-color,color,box-shadow,translate] duration-300 ease-out motion-reduce:transition-none",
          dark ? "bg-transparent text-paper" : "bg-paper text-ink shadow-[inset_0_-1px_0_var(--color-hairline)]",
          hide && "-translate-y-full",
        )}
      >
        <div className="page-container flex h-16 items-center gap-lg md:h-[72px]">
          <Wordmark className={cx("transition-colors duration-300", dark ? "text-paper" : "text-ink")} />

          <nav aria-label="Primary" className="ml-lg hidden h-full items-center gap-xl lg:flex xl:ml-xl">
            {mainNav.map((item) => {
              const active = isActive(pathname, item.href);
              const linkColor = dark
                ? active
                  ? "text-paper"
                  : "text-paper/85 hover:text-paper"
                : active
                  ? "text-ink"
                  : "text-ink-muted hover:text-ink";

              if (item.href === "/rankings") {
                return (
                  <div
                    key={item.href}
                    ref={panelWrapRef}
                    className="flex h-full items-center"
                    onPointerEnter={onPanelPointerEnter}
                    onPointerLeave={onPanelPointerLeave}
                    onBlur={onPanelBlur}
                  >
                    <button
                      ref={panelButtonRef}
                      type="button"
                      aria-expanded={panelOpen}
                      aria-controls="nav-rankings-panel"
                      onClick={onPanelButtonClick}
                      className={cx("group flex h-full items-center gap-[6px] transition-colors duration-200", navType, linkColor)}
                    >
                      <Label text={item.label} active={active} dark={dark} />
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 10 10"
                        aria-hidden="true"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        className={cx("transition-transform duration-300 ease-out motion-reduce:transition-none", panelOpen && "rotate-180")}
                      >
                        <path d="m2 3.5 3 3 3-3" />
                      </svg>
                    </button>

                    <div
                      id="nav-rankings-panel"
                      className={cx(
                        "absolute inset-x-0 top-full border-t border-hairline bg-paper text-ink shadow-[0_32px_64px_-32px_rgba(12,30,36,0.45)] duration-200 ease-out motion-reduce:transition-none",
                        panelOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0",
                      )}
                      // Visible (and focusable) at once on open; visibility waits for the fade only on close.
                      style={{ transitionProperty: panelOpen ? "opacity, translate" : "opacity, translate, visibility" }}
                    >
                      <div className="page-container grid grid-cols-12 gap-xl py-xl">
                        <div className="col-span-4 flex flex-col items-start gap-md border-r border-hairline pr-xl xl:col-span-3">
                          <p className={cx(navType, "text-[12px] text-ink-muted")}>Rankings</p>
                          <p className="font-body text-[28px] leading-[32px] font-medium tracking-[-0.02em] text-balance text-ink">
                            {categoryCount} categories in {departments.length} departments.
                          </p>
                          <p className="font-body text-[15px] leading-[22px] text-ink-muted">
                            Criteria published before we test. No brand pays for placement.
                          </p>
                          <Link
                            href="/rankings"
                            onClick={() => setPanelOpen(false)}
                            className={cx(
                              "group mt-sm inline-flex h-11 items-center gap-sm rounded-sm bg-navy px-lg text-paper transition-colors duration-200 hover:bg-accent hover:text-on-accent",
                              navType,
                            )}
                          >
                            All rankings
                            <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">
                              →
                            </span>
                          </Link>
                        </div>
                        <ul className="col-span-8 grid grid-cols-2 content-start gap-x-xl xl:col-span-9 xl:grid-cols-3">
                          {departments.map((d) => (
                            <li key={d.href}>
                              <Link
                                href={d.href}
                                onClick={() => setPanelOpen(false)}
                                className="group flex items-center justify-between gap-md border-b border-hairline py-[11px] font-body text-[15px] leading-5 text-ink transition-colors duration-150 hover:text-accent-ink"
                              >
                                <span>{d.name}</span>
                                <span className="flex items-center gap-sm font-body text-[13px] text-ink-muted tabular-nums">
                                  {d.count}
                                  <span className="sr-only"> rankings</span>
                                  <span
                                    aria-hidden="true"
                                    className="-translate-x-1 text-accent-ink opacity-0 transition-[opacity,translate] duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                                  >
                                    →
                                  </span>
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cx("group flex h-full items-center transition-colors duration-200", navType, linkColor)}
                >
                  <Label text={item.label} active={active} dark={dark} />
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-sm">
            <Link
              href={listYourShop.href}
              aria-current={shopActive ? "page" : undefined}
              className={cx(
                "hidden h-11 items-center rounded-sm border px-md transition-colors duration-200 sm:inline-flex",
                navType,
                dark
                  ? "border-paper/55 text-paper hover:border-paper hover:bg-paper hover:text-ink"
                  : shopActive
                    ? "border-ink bg-ink text-paper"
                    : "border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-paper",
              )}
            >
              {listYourShop.label}
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              className="-mr-sm inline-flex size-11 items-center justify-center lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span aria-hidden="true" className="relative block h-3 w-[22px]">
                <span
                  className={cx(
                    "absolute left-0 h-[2px] w-full bg-current transition-[top,rotate] duration-300 ease-out motion-reduce:transition-none",
                    menuOpen ? "top-[5px] rotate-45" : "top-0",
                  )}
                />
                <span
                  className={cx(
                    "absolute left-0 h-[2px] w-full bg-current transition-[top,rotate] duration-300 ease-out motion-reduce:transition-none",
                    menuOpen ? "top-[5px] -rotate-45" : "top-[10px]",
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Phone and tablet menu: full screen, navy, links rise in one after another. */}
      <div
        id="mobile-menu"
        className={cx(
          "fixed inset-0 z-40 overflow-y-auto bg-navy text-paper duration-300 ease-out motion-reduce:transition-none lg:hidden",
          menuOpen ? "visible opacity-100" : "invisible opacity-0",
        )}
        style={{ transitionProperty: menuOpen ? "opacity" : "opacity, visibility" }}
      >
        <nav aria-label="Primary" className="page-container flex min-h-full flex-col pt-[88px] pb-xl md:pt-[104px]">
          <ul className="flex flex-col">
            {mainNav.map((item, i) => {
              const active = isActive(pathname, item.href);
              return (
                <li
                  key={item.href}
                  className={cx(
                    "border-b border-navy-border transition-[opacity,translate] duration-500 ease-out motion-reduce:transition-none",
                    menuOpen ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
                  )}
                  style={{ transitionDelay: menuOpen ? `${80 + i * 50}ms` : "0ms" }}
                >
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className="group flex min-h-16 items-center justify-between gap-md py-md font-body text-[34px] leading-[38px] font-medium tracking-[-0.02em]"
                  >
                    <span className={active ? "text-accent" : undefined}>{item.label}</span>
                    <span aria-hidden="true" className="text-[22px] text-navy-muted transition-transform duration-200 group-hover:translate-x-1">
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div
            className={cx(
              "mt-auto flex flex-col gap-md pt-xl transition-opacity duration-500 ease-out motion-reduce:transition-none",
              menuOpen ? "opacity-100" : "opacity-0",
            )}
            style={{ transitionDelay: menuOpen ? "300ms" : "0ms" }}
          >
            <Link
              href={listYourShop.href}
              aria-current={shopActive ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
              className={cx("inline-flex h-12 items-center justify-center rounded-sm bg-paper px-lg text-ink", navType)}
            >
              {listYourShop.label}
            </Link>
            <p className={cx(navType, "text-[12px] text-navy-muted")}>Free · No login · No paid rankings</p>
          </div>
        </nav>
      </div>
    </>
  );
}
