import Image from "next/image";
import { cx } from "@/components/ui/cx";
import type { Brand } from "@/lib/types";

/**
 * The maker's own logo on a tile: white for dark logos, navy when `logoOn` is "dark".
 * "sm" sits next to the brand name in the product card; "lg" heads About the company.
 */
export function BrandLogo({ brand, size }: { brand: Brand; size: "sm" | "lg" }) {
  if (!brand.logo) return null;
  const dark = brand.logoOn === "dark";
  return (
    <div
      className={cx(
        "relative shrink-0 overflow-hidden",
        dark ? "bg-navy" : "bg-paper",
        size === "sm" ? "h-10 w-32 rounded-sm" : "h-24 w-full max-w-[18rem] rounded-md border border-hairline",
      )}
    >
      <Image
        src={brand.logo}
        alt={size === "lg" ? `${brand.name} logo` : ""}
        fill
        unoptimized
        sizes={size === "sm" ? "128px" : "288px"}
        className={cx("object-contain", size === "sm" ? "p-1" : "p-md")}
      />
    </div>
  );
}
