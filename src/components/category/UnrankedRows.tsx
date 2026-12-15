import Link from "next/link";
import { Photo } from "@/components/ui";
import type { Product } from "@/lib/types";

/**
 * Products listed in a category without a score breakdown, in the ranking rows' layout but with no
 * rank number, bar or score: just "Not yet ranked" (site convention). Server-rendered.
 */
export function UnrankedRows({ products, label }: { products: Product[]; label: string }) {
  return (
    <ol aria-label={label} className="divide-y divide-hairline border-y border-hairline">
      {products.map((p) => (
        <li key={p.slug}>
          <Link
            href={`/products/${p.slug}`}
            className="group grid grid-cols-[34px_72px_minmax(0,1fr)] items-center gap-x-md gap-y-2.5 py-md lg:grid-cols-[64px_112px_minmax(0,1fr)_auto] lg:gap-lg"
          >
            <span aria-hidden="true" className="block h-0.5 w-6 bg-hairline" />
            <Photo
              decorative
              src={p.photo}
              alt={p.photoAlt ?? p.name}
              shot={`${p.name}, studio shot`}
              label={p.brand}
              aspect="4/3"
              fit="contain"
              compact
              sizes="(min-width: 1024px) 112px, 72px"
            />
            <div className="grid min-w-0 gap-[3px]">
              <span className="font-body text-[13px] leading-tight font-semibold text-ink-muted">{p.brand}</span>
              <span className="font-display text-[19px] leading-[1.08] font-bold text-ink group-hover:underline group-hover:underline-offset-[3px] lg:text-[22px]">
                {p.name}
              </span>
              <span className="font-label text-label-caps uppercase text-ink-muted lg:hidden">Not yet ranked</span>
            </div>
            <span className="font-label text-label-caps uppercase text-ink-muted max-lg:hidden">Not yet ranked</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
