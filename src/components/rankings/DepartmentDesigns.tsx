import Image from "next/image";
import Link from "next/link";
import { DesignSwitch, ShelfArrows } from "./DesignSwitch";
import s from "./DepartmentDesigns.module.css";

/** One #1 pick photo shown for a department: a cut-out (white background removed) when there is one. */
export type DeptPick = { src: string; cut: boolean };

export type DeptDesignItem = {
  slug: string;
  name: string;
  description: string;
  href: string;
  /** Photos of the #1 picks of the department's categories, cut-outs first. Up to 4. */
  picks: DeptPick[];
};

/**
 * The Rankings hub's departments, three prototype designs (owner's ask 2026-12-19: match the home page,
 * no list numbers, no counts lines). All three are rendered; `DesignSwitch` shows one at a time and a
 * floating glass switch (or #tide, #harbor, #shelf in the address) picks between them.
 *
 * - Tide: one deep-water band, each department a full-width row with its #1 picks floating on a glow.
 * - Harbor: liquid-glass tiles of different sizes over a dark teal sea, the lead #1 pick large in each.
 * - Shelf: a light band with a sideways shelf of tall deep-water cards, swiped on phones.
 */
export function DepartmentDesigns({ items }: { items: DeptDesignItem[] }) {
  return (
    <DesignSwitch>
      <div data-variant="tide">
        <Tide items={items} />
      </div>
      <div data-variant="harbor">
        <Harbor items={items} />
      </div>
      <div data-variant="shelf">
        <Shelf items={items} />
      </div>
    </DesignSwitch>
  );
}

function PickImage({ pick, sizes, className }: { pick: DeptPick; sizes: string; className?: string }) {
  return (
    <span className={`${pick.cut ? s.cut : s.pool} ${className ?? ""}`}>
      <Image src={pick.src} alt="" fill sizes={sizes} className={pick.cut ? "object-contain" : "object-contain p-[14%]"} />
    </span>
  );
}

function Heading({ id, dark, children }: { id: string; dark: boolean; children: string }) {
  return (
    <h2
      id={id}
      className={`font-body text-[34px] leading-[1.06] font-medium tracking-[-0.03em] text-balance sm:text-[48px] ${dark ? "text-paper" : "text-ink"}`}
    >
      {children}
    </h2>
  );
}

/* ---------------- Tide ---------------- */

function Tide({ items }: { items: DeptDesignItem[] }) {
  return (
    <section aria-labelledby="dept-tide" className={`${s.tide} relative overflow-hidden text-paper`}>
      <div aria-hidden="true" className={`${s.waves} pointer-events-none absolute inset-0`} />
      <div className="page-container relative pt-xl pb-2xl lg:pt-2xl lg:pb-3xl">
        <div className="mb-lg max-w-[720px] lg:mb-xl">
          <Heading id="dept-tide" dark>
            Browse by department
          </Heading>
        </div>
        <ul>
          {items.map((d) => (
            <li key={d.slug} className={s.tideRow}>
              <Link
                href={d.href}
                className="group relative grid items-center gap-md py-lg sm:py-xl lg:grid-cols-12 lg:gap-xl"
              >
                <div className="grid gap-2 lg:col-span-7">
                  <h3 className="font-body text-[30px] leading-[1.05] font-medium tracking-[-0.025em] text-balance sm:text-[44px] lg:text-[52px]">
                    <span className={s.underline}>{d.name}</span>
                  </h3>
                  <p className="max-w-[48ch] font-body text-[16px] leading-normal text-pretty text-paper/65 sm:text-body-lg">
                    {d.description}
                  </p>
                </div>
                <div className={`${s.cluster} h-[120px] lg:col-span-5 lg:h-[170px]`} aria-hidden="true">
                  {d.picks.slice(0, 3).map((p, i) => (
                    <PickImage
                      key={p.src}
                      pick={p}
                      sizes="(min-width: 1024px) 170px, 120px"
                      className={`${s.clusterItem} ${s[`c${i}`]}`}
                    />
                  ))}
                </div>
                <span
                  aria-hidden="true"
                  className={`${s.go} absolute top-1/2 right-0 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full text-[18px] lg:flex`}
                >
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Harbor ---------------- */

function Harbor({ items }: { items: DeptDesignItem[] }) {
  const wide = (i: number) => i < 2 || i >= items.length - 2;
  return (
    <section aria-labelledby="dept-harbor" className={`${s.harbor} relative overflow-hidden text-paper`}>
      <div aria-hidden="true" className={`${s.waves} pointer-events-none absolute inset-0 opacity-70`} />
      <div className="page-container relative pt-xl pb-2xl lg:pt-2xl lg:pb-3xl">
        <div className="mb-lg lg:mb-xl">
          <Heading id="dept-harbor" dark>
            Browse by department
          </Heading>
        </div>
        <ul className="grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-6 lg:gap-lg">
          {items.map((d, i) => {
            const [lead, ...rest] = d.picks;
            return (
              <li key={d.slug} className={wide(i) ? "lg:col-span-3" : "lg:col-span-2"}>
                <Link
                  href={d.href}
                  className={`${s.glassTile} group relative flex h-full min-h-[300px] flex-col overflow-hidden p-lg sm:min-h-[340px] ${wide(i) ? "lg:min-h-[380px]" : ""}`}
                >
                  <div className="relative z-10 grid max-w-[78%] gap-2">
                    <h3 className="font-body text-[28px] leading-[1.06] font-medium tracking-[-0.025em] text-balance sm:text-[32px]">
                      {d.name}
                    </h3>
                    <p className="font-body text-[15px] leading-normal text-pretty text-paper/65">{d.description}</p>
                  </div>
                  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%]">
                    {lead && (
                      <PickImage
                        pick={lead}
                        sizes="(min-width: 1024px) 260px, 200px"
                        className={`${s.harborLead} ${wide(i) ? s.harborLeadWide : ""}`}
                      />
                    )}
                    {rest.slice(0, 2).map((p, j) => (
                      <PickImage key={p.src} pick={p} sizes="120px" className={`${s.harborSmall} ${s[`h${j}`]}`} />
                    ))}
                  </div>
                  <span
                    aria-hidden="true"
                    className={`${s.go} relative z-10 mt-auto flex size-11 items-center justify-center self-start rounded-full text-[18px]`}
                  >
                    →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Shelf ---------------- */

function Shelf({ items }: { items: DeptDesignItem[] }) {
  return (
    <section aria-labelledby="dept-shelf" className={`${s.shelfBand} relative overflow-hidden`}>
      <div aria-hidden="true" className={`${s.wavesInk} pointer-events-none absolute inset-0`} />
      <div className="page-container relative flex items-end justify-between gap-lg pt-xl lg:pt-2xl">
        <Heading id="dept-shelf" dark={false}>
          Browse by department
        </Heading>
        <ShelfArrows target="dept-shelf-track" />
      </div>
      <ul id="dept-shelf-track" className={`${s.track} relative pt-lg pb-2xl lg:pb-3xl`}>
        {items.map((d) => (
          <li key={d.slug} className={s.slot}>
            <Link
              href={d.href}
              className={`${s.shelfCard} group relative flex h-full flex-col overflow-hidden`}
            >
              <div aria-hidden="true" className={`${s.stage} relative`}>
                {d.picks.slice(0, 3).map((p, j) => (
                  <PickImage key={p.src} pick={p} sizes="200px" className={`${s.stageItem} ${s[`s${j}`]}`} />
                ))}
              </div>
              <div className="mt-auto grid gap-2 px-lg pb-lg">
                <h3 className="font-body text-[26px] leading-[1.08] font-medium tracking-[-0.025em] text-balance">{d.name}</h3>
                <p className="font-body text-[15px] leading-normal text-pretty text-paper/65">{d.description}</p>
                <span className="pt-1 font-body text-[15px] font-semibold text-accent">Open the rankings →</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
