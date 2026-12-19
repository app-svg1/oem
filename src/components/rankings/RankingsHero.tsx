import Image from "next/image";
import type { ReactNode } from "react";

/**
 * Rankings hub opening (owner's ask 2026-12-19: match the home page). The home page's wake shot as a still,
 * darkened, with one centred headline and the search bar in the same quiet glass as the home hero.
 * No cropped big word, no counts line. The picture runs up under the floating nav (`--nav-space`).
 */
export function RankingsHero({ children }: { children: ReactNode }) {
  return (
    <section aria-labelledby="rankings-title" className="relative isolate bg-[#081519] text-paper">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 top-[calc(-1*var(--nav-space,0px))] -z-10 overflow-hidden">
        <Image src="/video/home/wake-poster.jpg" alt="" fill preload fetchPriority="high" sizes="100vw" className="object-cover object-[50%_35%]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(8,21,25,0.6)_0%,rgba(8,21,25,0.25)_35%,rgba(8,21,25,0.7)_78%,#081519_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,21,25,0.5),rgba(8,21,25,0)_70%)]" />
      </div>
      <div className="page-container relative pt-[72px] pb-[88px] sm:pt-[120px] sm:pb-[128px]">
        <div className="mx-auto flex max-w-[920px] flex-col items-center text-center">
          <h1
            id="rankings-title"
            className="font-body text-[38px] leading-[1.05] font-medium tracking-[-0.03em] text-balance sm:text-[52px] lg:text-[64px] lg:leading-[1.02]"
          >
            Every product that goes on a boat, ranked by the same rules.
          </h1>
          <div className="relative z-20 mt-lg w-full max-w-[560px] text-left md:mt-xl">{children}</div>
        </div>
      </div>
    </section>
  );
}
