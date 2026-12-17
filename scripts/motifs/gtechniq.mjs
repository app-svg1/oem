// Gtechniq (marine): water beading off a freshly coated hull. Droplets of many sizes, each with a small
// highlight arc, gathered in loose clusters. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  const drops = [];
  const clusters = Array.from({ length: 6 }, () => [rand() * T, rand() * T]);
  const target = Math.round(150 / density);
  for (let tries = 0; drops.length < target && tries < 6000; tries++) {
    const [cx, cy] = clusters[Math.floor(rand() * clusters.length)];
    const a = rand() * Math.PI * 2;
    const d = Math.abs(rand() + rand() - 1) * 260;
    const x = (cx + Math.cos(a) * d + T) % T;
    const y = (cy + Math.sin(a) * d + T) % T;
    const rad = 3 + Math.pow(rand(), 2.2) * 24;
    if (drops.some(([px, py, pr]) => Math.hypot(px - x, py - y) < pr + rad + 6)) continue;
    drops.push([x, y, rad]);
  }
  let body = "";
  for (const [x, y, rad] of drops) {
    body += wrap(x, y, rad, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      const hl = rad * 0.55;
      const arc = rad > 7 ? `<path stroke-width="1.6" d="M${r(X - hl)} ${r(Y - hl * 0.3)}A${r(hl)} ${r(hl)} 0 0 1 ${r(X - hl * 0.2)} ${r(Y - hl)}"/>` : "";
      return `<circle cx="${r(X)}" cy="${r(Y)}" r="${r(rad)}"/>${arc}`;
    });
  }
  return { body, stroke: 1.1 };
}
