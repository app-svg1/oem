#!/usr/bin/env node
/**
 * Screenshots pages at desktop and phone widths, and reports console errors
 * and horizontal overflow.
 * Usage: node scripts/shoot.mjs <baseUrl> <outDir> <path> [path...]
 * Example: node scripts/shoot.mjs http://localhost:3101 screenshots/home / /rankings
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

// Playwright is not a project dependency; use the copy installed on the machine.
const { chromium } = createRequire(import.meta.url)("playwright");

const [base, outDir, ...paths] = process.argv.slice(2);
if (!base || !outDir || paths.length === 0) {
  console.error("Usage: node scripts/shoot.mjs <baseUrl> <outDir> <path> [path...]");
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
const sizes = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "phone", width: 390, height: 844 },
];
let problems = 0;
for (const size of sizes) {
  const page = await browser.newPage({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  for (const p of paths) {
    errors.length = 0;
    const res = await page.goto(base + p, { waitUntil: "networkidle" });
    const status = res ? res.status() : 0;
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const file = path.join(outDir, `${(p === "/" ? "home" : p.replace(/^\//, "").replace(/[/?=&]/g, "_"))}-${size.name}.png`);
    await page.screenshot({ path: file, fullPage: true });
    const notes = [];
    if (status >= 400) notes.push(`HTTP ${status}`);
    if (overflow > 1) notes.push(`horizontal overflow ${overflow}px`);
    if (errors.length) notes.push(`console errors: ${errors.join(" | ").slice(0, 500)}`);
    if (notes.length) problems++;
    console.log(`${size.name} ${p} -> ${file}${notes.length ? "  !! " + notes.join("; ") : "  ok"}`);
  }
  await page.close();
}
await browser.close();
process.exit(problems ? 2 : 0);
