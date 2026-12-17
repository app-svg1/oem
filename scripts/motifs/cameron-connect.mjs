// Cameron Connect: marine wire and cable. Cut cable ends showing their packed strands, and long twisted
// pairs running between them. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const ends = Math.round(7 / density);
  for (let e = 0; e < ends; e++) {
    const x = rand() * T, y = rand() * T, R = 22 + rand() * 22;
    body += wrap(x, y, R + 6, (dx, dy) => {
      const X = x + dx, Y = y + dy, s = R * 0.27;
      let out = `<circle cx="${r(X)}" cy="${r(Y)}" r="${r(R)}"/><circle cx="${r(X)}" cy="${r(Y)}" r="${r(s)}"/>`;
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * 6.28;
        out += `<circle cx="${r(X + Math.cos(a) * s * 2)}" cy="${r(Y + Math.sin(a) * s * 2)}" r="${r(s * 0.92)}"/>`;
      }
      return out;
    });
  }
  const pairs = Math.round(8 / density);
  for (let p = 0; p < pairs; p++) {
    const y0 = rand() * T, amp = 7 + rand() * 4, per = 34 + rand() * 18, ph = rand() * 6.28;
    const n = Math.round(T / per);
    const P = T / n;
    const a = [], b = [];
    for (let x = 0; x <= T; x += 6) {
      const s = Math.sin((6.28 * x) / P + ph) * amp;
      a.push(`${r(x)} ${r(y0 + s)}`);
      b.push(`${r(x)} ${r(y0 - s)}`);
    }
    for (const dy of [-T, 0, T]) if (y0 + dy + amp + 4 > 0 && y0 + dy - amp - 4 < T) body += `<path transform="translate(0 ${dy})" d="M${a.join("L")}M${b.join("L")}"/>`;
  }
  return { body, stroke: 1.3 };
}
