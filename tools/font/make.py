#!/usr/bin/env python3
"""The game's own type (owner 2026-12-24): phones have no Chinese book face, so the words fell to the system's sans. Noto Serif CJK TC Medium (SIL Open Font
License, public/fonts/OFL.txt), only the characters the game uses, the commonest first, in small pieces a browser fetches as it meets them.
Run after a batch of new writing: python3 tools/font/make.py [NotoSerifCJK-Medium.ttc]   (a character left out falls back to the system's face)"""
import sys, os, re, glob, hashlib, collections, io
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fontTools.ttLib import TTCollection, TTFont
from fontTools import subset
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + "/"
SRC = sys.argv[1] if len(sys.argv) > 1 else "/usr/share/fonts/opentype/noto/NotoSerifCJK-Medium.ttc"
n = collections.Counter()
for f in glob.glob(R + "src/**/*.ts", recursive=True) + glob.glob(R + "scripts/splash/*") + [R + "public/index.html"]:
    if "locale_en" in f: continue
    n.update(open(f, encoding="utf8").read())
han = [c for c, _ in n.most_common() if ord(c) > 0x2000]
first = [chr(i) for i in range(0x20, 0x7f)] + [chr(i) for i in range(0xa0, 0x180)] + list("、。，．・：；！？「」『』（）〔〕【】《》…—–‘’“”　～×←→↑↓✓")
pieces = [sorted(set(first))]; rest = [c for c in han if c not in set(first)]
for i in range(0, len(rest), 110): pieces.append(sorted(rest[i:i + 110]))
face = next(i for i, f in enumerate(TTCollection(SRC).fonts) if f["name"].getDebugName(1).startswith("Noto Serif CJK TC"))
for f in glob.glob(R + "public/fonts/*.woff2"): os.remove(f)
css, total, missing = ["/* written by tools/font/make.py: Noto Serif CJK TC, Yuji Boku, LXGW WenKai TC, all SIL OFL 1.1 (fonts/OFL.txt). Do not edit. */"], 0, []
for k, chars in enumerate(pieces):
    f = TTFont(SRC, fontNumber=face); cmap = f.getBestCmap(); have = [ord(c) for c in chars if ord(c) in cmap]; missing += [c for c in chars if ord(c) not in cmap]
    o = subset.Options(); o.layout_features = ["kern", "liga"] if k == 0 else []; o.hinting = False; o.desubroutinize = True; o.name_IDs = [0, 13, 14]; o.notdef_outline = False
    s = subset.Subsetter(o); s.populate(unicodes=have); s.subset(f); f.flavor = "woff2"; b = io.BytesIO(); f.save(b); d = b.getvalue(); total += len(d)
    name = f"serif-{k:02d}-{hashlib.sha1(d).hexdigest()[:8]}.woff2"; open(R + "public/fonts/" + name, "wb").write(d)
    css.append('@font-face{font-family:"Fangcun Serif";font-weight:300 800;font-display:swap;src:url(fonts/%s) format("woff2");unicode-range:%s}' % (name, ",".join("U+%x" % u for u in have)))
# the brush face, for the names of places and people only: Yuji Boku (SIL OFL), and LXGW WenKai TC (SIL OFL) for what it lacks (owner 2026-12-24: 「水墨風」)
import subprocess
BRUSH = os.environ.get("BRUSH_FONTS", "/home/claude/google/fonts/ofl"); names = subprocess.run(["node", R + "tools/font/names.mjs"], capture_output=True, text=True).stdout.strip()
def faces(src, chars, tag, size=150):
    global total
    left = "".join(c for c in chars if ord(c) not in TTFont(src).getBestCmap()); mine = [c for c in chars if c not in left]
    for k in range(0, len(mine), size):
        f = TTFont(src); o = subset.Options(); o.layout_features = []; o.hinting = False; o.name_IDs = [0, 13, 14]; s = subset.Subsetter(o); u = [ord(c) for c in mine[k:k + size]]; s.populate(unicodes=u); s.subset(f); f.flavor = "woff2"; b = io.BytesIO(); f.save(b); d = b.getvalue(); total += len(d)
        name = f"{tag}-{k // size:02d}-{hashlib.sha1(d).hexdigest()[:8]}.woff2"; open(R + "public/fonts/" + name, "wb").write(d); css.append('@font-face{font-family:"Fangcun Brush";font-weight:400;font-display:swap;src:url(fonts/%s) format("woff2");unicode-range:%s}' % (name, ",".join("U+%x" % x for x in sorted(u))))
    return left
latin = "".join(chr(i) for i in range(0x20, 0x7f)) + "’"
lost = faces(BRUSH + "/yujiboku/YujiBoku-Regular.ttf", latin + names, "brush"); lost = faces(BRUSH + "/lxgwwenkaitc/LXGWWenKaiTC-Regular.ttf", lost, "kai"); print("brush face lacks", lost)
open(R + "public/fonts.css", "w").write("\n".join(css) + "\n")
print(len(pieces), "pieces", total // 1024, "KB; first", os.path.getsize(glob.glob(R + "public/fonts/serif-00-*")[0]) // 1024, "KB; not in the face:", "".join(missing)[:80])
