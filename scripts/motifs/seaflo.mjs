// SEAFLO: pump impellers and the flow they move, for its bilge pumps. Small impellers with curved vanes,
// and streamlines that bend around them. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const imps = Math.round(7 / density);
  for (let i = 0; i < imps; i++) {
    const x = rand() * T, y = rand() * T, R = 26 + rand() * 30;
    const vanes = 5 + Math.floor(rand() * 4), rot = rand() * 6.28;
    body += wrap(x, y, R + 6, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      let out = `<circle cx="${r(X)}" cy="${r(Y)}" r="${r(R)}"/><circle cx="${r(X)}" cy="${r(Y)}" r="${r(R * 0.22)}"/>`;
      for (let v = 0; v < vanes; v++) {
        const a = rot + (v / vanes) * 6.28;
        const a2 = a + 0.9;
        out += `<path d="M${r(X + Math.cos(a) * R * 0.22)} ${r(Y + Math.sin(a) * R * 0.22)}Q${r(X + Math.cos(a + 0.2) * R * 0.7)} ${r(Y + Math.sin(a + 0.2) * R * 0.7)} ${r(X + Math.cos(a2) * R * 0.95)} ${r(Y + Math.sin(a2) * R * 0.95)}"/>`;
      }
      return out;
    });
  }
  const lines = Math.round(14 / density);
  const amp = 14 + rand() * 10, ph = rand() * 6.28;
  for (let l = 0; l < lines; l++) {
    const y0 = (l + rand() * 0.5) * (T / lines);
    const n = [1, 2, 3][Math.floor(rand() * 3)];
    const pts = [];
    for (let x = 0; x <= T; x += 15) pts.push(`${r(x)} ${r(y0 + amp * Math.sin((6.28 * n * x) / T + ph + l * 0.7))}`);
    const dash = `${40 + Math.floor(rand() * 80)} ${20 + Math.floor(rand() * 40)}`;
    body += `<path stroke-dasharray="${dash}" d="M${pts.join("L")}"/>`;
  }
  return { body, stroke: 1.3 };
}
