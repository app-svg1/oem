// Michigan Wheel (propellers): propellers drawn as engineering outlines, seen from astern. Hub circles with
// three, four or five swept blades, turned at different angles, plus a faint pitch circle around each.
// Our own drawing; nothing from the maker's emblem.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const props = Math.max(4, Math.round(7 / density));
  const placed = [];
  for (let tries = 0; placed.length < props && tries < 400; tries++) {
    const x = rand() * T;
    const y = rand() * T;
    const R = 50 + rand() * 50;
    const ok = placed.every((p) => {
      const ddx = Math.min(Math.abs(p.x - x), T - Math.abs(p.x - x));
      const ddy = Math.min(Math.abs(p.y - y), T - Math.abs(p.y - y));
      return Math.hypot(ddx, ddy) > p.R + R + 40;
    });
    if (ok) placed.push({ x, y, R });
  }
  for (const { x, y, R } of placed) {
    const blades = 3 + Math.floor(rand() * 3);
    const rot = rand() * Math.PI * 2;
    body += wrap(x, y, R + 16, (dx, dy) => {
      const cx = x + dx;
      const cy = y + dy;
      const hub = R * 0.2;
      let s = `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(hub)}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${r(R + 10)}" stroke-dasharray="3 9"/>`;
      let d = "";
      for (let b = 0; b < blades; b++) {
        const a = rot + (b / blades) * Math.PI * 2;
        const w = (Math.PI * 2) / blades / 2.4;
        const p0 = [cx + Math.cos(a - w * 0.6) * hub, cy + Math.sin(a - w * 0.6) * hub];
        const p3 = [cx + Math.cos(a + w * 0.6) * hub, cy + Math.sin(a + w * 0.6) * hub];
        const tip = [cx + Math.cos(a + w * 0.95) * R, cy + Math.sin(a + w * 0.95) * R];
        const c1 = [cx + Math.cos(a - w * 0.5) * R * 1.05, cy + Math.sin(a - w * 0.5) * R * 1.05];
        const c2 = [cx + Math.cos(a + w * 0.7) * R * 0.45, cy + Math.sin(a + w * 0.7) * R * 0.45];
        d += `M${r(p0[0])} ${r(p0[1])}Q${r(c1[0])} ${r(c1[1])} ${r(tip[0])} ${r(tip[1])}Q${r(c2[0])} ${r(c2[1])} ${r(p3[0])} ${r(p3[1])}`;
      }
      s += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(hub * 0.45)}"/>`;
      return s + `<path d="${d}"/>`;
    });
  }
  return { body, stroke: 1.2 };
}
