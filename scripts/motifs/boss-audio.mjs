// BOSS Audio: sound off the wake tower. Small can speakers aimed across the water, each throwing a fan of
// widening sound arcs, with columns of level-meter blocks rising between them. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const n = Math.round(6 / density);
  for (let i = 0; i < n; i++) {
    const x = rand() * T;
    const y = rand() * T;
    const aim = (rand() - 0.5) * 1.2;
    body += wrap(x, y, 260, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      let out = `<g transform="translate(${r(X)} ${r(Y)}) rotate(${r((aim * 180) / Math.PI)})"><rect x="-26" y="-18" width="34" height="36" rx="8"/><circle cx="8" cy="0" r="14"/><path d="M-26 -8h-10v16h10"/></g>`;
      for (let k = 1; k <= 5; k++) {
        const R = 30 + k * 34;
        const sp = 0.55;
        const a0 = aim - sp;
        const a1 = aim + sp;
        out += `<path ${k % 2 ? "" : 'stroke-dasharray="2 7" '}d="M${r(X + 8 + Math.cos(a0) * R)} ${r(Y + Math.sin(a0) * R)}A${R} ${R} 0 0 1 ${r(X + 8 + Math.cos(a1) * R)} ${r(Y + Math.sin(a1) * R)}"/>`;
      }
      return out;
    });
  }
  const cols = Math.round(7 / density);
  for (let i = 0; i < cols; i++) {
    const x = rand() * T;
    const y = rand() * T;
    const bars = 3 + Math.floor(rand() * 4);
    const hs = Array.from({ length: bars }, () => 2 + Math.floor(rand() * 6));
    body += wrap(x, y, 120, (dx, dy) => {
      let out = "";
      for (let b = 0; b < bars; b++) {
        const hgt = hs[b];
        for (let k = 0; k < hgt; k++) out += `<rect x="${r(x + dx + b * 14)}" y="${r(y + dy - k * 9)}" width="10" height="5"/>`;
      }
      return out;
    });
  }
  return { body, stroke: 1 };
}
