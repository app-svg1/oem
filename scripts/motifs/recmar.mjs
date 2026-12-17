// Recmar: an engine-parts drawing board. Flanges with bolt circles, dash-dot centre lines and
// dimension lines with end ticks, like a workshop technical drawing. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const parts = Math.round(7 / density);
  for (let p = 0; p < parts; p++) {
    const x = rand() * T;
    const y = rand() * T;
    const R = 40 + rand() * 60;
    const bolts = [4, 5, 6, 8][Math.floor(rand() * 4)];
    const rot = rand() * Math.PI;
    body += wrap(x, y, R + 30, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      let out = `<circle cx="${r(X)}" cy="${r(Y)}" r="${r(R)}"/><circle cx="${r(X)}" cy="${r(Y)}" r="${r(R * 0.42)}"/>`;
      out += `<circle stroke-dasharray="10 4 2 4" cx="${r(X)}" cy="${r(Y)}" r="${r(R * 0.72)}"/>`;
      for (let b = 0; b < bolts; b++) {
        const a = rot + (b / bolts) * Math.PI * 2;
        out += `<circle cx="${r(X + Math.cos(a) * R * 0.72)}" cy="${r(Y + Math.sin(a) * R * 0.72)}" r="${r(R * 0.08 + 2)}"/>`;
      }
      out += `<path stroke-dasharray="14 5 3 5" d="M${r(X - R - 24)} ${r(Y)}H${r(X + R + 24)}M${r(X)} ${r(Y - R - 24)}V${r(Y + R + 24)}"/>`;
      return out;
    });
  }
  const dims = Math.round(9 / density);
  for (let d = 0; d < dims; d++) {
    const x = rand() * T;
    const y = rand() * T;
    const len = 90 + rand() * 200;
    const vertical = rand() < 0.4;
    body += wrap(x, y, len, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      return vertical
        ? `<path d="M${r(X)} ${r(Y)}V${r(Y + len)}M${r(X - 7)} ${r(Y)}H${r(X + 7)}M${r(X - 7)} ${r(Y + len)}H${r(X + 7)}"/>`
        : `<path d="M${r(X)} ${r(Y)}H${r(X + len)}M${r(X)} ${r(Y - 7)}V${r(Y + 7)}M${r(X + len)} ${r(Y - 7)}V${r(Y + 7)}"/>`;
    });
  }
  return { body, stroke: 1 };
}
