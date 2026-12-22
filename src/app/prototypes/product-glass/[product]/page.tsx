import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui";
import { cx } from "@/components/ui/cx";
import { PhoneScoreBar } from "@/components/product/PhoneScoreBar";
import { ProtoOpen } from "@/components/product/proto/ProtoOpen";
import { ProtoSheet } from "@/components/product/proto/ProtoSheet";
import { ProtoSwitch } from "@/components/product/proto/ProtoSwitch";
import { buildProductView } from "@/components/product/view";

/**
 * Two product page prototypes behind one switch (owner 2026-12-22: "no separate containers for the specs",
 * "really utilize the liquid glass Apple OS feel", "give me 2 prototypes I can view"). The live product pages are
 * unchanged until the owner picks. A handful of sample products cover a themed dark maker, a light maker,
 * no theme, and no photo. Not indexed.
 */
const SAMPLES = [
  { slug: "smartplug-30-amp-combo-kit", label: "SmartPlug" },
  { slug: "modus-gx-65-coaxial-speakers", label: "Modus" },
  { slug: "abyss-12v-120ah-dual-purpose-lithium", label: "Abyss" },
  { slug: "gtechniq-marine-ceramic-base-and-top", label: "Gtechniq" },
  { slug: "kanberra-all-natural-spray", label: "Kanberra (light)" },
  { slug: "rocna-mk-ii-anchor", label: "Rocna (no theme)" },
  { slug: "hmg-jim-black-series", label: "HMG (no photo)" },
];

type Params = { product: string };
export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return SAMPLES.map((p) => ({ product: p.slug }));
}

export const metadata: Metadata = {
  title: "Product page prototypes",
  robots: { index: false, follow: false },
};

export default async function ProductGlassPrototype({ params }: { params: Promise<Params> }) {
  const v = buildProductView((await params).product);
  if (!v) notFound();
  return (
    <>
      <section
        className={cx("bfb-brand-page bfb-pp overflow-x-clip bg-paper pt-lg pb-2xl lg:pb-3xl", v.font?.variableClass)}
        style={v.pageStyle}
        data-band={v.light ? "light" : "dark"}
        data-house={v.theme ? undefined : ""}
        data-logo={v.pageTheme.logo}
        data-orange-ring={v.orangeRing ? "" : undefined}
        data-near-orange={v.nearOrange ? "" : undefined}
        data-rule={v.pageTheme.design?.rule ?? "bar"}
        data-panel={v.pageTheme.design?.panel ?? "glass"}
        data-motif-place={v.pageTheme.design?.motifPlace ?? "fade"}
      >
        <div className="page-container flex flex-col gap-lg lg:gap-xl">
          <Breadcrumbs
            tone="light"
            items={[
              { label: "Rankings", href: "/rankings" },
              { label: v.department.name, href: v.deptHref },
              { label: v.category.name, href: v.catHref },
              { label: v.product.name, href: `/products/${v.product.slug}` },
              { label: "Prototypes" },
            ]}
          />
          <ProtoSwitch a={<ProtoSheet v={v} />} b={<ProtoOpen v={v} />} samples={SAMPLES} current={v.product.slug} />
        </div>
        <div id="product-end" aria-hidden="true" />
      </section>
      {v.score !== null && v.rank !== null && (
        <PhoneScoreBar
          triggerId="product-title"
          endId="product-end"
          score={v.score}
          rankText={`${v.rankText} in ${v.name}`}
          best={v.best}
          logo={v.barLogo}
        />
      )}
    </>
  );
}
