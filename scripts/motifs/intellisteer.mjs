// IntelliSteer: wireless steering from a handheld remote. Signal arcs spreading from small
// transmitter points, crossed by dotted link lines with little pulse marks. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const tx = Math.round(11 / density);
  const nodes = [];
  for (let k = 0; k < tx; k++) {
    const x = rand() * T, y = rand() * T;
    const dir = rand() * Math.PI * 2;
    const rings = 3 + Math.floor(rand() * 3);
    nodes.push([x, y]);
    body += wrap(x, y, 24 + rings * 22, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      let out = `<rect x="${r(X - 5)}" y="${r(Y - 9)}" width="10" height="18" rx="3"/>`;
      for (let i = 1; i <= rings; i++) {
        const R = 16 + i * 22, s = 0.65;
        out += `<path d="M${r(X + Math.cos(dir - s) * R)} ${r(Y + Math.sin(dir - s) * R)}A${R} ${R} 0 0 1 ${r(X + Math.cos(dir + s) * R)} ${r(Y + Math.sin(dir + s) * R)}"/>`;
      }
      return out;
    });
  }
  for (let k = 0; k < nodes.length; k++) {
    const [x, y] = nodes[k];
    const [nx, ny] = nodes[(k + 1) % nodes.length];
    body += `<path stroke-dasharray="1 9" d="M${r(x)} ${r(y)}L${r(nx)} ${r(ny)}"/>`;
    const mx = (x + nx) / 2, my = (y + ny) / 2;
    body += `<path d="M${r(mx - 10)} ${r(my)}l4 -8l4 16l4 -8"/>`;
  }
  return { body, stroke: 1.1 };
}
