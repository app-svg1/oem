// Wera: hand tools. Hex bolt heads and sockets seen end-on, with a few hex keys lying across them,
// on a loose workbench scatter. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const hex = (X, Y, R, rot) => {
    let d = "";
    for (let k = 0; k < 6; k++) {
      const a = rot + (k * Math.PI) / 3;
      d += `${k ? "L" : "M"}${r(X + Math.cos(a) * R)} ${r(Y + Math.sin(a) * R)}`;
    }
    return d + "Z";
  };
  const heads = Math.round(22 / density);
  for (let i = 0; i < heads; i++) {
    const x = rand() * T;
    const y = rand() * T;
    const R = 12 + rand() * 22;
    const rot = rand() * Math.PI;
    const socket = rand() < 0.4;
    body += wrap(x, y, R * 1.5, (dx, dy) =>
      socket
        ? `<circle cx="${r(x + dx)}" cy="${r(y + dy)}" r="${r(R * 1.35)}"/><path d="${hex(x + dx, y + dy, R * 0.8, rot)}"/>`
        : `<path d="${hex(x + dx, y + dy, R, rot)}"/><circle cx="${r(x + dx)}" cy="${r(y + dy)}" r="${r(R * 0.62)}"/>`
    );
  }
  const keys = Math.round(6 / density);
  for (let i = 0; i < keys; i++) {
    const x = rand() * T;
    const y = rand() * T;
    const L = 90 + rand() * 90;
    const S = 28 + rand() * 14;
    const w = 7;
    const a = rand() * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const P = (u, v) => `${r(x + u * c - v * s)} ${r(y + u * s + v * c)}`;
    body += wrap(x, y, L + S, (dx, dy) => {
      const Q = (u, v) => P(u, v).split(" ").map((n, i) => r(+n + (i ? dy : dx))).join(" ");
      return `<path d="M${Q(0, 0)}L${Q(L, 0)}Q${Q(L + w, 0)} ${Q(L + w, w)}L${Q(L + w, S)}L${Q(L, S)}L${Q(L, w)}L${Q(0, w)}Z"/>`;
    });
  }
  return { body, stroke: 1.1 };
}
