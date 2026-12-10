"use client";

import { useState, type ReactNode } from "react";
import { Button, Chip, ChipGroup, EmptyState, PostCard } from "@/components/ui";
import type { FieldStudy } from "@/lib/types";

type Filter = "all" | "tested" | "tip" | `dept:${string}`;

export type FeedDepartment = { slug: string; name: string };

export type FieldStudiesFeedProps = {
  /** Posts newest first. Pass them without `body` (it isn't needed here). */
  posts: FieldStudy[];
  /** Departments that have at least one post, in department order. */
  departments: FeedDepartment[];
  /** Fills the empty half of a row that holds a single wide card. */
  filler?: ReactNode;
};

function matches(post: FieldStudy, filter: Filter): boolean {
  if (filter === "all") return true;
  if (filter === "tested" || filter === "tip") return post.type === filter;
  return post.department === filter.slice(5);
}

/** Splits the posts after the lead into rows of three, as in the export's uneven feed. */
function rows<T>(items: T[]): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += 3) out.push(items.slice(i, i + 3));
  return out;
}

/**
 * Filter chips and the uneven photo-first feed from the Field Studies export: a lead post,
 * then rows of one wide and two narrow cards that alternate sides. The server renders the
 * "All" view; the chips filter in place.
 */
export function FieldStudiesFeed({ posts, departments, filler }: FieldStudiesFeedProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = posts.filter((p) => matches(p, filter));
  const [lead, ...rest] = shown;
  const tipCount = posts.filter((p) => p.type === "tip").length;

  const chips: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "tested", label: "Tested" },
    { key: "tip", label: "Tips" },
    ...departments.map((d) => ({ key: `dept:${d.slug}` as Filter, label: d.name })),
  ];
  const activeLabel = chips.find((c) => c.key === filter)?.label ?? "All";

  return (
    <>
      <div className="border-b border-hairline bg-paper">
        <div className="page-container py-md">
          <ChipGroup label="Filter Field Studies" scroll>
            {chips.map((c) => (
              <Chip key={c.key} active={filter === c.key} onClick={() => setFilter(c.key)}>
                {c.label}
              </Chip>
            ))}
          </ChipGroup>
        </div>
      </div>

      <section aria-label="Field Studies" className="bg-paper py-xl sm:py-2xl">
        <p aria-live="polite" className="sr-only">
          {filter === "all" ? "" : `${activeLabel}: ${shown.length} ${shown.length === 1 ? "Field Study" : "Field Studies"}`}
        </p>
        <div className="page-container flex flex-col gap-xl sm:gap-2xl">
          {!lead ? (
            <EmptyState
              as="h2"
              eyebrow={activeLabel}
              title={filter === "tested" ? "No tested Field Studies yet" : filter === "tip" ? "No tips yet" : "Nothing here yet"}
              body={
                filter === "tested" ? (
                  <div className="flex flex-col items-start gap-lg">
                    <p>
                      A Tested post reports a test we ran ourselves. They appear here when a test is finished and written
                      up.
                    </p>
                    {tipCount > 0 && (
                      <Button variant="navy" onClick={() => setFilter("tip")}>
                        See the tips
                      </Button>
                    )}
                  </div>
                ) : (
                  "No Field Studies match this filter yet."
                )
              }
            />
          ) : (
            <>
              <PostCard post={lead} variant="lead" eager={filter === "all"} />
              {rows(rest).map((row, i) => {
                const last = i === Math.ceil(rest.length / 3) - 1;
                const flip = i % 2 === 1;
                return (
                  <div
                    key={row.map((p) => p.slug).join("|")}
                    className={`grid grid-cols-1 items-start gap-x-lg gap-y-xl md:grid-cols-12 ${last ? "" : "border-b border-hairline pb-xl sm:pb-2xl"}`}
                  >
                    {row.length === 3 ? (
                      row.map((post, j) => {
                        const wide = flip ? j === 2 : j === 0;
                        return (
                          <PostCard
                            key={post.slug}
                            post={post}
                            variant={wide ? "wide" : "narrow"}
                            className={wide ? "md:col-span-12 lg:col-span-6" : "md:col-span-6 lg:col-span-3"}
                          />
                        );
                      })
                    ) : row.length === 2 ? (
                      row.map((post) => <PostCard key={post.slug} post={post} variant="wide" className="md:col-span-6" />)
                    ) : (
                      <>
                        <PostCard post={row[0]} variant="wide" className="md:col-span-6" />
                        {filler && <div className="md:col-span-6">{filler}</div>}
                      </>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>
      </section>
    </>
  );
}
