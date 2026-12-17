// Thetford (marine sanitation): clean, calm fresh water. Sparse sets of ripple rings spreading from
// where a drop has landed, some ripples overlapping, with lots of quiet space between them.
// Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const sets = Math.max(4, Math.round(8 / density));
  for (let s = 0; s < sets; s++) {
    const x = rand() * T;
    const y = rand() * T;
    const rings = 3 + Math.floor(rand() * 4);
    const R0 = 10 + rand() * 10;
    const gap = 16 + rand() * 12;
    const reach = R0 + rings * gap;
    body += wrap(x, y, reach * 1.4, (dx, dy) => {
      let out = `<circle cx="${r(x + dx)}" cy="${r(y + dy)}" r="3"/>`;
      for (let k = 0; k < rings; k++) {
        const rx = R0 + k * gap;
        out += `<ellipse cx="${r(x + dx)}" cy="${r(y + dy)}" rx="${r(rx * 1.35)}" ry="${r(rx * 0.55)}"${k === rings - 1 ? ' stroke-dasharray="10 8"' : ""}/>`;
      }
      return out;
    });
  }
  return { body, stroke: 1.2 };
}
