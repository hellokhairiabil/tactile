"""Build a demo font: calt underlines redundant Indonesian phrases, no JS."""
import string, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.colorLib.builder import buildCOLR, buildCPAL

OUT = Path(__file__).resolve().parents[2] / "src/assets/mubazir.woff2"
font = TTFont(sys.argv[1])  # Inter Regular .ttf
opts = subset.Options(layout_features=[], notdef_outline=True, name_IDs=[0, 13, 14], glyph_names=True)
s = subset.Subsetter(opts); s.populate(unicodes=range(32, 127)); s.subset(font)
for tag in ("GSUB", "GPOS", "GDEF", "STAT"):
    if tag in font: del font[tag]
for i, v in {1: "Mubazir Demo", 2: "Regular", 4: "Mubazir Demo", 6: "MubazirDemo-Regular"}.items():
    font["name"].setName(v, i, 3, 1, 0x409)

cmap, glyf, hmtx = font.getBestCmap(), font["glyf"], font["hmtx"]
chars = string.ascii_letters + " "
names = [cmap[ord(c)] for c in chars]
layers = {}
for n in names:
    width = hmtx[n][0]
    pen = TTGlyphPen(None)
    pen.moveTo((-16, -480)); pen.lineTo((-16, -360)); pen.lineTo((width + 16, -360)); pen.lineTo((width + 16, -480)); pen.closePath()
    glyf[n + ".line"] = pen.glyph(); hmtx[n + ".line"] = (width, -16)
    pen = TTGlyphPen(glyf)  # monochrome fallback: letter + line
    parts = [n] if glyf[n].numberOfContours else []
    for p in parts + [n + ".line"]: pen.addComponent(p, (1, 0, 0, 1, 0, 0))
    glyf[n + ".flag"] = pen.glyph(); hmtx[n + ".flag"] = (width, min(0, hmtx[n][1]))
    layers[n + ".flag"] = [(p, 0xFFFF) for p in parts] + [(n + ".line", 0)]
font["COLR"] = buildCOLR(layers, version=0)
font["CPAL"] = buildCPAL([[(0.86, 0.12, 0.18, 1.0)]])
font.getReverseGlyphMap(rebuild=True)

g = lambda c: cmap[ord(c)]
either = lambda c: "space" if c == " " else f"[{g(c)} {g(c.upper())}]"
letters = [g(c) for c in string.ascii_letters]
letter = "[" + " ".join(letters + [n + ".flag" for n in letters]) + "]"
word = "[" + " ".join(letters) + "]"

patterns = [[either(c) for c in p] for p in ("agar supaya", "adalah merupakan")]
for size in range(1, 13):  # "sangat <word of 1-12 letters> sekali"
    patterns.append([either(c) for c in "sangat "] + [word] * size + [either(c) for c in " sekali"])
patterns.append([either(c) for c in "sangat sekali"])

fea = ["languagesystem DFLT dflt; languagesystem latn dflt;",
       "lookup Paint { sub [%s] by [%s]; } Paint;" % (" ".join(names), " ".join(n + ".flag" for n in names)),
       "feature calt { lookup Mark useExtension {"]
for p in patterns:
    marked = " ".join(t + "'" for t in p)
    fea += [f"ignore sub {letter} {marked};", f"ignore sub {marked} {word};",
            "sub " + " ".join(t + "' lookup Paint" for t in p) + ";", "subtable;"]
fea += ["} Mark; } calt;"]
addOpenTypeFeaturesFromString(font, "\n".join(fea))
font.flavor = "woff2"; font.save(OUT)

