import type { ReactNode } from "react";
import { pad2 } from "@/lib/format";

export type NumberedNote = { title: string; body: ReactNode };

/**
 * Label at left, numbered rows on hairlines at right: the "Designed so far" layout of
 * design/coming-soon.html, used for "How listings work" and "What happens next".
 */
export function NumberedNotes({
  label,
  items,
  id,
  footer,
}: {
  /** Label-caps heading at left (rendered as the section's h2). */
  label: string;
  items: NumberedNote[];
  /** id for the heading. */
  id?: string;
  /** Goes under the rows, e.g. a button. */
  footer?: ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-lg md:grid-cols-12">
      <h2 id={id} className="font-label text-label-caps text-ink-muted uppercase md:col-span-5">
        {label}
      </h2>
      <div className="md:col-span-7">
        <ol className="flex flex-col">
          {items.map((item, i) => (
            <li
              key={item.title}
              className="grid grid-cols-[2.5rem_1fr] gap-x-md border-t border-hairline py-lg last:border-b sm:grid-cols-[3.5rem_1fr]"
            >
              <span aria-hidden="true" className="font-headline text-headline-md tabular-nums text-accent-ink">
                {pad2(i + 1)}
              </span>
              <div className="flex flex-col gap-xs">
                <h3 className="font-headline text-headline-md text-ink">{item.title}</h3>
                <div className="max-w-[40rem] font-body text-body-md text-pretty text-ink-muted">{item.body}</div>
              </div>
            </li>
          ))}
        </ol>
        {footer && <div className="pt-xl">{footer}</div>}
      </div>
    </div>
  );
}
