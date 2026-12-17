// Zipwake: automatic trim and interceptors. Attitude-indicator dials: a tilted horizon line inside
// a ring of degree ticks, the way a trim system shows pitch and roll. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const placed = [];
  const n = Math.round(9 / density);
  for (let tries = 0; placed.length < n && tries < 400; tries++) {
    const R = 40 + rand() * 50;
    const x = rand() * T;
    const y = rand() * T;
    if (placed.some(([px, py, pr]) => Math.hypot(px - x, py - y) < pr + R + 20)) continue;
    placed.push([x, y, R]);
    const roll = (rand() - 0.5) * 0.6;
    const pitch = (rand() - 0.5) * R * 0.5;
    body += wrap(x, y, R + 12, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      let out = `<circle cx="${r(X)}" cy="${r(Y)}" r="${r(R)}"/>`;
      for (let a = -60; a <= 60; a += 10) {
        const rad = ((a - 90) * Math.PI) / 180;
        const k = a % 30 === 0 ? 12 : 6;
        out += `<path d="M${r(X + Math.cos(rad) * R)} ${r(Y + Math.sin(rad) * R)}L${r(X + Math.cos(rad) * (R + k))} ${r(Y + Math.sin(rad) * (R + k))}"/>`;
      }
      const c = Math.cos(roll);
      const s = Math.sin(roll);
      const half = Math.sqrt(Math.max(0, R * R - pitch * pitch)) * 0.96;
      out += `<path d="M${r(X - c * half - s * pitch)} ${r(Y - s * half + c * pitch)}L${r(X + c * half - s * pitch)} ${r(Y + s * half + c * pitch)}"/>`;
      for (const p of [-0.5, 0.5]) {
        const o = pitch + p * R * 0.45;
        out += `<path d="M${r(X - c * R * 0.2 - s * o)} ${r(Y - s * R * 0.2 + c * o)}L${r(X + c * R * 0.2 - s * o)} ${r(Y + s * R * 0.2 + c * o)}"/>`;
      }
      return out;
    });
  }
  return { body, stroke: 1 };
}
