// Dr. Beasley's: a detailing lab. Small molecule diagrams (hexagon rings joined by bonds, with a
// few atoms off the ring), like the structure sketches in a chemist's notebook. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const mols = Math.round(18 / density);
  const hex = (X, Y, s, rot) => {
    let d = "";
    for (let k = 0; k <= 6; k++) {
      const a = rot + (k * Math.PI) / 3;
      d += `${k ? "L" : "M"}${r(X + Math.cos(a) * s)} ${r(Y + Math.sin(a) * s)}`;
    }
    return d;
  };
  for (let m = 0; m < mols; m++) {
    const x = rand() * T, y = rand() * T;
    const s = 16 + rand() * 10;
    const rot = rand() * Math.PI;
    const rings = 1 + Math.floor(rand() * 3);
    const tails = Array.from({ length: 2 + Math.floor(rand() * 2) }, () => [Math.floor(rand() * 6), rand() < 0.5]);
    body += wrap(x, y, s * 6, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      let d = "";
      const step = s * Math.sqrt(3);
      for (let k = 0; k < rings; k++) d += hex(X + Math.cos(rot + Math.PI / 6) * step * k, Y + Math.sin(rot + Math.PI / 6) * step * k, s, rot);
      let out = `<path d="${d}"/>`;
      // the inner bond line on the first ring
      out += `<circle cx="${r(X)}" cy="${r(Y)}" r="${r(s * 0.55)}"/>`;
      for (const [v, dbl] of tails) {
        const a = rot + (v * Math.PI) / 3;
        const ax = X + Math.cos(a) * s, ay = Y + Math.sin(a) * s;
        const bx = X + Math.cos(a) * s * 2.1, by = Y + Math.sin(a) * s * 2.1;
        out += `<path d="M${r(ax)} ${r(ay)}L${r(bx)} ${r(by)}"/><circle cx="${r(bx)}" cy="${r(by)}" r="${r(s * 0.22)}"/>`;
        if (dbl) out += `<path d="M${r(ax + Math.sin(a) * 4)} ${r(ay - Math.cos(a) * 4)}L${r(bx + Math.sin(a) * 4)} ${r(by - Math.cos(a) * 4)}"/>`;
      }
      return out;
    });
  }
  return { body, stroke: 1.1 };
}
