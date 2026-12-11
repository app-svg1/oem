import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { LOGO_DOT, LOGO_LETTERS, LOGO_TRANSFORM, LOGO_VIEWBOX } from "@/components/site/logo-paths";
import { site } from "@/lib/site";

/** The social card every page shares unless it sets its own: navy band, logo, tagline, boot stripe. */
export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Barlow (SIL Open Font License), the site's typefaces, as TTF: ImageResponse can't read woff2.
const fontDir = join(process.cwd(), "assets/fonts");
const barlowCondensedBold = readFile(join(fontDir, "BarlowCondensed-Bold.ttf"));
const barlowMedium = readFile(join(fontDir, "Barlow-Medium.ttf"));

const navy = "#0C1E24";
const paper = "#FFFFFF";
const navyMuted = "#A9BCC1";
const accent = "#FF7F4D";

/** The logo in white with the accent dot, as an SVG data URI (ImageResponse draws <img> SVGs). */
const [, , logoW, logoH] = LOGO_VIEWBOX.split(" ").map(Number);
const logoSvg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO_VIEWBOX}"><g transform="${LOGO_TRANSFORM}">` +
  `<path fill="${paper}" d="${LOGO_LETTERS}"/><path fill="${accent}" d="${LOGO_DOT}"/></g></svg>`;
const logoSrc = `data:image/svg+xml;base64,${Buffer.from(logoSvg).toString("base64")}`;
const LOGO_HEIGHT = 62;

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: navy,
          color: paper,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* The header band layout: cropped big word at left, wordmark, tagline and trust line at right. */}
        <div style={{ display: "flex", flex: 1, padding: "0 72px" }}>
          <div style={{ display: "flex", alignItems: "flex-end", width: 580, flexShrink: 0 }}>
            <div
              style={{
                fontFamily: "Barlow Condensed",
                fontSize: 360,
                lineHeight: 0.78,
                letterSpacing: -9,
                marginLeft: -128,
                marginBottom: -30,
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              Best.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              gap: 24,
              paddingBottom: 76,
              flex: 1,
            }}
          >
            <img src={logoSrc} alt="" width={Math.round((logoW / logoH) * LOGO_HEIGHT)} height={LOGO_HEIGHT} />
            <div style={{ fontFamily: "Barlow", fontSize: 34, lineHeight: 1.3, color: navyMuted }}>{site.tagline}</div>
            <div
              style={{
                display: "flex",
                fontFamily: "Barlow",
                fontSize: 18,
                letterSpacing: 2.5,
                textTransform: "uppercase",
                color: accent,
                paddingTop: 4,
              }}
            >
              Free · No login · No paid rankings
            </div>
          </div>
        </div>

        {/* Boot stripe. */}
        <div style={{ display: "flex", height: 14, width: "100%", background: accent }} />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Barlow Condensed", data: await barlowCondensedBold, style: "normal", weight: 700 },
        { name: "Barlow", data: await barlowMedium, style: "normal", weight: 500 },
      ],
    },
  );
}
