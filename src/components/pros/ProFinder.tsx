"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { EmptyState, ProCard, ProGrid, buttonClasses } from "@/components/ui";
import { plural } from "@/lib/format";
import type { Pro } from "@/lib/types";

export type FinderDepartment = {
  slug: string;
  name: string;
  number: number;
  categories: { slug: string; name: string }[];
};

export type ProFinderProps = {
  /** Every listed pro (already sorted by business name). */
  pros: Pro[];
  /** All departments with their categories, in display order. */
  departments: FinderDepartment[];
  /** Cities and service areas taken from the listings, sorted. */
  places: string[];
};

type Filters = { department: string; category: string; city: string; zip: string };

const EMPTY: Filters = { department: "", category: "", city: "", zip: "" };

const fieldClasses =
  "h-12 w-full min-w-0 rounded-sm border border-hairline bg-paper px-md font-body text-body-md text-ink placeholder:text-ink-muted";
const selectClasses = `${fieldClasses} appearance-none bg-[length:12px] bg-[right_16px_center] bg-no-repeat pr-xl`;
/* Chevron for the native selects (ink-muted). */
const chevron =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%234a5a60' stroke-width='1.6'/%3E%3C/svg%3E\")";

function same(a: string, b: string) {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

/** Keeps only values that exist, so a stale or mistyped link never filters on nonsense. */
function cleanFilters(raw: Filters, departments: FinderDepartment[], places: string[]): Filters {
  const category = departments.flatMap((d) => d.categories).some((c) => c.slug === raw.category) ? raw.category : "";
  let department = departments.some((d) => d.slug === raw.department) ? raw.department : "";
  // A category always belongs to one department: show that department as selected.
  if (category) department = departments.find((d) => d.categories.some((c) => c.slug === category))?.slug ?? department;
  const city = places.find((p) => same(p, raw.city)) ?? "";
  const zip = /^\d{5}$/.test(raw.zip.trim()) ? raw.zip.trim() : "";
  return { department, category, city, zip };
}

/** "Ceramic coatings" → "ceramic coatings", but "VHF radios" stays as it is. */
function midSentence(name: string) {
  return /^[A-Z][a-z]/.test(name) ? name[0].toLowerCase() + name.slice(1) : name;
}

function servesPlace(pro: Pro, place: string) {
  return same(pro.city, place) || (pro.serviceArea ?? []).some((a) => same(a, place));
}

/** Reads ?department=, ?category=, ?city= and ?zip= and renders the filtered directory. Wrap in <Suspense>. */
export function ProFinder(props: ProFinderProps) {
  const params = useSearchParams();
  const raw: Filters = {
    department: params.get("department") ?? "",
    category: params.get("category") ?? "",
    city: params.get("city") ?? "",
    zip: params.get("zip") ?? "",
  };
  return <ProFinderView {...props} filters={cleanFilters(raw, props.departments, props.places)} />;
}

/**
 * The directory itself. Also the Suspense fallback (no filters), so the full list is in the
 * static HTML and works before JavaScript loads.
 */
export function ProFinderView({ pros, departments, places, filters = EMPTY }: ProFinderProps & { filters?: Filters }) {
  const router = useRouter();
  const pathname = usePathname();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  // The ZIP box is typed into, so it keeps its own state until submitted.
  const [zipDraft, setZipDraft] = useState(filters.zip);
  const [zipSeen, setZipSeen] = useState(filters.zip);
  if (zipSeen !== filters.zip) {
    setZipSeen(filters.zip);
    setZipDraft(filters.zip);
  }

  const dept = departments.find((d) => d.slug === filters.department);
  const category = departments.flatMap((d) => d.categories).find((c) => c.slug === filters.category);

  function go(next: Filters) {
    const qs = new URLSearchParams();
    if (next.department) qs.set("department", next.department);
    if (next.category) qs.set("category", next.category);
    if (next.city) qs.set("city", next.city);
    if (next.zip) qs.set("zip", next.zip);
    const query = qs.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function onZipSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const zip = zipDraft.trim();
    go({ ...filters, zip: /^\d{5}$/.test(zip) ? zip : "" });
  }

  /* --- No listings at all (launch) --- */
  if (pros.length === 0) {
    return (
      <section aria-labelledby={`${uid}-empty`} className="page-container py-2xl md:py-3xl">
        <EmptyState
          as="h2"
          eyebrow={
            category || dept ? `No pros listed for ${midSentence((category ?? dept)!.name)} yet` : "No listings yet"
          }
          title={<span id={`${uid}-empty`}>We&rsquo;re signing up South Florida detailers and installers now.</span>}
          body={
            <p>
              Listings are free and checked by hand. Run a shop?{" "}
              <Link href="/list-your-shop" className="font-semibold text-accent-ink underline-offset-2 hover:underline">
                List it
              </Link>
              .
            </p>
          }
          action={{ label: "List your shop", href: "/list-your-shop" }}
        />
      </section>
    );
  }

  /* --- Filtering --- */
  let shown = pros;
  if (category) shown = shown.filter((p) => p.categories.includes(category.slug));
  else if (dept) shown = shown.filter((p) => p.categories.some((c) => dept.categories.some((dc) => dc.slug === c)));
  if (filters.city) shown = shown.filter((p) => servesPlace(p, filters.city));
  // Listings don't carry ZIP codes unless a pro lists one in their service area.
  const zipMatches = filters.zip ? shown.filter((p) => servesPlace(p, filters.zip)) : [];
  const zipUnmatched = Boolean(filters.zip) && zipMatches.length === 0;
  if (filters.zip && !zipUnmatched) shown = zipMatches;

  const active = Boolean(filters.department || filters.category || filters.city || (filters.zip && !zipUnmatched));
  // An unmatched ZIP filters nothing, but it still sits in the URL and the box: offer to clear it.
  const clearable = active || Boolean(filters.zip);
  const what = category?.name ?? dept?.name;

  return (
    <>
      {/* Filter bar: white band under the header, as the Field Studies chip row. */}
      <section aria-label="Filter pros" className="border-b border-hairline bg-paper">
        <div className="page-container grid grid-cols-1 gap-md py-lg sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_minmax(0,0.9fr)] lg:items-end">
          <div className="flex flex-col gap-xs">
            <label htmlFor={`${uid}-dept`} className="font-label text-label-caps text-ink-muted uppercase">
              Department
            </label>
            <select
              id={`${uid}-dept`}
              value={filters.department}
              onChange={(e) => {
                const d = departments.find((x) => x.slug === e.target.value);
                const keep = d && d.categories.some((c) => c.slug === filters.category) ? filters.category : "";
                go({ ...filters, department: e.target.value, category: keep });
              }}
              className={selectClasses}
              style={{ backgroundImage: chevron }}
            >
              <option value="">All departments</option>
              {departments.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {String(d.number).padStart(2, "0")} {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-xs">
            <label htmlFor={`${uid}-cat`} className="font-label text-label-caps text-ink-muted uppercase">
              Product
            </label>
            <select
              id={`${uid}-cat`}
              value={filters.category}
              onChange={(e) => go({ ...filters, category: e.target.value })}
              className={selectClasses}
              style={{ backgroundImage: chevron }}
            >
              <option value="">{dept ? `All of ${midSentence(dept.name)}` : "All products"}</option>
              {dept
                ? dept.categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))
                : departments.map((d) => (
                    <optgroup key={d.slug} label={d.name}>
                      {d.categories.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
            </select>
          </div>

          <div className="flex flex-col gap-xs">
            <label htmlFor={`${uid}-city`} className="font-label text-label-caps text-ink-muted uppercase">
              City or area
            </label>
            <select
              id={`${uid}-city`}
              value={filters.city}
              onChange={(e) => go({ ...filters, city: e.target.value })}
              className={selectClasses}
              style={{ backgroundImage: chevron }}
            >
              <option value="">All of South Florida</option>
              {places.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={onZipSubmit} className="flex flex-col gap-xs" role="search" aria-label="Pros by ZIP code">
            <label htmlFor={`${uid}-zip`} className="font-label text-label-caps text-ink-muted uppercase">
              ZIP code
            </label>
            <div className="flex gap-sm">
              <input
                id={`${uid}-zip`}
                name="zip"
                value={zipDraft}
                onChange={(e) => setZipDraft(e.target.value.replace(/[^\d]/g, "").slice(0, 5))}
                inputMode="numeric"
                autoComplete="postal-code"
                pattern="\d{5}"
                maxLength={5}
                className={fieldClasses}
              />
              <button type="submit" className={buttonClasses("navy", "md")}>
                Go
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Results */}
      <section aria-labelledby={`${uid}-results`} className="page-container py-2xl">
        <div className="mb-xl flex flex-wrap items-baseline justify-between gap-x-lg gap-y-sm">
          <div className="flex min-w-0 flex-col gap-xs">
            <h2 id={`${uid}-results`} className="font-headline text-headline-lg text-balance text-ink max-sm:text-[36px]">
              {what ? `Pros for ${midSentence(what)}` : "Detailers and installers"}
              {filters.city && <span className="text-ink-muted"> in {filters.city}</span>}
            </h2>
            <p aria-live="polite" className="font-label text-label-caps text-ink-muted uppercase tabular-nums">
              {active ? `${shown.length} of ${plural(pros.length, "listing")}` : plural(pros.length, "listing")}
              {clearable && (
                <>
                  <span aria-hidden="true"> · </span>
                  {/* The pseudo-element pads the tap target to 44px without moving the line. */}
                  <Link
                    href={pathname}
                    scroll={false}
                    className="relative text-accent-ink after:absolute after:-inset-x-sm after:-inset-y-md after:content-[''] hover:underline"
                  >
                    Clear filters
                  </Link>
                </>
              )}
            </p>
          </div>
          <p className="font-body text-body-md text-ink-muted">Listed by hand, sorted by name. No one pays for placement.</p>
        </div>

        {zipUnmatched && (
          <p role="status" className="mb-lg rounded-md border border-hairline bg-fog px-lg py-md font-body text-body-md text-ink-muted">
            We can&rsquo;t match listings to ZIP codes yet. Pick the city or area nearest{" "}
            <span className="font-semibold text-ink tabular-nums">{filters.zip}</span> above.
          </p>
        )}

        {shown.length > 0 ? (
          <ProGrid>
            {shown.map((pro) => (
              <ProCard key={pro.slug} pro={pro} />
            ))}
          </ProGrid>
        ) : (
          <EmptyState
            eyebrow="No matches"
            title={what ? `No one listed for ${midSentence(what)}${filters.city ? ` in ${filters.city}` : ""} yet` : `No listings in ${filters.city} yet`}
            body={
              <p>
                We&rsquo;re adding South Florida detailers and installers as we check them. Try another area, or{" "}
                <Link href="/list-your-shop" className="font-semibold text-accent-ink underline-offset-2 hover:underline">
                  list your shop
                </Link>{" "}
                if you do this work.
              </p>
            }
            action={{ label: "Clear filters", href: pathname }}
          />
        )}
      </section>
    </>
  );
}
