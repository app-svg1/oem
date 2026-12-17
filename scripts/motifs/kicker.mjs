// KICKER: loud car and marine audio. Rows of spectrum-meter columns, each a stack of short segments
// at its own level, with a peak-hold tick above. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { r } = h;
  let body = "";
  const rows = Math.round(4 / density);
  const rowH = T / rows;
  for (let j = 0; j < rows; j++) {
    const base = (j + 1) * rowH - 20;
    const cols = 30;
    const cw = T / cols;
    let level = rand();
    let d = "";
    for (let i = 0; i < cols; i++) {
      level = Math.min(1, Math.max(0.08, level + (rand() - 0.5) * 0.5));
      const segs = Math.round(level * 12);
      const x0 = i * cw + cw * 0.2;
      const x1 = (i + 1) * cw - cw * 0.2;
      for (let s = 0; s < segs; s++) {
        const y = base - s * 11;
        d += `M${r(x0)} ${r(y)}H${r(x1)}`;
      }
      const peak = base - (segs + 1 + Math.floor(rand() * 3)) * 11;
      d += `M${r(x0 + 3)} ${r(peak)}H${r(x1 - 3)}`;
    }
    body += `<path d="${d}"/>`;
  }
  return { body, stroke: 2.2 };
}
