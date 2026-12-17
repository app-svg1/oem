// Ceramic Pro (marine line): a glossy yacht hull catching light. Long, gently curved reflection
// streaks in parallel groups, like light sliding along polished gelcoat, with a few sharp glints.
// Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const groups = Math.round(12 / density);
  for (let g = 0; g < groups; g++) {
    const x = rand() * T, y = rand() * T;
    const len = 220 + rand() * 300;
    const bend = (rand() - 0.5) * 60;
    const lines = 2 + Math.floor(rand() * 4);
    body += wrap(x, y, len + 20, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      let out = "";
      for (let l = 0; l < lines; l++) {
        const o = l * (5 + l * 2);
        const cut = len * (0.6 + 0.4 * (1 - l / lines));
        out += `<path d="M${r(X)} ${r(Y + o)}Q${r(X + cut / 2)} ${r(Y + o + bend)} ${r(X + cut)} ${r(Y + o)}"/>`;
      }
      return out;
    });
  }
  const glints = Math.round(7 / density);
  for (let s = 0; s < glints; s++) {
    const x = rand() * T, y = rand() * T, R = 8 + rand() * 12;
    body += wrap(x, y, R, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      return `<path d="M${r(X - R)} ${r(Y)}H${r(X + R)}M${r(X)} ${r(Y - R * 0.6)}V${r(Y + R * 0.6)}"/>`;
    });
  }
  return { body, stroke: 1 };
}
