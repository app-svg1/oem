import fs from "node:fs";
import path from "node:path";

/**
 * Width ÷ height of a logo in /public, read from the file at build time (PNG header, or an SVG's
 * viewBox / width and height). Null when it can't be read. Used by maker-themed product pages to give
 * very wide logos more room, so the logo stays the biggest thing in the header.
 */
export function logoRatio(publicPath: string | null | undefined): number | null {
  if (!publicPath) return null;
  const file = path.join(process.cwd(), "public", publicPath);
  if (!fs.existsSync(file)) return null;
  try {
    if (file.endsWith(".png")) {
      const head = Buffer.alloc(24);
      const fd = fs.openSync(file, "r");
      fs.readSync(fd, head, 0, 24, 0);
      fs.closeSync(fd);
      const w = head.readUInt32BE(16);
      const h = head.readUInt32BE(20);
      return w > 0 && h > 0 ? w / h : null;
    }
    if (file.endsWith(".svg")) {
      const svg = fs.readFileSync(file, "utf8").slice(0, 4000);
      const tag = svg.match(/<svg\b[^>]*>/i)?.[0] ?? "";
      const vb = tag.match(/viewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
      if (vb) return Number(vb[1]) / Number(vb[2]);
      const w = tag.match(/\bwidth\s*=\s*["']([\d.]+)/i);
      const h = tag.match(/\bheight\s*=\s*["']([\d.]+)/i);
      if (w && h) return Number(w[1]) / Number(h[1]);
    }
  } catch {
    return null;
  }
  return null;
}
