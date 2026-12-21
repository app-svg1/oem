import type { ReactNode } from "react";

/**
 * The header row of a glass panel on the product page: the maker's heading mark (theme.design.rule),
 * the title, and an optional note or link on the right, over a hairline.
 */
export function PanelHead({ id, title, aside }: { id?: string; title: ReactNode; aside?: ReactNode }) {
  return (
    <div className="pp-hair flex flex-wrap items-end justify-between gap-x-md gap-y-1 border-b pb-md">
      <div>
        <span aria-hidden="true" className="pp-mark" />
        <h2 id={id} className="font-body text-[22px] leading-tight font-semibold tracking-[-0.015em]">
          {title}
        </h2>
      </div>
      {aside}
    </div>
  );
}
