// Gyeon (Aero-Marine line): water sheeting off a coated hull. Tall, narrow runoff trails that
// start straight, then wander and split as they run down, ending in small drops. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const trails = Math.round(26 / density);
  for (let t = 0; t < trails; t++) {
    const x = rand() * T, y = rand() * T;
    const len = 120 + rand() * 260;
    const pts = [];
    let px = x, py = y;
    const step = 18;
    for (let s = 0; s * step < len; s++) {
      pts.push([px, py]);
      py += step;
      px += s > 3 ? (rand() - 0.5) * 8 : 0;
    }
    const branch = rand() < 0.4 ? Math.floor(pts.length * (0.4 + rand() * 0.3)) : -1;
    body += wrap(x, y + len / 2, len, (dx, dy) => {
      let d = `M${r(pts[0][0] + dx)} ${r(pts[0][1] + dy)}`;
      for (const [a, b] of pts.slice(1)) d += `L${r(a + dx)} ${r(b + dy)}`;
      let out = `<path d="${d}"/>`;
      const [ex, ey] = pts[pts.length - 1];
      out += `<path d="M${r(ex + dx - 3)} ${r(ey + dy + 6)}Q${r(ex + dx)} ${r(ey + dy + 16)} ${r(ex + dx + 3)} ${r(ey + dy + 6)}"/>`;
      if (branch > 0) {
        const [bx, by] = pts[branch];
        out += `<path d="M${r(bx + dx)} ${r(by + dy)}q10 30 6 70"/>`;
      }
      return out;
    });
  }
  return { body, stroke: 1.1 };
}
