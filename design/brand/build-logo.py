"""Build bestfor.boats logo concepts as outlined SVG (no font needed to display them).

Usage: logo-venv/bin/python build.py <fonts dir> <out dir>
"""
import sys, os, json
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

FONTS, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)

NAVY = "#0C1E24"
INK_MUTED = "#4A5A60"
NAVY_MUTED = "#A9BCC1"
PAPER = "#FFFFFF"
ACCENT = "#FF7F4D"


class Face:
    def __init__(self, name):
        path = os.path.join(FONTS, name + ".ttf")
        self.tt = TTFont(path)
        blob = hb.Blob.from_file_path(path)
        self.hbface = hb.Face(blob)
        self.hbfont = hb.Font(self.hbface)
        self.upem = self.tt["head"].unitsPerEm
        self.gs = self.tt.getGlyphSet()
        os2 = self.tt["OS/2"]
        self.xh = os2.sxHeight
        self.cap = os2.sCapHeight

    def stem(self):
        """Width of the 'l' stem, in font units."""
        bp = BoundsPen(self.gs)
        self.gs[self.tt.getBestCmap()[ord("l")]].draw(bp)
        x0, _, x1, _ = bp.bounds
        return x1 - x0

    def run(self, text, x, size, tracking=0):
        """Outline `text` starting at pen x (px), baseline y=0. Returns (path d, new x, ink bounds)."""
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(self.hbfont, buf, {"kern": True, "liga": False})
        s = size / self.upem
        d = []
        xmin, xmax = None, None
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            gname = self.tt.getGlyphName(info.codepoint)
            sp = SVGPathPen(self.gs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
            # font y is up; SVG y is down
            tp = TransformPen(sp, (s, 0, 0, -s, x + pos.x_offset * s, -pos.y_offset * s))
            self.gs[gname].draw(tp)
            d.append(sp.getCommands())
            bp = BoundsPen(self.gs)
            self.gs[gname].draw(bp)
            if bp.bounds:
                gx0 = x + bp.bounds[0] * s
                gx1 = x + bp.bounds[2] * s
                xmin = gx0 if xmin is None else min(xmin, gx0)
                xmax = gx1 if xmax is None else max(xmax, gx1)
            x += (pos.x_advance + tracking) * s
        return " ".join(d), x - tracking * s, (xmin, xmax)

    def rsb_ink(self, ch, size):
        """Right edge of a glyph's ink relative to its advance (px; negative = inside)."""
        g = self.tt.getBestCmap()[ord(ch)]
        bp = BoundsPen(self.gs)
        self.gs[g].draw(bp)
        return (bp.bounds[2] - self.tt["hmtx"][g][0]) * size / self.upem

    def lsb_ink(self, ch, size):
        g = self.tt.getBestCmap()[ord(ch)]
        bp = BoundsPen(self.gs)
        self.gs[g].draw(bp)
        return bp.bounds[0] * size / self.upem


def circle(cx, cy, r):
    return f"M{cx - r:.2f} {cy:.2f}a{r:.2f} {r:.2f} 0 1 0 {2 * r:.2f} 0a{r:.2f} {r:.2f} 0 1 0 {-2 * r:.2f} 0Z"


def hull(cx, base, w, h):
    """A small hull seen from the side: flat sheer line on top, transom left, bow curving up right."""
    x0, x1 = cx - w / 2, cx + w / 2
    top = base - h
    return (f"M{x0 + w * 0.04:.2f} {top + h * 0.22:.2f}"            # top of transom
            f"L{x1:.2f} {top:.2f}"                                  # sheer rising to the bow
            f"C{x1 - w * 0.10:.2f} {top + h * 0.62:.2f} {x1 - w * 0.34:.2f} {base:.2f} {x0 + w * 0.40:.2f} {base:.2f}"
            f"L{x0 + w * 0.12:.2f} {base:.2f}"                      # keel
            f"Z")


def wordmark(size, left_face, right_face, dot="circle", track=-12, dot_scale=1.0, gap=0.0, gl=-0.02, gr=0.30):
    """Lay out 'bestfor' + dot + 'boats'. Returns dict of parts and overall ink box (px)."""
    L, R = Face(left_face), Face(right_face)
    d1, x, (ink0, _) = L.run("bestfor", 0, size, track)
    stem = R.stem() * size / R.upem
    r = stem * 0.62 * dot_scale
    # place the dot: from the ink edge of 'r', a gap of ~0.55 stem, then the dot, then the same gap to 'b' ink
    r_ink_right = x + L.rsb_ink("r", size)  # ink right of the 'r'
    over = size * 0.012  # round shapes overshoot the baseline a little, like the o
    if dot == "hull":
        w, h = stem * 1.9 * dot_scale, stem * 1.05 * dot_scale
        cx = r_ink_right + stem * (gl + gap) + w / 2
        dpath = hull(cx, 0, w, h)
        dot_right = cx + w / 2
    else:
        cx = r_ink_right + stem * (gl + gap) + r
        dpath = circle(cx, -r + over, r)
        dot_right = cx + r
    bx = dot_right + stem * (gr + gap) - R.lsb_ink("b", size)
    d2, x2, (_, ink1) = R.run("boats", bx, size, track)
    asc = max(L.tt["hhea"].ascent, R.tt["hhea"].ascent) * size / L.upem
    capb = R.tt["OS/2"].sCapHeight * size / R.upem
    # ascender of b/t/f is ~ cap height in Barlow
    return {"left": d1, "dot": dpath, "right": d2, "x0": ink0, "x1": ink1,
            "top": -max(capb, L.tt["OS/2"].sCapHeight * size / L.upem) - size * 0.02,
            "bottom": size * 0.0, "stem": stem, "size": size}


def svg_doc(w, h, body, title="bestfor.boats", bg=None):
    rect = f'<rect width="{w:.0f}" height="{h:.0f}" fill="{bg}"/>' if bg else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.2f} {h:.2f}" role="img" aria-label="{title}">'
            f"<title>{title}</title>{rect}{body}</svg>\n")


def logo_svg(m, c_left, c_dot, c_right, pad=0.0, extra="", bg=None):
    w = (m["x1"] - m["x0"]) + 2 * pad
    top = m["top"] - pad
    h = (m["bottom"] - m["top"]) + 2 * pad + m.get("below", 0)
    tx, ty = -m["x0"] + pad, -top
    body = (f'<g transform="translate({tx:.2f} {ty:.2f})">'
            f'<path fill="{c_left}" d="{m["left"]}"/>'
            f'<path fill="{c_dot}" d="{m["dot"]}"/>'
            f'<path fill="{c_right}" d="{m["right"]}"/>{extra}</g>')
    return svg_doc(w, h, body, bg=bg), w, h


concepts = {}
concepts["A2-condensed"] = wordmark(100, "BarlowCondensed-ExtraBold", "BarlowCondensed-ExtraBold", track=-14)
concepts["B2-two-weight"] = wordmark(100, "BarlowSemiCondensed-Medium", "BarlowSemiCondensed-ExtraBold", track=-12)
concepts["C2-hull-dot"] = wordmark(100, "BarlowSemiCondensed-ExtraBold", "BarlowSemiCondensed-ExtraBold", dot="hull", track=-16, gl=0.02, gr=0.28)
concepts["D2-semi"] = wordmark(100, "BarlowSemiCondensed-ExtraBold", "BarlowSemiCondensed-ExtraBold", track=-16)

out = {}
for name, m in concepts.items():
    two = False
    for mode, bg in (("light", None), ("dark", NAVY)):
        ink = NAVY if mode == "light" else PAPER
        left = (INK_MUTED if mode == "light" else NAVY_MUTED) if two else ink
        svg, w, h = logo_svg(m, left, ACCENT, ink)
        p = os.path.join(OUT, f"{name}-{mode}.svg")
        open(p, "w").write(svg)
        out[f"{name}-{mode}"] = {"file": p, "w": w, "h": h}
json.dump(out, open(os.path.join(OUT, "index.json"), "w"), indent=1)
print(json.dumps({k: [round(v["w"]), round(v["h"])] for k, v in out.items()}))


# ---------------------------------------------------------------- final assets
if os.environ.get("FINAL"):
    FINAL = os.environ["FINAL"]
    os.makedirs(FINAL, exist_ok=True)
    m = wordmark(100, "BarlowSemiCondensed-Medium", "BarlowSemiCondensed-ExtraBold", track=-12)
    letters = m["left"] + " " + m["right"]
    pad = 0
    w = m["x1"] - m["x0"]
    top = m["top"]
    # descent: the dot's overshoot is the lowest ink; add a hair so nothing clips
    h = (m["bottom"] - top) + 100 * 0.02
    tx, ty = -m["x0"], -top

    def lockup(fill_letters, fill_dot):
        return svg_doc(w, h, f'<g transform="translate({tx:.2f} {ty:.2f})"><path fill="{fill_letters}" d="{letters}"/>'
                             f'<path fill="{fill_dot}" d="{m["dot"]}"/></g>')

    open(os.path.join(FINAL, "bestfor-boats-logo.svg"), "w").write(lockup(NAVY, ACCENT))
    open(os.path.join(FINAL, "bestfor-boats-logo-white.svg"), "w").write(lockup(PAPER, ACCENT))

    # Badge: "b." on a navy rounded square, for favicons and app icons.
    F = Face("BarlowSemiCondensed-ExtraBold")
    S = 64
    size = 57
    bd, bx_end, (b0, b1) = F.run("b", 0, size)
    stem = F.stem() * size / F.upem
    r = stem * 0.62
    over = size * 0.012
    dot_cx = b1 + stem * 0.30 + r
    ink_w = (dot_cx + r) - b0
    cap = F.tt["OS/2"].sCapHeight * size / F.upem
    ox = (S - ink_w) / 2 - b0
    oy = S / 2 + cap / 2  # baseline so the b's height is centred
    badge = (f'<rect width="{S}" height="{S}" rx="14" fill="{NAVY}"/>'
             f'<g transform="translate({ox:.2f} {oy:.2f})"><path fill="{PAPER}" d="{bd}"/>'
             f'<path fill="{ACCENT}" d="{circle(dot_cx, -r + over, r)}"/></g>')
    open(os.path.join(FINAL, "bestfor-boats-mark.svg"), "w").write(svg_doc(S, S, badge))

    # Path data for the site's Wordmark component
    ts = ("// Generated from Barlow Semi Condensed (OFL) by the logo build script. Do not edit by hand.\n"
          f'export const LOGO_VIEWBOX = "0 0 {w:.2f} {h:.2f}";\n'
          f'export const LOGO_TRANSFORM = "translate({tx:.2f} {ty:.2f})";\n'
          f'export const LOGO_LETTERS = "{letters}";\n'
          f'export const LOGO_DOT = "{m["dot"]}";\n')
    open(os.path.join(FINAL, "logo-paths.ts"), "w").write(ts)
    print("final", round(w, 1), round(h, 1))
