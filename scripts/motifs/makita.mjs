// Makita: the workshop bench. A loose field of hex nuts, washers and screw heads (Phillips and slotted)
// lying at random turns, spaced on an even pitch like a parts tray. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { r } = h;
  let body = "";
  const pitch = Math.round(90 * density);
  const cells = Math.floor(T / pitch);
  const p = T / cells;
  for (let j = 0; j < cells; j++) {
    for (let i = 0; i < cells; i++) {
      if (rand() < 0.35) continue;
      const x = i * p + p / 2 + (rand() - 0.5) * p * 0.3;
      const y = j * p + p / 2 + (rand() - 0.5) * p * 0.3;
      const a = rand() * 60;
      const kind = rand();
      const R = 14 + rand() * 9;
      let g = "";
      if (kind < 0.4) {
        let d = "";
        for (let k = 0; k < 6; k++) {
          const t = ((k * 60 + a) * Math.PI) / 180;
          d += `${k ? "L" : "M"}${r(x + Math.cos(t) * R)} ${r(y + Math.sin(t) * R)}`;
        }
        g = `<path d="${d}Z"/><circle cx="${r(x)}" cy="${r(y)}" r="${r(R * 0.5)}"/>`;
      } else if (kind < 0.65) {
        g = `<circle cx="${r(x)}" cy="${r(y)}" r="${r(R)}"/><circle cx="${r(x)}" cy="${r(y)}" r="${r(R * 0.45)}"/>`;
      } else {
        const t = (a * Math.PI) / 180;
        const c = Math.cos(t) * R * 0.55;
        const s = Math.sin(t) * R * 0.55;
        const cross = kind < 0.85;
        g = `<circle cx="${r(x)}" cy="${r(y)}" r="${r(R)}"/><path d="M${r(x - c)} ${r(y - s)}L${r(x + c)} ${r(y + s)}${cross ? `M${r(x + s)} ${r(y - c)}L${r(x - s)} ${r(y + c)}` : ""}"/>`;
      }
      body += g;
    }
  }
  return { body, stroke: 1.1 };
}
