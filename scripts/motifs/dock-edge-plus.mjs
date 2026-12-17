// Dock Edge+: a dock seen from above. Runs of deck boards with their nail pairs and gaps, a profile
// bumper running along each dock edge, and a few corner bumpers. Our own drawing.
export function draw({ rand, T, h }) {
  const { r } = h;
  let body = "";
  const docks = 3;
  const band = T / docks;
  for (let k = 0; k < docks; k++) {
    const y0 = k * band + 40 + rand() * 30;
    const depth = 150 + rand() * 40;
    const boardW = T / 36;
    let d = `M0 ${r(y0)}H${T}M0 ${r(y0 + depth)}H${T}`;
    // the bumper along both edges: a doubled, rounded strip
    d += `M0 ${r(y0 - 9)}H${T}M0 ${r(y0 + depth + 9)}H${T}`;
    for (let x = 0; x < T; x += boardW) {
      d += `M${r(x)} ${r(y0)}V${r(y0 + depth)}`;
      // nail pairs at the joists
      for (const jy of [0.18, 0.5, 0.82]) {
        const yy = y0 + depth * jy;
        d += `M${r(x + 8)} ${r(yy)}h1M${r(x + boardW - 9)} ${r(yy)}h1`;
      }
    }
    body += `<path d="${d}"/>`;
    // corner bumpers: small L-shaped pads where a finger dock meets
    const cx = rand() * (T - 120) + 60;
    body += `<path d="M${r(cx)} ${r(y0 - 9)}v-28h-28M${r(cx + 10)} ${r(y0 - 9)}v-38h-38M${r(cx)} ${r(y0 + depth + 9)}v28h28M${r(cx + 10)} ${r(y0 + depth + 9)}v38h38"/>`;
  }
  return { body, stroke: 1 };
}
