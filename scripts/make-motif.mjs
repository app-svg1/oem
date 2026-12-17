#!/usr/bin/env node
/**
 * Draws a maker's background pattern for its themed product page (docs/brand-themes-plan.md, "The motif").
 * Reads content/themes/<slug>.json (motif: family, seed, density, angle, stroke) and writes
 * public/themes/<slug>.svg: one white-stroke tile that repeats without seams. The page uses it as a
 * mask tinted with the maker's accent, so the colour never lives in the file.
 *
 * Every pattern comes from our own code and a recorded seed, never from a maker's artwork.
 *
 * family "custom" (preferred) runs the maker's own drawing in scripts/motifs/<slug>.mjs; the other families
 * are generic starting points.
 *
 * Usage: node scripts/make-motif.mjs <slug> [slug...]     (or --all for every theme with a motif)
 */
import fs from "node:fs";
import path from "node:path";

const root = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const T = 900; // tile size in SVG units

let slugs = process.argv.slice(2);
if (slugs[0] === "--all") {
  slugs = fs
    .readdirSync(path.join(root, "content/themes"))
    .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
    .map((f) => f.replace(/\.json$/, ""));
}
if (slugs.length === 0) {
  console.error("Usage: node scripts/make-motif.mjs <slug> [slug...] | --all");
  process.exit(1);
}

for (const slug of slugs) {
  const theme = JSON.parse(fs.readFileSync(path.join(root, "content/themes", `${slug}.json`), "utf8"));
  if (!theme.motif) {
    console.log(`${slug}: no motif, skipped`);
    continue;
  }
  const svg = await draw(theme.motif, slug);
  const out = path.join(root, "public/themes", `${slug}.svg`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, svg);
  console.log(`${slug}: ${theme.motif.family} -> public/themes/${slug}.svg (${(svg.length / 1024).toFixed(1)} KB)`);
}

async function draw(m, slug) {
  const rand = mulberry32(m.seed >>> 0);
  const density = m.density ?? 1;
  const families = { contours, grid, speed, sonar, waves, weave };
  let drawn;
  if (m.family === "custom") {
    // The maker's own drawing: scripts/motifs/<slug>.mjs exports draw({ rand, T, density, angle, h }).
    const mod = await import(path.join(root, "scripts/motifs", `${slug}.mjs`));
    drawn = mod.draw({ rand, T, density, angle: m.angle ?? 0, h: { wrap, join, simplify, pathOf, r } });
  } else {
    drawn = families[m.family](rand, density, m.angle ?? 0);
  }
  const { body, stroke } = drawn;
  const width = m.stroke ?? stroke;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${T} ${T}" width="${T}" height="${T}"><g fill="none" stroke="#fff" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>\n`;
}

/* ---------- families ---------- */

/** Topographic lines from a field that repeats every tile (water, depth). */
function contours(rand, density) {
  const waves = Array.from({ length: 5 }, () => ({
    k: 1 + Math.floor(rand() * 3),
    l: Math.floor(rand() * 4) - 1,
    a: 0.5 + rand(),
    p: rand() * Math.PI * 2,
  }));
  const f = (x, y) => waves.reduce((s, w) => s + w.a * Math.sin((2 * Math.PI * (w.k * x + w.l * y)) / T + w.p), 0);
  const cell = 15;
  const n = T / cell;
  const grid = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) grid.push(f(i * cell, j * cell));
  const at = (i, j) => grid[j * (n + 1) + i];
  const lo = Math.min(...grid);
  const hi = Math.max(...grid);
  const count = Math.round(9 / density);
  let body = "";
  for (let c = 1; c <= count; c++) {
    const level = lo + ((hi - lo) * c) / (count + 1);
    const segs = [];
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const v = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
        const pts = [];
        const corners = [
          [i, j],
          [i + 1, j],
          [i + 1, j + 1],
          [i, j + 1],
        ];
        for (let e = 0; e < 4; e++) {
          const a = v[e];
          const b = v[(e + 1) % 4];
          if (a < level !== b < level) {
            const t = (level - a) / (b - a);
            const [x0, y0] = corners[e];
            const [x1, y1] = corners[(e + 1) % 4];
            pts.push([(x0 + (x1 - x0) * t) * cell, (y0 + (y1 - y0) * t) * cell]);
          }
        }
        if (pts.length === 2) segs.push(pts);
        else if (pts.length === 4) segs.push([pts[0], pts[1]], [pts[2], pts[3]]);
      }
    }
    for (const line of join(segs)) body += pathOf(simplify(line, 1.2));
  }
  return { body, stroke: 1.2 };
}

/** A fine blueprint grid with heavier lines and a few tick marks (tools, electrical). */
function grid(rand, density) {
  const step = T / Math.round(20 / density); // always divides the tile
  const major = 3 + Math.floor(rand() * 3);
  let body = "";
  let k = 0;
  for (let p = 0; p < T; p += step, k++) {
    const w = k % major === 0 ? ' stroke-width="1.6"' : "";
    body += `<path${w} d="M${r(p)} 0V${T}M0 ${r(p)}H${T}"/>`;
  }
  for (let t = 0; t < 14; t++) {
    const x = Math.floor(rand() * (T / step)) * step;
    const y = Math.floor(rand() * (T / step)) * step;
    const s = step * 0.35;
    body += wrap(x, y, s, (dx, dy) => `<path stroke-width="2" d="M${r(x + dx - s)} ${r(y + dy)}H${r(x + dx + s)}M${r(x + dx)} ${r(y + dy - s)}V${r(y + dy + s)}"/>`);
  }
  return { body, stroke: 0.8 };
}

/** Long diagonal dashes that thin out (speed, performance). */
function speed(rand, density, angle) {
  const a = ((angle || -18) * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const count = Math.round(70 / density);
  let body = "";
  for (let i = 0; i < count; i++) {
    const x = rand() * T;
    const y = rand() * T;
    const len = 80 + rand() * 320;
    const w = (0.6 + rand() * 1.8).toFixed(1);
    body += wrap(x, y, len, (dx, dy) => `<path stroke-width="${w}" d="M${r(x + dx)} ${r(y + dy)}l${r(ux * len)} ${r(uy * len)}"/>`);
  }
  return { body, stroke: 1 };
}

/** Broken rings spreading from a few points (electronics, audio, steering). */
function sonar(rand, density) {
  let body = "";
  const centres = 2 + Math.floor(rand() * 2);
  for (let c = 0; c < centres; c++) {
    const x = rand() * T;
    const y = rand() * T;
    const gap = 26 * density;
    const rings = Math.round(11 / density);
    for (let k = 1; k <= rings; k++) {
      const rad = k * gap + rand() * 4;
      const dash = `${r(rad * (0.6 + rand() * 1.2))} ${r(rad * (0.15 + rand() * 0.5))}`;
      const turn = Math.round(rand() * 360);
      body += wrap(x, y, rad, (dx, dy) => `<circle cx="${r(x + dx)}" cy="${r(y + dy)}" r="${r(rad)}" stroke-dasharray="${dash}" transform="rotate(${turn} ${r(x + dx)} ${r(y + dy)})"/>`);
    }
  }
  return { body, stroke: 1.1 };
}

/** Soft stacked wave lines (pumps, cleaners, water). */
function waves(rand, density) {
  const lines = Math.round(26 / density);
  const k1 = 1 + Math.floor(rand() * 2);
  const k2 = 2 + Math.floor(rand() * 3);
  const p1 = rand() * Math.PI * 2;
  const p2 = rand() * Math.PI * 2;
  const a1 = 10 + rand() * 30;
  const a2 = 4 + rand() * 10;
  let body = "";
  for (let i = 0; i < lines; i++) {
    const y0 = (i * T) / lines;
    const drift = (i / lines) * Math.PI * 2;
    const pts = [];
    for (let x = 0; x <= T; x += 15) {
      pts.push([x, y0 + a1 * Math.sin((2 * Math.PI * k1 * x) / T + p1 + drift) + a2 * Math.sin((2 * Math.PI * k2 * x) / T + p2 - drift)]);
    }
    const d = simplify(pts, 0.8);
    for (const dy of [-T, 0, T]) {
      const ys = d.map((p) => p[1] + dy);
      if (Math.max(...ys) < -2 || Math.min(...ys) > T + 2) continue;
      body += pathOf(d.map(([x, y]) => [x, y + dy]));
    }
  }
  return { body, stroke: 1.1 };
}

/** An open lattice of gently bowed crossing lines (rope, docking, safety). */
function weave(rand, density) {
  const n = Math.round(14 / density);
  const step = T / n;
  const amp = 6 + rand() * 10;
  const ph = rand() * Math.PI * 2;
  let body = "";
  for (const dir of [1, -1]) {
    for (let i = -n; i <= n; i++) {
      const pts = [];
      for (let t = 0; t <= T; t += 30) {
        const x = i * step + t;
        const y = dir === 1 ? t : T - t;
        const off = amp * Math.sin((2 * Math.PI * 3 * t) / T + ph + i);
        pts.push([x + off, y - off]);
      }
      if (pts.every(([x]) => x < -20 || x > T + 20)) continue;
      body += pathOf(simplify(pts, 0.8));
    }
  }
  return { body, stroke: 1 };
}

/* ---------- helpers ---------- */

/** Draws a shape, plus copies shifted by one tile wherever it crosses an edge, so the tile repeats cleanly. */
function wrap(x, y, reach, shape) {
  let out = "";
  for (const dx of [-T, 0, T]) {
    for (const dy of [-T, 0, T]) {
      if (x + dx + reach < 0 || x + dx - reach > T || y + dy + reach < 0 || y + dy - reach > T) continue;
      out += shape(dx, dy);
    }
  }
  return out;
}

/** Joins loose segments into polylines by matching end points. */
function join(segs) {
  const key = ([x, y]) => `${Math.round(x * 10)},${Math.round(y * 10)}`;
  const ends = new Map();
  segs.forEach((s, i) => {
    for (const p of s) {
      const k = key(p);
      if (!ends.has(k)) ends.set(k, []);
      ends.get(k).push(i);
    }
  });
  const used = new Set();
  const lines = [];
  for (let i = 0; i < segs.length; i++) {
    if (used.has(i)) continue;
    used.add(i);
    const line = [...segs[i]];
    for (const forward of [true, false]) {
      for (;;) {
        const tip = forward ? line[line.length - 1] : line[0];
        const next = (ends.get(key(tip)) ?? []).find((j) => !used.has(j));
        if (next === undefined) break;
        used.add(next);
        const [a, b] = segs[next];
        const other = key(a) === key(tip) ? b : a;
        if (forward) line.push(other);
        else line.unshift(other);
      }
    }
    lines.push(line);
  }
  return lines;
}

/** Douglas-Peucker: drops points within `tol` of the line, to keep files small. */
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  let max = 0;
  let idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = distToSeg(pts[i], a, b);
    if (d > max) {
      max = d;
      idx = i;
    }
  }
  if (max <= tol) return [a, b];
  return [...simplify(pts.slice(0, idx + 1), tol).slice(0, -1), ...simplify(pts.slice(idx), tol)];
}

function distToSeg([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function pathOf(pts) {
  if (pts.length < 2) return "";
  let d = `M${r(pts[0][0])} ${r(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) d += `L${r(pts[i][0])} ${r(pts[i][1])}`;
  return `<path d="${d}"/>`;
}

function r(v) {
  return Math.round(v);
}

/** Small seeded random number generator, so a seed always draws the same pattern. */
function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
