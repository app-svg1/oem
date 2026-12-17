// Onyx: paddling and life jackets. Paddle-stroke eddies: pairs of small spiral whirlpools left
// behind a blade, drifting on a slow current line. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const spiral = (X, Y, R, dir, turns) => {
    let d = "";
    const steps = Math.round(turns * 18);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = dir * t * turns * Math.PI * 2;
      const rad = R * (1 - t * 0.85);
      d += `${i ? "L" : "M"}${r(X + Math.cos(a) * rad)} ${r(Y + Math.sin(a) * rad)}`;
    }
    return `<path d="${d}"/>`;
  };
  const pairs = Math.round(11 / density);
  for (let p = 0; p < pairs; p++) {
    const x = rand() * T;
    const y = rand() * T;
    const R = 22 + rand() * 26;
    const gap = R * 2.6;
    const turns = 1.6 + rand() * 0.8;
    body += wrap(x, y, gap + R + 60, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      // the two eddies a paddle blade sheds, turning opposite ways, and the short wake between them
      return (
        spiral(X - gap / 2, Y, R, 1, turns) +
        spiral(X + gap / 2, Y, R, -1, turns) +
        `<path d="M${r(X - gap / 2 - 60)} ${r(Y + R + 10)}Q${r(X)} ${r(Y + R + 26)} ${r(X + gap / 2 + 60)} ${r(Y + R + 10)}"/>`
      );
    });
  }
  return { body, stroke: 1.2 };
}
