// Yamaha (outboards): boats under way, seen from above. Each boat leaves a V-shaped wake: two spreading
// arms with the short curved crests that run between them, and churned prop wash down the centre line.
// Our own drawing; nothing from Yamaha's emblem.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const boats = Math.max(2, Math.round(4 / density));
  const heading = -Math.PI / 5; // all heading the same way, up and to the right
  const ux = Math.cos(heading);
  const uy = Math.sin(heading);
  const nx = -uy;
  const ny = ux;
  const spread = Math.tan((19.5 * Math.PI) / 180);
  for (let b = 0; b < boats; b++) {
    const x = rand() * T;
    const y = rand() * T;
    const L = 240 + rand() * 160;
    body += wrap(x, y, L + 60, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      const at = (t, side) => [X - ux * t + side * nx * t * spread, Y - uy * t + side * ny * t * spread];
      let s = "";
      for (const side of [-1, 1]) {
        let d = "";
        for (let t = 0; t <= L; t += 12) {
          const [px, py] = at(t, side);
          d += `${t === 0 ? "M" : "L"}${r(px)} ${r(py)}`;
        }
        s += `<path d="${d}"/>`;
      }
      // Transverse crests: shallow arcs across the wake, spaced back from the stern.
      for (let t = 50; t < L; t += 44) {
        const [ax, ay] = at(t, -0.8);
        const [bx, by] = at(t, 0.8);
        const cx = X - ux * (t - 18);
        const cy = Y - uy * (t - 18);
        s += `<path d="M${r(ax)} ${r(ay)}Q${r(cx)} ${r(cy)} ${r(bx)} ${r(by)}"/>`;
      }
      // Prop wash: small loops down the centre line.
      let d = "";
      for (let t = 0; t < L * 0.6; t += 3) {
        const px = X - ux * t + Math.cos(t / 5) * 5;
        const py = Y - uy * t + Math.sin(t / 5) * 5;
        d += `${t === 0 ? "M" : "L"}${r(px)} ${r(py)}`;
      }
      return s + `<path d="${d}"/>`;
    });
  }
  return { body, stroke: 1.1 };
}
