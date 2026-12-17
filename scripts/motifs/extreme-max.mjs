// Extreme Max: powersports trail and trailer gear. Wide tyre-tread tracks running across the tile: paired
// chevron lugs between two track edges, the way a tread prints in sand. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { r } = h;
  let body = "";
  const tracks = Math.max(2, Math.round(3 / density));
  const gap = T / tracks;
  for (let i = 0; i < tracks; i++) {
    const y0 = i * gap + rand() * 30;
    const W = 70 + rand() * 20;
    const pitch = T / 25;
    let d = `M0 ${r(y0)}H${T}M0 ${r(y0 + W)}H${T}`;
    for (let x = -pitch; x < T + pitch; x += pitch) {
      // chevron lug pairs, alternating, like a directional tread
      d += `M${r(x)} ${r(y0 + 8)}L${r(x + 16)} ${r(y0 + W / 2 - 4)}L${r(x + 30)} ${r(y0 + W / 2 - 4)}L${r(x + 14)} ${r(y0 + 8)}Z`;
      d += `M${r(x + pitch / 2)} ${r(y0 + W - 8)}L${r(x + pitch / 2 + 16)} ${r(y0 + W / 2 + 4)}L${r(x + pitch / 2 + 30)} ${r(y0 + W / 2 + 4)}L${r(x + pitch / 2 + 14)} ${r(y0 + W - 8)}Z`;
    }
    body += `<path d="${d}"/>`;
    // dust streaks trailing the track
    let s = "";
    for (let k = 0; k < 6; k++) {
      const x = rand() * T;
      const yy = y0 + W + 18 + rand() * (gap - W - 40);
      s += `M${r(x)} ${r(yy)}h${r(40 + rand() * 120)}`;
    }
    body += `<path d="${s}"/>`;
  }
  return { body, stroke: 1 };
}
