// EDURA Marine: the woven fibre inside its composite boatbuilding panels. Patches of plain-weave cloth,
// tows going over and under, set at a few angles. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const patches = Math.round(6 / density);
  for (let p = 0; p < patches; p++) {
    const x = rand() * T, y = rand() * T;
    const n = 4 + Math.floor(rand() * 3), c = 18 + rand() * 6;
    const ang = [0, Math.PI / 4, Math.PI / 8][Math.floor(rand() * 3)];
    const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
    body += wrap(x, y, n * c, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      const P = (a, b) => `${r(X + ux * a + nx * b)} ${r(Y + uy * a + ny * b)}`;
      let out = "";
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const a = (i - n / 2) * c, b = (j - n / 2) * c, g = 3;
        if ((i + j) % 2) out += `<path d="M${P(a + g, b + g)}L${P(a + c - g, b + g)}M${P(a + g, b + c / 2)}L${P(a + c - g, b + c / 2)}M${P(a + g, b + c - g)}L${P(a + c - g, b + c - g)}"/>`;
        else out += `<path d="M${P(a + g, b + g)}L${P(a + g, b + c - g)}M${P(a + c / 2, b + g)}L${P(a + c / 2, b + c - g)}M${P(a + c - g, b + g)}L${P(a + c - g, b + c - g)}"/>`;
      }
      return out;
    });
  }
  return { body, stroke: 1.2 };
}
