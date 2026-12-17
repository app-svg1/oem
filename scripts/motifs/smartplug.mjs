// SmartPlug: shore power connections. Loose loops of shore power cord wandering across the tile, each
// ending in a plug face (round face, three pins in a triangle, locking collar), drawn as plan views.
// Our own drawing; no lightning bolts or logo shapes.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const cords = Math.max(3, Math.round(5 / density));
  for (let c = 0; c < cords; c++) {
    // A cord that runs exactly one tile across, so it joins its copy at the seam.
    const y0 = (c + 0.5) * (T / cords) + (rand() - 0.5) * 40;
    const a1 = 20 + rand() * 30;
    const k = 1 + Math.floor(rand() * 2);
    const p = rand() * Math.PI * 2;
    const loopAt = rand() * T;
    let d = "";
    for (let x = 0; x <= T; x += 10) {
      let y = y0 + a1 * Math.sin((2 * Math.PI * k * x) / T + p);
      d += `${x === 0 ? "M" : "L"}${r(x)} ${r(y)}`;
    }
    body += `<path d="${d}"/>`;
    const ly = y0 + a1 * Math.sin((2 * Math.PI * k * loopAt) / T + p);
    const lr = 22 + rand() * 12;
    body += wrap(loopAt, ly, lr * 2, (dx, dy) => `<circle cx="${r(loopAt + dx)}" cy="${r(ly - lr + dy)}" r="${r(lr)}"/>`);
  }
  const plugs = 6 + Math.floor(rand() * 3);
  for (let i = 0; i < plugs; i++) {
    const x = rand() * T;
    const y = rand() * T;
    const R = 18 + rand() * 14;
    const rot = rand() * Math.PI * 2;
    body += wrap(x, y, R + 12, (dx, dy) => {
      const cx = x + dx;
      const cy = y + dy;
      let s = `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(R)}"/><circle cx="${r(cx)}" cy="${r(cy)}" r="${r(R + 8)}" stroke-dasharray="6 5"/>`;
      for (let p = 0; p < 3; p++) {
        const a = rot + (p / 3) * Math.PI * 2;
        const px = cx + Math.cos(a) * R * 0.5;
        const py = cy + Math.sin(a) * R * 0.5;
        s += `<path d="M${r(px - Math.sin(a) * 4)} ${r(py + Math.cos(a) * 4)}L${r(px + Math.sin(a) * 4)} ${r(py - Math.cos(a) * 4)}"/>`;
      }
      return s;
    });
  }
  return { body, stroke: 1.2 };
}
