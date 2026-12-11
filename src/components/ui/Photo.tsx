import Image from "next/image";
import { cx } from "./cx";
import { PhotoPlaceholder } from "./PhotoPlaceholder";

export type PhotoProps = {
  /** Path under /public (e.g. "/photos/products/x.jpg"), or null/undefined until photographed. */
  src?: string | null;
  alt: string;
  /** Planned shot, shown on the placeholder while there is no photo. */
  shot: string;
  /** Name set on the placeholder instead of the camera while there is no photo, e.g. the product's brand. */
  label?: string;
  /** CSS aspect ratio, e.g. "4/3" (default) or "16/10". "none" fills the parent (give the parent a size). */
  aspect?: string;
  /** next/image sizes hint, e.g. "(min-width: 1024px) 25vw, 50vw". */
  sizes?: string;
  /** "cover" crops to fill (default); "contain" fits a product on the studio backdrop, multiplying a white background into the backdrop grey. */
  fit?: "cover" | "contain";
  /** Placeholder shows the camera icon only (small thumbnails). */
  compact?: boolean;
  /** Load immediately, at high priority (the above-the-fold image, e.g. a lead card or hero). */
  eager?: boolean;
  /** Empty alt and a hidden placeholder, e.g. inside a link whose text already names the thing. */
  decorative?: boolean;
  /** Scale 2% when the surrounding `group` is hovered, as the export cards do. */
  zoomOnHover?: boolean;
  className?: string;
};

/** A real photo through next/image when one exists, otherwise the PhotoPlaceholder. */
export function Photo({
  src,
  alt,
  shot,
  label,
  aspect = "4/3",
  sizes = "100vw",
  fit = "cover",
  compact = false,
  eager = false,
  decorative = false,
  zoomOnHover = false,
  className,
}: PhotoProps) {
  if (!src)
    return <PhotoPlaceholder shot={shot} label={label} aspect={aspect} compact={compact} decorative={decorative} className={className} />;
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
        fetchPriority={eager ? "high" : undefined}
        className={cx(
          // Multiply turns a maker photo's white background into the studio grey, so the product sits on the backdrop.
          fit === "contain" ? "object-contain p-[8%] mix-blend-multiply" : "object-cover",
          zoomOnHover && "transition-transform duration-150 ease-out group-hover:scale-[1.02]",
        )}
      />
    </div>
  );
}
