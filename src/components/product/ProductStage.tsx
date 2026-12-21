import Image from "next/image";
import { cx } from "@/components/ui/cx";
import type { Spec } from "@/lib/types";

export type ProductStageProps = {
  photo?: string | null;
  alt: string;
  /** Planned shot for the placeholder while there is no photo. */
  shot: string;
  /** Brand name, set on the placeholder while there is no photo. */
  label: string;
  /** Up to four of the product's own specs, already picked. Only real specs become callouts. */
  callouts: Spec[];
};

/**
 * Where each callout sits and where its leader line ends on the photo, in % of the stage
 * (owner's reference 2026-12-21): two on the left, two on the right, top then bottom.
 * The lines only point at the product; they do not claim to mark a particular part of it.
 */
const SLOTS = [
  { side: "left", row: "top", line: "31.5,16 37,16 43.5,36", dot: [43.5, 36] },
  { side: "right", row: "top", line: "68.5,16 63,16 55,44", dot: [55, 44] },
  { side: "left", row: "bottom", line: "31.5,84 37,84 42,66", dot: [42, 66] },
  { side: "right", row: "bottom", line: "68.5,84 63,84 58.5,66", dot: [58.5, 66] },
] as const;

/**
 * The hero: the product photo on a lit glass stage, with leader-line glass callouts for up to four of its
 * real specs around it (desktop and tablet). Phones show the photo alone: the full specs follow straight after.
 */
export function ProductStage({ photo, alt, shot, label, callouts }: ProductStageProps) {
  const chips = callouts.slice(0, 4).map((spec, i) => ({ spec, slot: SLOTS[i] }));
  const left = chips.filter((c) => c.slot.side === "left");
  const right = chips.filter((c) => c.slot.side === "right");
  const hasChips = chips.length > 0;

  return (
    <div className="pp-stage relative overflow-hidden p-md sm:p-lg md:p-xl">
      {hasChips && (
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-20 hidden h-full w-full md:block"
        >
          {chips.map(({ slot }) => (
            <polyline key={slot.line} points={slot.line} fill="none" className="pp-lead" strokeWidth="0.9" vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
      )}
      {hasChips &&
        chips.map(({ slot }) => (
          <span
            key={`dot-${slot.line}`}
            aria-hidden="true"
            className="pp-dot absolute z-20 hidden size-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full md:block"
            style={{ left: `${slot.dot[0]}%`, top: `${slot.dot[1]}%` }}
          />
        ))}

      <div className={cx("relative z-10 grid grid-cols-1 items-center gap-lg", hasChips && "md:h-[340px] md:grid-cols-[1fr_minmax(0,1.15fr)_1fr]")}>
        {hasChips && <Column chips={left.map((c) => c.spec)} rows={left.map((c) => c.slot.row)} />}

        <div className="flex items-center justify-center">
          <div className="pp-spot relative isolate aspect-square w-[78%] max-w-[340px] rounded-full md:w-full">
            {photo ? (
              <Image
                src={photo}
                alt={alt}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1024px) 340px, 78vw"
                className="rounded-full object-contain p-[17%] mix-blend-multiply"
              />
            ) : (
              // No photo yet: the maker's name on the spotlight, never a stock or AI image.
              <div role="img" aria-label={`Photo to come: ${shot}`} className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-center text-[#0c1e24]">
                <span aria-hidden="true" className="max-w-[70%] font-headline text-[28px] leading-none font-bold break-words uppercase opacity-80 sm:text-[34px]">
                  {label}
                </span>
                <span aria-hidden="true" className="font-label text-label-caps uppercase opacity-60">
                  Photo to come
                </span>
              </div>
            )}
          </div>
        </div>

        {hasChips && <Column chips={right.map((c) => c.spec)} rows={right.map((c) => c.slot.row)} />}
      </div>
    </div>
  );
}

function Column({ chips, rows }: { chips: Spec[]; rows: readonly ("top" | "bottom")[] }) {
  if (chips.length === 0) return <div className="hidden md:block" />;
  return (
    <div className="hidden h-full flex-col gap-xl py-1 md:flex">
      {chips.map((s, i) => (
        <div key={`${s.label}-${i}`} className={cx("pp-callout px-md py-sm", rows[i] === "bottom" && "mt-auto")}>
          <div className="pp-soft font-body text-[12px] leading-tight">{s.label}</div>
          <div className="mt-0.5 font-body text-[15px] leading-snug font-semibold break-words tabular-nums">{s.value}</div>
        </div>
      ))}
    </div>
  );
}
