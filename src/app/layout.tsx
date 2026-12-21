import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { Footer } from "@/components/site/Footer";
import { Nav } from "@/components/site/Nav";
import { PageTransition } from "@/components/site/PageTransition";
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
  // 800 is only used by the Swiss footer prototype's headline and statement; browsers fetch a weight only where it's used.
  weight: ["600", "700", "800"],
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
  // Lets the page draw under the iPhone status bar (the home video runs up behind it); content keeps clear of it
  // with env(safe-area-inset-top) in Nav.tsx (owner's ask 2026-12-21).
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${barlow.variable} ${barlowCondensed.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-navy font-body text-ink">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:bg-accent focus:px-md focus:py-sm focus:font-semibold focus:text-on-accent"
        >
          Skip to content
        </a>
        <Nav />
        <PageTransition />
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
