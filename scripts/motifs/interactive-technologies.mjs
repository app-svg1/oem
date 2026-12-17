// Interactive Technologies: a circuit board for its programmable switches. Traces that run straight and
// turn at 45 degrees, ending in round pads, with a few chip outlines. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const traces = Math.round(26 / density);
  const dirs = [[1, 0], [0.7071, 0.7071], [0, 1], [-0.7071, 0.7071], [-1, 0], [-0.7071, -0.7071], [0, -1], [0.7071, -0.7071]];
  for (let t = 0; t < traces; t++) {
    const x = Math.round((rand() * T) / 15) * 15;
    const y = Math.round((rand() * T) / 15) * 15;
    let d = Math.floor(rand() * 4) * 2;
    const segs = 2 + Math.floor(rand() * 3);
    const pts = [[0, 0]];
    for (let s = 0; s < segs; s++) {
      const len = 30 + rand() * 90;
      const [px, py] = pts[pts.length - 1];
      pts.push([px + dirs[d][0] * len, py + dirs[d][1] * len]);
      d = (d + (rand() < 0.5 ? 1 : 7)) % 8;
    }
    const reach = pts.reduce((m, [a, b]) => Math.max(m, Math.hypot(a, b)), 0) + 10;
    body += wrap(x, y, reach, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      const p = pts.map(([a, b]) => `${r(X + a)} ${r(Y + b)}`);
      const [ex, ey] = pts[pts.length - 1];
      return `<path d="M${p.join("L")}"/><circle cx="${r(X)}" cy="${r(Y)}" r="4.5"/><circle cx="${r(X + ex)}" cy="${r(Y + ey)}" r="6"/><circle cx="${r(X + ex)}" cy="${r(Y + ey)}" r="2"/>`;
    });
  }
  const chips = Math.round(4 / density);
  for (let c = 0; c < chips; c++) {
    const x = rand() * T, y = rand() * T;
    const w = 50 + rand() * 40, hgt = 30 + rand() * 30;
    const pins = Math.floor(w / 12);
    body += wrap(x, y, w + 20, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      let out = `<rect x="${r(X)}" y="${r(Y)}" width="${r(w)}" height="${r(hgt)}" rx="3"/>`;
      for (let i = 1; i < pins; i++) {
        const px = X + (i * w) / pins;
        out += `<path d="M${r(px)} ${r(Y)}v-9M${r(px)} ${r(Y + hgt)}v9"/>`;
      }
      return out;
    });
  }
  return { body, stroke: 1.6 };
}
