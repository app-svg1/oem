// Performance Metals: billet parts cut on a CNC mill. Toolpath drawings: pockets cleared by nested
// offset loops, zig-zag facing passes, and drill-point crosses. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const pockets = Math.round(6 / density);
  for (let p = 0; p < pockets; p++) {
    const x = rand() * T, y = rand() * T;
    const w = 90 + rand() * 120, ht = 60 + rand() * 90;
    const loops = 4 + Math.floor(rand() * 4);
    body += wrap(x, y, w + ht, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      let out = "";
      for (let l = 0; l < loops; l++) {
        const o = l * 9;
        if (w - 2 * o < 12 || ht - 2 * o < 12) break;
        out += `<rect x="${r(X + o)}" y="${r(Y + o)}" width="${r(w - 2 * o)}" height="${r(ht - 2 * o)}" rx="${r(Math.max(3, 18 - o))}"/>`;
      }
      return out;
    });
  }
  const faces = Math.round(4 / density);
  for (let f = 0; f < faces; f++) {
    const x = rand() * T, y = rand() * T, w = 120 + rand() * 100, passes = 5 + Math.floor(rand() * 4);
    body += wrap(x, y, w + passes * 12, (dx, dy) => {
      let d = `M${r(x + dx)} ${r(y + dy)}`;
      for (let i = 0; i < passes; i++) d += `h${i % 2 ? -w : w}v12`;
      return `<path d="${d}"/>`;
    });
  }
  const drills = Math.round(12 / density);
  for (let k = 0; k < drills; k++) {
    const x = rand() * T, y = rand() * T;
    body += wrap(x, y, 14, (dx, dy) => `<circle cx="${r(x + dx)}" cy="${r(y + dy)}" r="7"/><path d="M${r(x + dx - 12)} ${r(y + dy)}h24M${r(x + dx)} ${r(y + dy - 12)}v24"/>`);
  }
  return { body, stroke: 1 };
}
