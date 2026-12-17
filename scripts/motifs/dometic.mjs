// Dometic: fresh water on board. Gentle vortex spirals, as water turns in a flushing bowl, and loose
// lines of rising bubbles between them. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const n = Math.round(6 / density);
  for (let i = 0; i < n; i++) {
    const x = rand() * T;
    const y = rand() * T;
    const R = 50 + rand() * 50;
    const turns = 2.2 + rand();
    const dir = rand() < 0.5 ? 1 : -1;
    const a0 = rand() * Math.PI * 2;
    body += wrap(x, y, R + 10, (dx, dy) => {
      let d = "";
      const steps = 70;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const a = a0 + dir * t * turns * Math.PI * 2;
        const rr = R * (1 - t * 0.9);
        d += `${s ? "L" : "M"}${r(x + dx + Math.cos(a) * rr)} ${r(y + dy + Math.sin(a) * rr * 0.62)}`;
      }
      return `<path d="${d}"/>`;
    });
  }
  const bubbles = Math.round(34 / density);
  for (let i = 0; i < bubbles; i++) {
    const x = rand() * T;
    const y = rand() * T;
    const k = 2 + Math.floor(rand() * 3);
    body += wrap(x, y, 50, (dx, dy) => {
      let out = "";
      for (let j = 0; j < k; j++) out += `<circle cx="${r(x + dx + Math.sin(j * 1.7) * 5)}" cy="${r(y + dy - j * 16)}" r="${r(3 + j * 1.6)}"/>`;
      return out;
    });
  }
  return { body, stroke: 1.1 };
}
