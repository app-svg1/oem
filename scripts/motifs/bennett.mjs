// Bennett: a planing hull's wake for its trim tabs. Each wake is a pair of diverging arms with short
// transverse crests between them, the pattern a boat leaves running level and fast. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const wakes = Math.round(6 / density);
  const ang = -0.35;
  const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
  for (let w = 0; w < wakes; w++) {
    const x = rand() * T, y = rand() * T;
    const len = 170 + rand() * 160;
    const spread = 0.34;
    const crests = 4 + Math.floor(rand() * 4);
    body += wrap(x, y, len + 40, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      let out = "";
      for (const side of [1, -1]) {
        const ex = X - ux * len + nx * side * len * spread, ey = Y - uy * len + ny * side * len * spread;
        out += `<path d="M${r(X)} ${r(Y)}L${r(ex)} ${r(ey)}"/>`;
        for (let c = 1; c <= crests; c++) {
          const t = c / (crests + 1);
          const cx = X - ux * len * t + nx * side * len * spread * t * 0.55;
          const cy = Y - uy * len * t + ny * side * len * spread * t * 0.55;
          const cl = 10 + t * 22;
          out += `<path d="M${r(cx - ux * cl * 0.3 - nx * side * cl * 0.5)} ${r(cy - uy * cl * 0.3 - ny * side * cl * 0.5)}Q${r(cx + ux * 4)} ${r(cy + uy * 4)} ${r(cx - ux * cl * 0.3 + nx * side * cl * 0.5)} ${r(cy - uy * cl * 0.3 + ny * side * cl * 0.5)}"/>`;
        }
      }
      return out;
    });
  }
  return { body, stroke: 1.3 };
}
