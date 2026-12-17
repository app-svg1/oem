#!/usr/bin/env node
/**
 * Checks /content against the build plan's data rules. Run: npm run check:content
 *
 * - Every department category exists in categories.json, and every category belongs to one department.
 * - Every category has criteria whose weights add up to 100.
 * - A product only has a score after it has been tested (testedOn set); scores are 0–10.
 * - No "sponsored" (or similar) field anywhere in ranking data.
 * - Hotspots, featured items, pros, Field Studies and authors point at records that exist.
 * - Problem guides and category guides (the search answer's advice) are complete and point at real
 *   categories, with exactly one category guide per category.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

// fileURLToPath, not URL.pathname: the pathname keeps a leading "/C:/" on Windows.
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
const readDir = (rel) => {
  const dir = path.join(root, rel);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
    .map((f) => ({ file: `${rel}/${f}`, data: JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) }));
};
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const BANNED_KEYS = /sponsor|paid|promoted|advert|affiliate_rank|placement/i;

function scanBannedKeys(obj, where) {
  if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) {
      if (BANNED_KEYS.test(k)) err(`${where}: field "${k}" is not allowed. No brand pays for placement.`);
      scanBannedKeys(v, where);
    }
  }
}

const departments = readJson("departments.json");
const categories = readJson("categories.json");
const catBySlug = new Map(categories.map((c) => [c.slug, c]));
const deptBySlug = new Map(departments.map((d) => [d.slug, d]));

// Departments
if (departments.length === 0) err("departments.json has no departments.");
const numbers = new Set();
for (const d of departments) {
  if (!SLUG.test(d.slug)) err(`department "${d.name}": bad slug "${d.slug}"`);
  if (numbers.has(d.number)) err(`department number ${d.number} is used twice`);
  numbers.add(d.number);
  if (!d.bigWord) err(`department ${d.slug}: missing bigWord`);
  if (!d.description) err(`department ${d.slug}: missing description`);
  for (const c of d.categories) {
    const cat = catBySlug.get(c);
    if (!cat) err(`department ${d.slug}: category "${c}" is not in categories.json`);
    else if (cat.department !== d.slug) err(`category ${c} says department "${cat.department}" but is listed under ${d.slug}`);
  }
}

// Categories
const listedIn = new Map();
for (const d of departments) for (const c of d.categories) {
  if (listedIn.has(c)) err(`category ${c} is listed under both ${listedIn.get(c)} and ${d.slug}`);
  listedIn.set(c, d.slug);
}
const seen = new Set();
for (const c of categories) {
  const where = `category ${c.slug}`;
  if (seen.has(c.slug)) err(`${where}: duplicate slug`);
  seen.add(c.slug);
  if (!SLUG.test(c.slug)) err(`${where}: bad slug`);
  if (!deptBySlug.has(c.department)) err(`${where}: department "${c.department}" does not exist`);
  else if (!deptBySlug.get(c.department).categories.includes(c.slug)) err(`${where}: not listed in its department's categories`);
  if (!c.description) err(`${where}: missing description`);
  if (!Array.isArray(c.criteria) || c.criteria.length === 0) err(`${where}: needs ranking criteria and weights`);
  else {
    const total = c.criteria.reduce((s, k) => s + (Number(k.weight) || 0), 0);
    if (total !== 100) err(`${where}: criteria weights add up to ${total}, not 100`);
    for (const k of c.criteria) {
      if (!k.name || !k.description) err(`${where}: every criterion needs a name and description`);
      if (!(k.weight > 0)) err(`${where}: criterion "${k.name}" needs a positive weight`);
    }
  }
  if (c.lastUpdated !== null && !ISO.test(c.lastUpdated)) err(`${where}: lastUpdated must be YYYY-MM-DD or null`);
  scanBannedKeys(c, where);
}

// Field Studies (read before products so test links can be checked)
const fsDir = path.join(root, "field-studies");
const posts = fs.existsSync(fsDir) ? fs.readdirSync(fsDir).filter((f) => f.endsWith(".mdx") && !f.startsWith("_")) : [];
const postSlugs = new Set(posts.map((f) => f.replace(/\.mdx$/, "")));
const authors = readJson("authors.json");
const authorIds = new Set(authors.map((a) => a.id));
for (const f of posts) {
  const where = `field-studies/${f}`;
  const { data } = matter(fs.readFileSync(path.join(fsDir, f), "utf8"));
  for (const k of ["title", "type", "department", "author", "date", "readTime", "shortAnswer", "description"]) {
    if (data[k] === undefined || data[k] === "") err(`${where}: missing front matter "${k}"`);
  }
  if (data.type && !["tested", "tip"].includes(data.type)) err(`${where}: type must be "tested" or "tip"`);
  if (data.department && !deptBySlug.has(data.department)) err(`${where}: department "${data.department}" does not exist`);
  if (data.category && !catBySlug.has(data.category)) err(`${where}: category "${data.category}" does not exist`);
  if (data.author && !authorIds.has(data.author)) err(`${where}: author "${data.author}" is not in authors.json`);
  if (data.hero && !fs.existsSync(path.join(root, "..", "public", data.hero))) err(`${where}: hero photo ${data.hero} not found in /public`);
}

// Products
const products = readDir("products");
const productSlugs = new Set();
for (const { file, data: p } of products) {
  if (productSlugs.has(p.slug)) err(`${file}: duplicate product slug "${p.slug}"`);
  productSlugs.add(p.slug);
  if (!SLUG.test(p.slug ?? "")) err(`${file}: bad slug`);
  if (!catBySlug.has(p.category)) err(`${file}: category "${p.category}" does not exist`);
  if (p.score !== null && p.score !== undefined) {
    if (typeof p.score !== "number" || p.score < 0 || p.score > 10) err(`${file}: score must be a number from 0 to 10`);
    // A score from maker specs carries its breakdown and needs no test date or verdict; a score from tests needs both.
    if (p.scoreBasis === "specs") {
      if (!Array.isArray(p.scoreBreakdown)) err(`${file}: a score from maker specs needs its scoreBreakdown`);
    } else {
      if (!p.testedOn) err(`${file}: has a score but no testedOn date. Only tested products get a score.`);
      if (!p.verdict) err(`${file}: tested products need a verdict`);
    }
    if (p.scoreBasis !== undefined && !["specs", "tests"].includes(p.scoreBasis)) err(`${file}: scoreBasis must be "specs" or "tests"`);
    // How we rank promises every ranking shows when it was last updated.
    const cat = catBySlug.get(p.category);
    if (cat && !cat.lastUpdated) err(`${file}: is tested, so category "${p.category}" needs a lastUpdated date in categories.json`);
    else if (cat && p.testedOn && cat.lastUpdated < p.testedOn)
      warn(`${file}: tested ${p.testedOn}, after category "${p.category}" lastUpdated ${cat.lastUpdated}`);
  } else if (p.verdict) {
    warn(`${file}: has a verdict but no score`);
  }
  // Score breakdown: one entry per criterion, 0–10 whole points, and the score must be their weighted average.
  if (p.scoreBreakdown !== undefined && p.scoreBreakdown !== null) {
    const cat = catBySlug.get(p.category);
    if (!Array.isArray(p.scoreBreakdown)) err(`${file}: scoreBreakdown must be a list`);
    else if (cat) {
      const names = cat.criteria.map((k) => k.name);
      const given = p.scoreBreakdown.map((b) => b.criterion);
      for (const n of names) if (!given.includes(n)) err(`${file}: scoreBreakdown is missing criterion "${n}"`);
      for (const g of given) if (!names.includes(g)) err(`${file}: scoreBreakdown criterion "${g}" is not in category "${p.category}"`);
      if (new Set(given).size !== given.length) err(`${file}: scoreBreakdown repeats a criterion`);
      let total = 0;
      for (const b of p.scoreBreakdown) {
        if (!Number.isInteger(b.points) || b.points < 0 || b.points > 10) err(`${file}: "${b.criterion}" points must be a whole number from 0 to 10`);
        if (!b.fact) err(`${file}: "${b.criterion}" needs the fact its points come from`);
        if (b.source !== null && !/^https?:\/\//.test(b.source ?? "")) err(`${file}: "${b.criterion}" source must be a URL or null`);
        const k = cat.criteria.find((c) => c.name === b.criterion);
        if (k) total += b.points * k.weight;
      }
      const expected = Math.round(total / 10) / 10;
      if (p.score === null || p.score === undefined) err(`${file}: has a scoreBreakdown but no score (it should be ${expected})`);
      else if (Math.abs(p.score - expected) > 1e-9) err(`${file}: score ${p.score} does not match its breakdown (${expected})`);
    }
  }
  if (p.testLink && !postSlugs.has(p.testLink)) err(`${file}: testLink "${p.testLink}" is not a Field Study`);
  if (p.photo && !fs.existsSync(path.join(root, "..", "public", p.photo))) err(`${file}: photo ${p.photo} not found in /public`);
  if (!p.name || !p.brand) err(`${file}: needs a name and a brand`);
  if (!Array.isArray(p.specs)) err(`${file}: specs must be a list (it can be empty)`);
  else
    for (const s of p.specs) {
      if (!s.label || !s.value) err(`${file}: every spec needs a label and a value`);
      if (s.source !== undefined && !/^https?:\/\//.test(s.source)) err(`${file}: spec "${s.label}" source must be a URL`);
    }
  if (p.specsCheckedOn !== undefined && !ISO.test(p.specsCheckedOn)) err(`${file}: specsCheckedOn must be YYYY-MM-DD`);
  if (p.makerUrl !== undefined && !/^https?:\/\//.test(p.makerUrl)) err(`${file}: makerUrl must be a URL`);
  for (const src of p.sources ?? [])
    if (!src.title || !/^https?:\/\//.test(src.url ?? "")) err(`${file}: every source needs a title and a URL`);
  if (p.models !== undefined && !Array.isArray(p.models)) err(`${file}: models must be a list`);
  scanBannedKeys(p, file);
}

// Pros
const proSlugs = new Set();
for (const { file, data: p } of readDir("pros")) {
  if (!SLUG.test(p.slug ?? "")) err(`${file}: bad slug`);
  if (proSlugs.has(p.slug)) err(`${file}: slug "${p.slug}" is used twice`);
  proSlugs.add(p.slug);
  for (const key of ["businessName", "city", "phone", "description"])
    if (typeof p[key] !== "string" || !p[key].trim()) err(`${file}: missing "${key}"`);
  if (p.verifiedDate != null && !ISO.test(p.verifiedDate)) err(`${file}: verifiedDate must be YYYY-MM-DD or null`);
  for (const ph of p.photos ?? [])
    if (!fs.existsSync(path.join(root, "..", "public", ph))) err(`${file}: photo ${ph} not found in /public`);
  for (const c of p.categories ?? []) if (!catBySlug.has(c)) err(`${file}: category "${c}" does not exist`);
  if (!["mobile", "shop", "both"].includes(p.type)) err(`${file}: type must be mobile, shop or both`);
  if (p.rating && !p.rating.source) err(`${file}: a rating needs a named source`);
  scanBannedKeys(p, file);
}

// Home diagram and featured list
const diagram = readJson("boat-diagram.json");
if (diagram.hotspots.length !== 15) warn(`boat-diagram.json has ${diagram.hotspots.length} hotspots (plan says 15).`);
for (const h of diagram.hotspots) if (!catBySlug.has(h.category)) err(`boat-diagram hotspot ${h.number}: category "${h.category}" does not exist`);
// Tabs: every hotspot sits in exactly one tab, and each tab uses a known icon.
const zoneIcons = ["propeller", "drop", "battery", "antenna", "lifebuoy", "sparkle"];
const hotspotNumbers = new Set(diagram.hotspots.map((h) => h.number));
const zoneOf = new Map();
if (!Array.isArray(diagram.zones) || diagram.zones.length === 0) err("boat-diagram.json needs a zones list (the tabs above the boat)");
for (const z of diagram.zones ?? []) {
  if (!z.slug || !z.label) err(`boat-diagram zone ${JSON.stringify(z.label ?? z.slug)}: needs a slug and a label`);
  if (!zoneIcons.includes(z.icon)) err(`boat-diagram zone "${z.slug}": icon must be one of ${zoneIcons.join(", ")}`);
  if (!Array.isArray(z.hotspots) || z.hotspots.length === 0) err(`boat-diagram zone "${z.slug}": needs at least one hotspot`);
  for (const n of z.hotspots ?? []) {
    if (!hotspotNumbers.has(n)) err(`boat-diagram zone "${z.slug}": hotspot ${n} does not exist`);
    else if (zoneOf.has(n)) err(`boat-diagram hotspot ${n} is in two zones ("${zoneOf.get(n)}" and "${z.slug}")`);
    else zoneOf.set(n, z.slug);
  }
}
for (const n of hotspotNumbers) if (!zoneOf.has(n)) err(`boat-diagram hotspot ${n} is in no zone, so it would never show`);
// Home photos: a path that is set must point at a file in /public.
const publicDir = path.join(root, "..", "public");
const home = readJson("home.json");
const photoRefs = [
  ["home.json heroPhoto", home.heroPhoto],
  ["home.json heroVideo", home.heroVideo],
  ["home.json heroVideoSmall", home.heroVideoSmall],
  ["home.json heroVideoWebm", home.heroVideoWebm],
  ["home.json heroVideoSmallWebm", home.heroVideoSmallWebm],
  ["home.json heroPoster", home.heroPoster],
  ["boat-diagram.json photo", diagram.photo],
  ...categories.map((c) => [`categories.json ${c.slug} photo`, c.photo]),
];
if (home.heroVideo && !home.heroPoster) err("home.json: heroVideo needs a heroPoster (the first frame, shown until the video plays)");
for (const [file, photo] of photoRefs) {
  if (photo && !fs.existsSync(path.join(publicDir, photo))) err(`${file}: "${photo}" is not in /public`);
}
// Brands: one entry per maker, matched to products by name. Facts need sources.
const brands = fs.existsSync(path.join(root, "brands.json")) ? readJson("brands.json") : [];
const brandNames = new Set();
const brandSlugs = new Set();
for (const b of brands) {
  const where = `brands.json "${b.name}"`;
  scanBannedKeys(b, where);
  if (!b.name) err(`brands.json: an entry has no name`);
  if (brandNames.has(b.name)) err(`${where}: listed twice`);
  brandNames.add(b.name);
  if (!SLUG.test(b.slug ?? "")) err(`${where}: bad slug`);
  if (brandSlugs.has(b.slug)) err(`${where}: duplicate slug "${b.slug}"`);
  brandSlugs.add(b.slug);
  if (b.logo && !fs.existsSync(path.join(root, "..", "public", b.logo))) err(`${where}: logo ${b.logo} not found in /public`);
  if (b.logoOn !== undefined && b.logoOn !== "light" && b.logoOn !== "dark") err(`${where}: logoOn must be "light" or "dark"`);
  const hasFacts = b.about || b.founded || b.headquarters || b.parent;
  if (hasFacts && !(Array.isArray(b.sources) && b.sources.length > 0)) err(`${where}: about, founded, headquarters and parent need sources`);
  for (const src of b.sources ?? []) if (!/^https?:\/\//.test(src.url ?? "")) err(`${where}: every source needs a URL`);
  if (b.checkedOn !== undefined && !ISO.test(b.checkedOn)) err(`${where}: checkedOn must be YYYY-MM-DD`);
  if (b.theme !== undefined) err(`${where}: themes live in content/themes/${b.slug}.json, not in brands.json`);
}
// One theme file per maker (content/themes/<slug>.json), so parallel sessions never edit the same file.
for (const { file, data } of readDir("themes")) {
  const slug = path.basename(file, ".json");
  if (!brandSlugs.has(slug)) err(`${file}: no brand in brands.json has the slug "${slug}"`);
  checkTheme(data, file, slug);
}

// Brand themes (docs/brand-themes-plan.md): the product page band in the maker's colours.
// Text on the band must reach 4.5:1; an accent under 3:1 may only be used for stripes, never text.
function checkTheme(t, where, slug) {
  const HEX = /^#[0-9a-f]{6}$/;
  if (!t || typeof t !== "object") return err(`${where}: theme must be an object`);
  for (const k of ["band", "accent"]) if (!HEX.test(t[k] ?? "")) err(`${where}: theme.${k} must be a lowercase #rrggbb colour`);
  if (t.ink !== "#ffffff" && t.ink !== "#0c1e24") err(`${where}: theme.ink must be "#ffffff" or "#0c1e24"`);
  if (!["sans", "condensed", "geometric", "grotesk", "serif", "tech"].includes(t.type)) err(`${where}: theme.type "${t.type}" is not one of sans, condensed, geometric, grotesk, serif, tech`);
  if (t.case !== "upper" && t.case !== "none") err(`${where}: theme.case must be "upper" or "none"`);
  if (!ISO.test(t.checkedOn ?? "")) err(`${where}: theme.checkedOn must be YYYY-MM-DD`);
  if (t.source !== "site" && t.source !== "logo") err(`${where}: theme.source must be "site" or "logo"`);
  if (t.logo !== "as-is" && t.logo !== "white") err(`${where}: theme.logo must be "as-is" or "white"`);
  if (t.logoFile !== undefined && !fs.existsSync(path.join(publicDir, t.logoFile))) err(`${where}: theme.logoFile ${t.logoFile} not found in /public`);
  if (t.glow !== undefined && !HEX.test(t.glow)) err(`${where}: theme.glow must be a lowercase #rrggbb colour`);
  if (t.glow === undefined && HEX.test(t.accent ?? "")) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(t.accent.slice(i, i + 2), 16));
    if (Math.max(r, g, b) - Math.min(r, g, b) < 24) warn(`${where}: the accent is grey, white or black, so its glow will be weak; add theme.glow`);
  }
  if (t.motif !== undefined) {
    const m = t.motif;
    const FAMILIES = ["custom", "contours", "grid", "speed", "sonar", "waves", "weave"];
    if (m.family === "custom" && !fs.existsSync(path.join(root, "..", "scripts", "motifs", `${slug}.mjs`))) err(`${where}: motif family "custom" needs scripts/motifs/${slug}.mjs`);
    if (!FAMILIES.includes(m.family)) err(`${where}: theme.motif.family must be one of ${FAMILIES.join(", ")}`);
    if (!Number.isInteger(m.seed)) err(`${where}: theme.motif.seed must be a whole number`);
    if (m.opacity !== undefined && !(m.opacity >= 0.08 && m.opacity <= 0.24)) err(`${where}: theme.motif.opacity must be 0.08 to 0.24`);
    if (m.density !== undefined && !(m.density >= 0.5 && m.density <= 2)) err(`${where}: theme.motif.density must be 0.5 to 2`);
    const svg = path.join(publicDir, "themes", `${slug}.svg`);
    if (!fs.existsSync(svg)) err(`${where}: motif file public/themes/${slug}.svg is missing; run node scripts/make-motif.mjs ${slug}`);
    else if (fs.statSync(svg).size > 30 * 1024) err(`${where}: public/themes/${slug}.svg is over 30 KB; use a lower density`);
  }
  if (t.design !== undefined) {
    const d = t.design;
    const oneOf = (k, list) => d[k] !== undefined && !list.includes(d[k]) && err(`${where}: theme.design.${k} must be one of ${list.join(", ")}`);
    oneOf("edge", ["glow-line", "double", "wave", "angle"]);
    oneOf("rule", ["bar", "dots", "double", "slash"]);
    oneOf("panel", ["glass", "outline", "top-edge"]);
    oneOf("motifPlace", ["fade", "full", "header", "side"]);
    if (d.radius !== undefined && !(d.radius >= 0 && d.radius <= 24)) err(`${where}: theme.design.radius must be 0 to 24`);
    if (d.glows !== undefined) {
      if (!Array.isArray(d.glows) || d.glows.length > 5) err(`${where}: theme.design.glows must be a list of up to 5`);
      else for (const g of d.glows) if (![g.x, g.y, g.size, g.strength].every((v) => typeof v === "number") || g.strength < 0 || g.strength > 60) err(`${where}: each glow needs numbers x, y, size and strength (0 to 60)`);
    }
    const knownD = new Set(["glows", "headerGlow", "edge", "rule", "panel", "radius", "motifPlace"]);
    for (const k of Object.keys(d)) if (!knownD.has(k)) err(`${where}: theme.design has an unknown field "${k}"`);
  }
  const known = new Set(["band", "ink", "accent", "type", "case", "checkedOn", "source", "logo", "logoFile", "glow", "motif", "design"]);
  for (const k of Object.keys(t)) if (!known.has(k)) err(`${where}: theme has an unknown field "${k}"`);
  if (HEX.test(t.band ?? "") && (t.ink === "#ffffff" || t.ink === "#0c1e24")) {
    const ratio = contrast(t.ink, t.band);
    if (ratio < 4.5) err(`${where}: theme.ink on theme.band is ${ratio.toFixed(2)}:1; it needs at least 4.5:1`);
  }
}

/** WCAG 2 contrast ratio of two #rrggbb colours. */
function contrast(a, b) {
  const lum = (hex) => {
    const [r, g, b2] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b2;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
for (const { file, data: p } of products)
  if (p.brand && brands.length > 0 && !brandNames.has(p.brand)) warn(`${file}: brand "${p.brand}" has no entry in brands.json`);

const featured = readJson("featured.json");
for (const i of featured.items) if (!catBySlug.has(i.category)) err(`featured.json: category "${i.category}" does not exist`);
const problems = readJson("problems.json");
if (!Array.isArray(problems)) err("problems.json must be a list of { problem, category }");
else
  for (const [n, p] of problems.entries()) {
    if (!p.problem) err(`problems.json item ${n + 1}: missing "problem"`);
    if (!catBySlug.has(p.category)) err(`problems.json item ${n + 1}: category "${p.category}" does not exist`);
  }

// Ask guides: owner-reviewed advice that feeds the search answers.
const isText = (v) => typeof v === "string" && v.trim() !== "";
const textList = (v) => Array.isArray(v) && v.length > 0 && v.every(isText);
let problemGuideCount = 0;
if (fs.existsSync(path.join(root, "problem-guides.json"))) {
  const guides = readJson("problem-guides.json");
  if (!Array.isArray(guides)) err("problem-guides.json must be a list");
  else {
    problemGuideCount = guides.length;
    const guideSlugs = new Set();
    for (const [n, g] of guides.entries()) {
      const where = `problem-guides.json ${g.slug ?? `item ${n + 1}`}`;
      if (!SLUG.test(g.slug ?? "")) err(`${where}: bad slug`);
      if (guideSlugs.has(g.slug)) err(`${where}: slug is used twice`);
      guideSlugs.add(g.slug);
      if (!isText(g.title)) err(`${where}: missing "title"`);
      if (!textList(g.phrases)) err(`${where}: "phrases" must be a non-empty list of text`);
      if (!textList(g.causes)) err(`${where}: "causes" must be a non-empty list of text`);
      if (!Array.isArray(g.steps) || g.steps.length === 0) err(`${where}: needs at least one step`);
      else
        for (const [i, s] of g.steps.entries()) {
          if (!isText(s.text)) err(`${where}: step ${i + 1} needs "text"`);
          if (!Array.isArray(s.categories)) err(`${where}: step ${i + 1} "categories" must be a list (it can be empty)`);
          else for (const c of s.categories) if (!catBySlug.has(c)) err(`${where}: step ${i + 1} category "${c}" does not exist`);
        }
      if (!["diy", "pro", "safety"].includes(g.level)) err(`${where}: level must be diy, pro or safety`);
      if ((g.level === "pro" || g.level === "safety") && !isText(g.pro)) err(`${where}: level "${g.level}" needs "pro" (who to hire)`);
      if (g.pro !== undefined && !isText(g.pro)) err(`${where}: "pro" must be text`);
      for (const k of ["notFixedBy", "notCovered"])
        if (g[k] !== undefined && !textList(g[k])) err(`${where}: "${k}" must be a non-empty list of text`);
      scanBannedKeys(g, where);
    }
  }
}
let categoryGuideCount = 0;
if (fs.existsSync(path.join(root, "category-guides.json"))) {
  const guides = readJson("category-guides.json");
  if (!Array.isArray(guides)) err("category-guides.json must be a list");
  else {
    categoryGuideCount = guides.length;
    const covered = new Set();
    for (const [n, g] of guides.entries()) {
      const where = `category-guides.json ${g.category ?? `item ${n + 1}`}`;
      if (!catBySlug.has(g.category)) err(`${where}: category "${g.category}" does not exist`);
      if (covered.has(g.category)) err(`${where}: category has two guides`);
      covered.add(g.category);
      if (!isText(g.fixes)) err(`${where}: missing "fixes"`);
      if (!isText(g.chooseBy)) err(`${where}: missing "chooseBy"`);
      if (g.doesntFix !== undefined && !isText(g.doesntFix)) err(`${where}: "doesntFix" must be text`);
      scanBannedKeys(g, where);
    }
    for (const c of categories) if (!covered.has(c.slug)) err(`category-guides.json: no guide for category "${c.slug}"`);
  }
}

for (const w of warnings) console.warn(`warning: ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`error: ${e}`);
  console.error(`\n${errors.length} content error(s).`);
  process.exit(1);
}
console.log(
  `Content OK: ${departments.length} departments, ${categories.length} categories, ${products.length} products, ${brands.length} brands, ${posts.length} Field Studies, ${problemGuideCount} problem guides, ${categoryGuideCount} category guides.`
);
