// RUPES: the random-orbit path. Each loop traces the path a point on a dual-action pad follows as it
// spins and orbits at once (an epicycle), so the tile fills with overlapping looped rosettes. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, simplify, pathOf } = h;
  let body = "";
  const n = Math.round(8 / density);
  for (let i = 0; i < n; i++) {
    const x = rand() * T;
    const y = rand() * T;
    const R = 60 + rand() * 50;
    const e = R * (0.3 + rand() * 0.15);
    const k = 5 + Math.floor(rand() * 4);
    const a0 = rand() * Math.PI * 2;
    body += wrap(x, y, R + e + 4, (dx, dy) => {
      const pts = [];
      for (let s = 0; s <= 360; s++) {
        const t = (s / 360) * Math.PI * 2;
        pts.push([x + dx + Math.cos(t + a0) * R + Math.cos(k * t) * e, y + dy + Math.sin(t + a0) * R + -Math.sin(k * t) * e]);
      }
      return pathOf(simplify(pts, 0.6));
    });
  }
  return { body, stroke: 1 };
}
