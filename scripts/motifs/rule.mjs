// Rule: bilge pumps that keep a boat dry so the owner can relax. Calm swell lines rising gently up the
// tile (a water level seen from the side), with columns of small bubbles drifting up through them.
// Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const lines = Math.max(5, Math.round(9 / density));
  const gap = T / lines;
  const waves = Array.from({ length: 2 }, () => ({ k: 1 + Math.floor(rand() * 2), a: 6 + rand() * 8, p: rand() * Math.PI * 2 }));
  for (let i = 0; i < lines; i++) {
    const y0 = i * gap + gap / 2;
    const ph = rand() * Math.PI * 2;
    let d = "";
    for (let x = 0; x <= T; x += 15) {
      const y = y0 + waves.reduce((s, w) => s + w.a * Math.sin((2 * Math.PI * w.k * x) / T + w.p + ph * 0.3), 0) + 5 * Math.sin((2 * Math.PI * 3 * x) / T + ph);
      d += `${x === 0 ? "M" : "L"}${r(x)} ${r(y)}`;
    }
    body += `<path d="${d}"/>`;
  }
  const columns = 5 + Math.floor(rand() * 3);
  for (let c = 0; c < columns; c++) {
    const x0 = rand() * T;
    const y0 = rand() * T;
    const n = 6 + Math.floor(rand() * 6);
    for (let k = 0; k < n; k++) {
      const y = y0 - k * (16 + rand() * 14);
      const x = x0 + Math.sin(k * 0.9 + c) * 8;
      const rad = 2 + (k / n) * 6 + rand() * 2;
      const Y = ((y % T) + T) % T;
      body += wrap(x, Y, rad, (dx, dy) => `<circle cx="${r(x + dx)}" cy="${r(Y + dy)}" r="${r(rad)}"/>`);
    }
  }
  return { body, stroke: 1.2 };
}
