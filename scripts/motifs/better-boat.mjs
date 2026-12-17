// Better Boat: boat cleaners. The looping track of a hand wiping a hull: trochoid scrub loops in
// long overlapping passes. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { r } = h;
  let body = "";
  const passes = Math.round(7 / density);
  const gap = T / passes;
  for (let i = 0; i < passes; i++) {
    const y0 = (i + 0.5) * gap + (rand() - 0.5) * 20;
    const R = 14 + rand() * 10;
    const loops = [18, 20, 24][Math.floor(rand() * 3)];
    const step = T / loops;
    const k = 1.6 + rand() * 0.5;
    const tilt = gap * 0.25;
    let d = "";
    for (let t = 0; t <= loops * Math.PI * 2 + 0.001; t += 0.32) {
      const x = (t / (Math.PI * 2)) * step - Math.sin(t) * R * k * 0.5;
      const y = y0 - Math.cos(t) * R + Math.sin((2 * Math.PI * x) / T) * tilt;
      d += `${d ? "L" : "M"}${r(x)} ${r(y)}`;
    }
    body += `<path d="${d}"/>`;
  }
  return { body, stroke: 0.9 };
}
