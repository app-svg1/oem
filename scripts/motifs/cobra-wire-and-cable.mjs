// Cobra Wire & Cable: marine wire. Bundles of parallel conductors running across the tile and turning
// corners at right angles like a wiring loom, plus cut ends showing stranded copper (a ring of strands
// around a centre strand). Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const runs = Math.max(2, Math.round(4 / density));
  for (let i = 0; i < runs; i++) {
    const y0 = (i + 0.5) * (T / runs);
    const n = 3 + Math.floor(rand() * 3);
    const step = (rand() < 0.5 ? -1 : 1) * (30 + rand() * 50);
    const xTurn = 120 + rand() * (T - 360);
    const len = 140 + rand() * 80;
    for (let k = 0; k < n; k++) {
      const off = k * 9;
      // Every run leaves and returns at the same height, so it meets its copy at the seam.
      const y = y0 + off;
      const xa = xTurn + off;
      const xb = xTurn + len - off;
      body += `<path d="M0 ${r(y)}L${r(xa)} ${r(y)}L${r(xa + Math.abs(step))} ${r(y + step)}L${r(xb - Math.abs(step) + 2 * off)} ${r(y + step)}L${r(xb + 2 * off)} ${r(y)}L${T} ${r(y)}"/>`;
    }
  }
  const ends = 7 + Math.floor(rand() * 4);
  for (let e = 0; e < ends; e++) {
    const x = rand() * T;
    const y = rand() * T;
    const R = 12 + rand() * 10;
    const ring = R < 16 ? 6 : 12;
    body += wrap(x, y, R + 8, (dx, dy) => {
      const cx = x + dx;
      const cy = y + dy;
      let s = `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(R + 6)}"/>`;
      const sr = R * 0.22;
      s += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(sr)}"/>`;
      for (let k = 0; k < ring; k++) {
        const a = (k / ring) * Math.PI * 2;
        const rr = ring === 6 ? sr * 2 : R - sr;
        s += `<circle cx="${r(cx + Math.cos(a) * rr)}" cy="${r(cy + Math.sin(a) * rr)}" r="${r(sr)}"/>`;
      }
      return s;
    });
  }
  return { body, stroke: 1.1 };
}
