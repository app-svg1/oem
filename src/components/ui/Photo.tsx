import Image from "next/image";
import { cx } from "./cx";
import { PhotoPlaceholder } from "./PhotoPlaceholder";

export type PhotoProps = {
  /** Path under /public (e.g. "/photos/products/x.jpg"), or null/undefined until photographed. */
  src?: string | null;
  alt: string;
  /** Planned shot, shown on the placeholder while there is no photo. */
  shot: string;
  /** CSS aspect ratio, e.g. "4/3" (default) or "1/1". "none" fills the parent. */
  aspect?: string;
  /** next/image sizes hint, e.g. "(min-width: 768px) 33vw, 100vw". */
  sizes?: string;
  /** "cover" crops to fill (default); "contain" fits a product on the studio backdrop. */
  fit?: "cover" | "contain";
  /** Placeholder shows the icon only (small thumbnails). */
  compact?: boolean;
  /** Load immediately (above-the-fold images). */
  eager?: boolean;
  /** Empty alt and a hidden placeholder, e.g. inside a link whose text already names the thing. */
  decorative?: boolean;
  className?: string;
};

/** A real photo through next/image when one exists, otherwise the PhotoPlaceholder. */
export function Photo({
  src,
  alt,
  shot,
  aspect = "4/3",
  sizes = "100vw",
  fit = "cover",
  compact = false,
  eager = false,
  decorative = false,
  className,
}: PhotoProps) {
  if (!src)
    return <PhotoPlaceholder shot={shot} aspect={aspect} compact={compact} decorative={decorative} className={className} />;
  const ratio = aspect === "none" ? undefined : aspect.replace("/", " / ");
  return (
    <div
      style={ratio ? { aspectRatio: ratio } : undefined}
      className={cx("relative w-full overflow-hidden bg-studio", aspect === "none" && "h-full", className)}
    >
      <Image
        src={src}
        alt={decorative ? "" : alt}
        fill
        sizes={sizes}
        loading={eager ? "eager" : undefined}
        className={fit === "contain" ? "object-contain p-[8%]" : "object-cover"}
      />
    </div>
  );
}
