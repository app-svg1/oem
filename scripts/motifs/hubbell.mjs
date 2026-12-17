// Hubbell: shore power at the dock. Round twist-lock faces (three curved blade slots and a ground pin)
// joined by heavy cable runs that loop between them, like a marina's power layout. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const per = Math.max(2, Math.round(3 / density));
  const cell = T / per;
  const pts = [];
  for (let i = 0; i < per * per; i++) {
    const x = (i % per) * cell + cell / 2 + (rand() - 0.5) * cell * 0.4;
    const y = Math.floor(i / per) * cell + cell / 2 + (rand() - 0.5) * cell * 0.4;
    pts.push([x, y]);
    const R = 30 + rand() * 14;
    const rot = rand() * 120;
    body += wrap(x, y, R + 12, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      let out = `<circle cx="${r(X)}" cy="${r(Y)}" r="${r(R)}"/><circle cx="${r(X)}" cy="${r(Y)}" r="${r(R + 8)}"/>`;
      for (let k = 0; k < 3; k++) {
        const a0 = ((rot + k * 120) * Math.PI) / 180;
        const a1 = a0 + 0.55;
        const rr = R * 0.6;
        out += `<path d="M${r(X + Math.cos(a0) * rr)} ${r(Y + Math.sin(a0) * rr)}A${r(rr)} ${r(rr)} 0 0 1 ${r(X + Math.cos(a1) * rr)} ${r(Y + Math.sin(a1) * rr)}"/>`;
      }
      out += `<circle cx="${r(X)}" cy="${r(Y)}" r="3"/>`;
      return out;
    });
  }
  // cable runs: doubled lines with a lazy S between neighbouring inlets
  let d = "";
  // each inlet's cable drops and swings across to the inlet below it (wrapping round the tile)
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [bx, by] = pts[(i + per) % pts.length];
    const x2 = bx;
    const y2 = by + (i + per >= pts.length ? T : 0);
    for (const o of [-3, 3]) {
      const seg = (dy) => `M${r(x1 + o)} ${r(y1 + 50 + dy)}C${r(x1 + o + 90)} ${r(y1 + 150 + dy)} ${r(x2 + o - 90)} ${r(y2 - 150 + dy)} ${r(x2 + o)} ${r(y2 - 50 + dy)}`;
      d += seg(0) + (y2 > T ? seg(-T) : "");
    }
  }
  body += `<path d="${d}"/>`;
  return { body, stroke: 1.2 };
}
