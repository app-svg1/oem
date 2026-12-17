// EZ-Steer: holding a course. A chart-plotter track: dashed course lines between waypoint circles,
// with small heading arrows, and rudder-angle arcs marked in degrees. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const tracks = Math.round(4 / density);
  for (let t = 0; t < tracks; t++) {
    const pts = [[rand() * T, rand() * T]];
    for (let i = 0; i < 3; i++) {
      const [px, py] = pts[pts.length - 1];
      const a = rand() * Math.PI * 2;
      const d = 120 + rand() * 160;
      pts.push([px + Math.cos(a) * d, py + Math.sin(a) * d]);
    }
    const [x0, y0] = pts[0];
    body += wrap(x0, y0, 600, (dx, dy) => {
      let out = `<path stroke-dasharray="12 7" d="M${pts.map(([x, y]) => `${r(x + dx)} ${r(y + dy)}`).join("L")}"/>`;
      for (let i = 0; i < pts.length; i++) {
        const [x, y] = pts[i];
        out += `<circle cx="${r(x + dx)}" cy="${r(y + dy)}" r="9"/><circle cx="${r(x + dx)}" cy="${r(y + dy)}" r="2"/>`;
        if (i < pts.length - 1) {
          const [nx, ny] = pts[i + 1];
          const mx = (x + nx) / 2 + dx, my = (y + ny) / 2 + dy;
          const a = Math.atan2(ny - y, nx - x);
          out += `<path d="M${r(mx - Math.cos(a - 0.5) * 12)} ${r(my - Math.sin(a - 0.5) * 12)}L${r(mx)} ${r(my)}L${r(mx - Math.cos(a + 0.5) * 12)} ${r(my - Math.sin(a + 0.5) * 12)}"/>`;
        }
      }
      return out;
    });
  }
  const arcs = Math.round(3 / density);
  for (let k = 0; k < arcs; k++) {
    const x = rand() * T, y = rand() * T, R = 60 + rand() * 30;
    body += wrap(x, y, R + 14, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      let out = `<path d="M${r(X - R * Math.sin(0.7))} ${r(Y + R * Math.cos(0.7))}A${r(R)} ${r(R)} 0 0 0 ${r(X + R * Math.sin(0.7))} ${r(Y + R * Math.cos(0.7))}"/>`;
      for (let i = -4; i <= 4; i++) {
        const a = (i / 4) * 0.7;
        const l = i % 2 === 0 ? 12 : 6;
        out += `<path d="M${r(X + Math.sin(a) * R)} ${r(Y + Math.cos(a) * R)}L${r(X + Math.sin(a) * (R + l))} ${r(Y + Math.cos(a) * (R + l))}"/>`;
      }
      out += `<path d="M${r(X)} ${r(Y)}L${r(X + Math.sin(0.25) * R)} ${r(Y + Math.cos(0.25) * R)}"/>`;
      return out;
    });
  }
  return { body, stroke: 1.1 };
}
