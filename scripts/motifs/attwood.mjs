// Attwood: livewell aeration for its aerator pumps. Columns of bubbles rising and drifting, small at the
// bottom and growing as they climb, with a ring of ripples where a column breaks the surface. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const cols = Math.round(12 / density);
  for (let c = 0; c < cols; c++) {
    const x = rand() * T, y = rand() * T;
    const n = 7 + Math.floor(rand() * 7);
    const sway = 8 + rand() * 16;
    const ph = rand() * 6.28;
    const height = 160 + rand() * 160;
    const bub = Array.from({ length: n }, (_, i) => ({ t: i / n + rand() * 0.04, j: (rand() - 0.5) * 10 }));
    const surf = rand() < 0.5;
    body += wrap(x, y, height + 30, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      let out = "";
      for (const b of bub) {
        const by = Y - b.t * height;
        const bx = X + Math.sin(ph + b.t * 7) * sway + b.j;
        out += `<circle cx="${r(bx)}" cy="${r(by)}" r="${r(2 + b.t * 9)}"/>`;
      }
      if (surf) {
        const sx = X + Math.sin(ph + 7) * sway, sy = Y - height - 14;
        out += `<ellipse cx="${r(sx)}" cy="${r(sy)}" rx="22" ry="5"/><ellipse cx="${r(sx)}" cy="${r(sy)}" rx="38" ry="8"/>`;
      }
      return out;
    });
  }
  return { body, stroke: 1.3 };
}
