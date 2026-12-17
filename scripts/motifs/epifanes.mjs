// Epifanes: yacht varnish laid over teak. Long wood-grain lines that bend around a few knots,
// the way varnish shows the grain of brightwork. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { r } = h;
  const knots = Array.from({ length: 5 }, () => [rand() * T, rand() * T, 30 + rand() * 40]);
  const offset = (x, y) => {
    let o = 0;
    for (const [kx, ky, kr] of knots) {
      for (const sx of [-T, 0, T]) for (const sy of [-T, 0, T]) {
        const dx = x - (kx + sx);
        const dy = y - (ky + sy);
        const d2 = dx * dx + dy * dy;
        o += Math.sign(dy || 1) * kr * kr * 0.7 * Math.exp(-d2 / (kr * kr * 6)) / Math.max(kr, Math.abs(dy) + 8);
      }
    }
    return o;
  };
  let body = "";
  const lines = Math.round(34 / density);
  const gap = T / lines;
  const wob = Array.from({ length: 3 }, () => ({ k: 1 + Math.floor(rand() * 3), a: 4 + rand() * 8, p: rand() * 6.28 }));
  for (let i = 0; i < lines; i++) {
    const y0 = i * gap + gap / 2;
    let d = "";
    for (let x = 0; x <= T; x += 15) {
      const w = wob.reduce((s, q) => s + q.a * Math.sin((2 * Math.PI * q.k * x) / T + q.p + i * 0.15), 0);
      d += `${x ? "L" : "M"}${r(x)} ${r(y0 + w + offset(x, y0))}`;
    }
    body += `<path d="${d}"/>`;
  }
  for (const [kx, ky, kr] of knots) {
    body += h.wrap(kx, ky, kr, (dx, dy) => `<ellipse cx="${r(kx + dx)}" cy="${r(ky + dy)}" rx="${r(kr * 0.5)}" ry="${r(kr * 0.22)}"/><ellipse cx="${r(kx + dx)}" cy="${r(ky + dy)}" rx="${r(kr * 0.28)}" ry="${r(kr * 0.1)}"/>`);
  }
  return { body, stroke: 0.9 };
}
