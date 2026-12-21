import type { Metadata } from "next";
import { Suspense } from "react";
import { ComingSoon } from "@/components/pros/ComingSoon";
import { NumberedNotes } from "@/components/pros/NumberedNotes";
import { ProFinder, ProFinderView, type FinderDepartment } from "@/components/pros/ProFinder";
import { BigWordHeader, Button } from "@/components/ui";
import { getCategories, getDepartments, getPros } from "@/lib/content";
import { plural } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Find a pro: Florida boat detailers and installers, coming soon",
  description:
    "A free directory of Florida boat detailers and installers is coming. Every shop checked by phone, no paid placement. Boat owners and shops can get one email when it opens.",
  alternates: { canonical: "/find-a-pro" },
};

export default function FindAProPage() {
  const pros = getPros();
  // No real listings yet: the owner's "coming soon" poster with a launch alert (2026-12-21). The finder below comes
  // back on its own once content/pros holds a real listing.
  if (pros.length === 0) return <ComingSoon />;
  const categories = new Map(getCategories().map((c) => [c.slug, c]));
  const departments: FinderDepartment[] = getDepartments().map((d) => ({
    slug: d.slug,
    name: d.name,
    number: d.number,
    categories: d.categories.flatMap((slug) => {
      const c = categories.get(slug);
      return c ? [{ slug: c.slug, name: c.name }] : [];
    }),
  }));
  // Cities and service areas come from the listings themselves.
  const places = [...new Set(pros.flatMap((p) => [p.city, ...(p.serviceArea ?? [])]).map((s) => s.trim()).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b),
  );
  const finder = { pros, departments, places };

  return (
    <>
      <BigWordHeader
        word="Pros."
        title="Find a pro"
        intro={`Detailers and installers in ${site.region} who work on the products we rank: coatings, batteries, electronics and the rest.${
          pros.length > 0 ? " Pick a product and an area." : ""
        }`}
        meta={
          pros.length > 0
            ? `${plural(pros.length, "listing")} · Free · Checked by phone`
            : "No listings yet · Free · Checked by phone"
        }
      />

      <Suspense fallback={<ProFinderView {...finder} />}>
        <ProFinder {...finder} />
      </Suspense>

      <section aria-labelledby="how-listings-work" className="bg-fog">
        <div className="page-container py-2xl md:py-3xl">
          <NumberedNotes
            id="how-listings-work"
            label="How listings work"
            items={[
              {
                title: "Free to list",
                body: "A listing costs nothing, now or later. There is no paid tier and no upgrade.",
              },
              {
                title: "Checked by phone",
                body: "We call each business to confirm its details. Its profile shows the date we last checked it, or says plainly that we haven’t yet.",
              },
              {
                title: "No paid placement",
                body: "No one can pay to appear first or to be left out. Listings are sorted by business name.",
              },
            ]}
            footer={
              // At launch the empty state above already carries this button.
              pros.length > 0 && (
                <Button href="/list-your-shop" variant="navy" size="lg">
                  Run a shop? List it free
                </Button>
              )
            }
          />
        </div>
      </section>
    </>
  );
}
