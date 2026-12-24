from pathlib import Path
import uharfbuzz as hb
from fontTools.ttLib import TTFont
FONT = Path(__file__).resolve().parents[2] / "src/assets/fonts/mubazir.woff2"
order = TTFont(FONT).getGlyphOrder()
import io, sys
f = TTFont(FONT); f.flavor = None; b = io.BytesIO(); f.save(b)
font = hb.Font(hb.Face(b.getvalue()))
def marked(t):
    buf = hb.Buffer(); buf.add_str(t); buf.guess_segment_properties(); hb.shape(font, buf, {})
    return "".join(c for c, i in zip(t, buf.glyph_infos) if order[i.codepoint].endswith(".flag"))
cases = {
    "sangat bagus sekali": "sangat bagus sekali", "Sangat sekali": "Sangat sekali",
    "Filmnya sangat seru sekali.": "sangat seru sekali", "agar supaya": "agar supaya",
    "Ini adalah merupakan": "adalah merupakan", "agar supayanya": "", "pagar supaya": "",
    "sangat bagus, sekali lagi": "", "sangat bagus sekalipun": "", "sangat bagus": "",
    "agar supaya agar supaya": "agar supayaagar supaya",
}
bad = [(t, want, marked(t)) for t, want in cases.items() if marked(t) != want]
print(f"{len(cases)-len(bad)}/{len(cases)} lulus", bad)
sys.exit(1 if bad else 0)
