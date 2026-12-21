import type { Metadata } from "next";
import { SwissFooter } from "@/components/site/SwissFooter";

export const metadata: Metadata = {
  title: "Swiss poster footer (prototype)",
  robots: { index: false, follow: false },
};

/**
 * Prototype page for the Swiss poster footer (owner's ask 2026-12-21). Shows SwissFooter in place of the
 * site footer, which is hidden on this page only. Not in the sitemap. Delete once the owner decides.
 */
export default function SwissFooterPrototype() {
  return (
    <>
      <style>{`body > footer { display: none; }`}</style>
      <section className="page-container pt-[calc(var(--nav-space,0px)+48px)] pb-[72px]">
        <p className="font-body text-[13px] font-semibold tracking-[0.14em] text-ink-muted uppercase">Prototype</p>
        <h1 className="mt-sm font-display text-[44px] leading-[1] font-bold text-ink">Swiss poster footer</h1>
        <p className="mt-sm max-w-[52ch] font-body text-[17px] text-ink-muted">
          Scroll down. This footer shows on this page only; the rest of the site keeps the current one.
        </p>
      </section>
      <SwissFooter />
    </>
  );
}
