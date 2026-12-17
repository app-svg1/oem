// LiTime: lithium battery packs. Blocks of cylindrical cells seen from above (ring and terminal
// dot), joined in series by bus-bar strips, and a few charge-curve lines climbing across. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const packs = Math.round(5 / density);
  for (let p = 0; p < packs; p++) {
    const x = rand() * T, y = rand() * T;
    const cols = 3 + Math.floor(rand() * 4), rows = 2 + Math.floor(rand() * 2);
    const c = 22;
    body += wrap(x, y, Math.max(cols, rows) * c * 2 + 20, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      let out = `<rect x="${r(X - 8)}" y="${r(Y - 8)}" width="${cols * c * 2 + 16 - c * 2 + c * 2}" height="${rows * c * 2 + 16 - c * 2 + c * 2}" rx="10"/>`;
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const cx = X + c + i * c * 2, cy = Y + c + j * c * 2;
          out += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${c - 4}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="4"/>`;
        }
        out += `<path stroke-width="3" d="M${r(X + c + i * c * 2)} ${r(Y + c)}V${r(Y + c + (rows - 1) * c * 2)}"/>`;
      }
      return out;
    });
  }
  const curves = Math.round(4 / density);
  for (let k = 0; k < curves; k++) {
    const y = rand() * T;
    const rise = 60 + rand() * 80;
    let d = "";
    for (let x = 0; x <= T; x += 15) {
      const t = x / T;
      // flat lithium charge curve: quick rise, long plateau, final knee; returns to start so it tiles
      const v = rise * (Math.tanh(t * 10) - Math.pow(t, 12) * 1.0) ;
      d += `${x ? "L" : "M"}${x} ${r(y - v)}`;
    }
    body += `<path stroke-dasharray="2 8" d="${d}"/>`;
  }
  return { body, stroke: 1.1 };
}
