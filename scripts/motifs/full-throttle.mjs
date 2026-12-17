// Full Throttle: towables and family watersports. A tow boat's V-wake seen from above, with the
// curving track of a tube swinging across it on its rope. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const wakes = Math.round(6 / density);
  for (let i = 0; i < wakes; i++) {
    const x = rand() * T;
    const y = rand() * T;
    const L = 220 + rand() * 120;
    const spread = 0.34 + rand() * 0.1;
    const sw = 50 + rand() * 40;
    body += wrap(x, y, L + 40, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      let out = "";
      for (let k = 0; k < 4; k++) {
        const off = k * 16;
        out += `<path d="M${r(X - off)} ${r(Y)}L${r(X - L)} ${r(Y - L * spread - off * 0.6)}M${r(X - off)} ${r(Y)}L${r(X - L)} ${r(Y + L * spread + off * 0.6)}"/>`;
      }
      let d = `M${r(X - 30)} ${r(Y)}`;
      for (let t = 0; t <= 1.0001; t += 0.05) d += `L${r(X - 30 - t * L * 0.9)} ${r(Y + Math.sin(t * Math.PI * 2.5) * sw * t)}`;
      return out + `<path stroke-dasharray="10 6" d="${d}"/>`;
    });
  }
  return { body, stroke: 1.1 };
}
