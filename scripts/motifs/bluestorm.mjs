// Bluestorm: foul-weather boating. Slanting rain squalls falling across heavy swell crests,
// drawn as a storm sky meets the sea. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const swells = Math.round(6 / density);
  for (let i = 0; i < swells; i++) {
    const y0 = (i + 0.5) * (T / swells);
    const n = [3, 4, 5][Math.floor(rand() * 3)];
    const amp = 18 + rand() * 12;
    const p = rand();
    let d = "";
    for (let x = 0; x <= T; x += 6) {
      const ph = ((x / T) * n + p) % 1;
      // sharp crest, long trough: a trochoidal swell profile
      const y = y0 - amp * Math.pow(Math.cos(ph * Math.PI), 6) + amp * 0.3;
      d += `${x ? "L" : "M"}${r(x)} ${r(y)}`;
    }
    body += `<path stroke-width="1.4" d="${d}"/>`;
  }
  const squalls = Math.round(7 / density);
  for (let s = 0; s < squalls; s++) {
    const x = rand() * T;
    const y = rand() * T;
    const w = 70 + rand() * 80;
    const drops = 14 + Math.floor(rand() * 10);
    let d = "";
    for (let k = 0; k < drops; k++) {
      const X = x + (rand() - 0.5) * w;
      const Y = y + (rand() - 0.5) * w;
      const L = 12 + rand() * 22;
      d += `M${r(X)} ${r(Y)}l${r(-L * 0.35)} ${r(L)}`;
    }
    body += wrap(x, y, w, (dx, dy) => `<path transform="translate(${dx} ${dy})" d="${d}"/>`);
  }
  return { body, stroke: 0.9 };
}
