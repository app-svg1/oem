import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cx } from "./cx";

/**
 * FlowButton (21st.dev "Flow Button", owner's pick 2026-12-22): a pill outline whose arrow slides in
 * from the left while an orange circle (our accent) grows from the centre to fill it, and the pill
 * squares off to 12px. Text turns navy on the orange, like every other accent button on the site.
 *
 * Used on the department pages only (owner: "nowhere else until I say").
 *
 * - `href` renders a link (next/link). Without it, `as="span"` renders the look only, for a button
 *   that sits inside a bigger link (a department chapter card): that link should carry the
 *   `group/flow` class so hovering anywhere on the card runs the animation.
 * - Hover only fires on devices that can hover (Tailwind v4 wraps hover in `@media (hover: hover)`),
 *   so the fill also runs on press and keyboard focus, which is what phones see.
 */
export type FlowButtonProps = {
  text?: string;
  /** "light" = ink outline on white, "dark" = white outline on navy. Default "light". */
  tone?: "light" | "dark";
  href?: string;
  as?: "button" | "span";
  className?: string;
};

const ease = "ease-[cubic-bezier(0.23,1,0.32,1)]";
const spring = "ease-[cubic-bezier(0.34,1.56,0.64,1)]";

/*
 * Every "filled" state is written out for hover, press and keyboard focus, on the button or on a
 * parent `group/flow`. Class names stay literal so Tailwind's scanner finds them.
 */
const LEFT_ARROW_ON = "group-hover/flow:left-4 group-active/flow:left-4 group-focus-visible/flow:left-4 group-hover/flow:stroke-on-accent group-active/flow:stroke-on-accent group-focus-visible/flow:stroke-on-accent";
const TEXT_ON = "group-hover/flow:translate-x-3 group-active/flow:translate-x-3 group-focus-visible/flow:translate-x-3";
const CIRCLE_ON = "group-hover/flow:h-[320px] group-active/flow:h-[320px] group-focus-visible/flow:h-[320px] group-hover/flow:w-[320px] group-active/flow:w-[320px] group-focus-visible/flow:w-[320px] group-hover/flow:opacity-100 group-active/flow:opacity-100 group-focus-visible/flow:opacity-100";
const RIGHT_ARROW_ON = "group-hover/flow:right-[-25%] group-active/flow:right-[-25%] group-focus-visible/flow:right-[-25%] group-hover/flow:stroke-on-accent group-active/flow:stroke-on-accent group-focus-visible/flow:stroke-on-accent";

export function FlowButton({ text = "Modern Button", tone = "light", href, as = "button", className }: FlowButtonProps) {
  const dark = tone === "dark";
  const arrow = cx("absolute z-[9] h-4 w-4 fill-none transition-all duration-[800ms]", spring, dark ? "stroke-paper" : "stroke-ink");

  const classes = cx(
    "group/flow relative inline-flex cursor-pointer items-center gap-1 overflow-hidden whitespace-nowrap rounded-[100px] border-[1.5px] bg-transparent px-8 py-3 font-body text-sm font-semibold",
    "transition-all duration-[600ms] active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
    ease,
    dark ? "border-paper/40 text-paper" : "border-ink/40 text-ink",
    "group-hover/flow:rounded-[12px] group-hover/flow:border-transparent group-hover/flow:text-on-accent",
    "group-focus-visible/flow:rounded-[12px] group-focus-visible/flow:border-transparent group-focus-visible/flow:text-on-accent",
    "group-active/flow:rounded-[12px] group-active/flow:border-transparent group-active/flow:text-on-accent",
    className,
  );

  const inner = (
    <>
      {/* Left arrow: slides in from outside the pill */}
      <ArrowRight aria-hidden="true" className={cx(arrow, "left-[-25%]", LEFT_ARROW_ON)} />
      {/* Text */}
      <span className={cx("relative z-[1] -translate-x-3 transition-all duration-[800ms] ease-out", TEXT_ON)}>{text}</span>
      {/* Orange circle */}
      <span
        aria-hidden="true"
        className={cx(
          "absolute top-1/2 left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-accent opacity-0 transition-all duration-[800ms] ease-[cubic-bezier(0.19,1,0.22,1)]",
          CIRCLE_ON,
        )}
      />
      {/* Right arrow: slides out */}
      <ArrowRight aria-hidden="true" className={cx(arrow, "right-4", RIGHT_ARROW_ON)} />
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {inner}
      </Link>
    );
  }
  if (as === "span") return <span className={classes}>{inner}</span>;
  return (
    <button type="button" className={classes}>
      {inner}
    </button>
  );
}
