"""Cut the plain white/light studio background out of product photos (for the department page's #1 picks).

For each public/photos/products/*.webp whose border is almost all near-white, flood-fills the background
from the edges to transparent (soft edge) and writes public/photos/cutouts/<same name>.webp, plus a
list of the photos that have a cutout in src/components/department/cutouts.json. Photos on grey or busy
backgrounds are skipped and keep the pool of light. Run: python3 scripts/make-cutouts.py (slow, ~7 min). Only the cutouts the department pages use (the
categories' #1 picks) are committed; delete the rest and trim cutouts.json to match.
"""
import json
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/photos/products"
OUT = ROOT / "public/photos/cutouts"
LIST = ROOT / "src/components/department/cutouts.json"
LIGHT = 236  # a pixel counts as background when all channels are at least this


def cutout(path: Path):
    im = Image.open(path).convert("RGBA")
    a = np.asarray(im).astype(np.int16)
    h, w = a.shape[:2]
    light = (a[:, :, :3].min(axis=2) >= LIGHT) | (a[:, :, 3] < 20)
    border = np.concatenate([light[0], light[-1], light[:, 0], light[:, -1]])
    if border.mean() < 0.9:
        return None
    bg = np.zeros((h, w), bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if light[y, x] and not bg[y, x]:
                bg[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if light[y, x] and not bg[y, x]:
                bg[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and light[ny, nx] and not bg[ny, nx]:
                bg[ny, nx] = True
                q.append((ny, nx))
    if bg.mean() < 0.15 or bg.mean() > 0.97:
        return None
    alpha = Image.fromarray(np.where(bg, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    im.putalpha(alpha)
    return im


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    done = []
    for p in sorted(SRC.glob("*.webp")):
        im = cutout(p)
        if im is None:
            continue
        im.save(OUT / p.name, "WEBP", quality=88, method=6)
        done.append(f"/photos/products/{p.name}")
    LIST.write_text(json.dumps(done, indent=0) + "\n")
    print(f"{len(done)} cutouts")


if __name__ == "__main__":
    main()
