import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";
import { cx } from "./cx";

export type ChipProps = {
  children: ReactNode;
  /** Selected filter: navy bg, white text. */
  active?: boolean;
  /** Renders a link (e.g. a filter URL). */
  href?: string;
  /**
   * Renders a toggle button instead. Only usable inside a client component
   * (functions can't be passed from server components).
   */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  /** Optional count shown after the label, in tabular figures. */
  count?: number;
  /** Tone of the surface the chip sits on. Default "light". */
  tone?: "light" | "dark";
  className?: string;
};

/**
 * Pill filter chip with a hairline border; active = navy bg, white text.
 * Link chips mark the active one with aria-current; button chips use aria-pressed.
 */
export function Chip({ children, active = false, href, onClick, count, tone = "light", className }: ChipProps) {
  const classes = cx(
    "inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm font-semibold leading-none transition-colors duration-150 md:min-h-10",
    tone === "light"
      ? active
        ? "border-navy bg-navy text-white"
        : "border-hairline bg-white text-navy hover:border-navy"
      : active
        ? "border-white bg-white text-navy"
        : "border-white/25 text-white hover:border-white",
    className,
  );
  const content = (
    <>
      {children}
      {count !== undefined && (
        <span
          className={cx(
            "nums text-xs font-semibold",
            tone === "light" ? (active ? "text-white/70" : "text-muted") : active ? "text-navy/60" : "text-white/60",
          )}
        >
          {count}
        </span>
      )}
    </>
  );

  if (href !== undefined) {
    return (
      <Link href={href} aria-current={active ? "true" : undefined} className={classes}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className={classes}>
      {content}
    </button>
  );
}

/** Wrapping row of chips. On phones it scrolls sideways instead of wrapping when `scroll` is set. */
export function ChipGroup({
  children,
  label,
  scroll = false,
  className,
}: {
  children: ReactNode;
  /** Accessible name for the group, e.g. "Filter Field Studies". */
  label: string;
  scroll?: boolean;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cx(
        "flex gap-2",
        scroll
          ? // -my-1/py-1 leaves room for the focus ring, which overflow-x-auto would otherwise clip.
            "-mx-5 -my-1 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden"
          : "flex-wrap",
        className,
      )}
    >
      {children}
    </div>
  );
}
