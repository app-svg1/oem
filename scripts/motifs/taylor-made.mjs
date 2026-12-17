// Taylor Made: boat canvas and covers, crafted by hand. Panels of marine canvas joined by double
// stitched seams, with brass-style grommets along the hems and a few snap fasteners. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { r } = h;
  let body = "";
  const cols = Math.max(2, Math.round(3 / density));
  const w = T / cols;
  let seams = "";
  let stitch = "";
  for (let i = 0; i < cols; i++) {
    const x = i * w + (rand() - 0.5) * 30;
    // a seam: fold line, then two stitch rows either side
    seams += `M${r(x)} 0V${T}`;
    stitch += `M${r(x - 8)} 0V${T}M${r(x + 8)} 0V${T}`;
  }
  const rows = 3;
  const hgt = T / rows;
  for (let j = 0; j < rows; j++) {
    const y = j * hgt + 60;
    seams += `M0 ${r(y)}H${T}`;
    stitch += `M0 ${r(y + 9)}H${T}`;
    // grommets along the hem
    for (let x = 30; x < T; x += 90) {
      body += `<circle cx="${r(x)}" cy="${r(y + 30)}" r="9"/><circle cx="${r(x)}" cy="${r(y + 30)}" r="4"/>`;
    }
  }
  for (let k = 0; k < 8; k++) {
    const x = rand() * T;
    const y = rand() * T;
    body += `<circle cx="${r(x)}" cy="${r(y)}" r="7"/><path d="M${r(x - 3)} ${r(y)}h6"/>`;
  }
  body += `<path d="${seams}"/><path stroke-dasharray="7 6" d="${stitch}"/>`;
  return { body, stroke: 1.1 };
}
