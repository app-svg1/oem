// Astel: underwater lights. Beams fanning down from lights set in a hull, with the rippled light
// net (caustics) they throw on the sea floor. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const lights = Math.round(5 / density);
  for (let i = 0; i < lights; i++) {
    const x = rand() * T;
    const y = rand() * T;
    const L = 180 + rand() * 120;
    const rays = 7 + Math.floor(rand() * 5);
    const spread = 0.5 + rand() * 0.3;
    body += wrap(x, y, L, (dx, dy) => {
      const X = x + dx;
      const Y = y + dy;
      let out = `<circle cx="${r(X)}" cy="${r(Y)}" r="9"/><circle cx="${r(X)}" cy="${r(Y)}" r="16"/>`;
      for (let k = 0; k < rays; k++) {
        const a = Math.PI / 2 + (k / (rays - 1) - 0.5) * spread * 2;
        const len = L * (0.6 + 0.4 * Math.cos((k / (rays - 1) - 0.5) * 3));
        out += `<path stroke-dasharray="${r(len * 0.5)} 8 ${r(len * 0.2)} 10" d="M${r(X + Math.cos(a) * 22)} ${r(Y + Math.sin(a) * 22)}L${r(X + Math.cos(a) * len)} ${r(Y + Math.sin(a) * len)}"/>`;
      }
      return out;
    });
  }
  // caustic net: two crossing families of wavy lines, broken into short arcs
  const rows = Math.round(12 / density);
  for (let fam = 0; fam < 2; fam++) {
    for (let i = 0; i < rows; i++) {
      const base = (i + 0.5) * (T / rows);
      const p = rand() * 6.28;
      for (let seg = 0; seg < T; seg += 75) {
        let d = "";
        for (let t = seg; t <= seg + 45; t += 15) {
          const w = 14 * Math.sin((2 * Math.PI * 4 * t) / T + p) + 6 * Math.sin((2 * Math.PI * 9 * t) / T + p * 2);
          const [X, Y] = fam ? [base + w, t] : [t, base + w];
          d += `${t === seg ? "M" : "L"}${r(X)} ${r(Y)}`;
        }
        body += `<path stroke-width="0.7" d="${d}"/>`;
      }
    }
  }
  return { body, stroke: 1 };
}
