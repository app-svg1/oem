import { Commissioner } from "next/font/google";
import { LaunchAlertForm } from "./LaunchAlertForm";
import s from "./ComingSoon.module.css";

// The owner's reference sets its labels in Commissioner; loaded here only, so other pages don't fetch it.
const sans = Commissioner({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--cs-sans", display: "swap" });

/** Wave contour lines for the background, drawn once at build: each line is a gentle swell across a 1440×900 sea. */
function contours() {
  const lines: { d: string; coral: boolean; o: number }[] = [];
  for (let i = 0; i < 26; i++) {
    const y = 250 + i * 26 + (i * i) * 0.9;
    const a = 26 + (i % 5) * 9 + i * 1.6; // swell height grows toward the viewer
    const shift = (i * 137) % 360;
    const pts: string[] = [`M -120 ${y.toFixed(1)}`];
    for (let x = -120, k = 0; x < 1560; x += 360, k++) {
      const up = (k + i) % 2 === 0 ? -1 : 1;
      const c1x = x + 120 + (shift % 60);
      const c2x = x + 240 - (shift % 40);
      pts.push(
        `C ${c1x} ${(y + up * a).toFixed(1)}, ${c2x} ${(y + up * a * 0.6).toFixed(1)}, ${x + 360} ${(y + up * a * 0.15).toFixed(1)}`,
      );
    }
    lines.push({ d: pts.join(" "), coral: i % 7 === 3, o: 0.035 + (i / 26) * 0.05 });
  }
  return lines;
}

const LINES = contours();

/**
 * Find a pro while there are no real listings (owner's "Monolith" reference, 2026-12-21): a dark sea at dusk drawn in
 * CSS and SVG (horizon, coral glow, wave contours), a vertical "COMING" with "SO / ON" stacked beside it, big outline
 * "FLORIDA DIRECTORY" on the right, and a liquid-glass launch alert in place of the reference's List your shop button.
 * The site's own nav and footer frame it.
 */
export function ComingSoon() {
  return (
    <section aria-labelledby="pros-coming-soon" className={`${s.stage} ${sans.variable}`}>
      <div aria-hidden="true" className={s.sky} />
      <div aria-hidden="true" className={s.sun} />
      <div aria-hidden="true" className={s.sea} />
      <svg aria-hidden="true" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className={s.waves} fill="none">
        {LINES.map((l, i) => (
          <path
            key={i}
            d={l.d}
            stroke={l.coral ? "rgb(255 122 69 / 0.22)" : `rgb(255 255 255 / ${l.o.toFixed(3)})`}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <div aria-hidden="true" className={s.grain} />

      <div className={s.grid}>
        <div className={s.poster}>
          <h1 id="pros-coming-soon" className={s.coming}>
            <span className="sr-only">Find a pro: coming soon</span>
            <span aria-hidden="true" className={s.comingWord}>
              Coming
            </span>
          </h1>
          <div aria-hidden="true" className={s.soon}>
            <span className={s.outline}>So</span>
            <span>On</span>
          </div>
        </div>

        <div className={s.side}>
          <p className={s.kicker}>
            <span className={s.kickerDot} aria-hidden="true" />
            Phone-verified shops. No paid placement.
          </p>
          <p className={s.florida}>
            <span>Florida</span>
            <span>Directory</span>
          </p>
          <LaunchAlertForm />
        </div>
      </div>
    </section>
  );
}
