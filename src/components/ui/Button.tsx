import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cx, isExternalHref, isPlainHref } from "./cx";

/**
 * navy    — "See the full ranking", "Request a quote" (white text on navy)
 * accent  — "Search", "Find a pro", "Sign up" (navy text on orange)
 * outline — "Call" on the detailer cards (hairline border on white)
 * outline-dark — the same on navy bands
 */
export type ButtonVariant = "navy" | "accent" | "outline" | "outline-dark";
/** sm 44px (card buttons), md 48px (the search button), lg 52px (the exports' calls to action). */
export type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  navy: "bg-navy text-paper hover:bg-navy-surface",
  accent: "bg-accent text-on-accent hover:bg-fog",
  outline: "border border-hairline bg-paper text-ink hover:bg-fog",
  "outline-dark": "border border-navy-border bg-transparent text-paper hover:bg-navy-surface",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-11 px-md font-label text-[13px] leading-[18px] font-semibold",
  md: "h-12 px-lg font-body text-body-md font-semibold",
  lg: "h-[52px] px-lg font-body text-body-md font-semibold",
};

/** Class names for the button look, for elements that can't use <Button> directly. */
export function buttonClasses(variant: ButtonVariant = "navy", size: ButtonSize = "md", className?: string): string {
  return cx(
    "inline-flex shrink-0 items-center justify-center gap-sm whitespace-nowrap rounded-sm transition-colors duration-150 ease-out select-none",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    variantClasses[variant],
    sizeClasses[size],
    className,
  );
}

type CommonProps = {
  /** Default "navy". */
  variant?: ButtonVariant;
  /** Default "md" (48px). Use "lg" (52px) for the exports' big calls to action. */
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
};

type LinkRest = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className" | "children"> & {
  /** Site paths use next/link; tel:, mailto:, #anchors and other sites use a plain <a>. */
  href: string;
};

type ButtonRest = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children" | "type"> & {
  href?: undefined;
  /** Default "button". */
  type?: "button" | "submit" | "reset";
};

export type ButtonProps = CommonProps & (LinkRest | ButtonRest);

function isLink(rest: LinkRest | ButtonRest): rest is LinkRest {
  return typeof rest.href === "string";
}

/** Button, or a link that looks like one. 4px radius, Barlow 600, from the Stitch exports. */
export function Button({ variant = "navy", size = "md", className, children, ...rest }: ButtonProps) {
  const classes = buttonClasses(variant, size, className);

  if (isLink(rest)) {
    const { href, ...anchorProps } = rest;
    if (isPlainHref(href)) {
      const external = isExternalHref(href);
      return (
        <a
          href={href}
          className={classes}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          {...anchorProps}
        >
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...anchorProps}>
        {children}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } = rest;
  return (
    <button type={type} className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
