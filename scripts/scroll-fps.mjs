#!/usr/bin/env node
/**
 * Scroll smoothness check (speed audit 2026-12-21). Lighthouse only measures loading; "laggy" on this site was
 * scrolling. This scrolls each page top to bottom and back, counts frames, and reports frames per second and
 * how much main-thread work the scroll caused. Phone runs at 390px with the CPU slowed 4x (a mid-range phone).
 *
 * Headless Chromium paints in software, so absolute numbers are lower than a real device: compare before/after
 * runs on the same machine. A large backdrop-filter shows up as desktop fps far below 60.
 *
 * Usage: node scripts/scroll-fps.mjs <baseUrl> [path...]
 * Example: npm run build && npx next start -p 3100 & node scripts/scroll-fps.mjs http://localhost:3100 / /rankings
 */
import { createRequire } from "node:module";

// Playwright is not a project dependency; use the copy installed on the machine.
const { chromium } = createRequire(import.meta.url)("playwright");

const [base, ...args] = process.argv.slice(2);
if (!base) {
  console.error("Usage: node scripts/scroll-fps.mjs <baseUrl> [path...]");
  process.exit(1);
}
const paths = args.length
  ? args
  : ["/", "/rankings", "/rankings/electrical-and-power/lithium-batteries", "/products/abyss-12v-120ah-dual-purpose-lithium", "/find-a-pro"];

const browser = await chromium.launch();
for (const mode of ["phone", "desktop"]) {
  for (const p of paths) {
    const ctx = await browser.newContext(
      mode === "phone"
        ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }
        : { viewport: { width: 1440, height: 900 } },
    );
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await page.goto(base + p, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: mode === "phone" ? 4 : 1 });
    await cdp.send("Performance.enable");
    const metrics = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
    const m0 = await metrics();
    await page.evaluate(() => {
      window.__frames = [];
      let last = performance.now();
      const loop = (t) => {
        window.__frames.push(t - last);
        last = t;
        if (!window.__stop) requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
    const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const step = Math.max(40, Math.floor(height / 60));
    for (let i = 0; i < 60; i++) {
      await page.evaluate((d) => window.scrollBy(0, d), step);
      await page.waitForTimeout(33);
    }
    for (let i = 0; i < 20; i++) {
      await page.evaluate((d) => window.scrollBy(0, -d), step * 3);
      await page.waitForTimeout(33);
    }
    const frames = (await page.evaluate(() => ((window.__stop = true), window.__frames.slice(2)))).sort((a, b) => a - b);
    const m1 = await metrics();
    const avg = frames.reduce((a, b) => a + b, 0) / frames.length;
    const ms = (k) => `${Math.round((m1[k] - m0[k]) * 1000)}ms`;
    console.log(
      [
        mode.padEnd(7),
        p.padEnd(52),
        `fps ${Math.round(1000 / avg)}`,
        `p95 ${Math.round(frames[Math.floor(frames.length * 0.95)])}ms`,
        `script ${ms("ScriptDuration")}`,
        `style ${ms("RecalcStyleDuration")}`,
        `layout ${ms("LayoutDuration")}`,
      ].join("  "),
    );
    await ctx.close();
  }
}
await browser.close();
