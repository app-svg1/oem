// Lenco Marine: trim tabs and a hull running level. Planing wakes: long V-shaped wake lines that
// spread behind a running hull, with short spray dashes at the transom. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const boats = Math.round(5 / density);
  for (let b = 0; b < boats; b++) {
    const x = rand() * T;
    const y = rand() * T;
    const len = 260 + rand() * 220;
    const spread = 0.16 + rand() * 0.1;
    body += wrap(x, y, len + 40, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      let out = "";
      for (let k = 0; k < 4; k++) {
        const off = k * 12;
        const s = spread + k * 0.03;
        out += `<path d="M${r(X - off)} ${r(Y - 4 - k * 3)}Q${r(X - len * 0.5)} ${r(Y - len * s * 0.4)} ${r(X - len + off * 2)} ${r(Y - len * s)}"/>`;
        out += `<path d="M${r(X - off)} ${r(Y + 4 + k * 3)}Q${r(X - len * 0.5)} ${r(Y + len * s * 0.4)} ${r(X - len + off * 2)} ${r(Y + len * s)}"/>`;
      }
      for (let d = 0; d < 6; d++) {
        const yy = Y + (d - 2.5) * 6;
        out += `<path d="M${r(X - 20 - d * 3)} ${r(yy)}h${r(-10 - d * 2)}"/>`;
      }
      return out;
    });
  }
  return { body, stroke: 1.1 };
}
