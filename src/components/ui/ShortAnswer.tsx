import type { ReactNode } from "react";
import { Button } from "./Button";
import { cx } from "./cx";

export type ShortAnswerProps = {
  /** The answer, in one or two sentences. */
  children: ReactNode;
  /** The navy button under it. Default label "See the full ranking". Omit `action` for no button. */
  action?: { href: string; label?: string };
  /** Default "The short answer". */
  label?: string;
  className?: string;
};

/**
 * "The short answer" box from the Field Study post export: stone, 4px orange top border,
 * label caps, 22px Barlow 500 text and a navy "See the full ranking" button.
 */
export function ShortAnswer({ children, action, label = "The short answer", className }: ShortAnswerProps) {
  return (
    <section
      aria-label={label}
      className={cx("flex flex-col items-start gap-lg border-t-4 border-accent bg-stone p-lg sm:p-xl", className)}
    >
      <span className="font-label text-label-caps uppercase text-ink">{label}</span>
      <div className="font-body text-[19px] leading-[1.4] font-medium text-pretty text-ink sm:text-[22px]">{children}</div>
      {action && (
        <Button href={action.href} variant="navy" size="lg">
          {action.label ?? "See the full ranking"}
        </Button>
      )}
    </section>
  );
}
