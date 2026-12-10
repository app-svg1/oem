import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";
import { cx } from "./cx";

export type ChipProps = {
  children: ReactNode;
  /** The selected filter: navy pill, white text. Others: fog pill, stone on hover. */
  active?: boolean;
  /** Renders a link (e.g. a filter URL); the active one gets aria-current. */
  href?: string;
  /**
   * Renders a toggle button (aria-pressed) instead. Only usable inside a client component
   * (functions can't be passed from server components).
   */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  /** Optional real count after the label. */
  count?: number;
  className?: string;
};

/**
 * Filter pill from the Field Studies export: 32px tall, label caps, rounded-full.
 * The tap area is padded to 44px with a pseudo-element, so the pill keeps its size.
 */
export function Chip({ children, active = false, href, onClick, count, className }: ChipProps) {
  const classes = cx(
    "relative inline-flex h-8 shrink-0 items-center gap-xs whitespace-nowrap rounded-full px-md font-label text-label-caps uppercase transition-colors duration-150 ease-out",
    "after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-['']",
    active ? "bg-navy text-paper" : "bg-fog text-ink hover:bg-stone",
    className,
  );
  const content = (
    <>
      {children}
      {count !== undefined && Number.isFinite(count) && (
        <span className={cx("tabular-nums", active ? "text-navy-muted" : "text-ink-muted")}>{count}</span>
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

/**
 * Row of chips (flex, gap-sm, wraps). With `scroll`, phones get one sideways-scrolling row instead.
 */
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
        "flex items-center gap-sm",
        scroll
          ? // The vertical padding leaves room for the focus ring, which overflow-x-auto would otherwise clip.
            "-mx-[20px] -my-sm overflow-x-auto px-[20px] py-sm [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden"
          : "flex-wrap",
        className,
      )}
    >
      {children}
    </div>
  );
}
