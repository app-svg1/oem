"""Contact sheets of the saved product photos, for checking them by eye.
Usage: python3 -I contact_sheet.py <manifest.json> <public dir> <out prefix> [per sheet]"""
import json, os, sys
from PIL import Image, ImageChops, ImageDraw
manifest_path, public_dir, prefix = sys.argv[1:4]
per = int(sys.argv[4]) if len(sys.argv) > 4 else 30
m = {k: v for k, v in json.load(open(manifest_path)).items() if not k.startswith("_")}
items = sorted(m.items())
cols, cell, label = 6, 220, 30
STUDIO = (0xD9, 0xDC, 0xDA)
for n in range(0, len(items), per):
    chunk = items[n:n + per]
    rows = (len(chunk) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell, rows * (cell + label)), "white")
    d = ImageDraw.Draw(sheet)
    for i, (slug, v) in enumerate(chunk):
        x, y = (i % cols) * cell, (i // cols) * (cell + label)
        # As the site shows it: the photo multiplied onto the studio grey, inside a studio-grey frame.
        im = Image.open(os.path.join(public_dir, v["file"].lstrip("/"))).convert("RGBA")
        im = Image.alpha_composite(Image.new("RGBA", im.size, (255, 255, 255, 255)), im).convert("RGB")
        im = ImageChops.multiply(im, Image.new("RGB", im.size, STUDIO))
        im.thumbnail((cell - 30, cell - 30))
        d.rectangle((x + 4, y + 4, x + cell - 5, y + cell - 5), fill=STUDIO)
        sheet.paste(im, (x + (cell - im.width) // 2, y + (cell - im.height) // 2))
        d.text((x + 4, y + cell + 2), f"{n + i + 1}. {slug[:34]}", fill="black")
    sheet.save(f"{prefix}-{n // per + 1:02d}.png")
print((len(items) + per - 1) // per, "sheets")
