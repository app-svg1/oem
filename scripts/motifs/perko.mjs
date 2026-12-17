// Perko: classic boat hardware and dock lines. Three-strand rope runs on a gentle diagonal (drawn the
// way a chart or rigging plan draws rope: two edges and slanted strand marks), plus a few rope coils.
// Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const ropes = Math.max(3, Math.round(6 / density));
  const gap = T / ropes;
  const slope = gap / T; // the rope drops one gap per tile, so it meets the next rope across the seam
  const half = 8;
  for (let i = -1; i <= ropes + 1; i++) {
    const y0 = i * gap;
    const yAt = (x) => y0 + x * slope;
    if (yAt(0) - half > T + 2 && yAt(T) - half > T + 2) continue;
    if (yAt(0) + half < -2 && yAt(T) + half < -2) continue;
    let d = `M0 ${r(yAt(0) - half)}L${T} ${r(yAt(T) - half)}M0 ${r(yAt(0) + half)}L${T} ${r(yAt(T) + half)}`;
    for (let x = 0; x < T; x += 12) {
      d += `M${r(x)} ${r(yAt(x) + half)}Q${r(x + 4)} ${r(yAt(x + 4))} ${r(x + 10)} ${r(yAt(x + 10) - half)}`;
    }
    body += `<path d="${d}"/>`;
  }
  for (let c = 0; c < 3; c++) {
    const x = rand() * T;
    const y = rand() * T;
    const rings = 4 + Math.floor(rand() * 3);
    body += wrap(x, y, 80, (dx, dy) => {
      let out = "";
      for (let k = 0; k < rings; k++) out += `<circle cx="${r(x + dx + k * 2)}" cy="${r(y + dy - k)}" r="${r(30 + k * 7)}"/>`;
      return out;
    });
  }
  return { body, stroke: 1.1 };
}
