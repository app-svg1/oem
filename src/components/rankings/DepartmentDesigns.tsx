import Image from "next/image";
import Link from "next/link";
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
 * The Rankings hub's departments, "Harbor" (owner's pick 2026-12-19, from three prototypes): liquid-glass tiles
 * of two sizes over a dark teal sea, each with the department's #1 pick cut-outs, the lead one large.
 * No list numbers, no counts lines.
 */
export function DepartmentDesigns({ items }: { items: DeptDesignItem[] }) {
  return <Harbor items={items} />;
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

/* ---------------- Harbor ---------------- */

function Harbor({ items }: { items: DeptDesignItem[] }) {
  const wide = (i: number) => i < 2 || i >= items.length - 2;
  return (
    <section id="departments" aria-labelledby="dept-harbor" className={`${s.harbor} relative overflow-hidden text-paper`}>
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

