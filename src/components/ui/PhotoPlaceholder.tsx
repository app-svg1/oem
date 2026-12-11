import { cx } from "./cx";
import { CameraIcon } from "./icons";

export type PhotoPlaceholderProps = {
  /** The planned shot, e.g. "Battery on the dock, side view". Shown under "Photo to come". */
  shot: string;
  /**
   * CSS aspect ratio, e.g. "4/3" (default), "16/10", "1/1".
   * Pass "none" to fill the parent (give the parent a size, e.g. a "h-[72px] w-24" wrapper).
   */
  aspect?: string;
  /** Camera icon only, for small thumbnails (the shot stays in the accessible name). */
  compact?: boolean;
  /** Hidden from screen readers, e.g. inside a link whose text already names the thing. */
  decorative?: boolean;
  /**
   * A name to set on the block in place of the camera, e.g. a product's brand. Scales with the block,
   * so the same tile works as a 64px thumbnail and as a product page hero.
   */
  label?: string;
  className?: string;
};

/**
 * Studio grey block (bg-studio, the colour the exports show while a photo loads) with a small
 * camera icon, "Photo to come" and the planned shot, or with a name (`label`, e.g. the brand) set
 * in the headline face. Stands in wherever a photo goes until the real one is in /public/photos.
 * Never swap in stock or AI images.
 */
export function PhotoPlaceholder({ shot, aspect = "4/3", compact = false, decorative = false, label, className }: PhotoPlaceholderProps) {
  const ratio = aspect === "none" ? undefined : aspect.replace("/", " / ");
  return (
    <div
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : `Photo to come: ${shot}`}
      aria-hidden={decorative ? true : undefined}
      style={ratio ? { aspectRatio: ratio } : undefined}
      className={cx(
        "relative flex w-full items-center justify-center overflow-hidden bg-studio text-ink-muted",
        aspect === "none" && "h-full",
        label && "@container",
        className,
      )}
    >
      {label ? (
        <span aria-hidden="true" className="flex max-w-[88%] flex-col items-center gap-[4cqw] text-center">
          <span className="line-clamp-3 font-headline text-[clamp(10px,13cqw,56px)] leading-[0.95] font-bold tracking-[0.01em] text-balance break-words uppercase opacity-80">
            {label}
          </span>
          {!compact && <span className="font-label text-label-caps uppercase">Photo to come</span>}
        </span>
      ) : compact ? (
        <CameraIcon size={20} className="opacity-70" />
      ) : (
        <span aria-hidden="true" className="flex max-w-[85%] flex-col items-center gap-xs px-md text-center">
          <CameraIcon size={22} />
          <span className="font-label text-label-caps uppercase">Photo to come</span>
          <span className="line-clamp-3 font-body text-[13px] leading-[18px]">{shot}</span>
        </span>
      )}
    </div>
  );
}
