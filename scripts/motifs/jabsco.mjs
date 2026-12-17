// Jabsco: flexible-impeller pumps. Impeller rotors seen face-on (hub, shaft key and bent rubber vanes)
// set on a loose offset grid, each turned a different way, with short arcs showing the direction of turn.
// Our own drawing, mechanical and square-set to stand apart from Rule's soft water lines.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const cols = Math.max(2, Math.round(4 / density));
  const cell = T / cols;
  for (let j = 0; j < cols; j++) {
    for (let i = 0; i < cols; i++) {
      if (rand() < 0.25) continue;
      const x = i * cell + cell / 2 + (j % 2 ? cell / 2 : 0) + (rand() - 0.5) * cell * 0.2;
      const y = j * cell + cell / 2 + (rand() - 0.5) * cell * 0.2;
      const R = cell * (0.22 + rand() * 0.12);
      const hub = R * 0.32;
      const vanes = [6, 8, 10, 12][Math.floor(rand() * 4)];
      const rot = rand() * Math.PI * 2;
      const X = ((x % T) + T) % T;
      body += wrap(X, y, R + 30, (dx, dy) => {
        const cx = X + dx;
        const cy = y + dy;
        let s = `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(hub)}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${r(hub * 0.4)}"/>`;
        let d = "";
        for (let v = 0; v < vanes; v++) {
          const a = rot + (v / vanes) * Math.PI * 2;
          const p0 = [cx + Math.cos(a) * hub, cy + Math.sin(a) * hub];
          const mid = a + 0.18;
          const pm = [cx + Math.cos(mid) * (hub + R) * 0.55, cy + Math.sin(mid) * (hub + R) * 0.55];
          const tip = a + 0.42;
          const p1 = [cx + Math.cos(tip) * R, cy + Math.sin(tip) * R];
          d += `M${r(p0[0])} ${r(p0[1])}Q${r(pm[0])} ${r(pm[1])} ${r(p1[0])} ${r(p1[1])}`;
        }
        s += `<path d="${d}"/>`;
        const a0 = rot - 0.6;
        const a1 = rot + 0.9;
        const R2 = R + 16;
        s += `<path d="M${r(cx + Math.cos(a0) * R2)} ${r(cy + Math.sin(a0) * R2)}A${r(R2)} ${r(R2)} 0 0 1 ${r(cx + Math.cos(a1) * R2)} ${r(cy + Math.sin(a1) * R2)}"/>`;
        return s;
      });
    }
  }
  return { body, stroke: 1.3 };
}
