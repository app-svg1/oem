// Johnson Pump: water on the move. Streamlines flowing across the tile and parting smoothly around
// round obstacles (as in a flow diagram), with a few volute spirals where the flow is drawn into a pump.
// Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const obs = Array.from({ length: 4 }, () => ({ x: rand() * T, y: rand() * T, R: 30 + rand() * 40 }));
  const lines = Math.max(10, Math.round(15 / density));
  for (let i = 0; i < lines; i++) {
    const y0 = (i + 0.5) * (T / lines);
    let d = "";
    for (let x = 0; x <= T; x += 12) {
      let y = y0;
      for (const o of obs) {
        for (const ox of [o.x - T, o.x, o.x + T]) {
          for (const oy of [o.y - T, o.y, o.y + T]) {
            const dx = x - ox;
            const dy = y0 - oy;
            const dist2 = dx * dx + dy * dy;
            const push = (o.R * o.R * 1.6) / (dist2 + o.R * o.R);
            y += Math.sign(dy || 1) * push * o.R * 0.5;
          }
        }
      }
      d += `${x === 0 ? "M" : "L"}${r(x)} ${r(y)}`;
    }
    body += `<path d="${d}"/>`;
  }
  for (const o of obs.slice(0, 2)) {
    body += wrap(o.x, o.y, o.R * 1.6, (dx, dy) => {
      let d = "";
      for (let t = 0; t <= Math.PI * 5; t += 0.2) {
        const rad = o.R * 0.15 + (t / (Math.PI * 5)) * o.R * 0.9;
        const px = o.x + dx + Math.cos(t) * rad;
        const py = o.y + dy + Math.sin(t) * rad;
        d += `${t === 0 ? "M" : "L"}${r(px)} ${r(py)}`;
      }
      return `<path d="${d}"/>`;
    });
  }
  return { body, stroke: 1.1 };
}
