// Star brite: boat care since 1973. A navigator's star chart: small constellations of stars joined by
// fine lines, with faint declination arcs behind. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  for (let k = 1; k <= 3; k++) body += `<circle stroke-dasharray="1 7" cx="${T / 2}" cy="${T / 2}" r="${r(k * 140)}"/>`;
  const groups = Math.round(9 / density);
  for (let g = 0; g < groups; g++) {
    const x = rand() * T;
    const y = rand() * T;
    const n = 4 + Math.floor(rand() * 4);
    const pts = [[0, 0]];
    for (let i = 1; i < n; i++) {
      const [px, py] = pts[i - 1];
      const a = rand() * Math.PI * 2;
      const d = 30 + rand() * 45;
      pts.push([px + Math.cos(a) * d, py + Math.sin(a) * d]);
    }
    const sizes = pts.map(() => 2 + Math.pow(rand(), 2) * 6);
    body += wrap(x, y, 260, (dx, dy) => {
      let out = `<path stroke-width="0.6" d="${pts.map(([px, py], i) => `${i ? "L" : "M"}${r(x + dx + px)} ${r(y + dy + py)}`).join("")}"/>`;
      pts.forEach(([px, py], i) => {
        const s = sizes[i];
        const X = x + dx + px;
        const Y = y + dy + py;
        out += `<path stroke-width="1.4" d="M${r(X - s)} ${r(Y)}H${r(X + s)}M${r(X)} ${r(Y - s)}V${r(Y + s)}"/>`;
      });
      return out;
    });
  }
  for (let i = 0; i < 70; i++) {
    const x = rand() * T;
    const y = rand() * T;
    body += `<circle cx="${r(x)}" cy="${r(y)}" r="0.8"/>`;
  }
  return { body, stroke: 1 };
}
