// Dakota Lithium: rugged lithium batteries. Cylindrical cells packed nose-on in a honeycomb, joined by
// welded strips, as inside a pack. Patches of it, not a full grid. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const packs = Math.round(6 / density);
  for (let p = 0; p < packs; p++) {
    const x = rand() * T;
    const y = rand() * T;
    const cols = 3 + Math.floor(rand() * 4);
    const rows = 2 + Math.floor(rand() * 3);
    const R = 14 + rand() * 6;
    const W = R * 2.1;
    body += wrap(x, y, cols * W + rows * W, (dx, dy) => {
      let out = "";
      for (let j = 0; j < rows; j++) {
        let strip = "";
        for (let i = 0; i < cols; i++) {
          const cx = x + dx + i * W + (j % 2) * W * 0.5;
          const cy = y + dy + j * W * 0.87;
          out += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(R)}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${r(R * 0.35)}"/>`;
          strip += `${i ? "L" : "M"}${r(cx)} ${r(cy - R * 0.55)}`;
        }
        out += `<path stroke-width="2.4" d="${strip}"/>`;
      }
      return out;
    });
  }
  return { body, stroke: 1 };
}
