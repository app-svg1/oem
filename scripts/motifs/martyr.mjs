// Martyr: sacrificial anodes at work. Cast anode bars and collars (rounded blocks with their mounting
// holes) scattered at angles, with faint dashed current lines arcing between them, like a corrosion
// diagram of protected metal. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const n = Math.round(20 / density);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const x = rand() * T;
    const y = rand() * T;
    pts.push([x, y]);
    const a = rand() * 180;
    const kind = rand();
    const w = 110 + rand() * 60;
    const hh = 34 + rand() * 12;
    const R = 38 + rand() * 18;
    body += wrap(x, y, 90, (dx, dy) => {
      const X = r(x + dx);
      const Y = r(y + dy);
      if (kind < 0.55) {
        // bar anode: rounded block with two bolt holes and a cast seam
        return `<g transform="translate(${X} ${Y}) rotate(${r(a)})"><rect x="${r(-w / 2)}" y="${r(-hh / 2)}" width="${r(w)}" height="${r(hh)}" rx="${r(hh / 2.4)}"/><circle cx="${r(-w / 3.2)}" cy="0" r="6"/><circle cx="${r(w / 3.2)}" cy="0" r="6"/><path d="M${r(-w / 2 + 6)} ${r(hh / 2 - 6)}H${r(w / 2 - 6)}"/></g>`;
      }
      // collar anode: two half rings with screw lugs
      return `<g transform="translate(${X} ${Y}) rotate(${r(a)})"><circle r="${r(R)}"/><circle r="${r(R * 0.55)}"/><path d="M${r(-R - 9)} -6h9v12h-9zM${r(R)} -6h9v12h-9zM0 ${r(-R)}V${r(-R * 0.55)}M0 ${r(R * 0.55)}V${r(R)}"/></g>`;
    });
  }
  // current lines: gentle dashed arcs between neighbouring anodes
  let d = "";
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    if (Math.hypot(x2 - x1, y2 - y1) > 380) continue;
    const mx = (x1 + x2) / 2 + (y2 - y1) * 0.25;
    const my = (y1 + y2) / 2 - (x2 - x1) * 0.25;
    d += `M${r(x1)} ${r(y1)}Q${r(mx)} ${r(my)} ${r(x2)} ${r(y2)}`;
  }
  body += `<path stroke-dasharray="3 9" d="${d}"/>`;
  return { body, stroke: 1.2 };
}
