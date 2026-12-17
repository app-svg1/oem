// Raritan: marine sanitation plumbing. A plumbing schematic of hose runs with square elbows, inline
// valve symbols (two triangles) and small flow arrows. Our own drawing.
export function draw({ rand, T, density, h }) {
  const { wrap, r } = h;
  let body = "";
  const runs = Math.round(9 / density);
  for (let i = 0; i < runs; i++) {
    let x = Math.round((rand() * T) / 30) * 30;
    let y = Math.round((rand() * T) / 30) * 30;
    const sx = x, sy = y;
    let d = `M${x} ${y}`;
    const marks = [];
    let horiz = rand() < 0.5;
    for (let s = 0; s < 4; s++) {
      const len = (3 + Math.floor(rand() * 6)) * 30 * (rand() < 0.5 ? -1 : 1);
      const nx = horiz ? x + len : x;
      const ny = horiz ? y : y + len;
      marks.push([(x + nx) / 2, (y + ny) / 2, horiz, Math.sign(len), rand()]);
      d += horiz ? `H${nx}` : `V${ny}`;
      x = nx; y = ny; horiz = !horiz;
    }
    body += wrap(sx, sy, 900, (dx, dy) => {
      let out = `<path transform="translate(${dx} ${dy})" d="${d}"/>`;
      for (const [mx, my, hz, dir, kind] of marks) {
        const X = mx + dx, Y = my + dy;
        if (X < -40 || X > T + 40 || Y < -40 || Y > T + 40) continue;
        if (kind < 0.4) {
          out += hz
            ? `<path d="M${r(X - 10)} ${r(Y - 8)}V${r(Y + 8)}L${r(X + 10)} ${r(Y - 8)}V${r(Y + 8)}Z"/>`
            : `<path d="M${r(X - 8)} ${r(Y - 10)}H${r(X + 8)}L${r(X - 8)} ${r(Y + 10)}H${r(X + 8)}Z"/>`;
        } else if (kind < 0.75) {
          out += hz
            ? `<path d="M${r(X - 6 * dir)} ${r(Y - 6)}L${r(X + 4 * dir)} ${r(Y)}L${r(X - 6 * dir)} ${r(Y + 6)}"/>`
            : `<path d="M${r(X - 6)} ${r(Y - 6 * dir)}L${r(X)} ${r(Y + 4 * dir)}L${r(X + 6)} ${r(Y - 6 * dir)}"/>`;
        } else {
          out += `<circle cx="${r(X)}" cy="${r(Y)}" r="7"/>`;
        }
      }
      return out;
    });
  }
  return { body, stroke: 1.3 };
}
