// Titan Marine Products: anchor chain and rode. Runs of chain on a long diagonal, each link an oval
// that alternates seen flat and seen edge-on, the way chain lies on a deck. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const runs = Math.round(6 / density);
  for (let k = 0; k < runs; k++) {
    const x0 = rand() * T, y0 = rand() * T;
    const a = -0.5 + rand() * 0.25;
    const ca = Math.cos(a), sa = Math.sin(a);
    const links = 8 + Math.floor(rand() * 10);
    const L = 34, W = 13;
    for (let i = 0; i < links; i++) {
      const x = x0 + ca * i * (L - 8), y = y0 + sa * i * (L - 8);
      const flat = i % 2 === 0;
      const deg = r((a * 180) / Math.PI);
      body += wrap(x, y, L, (dx, dy) => {
        const X = r(x + dx), Y = r(y + dy);
        return flat
          ? `<rect transform="rotate(${deg} ${X} ${Y})" x="${X - L / 2}" y="${Y - W}" width="${L}" height="${W * 2}" rx="${W}"/><rect transform="rotate(${deg} ${X} ${Y})" x="${X - L / 2 + 7}" y="${Y - 4}" width="${L - 14}" height="8" rx="4"/>`
          : `<rect transform="rotate(${deg} ${X} ${Y})" x="${X - L / 2}" y="${Y - 3}" width="${L}" height="6" rx="3"/>`;
      });
    }
  }
  return { body, stroke: 1.2 };
}
