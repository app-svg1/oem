"""Download the chosen image for each product, check it, and save a web copy.
Usage: python3 -I get_images.py <candidates.json> <raw dir> <public photos dir> <manifest.json> [--only slug,slug]
Raw downloads (untrusted) stay in <raw dir>; only re-encoded WebP files go to <public photos dir>."""
import io, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

cands_path, raw_dir, out_dir, manifest_path = sys.argv[1:5]
only = set(sys.argv[sys.argv.index("--only") + 1].split(",")) if "--only" in sys.argv else None
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
BAD = re.compile(r"logo|favicon|placeholder|default[-_]?(og|share|image)|social[-_]share|share[-_]preview|og[-_]default|blank\.|spacer|sprite|icon[-_]|/icons?/|gstatic\.com|\.svg(\?|$)", re.I)
MAX = 1600
MIN_SIDE = 280

cands = json.load(open(cands_path))
# an image a site shows for three or more different products is a banner, not a product photo
_uses = {}
for _c in cands.values():
    for _u in {x["image"] for x in _c["candidates"]}:
        _uses[_u] = _uses.get(_u, 0) + 1
SHARED = {u for u, n in _uses.items() if n >= 3}
manifest = json.load(open(manifest_path)) if os.path.exists(manifest_path) else {}
overrides = manifest.get("_overrides", {})   # slug -> image URL chosen by hand, or "" to leave the product without a photo
crops = manifest.get("_crop", {})            # slug -> [left, top, right, bottom] in source pixels, to cut off captions printed on the image

def ordered(c):
    good = [x for x in c["candidates"] if not BAD.search(x["image"]) and x["image"] not in SHARED]
    return sorted(good, key=lambda x: 0 if x["kind"] == "ld" else 1)

def download(url, dest):
    r = subprocess.run(["curl", "-sL", "--max-time", "30", "-A", UA, "-o", dest, url], capture_output=True, timeout=45)
    return r.returncode == 0 and os.path.exists(dest) and os.path.getsize(dest) > 0

def save(slug, url, page):
    raw = os.path.join(raw_dir, slug)
    tag = raw + ".url"   # the URL the cached download came from
    cached = os.path.exists(raw) and os.path.exists(tag) and open(tag).read() == url
    if not cached:
        if not download(url, raw):
            return None, "download failed"
        open(tag, "w").write(url)
    try:
        im = Image.open(raw)
        im.load()
    except Exception as e:
        return None, f"not an image ({type(e).__name__})"
    if slug in crops:
        im = im.crop(tuple(crops[slug]))
    w, h = im.size
    if min(w, h) < MIN_SIDE:
        return None, f"too small {w}x{h}"
    im = im.convert("RGBA") if (im.mode in ("RGBA", "LA", "P") ) else im.convert("RGB")
    im.thumbnail((MAX, MAX))
    name = f"{slug}.webp"
    im.save(os.path.join(out_dir, name), "WEBP", quality=82, method=6)
    return {"file": f"/photos/products/{name}", "image": url, "page": page, "size": list(im.size)}, None

def work(slug):
    c = cands[slug]
    if slug in overrides:
        url = overrides[slug]
        if not url:
            return slug, None, "left without a photo by hand"
        res, err = save(slug, url, c["pages"][0] if c["pages"] else url)
        return slug, res, err
    errs = []
    for x in ordered(c)[:3]:
        res, err = save(slug, x["image"], x["page"])
        if res:
            return slug, res, None
        errs.append(err)
    return slug, None, "; ".join(errs) or "no candidate"

os.makedirs(raw_dir, exist_ok=True)
os.makedirs(out_dir, exist_ok=True)
slugs = [s for s in cands if (only is None or s in only)]
with ThreadPoolExecutor(8) as ex:
    results = list(ex.map(work, slugs))
missing = {}
for slug, res, err in results:
    if res:
        manifest[slug] = res
    else:
        manifest.pop(slug, None)
        missing[slug] = err
manifest["_overrides"] = overrides
manifest["_crop"] = crops
json.dump(manifest, open(manifest_path, "w"), indent=1, sort_keys=True)
print(f"{sum(1 for _, r, _ in results if r)} saved, {len(missing)} without a photo")
for s, e in sorted(missing.items()):
    print(" -", s, ":", e)
