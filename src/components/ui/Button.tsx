import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cx, isExternalHref, isPlainHref } from "./cx";
import { ArrowRight } from "./icons";

export type ButtonVariant = "primary" | "navy" | "outline" | "outline-light";
export type ButtonSize = "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  // Orange bg, navy text. The main call to action.
  primary: "bg-orange text-navy hover:bg-[#ff6a31] active:bg-[#f26229]",
  // Navy bg, white text. For light backgrounds.
  navy: "bg-navy text-white hover:bg-navy-2",
  // Navy outline on light backgrounds.
  outline: "border border-navy/25 bg-transparent text-navy hover:border-navy hover:bg-navy hover:text-white",
  // White outline on navy.
  "outline-light": "border border-white/35 bg-transparent text-white hover:border-orange hover:text-orange",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "min-h-11 px-5 text-[15px]",
  lg: "min-h-14 px-7 text-base",
};

/** Class names for the button look, for elements that can't use <Button> directly. */
export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string): string {
  return cx(
    "inline-flex items-center justify-center gap-2 rounded-button font-sans font-semibold leading-none tracking-[0.01em]",
    "transition-colors duration-150 select-none",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    variantClasses[variant],
    sizeClasses[size],
    className,
  );
}

type CommonProps = {
  /** Default "primary". */
  variant?: ButtonVariant;
  /** Default "md" (44px tall). "lg" is 56px. */
  size?: ButtonSize;
  /** Adds a → arrow after the label. */
  arrow?: boolean;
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

/**
 * Button, or a link that looks like one. 4px radius, 600 weight.
 * primary = orange bg + navy text; navy = navy bg + white text;
 * outline = navy outline (light backgrounds); outline-light = white outline (navy backgrounds).
 */
export function Button({ variant = "primary", size = "md", arrow = false, className, children, ...rest }: ButtonProps) {
  const classes = buttonClasses(variant, size, className);
  const content = (
    <>
      {children}
      {arrow && <ArrowRight size={size === "lg" ? 20 : 18} className="-mr-0.5 shrink-0" />}
    </>
  );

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
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...anchorProps}>
        {content}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } = rest;
  return (
    <button type={type} className={classes} {...buttonProps}>
      {content}
    </button>
  );
}
