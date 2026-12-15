# Placeholder photos and video

These photos and the hero video stand in for the Stitch design's images until the real ones are shot or licensed. Replace each one before launch: drop the new file in the same folder, change the path in the content file, and keep the alt text accurate.

| File | Used for | Set in | Source |
| --- | --- | --- | --- |
| `public/video/home/wake-1920.mp4`, `wake-1280.mp4`, `wake-poster.jpg` | Home hero video (16 s loop) and its first frame | `content/home.json` | Pexels video 8435981 (aerial speedboat wake), trimmed to a seamless loop and re-encoded |
| `public/photos/home/hero-florida.jpg` | Home hero when there is no video | `content/home.json` | Sportsman Boats product photo (Open 232), cropped |
| `public/photos/home/boat-side.jpg` | Boat diagram | `content/boat-diagram.json` | Sportsman Boats side-view render, placed on the navy stage |
| `public/photos/categories/lithium-batteries.jpg` | Home tile | `content/categories.json` | Sportsman Boats product photo (battery install) |
| `public/photos/categories/bilge-pumps.jpg` | Home tile | `content/categories.json` | BoatUS article photo |
| `public/photos/categories/ceramic-coatings.jpg` | Home tile | `content/categories.json` | Sportsman Boats product photo |
| `public/photos/categories/boat-covers.jpg` | Not used: the boat covers category was dropped on 2026-12-11. Kept in case it comes back | — | Pexels photo 19750385 |

Apart from the Pexels files (free to use under the Pexels licence), none of these are cleared for commercial use. They show other companies' boats and branding, so swap them before the site goes public.

## Brand logos

`public/brands/*` (72 files, added 2026-12-15) are the makers' own logos, downloaded from each maker's website (header logo or brand page; a few from the parent company's brand page). Rasters were resized to at most 640 px and their empty margins trimmed; SVGs had scripts and event handlers stripped and a width and height added. The page each came from is in that brand's `sources` or `website` in `content/brands.json`. Logos are trademarks used to identify the maker; check each maker's brand guidelines before launch. No logo yet for Attwood, Fusion, JL Audio, Kenwood and Le Tonkinois (sites block downloads or show no usable file).

## Product photos

`public/photos/products/*.webp` (105 files added 2026-12-11, 138 more on 2026-12-15) are the makers' own product images, taken from the product page each product cites. A flat light background was turned white and the empty margin trimmed; nothing else was changed. `scripts/import-bestfor-boats/photos.json` lists every one with the image URL and page it came from; `content/products/*.json` points to them through `photo` and `photoAlt`. They are not cleared for commercial use either. Before launch, get permission from each maker (most share press or dealer images) or replace them with our own studio shots.

Some show a sibling model or the whole series where the maker has one photo for several sizes (Rule bilge and livewell pumps, Johnson UltimaBilge, Sea-Shield shaft anodes, Scanstrut outlets, Shurflo Pro Blaster). A few are lifestyle shots rather than studio shots (Kent immersion suits, Onyx rearming kits and throwable cushions, Spinlock Deckvest, Abyss reel batteries, South Wind flagpoles and hose hammock, Taylor Made fenders, ZipStiks).

On 2026-12-15 the 146 products without a photo were searched by hand on each maker's own site (or its parent's brand site, e.g. xylem.com for Rule and Jabsco, epifanes.nl for Epifanes, navico.com for Lenco); 138 got one. Many are series shots of one representative model (Rule, Perko, Martyr, Dutton-Lainson, Wera, Epifanes ranges, Dock Edge, Turning Point). Replace these first: six Bennett trim-tab images are the maker's montages with model labels and warranty badges; the Rocna Mk II image is CMP Group's launch press photo with the anchor's designer; Bombora vests and Dock Edge mooring whips are outdoor shots; Turning Point Hustler, Yamaha propeller and Cobra UL1426 images are small (the largest each maker publishes). Xylem captions were cropped off (`_crop`). Eight products still have no photo: Attwood Tsunami aerator, three HMG products and Kenwood KFC-1653MRW (their sites block downloads), EDURA panels (no clean product shot), and Cobra UL hook-up wire and UL 3311 battery cable (the maker shows only a generic spool).

To replace the hero video: export a muted loop of 10–20 seconds at 1920 wide (H.264 MP4, about 2–4 MB) and a 1280-wide copy for phones, save its first frame as the poster JPEG, and set all three paths in `content/home.json`. Optionally add AV1 WebM copies (`heroVideoWebm`, `heroVideoSmallWebm`; e.g. `ffmpeg -i in.mp4 -an -c:v libsvtav1 -crf 38 -preset 6 -g 50 -pix_fmt yuv420p10le out.webm`), which supporting browsers download instead, about 30% smaller. Set `heroVideo` to null to fall back to `heroPhoto`.

The boat diagram's label pills sit at each hotspot's `x`/`y` and point at `tx`/`ty` (percent of the stage) in `content/boat-diagram.json`; `zones` sets the tabs above the boat. With a different boat photo, move the targets onto the new parts and keep the pills off the boat.
