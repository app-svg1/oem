// Flitz: metal polish for chrome and brass. Fine polishing swirls (arcs left by a buffing pad) with a
// few four-point glints where the metal catches the light. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const swirls = Math.round(9 / density);
  for (let s = 0; s < swirls; s++) {
    const x = rand() * T;
    const y = rand() * T;
    const R = 50 + rand() * 70;
    body += wrap(x, y, R + 30, (dx, dy) => {
      let out = "";
      const arcs = 7 + Math.floor(rand() * 5);
      for (let k = 0; k < arcs; k++) {
        const rr = R * (0.35 + k / arcs * 0.65);
        const a0 = rand() * Math.PI * 2;
        const a1 = a0 + 0.8 + rand() * 1.6;
        out += `<path d="M${r(x + dx + Math.cos(a0) * rr)} ${r(y + dy + Math.sin(a0) * rr)}A${r(rr)} ${r(rr)} 0 0 1 ${r(x + dx + Math.cos(a1) * rr)} ${r(y + dy + Math.sin(a1) * rr)}"/>`;
      }
      return out;
    });
  }
  const glints = Math.round(12 / density);
  for (let g = 0; g < glints; g++) {
    const x = rand() * T;
    const y = rand() * T;
    const L = 10 + rand() * 18;
    const q = L * 0.16;
    body += wrap(x, y, L, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      return `<path stroke-width="1.4" d="M${r(X)} ${r(Y - L)}Q${r(X + q)} ${r(Y - q)} ${r(X + L)} ${r(Y)}Q${r(X + q)} ${r(Y + q)} ${r(X)} ${r(Y + L)}Q${r(X - q)} ${r(Y + q)} ${r(X - L)} ${r(Y)}Q${r(X - q)} ${r(Y - q)} ${r(X)} ${r(Y - L)}Z"/>`;
    });
  }
  return { body, stroke: 0.8 };
}
