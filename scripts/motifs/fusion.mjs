// Fusion: sound. Audio waveform strips made of short vertical bars that swell and fade, crossed by
// a few sets of speaker-cone rings. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const strips = Math.round(5 / density);
  for (let s = 0; s < strips; s++) {
    const y = ((s + 0.5) * T) / strips + (rand() - 0.5) * 40;
    const step = 9;
    const f1 = 1 + Math.floor(rand() * 3);
    const f2 = 5 + Math.floor(rand() * 6);
    const ph = rand() * Math.PI * 2;
    let d = "";
    for (let x = step / 2; x < T; x += step) {
      const env = 0.5 + 0.5 * Math.sin((2 * Math.PI * f1 * x) / T + ph);
      const amp = 4 + 38 * env * (0.55 + 0.45 * Math.abs(Math.sin((2 * Math.PI * f2 * x) / T + ph * 2)));
      d += `M${r(x)} ${r(y - amp)}V${r(y + amp)}`;
    }
    body += `<path d="${d}"/>`;
  }
  const cones = 3;
  for (let c = 0; c < cones; c++) {
    const x = rand() * T;
    const y = rand() * T;
    body += wrap(x, y, 150, (dx, dy) => {
      let out = "";
      for (let k = 1; k <= 6; k++) out += `<circle cx="${r(x + dx)}" cy="${r(y + dy)}" r="${r(k * k * 4 + 10)}"${k === 6 ? ' stroke-width="2"' : ""}/>`;
      return out;
    });
  }
  return { body, stroke: 1.4 };
}
