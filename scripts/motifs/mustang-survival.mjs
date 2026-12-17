// Mustang Survival: rough water, the conditions its gear is made for. Steep swell lines that curl
// into breaking crests, with spray flecks thrown off the tops. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { r } = h;
  let body = "";
  const rows = Math.round(10 / density);
  const gap = T / rows;
  for (let i = 0; i < rows; i++) {
    const y0 = i * gap + rand() * gap * 0.3;
    const crests = 3 + Math.floor(rand() * 2); // whole number of crests per tile keeps it seamless
    const phase = rand() * Math.PI * 2;
    const amp = 14 + rand() * 12;
    const wave = (x) => y0 - amp * Math.pow((Math.sin((x / T) * Math.PI * 2 * crests + phase) + 1) / 2, 2.4);
    let d = "";
    for (let x = 0; x <= T; x += 10) d += `${x ? "L" : "M"}${x} ${r(wave(x))}`;
    body += `<path d="${d}"/>`;
    for (let c = 0; c < crests; c++) {
      const peak = ((((Math.PI / 2 - phase) / (Math.PI * 2) + c / crests) % 1) + 1) % 1 * T;
      const py = wave(peak);
      body += `<path d="M${r(peak - 6)} ${r(py)}q14 -12 26 0q-8 -2 -10 8"/>`;
      for (let s = 0; s < 4; s++) {
        const sx = peak + 10 + rand() * 30, sy = py - 8 - rand() * 18;
        if (sx > 2 && sx < T - 2) body += `<circle cx="${r(sx)}" cy="${r(sy)}" r="1.6"/>`;
      }
    }
  }
  return { body, stroke: 1.2 };
}
