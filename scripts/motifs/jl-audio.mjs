// JL Audio: amplifier heat-sink fins for its marine amplifiers. Blocks of long parallel fins with
// mounting holes at their ends, set at a few angles. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const blocks = Math.round(7 / density);
  for (let b = 0; b < blocks; b++) {
    const x = rand() * T, y = rand() * T;
    const fins = 6 + Math.floor(rand() * 6);
    const gap = 9 + rand() * 4;
    const len = 90 + rand() * 120;
    const ang = [0, Math.PI / 2, Math.PI / 6][Math.floor(rand() * 3)];
    const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
    body += wrap(x, y, len / 2 + fins * gap + 20, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      let out = "";
      for (let f = 0; f < fins; f++) {
        const o = (f - fins / 2) * gap;
        const l = len * (f === 0 || f === fins - 1 ? 0.8 : 1);
        out += `<path d="M${r(X + nx * o - ux * l / 2)} ${r(Y + ny * o - uy * l / 2)}L${r(X + nx * o + ux * l / 2)} ${r(Y + ny * o + uy * l / 2)}"/>`;
      }
      const e = len / 2 + 14;
      out += `<circle cx="${r(X + ux * e)}" cy="${r(Y + uy * e)}" r="4"/><circle cx="${r(X - ux * e)}" cy="${r(Y - uy * e)}" r="4"/>`;
      return out;
    });
  }
  return { body, stroke: 1.4 };
}
