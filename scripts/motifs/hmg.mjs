// HMG (HiTide): T-tops and towers. Welded aluminium tube frames: pairs of parallel lines bending
// through rounded corners, with weld rings at the joints and rod-holder circles along the top rail.
// Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const frames = Math.round(8 / density);
  for (let f = 0; f < frames; f++) {
    const x = rand() * T, y = rand() * T;
    const w = 160 + rand() * 120, ht = 110 + rand() * 80, rad = 26, g = 8;
    const holders = 3 + Math.floor(rand() * 3);
    body += wrap(x, y, w + ht, (dx, dy) => {
      const X = x + dx, Y = y + dy;
      let out = "";
      for (const o of [0, g]) {
        out += `<path d="M${r(X + o)} ${r(Y + ht)}V${r(Y + rad + o)}Q${r(X + o)} ${r(Y + o)} ${r(X + rad + o)} ${r(Y + o)}H${r(X + w - rad - o)}Q${r(X + w - o)} ${r(Y + o)} ${r(X + w - o)} ${r(Y + rad + o)}V${r(Y + ht)}"/>`;
      }
      out += `<path d="M${r(X - 6)} ${r(Y + ht)}h${g + 12}M${r(X + w - g - 6)} ${r(Y + ht)}h${g + 12}"/>`;
      for (let i = 1; i <= holders; i++) {
        const hx = X + (w * i) / (holders + 1);
        out += `<ellipse cx="${r(hx)}" cy="${r(Y - 14)}" rx="7" ry="3"/><path d="M${r(hx - 5)} ${r(Y - 13)}L${r(hx - 3)} ${r(Y)}M${r(hx + 5)} ${r(Y - 13)}L${r(hx + 3)} ${r(Y)}"/>`;
      }
      out += `<path d="M${r(X + g)} ${r(Y + ht * 0.55)}H${r(X + w - g)}M${r(X + g)} ${r(Y + ht * 0.55 + g)}H${r(X + w - g)}"/>`;
      return out;
    });
  }
  return { body, stroke: 1.1 };
}
