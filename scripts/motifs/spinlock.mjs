// Spinlock (sailing deck hardware): a racing sail plan. Tall triangular sails drawn as rig plans with
// batten lines across them, and taut diagonal sheet lines running between them.
// Our own drawing; no logo shapes, no rope (Perko has rope).
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const sails = Math.max(3, Math.round(5 / density));
  for (let i = 0; i < sails; i++) {
    const x = rand() * T;
    const y = rand() * T;
    const H = 200 + rand() * 160;
    const W = H * (0.38 + rand() * 0.12);
    body += wrap(x, y, H, (dx, dy) => {
      const mx = x + dx;
      const top = y + dy - H / 2;
      const foot = y + dy + H / 2;
      let s = `<path d="M${r(mx)} ${r(top)}L${r(mx)} ${r(foot)}Q${r(mx + W * 0.6)} ${r(foot + 8)} ${r(mx + W)} ${r(foot)}Q${r(mx + W * 0.62)} ${r(top + H * 0.45)} ${r(mx)} ${r(top)}"/>`;
      const battens = 4;
      for (let b = 1; b <= battens; b++) {
        const t = b / (battens + 1);
        const by = top + H * t;
        const bw = W * t * 0.95;
        s += `<path d="M${r(mx + bw * 0.35)} ${r(by)}L${r(mx + bw)} ${r(by + 4)}"/>`;
      }
      return s;
    });
  }
  // Taut sheet lines: straight diagonals that cross the whole tile and meet their copies at the seam.
  const sheets = Math.max(3, Math.round(6 / density));
  for (let k = 0; k < sheets; k++) {
    const x0 = (k / sheets) * T + rand() * 40;
    body += `<path d="M${r(x0)} 0L${r(x0 + T / 2)} ${T}M${r(x0 - T / 2)} 0L${r(x0)} ${T}M${r(x0 + T / 2)} 0L${r(x0 + T)} ${T}" stroke-dasharray="2 10"/>`;
  }
  return { body, stroke: 1.2 };
}
