// Sea Shield Marine: zinc and aluminium anodes. Field lines of the protective current flowing from an
// anode to the metal it guards (dipole lines between two points), with the anode bolt plate. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const pairs = Math.round(8 / density);
  for (let p = 0; p < pairs; p++) {
    const x = rand() * T;
    const y = rand() * T;
    const s = 70 + rand() * 50; // half distance between anode and hull point
    const rot = rand() * Math.PI;
    const c = Math.cos(rot);
    const sn = Math.sin(rot);
    body += wrap(x, y, s * 2.4, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      const P = (u, v) => `${r(X + u * c - v * sn)} ${r(Y + u * sn + v * c)}`;
      let out = "";
      // dipole field lines: circles through both poles, centred on the perpendicular bisector
      for (const k of [0.35, 0.8, 1.5]) {
        for (const side of [-1, 1]) {
          const cy = side * s * k;
          const R = Math.hypot(s, cy);
          out += `<path d="M${P(-s, 0)}A${r(R)} ${r(R)} 0 ${k < 1 ? 0 : 0} ${side > 0 ? 0 : 1} ${P(s, 0)}"/>`;
        }
      }
      out += `<path d="M${P(-s, 0)}L${P(s, 0)}"/>`;
      // anode: a rounded teardrop plate with two bolt holes
      out += `<ellipse cx="${P(-s, 0).split(" ")[0]}" cy="${P(-s, 0).split(" ")[1]}" rx="14" ry="14"/>`;
      out += `<circle cx="${P(s, 0).split(" ")[0]}" cy="${P(s, 0).split(" ")[1]}" r="5"/>`;
      return out;
    });
  }
  return { body, stroke: 1 };
}
