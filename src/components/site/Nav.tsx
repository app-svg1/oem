"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { listYourShop, mainNav } from "@/lib/site";
import { BootStripe } from "./BootStripe";
import { Wordmark } from "./Wordmark";

function isActive(pathname: string, href: string): boolean {
  if (href === "/rankings") return pathname === "/rankings" || pathname.startsWith("/rankings/") || pathname.startsWith("/products/");
  if (href === "/find-a-pro") return pathname === "/find-a-pro" || pathname.startsWith("/pros/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Site navigation: navy bar, links left-to-right, "List your shop" at right,
 * active item underlined in orange, boot stripe underneath.
 * On phones the links fold into a menu button.
 */
export function Nav() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-navy text-white">
      <div className="site-container flex h-16 items-center justify-between gap-6 md:h-[72px]">
        <Wordmark />

        <nav aria-label="Main" className="hidden h-full items-stretch gap-8 lg:flex">
          {mainNav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex items-center text-[15px] font-semibold tracking-wide transition-colors hover:text-orange ${
                  active ? "text-white" : "text-white/80"
                }`}
              >
                {item.label}
                {active && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-orange" />}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href={listYourShop.href}
            className="hidden rounded-[4px] border border-white/30 px-4 py-2 text-sm font-semibold transition-colors hover:border-orange hover:text-orange sm:inline-flex"
          >
            {listYourShop.label}
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-white/30 lg:hidden"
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
        <nav id="mobile-menu" aria-label="Main" className="border-t border-white/10 lg:hidden">
          <ul className="site-container py-2">
            {[...mainNav, listYourShop].map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href} className="border-b border-white/10 last:border-b-0">
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between py-4 font-display text-2xl font-bold uppercase ${
                      active ? "text-orange" : "text-white"
                    }`}
                  >
                    {item.label}
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <BootStripe />
    </header>
  );
}
