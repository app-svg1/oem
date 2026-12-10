import type { Metadata } from "next";
import Link from "next/link";
import { NumberedNotes } from "@/components/pros/NumberedNotes";
import { ShopForm } from "@/components/pros/ShopForm";
import { BigWordHeader } from "@/components/ui";
import { getDepartments } from "@/lib/content";
import { pad2 } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "List your shop: free listings for South Florida boat pros",
  description:
    "Boat detailers and installers in South Florida can list their business free. We confirm every listing by phone before it goes live, and no one pays for placement.",
  alternates: { canonical: "/list-your-shop" },
};

const steps = [
  {
    title: "Send your details",
    body: "Your business, the area you cover and the work you do. It costs nothing, now or later.",
  },
  {
    title: "We call to confirm",
    body: "Before anything goes live we call the number you give us to check the business, the services and the area.",
  },
  {
    title: "Your listing goes live",
    body: "It shows on Find a pro, matched to the products you work on, with the date we checked it.",
  },
];

export default function ListYourShopPage() {
  const departments = getDepartments().map((d) => ({ slug: d.slug, name: d.name }));

  return (
    <>
      <BigWordHeader
        word="Free."
        title="List your shop"
        intro={`Free listings for boat detailers and installers in ${site.region}. We confirm every listing by phone before it goes live, and no one pays for placement.`}
        meta="Free · Checked by phone · No paid placement"
      />

      <section aria-labelledby="listing-form" className="page-container py-2xl md:py-3xl">
        <div className="grid grid-cols-1 gap-2xl lg:grid-cols-12 lg:gap-x-lg">
          <div className="flex flex-col gap-lg lg:col-span-4">
            <h2 id="listing-form" className="font-headline text-headline-lg text-balance text-ink max-sm:text-[36px]">
              Get listed
            </h2>
            <ol className="flex flex-col border-t border-hairline">
              {steps.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[2.5rem_1fr] gap-x-sm border-b border-hairline py-md">
                  <span aria-hidden="true" className="font-headline text-[24px] leading-[1.1] font-bold tabular-nums text-accent-ink">
                    {pad2(i + 1)}
                  </span>
                  <div className="flex flex-col gap-xs">
                    <h3 className="font-headline text-[24px] leading-[1.1] font-bold text-ink">{s.title}</h3>
                    <p className="font-body text-body-md text-pretty text-ink-muted">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="font-body text-body-md text-ink-muted">
              Already listed?{" "}
              <a href="#update" className="font-semibold text-accent-ink hover:underline">
                Update or claim your listing
              </a>
              .
            </p>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <ShopForm departments={departments} />
          </div>
        </div>
      </section>

      <section id="update" aria-labelledby="update-title" className="scroll-mt-[88px] bg-fog">
        <div className="page-container py-2xl md:py-3xl">
          <NumberedNotes
            id="update-title"
            label="Update or claim a listing"
            items={[
              {
                title: "Use the same form",
                body: (
                  <>
                    Choose &ldquo;Update or claim a listing&rdquo; at the top of the form and tell us what to change, add or
                    remove. You can find your listing on{" "}
                    <Link href="/find-a-pro" className="font-semibold text-accent-ink hover:underline">
                      Find a pro
                    </Link>
                    .
                  </>
                ),
              },
              {
                title: "We confirm by phone",
                body: "We call the number on the listing before changing anything, so only the business itself can update or take over its listing.",
              },
              {
                title: "No one pays for placement",
                body: "Listings are free and sorted by business name. There is no way to pay for a higher spot, a badge or a better rating.",
              },
            ]}
          />
        </div>
      </section>
    </>
  );
}
