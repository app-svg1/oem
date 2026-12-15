/**
 * Shared class names for the product page, from the Dec 15 prototype (prototypes/tokens.css).
 * Orange only means "best" or "act"; links and info are sea.
 */

/** .btn--act: the one orange call to action. 44px+ tall, 4px corners. */
export const actButton =
  "inline-flex min-h-12 items-center justify-center gap-sm rounded-sm bg-accent px-[18px] font-body text-[15px] leading-none font-semibold text-on-accent transition-colors duration-150 ease-out hover:bg-[#ff9469]";

/** .btn--quiet: transparent with a 1.5px ink outline. */
export const quietButton =
  "inline-flex min-h-12 items-center justify-center gap-sm rounded-sm px-[18px] font-body text-[15px] leading-none font-semibold text-ink shadow-[inset_0_0_0_1.5px_var(--color-ink)] transition-colors duration-150 ease-out hover:bg-fog";

/** .link: sea, underlined, for links in running text. */
export const seaLink =
  "font-semibold text-sea underline decoration-1 underline-offset-[3px] hover:decoration-2";

/** A standalone sea link with a 44px tap target. */
export const seaLinkBlock = `inline-flex min-h-11 items-center ${seaLink}`;

/** Section heading (.blk h2): Barlow Condensed 36px, 30px on phones. */
export const sectionTitle =
  "font-display text-[30px] leading-none font-bold tracking-[-0.4px] text-ink sm:text-[36px]";

/** Line under a section heading (.blk__sub). */
export const sectionSub = "mt-sm mb-5 max-w-[64ch] font-body text-body-md text-pretty text-ink-muted";
