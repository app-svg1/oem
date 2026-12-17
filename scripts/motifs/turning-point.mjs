// Turning Point: propellers. A propeller's pitch drawn as helix lines (side view of a blade tip's path)
// in long runs, with rotation arcs marking blade sweeps. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const runs = Math.round(5 / density);
  for (let i = 0; i < runs; i++) {
    const y = (i + 0.5) * (T / runs) + (rand() - 0.5) * 30;
    const amp = 22 + rand() * 14;
    const cycles = [6, 9, 12][Math.floor(rand() * 3)];
    for (const phase of [0, Math.PI]) {
      let d = "";
      for (let x = 0; x <= T; x += 6) {
        const a = (2 * Math.PI * cycles * x) / T + phase;
        d += `${x ? "L" : "M"}${r(x)} ${r(y + Math.sin(a) * amp)}`;
      }
      body += `<path d="${d}"/>`;
    }
    body += `<path stroke-dasharray="3 9" d="M0 ${r(y)}H${T}"/>`;
  }
  const sweeps = Math.round(8 / density);
  for (let s = 0; s < sweeps; s++) {
    const x = rand() * T;
    const y = rand() * T;
    const R = 26 + rand() * 34;
    const blades = 3 + Math.floor(rand() * 2);
    const rot = rand() * Math.PI * 2;
    body += wrap(x, y, R + 4, (dx, dy) => {
      let out = "";
      for (let b = 0; b < blades; b++) {
        const a0 = rot + (b / blades) * Math.PI * 2;
        const a1 = a0 + (Math.PI * 2) / blades * 0.55;
        out += `<path d="M${r(x + dx + Math.cos(a0) * R)} ${r(y + dy + Math.sin(a0) * R)}A${r(R)} ${r(R)} 0 0 1 ${r(x + dx + Math.cos(a1) * R)} ${r(y + dy + Math.sin(a1) * R)}"/>`;
      }
      return out + `<circle cx="${r(x + dx)}" cy="${r(y + dy)}" r="${r(R * 0.18)}"/>`;
    });
  }
  return { body, stroke: 1.1 };
}
