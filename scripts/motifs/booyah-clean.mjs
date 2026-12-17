// BOOYAH Clean: suds and shine for its boat cleaners. Clusters of foam bubbles of mixed sizes, with
// four-point sparkle stars scattered between them. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const clusters = Math.round(9 / density);
  for (let c = 0; c < clusters; c++) {
    const x = rand() * T, y = rand() * T;
    const n = 6 + Math.floor(rand() * 8);
    const bub = Array.from({ length: n }, () => ({ a: rand() * 6.28, d: rand() * 50, s: 6 + rand() * 22, hl: rand() < 0.6 }));
    body += wrap(x, y, 90, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      let out = "";
      for (const b of bub) {
        const bx = X + Math.cos(b.a) * b.d, by = Y + Math.sin(b.a) * b.d;
        out += `<circle cx="${r(bx)}" cy="${r(by)}" r="${r(b.s)}"/>`;
        if (b.hl && b.s > 10) {
          const s = b.s * 0.6;
          out += `<path d="M${r(bx - s * 0.7)} ${r(by - s * 0.1)}A${r(s)} ${r(s)} 0 0 1 ${r(bx - s * 0.1)} ${r(by - s * 0.7)}"/>`;
        }
      }
      return out;
    });
  }
  const stars = Math.round(16 / density);
  for (let s = 0; s < stars; s++) {
    const x = rand() * T, y = rand() * T, k = 7 + rand() * 13;
    body += wrap(x, y, k + 4, (dx, dy) => {
      const X = x + dx, Y = y + dy, q = k * 0.22;
      return `<path d="M${r(X)} ${r(Y - k)}Q${r(X + q)} ${r(Y - q)} ${r(X + k)} ${r(Y)}Q${r(X + q)} ${r(Y + q)} ${r(X)} ${r(Y + k)}Q${r(X - q)} ${r(Y + q)} ${r(X - k)} ${r(Y)}Q${r(X - q)} ${r(Y - q)} ${r(X)} ${r(Y - k)}Z"/>`;
    });
  }
  return { body, stroke: 1.5 };
}
