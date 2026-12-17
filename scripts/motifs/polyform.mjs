// Polyform: fenders and buoys riding the water. Round buoys and long fenders floating at a slight tilt,
// each sitting in its own set of spreading ripple rings. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const n = Math.round(9 / density);
  for (let i = 0; i < n; i++) {
    const x = rand() * T;
    const y = rand() * T;
    const tilt = -20 + rand() * 40;
    const buoy = rand() < 0.5;
    const s = 0.8 + rand() * 0.6;
    const rings = 2 + Math.floor(rand() * 3);
    body += wrap(x, y, 160, (dx, dy) => {
      const X = r(x + dx);
      const Y = r(y + dy);
      let out = "";
      for (let k = 1; k <= rings; k++) {
        const rx = r((34 + k * 26) * s);
        out += `<ellipse cx="${X}" cy="${r(y + dy + 30 * s)}" rx="${rx}" ry="${r(rx * 0.28)}" stroke-dasharray="${k === rings ? "6 10" : "none"}"/>`;
      }
      if (buoy) {
        const R = 24 * s;
        out += `<g transform="translate(${X} ${Y}) rotate(${r(tilt)})"><circle r="${r(R)}"/><circle cy="${r(-R - 7)}" r="6"/><path d="M${r(-R * 0.7)} ${r(R * 0.2)}Q0 ${r(R * 0.55)} ${r(R * 0.7)} ${r(R * 0.2)}"/></g>`;
      } else {
        const L = 74 * s;
        const W = 20 * s;
        out += `<g transform="translate(${X} ${Y}) rotate(${r(70 + tilt)})"><rect x="${r(-L / 2)}" y="${r(-W)}" width="${r(L)}" height="${r(W * 2)}" rx="${r(W)}"/><path d="M${r(-L / 2 - 8)} 0h8M${r(L / 2)} 0h8M${r(-L / 4)} ${r(-W)}v${r(W * 2)}M${r(L / 4)} ${r(-W)}v${r(W * 2)}"/></g>`;
      }
      return out;
    });
  }
  return { body, stroke: 1.1 };
}
