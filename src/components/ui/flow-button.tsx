"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, type Ref } from "react";
import { cx } from "./cx";

/**
 * FlowButton (21st.dev "Flow Button", owner's pick 2026-12-22): a pill outline whose arrow slides in
 * from the left while an orange circle (our accent) grows from the centre to fill it, and the pill
 * squares off to 12px. Text turns navy on the orange, like every other accent button on the site.
 *
 * Used on the department pages and the Rankings hub only (owner: nowhere else until asked).
 *
 * - `href` renders a link (next/link). Without it, `as="span"` renders the look only, for a button
 *   that sits inside a bigger link (a department card): that link carries the `group/flow` class so
 *   hovering anywhere on the card runs the animation.
 * - Desktop (a mouse): the fill runs on hover and keyboard focus, as in the original (600–800 ms).
 * - Phones (no hover; owner 2026-12-22, iPhone video: `:active` flashed the fill and sprang it back
 *   as the finger lifted, cut off by the page transition): a real tap latches `data-flow="on"` on the
 *   card, so the fill plays once, forward only, on a calmer curve (the circle sweeps across in ~560 ms), and the link asks the page
 *   transition for a 280 ms beat (`data-transition-hold`) so the fill reads before the page sinks.
 *   Scrolling over a card never fills it: only a tap (click) does.
 */
export type FlowButtonProps = {
  text?: string;
  /** "light" = ink outline on white, "dark" = white outline on navy. Default "light". */
  tone?: "light" | "dark";
  href?: string;
  as?: "button" | "span";
  className?: string;
};

const TOUCH_HOLD_MS = 280;

/*
 * Class names stay literal so Tailwind's scanner finds them. Every "filled" state is written for hover
 * (mouse only: Tailwind v4 wraps hover in @media (hover: hover)), keyboard focus and the phone tap latch
 * (data-flow="on"), on the root itself and on a parent `group/flow`.
 */
const ROOT_ON =
  "hover:rounded-[12px] hover:border-transparent hover:text-on-accent " +
  "focus-visible:rounded-[12px] focus-visible:border-transparent focus-visible:text-on-accent " +
  "data-[flow=on]:rounded-[12px] data-[flow=on]:border-transparent data-[flow=on]:text-on-accent " +
  "group-hover/flow:rounded-[12px] group-hover/flow:border-transparent group-hover/flow:text-on-accent " +
  "group-focus-visible/flow:rounded-[12px] group-focus-visible/flow:border-transparent group-focus-visible/flow:text-on-accent " +
  "group-data-[flow=on]/flow:rounded-[12px] group-data-[flow=on]/flow:border-transparent group-data-[flow=on]/flow:text-on-accent";
const LEFT_ARROW_ON =
  "group-hover/flow:left-4 group-focus-visible/flow:left-4 group-data-[flow=on]/flow:left-4 " +
  "group-hover/flow:stroke-on-accent group-focus-visible/flow:stroke-on-accent group-data-[flow=on]/flow:stroke-on-accent";
const TEXT_ON = "group-hover/flow:translate-x-3 group-focus-visible/flow:translate-x-3 group-data-[flow=on]/flow:translate-x-3";
const CIRCLE_ON =
  "group-hover/flow:h-[320px] group-hover/flow:w-[320px] group-hover/flow:opacity-100 " +
  "group-focus-visible/flow:h-[320px] group-focus-visible/flow:w-[320px] group-focus-visible/flow:opacity-100 " +
  "group-data-[flow=on]/flow:h-[320px] group-data-[flow=on]/flow:w-[320px] group-data-[flow=on]/flow:opacity-100";
const RIGHT_ARROW_ON =
  "group-hover/flow:right-[-25%] group-focus-visible/flow:right-[-25%] group-data-[flow=on]/flow:right-[-25%] " +
  "group-hover/flow:stroke-on-accent group-focus-visible/flow:stroke-on-accent group-data-[flow=on]/flow:stroke-on-accent";

/**
 * Phones: the circle only grows to 240px (just past the pill's corners) on an even in-out curve, so the
 * orange visibly sweeps across the pill instead of covering it in the first 40 ms as the 320px desktop
 * circle does (owner's video: "going too fast").
 */
const CIRCLE_TOUCH =
  "[@media(hover:none)]:group-data-[flow=on]/flow:h-[240px] [@media(hover:none)]:group-data-[flow=on]/flow:w-[240px] " +
  "[@media(hover:none)]:duration-[560ms] [@media(hover:none)]:ease-[cubic-bezier(0.45,0,0.25,1)]";

/** Phones: one calm, forward-only curve for every moving part (the desktop springs overshoot and read as a jolt). */
const TOUCH_MOTION = "[@media(hover:none)]:duration-[520ms] [@media(hover:none)]:ease-[cubic-bezier(0.32,0.72,0,1)]";

export function FlowButton({ text = "Modern Button", tone = "light", href, as = "button", className }: FlowButtonProps) {
  const ref = useRef<HTMLElement>(null);
  const dark = tone === "dark";

  // Phone tap latch: the card (or the button itself) gets data-flow="on" on a tap and keeps it, so the
  // fill plays forward once. Cleared on return from the back/forward cache and after 3 s.
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: none)").matches) return;
    const group = (el.closest(".group\\/flow") as HTMLElement | null) ?? el;
    const link = el.closest("a[href]") as HTMLElement | null;
    if (link) link.dataset.transitionHold = String(TOUCH_HOLD_MS);
    let timer = 0;
    const clear = () => {
      delete group.dataset.flow;
      delete el.dataset.flow;
    };
    const onClick = () => {
      group.dataset.flow = "on";
      el.dataset.flow = "on";
      window.clearTimeout(timer);
      timer = window.setTimeout(clear, 3000);
    };
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) clear();
    };
    group.addEventListener("click", onClick);
    window.addEventListener("pageshow", onShow);
    return () => {
      group.removeEventListener("click", onClick);
      window.removeEventListener("pageshow", onShow);
      window.clearTimeout(timer);
      if (link) delete link.dataset.transitionHold;
    };
  }, []);

  const arrow = cx(
    "absolute z-[9] h-4 w-4 fill-none transition-all duration-[800ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]",
    TOUCH_MOTION,
    "[@media(hover:none)]:group-data-[flow=on]/flow:delay-[120ms]",
    dark ? "stroke-paper" : "stroke-ink",
  );

  const classes = cx(
    "group/flow relative inline-flex cursor-pointer items-center gap-1 overflow-hidden whitespace-nowrap rounded-[100px] border-[1.5px] bg-transparent px-8 py-3 font-body text-sm font-semibold",
    "transition-all duration-[600ms] ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
    "[@media(hover:hover)]:active:scale-[0.95]",
    TOUCH_MOTION,
    // Phones: the text and outline turn once the orange is under them, not while it is still a dot.
    "[@media(hover:none)]:data-[flow=on]:delay-[160ms] [@media(hover:none)]:group-data-[flow=on]/flow:delay-[160ms]",
    dark ? "border-paper/40 text-paper" : "border-ink/40 text-ink",
    ROOT_ON,
    className,
  );

  const inner = (
    <>
      {/* Left arrow: slides in from outside the pill */}
      <ArrowRight aria-hidden="true" className={cx(arrow, "left-[-25%]", LEFT_ARROW_ON)} />
      {/* Text */}
      <span className={cx("relative z-[1] -translate-x-3 transition-all duration-[800ms] ease-out", TOUCH_MOTION, TEXT_ON)}>{text}</span>
      {/* Orange circle */}
      <span
        aria-hidden="true"
        className={cx(
          "absolute top-1/2 left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-accent opacity-0 transition-all duration-[800ms] ease-[cubic-bezier(0.19,1,0.22,1)]",
          CIRCLE_ON,
          CIRCLE_TOUCH,
        )}
      />
      {/* Right arrow: slides out */}
      <ArrowRight aria-hidden="true" className={cx(arrow, "right-4", RIGHT_ARROW_ON)} />
    </>
  );

  if (href) {
    return (
      <Link ref={ref as Ref<HTMLAnchorElement>} href={href} className={classes}>
        {inner}
      </Link>
    );
  }
  if (as === "span") {
    return (
      <span ref={ref as Ref<HTMLSpanElement>} className={classes}>
        {inner}
      </span>
    );
  }
  return (
    <button ref={ref as Ref<HTMLButtonElement>} type="button" className={classes}>
      {inner}
    </button>
  );
}
