// Kent: life-jacket webbing for its vests and suits. Pairs of straps crossing the page, each with a row of
// stitching down its length and a box-and-cross stitch where it would be sewn down. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const straps = Math.round(9 / density);
  for (let s = 0; s < straps; s++) {
    const x = rand() * T, y = rand() * T;
    const ang = [Math.PI / 4, -Math.PI / 4, Math.PI / 2][Math.floor(rand() * 3)];
    const len = 180 + rand() * 180, w = 16 + rand() * 6;
    const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
    const b = -len / 2 + 30 + rand() * (len - 60);
    body += wrap(x, y, len / 2 + 30, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      const P = (a, b) => `${r(X + ux * a + nx * b)} ${r(Y + uy * a + ny * b)}`;
      let out = `<path d="M${P(-len / 2, -w / 2)}L${P(len / 2, -w / 2)}M${P(-len / 2, w / 2)}L${P(len / 2, w / 2)}"/>`;
      out += `<path stroke-dasharray="5 5" d="M${P(-len / 2, -w / 2 + 4)}L${P(len / 2, -w / 2 + 4)}M${P(-len / 2, w / 2 - 4)}L${P(len / 2, w / 2 - 4)}"/>`;
      out += `<path d="M${P(b, -w / 2 + 4)}L${P(b + w, -w / 2 + 4)}L${P(b + w, w / 2 - 4)}L${P(b, w / 2 - 4)}ZM${P(b, -w / 2 + 4)}L${P(b + w, w / 2 - 4)}M${P(b + w, -w / 2 + 4)}L${P(b, w / 2 - 4)}"/>`;
      return out;
    });
  }
  return { body, stroke: 1.3 };
}
