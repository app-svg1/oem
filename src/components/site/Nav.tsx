"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { listYourShop, mainNav } from "@/lib/site";
import { Wordmark } from "./Wordmark";

function isActive(pathname: string, href: string): boolean {
  if (href === "/rankings") return pathname.startsWith("/rankings") || pathname.startsWith("/products/");
  if (href === "/find-a-pro") return pathname.startsWith("/find-a-pro") || pathname.startsWith("/pros/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Navigation from the Stitch pages: white bar, hairline under it, wordmark left,
 * four links (active one in ink with an orange underline), "List your shop" at right.
 * Phones get a menu button (the Stitch pages are desktop only).
 */
export function Nav() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-paper">
      <div className="page-container flex h-16 items-center justify-between gap-lg md:h-[72px]">
        <Wordmark />

        <nav aria-label="Primary" className="hidden items-center gap-xl lg:flex">
          {mainNav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "border-b-2 border-accent py-sm font-body text-body-md font-medium text-ink"
                    : "border-b-2 border-transparent py-sm font-body text-body-md text-ink-muted transition-colors duration-150 ease-out hover:text-ink"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-md">
          <Link
            href={listYourShop.href}
            className="hidden shrink-0 font-body text-body-md font-medium text-accent-ink transition-colors duration-150 ease-out hover:text-ink sm:inline"
          >
            {listYourShop.label}
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-hairline text-ink lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? <path d="M4 4l12 12M16 4L4 16" /> : <path d="M2 5h16M2 10h16M2 15h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Primary" className="border-t border-hairline bg-paper lg:hidden">
          <ul className="page-container py-sm">
            {[...mainNav, listYourShop].map((item) => {
              const active = isActive(pathname, item.href);
              const isShop = item.href === listYourShop.href;
              return (
                <li key={item.href} className="border-b border-hairline last:border-b-0">
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={`flex min-h-12 items-center justify-between py-md font-headline text-headline-md ${
                      isShop ? "text-accent-ink" : "text-ink"
                    }`}
                  >
                    <span className={active ? "border-b-2 border-accent" : ""}>{item.label}</span>
                    <span aria-hidden="true" className="font-body text-body-md text-ink-muted">
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
