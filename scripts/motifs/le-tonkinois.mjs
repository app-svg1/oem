// Le Tonkinois: varnished wood grain for a natural oil varnish. Long flowing grain lines that part
// around the odd knot, like a planed teak or mahogany plank. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { r } = h;
  const knots = Array.from({ length: 4 }, () => ({ x: rand() * T, y: rand() * T, k: 22 + rand() * 30 }));
  const waves = Array.from({ length: 3 }, () => ({ n: 1 + Math.floor(rand() * 3), a: 4 + rand() * 10, p: rand() * Math.PI * 2 }));
  const lines = Math.round(44 / density);
  let body = "";
  const near = (x, y, kx, ky) => {
    let dx = x - kx; let dy = y - ky;
    dx -= T * Math.round(dx / T); dy -= T * Math.round(dy / T);
    return [dx, dy];
  };
  for (let i = 0; i < lines; i++) {
    const y0 = (i + rand() * 0.6) * (T / lines);
    const pts = [];
    for (let x = 0; x <= T; x += 15) {
      let y = y0 + waves.reduce((s, w) => s + w.a * Math.sin((2 * Math.PI * w.n * x) / T + w.p), 0);
      for (const k of knots) {
        const [dx, dy] = near(x, y, k.x, k.y);
        const d = Math.hypot(dx, dy);
        if (d < k.k * 3) y += (Math.sign(dy) || 1) * k.k * Math.exp(-(d * d) / (k.k * k.k * 1.6));
      }
      pts.push(`${r(x)} ${r(y)}`);
    }
    body += `<path d="M${pts.join("L")}"/>`;
  }
  for (const k of knots) {
    for (const s of [0.35, 0.6]) {
      body += h.wrap(k.x, k.y, k.k + 5, (dx, dy) => `<ellipse cx="${r(k.x + dx)}" cy="${r(k.y + dy)}" rx="${r(k.k * s * 1.5)}" ry="${r(k.k * s)}"/>`);
    }
  }
  return { body, stroke: 1.1 };
}
