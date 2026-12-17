// Kanberra: soft tea-tree and gum-leaf sprigs drifting across the page, gentle and botanical.
// Leaves are simple lens shapes on curved stems. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  const sprigs = Math.round(11 / density);
  let body = "";
  for (let s = 0; s < sprigs; s++) {
    const x = rand() * T;
    const y = rand() * T;
    const ang = rand() * Math.PI * 2;
    const len = 110 + rand() * 90;
    const bend = (rand() - 0.5) * 60;
    const leaves = 5 + Math.floor(rand() * 4);
    const sizes = Array.from({ length: leaves }, () => 0.7 + rand() * 0.6);
    const sides = Array.from({ length: leaves }, (_, i) => (i % 2 ? 1 : -1));
    body += wrap(x, y, len + 40, (dx, dy) => {
      const ux = Math.cos(ang);
      const uy = Math.sin(ang);
      const nx = -uy;
      const ny = ux;
      const X = x + dx;
      const Y = y + dy;
      const ex = X + ux * len;
      const ey = Y + uy * len;
      const mx = X + ux * len * 0.5 + nx * bend;
      const my = Y + uy * len * 0.5 + ny * bend;
      let out = `<path d="M${r(X)} ${r(Y)}Q${r(mx)} ${r(my)} ${r(ex)} ${r(ey)}"/>`;
      for (let i = 0; i < leaves; i++) {
        const t = 0.18 + (i / leaves) * 0.8;
        const bx = (1 - t) * (1 - t) * X + 2 * (1 - t) * t * mx + t * t * ex;
        const by = (1 - t) * (1 - t) * Y + 2 * (1 - t) * t * my + t * t * ey;
        const la = ang + sides[i] * 0.85;
        const L = 34 * sizes[i];
        const W = 9 * sizes[i];
        const tx = bx + Math.cos(la) * L;
        const ty = by + Math.sin(la) * L;
        const cx1 = bx + Math.cos(la) * L * 0.5 + Math.cos(la + Math.PI / 2) * W;
        const cy1 = by + Math.sin(la) * L * 0.5 + Math.sin(la + Math.PI / 2) * W;
        const cx2 = bx + Math.cos(la) * L * 0.5 - Math.cos(la + Math.PI / 2) * W;
        const cy2 = by + Math.sin(la) * L * 0.5 - Math.sin(la + Math.PI / 2) * W;
        out += `<path d="M${r(bx)} ${r(by)}Q${r(cx1)} ${r(cy1)} ${r(tx)} ${r(ty)}Q${r(cx2)} ${r(cy2)} ${r(bx)} ${r(by)}Z"/>`;
      }
      return out;
    });
  }
  return { body, stroke: 1.2 };
}
