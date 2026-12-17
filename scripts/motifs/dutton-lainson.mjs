// Dutton-Lainson: the inside of a trailer winch. Spur gears meshing in pairs, a ratchet wheel with its
// pawl, and the strap wound on a spool, drawn like an old engineering plate. Our own drawing.
function gear(cx, cy, R, teeth, rot, r) {
  const pts = [];
  const tH = R * 0.12;
  for (let i = 0; i < teeth; i++) {
    const a = rot + (i / teeth) * Math.PI * 2;
    const s = (Math.PI * 2) / teeth;
    for (const [f, rr] of [[0, R], [0.18, R + tH], [0.5, R + tH], [0.68, R]]) {
      const aa = a + f * s;
      pts.push(`${r(cx + Math.cos(aa) * rr)} ${r(cy + Math.sin(aa) * rr)}`);
    }
  }
  return `<path d="M${pts.join("L")}Z"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${r(R * 0.25)}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${r(R * 0.62)}" stroke-dasharray="2 6"/>`;
}
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const n = Math.round(8 / density);
  for (let i = 0; i < n; i++) {
    const x = rand() * T;
    const y = rand() * T;
    const R1 = 50 + rand() * 30;
    const R2 = R1 * (0.45 + rand() * 0.2);
    const a = rand() * Math.PI * 2;
    const t1 = Math.round(R1 / 5);
    const t2 = Math.round(R2 / 5);
    body += wrap(x, y, R1 + R2 + 40, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      const d = R1 + R2 + R1 * 0.12;
      return gear(X, Y, R1, t1, a, r) + gear(X + Math.cos(a) * d, Y + Math.sin(a) * d, R2, t2, a * 1.7, r);
    });
  }
  // strap spools: a drum with the strap wound round it and running off
  for (let i = 0; i < 3; i++) {
    const x = rand() * T;
    const y = rand() * T;
    body += wrap(x, y, 260, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      let out = "";
      for (let k = 0; k < 4; k++) out += `<circle cx="${r(X)}" cy="${r(Y)}" r="${r(22 + k * 6)}"/>`;
      out += `<path d="M${r(X + 40)} ${r(Y)}L${r(X + 240)} ${r(Y + 70)}M${r(X + 40)} ${r(Y + 12)}L${r(X + 236)} ${r(Y + 82)}"/>`;
      return out;
    });
  }
  return { body, stroke: 1 };
}
