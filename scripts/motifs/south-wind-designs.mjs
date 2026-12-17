// South Wind Designs: the wind its name comes from. Long streamlines blowing across the tile, each with a
// soft gust curl, and a few slim flagpoles with their pennant lines lifting in the breeze. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const lines = Math.round(14 / density);
  for (let i = 0; i < lines; i++) {
    const y = (i / lines) * T + rand() * 20;
    const amp = 10 + rand() * 18;
    const ph = rand() * Math.PI * 2;
    let d = "";
    const x0 = rand() * T;
    const len = 300 + rand() * 300;
    for (let s = 0; s <= 24; s++) {
      const x = x0 + (s / 24) * len;
      const yy = y + Math.sin(ph + (s / 24) * Math.PI * 2) * amp;
      d += `${s ? "L" : "M"}${r(x)} ${r(yy)}`;
    }
    const ex = x0 + len;
    const ey = y + Math.sin(ph + Math.PI * 2) * amp;
    // gust curl at the end
    d += `Q${r(ex + 34)} ${r(ey)} ${r(ex + 30)} ${r(ey - 22)}Q${r(ex + 24)} ${r(ey - 38)} ${r(ex + 10)} ${r(ey - 28)}`;
    body += wrap(x0 + len / 2, y, len / 2 + 60, (dx, dy) => `<path transform="translate(${dx} ${dy})" d="${d}"/>`);
  }
  for (let i = 0; i < 3; i++) {
    const x = rand() * T;
    const y = rand() * T;
    body += wrap(x, y, 140, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      return `<path d="M${r(X)} ${r(Y + 120)}V${r(Y - 110)}M${r(X)} ${r(Y - 110)}C${r(X + 40)} ${r(Y - 120)} ${r(X + 70)} ${r(Y - 90)} ${r(X + 110)} ${r(Y - 100)}M${r(X)} ${r(Y - 64)}C${r(X + 40)} ${r(Y - 74)} ${r(X + 70)} ${r(Y - 44)} ${r(X + 110)} ${r(Y - 54)}M${r(X + 110)} ${r(Y - 100)}V${r(Y - 54)}"/><circle cx="${r(X)}" cy="${r(Y - 116)}" r="5"/>`;
    });
  }
  return { body, stroke: 1.1 };
}
