# Per-maker motifs

One file per maker, `<slug>.mjs`, exporting `draw({ rand, T, density, angle, h })` that returns
`{ body, stroke }`: SVG elements in a `T`×`T` tile (white strokes, no fill), and a default line width.
`node scripts/make-motif.mjs <slug>` turns it into `public/themes/<slug>.svg`.

Rules (docs/brand-themes-plan.md, "The motif"):

- Draw it for that maker's mood and products. Never trace or copy the maker's artwork, logo, mascot,
  background, pattern or photos, and never draw letters or the maker's name.
- Use `rand()` (seeded) for every random choice, so the file can be re-made exactly.
- Use `h.wrap(x, y, reach, shape)` for shapes that may cross the tile edge, so the tile repeats without seams.
- Keep the output under 30 KB.
