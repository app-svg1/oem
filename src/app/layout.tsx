import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { Footer } from "@/components/site/Footer";
import { Nav } from "@/components/site/Nav";
import { getCategories, getDepartments } from "@/lib/content";
import { site } from "@/lib/site";
import "./globals.css";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}: boat products, ranked`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0C1E24",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // The nav's Rankings panel lists every department.
  const navDepartments = getDepartments().map((d) => ({ name: d.name, href: `/rankings/${d.slug}`, count: d.categories.length }));
  const categoryCount = getCategories().length;

  return (
    <html lang="en" className={`${barlow.variable} ${barlowCondensed.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-paper font-body text-ink">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:bg-accent focus:px-md focus:py-sm focus:font-semibold focus:text-on-accent"
        >
          Skip to content
        </a>
        <Nav departments={navDepartments} categoryCount={categoryCount} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        {/* Real visitors' page speed, reported to the Vercel dashboard (no cookies, nothing personal). */}
        <SpeedInsights />
      </body>
    </html>
  );
}
