// Modus: marine audio, "artistry in motion". Lissajous figures, the shapes two tones draw on an
// oscilloscope, scattered at different ratios and sizes. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const ratios = [[1, 2], [2, 3], [3, 4], [3, 5], [1, 3], [4, 5]];
  const figs = Math.round(10 / density);
  for (let f = 0; f < figs; f++) {
    const x = rand() * T;
    const y = rand() * T;
    const R = 34 + rand() * 60;
    const [a, b] = ratios[Math.floor(rand() * ratios.length)];
    const ph = rand() * Math.PI;
    body += wrap(x, y, R, (dx, dy) => {
      let d = "";
      const steps = 160;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        d += `${i ? "L" : "M"}${r(x + dx + Math.sin(a * t + ph) * R)} ${r(y + dy + Math.sin(b * t) * R * 0.8)}`;
      }
      return `<path d="${d}Z"/>`;
    });
  }
  return { body, stroke: 0.9 };
}
