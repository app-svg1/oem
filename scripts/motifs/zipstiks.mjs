// ZipStiks: bonded mounting studs for boat builders. Laminate layers seen in section (wavy glass-cloth
// plies) with stud profiles bonded on top: a round base plate and an upright threaded stem. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const bands = Math.round(5 / density);
  const gap = T / bands;
  for (let b = 0; b < bands; b++) {
    const y0 = b * gap + gap * 0.62;
    for (let ply = 0; ply < 4; ply++) {
      const y = y0 + ply * 7;
      const k = 18 + 2 * ply;
      let d = "";
      for (let x = 0; x <= T; x += 10) d += `${x ? "L" : "M"}${r(x)} ${r(y + 2.2 * Math.sin((2 * Math.PI * k * x) / T + ply))}`;
      body += `<path stroke-width="0.7" d="${d}"/>`;
    }
    const studs = 3 + Math.floor(rand() * 3);
    for (let s = 0; s < studs; s++) {
      const x = rand() * T;
      const H = 34 + rand() * 30;
      const W = 22 + rand() * 10;
      body += wrap(x, y0, W + 4, (dx) => {
        const X = x + dx;
        let out = `<path d="M${r(X - W)} ${r(y0 - 2)}Q${r(X - W)} ${r(y0 - 8)} ${r(X - W + 6)} ${r(y0 - 8)}H${r(X + W - 6)}Q${r(X + W)} ${r(y0 - 8)} ${r(X + W)} ${r(y0 - 2)}"/>`;
        out += `<path d="M${r(X - 4)} ${r(y0 - 8)}V${r(y0 - 8 - H)}H${r(X + 4)}V${r(y0 - 8)}"/>`;
        for (let t = 10; t < H; t += 5) out += `<path stroke-width="0.7" d="M${r(X - 6)} ${r(y0 - 8 - t)}L${r(X + 6)} ${r(y0 - 10 - t)}"/>`;
        return out;
      });
    }
  }
  return { body, stroke: 1 };
}
