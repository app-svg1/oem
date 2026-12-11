# bestfor.boats logo

- `bestfor-boats-logo.svg` / `.png`: navy letters, for white or light backgrounds.
- `bestfor-boats-logo-white.svg` / `.png`: white letters, for navy or photo backgrounds.
- `bestfor-boats-mark.svg`, `bestfor-boats-mark-512.png`: the "b." badge, for favicons, app icons and social avatars.

**Type.** Barlow Semi Condensed (SIL Open Font License): "bestfor" in Medium, "boats" in ExtraBold. The letters are outlined, so no font is needed to show the logo.

**Colours.** Navy `#0C1E24` or white for the letters; the dot is always accent orange `#FF7F4D`. Don't recolour the dot or set the logo in orange.

**Spacing.** Keep clear space around the logo of at least the height of the dot's diameter times two. Don't stretch, outline, or add effects. Smallest size: 18px tall on screen (use the badge below that).

**In the site.** `src/components/site/logo-paths.ts` holds the same outlines; `Logo` and `Wordmark` in `src/components/site/Wordmark.tsx` draw them. The favicon is `src/app/icon.svg`, the iPhone icon `src/app/apple-icon.png`.

**Rebuilding.** `build-logo.py` makes every file here. It needs `fonttools` and `uharfbuzz` from pip, and the Barlow TTFs from github.com/google/fonts (ofl/barlowsemicondensed). Run it with `FINAL=<out dir> python build-logo.py <fonts dir> <scratch dir>`.
