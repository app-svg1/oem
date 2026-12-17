// FLEX: a rotary polisher at work. Rings of swirl marks spinning out from a few centres: broken arcs
// at different radii, the way a rotary pad leaves its trace on gelcoat, plus a pad outline at each centre.
// Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const n = Math.round(5 / density);
  for (let i = 0; i < n; i++) {
    const x = rand() * T;
    const y = rand() * T;
    const Rmax = 110 + rand() * 70;
    const arcs = [];
    for (let R = 44; R < Rmax; R += 9) arcs.push([R, rand() * Math.PI * 2, 0.5 + rand() * 1.4]);
    body += wrap(x, y, Rmax + 4, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      let out = `<circle cx="${r(X)}" cy="${r(Y)}" r="30"/><circle cx="${r(X)}" cy="${r(Y)}" r="6"/>`;
      for (const [R, a0, span] of arcs) {
        const a1 = a0 + span;
        const large = span > Math.PI ? 1 : 0;
        out += `<path d="M${r(X + Math.cos(a0) * R)} ${r(Y + Math.sin(a0) * R)}A${R} ${R} 0 ${large} 1 ${r(X + Math.cos(a1) * R)} ${r(Y + Math.sin(a1) * R)}"/>`;
      }
      return out;
    });
  }
  return { body, stroke: 1 };
}
