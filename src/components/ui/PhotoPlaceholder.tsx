import { cx } from "./cx";
import { CameraIcon } from "./icons";

export type PhotoPlaceholderProps = {
  /** The planned shot, e.g. "Battery on the dock, side view". Shown under "Photo to come". */
  shot: string;
  /**
   * CSS aspect ratio, e.g. "4/3" (default), "1/1", "16/9".
   * Pass "none" to fill the parent instead (give the parent a size).
   */
  aspect?: string;
  /** Icon only, for small thumbnails (the shot stays in the accessible name). */
  compact?: boolean;
  /** Hide from screen readers, e.g. inside a link whose text already names the thing. */
  decorative?: boolean;
  className?: string;
};

const corner = "pointer-events-none absolute border-navy/25";

/**
 * Studio grey block with a camera icon, "Photo to come" and the planned shot.
 * Used everywhere a photo would go until the real photo exists. Never swap in stock or AI images.
 */
export function PhotoPlaceholder({ shot, aspect = "4/3", compact = false, decorative = false, className }: PhotoPlaceholderProps) {
  const ratio = aspect === "none" ? undefined : aspect.replace("/", " / ");
  const mark = compact ? "h-2 w-2" : "h-3 w-3";
  const inset = compact
    ? { tl: "left-1.5 top-1.5", tr: "right-1.5 top-1.5", bl: "bottom-1.5 left-1.5", br: "bottom-1.5 right-1.5" }
    : { tl: "left-3 top-3", tr: "right-3 top-3", bl: "bottom-3 left-3", br: "bottom-3 right-3" };
  return (
    <div
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : `Photo to come: ${shot}`}
      aria-hidden={decorative ? true : undefined}
      style={ratio ? { aspectRatio: ratio } : undefined}
      className={cx(
        "relative flex w-full items-center justify-center overflow-hidden bg-studio text-ink",
        aspect === "none" && "h-full",
        className,
      )}
    >
      {/* Crop marks */}
      <span aria-hidden="true" className={cx(corner, mark, inset.tl, "border-l border-t")} />
      <span aria-hidden="true" className={cx(corner, mark, inset.tr, "border-r border-t")} />
      <span aria-hidden="true" className={cx(corner, mark, inset.bl, "border-b border-l")} />
      <span aria-hidden="true" className={cx(corner, mark, inset.br, "border-b border-r")} />

      {compact ? (
        <CameraIcon size={22} className="text-ink/45" />
      ) : (
        <div aria-hidden="true" className="flex max-w-[85%] flex-col items-center gap-2 px-4 text-center">
          <CameraIcon size={26} className="text-ink/55" />
          <span className="label text-ink">Photo to come</span>
          <span className="line-clamp-3 text-[13px] leading-snug text-ink/75">{shot}</span>
        </div>
      )}
    </div>
  );
}
