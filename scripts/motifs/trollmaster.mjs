// Trollmaster (wireless trolling motor control): signal arcs spreading from a handheld remote, and the
// dotted, gently curving path a boat holds while trolling, with small heading ticks along it.
// Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const paths = Math.max(3, Math.round(5 / density));
  for (let p = 0; p < paths; p++) {
    const y0 = (p + 0.5) * (T / paths);
    const a = 25 + rand() * 35;
    const ph = rand() * Math.PI * 2;
    let d = "";
    let ticks = "";
    for (let x = 0; x <= T; x += 10) {
      const y = y0 + a * Math.sin((2 * Math.PI * x) / T + ph);
      d += `${x === 0 ? "M" : "L"}${r(x)} ${r(y)}`;
      if (x % 90 === 0 && x < T) {
        const slope = ((a * 2 * Math.PI) / T) * Math.cos((2 * Math.PI * x) / T + ph);
        const n = Math.hypot(1, slope);
        ticks += `M${r(x - (slope / n) * 7)} ${r(y + (1 / n) * 7)}L${r(x + (slope / n) * 7)} ${r(y - (1 / n) * 7)}`;
      }
    }
    body += `<path d="${d}" stroke-dasharray="4 9"/><path d="${ticks}"/>`;
  }
  const remotes = 4 + Math.floor(rand() * 3);
  for (let i = 0; i < remotes; i++) {
    const x = rand() * T;
    const y = rand() * T;
    const dir = rand() * Math.PI * 2;
    const arcs = 3 + Math.floor(rand() * 3);
    body += wrap(x, y, 40 + arcs * 22, (dx, dy) => {
      let s = `<circle cx="${r(x + dx)}" cy="${r(y + dy)}" r="4"/>`;
      for (let k = 1; k <= arcs; k++) {
        const R = 14 + k * 20;
        const a0 = dir - 0.6;
        const a1 = dir + 0.6;
        s += `<path d="M${r(x + dx + Math.cos(a0) * R)} ${r(y + dy + Math.sin(a0) * R)}A${R} ${R} 0 0 1 ${r(x + dx + Math.cos(a1) * R)} ${r(y + dy + Math.sin(a1) * R)}"/>`;
      }
      return s;
    });
  }
  return { body, stroke: 1.2 };
}
