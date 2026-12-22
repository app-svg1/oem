import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Arrow } from "@/components/ui";
import { cx } from "@/components/ui/cx";
import { formatDate, formatScore } from "@/lib/format";
import type { ProductView } from "../view";

/**
 * Container-free pieces for the product page prototypes (owner 2026-12-21: "shouldn't have all these separate
 * containers for the specs"). Everything sits on one surface and is divided by hairlines only, like Apple's
 * tech specs pages. Data is the live page's own (buildProductView); nothing here is invented.
 */

export function ProductHeader({ v, big = false }: { v: ProductView; big?: boolean }) {
  const { product, theme, pageBrand } = v;
  const brandType: CSSProperties | undefined = theme ? { fontFamily: "var(--brand-font)" } : undefined;
  const upper = theme?.case === "upper" ? "uppercase tracking-[0.01em]" : "";
  return (
    <div className="flex max-w-[680px] flex-col gap-sm">
      <Link
        href={v.catHref}
        className="pp-soft inline-flex min-h-11 w-fit items-center gap-xs font-label text-label-caps uppercase transition-colors hover:text-(--brand-ink)"
      >
        {v.category.name}
        <Arrow className="text-accent" />
      </Link>
      {pageBrand?.logo ? (
        <div
          className={cx(
            "pp-logo relative",
            v.logoPlate && "rounded-[10px] bg-white px-2.5 py-1.5",
            v.logoPlate
              ? v.compactLogo
                ? "h-16 w-24"
                : "h-11 w-44 lg:h-12 lg:w-48"
              : v.compactLogo
                ? "h-16 w-40 lg:h-20 lg:w-48"
                : "h-10 w-60 sm:h-12 sm:w-72 lg:h-14 lg:w-80",
          )}
        >
          <div className="relative h-full w-full">
            <Image src={pageBrand.logo} alt={`${product.brand} logo`} fill unoptimized sizes="320px" className="object-contain object-left" />
          </div>
        </div>
      ) : (
        <p className={cx("font-body text-[26px] leading-none font-bold tracking-tight lg:text-[32px]", upper)} style={brandType}>
          {product.brand}
        </p>
      )}
      <h1
        id="product-title"
        className={cx(
          "mt-xs font-body leading-[1.08] font-semibold tracking-[-0.03em] text-balance break-words hyphens-auto",
          theme?.type === "tech"
            ? "text-[24px] sm:text-[28px] lg:text-[34px]"
            : big
              ? "text-[32px] sm:text-[40px] lg:text-[52px]"
              : "text-[30px] sm:text-[36px] lg:text-[42px]",
          upper,
        )}
        style={brandType}
      >
        {product.name}
      </h1>
      {product.description && <p className="pp-soft font-body text-[16px] leading-relaxed text-pretty lg:text-[17px]">{product.description}</p>}
      {product.suitedTo && (
        <p className="font-body text-[15px] leading-relaxed text-pretty">
          <span className="pp-soft font-label text-label-caps uppercase">Made for </span>
          {product.suitedTo}
        </p>
      )}
      {v.tested && product.verdict && <p className="font-body text-[16px] leading-relaxed text-pretty">{product.verdict}</p>}
    </div>
  );
}

/** A section title: the maker's heading mark, an eyebrow-free title and an optional line under it. */
export function FlatTitle({ id, title, line, aside }: { id: string; title: string; line?: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span aria-hidden="true" className="pp-mark" />
      <div className="flex flex-wrap items-baseline justify-between gap-x-md gap-y-1">
        <h2 id={id} className="font-body text-[24px] leading-tight font-semibold tracking-[-0.02em] lg:text-[28px]">
          {title}
        </h2>
        {aside}
      </div>
      {line && <p className="pp-soft max-w-[48ch] font-body text-[14px] leading-relaxed text-pretty">{line}</p>}
    </div>
  );
}

/** Specs as Apple-style tech-spec rows: label and value on one line, hairlines between, no boxes. */
export function FlatSpecs({ v, columns = 1 }: { v: ProductView; columns?: 1 | 2 }) {
  const site = v.brandSite?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "");
  const rows: { label: string; value: ReactNode }[] = v.specs.map((s) => ({ label: s.label, value: s.value }));
  if (v.models.length > 0) rows.push({ label: "Models and part numbers", value: v.models.join(", ") });
  if (v.brandSite && site)
    rows.push({
      label: "Maker’s site",
      value: (
        <a href={v.brandSite} target="_blank" rel="noopener noreferrer" className="pp-accent hover:underline">
          {site} ↗<span className="sr-only"> (opens in a new tab)</span>
        </a>
      ),
    });
  return (
    <div>
      {v.specs.length === 0 && (
        <p className="pp-soft mb-md font-body text-[15px]">No specs listed yet. The maker&rsquo;s pages in the sources below describe the range.</p>
      )}
      <dl className={cx("grid grid-cols-1", columns === 2 && "md:grid-cols-2 md:gap-x-xl")}>
        {rows.map((r, i) => (
          <div
            key={`${r.label}-${i}`}
            className={cx(
              "pp-hair grid grid-cols-1 gap-1 border-t py-[14px] sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] sm:gap-md",
              columns === 2 && "md:grid-cols-1 md:gap-1",
            )}
          >
            <dt className="pp-soft font-body text-[14px] leading-snug">{r.label}</dt>
            <dd className="font-body text-[16px] leading-snug font-semibold text-pretty break-words tabular-nums">{r.value}</dd>
          </div>
        ))}
      </dl>
      {v.sources.length > 0 && (
        <details className="group pp-hair border-t">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between py-3 font-body text-[14px] font-semibold [&::-webkit-details-marker]:hidden">
            <span className="pp-accent tabular-nums">
              Sources ({v.sources.length}){v.product.specsCheckedOn && <span className="pp-soft font-normal"> · checked {formatDate(v.product.specsCheckedOn)}</span>}
            </span>
            <span aria-hidden="true" className="pp-accent text-[18px] leading-none">
              <span className="group-open:hidden">+</span>
              <span className="hidden group-open:inline">&minus;</span>
            </span>
          </summary>
          <ol className="pp-soft list-decimal pb-sm pl-5 font-body text-[13px]">
            {v.sources.map((src) => (
              <li key={src.url} className="break-words">
                <a href={src.url} target="_blank" rel="noopener noreferrer" className="pp-accent inline-block py-2 font-semibold underline underline-offset-[3px]">
                  {src.title}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}

/** The score breakdown as hairline rows with precision bars, folded behind "Show all N criteria" (owner 2026-12-18). */
export function FlatScore({ v }: { v: ProductView }) {
  const rows = v.breakdownRows;
  if (!rows || v.score === null) return null;
  const totalWeight = rows.reduce((s, r) => s + r.weight, 0);
  const weighted = rows.reduce((s, r) => s + r.points * r.weight, 0) / totalWeight;
  return (
    <div>
      <p className="flex items-baseline gap-sm font-body tabular-nums">
        <strong className={cx("text-[44px] leading-none font-semibold tracking-[-0.03em]", v.best && "text-accent")}>{formatScore(v.score)}</strong>
        <span className="pp-soft text-[15px]">/ 10</span>
        <span className="pp-soft ml-auto text-right text-[13px]">
          {weighted.toFixed(2)} weighted
          {v.product.scoreBasis === "specs" ? ", from maker specs" : v.product.scoreBasis === "tests" ? ", from our tests" : ""}
        </span>
      </p>
      <details className="group/all mt-md">
        <summary className="pp-hair flex min-h-11 cursor-pointer list-none items-center justify-between border-t py-3 font-body text-[15px] font-semibold [&::-webkit-details-marker]:hidden">
          <span className="pp-accent tabular-nums">
            <span className="group-open/all:hidden">Show</span>
            <span className="hidden group-open/all:inline">Hide</span> all {rows.length} criteria
          </span>
          <span aria-hidden="true" className="pp-accent text-[18px] leading-none">
            <span className="group-open/all:hidden">+</span>
            <span className="hidden group-open/all:inline">&minus;</span>
          </span>
        </summary>
        <ol>
          {rows.map((r) => (
            <li key={r.criterion} className="pp-hair border-t">
              <details className="group/row">
                <summary className="grid min-h-11 cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto_40px] items-center gap-x-md gap-y-2 py-3.5 sm:grid-cols-[minmax(0,1.3fr)_auto_minmax(0,1fr)_40px] [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 font-body text-[15px] leading-snug">{r.criterion}</span>
                  <span className="flex items-center gap-sm">
                    <span className="pp-soft font-body text-[12px] tabular-nums">
                      {r.weight}%<span className="sr-only"> of the score</span>
                    </span>
                    <span className="pp-chip font-body text-[12px]">
                      <span className="group-open/row:hidden">Rule</span>
                      <span className="hidden group-open/row:inline">Hide</span>
                    </span>
                  </span>
                  <span aria-hidden="true" className="pp-track col-span-full row-start-2 sm:col-span-1 sm:col-start-3 sm:row-start-1">
                    <span className={cx("block", r.best ? "pp-fill-best" : "pp-fill")} style={{ width: `${r.points * 10}%` }} />
                  </span>
                  <span className={cx("col-start-3 row-start-1 text-right font-body text-[16px] font-semibold tabular-nums sm:col-start-4", r.best && "text-accent")}>
                    {r.points}
                    <span className="sr-only"> out of 10</span>
                  </span>
                </summary>
                <div className="pp-soft flex flex-col gap-1.5 pb-md font-body text-[13px] leading-relaxed text-pretty">
                  <p>
                    {r.best && (
                      <b className="mr-1.5 font-semibold text-accent">
                        {r.bestTiedWith > 0 ? `Best in category, tied with ${r.bestTiedWith}.` : "Best in category."}
                      </b>
                    )}
                    {r.fact}
                    {r.source && (
                      <>
                        {" "}
                        <a href={r.source} target="_blank" rel="noopener noreferrer" className="pp-accent font-semibold underline underline-offset-[3px]">
                          Source<span className="sr-only"> for {r.criterion} (opens in a new tab)</span>
                        </a>
                      </>
                    )}
                  </p>
                  {r.rule && (
                    <p>
                      <span className="font-semibold">Rule: </span>
                      {r.rule}
                    </p>
                  )}
                </div>
              </details>
            </li>
          ))}
        </ol>
      </details>
      <p className="pp-soft pp-hair border-t pt-3 font-body text-[13px]">
        Scored out of 10 per criterion by{" "}
        <a href={`${v.catHref}#how-we-rank`} className="pp-accent font-semibold underline underline-offset-[3px]">
          the published rules
        </a>
        .{rows.some((r) => r.best) && " Orange marks best in category."}
      </p>
    </div>
  );
}

/** This product and its neighbours in the ranking, as hairline rows; its own row is marked with an accent bar, not a box. */
export function FlatRanks({ v }: { v: ProductView }) {
  return (
    <div>
      {v.rank === null && (
        <p className="pp-soft mb-sm font-body text-[14px]">
          {v.rankedCount > 0 ? `Not ranked yet. The top of the ${v.name} ranking so far:` : `Not ranked yet. Nothing in ${v.name} has a score so far.`}
        </p>
      )}
      <ol>
        {v.neighbours.map((p) => (
          <li key={p.slug} className="pp-hair border-t first:border-t-0">
            <Link
              href={`/products/${p.slug}`}
              aria-current={p.mine ? "page" : undefined}
              className="group relative grid min-h-11 grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-md py-3.5"
            >
              {p.mine && <span aria-hidden="true" className="absolute inset-y-3 -left-3 w-[3px] rounded-full bg-(--brand-accent) shadow-[0_0_12px_var(--brand-glow)]" />}
              <span className={cx("font-body text-[14px] font-semibold tabular-nums", p.mine ? "pp-accent" : "pp-soft")}>
                #{p.rank}
                {p.tied && <small className="block text-[11px] leading-tight font-medium">Tied</small>}
              </span>
              <span className="min-w-0">
                <span className={cx("block font-body text-[12px]", p.mine ? "pp-accent font-semibold" : "pp-soft")}>
                  {p.brand}
                  {p.mine && " · This product"}
                </span>
                <span className="block font-body text-[16px] leading-snug font-semibold break-words group-hover:underline">{p.name}</span>
              </span>
              <span className={cx("font-body text-[24px] leading-none font-semibold tracking-tight tabular-nums", p.rank === 1 ? "text-accent" : p.mine && "pp-accent")}>
                {formatScore(p.score)}
              </span>
            </Link>
          </li>
        ))}
      </ol>
      {v.rankedCount > 0 && (
        <Link href={v.catHref} className="pp-accent pp-hair inline-flex min-h-11 w-full items-center border-t font-body text-[14px] font-semibold tabular-nums hover:underline">
          See all {v.rankedCount} in the ranking →
        </Link>
      )}
    </div>
  );
}

/** About the maker as text and one line of facts, no card. */
export function FlatAbout({ v }: { v: ProductView }) {
  const b = v.pageBrand;
  const facts: { label: string; value: ReactNode }[] = [];
  if (b?.headquarters) facts.push({ label: "Headquarters", value: b.headquarters });
  if (b?.founded) facts.push({ label: "Founded", value: b.founded });
  if (b?.parent) facts.push({ label: "Part of", value: b.parent });
  if (b?.checkedOn) facts.push({ label: "Checked", value: formatDate(b.checkedOn) });
  return (
    <div className="flex flex-col gap-md">
      <p className="max-w-[62ch] font-body text-[16px] leading-relaxed text-pretty">
        {b?.about ?? `We’re still writing up ${v.product.brand}. Until then, the maker’s own site is the best place to read about them.`}
      </p>
      {facts.length > 0 && (
        <dl className="pp-hair grid grid-cols-2 gap-y-md border-t pt-md sm:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="min-w-0">
              <dt className="pp-soft font-body text-[12px]">{f.label}</dt>
              <dd className="font-body text-[14px] font-semibold break-words tabular-nums">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {(b?.sources?.length ?? 0) > 0 && (
        <p className="pp-soft flex flex-wrap items-center gap-x-md font-body text-[12px]">
          <span>From:</span>
          {b!.sources!.map((src) => (
            <a key={src.url} href={src.url} target="_blank" rel="noopener noreferrer" className="pp-accent inline-flex min-h-11 items-center font-semibold hover:underline">
              {src.title}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
        </p>
      )}
    </div>
  );
}
