// Octopus autopilot drives: the boat finding its heading. Wandering tracks that swing side to side
// and settle onto a straight course line, with course-correction ticks and a target diamond.
// Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const tracks = Math.round(7 / density);
  for (let t = 0; t < tracks; t++) {
    const x = rand() * T, y = rand() * T;
    const a = rand() * Math.PI * 2;
    const len = 300 + rand() * 200;
    const amp = 30 + rand() * 30;
    const ca = Math.cos(a), sa = Math.sin(a);
    body += wrap(x, y, len + amp, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      let d = "";
      for (let s = 0; s <= len; s += 8) {
        const off = amp * Math.exp((-3 * s) / len) * Math.sin((s / len) * Math.PI * 5);
        const px = X + ca * s - sa * off, py = Y + sa * s + ca * off;
        d += `${s ? "L" : "M"}${r(px)} ${r(py)}`;
      }
      let out = `<path d="${d}"/>`;
      out += `<path stroke-dasharray="4 10" d="M${r(X)} ${r(Y)}L${r(X + ca * len)} ${r(Y + sa * len)}"/>`;
      const ex = X + ca * (len + 16), ey = Y + sa * (len + 16);
      out += `<path d="M${r(ex)} ${r(ey - 9)}L${r(ex + 9)} ${r(ey)}L${r(ex)} ${r(ey + 9)}L${r(ex - 9)} ${r(ey)}Z"/>`;
      for (let k = 1; k < 5; k++) {
        const s = (len * k) / 10;
        const px = X + ca * s, py = Y + sa * s;
        out += `<path d="M${r(px - sa * 8)} ${r(py + ca * 8)}L${r(px + sa * 8)} ${r(py - ca * 8)}"/>`;
      }
      return out;
    });
  }
  return { body, stroke: 1.1 };
}
