// Battle Born: lithium batteries. Cylindrical cells seen from the top, packed in honeycomb blocks, each
// with a small terminal ring, and bus-bar traces with square bends linking the blocks.
// Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const packs = Math.max(3, Math.round(5 / density));
  const R = 14;
  for (let p = 0; p < packs; p++) {
    const x0 = rand() * T;
    const y0 = rand() * T;
    const cols = 3 + Math.floor(rand() * 3);
    const rows = 2 + Math.floor(rand() * 2);
    const w = cols * R * 2 + R;
    body += wrap(x0, y0, w + 10, (dx, dy) => {
      let s = "";
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const cx = x0 + dx + i * R * 2 + (j % 2) * R;
          const cy = y0 + dy + j * R * 1.75;
          s += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${R - 1}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="4"/>`;
        }
      }
      return s;
    });
  }
  // Bus-bar traces: square-bend lines that run one full tile so they join at the seams.
  const traces = Math.max(3, Math.round(6 / density));
  for (let t = 0; t < traces; t++) {
    const y = (t + 0.5) * (T / traces);
    const bx = 100 + rand() * (T - 300);
    const jog = (rand() < 0.5 ? -1 : 1) * (24 + rand() * 30);
    const bw = 60 + rand() * 120;
    body += `<path d="M0 ${r(y)}L${r(bx)} ${r(y)}L${r(bx)} ${r(y + jog)}L${r(bx + bw)} ${r(y + jog)}L${r(bx + bw)} ${r(y)}L${T} ${r(y)}"/>`;
    body += `<circle cx="${r(bx + bw / 2)}" cy="${r(y + jog)}" r="3"/>`;
  }
  return { body, stroke: 1.1 };
}
