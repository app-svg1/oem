"""Find each product's main image on its maker page (og:image, twitter:image or JSON-LD Product image).
Usage: python3 -I find_images.py <content dir> <pages dir> <out.json>
Pages are fetched with curl and cached in <pages dir>. Nothing is downloaded but HTML here."""
import hashlib, html, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urljoin

content, pages_dir, out_path = sys.argv[1:4]
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
SKIP = re.compile(r"\.pdf($|\?)|issuu\.com|images\.salsify\.com|cdn\.shopify\.com/s/files|docs\.navico\.com|download\.php", re.I)

products = []
pdir = os.path.join(content, "products")
for f in sorted(os.listdir(pdir)):
    if f.endswith(".json") and not f.startswith("_"):
        products.append(json.load(open(os.path.join(pdir, f))))

def fetch(url):
    path = os.path.join(pages_dir, hashlib.sha1(url.encode()).hexdigest() + ".html")
    if os.path.exists(path):
        return open(path, encoding="utf-8", errors="replace").read()
    try:
        r = subprocess.run(["curl", "-sL", "--max-time", "25", "-A", UA, "-H", "Accept-Language: en-US,en;q=0.9", url],
                           capture_output=True, timeout=40)
        text = r.stdout.decode("utf-8", errors="replace")
    except Exception:
        text = ""
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(text)
    return text

META = [
    re.compile(r'<meta[^>]+property=["\']og:image(?::secure_url)?["\'][^>]*content=["\']([^"\']+)', re.I),
    re.compile(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]*property=["\']og:image(?::secure_url)?["\']', re.I),
    re.compile(r'<meta[^>]+name=["\']twitter:image["\'][^>]*content=["\']([^"\']+)', re.I),
    re.compile(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]*name=["\']twitter:image["\']', re.I),
]

def ld_images(text):
    out = []
    for block in re.findall(r'<script[^>]+application/ld\+json[^>]*>(.*?)</script>', text, re.S | re.I):
        try:
            data = json.loads(block.strip())
        except Exception:
            continue
        stack = [data]
        while stack:
            d = stack.pop()
            if isinstance(d, list):
                stack.extend(d)
            elif isinstance(d, dict):
                if "@graph" in d:
                    stack.append(d["@graph"])
                t = d.get("@type")
                if t == "Product" or (isinstance(t, list) and "Product" in t):
                    img = d.get("image")
                    if isinstance(img, str):
                        out.append(img)
                    elif isinstance(img, list):
                        out += [i if isinstance(i, str) else i.get("url", "") for i in img[:1]]
                    elif isinstance(img, dict):
                        out.append(img.get("url", ""))
    return [o for o in out if o]

def candidates(url):
    text = fetch(url)
    if not text:
        return []
    found = []
    for img in ld_images(text):
        found.append(("ld", img))
    for rx in META:
        for m in rx.findall(text):
            found.append(("meta", m))
    res, seen = [], set()
    for kind, u in found:
        u = urljoin(url, html.unescape(u.strip()))
        if u.startswith("//"):
            u = "https:" + u
        if u not in seen:
            seen.add(u)
            res.append({"kind": kind, "image": u, "page": url})
    return res

def work(p):
    pages = [s["url"] for s in p.get("sources", []) if not SKIP.search(s["url"])]
    out = []
    for u in pages[:4]:
        out += candidates(u)
    return p["slug"], {"name": f'{p["brand"]} {p["name"]}', "pages": pages, "candidates": out}

with ThreadPoolExecutor(8) as ex:
    result = dict(ex.map(work, products))
json.dump(result, open(out_path, "w"), indent=1)
none = [s for s, r in result.items() if not r["candidates"]]
print(len(result), "products;", len(result) - len(none), "with a candidate;", len(none), "without")
