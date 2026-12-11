"""Build content/departments.json, content/categories.json and content/products/*.json
from bestfor.boats facts.json, the cleaned library list and the curated tables.

Usage: python3 -I catalog.py <facts.json> <repo content dir> [--write]
Without --write it only reports.
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from catalog_products import EXCLUDED_LINES, GUIDES, PRODUCTS  # noqa: E402
from catalog_taxonomy import CATEGORIES, CRITERIA_FROM, DEPARTMENTS  # noqa: E402

facts_path, content_dir = sys.argv[1], sys.argv[2]
WRITE = "--write" in sys.argv

facts = json.load(open(facts_path))
library = json.load(open(os.path.join(content_dir, "library", "library.json")))
old_categories = {c["slug"]: c for c in json.load(open(os.path.join(content_dir, "categories.json")))}

guides = {g["slug"]: g for g in facts["bestGuides"]}
# Product photos found on the makers' pages (see photos.json): slug -> {file, image, page}.
PHOTOS_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "photos.json")
PHOTOS = {k: v for k, v in (json.load(open(PHOTOS_PATH)).items() if os.path.exists(PHOTOS_PATH) else []) if not k.startswith("_")}
PUBLIC = os.path.join(content_dir, "..", "public")
brands = {b["slug"]: b for b in facts["brands"]}
problems = []


def norm_url(u):
    u = u.strip()
    u = re.sub(r"^http://", "https://", u)
    u = re.sub(r"^https://www\.", "https://", u)
    return u.rstrip("/").lower()


TITLES = {}
for d in library["documents"]:
    TITLES[norm_url(d["url"])] = d["title"]
    for alt in d.get("alsoListedAs") or []:
        TITLES.setdefault(norm_url(alt), d["title"])

MAKER_SITES = {}
for m in library["manufacturers"]:
    MAKER_SITES[m["name"].lower()] = m["officialUrl"]
for b in facts["brands"]:
    MAKER_SITES.setdefault(b["name"].lower(), b["officialUrl"])
# Display names used here that differ from the feed's maker names.
MAKER_ALIASES = {
    "abyss battery": "abyss battery", "turning point": "turning point propellers", "bennett": "bennett marine",
    "martyr": "martyr anodes", "onyx": "onyx outdoor", "kent": "kent safety products", "polyform": "polyform us",
    "gtechniq": "gtechniq marine", "rupes": "rupes marine", "astel": "astel usa", "ritchie": "ritchie navigation",
    "superior life-saving": "superior life-saving equipment", "hmg": "hitide manufacturing group (hmg)",
    "interactive technologies": "interactive technologies (pi switch)", "wera": "wera tools",
    "titan marine products": "titan marine products", "edura marine": "edura marine", "fusion": "fusion",
}
NO_MAKER_SITE = {"Bombora Gear", "Rocna", "EZ-Steer", "Trollmaster", "Intellisteer", "Octopus"}

PLACEHOLDER = re.compile(r"^Not (published|stated|applicable|compared|given|named|in the page)", re.I)


def clean_label(label, category):
    l = label
    if l.startswith("Flow at 3.3 ft head (livewell) or shut-off pressure"):
        return "Shut-off pressure" if category == "washdown-pumps" else "Flow at 3.3 ft head"
    l = re.sub(r",? as published$", "", l)
    l = re.sub(r",? as the maker states it$", "", l)
    l = re.sub(r" on the maker's page$", "", l)
    l = re.sub(r" stated$", "", l)
    l = l.replace("Surfaces the maker lists", "Surfaces").replace("Surfaces named", "Surfaces")
    l = l.replace("Maker's stated boat length", "Boat length").replace("Maker's boat length", "Boat length")
    l = re.sub(r"^Published ", "", l)
    l = re.sub(r" as published$", "", l)
    return l[:1].upper() + l[1:]


def resolve(ref):
    key, part = ref.rsplit(".", 1)
    if part.startswith("L"):
        b = brands[key]
        return "line", b["productLines"][int(part[1:])], b
    g = guides[GUIDES[key]]
    if part == "p":
        return "pick", g["pick"], g
    if part.startswith("a"):
        return "alt", g["alternativesByNeed"][int(part[1:])], g
    if part.startswith("r"):
        return "row", g["comparison"]["rows"][int(part[1:])], g
    raise ValueError(ref)


def spec(label, value, source):
    s = {"label": label.strip(), "value": value.strip()}
    if source:
        s["source"] = source
    return s


def row_specs(row, guide, category):
    first = guide["comparison"]["columns"][0]
    out = []
    for col, val in row["values"].items():
        if col == first or not val:
            continue
        if PLACEHOLDER.match(val) and ";" not in val and "(" not in val:
            continue
        out.append(spec(clean_label(col, category), val, row["sourceUrl"]))
    return out


def merge_specs(specs, extra):
    have = {s["label"].lower() for s in specs}
    for s in extra:
        if s["label"].lower() not in have:
            specs.append(s)
            have.add(s["label"].lower())


def title_for(url):
    t = TITLES.get(norm_url(url))
    if t:
        return t
    host = re.sub(r"^www\.", "", url.split("/")[2])
    problems.append(f"no library title for {url}")
    return host


used_refs = set()
products = []
for entry in PRODUCTS:
    opts = entry["opts"]
    cat = entry["category"]
    specs, models, urls, dates = [], [], [], []
    description, suited = None, None
    for i, ref in enumerate(entry["refs"]):
        used_refs.add(ref)
        kind, obj, parent = resolve(ref)
        primary = i == 0
        if kind == "pick":
            dates.append(parent["lastVerified"])
            urls.append(obj["productUrl"])
            if primary:
                specs += [spec(s["label"], s["value"], s.get("sourceUrl")) for s in obj["specs"]]
                description = obj.get("summary")
                for pn in obj.get("partNumbers") or []:
                    models.append(f'{pn["partNumber"]}: {pn["variant"]}')
            urls += [s["sourceUrl"] for s in obj["specs"] if s.get("sourceUrl")]
        elif kind == "alt":
            dates.append(parent["lastVerified"])
            alt_specs = [spec(s["label"], s["value"], s.get("sourceUrl")) for s in obj["specs"]]
            if primary:
                specs += alt_specs
                suited = obj.get("need")
            elif len(specs) < 3:
                merge_specs(specs, alt_specs)
            urls += [s["sourceUrl"] for s in obj["specs"] if s.get("sourceUrl")]
        elif kind == "row":
            dates.append(parent["lastVerified"])
            rs = row_specs(obj, parent, cat)
            if primary:
                specs += rs
            elif len(specs) < 3:
                merge_specs(specs, rs)
            urls.append(obj["sourceUrl"])
        elif kind == "line":
            dates.append(parent["lastVerified"])
            urls.append(obj["sourceUrl"])
            label = (opts.get("line_spec") or {}).get(ref)
            if label:
                specs.append(spec(label, obj["description"], obj["sourceUrl"]))
            elif primary or opts.get("use_line_desc"):
                if description is None:
                    description = obj.get("description")
                if primary:
                    models += obj.get("models") or []

    if opts.get("nodesc"):
        description = None
    if opts.get("desc"):
        description = opts["desc"]
    if "models" in opts:
        models = opts["models"]

    seen, sources = set(), []
    for u in urls:
        n = norm_url(u)
        if n in seen:
            continue
        seen.add(n)
        sources.append({"title": title_for(u), "url": u})

    maker_url = None
    if entry["brand"] not in NO_MAKER_SITE:
        key = entry["brand"].lower()
        maker_url = MAKER_SITES.get(MAKER_ALIASES.get(key, key)) or MAKER_SITES.get(key)

    p = {
        "slug": entry["slug"],
        "name": entry["name"],
        "brand": entry["brand"],
        "category": cat,
        "photo": None,
    }
    photo = PHOTOS.get(entry["slug"])
    if photo and os.path.exists(os.path.join(PUBLIC, photo["file"].lstrip("/"))):
        p["photo"] = photo["file"]
        p["photoAlt"] = f'{entry["brand"]} {entry["name"]}'
    elif photo:
        problems.append(f'{entry["slug"]}: photo {photo["file"]} is in photos.json but not in /public')
    if description:
        p["description"] = description
    if suited:
        p["suitedTo"] = suited
    if models:
        p["models"] = models
    p["specs"] = specs
    p["specsCheckedOn"] = max(dates)
    if maker_url:
        p["makerUrl"] = maker_url
    p["sources"] = sources
    p.update({"score": None, "verdict": None, "testedOn": None, "testLink": None})
    products.append(p)

# ---- departments and categories
cat_slugs = [c[0] for c in CATEGORIES]
departments = []
for n, (slug, name, big, desc) in enumerate(DEPARTMENTS, 1):
    departments.append({
        "number": n, "name": name, "slug": slug, "bigWord": big, "description": desc,
        "categories": [c[0] for c in CATEGORIES if c[2] == slug],
    })

categories = []
for slug, name, dept, desc, criteria, photo in CATEGORIES:
    old = old_categories.get(CRITERIA_FROM.get(slug, ""), None)
    if criteria is None:
        if not old:
            problems.append(f"category {slug}: no criteria")
            continue
        criteria = old["criteria"]
    if desc is None:
        desc = old["description"]
    total = sum(c["weight"] for c in criteria)
    if total != 100:
        problems.append(f"category {slug}: weights add to {total}")
    c = {"name": name, "slug": slug, "department": dept, "description": desc, "criteria": criteria, "lastUpdated": None}
    if photo:
        c["photo"] = photo
    categories.append(c)

# ---- checks
slugs = [p["slug"] for p in products]
dupes = {s for s in slugs if slugs.count(s) > 1}
if dupes:
    problems.append(f"duplicate slugs: {sorted(dupes)}")
for p in products:
    if not re.match(r"^[a-z0-9]+(?:-[a-z0-9]+)*$", p["slug"]):
        problems.append(f"bad slug {p['slug']}")
    if p["category"] not in cat_slugs:
        problems.append(f"{p['slug']}: unknown category {p['category']}")
for c in cat_slugs:
    if not any(p["category"] == c for p in products):
        problems.append(f"category {c} has no products")

all_lines = {f"{b['slug']}.L{i}" for b in facts["brands"] for i in range(len(b["productLines"]))}
unplaced = sorted(all_lines - used_refs - set(EXCLUDED_LINES))
both = sorted(set(EXCLUDED_LINES) & used_refs)
if unplaced:
    problems.append(f"product lines neither used nor excluded: {unplaced}")
if both:
    problems.append(f"product lines both used and excluded: {both}")
all_guide_refs = set()
for short, gslug in GUIDES.items():
    g = guides[gslug]
    all_guide_refs.add(f"{short}.p")
    all_guide_refs |= {f"{short}.a{i}" for i in range(len(g["alternativesByNeed"]))}
    all_guide_refs |= {f"{short}.r{i}" for i in range(len(g["comparison"]["rows"]))}
unused_guide = sorted(all_guide_refs - used_refs)
if unused_guide:
    problems.append(f"guide products not used: {unused_guide}")
if set(GUIDES.values()) != set(guides):
    problems.append("guides missing from GUIDES map")

print(f"{len(departments)} departments, {len(categories)} categories, {len(products)} products")
for d in departments:
    counts = [sum(1 for p in products if p["category"] == c) for c in d["categories"]]
    print(f"  {d['number']:2} {d['name']}: " + ", ".join(f"{c} {n}" for c, n in zip(d["categories"], counts)))
print(f"products with no specs: {sum(1 for p in products if not p['specs'])}")
print("PROBLEMS:" if problems else "no problems")
for pr in problems:
    print("  -", pr)

if WRITE:
    pdir = os.path.join(content_dir, "products")
    for f in os.listdir(pdir):
        if f.endswith(".json") and not f.startswith("_"):
            os.remove(os.path.join(pdir, f))
    for p in products:
        with open(os.path.join(pdir, p["slug"] + ".json"), "w") as fh:
            json.dump(p, fh, indent=2, ensure_ascii=False)
            fh.write("\n")
    for name, data in (("departments.json", departments), ("categories.json", categories)):
        with open(os.path.join(content_dir, name), "w") as fh:
            json.dump(data, fh, indent=2, ensure_ascii=False)
            fh.write("\n")
    print("written")
