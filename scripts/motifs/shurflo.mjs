// Shurflo: washdown pumps. Fans of spray from a nozzle, each a spread of short streaks that break
// into droplets, plus pressure-gauge arcs with tick marks. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const fans = Math.round(6 / density);
  for (let f = 0; f < fans; f++) {
    const x = rand() * T, y = rand() * T;
    const dir = rand() * Math.PI * 2;
    const reach = 140 + rand() * 120;
    const streaks = Array.from({ length: 11 }, () => [0.55 + rand() * 0.3, [14 + rand() * 40, 14 + rand() * 40], [rand(), rand()]]);
    body += wrap(x, y, reach + 20, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      let out = "";
      for (let s = 0; s < 11; s++) {
        const a = dir + (s - 5) * 0.06;
        const [lf, gaps, sizes] = streaks[s];
        const l = reach * lf;
        out += `<path d="M${r(X + Math.cos(a) * 14)} ${r(Y + Math.sin(a) * 14)}L${r(X + Math.cos(a) * l)} ${r(Y + Math.sin(a) * l)}"/>`;
        for (let k = 0; k < 2; k++) {
          const ll = l + gaps[k] + k * 20;
          out += `<circle cx="${r(X + Math.cos(a) * ll)}" cy="${r(Y + Math.sin(a) * ll)}" r="${r(1.5 + sizes[k] * 2)}"/>`;
        }
      }
      return out;
    });
  }
  const gauges = Math.round(3 / density);
  for (let g = 0; g < gauges; g++) {
    const x = rand() * T, y = rand() * T, R = 46 + rand() * 30;
    const n = Math.PI * 0.8 + Math.PI * 1.4 * (0.3 + rand() * 0.5);
    body += wrap(x, y, R + 10, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      const a0 = Math.PI * 0.8, a1 = Math.PI * 2.2;
      let out = `<path d="M${r(X + Math.cos(a0) * R)} ${r(Y + Math.sin(a0) * R)}A${r(R)} ${r(R)} 0 1 1 ${r(X + Math.cos(a1) * R)} ${r(Y + Math.sin(a1) * R)}"/>`;
      for (let t = 0; t <= 10; t++) {
        const a = a0 + ((a1 - a0) * t) / 10;
        const i = t % 5 === 0 ? 12 : 6;
        out += `<path d="M${r(X + Math.cos(a) * R)} ${r(Y + Math.sin(a) * R)}L${r(X + Math.cos(a) * (R - i))} ${r(Y + Math.sin(a) * (R - i))}"/>`;
      }
      out += `<path d="M${r(X)} ${r(Y)}L${r(X + Math.cos(n) * R * 0.7)} ${r(Y + Math.sin(n) * R * 0.7)}"/><circle cx="${r(X)}" cy="${r(Y)}" r="4"/>`;
      return out;
    });
  }
  return { body, stroke: 1.1 };
}
