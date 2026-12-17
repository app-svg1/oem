import Image from "next/image";
import { cx } from "@/components/ui/cx";
import type { Brand } from "@/lib/types";

/**
 * The maker's own logo on a tile: white for dark logos, navy when `logoOn` is "dark".
 * "sm" sits next to the brand name in the product card; "md" tops the product page's score card;
 * "lg" heads About the company.
 */
export function BrandLogo({ brand, size }: { brand: Brand; size: "sm" | "md" | "lg" }) {
  if (!brand.logo) return null;
  const dark = brand.logoOn === "dark";
  return (
    <div
      className={cx(
        // The logo tile keeps our white or navy on maker-themed product pages (globals.css).
        "bfb-brand-keep bfb-logo-tile relative shrink-0 overflow-hidden",
        dark ? "bg-navy" : "bg-paper",
        size === "sm"
          ? "h-10 w-32 rounded-sm"
          : size === "md"
            ? "h-12 w-40 rounded-sm"
            : "h-24 w-full max-w-[18rem] rounded-md border border-hairline",
      )}
    >
      <Image
        src={brand.logo}
        alt={size === "sm" ? "" : `${brand.name} logo`}
        fill
        unoptimized
        sizes={size === "sm" ? "128px" : size === "md" ? "160px" : "288px"}
        className={cx(
          "object-contain",
          size === "lg" ? "p-md" : size === "md" ? (dark ? "p-1.5" : "object-left py-1") : "p-1",
        )}
      />
    </div>
  );
}
