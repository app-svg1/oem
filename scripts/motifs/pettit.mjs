// Pettit: bottom paint and hull coatings. A naval architect's body plan: the curved cross-sections
// of a hull, station by station, set out in small groups with their waterlines. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const plans = Math.round(6 / density);
  for (let p = 0; p < plans; p++) {
    const x = rand() * T;
    const y = rand() * T;
    const B = 90 + rand() * 50; // half beam
    const D = 100 + rand() * 50; // depth
    const deadrise = 0.2 + rand() * 0.4;
    body += wrap(x, y, B + D + 20, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      let out = `<path stroke-dasharray="2 5" d="M${r(X)} ${r(Y - 10)}V${r(Y + D + 10)}"/>`;
      for (let s = 0; s < 6; s++) {
        const f = 1 - s * 0.15;
        const b = B * f;
        const kd = D * (0.55 + 0.45 * f);
        for (const side of [-1, 1]) {
          out += `<path d="M${r(X + side * b)} ${r(Y)}C${r(X + side * b)} ${r(Y + kd * 0.6)} ${r(X + side * b * deadrise)} ${r(Y + kd)} ${r(X)} ${r(Y + kd)}"/>`;
        }
      }
      for (let w = 1; w <= 3; w++) out += `<path stroke-dasharray="6 4" d="M${r(X - B - 14)} ${r(Y + w * D * 0.22)}H${r(X + B + 14)}"/>`;
      return out;
    });
  }
  return { body, stroke: 1 };
}
