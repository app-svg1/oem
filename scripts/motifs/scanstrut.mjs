// Scanstrut: radar and antenna mounts. Fans of radar beam arcs spreading from small mount points, with
// dashed bearing lines. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const mounts = Math.round(6 / density);
  for (let m = 0; m < mounts; m++) {
    const x = rand() * T, y = rand() * T;
    const dir = rand() * 6.28, half = 0.35 + rand() * 0.35, rings = 4 + Math.floor(rand() * 3), step = 20 + rand() * 10;
    body += wrap(x, y, rings * step + 30, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      let out = `<rect x="${r(X - 6)}" y="${r(Y - 6)}" width="12" height="12" rx="2"/>`;
      for (let k = 1; k <= rings; k++) {
        const R = k * step + 8;
        const a0 = dir - half, a1 = dir + half;
        out += `<path d="M${r(X + Math.cos(a0) * R)} ${r(Y + Math.sin(a0) * R)}A${r(R)} ${r(R)} 0 0 1 ${r(X + Math.cos(a1) * R)} ${r(Y + Math.sin(a1) * R)}"/>`;
      }
      const L = rings * step + 26;
      out += `<path stroke-dasharray="3 6" d="M${r(X)} ${r(Y)}L${r(X + Math.cos(dir) * L)} ${r(Y + Math.sin(dir) * L)}"/>`;
      return out;
    });
  }
  return { body, stroke: 1.3 };
}
