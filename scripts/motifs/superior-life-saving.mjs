// Superior Life-Saving: life rafts and rescue. Search-and-rescue patterns as a plotter draws them:
// expanding-square searches and sector-search fans, with a datum mark at each start. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const n = Math.round(9 / density);
  for (let i = 0; i < n; i++) {
    const x = rand() * T;
    const y = rand() * T;
    const leg = 12 + rand() * 8;
    if (rand() < 0.55) {
      const turns = 9 + Math.floor(rand() * 4);
      const reach = leg * (turns / 2 + 1);
      body += wrap(x, y, reach, (dx, dy) => {
        let X = x + dx;
        let Y = y + dy;
        let d = `M${r(X)} ${r(Y)}`;
        const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
        for (let k = 0; k < turns; k++) {
          const len = leg * (Math.floor(k / 2) + 1);
          X += dirs[k % 4][0] * len;
          Y += dirs[k % 4][1] * len;
          d += `L${r(X)} ${r(Y)}`;
        }
        return `<path d="${d}"/><circle cx="${r(x + dx)}" cy="${r(y + dy)}" r="5"/>`;
      });
    } else {
      const R = 70 + rand() * 50;
      const rot = rand() * Math.PI * 2;
      body += wrap(x, y, R, (dx, dy) => {
        const X = x + dx;
        const Y = y + dy;
        let d = "";
        for (let k = 0; k < 3; k++) {
          const a = rot + (k * Math.PI * 2) / 3;
          const b = a + Math.PI / 3;
          d += `M${r(X)} ${r(Y)}L${r(X + Math.cos(a) * R)} ${r(Y + Math.sin(a) * R)}L${r(X + Math.cos(b) * R)} ${r(Y + Math.sin(b) * R)}Z`;
        }
        return `<path d="${d}"/><circle stroke-dasharray="2 6" cx="${r(X)}" cy="${r(Y)}" r="${r(R)}"/><circle cx="${r(X)}" cy="${r(Y)}" r="5"/>`;
      });
    }
  }
  return { body, stroke: 1 };
}
