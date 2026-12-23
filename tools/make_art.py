"""Writes public/art.css: the game's ink-wash pictures as SVG data URIs (all drawn here, original).
Run: python3 tools/make_art.py"""
from urllib.parse import quote

def uri(svg: str) -> str:
    svg = " ".join(svg.split())
    return 'url("data:image/svg+xml;charset=utf-8,' + quote(svg, safe=" =:/;,'()-.") + '")'

GOLD = "#e2b65c"
# --- the backdrop: three ranges of mountains in gold ink, mist between, a pavilion on a rock and a leaning pine
backdrop = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260">
<defs>
 <linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{GOLD}" stop-opacity=".55"/><stop offset="1" stop-color="{GOLD}" stop-opacity="0"/></linearGradient>
 <linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{GOLD}" stop-opacity=".8"/><stop offset=".8" stop-color="{GOLD}" stop-opacity=".05"/></linearGradient>
 <linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{GOLD}" stop-opacity="1"/><stop offset="1" stop-color="{GOLD}" stop-opacity=".35"/></linearGradient>
 <filter id="b"><feGaussianBlur stdDeviation="6"/></filter>
</defs>
<path fill="url(#f)" d="M0 150 L30 120 L52 132 L80 92 L104 118 L130 100 L160 128 L190 84 L214 110 L240 96 L268 124 L300 78 L330 112 L356 100 L400 130 L400 260 L0 260Z"/>
<rect x="-20" y="150" width="440" height="26" fill="#fff6e0" opacity=".10" filter="url(#b)"/>
<path fill="url(#m)" d="M0 196 Q40 150 70 176 Q96 140 128 170 Q150 156 170 182 L400 182 L400 260 L0 260Z" opacity=".75"/>
<path fill="url(#m)" d="M180 190 Q230 132 262 172 Q284 150 312 168 Q348 128 400 166 L400 260 L180 260Z" opacity=".7"/>
<rect x="-20" y="196" width="440" height="22" fill="#fff6e0" opacity=".08" filter="url(#b)"/>
<path fill="url(#n)" d="M0 260 L0 228 Q30 214 58 222 Q74 208 96 218 Q118 226 132 240 L140 260Z"/>
<path fill="url(#n)" d="M60 214 L52 208 L84 208 L76 214 Z M58 214 h22 v10 h-22Z M54 208 L69 199 L86 208Z"/>
<path fill="url(#n)" d="M400 260 L400 214 Q370 206 346 220 Q326 232 316 260Z"/>
<path fill="none" stroke="{GOLD}" stroke-width="3" stroke-linecap="round" d="M372 224 Q366 196 348 176 Q338 166 322 162"/>
<g fill="{GOLD}" opacity=".9"><ellipse cx="330" cy="160" rx="20" ry="5"/><ellipse cx="350" cy="174" rx="16" ry="4.5"/><ellipse cx="318" cy="168" rx="12" ry="4"/><ellipse cx="362" cy="190" rx="14" ry="4"/></g>
<g fill="none" stroke="{GOLD}" stroke-width="1.2" opacity=".8"><path d="M150 120 q5 -4 10 0 q5 -4 10 0"/><path d="M176 110 q4 -3 8 0 q4 -3 8 0"/></g>
</svg>'''

# --- one landscape per kind of ground (owner 2026-12-17: 「唔同地方唔同場景可以唔同？」), same gold ink, same defs
DEFS = f"""<defs>
 <linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{GOLD}" stop-opacity=".55"/><stop offset="1" stop-color="{GOLD}" stop-opacity="0"/></linearGradient>
 <linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{GOLD}" stop-opacity=".8"/><stop offset=".8" stop-color="{GOLD}" stop-opacity=".05"/></linearGradient>
 <linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{GOLD}" stop-opacity="1"/><stop offset="1" stop-color="{GOLD}" stop-opacity=".35"/></linearGradient>
 <filter id="b"><feGaussianBlur stdDeviation="6"/></filter>
</defs>"""
def land(body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260">{DEFS}{body}</svg>'
FAR = '<path fill="url(#f)" d="M0 170 L40 150 L70 160 L110 132 L150 156 L190 140 L230 158 L270 128 L310 150 L350 138 L400 160 L400 260 L0 260Z"/>'
MIST = '<rect x="-20" y="{y}" width="440" height="24" fill="#fff6e0" opacity=".10" filter="url(#b)"/>'
LK = f'stroke="{GOLD}" fill="none" stroke-linecap="round"'
def roof(x, y, w, h=10):
    """a curved eave roof with its walls below"""
    return (f'<path fill="url(#n)" d="M{x-6} {y} Q{x+w/2} {y-h*1.6} {x+w+6} {y} Q{x+w/2} {y-h*.6} {x-6} {y}Z"/>'
            f'<rect x="{x+3}" y="{y}" width="{w-6}" height="{h*1.6}" fill="url(#n)" opacity=".75"/>')
lands = {
  "mountain": backdrop,
  # a lake: far hills, a moon road on the water, ripples, a little boat with a fisherman
  "water": land(FAR + MIST.format(y=166) +
    '<rect x="0" y="182" width="400" height="78" fill="url(#m)" opacity=".35"/>' +
    f'<g {LK} stroke-width="1.4" opacity=".75"><path d="M20 200 q10 -4 20 0 t20 0"/><path d="M120 214 q10 -4 20 0 t20 0 t20 0"/><path d="M260 206 q10 -4 20 0 t20 0"/><path d="M40 238 q10 -4 20 0 t20 0 t20 0"/><path d="M300 236 q10 -4 20 0 t20 0 t20 0"/><path d="M200 248 q10 -4 20 0 t20 0"/></g>' +
    '<path fill="url(#n)" d="M150 222 L246 222 Q240 234 222 236 L172 236 Q156 234 150 222Z"/>' +
    f'<path {LK} stroke-width="2" d="M206 222 L206 196 M206 198 L236 190"/><path fill="url(#n)" d="M196 222 l4 -14 h8 l3 14Z"/><path fill="url(#n)" d="M192 210 q12 -8 24 0Z"/>' +
    '<path fill="url(#n)" d="M0 260 L0 230 Q30 222 60 232 Q80 240 90 260Z" opacity=".8"/>' +
    f'<g {LK} stroke-width="1.6"><path d="M18 232 l-4 -22 M26 232 l2 -26 M34 234 l6 -20"/></g>'),
  # a town: rows of roofs, a pagoda behind, a wall at the foot
  "town": land(FAR + MIST.format(y=150) +
    '<path fill="url(#n)" opacity=".6" d="M296 176 v-56 h8 v56Z"/>' +
    ''.join(f'<path fill="url(#n)" opacity=".7" d="M{286-i*2} {170-i*14} Q300 {162-i*14} {314+i*2} {170-i*14} Q300 {166-i*14} {286-i*2} {170-i*14}Z"/>' for i in range(4)) +
    roof(20, 196, 80, 9) + roof(110, 188, 90, 10) + roof(214, 198, 76, 9) + roof(300, 192, 92, 10) +
    roof(-10, 224, 70, 9) + roof(70, 230, 100, 10) + roof(186, 226, 90, 9) + roof(290, 232, 120, 10) +
    '<rect x="0" y="246" width="400" height="14" fill="url(#n)"/>' +
    ''.join(f'<rect x="{x}" y="240" width="10" height="7" fill="url(#n)"/>' for x in range(4, 400, 18))),
  # a great hall: steps, pillars, a double roof, stone lions' plinths, banners
  "hall": land(FAR + MIST.format(y=158) +
    '<path fill="url(#n)" d="M70 150 Q200 118 330 150 Q200 136 70 150Z"/>' +
    '<rect x="108" y="146" width="184" height="16" fill="url(#n)" opacity=".7"/>' +
    '<path fill="url(#n)" d="M44 178 Q200 140 356 178 Q200 162 44 178Z"/>' +
    ''.join(f'<rect x="{x}" y="178" width="7" height="42" fill="url(#n)"/>' for x in (82, 132, 182, 211, 261, 311)) +
    '<rect x="70" y="174" width="260" height="6" fill="url(#n)"/>' +
    ''.join(f'<rect x="{40-i*8}" y="{220+i*8}" width="{320+i*16}" height="6" fill="url(#n)" opacity="{.9-i*.15}"/>' for i in range(5)) +
    '<rect x="36" y="206" width="14" height="14" fill="url(#n)"/><rect x="350" y="206" width="14" height="14" fill="url(#n)"/>' +
    f'<g {LK} stroke-width="1.6"><path d="M14 230 V150"/><path d="M386 230 V150"/></g>' +
    '<path fill="url(#n)" d="M14 152 h16 l-4 8 l4 8 h-16Z M386 152 h-16 l4 8 l-4 8 h16Z" opacity=".85"/>'),
  # a temple on a hill: pagoda, a bell, a pine and steps going up
  "temple": land(FAR + MIST.format(y=170) +
    '<path fill="url(#m)" d="M0 260 Q120 170 260 186 Q340 196 400 226 L400 260Z" opacity=".8"/>' +
    '<rect x="196" y="96" width="8" height="90" fill="url(#n)" opacity=".8"/>' +
    ''.join(f'<path fill="url(#n)" d="M{176+i*3} {184-i*20} Q200 {172-i*20} {224-i*3} {184-i*20} Q200 {180-i*20} {176+i*3} {184-i*20}Z"/>' for i in range(5)) +
    f'<path {LK} stroke-width="1.6" d="M200 96 v-12"/><circle cx="200" cy="82" r="2.5" fill="{GOLD}"/>' +
    ''.join(f'<rect x="{150+i*5}" y="{252-i*10}" width="{100-i*10}" height="3" fill="url(#n)" opacity=".8"/>' for i in range(6)) +
    roof(250, 196, 50, 8) + f'<path {LK} stroke-width="1.4" d="M275 199 v10"/><path fill="url(#n)" d="M268 209 h14 q0 10 -7 10 q-7 0 -7 -10Z"/>' +
    f'<path {LK} stroke-width="3" d="M70 250 Q66 210 50 190 Q40 180 28 176"/>' +
    f'<g fill="{GOLD}" opacity=".9"><ellipse cx="36" cy="174" rx="20" ry="5"/><ellipse cx="58" cy="190" rx="16" ry="4.5"/><ellipse cx="66" cy="210" rx="13" ry="4"/></g>'),
  # fields: rolling terraces, a willow, a thatched hut, birds
  "field": land(FAR + MIST.format(y=168) +
    ''.join(f'<path fill="url(#m)" opacity="{.45+i*.15}" d="M0 {196+i*20} Q100 {180+i*20} 200 {194+i*20} T400 {190+i*20} L400 260 L0 260Z"/>' for i in range(3)) +
    f'<g {LK} stroke-width="1" opacity=".7">' + ''.join(f'<path d="M{x} 250 l-3 -8 M{x+4} 250 l1 -9 M{x+8} 250 l4 -8"/>' for x in range(10, 400, 40)) + '</g>' +
    '<path fill="url(#n)" d="M250 210 L276 194 L302 210Z"/><rect x="256" y="210" width="40" height="18" fill="url(#n)" opacity=".75"/>' +
    f'<path {LK} stroke-width="3" d="M90 236 Q92 200 84 176"/>' +
    f'<g {LK} stroke-width="1.2" opacity=".85"><path d="M84 178 Q60 186 56 222"/><path d="M86 180 Q70 196 70 230"/><path d="M86 178 Q104 190 110 226"/><path d="M84 178 Q118 186 124 216"/><path d="M84 178 Q46 180 40 206"/></g>' +
    f'<g {LK} stroke-width="1.2" opacity=".8"><path d="M200 118 q5 -4 10 0 q5 -4 10 0"/><path d="M228 108 q4 -3 8 0 q4 -3 8 0"/><path d="M180 104 q4 -3 8 0 q4 -3 8 0"/></g>'),
  # a cave: a rock arch framing a glow, hanging stones, a little fire
  "cave": land(
    '<rect width="400" height="260" fill="#000" opacity=".25"/>' +
    '<ellipse cx="200" cy="200" rx="120" ry="70" fill="#fff6e0" opacity=".10" filter="url(#b)"/>' +
    '<path fill="url(#n)" d="M0 0 H400 V260 H330 Q336 140 290 96 Q200 40 110 96 Q64 140 70 260 H0Z" opacity=".85"/>' +
    ''.join(f'<path fill="url(#n)" d="M{x} {y} l6 {h} l6 -{h}Z"/>' for x, y, h in ((120, 92, 22), (160, 66, 30), (208, 58, 18), (244, 70, 26), (276, 88, 16))) +
    '<path fill="url(#m)" d="M70 260 Q140 236 200 244 Q260 236 330 260Z"/>' +
    f'<path fill="{GOLD}" opacity=".9" d="M196 236 q4 -16 8 -22 q2 10 6 12 q2 -6 0 -12 q10 10 6 22Z"/>' +
    f'<g {LK} stroke-width="2"><path d="M186 240 l30 -6 M188 234 l28 6"/></g>'),
  # a shop street: roofs with lanterns and hanging shop banners
  "shop": land(FAR + MIST.format(y=150) +
    roof(-10, 176, 130, 11) + roof(136, 168, 130, 12) + roof(280, 178, 130, 11) +
    ''.join(f'<path fill="url(#n)" d="M{x} {y} h16 v40 l-8 -6 l-8 6Z" opacity=".9"/>' for x, y in ((40, 196), (190, 190), (330, 198))) +
    ''.join(f'<g><path {LK} stroke-width="1" d="M{x} {y-8} v8"/><ellipse cx="{x}" cy="{y+7}" rx="7" ry="9" fill="#e0703a" opacity=".85"/><ellipse cx="{x}" cy="{y+7}" rx="3" ry="5" fill="#ffd08a" opacity=".8"/></g>' for x, y in ((96, 196), (124, 196), (246, 188), (274, 188), (366, 196))) +
    '<rect x="0" y="244" width="400" height="16" fill="url(#n)" opacity=".8"/>' +
    # a porter's carrying pole with two baskets (it looked like a car as a cart; owner 2026-12-17: 「背景圖有車？」)
    f'<g {LK} stroke-width="1.6"><path d="M146 226 Q175 220 204 226"/><path d="M152 226 l-5 10 M152 226 l5 10 M198 226 l-5 10 M198 226 l5 10"/></g>' +
    '<path fill="url(#n)" d="M144 236 h16 l-2 10 h-12Z M190 236 h16 l-2 10 h-12Z"/>'),
  # a road: a path winding off to the hills, a milestone, a willow, a far gate
  "road": land(FAR + MIST.format(y=162) +
    '<path fill="url(#m)" d="M0 260 Q100 196 200 204 Q300 196 400 226 L400 260Z" opacity=".6"/>' +
    '<path fill="url(#n)" d="M150 260 Q190 230 176 210 Q168 196 200 184 L206 184 Q182 198 192 212 Q208 236 230 260Z" opacity=".85"/>' +
    '<path fill="url(#n)" d="M212 160 h20 v-14 q-10 -8 -20 0Z M208 146 q14 -8 28 0Z" opacity=".75"/>' +
    '<path fill="url(#n)" d="M280 252 v-26 q6 -6 12 0 v26Z"/>' +
    f'<path {LK} stroke-width="3" d="M70 250 Q74 210 64 186"/>' +
    f'<g {LK} stroke-width="1.2" opacity=".85"><path d="M64 188 Q40 196 36 232"/><path d="M66 190 Q50 206 50 240"/><path d="M66 188 Q86 200 92 236"/><path d="M64 188 Q100 196 106 226"/></g>' +
    f'<g {LK} stroke-width="1.2" opacity=".8"><path d="M300 120 q5 -4 10 0 q5 -4 10 0"/><path d="M326 110 q4 -3 8 0 q4 -3 8 0"/></g>'),
  # woods: rows of pines and broadleaf trees in mist, a path between them
  "forest": land(FAR + MIST.format(y=150) +
    ''.join(f'<path fill="url(#m)" opacity=".7" d="M{x} {200} l-14 0 l14 -{h} l14 {h}Z"/>' for x, h in ((30, 60), (70, 76), (110, 54), (290, 66), (330, 80), (372, 58))) +
    MIST.format(y=196) +
    ''.join(f'<g><rect x="{x-2}" y="{y}" width="4" height="{260-y}" fill="url(#n)"/><path fill="url(#n)" d="M{x} {y-60} l-20 34 h10 l-16 26 h52 l-16 -26 h10Z"/></g>' for x, y in ((24, 210), (92, 222), (318, 216), (384, 206))) +
    ''.join(f'<g><rect x="{x-3}" y="{y}" width="6" height="{260-y}" fill="url(#n)"/><ellipse cx="{x}" cy="{y-14}" rx="26" ry="20" fill="url(#n)"/><ellipse cx="{x-14}" cy="{y-4}" rx="16" ry="12" fill="url(#n)"/></g>' for x, y in ((150, 236), (254, 230))) +
    '<path fill="url(#m)" opacity=".7" d="M176 260 Q192 230 198 204 L206 204 Q214 232 232 260Z"/>' +
    f'<g {LK} stroke-width="1.2" opacity=".8"><path d="M190 120 q5 -4 10 0 q5 -4 10 0"/></g>'),
  # the town square: the old banyan with its notice board, a well, the town around
  "square": land(FAR + MIST.format(y=150) +
    roof(-10, 196, 90, 9) + roof(316, 196, 100, 9) +
    '<rect x="196" y="160" width="10" height="80" fill="url(#n)"/>' +
    ''.join(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="url(#n)" opacity="{o}"/>' for cx, cy, rx, ry, o in ((200, 150, 70, 34, .9), (160, 168, 40, 20, .8), (244, 166, 44, 20, .8), (200, 126, 48, 24, .8))) +
    f'<g {LK} stroke-width="1.2" opacity=".8"><path d="M172 176 v40 M182 180 v36 M222 178 v40 M232 176 v34"/></g>' +
    '<rect x="252" y="206" width="40" height="26" fill="url(#n)" opacity=".85"/><rect x="258" y="232" width="4" height="18" fill="url(#n)"/><rect x="282" y="232" width="4" height="18" fill="url(#n)"/>' +
    f'<g stroke="#1a140e" stroke-width="1.4" opacity=".6"><path d="M258 214 h28 M258 220 h22 M258 226 h26"/></g>' +
    '<path fill="url(#n)" d="M96 236 h30 v14 h-30Z"/><path fill="url(#n)" opacity=".8" d="M92 236 h38 l-4 -6 h-30Z"/>' +
    '<rect x="0" y="250" width="400" height="10" fill="url(#n)" opacity=".7"/>'),
  # a town street: houses on both sides running away to a gate tower, shop flags
  "street": land(FAR + MIST.format(y=150) +
    '<path fill="url(#n)" opacity=".7" d="M186 168 h28 v14 h-28Z M180 168 q20 -14 40 0Z"/>' +
    ''.join(roof(x, y, w, h) for x, y, w, h in ((0, 214, 70, 10), (52, 196, 56, 8), (100, 184, 40, 7), (138, 176, 30, 6))) +
    ''.join(roof(x, y, w, h) for x, y, w, h in ((330, 214, 70, 10), (292, 196, 56, 8), (260, 184, 40, 7), (232, 176, 30, 6))) +
    '<path fill="url(#m)" opacity=".7" d="M150 260 L186 184 L214 184 L250 260Z"/>' +
    ''.join(f'<path fill="url(#n)" d="M{x} {y} h10 v26 l-5 -4 l-5 4Z" opacity=".9"/>' for x, y in ((64, 220), (120, 196), (276, 196), (330, 222))) +
    ''.join(f'<ellipse cx="{x}" cy="{y}" rx="5" ry="7" fill="#e0703a" opacity=".85"/>' for x, y in ((90, 226), (160, 196), (240, 196), (312, 226)))),
  # the city gate: a stretch of wall with battlements and a gate tower over the arch
  "gate": land(FAR + MIST.format(y=150) +
    '<rect x="0" y="178" width="400" height="82" fill="url(#n)" opacity=".85"/>' +
    ''.join(f'<rect x="{x}" y="170" width="12" height="10" fill="url(#n)"/>' for x in range(2, 400, 22)) +
    '<rect x="140" y="134" width="120" height="36" fill="url(#n)"/>' +
    '<path fill="url(#n)" d="M124 136 Q200 108 276 136 Q200 126 124 136Z"/><path fill="url(#n)" d="M150 112 Q200 92 250 112 Q200 104 150 112Z"/><rect x="164" y="112" width="72" height="22" fill="url(#n)" opacity=".85"/>' +
    '<path fill="#150f0a" opacity=".75" d="M172 260 V214 Q200 186 228 214 V260Z"/>' +
    f'<g stroke="#150f0a" stroke-width="1.2" opacity=".35"><path d="M0 200 h400 M0 222 h400 M0 244 h400"/></g>' +
    f'<g {LK} stroke-width="1.6"><path d="M150 134 V96 M250 134 V96"/></g><path fill="#c8432b" opacity=".85" d="M150 96 h16 l-4 6 l4 6 h-16Z M250 96 h16 l-4 6 l4 6 h-16Z"/>'),
}

# --- small seals beside a room's name: white brush lines on cinnabar, one per kind of ground
S = 'fill="none" stroke="#fff1e0" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"'
def seal(inner):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><g {S}>{inner}</g></svg>'
seals = {
    "mountain": seal('<path d="M2 16 L7.5 7 L10.5 11.5 L13 8 L18 16"/><path d="M6 16 h8" opacity=".6"/>'),
    "water": seal('<path d="M2 7 q2 -2 4 0 t4 0 t4 0 t4 0"/><path d="M2 11 q2 -2 4 0 t4 0 t4 0 t4 0"/><path d="M2 15 q2 -2 4 0 t4 0 t4 0 t4 0"/>'),
    "town": seal('<path d="M2 9 L10 3.5 L18 9"/><path d="M4.5 8 v8 h11 v-8"/><path d="M8.5 16 v-4.5 h3 v4.5"/>'),
    "hall": seal('<path d="M1.5 7.5 Q10 3 18.5 7.5"/><path d="M3.5 7 h13"/><path d="M5 7.5 v8.5 M10 7.5 v8.5 M15 7.5 v8.5"/><path d="M2.5 16.5 h15"/>'),
    "temple": seal('<path d="M10 2 v2"/><path d="M5 7 Q10 3.5 15 7"/><path d="M6.5 7 v3"/><path d="M13.5 7 v3"/><path d="M3.5 11 Q10 7.5 16.5 11"/><path d="M5.5 11 v5.5 h9 v-5.5"/>'),
    "field": seal('<path d="M10 17 v-7"/><path d="M10 10 Q5 9 4 4 Q9 5 10 10 Q11 5 16 4 Q15 9 10 10"/><path d="M3 17 h14" opacity=".6"/>'),
    "cave": seal('<path d="M2 17 Q2 4 10 4 Q18 4 18 17"/><path d="M6.5 17 Q6.5 10 10 10 Q13.5 10 13.5 17"/>'),
    "shop": seal('<path d="M10 2.5 v2"/><path d="M6 6 Q10 4 14 6 Q15.5 10 14 14 Q10 16 6 14 Q4.5 10 6 6Z"/><path d="M10 16 v2"/><path d="M7.5 9.5 h5" opacity=".7"/>'),
    "forest": seal('<path d="M6 17 v-4 M6 13 L3 13 L6 7 L9 13Z"/><path d="M14 17 v-5"/><circle cx="14" cy="9" r="3.5"/>'),
    "square": seal('<path d="M10 17 v-7"/><circle cx="10" cy="7" r="4"/><path d="M3 17 h14"/><path d="M14.5 11 h3 v4 h-3Z" opacity=".8"/>'),
    "street": seal('<path d="M8 18 L9.5 4 M12 18 L10.5 4"/><path d="M2 8 h4 v8 M18 8 h-4 v8"/>'),
    "gate": seal('<path d="M2 17 V9 h16 V17"/><path d="M8 17 V13 Q10 11 12 13 V17"/><path d="M5 9 Q10 4 15 9"/>'),
    "road": seal('<path d="M6 18 Q9 12 8 8 Q7 4 10 2"/><path d="M14 18 Q11 12 12 8 Q13 4 10 2" opacity=".55"/>'),
}

# --- the dock: little brush icons, drawn as masks so they take the text colour
D = 'fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'
def icon(inner):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g {D}>{inner}</g></svg>'
dock = {
    "go": icon('<path d="M8 20 c-2 0 -3 -2 -2.5 -4.5 c.5 -2 3 -2 3.5 0 c.4 2 -.5 4.5 -1 4.5Z"/><path d="M15.5 12 c-2 0 -3 -2 -2.5 -4.5 c.5 -2 3 -2 3.5 0 c.4 2 -.5 4.5 -1 4.5Z"/><path d="M18 4 l3 0 l0 3"/>'),
    "martial": icon('<path d="M4 4 L17 17"/><path d="M20 4 L7 17"/><path d="M14.5 19.5 l5 -5 M9.5 19.5 l-5 -5"/>'),
    "bag": icon('<path d="M6 9 Q4 20 12 20 Q20 20 18 9Z"/><path d="M6 9 Q12 6 18 9"/><path d="M9 7.5 Q12 2 15 7.5"/>'),
    "here": icon('<path d="M3 6 L9 4 L15 6 L21 4 V18 L15 20 L9 18 L3 20Z"/><path d="M9 4 v14 M15 6 v14"/>'),
    "more": icon('<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>'),
}

# --- the opening banner: moon, peaks, a crane, and the name
banner = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
<defs><radialGradient id="g" cx=".72" cy=".3" r=".5"><stop offset="0" stop-color="{GOLD}" stop-opacity=".35"/><stop offset="1" stop-color="{GOLD}" stop-opacity="0"/></radialGradient>
<linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{GOLD}" stop-opacity=".9"/><stop offset="1" stop-color="{GOLD}" stop-opacity=".1"/></linearGradient></defs>
<rect width="360" height="150" fill="url(#g)"/>
<circle cx="262" cy="44" r="20" fill="#f6e7c0" opacity=".9"/><circle cx="270" cy="39" r="18" fill="#0f0c09" opacity=".0"/>
<path fill="url(#h)" d="M0 150 L0 112 L34 84 L52 98 L84 60 L110 92 L132 80 L160 110 L188 96 L214 120 L250 94 L280 112 L312 86 L340 104 L360 96 L360 150Z" opacity=".55"/>
<path fill="url(#h)" d="M0 150 Q60 112 110 132 Q170 108 220 134 Q290 110 360 128 L360 150Z"/>
<path fill="none" stroke="{GOLD}" stroke-width="1.6" stroke-linecap="round" d="M190 60 q10 -8 20 -2 q8 -10 22 -8 M210 58 l-4 8"/>
<text x="180" y="112" text-anchor="middle" font-family="Noto Serif TC, Songti TC, STSong, PMingLiU, serif" font-size="30" font-weight="700" letter-spacing="8" fill="#f6d98f">方寸江湖</text>
<text x="180" y="134" text-anchor="middle" font-family="Georgia, serif" font-size="12" letter-spacing="6" fill="{GOLD}" opacity=".85">BLOCKVERSE</text>
<rect x="246" y="94" width="18" height="18" rx="2" fill="#b3341f" transform="rotate(-6 255 103)"/>
<text x="255" y="107.5" text-anchor="middle" font-family="Noto Serif TC, Songti TC, serif" font-size="11" fill="#fff1e0" transform="rotate(-6 255 103)">俠</text>
</svg>'''


# --- architecture drawn properly (owner 2026-12-17: 「背景 style ok 但場景畫太差，似墓多於城，可否成熟 d？」): real Chinese buildings,
# walls with doors and lattice windows, roofs with a straight ridge, concave slopes and eaves that sweep up at the corners, in
# three depths (far pale, middle, near solid with dark ink detail) so a town reads as a town
INK = "#1b140d"
def tone(depth):
    """fill and opacity for a depth: 0 far, 1 middle, 2 near"""
    return [("url(#f)", .55), ("url(#m)", .8), ("url(#n)", 1)][depth]

def roof_path(x, top, w, r, e):
    """a hip roof seen from the front: ridge, concave slopes, eaves turning up at both corners"""
    l, rr = x - e, x + w + e
    rl, rrx = x + w * .2, x + w * .8
    return (f"M{l-7:.1f} {top-9:.1f} Q{l+2:.1f} {top+1:.1f} {l+12:.1f} {top+2:.1f} L{rr-12:.1f} {top+2:.1f} "
            f"Q{rr-2:.1f} {top+1:.1f} {rr+7:.1f} {top-9:.1f} Q{rr-6:.1f} {top-r*.35:.1f} {rrx:.1f} {top-r:.1f} "
            f"L{rl:.1f} {top-r:.1f} Q{l+6:.1f} {top-r*.35:.1f} {l-7:.1f} {top-9:.1f}Z")

def building(x, ground, w, h, depth=2, storeys=1, door=True, sign=False, lantern=False):
    fill, op = tone(depth)
    out = []
    base = ground
    for s in range(storeys):
        ww = w * (1 - .14 * s)
        xx = x + (w - ww) / 2
        hh = h if s == 0 else h * .75
        top = base - hh
        r = hh * .55 + 4
        e = ww * .13 + 4
        # wall
        out.append(f'<rect x="{xx:.1f}" y="{top:.1f}" width="{ww:.1f}" height="{hh:.1f}" fill="{fill}" opacity="{op*.82:.2f}"/>')
        if depth == 2:
            # columns, door, lattice windows in dark ink
            cols = 4 if ww > 50 else 2
            for i in range(cols + 1):
                cx = xx + 3 + (ww - 6) * i / cols
                out.append(f'<rect x="{cx-1.2:.1f}" y="{top+2:.1f}" width="2.4" height="{hh-2:.1f}" fill="{INK}" opacity=".45"/>')
            if s == 0 and door:
                dw = min(16, ww * .22)
                out.append(f'<rect x="{xx+ww/2-dw/2:.1f}" y="{base-hh*.62:.1f}" width="{dw:.1f}" height="{hh*.62:.1f}" fill="{INK}" opacity=".7"/>')
            for side in (-1, 1):
                if ww < 44: break
                wx = xx + ww / 2 + side * ww * .28 - 6
                wy = top + hh * (.25 if s else .22)
                out.append(f'<rect x="{wx:.1f}" y="{wy:.1f}" width="12" height="{min(12, hh*.35):.1f}" fill="{INK}" opacity=".55"/>')
                out.append(f'<path d="M{wx+4:.1f} {wy:.1f} v{min(12, hh*.35):.1f} M{wx+8:.1f} {wy:.1f} v{min(12, hh*.35):.1f} M{wx:.1f} {wy+min(12,hh*.35)/2:.1f} h12" stroke="{GOLD}" stroke-width=".8" opacity=".6"/>')
        elif depth == 1 and s == 0 and door:
            out.append(f'<rect x="{xx+ww/2-5:.1f}" y="{base-hh*.55:.1f}" width="10" height="{hh*.55:.1f}" fill="{INK}" opacity=".35"/>')
        # roof, with a dark eave line under it
        out.append(f'<path d="{roof_path(xx, top, ww, r, e)}" fill="{fill}" opacity="{op:.2f}"/>')
        if depth >= 1:
            out.append(f'<path d="M{xx-e+10:.1f} {top+2.5:.1f} H{xx+ww+e-10:.1f}" stroke="{INK}" stroke-width="1.6" opacity="{.25*depth:.2f}"/>')
            # ridge ornaments (鴟吻) curling up at both ends
            rl, rrx = xx + ww * .2, xx + ww * .8
            out.append(f'<path d="M{rl:.1f} {top-r:.1f} q-3 -5 1 -8 M{rrx:.1f} {top-r:.1f} q3 -5 -1 -8" stroke="{GOLD}" stroke-width="2" fill="none" stroke-linecap="round" opacity="{op:.2f}"/>')
        if s == 0 and storeys > 1:
            # a balcony rail between the floors
            out.append(f'<path d="M{xx:.1f} {top+3:.1f} h{ww:.1f}" stroke="{fill}" stroke-width="3" opacity="{op:.2f}"/>')
        base = top - r * .45
    if sign and depth == 2:
        out.append(f'<rect x="{x+w/2-10:.1f}" y="{ground-h-2:.1f}" width="20" height="9" fill="#7a2a1a" opacity=".9"/>')
    if lantern:
        for lx in (x + 4, x + w - 4):
            out.append(f'<path d="M{lx:.1f} {ground-h+3:.1f} v5" stroke="{GOLD}" stroke-width=".8"/><ellipse cx="{lx:.1f}" cy="{ground-h+12:.1f}" rx="4" ry="5.5" fill="#d9603a" opacity=".9"/>')
    return "".join(out)

def pagoda(x, ground, w, tiers, depth=0):
    fill, op = tone(depth)
    out, base = [], ground
    for i in range(tiers):
        ww = w * (1 - .1 * i)
        h = 12 - i * .6
        top = base - h
        out.append(f'<rect x="{x-ww/2:.1f}" y="{top:.1f}" width="{ww:.1f}" height="{h:.1f}" fill="{fill}" opacity="{op*.8:.2f}"/>')
        out.append(f'<path d="{roof_path(x-ww/2, top, ww, 7, ww*.18)}" fill="{fill}" opacity="{op:.2f}"/>')
        base = top - 5
    out.append(f'<path d="M{x:.1f} {base:.1f} v-12" stroke="{GOLD}" stroke-width="1.5" opacity="{op:.2f}"/>')
    return "".join(out)

def wall(y, h, depth=2, crenel=False):
    fill, op = tone(depth)
    out = [f'<rect x="-5" y="{y}" width="410" height="{h}" fill="{fill}" opacity="{op*.85:.2f}"/>']
    if crenel:
        out += [f'<rect x="{x}" y="{y-7}" width="11" height="8" fill="{fill}" opacity="{op*.85:.2f}"/>' for x in range(0, 400, 20)]
    if depth == 2:
        out += [f'<path d="M-5 {y+yy} H405" stroke="{INK}" stroke-width=".8" opacity=".25"/>' for yy in range(8, h, 9)]
    return "".join(out)

def tree(x, ground, s=1.0, depth=2):
    fill, op = tone(depth)
    return (f'<path d="M{x:.1f} {ground:.1f} q-2 -{16*s:.1f} 1 -{30*s:.1f}" stroke="{fill}" stroke-width="{3*s:.1f}" fill="none" opacity="{op:.2f}"/>'
            + "".join(f'<ellipse cx="{x+dx*s:.1f}" cy="{ground-dy*s:.1f}" rx="{rx*s:.1f}" ry="{ry*s:.1f}" fill="{fill}" opacity="{op*.9:.2f}"/>'
                      for dx, dy, rx, ry in ((0, 38, 14, 10), (-11, 30, 10, 8), (11, 31, 10, 8), (0, 46, 9, 7))))

def ground_line(y, depth=2):
    fill, op = tone(depth)
    return f'<rect x="-5" y="{y}" width="410" height="{260-y}" fill="{fill}" opacity="{op*.6:.2f}"/>'

lands["town"] = land(FAR + MIST.format(y=146) + pagoda(320, 168, 26, 6, 0) +
    building(10, 176, 60, 20, 0) + building(90, 172, 70, 22, 0) + building(200, 174, 64, 20, 0) +
    MIST.format(y=170) +
    building(-10, 208, 84, 30, 1, 2) + building(140, 204, 90, 28, 1) + building(300, 210, 100, 30, 1, 2) +
    tree(110, 230, 1.1, 1) +
    building(30, 250, 110, 40, 2, door=True) + building(250, 252, 120, 42, 2, lantern=True) + ground_line(250))

lands["street"] = land(FAR + MIST.format(y=146) + pagoda(200, 160, 22, 5, 0) +
    building(130, 178, 40, 16, 0) + building(232, 178, 40, 16, 0) +
    building(80, 196, 60, 24, 1, sign=True) + building(262, 196, 60, 24, 1) +
    '<path fill="url(#m)" opacity=".55" d="M150 260 L186 186 L214 186 L250 260Z"/>' +
    building(-30, 246, 120, 46, 2, 2, sign=True, lantern=True) + building(310, 246, 120, 46, 2, 2, lantern=True) +
    ground_line(246))

lands["shop"] = land(FAR + MIST.format(y=150) +
    building(20, 186, 70, 24, 0) + building(300, 186, 80, 24, 0) +
    building(-20, 244, 140, 52, 2, 2, sign=True, lantern=True) + building(130, 240, 140, 50, 2, sign=True, lantern=True) +
    building(280, 244, 140, 52, 2, 2, sign=True, lantern=True) +
    ''.join(f'<path d="M{x} {y} h12 v34 l-6 -5 l-6 5Z" fill="#7a2a1a" opacity=".85"/>' for x, y in ((112, 196), (262, 198))) +
    ground_line(244) +
    f'<g stroke="{GOLD}" stroke-width="1.6" fill="none"><path d="M176 254 Q200 248 224 254"/><path d="M180 254 v-6 M220 254 v-6"/></g>' +
    '<path fill="url(#n)" d="M172 254 h14 l-2 6 h-10Z M214 254 h14 l-2 6 h-10Z"/>')

lands["hall"] = land(FAR + MIST.format(y=150) +
    building(100, 196, 200, 56, 2, 2, door=True) +
    ''.join(f'<rect x="{40-i*10}" y="{196+i*8}" width="{320+i*20}" height="7" fill="url(#n)" opacity="{.95-i*.12:.2f}"/>' for i in range(5)) +
    '<rect x="44" y="180" width="16" height="16" fill="url(#n)"/><rect x="340" y="180" width="16" height="16" fill="url(#n)"/>' +
    f'<g stroke="{GOLD}" stroke-width="1.6"><path d="M16 236 V150 M384 236 V150"/></g>' +
    '<path fill="#7a2a1a" opacity=".85" d="M16 152 h18 l-4 8 l4 8 h-18Z M384 152 h-18 l4 8 l-4 8 h18Z"/>')

lands["temple"] = land(FAR + MIST.format(y=160) +
    '<path fill="url(#m)" d="M0 260 Q120 176 260 186 Q340 196 400 226 L400 260Z" opacity=".8"/>' +
    pagoda(290, 176, 40, 7, 1) +
    building(120, 200, 110, 34, 2, 2) +
    ''.join(f'<rect x="{140+i*5}" y="{252-i*9}" width="{70-i*10}" height="3" fill="url(#n)" opacity=".8"/>' for i in range(6)) +
    tree(56, 250, 1.4, 2) + tree(350, 252, 1.1, 2))

lands["square"] = land(FAR + MIST.format(y=150) +
    building(-20, 206, 100, 30, 1, 2) + building(300, 206, 120, 32, 1, 2) + building(110, 192, 70, 22, 0) +
    '<rect x="194" y="150" width="12" height="96" fill="url(#n)"/>' +
    ''.join(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="url(#n)" opacity="{o}"/>' for cx, cy, rx, ry, o in ((200, 140, 78, 34, .95), (154, 160, 44, 22, .85), (248, 158, 48, 22, .85), (200, 114, 52, 24, .85))) +
    f'<g stroke="{GOLD}" stroke-width="1.2" opacity=".85"><path d="M166 170 v44 M176 172 v38 M224 172 v42 M234 170 v34"/></g>' +
    '<rect x="252" y="208" width="44" height="28" fill="url(#n)"/><rect x="258" y="236" width="4" height="16" fill="url(#n)"/><rect x="286" y="236" width="4" height="16" fill="url(#n)"/>' +
    f'<g stroke="{INK}" stroke-width="1.4" opacity=".55"><path d="M258 216 h32 M258 222 h26 M258 228 h30"/></g>' +
    '<rect x="94" y="236" width="34" height="14" fill="url(#n)"/><path fill="url(#n)" d="M88 236 h46 l-6 -8 h-34Z"/>' +
    ground_line(248))

lands["gate"] = land(FAR + MIST.format(y=146) +
    wall(178, 82, 2, crenel=True) +
    building(130, 172, 140, 34, 2, 2, door=False) +
    '<path fill="#120c08" opacity=".8" d="M172 260 V214 Q200 188 228 214 V260Z"/>' +
    f'<path d="M172 214 Q200 188 228 214" stroke="{GOLD}" stroke-width="2" fill="none"/>' +
    f'<g stroke="{GOLD}" stroke-width="1.6"><path d="M120 170 V120 M280 170 V120"/></g>' +
    '<path fill="#b3341f" opacity=".9" d="M120 120 h18 l-4 6 l4 6 h-18Z M280 120 h18 l-4 6 l4 6 h-18Z"/>')


# --- ink-wash, simple lines (owner 2026-12-17: 「太複雜…水墨風格，簡單線條」): the town pictures are a few brush strokes, pale ink on
# the dark card, with one soft wash for the land; most of the picture is left empty, as in a 水墨 painting. These replace the
# detailed buildings above.
PALE = "#f1dcae"
WASH = '<filter id="w"><feGaussianBlur stdDeviation="5"/></filter>'
def ink(svg_body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><defs>{WASH}</defs>{svg_body}</svg>'
def stroke(d, w=2.0, o=.85):
    return f'<path d="{d}" fill="none" stroke="{PALE}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{o}"/>'
def wash(d, o=.22):
    return f'<path d="{d}" fill="{PALE}" opacity="{o}" filter="url(#w)"/>'
def hills(o=.16):
    return wash("M0 200 Q70 150 140 182 Q210 140 290 176 Q350 150 400 170 L400 260 L0 260Z", o)
def house(x, y, w, h, s=1.0, o=.85):
    """one roof in a single stroke with upturned ends, a ridge, and two wall strokes"""
    e = w * .14
    roof = f"M{x-e-6:.0f} {y-6*s:.0f} Q{x-e+4:.0f} {y+1:.0f} {x+8:.0f} {y:.0f} L{x+w-8:.0f} {y:.0f} Q{x+w+e-4:.0f} {y+1:.0f} {x+w+e+6:.0f} {y-6*s:.0f}"
    slope = f"M{x+w*.18:.0f} {y-h*.5:.0f} Q{x+2:.0f} {y-h*.2:.0f} {x-e+2:.0f} {y-2:.0f} M{x+w*.82:.0f} {y-h*.5:.0f} Q{x+w-2:.0f} {y-h*.2:.0f} {x+w+e-2:.0f} {y-2:.0f}"
    ridge = f"M{x+w*.16:.0f} {y-h*.5:.0f} L{x+w*.84:.0f} {y-h*.5:.0f}"
    walls = f"M{x+4:.0f} {y+3:.0f} v{h*.7:.0f} M{x+w-4:.0f} {y+3:.0f} v{h*.7:.0f}"
    return stroke(roof, 3.2 * s, o) + stroke(slope, 1.5 * s, o * .8) + stroke(ridge, 2.4 * s, o) + stroke(walls, 1.8 * s, o * .7)
def tower(x, y, tiers=5, s=1.0, o=.6):
    out = ""
    for i in range(tiers):
        w = (22 - i * 2.5) * s
        out += stroke(f"M{x-w/2-4:.0f} {y-i*11*s-3:.0f} Q{x-w/2:.0f} {y-i*11*s+1:.0f} {x:.0f} {y-i*11*s:.0f} Q{x+w/2:.0f} {y-i*11*s+1:.0f} {x+w/2+4:.0f} {y-i*11*s-3:.0f}", 1.8 * s, o)
    return out + stroke(f"M{x:.0f} {y-(tiers-1)*11*s:.0f} v{-12*s:.0f}", 1.2, o)
def willow(x, y, o=.7):
    return stroke(f"M{x} {y} q2 -26 -4 -46", 2.4, o) + "".join(stroke(f"M{x-4} {y-44} q{dx} 10 {dx*1.4:.0f} {l}", 1, o * .8) for dx, l in ((-14, 34), (-6, 40), (6, 38), (14, 30)))
def pine(x, y, o=.8):
    return stroke(f"M{x} {y} q-4 -30 -20 -46", 3, o) + "".join(stroke(f"M{x+dx-14} {y-dy} h{l}", 3.4, o) for dx, dy, l in ((-12, 46, 30), (-4, 34, 26), (-14, 24, 22)))
def lantern(x, y):
    return f'<circle cx="{x}" cy="{y}" r="4" fill="#d9603a" opacity=".85"/>'
def ground(y, o=.5):
    return stroke(f"M10 {y} Q200 {y+3} 390 {y}", 1.4, o)

lands["town"] = ink(hills() + tower(320, 170, 6, .9, .45) +
    house(40, 200, 90, 34) + house(170, 214, 70, 26, .8, .7) + house(260, 206, 96, 34) + willow(150, 240, .6) + ground(242))
lands["street"] = ink(hills(.12) + tower(200, 172, 5, .8, .4) +
    house(10, 196, 110, 40) + house(282, 196, 110, 40) + house(110, 186, 50, 20, .7, .6) + house(240, 186, 50, 20, .7, .6) +
    stroke("M170 250 L194 200 M230 250 L206 200", 1.4, .55) + lantern(60, 214) + lantern(340, 214))
lands["shop"] = ink(hills(.12) +
    house(30, 190, 150, 44) + house(220, 196, 150, 40) +
    stroke("M70 196 v40", 6, .55) + stroke("M300 202 v36", 6, .55) + lantern(110, 206) + lantern(150, 206) + lantern(260, 210) +
    ground(246))
lands["hall"] = ink(hills(.1) +
    house(80, 150, 240, 50) + house(110, 190, 180, 46, .9) +
    "".join(stroke(f"M{70-i*12} {226+i*8} H{330+i*12}", 1.6, .7 - i * .1) for i in range(4)))
lands["temple"] = ink(wash("M0 260 Q120 176 260 186 Q340 196 400 226 L400 260Z", .2) +
    house(120, 204, 100, 34) + tower(300, 200, 7, 1, .7) +
    "".join(stroke(f"M{150+i*4} {256-i*9} h{40-i*8}", 1.6, .7) for i in range(5)) + pine(70, 248))
lands["square"] = ink(hills(.12) + house(10, 206, 80, 30, .8, .6) + house(310, 206, 80, 30, .8, .6) +
    stroke("M200 246 q-3 -40 2 -82", 6, .85) + stroke("M201 180 q-20 -14 -48 -10 M203 172 q24 -14 50 -6", 2.4, .75) +
    wash("M120 150 Q150 96 200 104 Q252 92 282 146 Q240 170 200 162 Q160 172 120 150Z", .32) +
    stroke("M164 168 v40 M236 168 v34", 1, .55) +
    stroke("M254 214 h40 v22 h-40Z M262 236 v12 M286 236 v12", 1.6, .8) + ground(248))
lands["gate"] = ink(hills(.12) +
    stroke("M0 190 H150 M250 190 H400", 2.4, .8) + "".join(stroke(f"M{x} 190 v-7 h10 v7", 1.4, .7) for x in list(range(4, 150, 22)) + list(range(256, 400, 22))) +
    stroke("M150 190 V250 M250 190 V250", 2.2, .8) + stroke("M178 250 V222 Q200 200 222 222 V250", 2.4, .85) +
    house(140, 170, 120, 34) + stroke("M0 250 H400", 1.4, .5))


# --- 水墨 done with the painters' techniques (owner 2026-12-17: 「還是不行，你可以參考別人畫畫 or 技巧」): tapered brush strokes
# (thin-thick-thin, a dry, ragged edge from turbulence), graded washes that fade into mist (分染), ink in several tones from near
# and dark to far and pale (墨分五色, 三遠), dots of moss (點苔), and most of the picture left empty (留白). Pale ink on the dark card.
import math, random
INKF = ('<filter id="dry" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/>'
        '<feDisplacementMap in="SourceGraphic" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter>'
        '<filter id="wet" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="7" result="n"/>'
        '<feDisplacementMap in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.2"/></filter>'
        '<filter id="mist" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="12"/></filter>')
TONE = ["#fbeccb", "#e6d3ab", "#c9b48c", "#a8977a"]   # 焦濃重淡: near is brightest on the dark card
def grad(i, top, bottom, c, o):
    return (f'<linearGradient id="g{i}" x1="0" y1="{top}" x2="0" y2="{bottom}" gradientUnits="userSpaceOnUse">'
            f'<stop offset="0" stop-color="{c}" stop-opacity="{o}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></linearGradient>')
class Pic:
    def __init__(self, seed):
        self.r = random.Random(seed)
        self.defs, self.body, self.n = [INKF], [], 0
        self.vb = "0 0 400 260"
    def svg(self, extra=""):
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{self.vb}"><defs>{"".join(self.defs)}</defs>{"".join(self.body)}{extra}</svg>'
    def brush(self, pts, w, tone=0, o=.9, taper=(0.25, 1, 0.2)):
        """a stroke through the points whose width swells and thins like a pressed brush"""
        if len(pts) < 2: return
        # densify with a quadratic smoothing
        P = []
        Q = [pts[0]] + list(pts) + [pts[-1]]
        for i in range(1, len(Q) - 2):
            p0, p1, p2, p3 = Q[i - 1], Q[i], Q[i + 1], Q[i + 2]
            for t in range(8):
                f = t / 8
                P.append(tuple(.5 * (2 * p1[k] + (-p0[k] + p2[k]) * f + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f * f + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * f ** 3) for k in (0, 1)))
        P.append(pts[-1])
        L, R = [], []
        n = len(P)
        for i, (x, y) in enumerate(P):
            a, b = P[max(0, i - 1)], P[min(n - 1, i + 1)]
            dx, dy = b[0] - a[0], b[1] - a[1]
            d = math.hypot(dx, dy) or 1
            nx, ny = -dy / d, dx / d
            f = i / (n - 1)
            s = taper[0] + (taper[1] - taper[0]) * math.sin(min(1, f / .35) * math.pi / 2) if f < .35 else taper[1] + (taper[2] - taper[1]) * ((f - .35) / .65) ** 1.6
            hw = w * s / 2 * (1 + self.r.uniform(-.12, .12))
            L.append((x + nx * hw, y + ny * hw)); R.append((x - nx * hw, y - ny * hw))
        d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in L + R[::-1]) + "Z"
        self.body.append(f'<path d="{d}" fill="{TONE[tone]}" opacity="{o}" filter="url(#dry)"/>')
    def wash(self, d, tone=2, o=.35, top=150, bottom=260):
        self.n += 1
        self.defs.append(grad(self.n, top, bottom, TONE[tone], o))
        self.body.append(f'<path d="{d}" fill="url(#g{self.n})" filter="url(#wet)"/>')
    def mist(self, y, h=26, o=.18):
        self.body.append(f'<ellipse cx="200" cy="{y + h / 2}" rx="260" ry="{h * .7:.0f}" fill="#f4e6c6" opacity="{o * .7:.2f}" filter="url(#mist)"/>')
    def dots(self, x, y, n=6, spread=10, tone=0, o=.85):
        for _ in range(n):
            self.body.append(f'<circle cx="{x + self.r.uniform(-spread, spread):.1f}" cy="{y + self.r.uniform(-spread*.4, spread*.4):.1f}" r="{self.r.uniform(.9, 2):.1f}" fill="{TONE[tone]}" opacity="{o}"/>')
    # --- things
    def range_(self, base, peaks, tone, o, height):
        """a range of rounded peaks: each a soft curve, the ridge brushed in broken pieces (thick where it turns), a graded wash
        fading into the mist below it (分染), and moss dots along the crest (點苔)"""
        for (x, h) in peaks[1:-1]:
            w = self.r.uniform(38, 70)
            hh = h * height
            pts = []
            for k in range(-6, 7):
                t = k / 6
                y = base - hh * math.exp(-t * t * 2.6) * (1 + self.r.uniform(-.06, .06))
                pts.append((x + t * w, y))
            d = f"M{pts[0][0]:.0f} {base+4} " + " ".join(f"L{a:.1f} {b:.1f}" for a, b in pts) + f" L{pts[-1][0]:.0f} {base+4}Z"
            self.wash(d, tone, o, base - hh, base + 6)
            # only the summit is brushed, in one or two pieces, so crests behind never cross the ones in front
            top = pts[3:10]
            k = self.r.randint(2, 5)
            for seg in (top[:k + 1], top[k:]):
                if len(seg) >= 2 and self.r.random() < .9:
                    self.brush(seg, 2.4 if tone < 2 else 1.6, tone, min(1, o * 1.8), (0.2, 1, 0.15))
            if tone <= 2:
                self.dots(x, base - hh + 4, 4, w * .35, tone, o * 1.4)
    def roof(self, x, y, w, tone=0, o=.9, s=1.0):
        """a roof in two strokes: the eave sweeping up at both ends, and the ridge; a pale wash for the wall"""
        e = w * .16
        rh = max(14, w * .2) * s
        self.brush([(x - e - 6, y - 12 * s), (x - e + 4, y - 2 * s), (x + w * .25, y + 2 * s), (x + w * .75, y + 2 * s), (x + w + e - 4, y - 2 * s), (x + w + e + 6, y - 12 * s)], 4.6 * s, tone, o, (0.15, 1, 0.12))
        self.brush([(x + w * .18, y - rh), (x + w * .5, y - rh - 1), (x + w * .82, y - rh)], 3 * s, tone, o * .9, (0.5, 1, 0.5))
        self.brush([(x + w * .18, y - rh), (x + w * .02, y - rh * .45), (x - e + 2, y - 3 * s)], 1.6 * s, tone, o * .7, (0.6, 1, 0.3))
        self.brush([(x + w * .82, y - rh), (x + w * .98, y - rh * .45), (x + w + e - 2, y - 3 * s)], 1.6 * s, tone, o * .7, (0.6, 1, 0.3))
        self.wash(f"M{x + w * .18:.0f} {y - rh:.0f} L{x + w * .82:.0f} {y - rh:.0f} L{x + w + e:.0f} {y:.0f} L{x - e:.0f} {y:.0f}Z", tone, o * .45, y - rh, y + 2)
        self.body.append(f'<rect x="{x + w / 2 - 4 * s:.0f}" y="{y + 6 * s:.0f}" width="{8 * s:.0f}" height="{12 * s:.0f}" fill="{TONE[tone]}" opacity="{o * .5:.2f}" filter="url(#dry)"/>')
        self.wash(f"M{x+2} {y+2} H{x+w-2} V{y+20*s} H{x+2}Z", min(3, tone + 1), o * .35, y, y + 22 * s)
        self.brush([(x + 3, y + 3), (x + 3, y + 18 * s)], 1.2 * s, tone, o * .6, (0.5, 1, 0.5))
        self.brush([(x + w - 3, y + 3), (x + w - 3, y + 18 * s)], 1.2 * s, tone, o * .6, (0.5, 1, 0.5))
    def pagoda(self, x, y, tiers, s=1.0, tone=2, o=.6):
        for i in range(tiers):
            w = (24 - i * 2.6) * s
            yy = y - i * 11 * s
            self.brush([(x - w / 2 - 4, yy - 4 * s), (x - w / 2 + 3, yy), (x + w / 2 - 3, yy), (x + w / 2 + 4, yy - 4 * s)], 2.8 * s, tone, o, (0.2, 1, 0.2))
        self.brush([(x, y - tiers * 11 * s + 6), (x, y - tiers * 11 * s - 8)], 1.2, tone, o)
    def pine(self, x, y, s=1.0, tone=0, o=.9):
        self.brush([(x, y), (x - 3 * s, y - 20 * s), (x - 10 * s, y - 36 * s), (x - 22 * s, y - 46 * s)], 4 * s, tone, o, (1, .8, .3))
        for dx, dy, l in ((-26, 46, 30), (-14, 34, 26), (-20, 22, 22), (-4, 40, 18)):
            self.brush([(x + dx * s, y - dy * s), (x + (dx + l / 2) * s, y - (dy + 2) * s), (x + (dx + l) * s, y - dy * s)], 4.5 * s, tone, o * .9, (0.3, 1, 0.3))
    def willow(self, x, y, s=1.0, tone=1, o=.8):
        self.brush([(x, y), (x + 2 * s, y - 24 * s), (x - 4 * s, y - 46 * s)], 3.4 * s, tone, o, (1, .7, .3))
        for dx, l in ((-16, 36), (-8, 42), (2, 44), (12, 38), (20, 30)):
            self.brush([(x - 4 * s, y - 46 * s), (x + dx * .6 * s, y - 40 * s), (x + dx * s, y - (46 - l) * s)], 1.1 * s, tone, o * .8, (0.6, 1, 0.1))
    def ripples(self, y0, y1, n=7, tone=1, o=.55):
        for _ in range(n):
            x = self.r.uniform(10, 360); y = self.r.uniform(y0, y1); l = self.r.uniform(20, 50)
            self.brush([(x, y), (x + l / 2, y - 1.5), (x + l, y)], 1.6, tone, o, (0.2, 1, 0.1))
    def boat(self, x, y, s=1.0, tone=0, o=.9):
        self.brush([(x - 22 * s, y - 4 * s), (x - 10 * s, y + 2 * s), (x + 12 * s, y + 2 * s), (x + 24 * s, y - 5 * s)], 4 * s, tone, o, (0.3, 1, 0.3))
        self.brush([(x + 2 * s, y), (x + 4 * s, y - 14 * s)], 1.6 * s, tone, o)
        self.dots(x + 3 * s, y - 16 * s, 2, 1.5, tone, o)
    def figure(self, x, y, tone=0, o=.9):
        self.brush([(x, y), (x + 1, y - 9)], 3, tone, o, (1, .8, .5)); self.dots(x + 1, y - 11, 1, 0, tone, o)
    def lantern(self, x, y):
        self.body.append(f'<circle cx="{x}" cy="{y}" r="3.5" fill="#d9603a" opacity=".85" filter="url(#dry)"/>')
    def wall(self, y, x0=-5, x1=405, tone=1, o=.8, crenel=True):
        self.brush([(x0, y), ((x0 + x1) / 2, y + 1), (x1, y)], 3, tone, o, (0.8, 1, 0.8))
        if crenel:
            for x in range(int(x0) + 6, int(x1), 20):
                self.brush([(x, y - 1), (x, y - 7), (x + 9, y - 7), (x + 9, y - 1)], 1.6, tone, o * .8, (1, 1, 1))
        self.wash(f"M{x0} {y} H{x1} V{y+40} H{x0}Z", tone + 1, o * .3, y, y + 40)

def shanshui(kind):
    """one corner of the picture holds the weight (邊角之景, as in the Southern Song 'one-corner' paintings) and the rest is mist
    and empty space; the top right stays open for the sun or moon and the middle stays quiet behind the room's words (owner
    2026-12-17: 「背景圖唔好太對稱，要配合 UI」). Odd kinds lean left, even kinds right, so walking about changes the balance."""
    p = Pic(sum(map(ord, kind)))
    left = kind in ("mountain", "field", "road", "town", "shop", "square", "gate")
    X = (lambda x: x) if left else (lambda x: 400 - x)
    def pts(lst): return [(X(x), h) for x, h in lst] if left else sorted([(X(x), h) for x, h in lst])
    far = pts([(-10, .5), (30, .95), (90, .7), (150, .45), (220, .25), (300, .15), (420, .1)])
    mid = pts([(-10, .4), (40, .8), (100, .5), (160, .25), (240, .1), (420, .05)])
    p.range_(168, far, 3, .32, 70)
    p.mist(150, 30, .18)
    if kind in ("mountain", "temple", "forest"):
        p.range_(214, mid, 2, .45, 70)
        p.mist(206, 24, .14)
    if kind == "mountain":
        p.range_(262, pts([(-10, .5), (30, .9), (80, .6), (120, .25), (160, .1)]), 1, .6, 80)
        p.pine(X(120) + (0 if left else 22), 254, 1.2)
        p.figure(X(170), 246)
        p.roof(X(70) - (0 if left else 34), 206, 34, 1, .8, .6)
    elif kind == "temple":
        p.pagoda(X(60), 210, 7, 1, 1, .85)
        p.roof(X(130) - (0 if left else 84), 222, 84, 0)
        for k in range(5): p.brush([(X(150 + k * 4), 256 - k * 7), (X(190 - k * 4), 256 - k * 7)], 1.6, 1, .7, (1, 1, 1))
        p.pine(X(230) + (0 if left else 22), 256, 1.1, 1, .75)
    elif kind == "forest":
        for x, s_ in ((20, 1.5), (60, 1.1), (100, 1.3), (140, .9), (300, .8)):
            p.pine(X(x) + (0 if left else 22 * s_), 256, s_, 0 if s_ > 1 else 1, .85)
        p.mist(236, 18, .14)
    elif kind == "field":
        for y, w in ((220, 220), (236, 300), (252, 380)):
            p.brush([(0, y), (w * .4, y - 5), (w, y + 2)], 1.8, 1, .55, (0.3, 1, 0.1))
        p.willow(60, 250, 1.3)
        p.roof(120, 226, 46, 1, .8, .7)
        p.dots(200, 242, 8, 30, 1, .55)
    elif kind == "water":
        p.range_(262, pts([(-10, .4), (30, .8), (80, .4), (120, .1)]), 1, .55, 50)
        p.dots(X(36), 222, 8, 14, 0, .8)
        p.ripples(214, 252, 7)
        p.boat(X(230), 232, 1.1)
    elif kind == "road":
        p.brush([(260, 262), (200, 240), (150, 228), (110, 214), (80, 206)], 10, 2, .4, (1, .6, .15))
        p.willow(300, 252, 1.3)
        p.figure(140, 226, 1)
        p.roof(40, 202, 40, 2, .6, .6)
    elif kind == "cave":
        p.wash("M0 0 H400 V260 H250 Q262 150 216 100 Q150 50 80 96 Q30 140 30 260 H0Z", 2, .55, 0, 260)
        p.brush([(32, 258), (36, 170), (80, 98), (150, 60), (216, 100), (250, 170), (252, 258)], 4, 1, .8, (0.6, 1, 0.6))
        for x in (100, 140, 180): p.brush([(x, 74), (x + 2, 94)], 3, 1, .7, (1, .6, .1))
        p.body.append('<path d="M134 240 q4 -14 8 -20 q2 10 6 12 q2 -6 0 -12 q10 10 6 22Z" fill="#e0703a" opacity=".85"/>')
    elif kind == "town":
        p.roof(10, 214, 90, 0, .95, 1.25); p.roof(110, 226, 56, 1, .75, .85); p.roof(-30, 244, 70, 0, .9, 1)
        p.willow(180, 254, 1, 1, .55)
        p.pagoda(320, 196, 5, .7, 3, .4)
    elif kind == "street":
        p.roof(290, 196, 100, 0, .95, 1.3); p.roof(214, 196, 56, 1, .75, .8); p.roof(160, 192, 34, 2, .55, .6)
        p.brush([(400, 262), (300, 236), (210, 220), (150, 212)], 1.6, 1, .55, (0.3, 1, 0.2))
        p.brush([(260, 262), (200, 240), (150, 224)], 1.4, 1, .45, (0.3, 1, 0.2))
        p.lantern(330, 222); p.lantern(240, 216); p.figure(190, 238)
    elif kind == "shop":
        p.roof(10, 200, 150, 0, .95, 1.35)
        p.brush([(60, 208), (60, 242)], 8, 1, .55, (1, 1, .7))
        p.lantern(110, 216); p.lantern(140, 216)
        p.roof(230, 222, 60, 2, .55, .7)
        p.figure(196, 250)
    elif kind == "hall":
        p.roof(170, 176, 200, 0, .95, 1.35); p.roof(190, 210, 170, 0, .95, 1.15)
        for k in range(4): p.brush([(150 - k * 14, 240 + k * 6), (390, 240 + k * 6)], 1.6, 1, .7 - k * .1, (0.3, 1, 1))
        p.pine(40, 256, 1.2, 1, .7)
    elif kind == "square":
        p.brush([(90, 256), (86, 214), (94, 170)], 8, 0, .9, (1, .8, .5))
        p.brush([(90, 188), (66, 176), (40, 180)], 3, 0, .85); p.brush([(93, 180), (120, 168), (150, 172)], 3, 0, .85)
        p.wash("M10 162 Q40 104 94 112 Q150 98 180 156 Q134 178 94 170 Q50 180 10 162Z", 1, .45, 100, 180)
        p.dots(94, 140, 14, 60, 0, .7)
        p.brush([(260, 224), (300, 224)], 2.4, 0, .85, (1, 1, 1)); p.brush([(262, 224), (262, 252)], 1.6, 0, .8); p.brush([(298, 224), (298, 252)], 1.6, 0, .8)
        p.roof(330, 226, 70, 1, .65, .8)
        p.figure(200, 252)
    elif kind == "gate":
        p.brush([(-5, 216), (120, 210), (260, 200)], 3, 1, .8, (0.8, 1, 0.3))
        for x in range(2, 250, 20):
            p.brush([(x, 216 - x * .062), (x, 209 - x * .062), (x + 9, 209 - x * .062), (x + 9, 216 - x * .062)], 1.5, 1, .75, (1, 1, 1))
        p.wash("M-5 216 L260 200 L260 262 L-5 262Z", 2, .3, 200, 262)
        p.brush([(60, 260), (60, 236), (80, 218), (100, 236), (100, 260)], 3.2, 0, .9, (1, 1, 1))
        p.roof(20, 196, 120, 0, .95, 1.1)
        p.figure(230, 252, 1)
    return p.svg()

for _k in ["mountain", "forest", "field", "water", "road", "cave", "town", "street", "shop", "hall", "temple", "square", "gate"]:
    lands[_k] = shanshui(_k)




# --- the city after the city scrolls (owner 2026-12-17: 「城可以參考城市圖」): 《清明上河圖》 shows a town from a little above and to one
# side, every house turned the same way (oblique, 界畫-like, no vanishing point: 散點透視), a street or the 汴河 running across on a
# slant, a 虹橋 arching over the river, a gate tower on the road in, shops with awnings, wine flags (酒旗) and parasols, and a
# crowd of tiny people and beasts. Drawn here in the same few ink strokes, weighted to one corner.
def oblique(p, x, y, w, dep=26, h=16, tone=0, o=.9, k=.22, s=1.0):
    """a house seen from above-front at a slant: the front eave runs up the street, the ridge sits behind it, both ends upturned"""
    A, B = (x, y), (x + w, y - w * k)
    dx, dy = dep * .35, -dep * .6
    A2, B2 = (A[0] + dx + w * .12, A[1] + dy - w * k * .12), (B[0] + dx - w * .12, B[1] + dy + w * k * .12)
    p.wash(f"M{A[0]:.0f} {A[1]:.0f} L{B[0]:.0f} {B[1]:.0f} L{B2[0]:.0f} {B2[1]:.0f} L{A2[0]:.0f} {A2[1]:.0f}Z", tone + 1, o * .5, min(B2[1], A2[1]), A[1])
    p.brush([(A[0] - 6 * s, A[1] - 6 * s), A, ((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 1.5 * s), B, (B[0] + 6 * s, B[1] - 7 * s)], 3.4 * s, tone, o, (0.15, 1, 0.15))
    p.brush([A2, B2], 2.4 * s, tone, o * .9, (0.5, 1, 0.5))
    p.brush([A2, A], 1.3 * s, tone, o * .6, (0.6, 1, 0.4))
    p.brush([B2, B], 1.3 * s, tone, o * .6, (0.6, 1, 0.4))
    # the front wall under the eave, a door
    p.wash(f"M{A[0]:.0f} {A[1]:.0f} L{B[0]:.0f} {B[1]:.0f} L{B[0]:.0f} {B[1] + h:.0f} L{A[0]:.0f} {A[1] + h:.0f}Z", min(3, tone + 2), o * .35, B[1], A[1] + h)
    p.brush([(A[0] + 2, A[1] + 2), (A[0] + 2, A[1] + h)], 1.2 * s, tone, o * .6, (0.6, 1, 0.6))
    p.brush([(B[0] - 2, B[1] + 2), (B[0] - 2, B[1] + h)], 1.2 * s, tone, o * .6, (0.6, 1, 0.6))
    mx, my = A[0] + w * .45, A[1] - w * k * .45
    p.body.append(f'<path d="M{mx:.0f} {my + 3:.0f} l9 {-9 * k:.1f} v{h - 4:.0f} l-9 {9 * k:.1f}Z" fill="{TONE[tone]}" opacity="{o * .45:.2f}" filter="url(#dry)"/>')
def person(p, x, y, s=1.0, tone=0, o=.85):
    p.brush([(x, y), (x + .6 * s, y - 7 * s)], 2.6 * s, tone, o, (1, .8, .6))
    p.body.append(f'<circle cx="{x + .8 * s:.1f}" cy="{y - 8.6 * s:.1f}" r="{1.5 * s:.1f}" fill="{TONE[tone]}" opacity="{o}"/>')
def crowd(p, x0, x1, y0, y1, n, tone=0):
    for _ in range(n):
        x = p.r.uniform(x0, x1); y = y0 + (y1 - y0) * (x - x0) / max(1, x1 - x0) + p.r.uniform(-4, 4)
        person(p, x, y, p.r.uniform(.8, 1.1), tone, p.r.uniform(.6, .9))
def donkey(p, x, y, s=1.0, tone=0, o=.8):
    p.brush([(x, y - 6 * s), (x + 10 * s, y - 7 * s)], 3.4 * s, tone, o, (0.8, 1, 0.8))
    p.brush([(x + 10 * s, y - 7 * s), (x + 14 * s, y - 11 * s)], 1.8 * s, tone, o)
    for lx in (1, 3, 8, 10):
        p.brush([(x + lx * s, y - 5 * s), (x + lx * s, y)], 1 * s, tone, o * .8)
def parasol(p, x, y, r=10, tone=0, o=.8):
    p.brush([(x - r, y), (x, y - r * .45), (x + r, y)], 2 * r / 8, tone, o, (0.3, 1, 0.3))
    p.brush([(x, y - r * .4), (x, y + r * 1.3)], 1.2, tone, o * .8)
def wine_flag(p, x, y, tone=0):
    p.brush([(x, y), (x, y - 34)], 1.6, tone, .8)
    p.body.append(f'<path d="M{x} {y - 33} l14 2 l-1 14 l-13 -2Z" fill="#b8361f" opacity=".85" filter="url(#dry)"/>')
def rainbow_bridge(p, x0, x1, y, rise=34, tone=0, o=.9):
    m = (x0 + x1) / 2
    p.brush([(x0, y), (x0 + (m - x0) * .4, y - rise * .75), (m, y - rise), (x1 - (x1 - m) * .4, y - rise * .75), (x1, y)], 4, tone, o, (0.6, 1, 0.6))
    p.brush([(x0 - 6, y - 6), (m, y - rise - 8), (x1 + 6, y - 6)], 1.4, tone, o * .7, (0.6, 1, 0.6))
    for f in (.2, .35, .5, .65, .8):
        bx = x0 + (x1 - x0) * f
        by = y - rise * (1 - (2 * f - 1) ** 2)
        p.brush([(bx, by - 2), (bx, by - 9)], 1, tone, o * .6)
    p.wash(f"M{x0} {y} Q{m} {y - rise * 2} {x1} {y} Z", tone + 2, o * .25, y - rise, y)

def city(kind):
    p = Pic(sum(map(ord, kind)) + 101)
    p.range_(160, [(-10, .3), (30, .6), (90, .4), (160, .2), (240, .1), (420, .05)], 3, .28, 50)
    p.mist(150, 30, .16)
    if kind == "street":
        # a market street climbing from the bottom left, houses along its far side, a crowd in it
        for i, (x, y, w) in enumerate(((10, 232, 70), (88, 214, 66), (160, 198, 60), (226, 184, 52))):
            oblique(p, x, y, w, 26 - i * 2, 16 - i, 0 if i < 2 else 1, .92 - i * .1, s=1 - i * .1)
        p.brush([(0, 258), (150, 226), (300, 196), (400, 178)], 1.4, 1, .45, (0.3, 1, 0.2))
        crowd(p, 30, 300, 250, 214, 9)
        donkey(p, 200, 230); wine_flag(p, 76, 216); parasol(p, 150, 226, 9)
    elif kind == "town":
        # the 汴河 with a 虹橋, boats under it, houses on the far bank
        p.ripples(214, 252, 6)
        rainbow_bridge(p, 40, 210, 232, 34)
        crowd(p, 70, 180, 210, 208, 5)
        p.boat(270, 238, 1.2); p.boat(330, 222, .8, 1, .6)
        oblique(p, 230, 200, 70, 24, 12, 1, .75, s=.9); oblique(p, 310, 186, 60, 22, 10, 2, .6, s=.8)
        p.willow(20, 254, 1.1, 1, .7)
    elif kind == "gate":
        # the gate tower on the road into town, a wall running off, a camel string of travellers
        p.brush([(-5, 232), (120, 206), (240, 186)], 3, 1, .8, (0.9, 1, 0.4))
        p.wash("M-5 232 L240 186 L240 262 L-5 262Z", 2, .3, 186, 262)
        p.wash("M70 222 L170 202 L170 252 L70 262Z", 1, .5, 200, 262)
        p.brush([(104, 258), (104, 236), (116, 224), (128, 232), (128, 254)], 3, 0, .9, (1, 1, 1))
        oblique(p, 60, 204, 120, 34, 14, 0, .95, k=.2, s=1.2)
        p.brush([(150, 262), (220, 246), (300, 236), (400, 230)], 6, 2, .35, (1, .7, .3))
        for i in range(3): donkey(p, 230 + i * 26, 244 - i * 3, 1.1)
        crowd(p, 300, 380, 240, 234, 4)
    elif kind == "shop":
        # a shop front close by with its awning on poles, a wine flag, a parasol stall, buyers
        oblique(p, 10, 214, 170, 40, 22, 0, .95, k=.12, s=1.3)
        p.brush([(20, 226), (130, 212), (190, 206)], 2.2, 0, .8, (0.3, 1, 0.3))
        for x in (24, 100, 176): p.brush([(x, 226 - (x - 20) * .1), (x, 254 - (x - 20) * .1)], 1.4, 0, .7)
        wine_flag(p, 196, 224)
        parasol(p, 250, 236, 12); p.brush([(238, 246), (262, 246)], 2, 1, .7)
        crowd(p, 60, 300, 252, 246, 7)
    elif kind == "square":
        # the market under the old banyan: parasol stalls, a crowd, the notice board
        p.brush([(80, 258), (76, 214), (84, 170)], 8, 0, .9, (1, .8, .5))
        p.brush([(80, 188), (56, 176), (30, 180)], 3, 0, .85); p.brush([(83, 180), (110, 168), (140, 172)], 3, 0, .85)
        p.wash("M0 162 Q30 104 84 112 Q140 98 170 156 Q124 178 84 170 Q40 180 0 162Z", 1, .45, 100, 180)
        p.dots(84, 140, 14, 60, 0, .7)
        for x, y in ((170, 240), (230, 232), (290, 240)): parasol(p, x, y, 11)
        crowd(p, 120, 340, 254, 246, 10)
        p.brush([(330, 222), (370, 218)], 2.4, 0, .85, (1, 1, 1)); p.brush([(332, 222), (332, 250)], 1.6, 0, .8); p.brush([(368, 218), (368, 248)], 1.6, 0, .8)
    return p.svg()

for _k in ("street", "town", "gate", "shop", "square"):
    lands[_k] = city(_k)

# --- the rest in the same ink (owner 2026-12-17: 「其他都用同一畫風」): the opening banner, the app icon, the seals beside room
# names and the dock icons are brushed too
SERIF = "Noto Serif TC, Noto Serif CJK TC, Songti TC, STSong, PMingLiU, serif"
def crane(p, x, y, s=1.0, tone=0, o=.9):
    p.brush([(x - 26 * s, y + 4 * s), (x - 10 * s, y - 6 * s), (x, y)], 3 * s, tone, o, (0.2, 1, 0.5))
    p.brush([(x, y), (x + 14 * s, y - 10 * s), (x + 34 * s, y - 8 * s)], 3 * s, tone, o, (0.5, 1, 0.2))
    p.brush([(x - 2 * s, y + 1 * s), (x + 12 * s, y + 4 * s)], 2.2 * s, tone, o, (1, 1, 0.3))
    p.brush([(x + 2 * s, y + 2 * s), (x - 6 * s, y + 14 * s)], 1.2 * s, tone, o * .8)
def moon(p, x, y, r):
    p.body.append(f'<circle cx="{x}" cy="{y}" r="{r * 2.2:.0f}" fill="#f4e6c6" opacity=".12" filter="url(#mist)"/>')
    p.body.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fbeccb" opacity=".92" filter="url(#wet)"/>')
def seal_block(x, y, size, text_lines, rot=-5):
    fs = size * .4
    t = "".join(f'<text x="{x + size / 2:.0f}" y="{y + size * (.44 + .42 * i):.0f}" text-anchor="middle" font-family="{SERIF}" font-weight="900" font-size="{fs:.0f}" fill="#fff1e0">{c}</text>' for i, c in enumerate(text_lines))
    return (f'<g transform="rotate({rot} {x + size / 2:.0f} {y + size / 2:.0f})" filter="url(#dry)"><rect x="{x}" y="{y}" width="{size}" height="{size}" rx="{size * .08:.0f}" fill="#b8361f"/>'
            f'<rect x="{x + size * .07:.0f}" y="{y + size * .07:.0f}" width="{size * .86:.0f}" height="{size * .86:.0f}" fill="none" stroke="#fff1e0" stroke-opacity=".75" stroke-width="{size * .025:.1f}"/>{t}</g>')

# the banner
_b = Pic(17)
_b.vb = "0 0 400 170"
moon(_b, 300, 48, 18)
_b.range_(150, [(-10, .3), (40, .7), (110, .45), (170, .9), (240, .5), (330, .75), (410, .4)], 3, .35, 70)
_b.mist(140, 24, .16)
_b.range_(176, [(-10, .3), (30, .6), (90, .35), (330, .45), (390, .6), (430, .3)], 1, .5, 50)
crane(_b, 232, 70, .8, 1, .85)
banner = _b.svg(f'<text x="200" y="120" text-anchor="middle" font-family="{SERIF}" font-size="34" font-weight="700" letter-spacing="10" fill="#f6e3b6">方寸江湖</text>' + seal_block(318, 98, 26, ["俠"]))

# the app icon (tools/icon.svg, rendered to public/icons by a headless browser)
_i = Pic(23)
_i.vb = "0 0 512 512"
_i.body.append('<rect width="512" height="512" fill="#15110d"/>')
for a, b in (((60, 60), (452, 62)), ((452, 60), (450, 452)), ((452, 452), (60, 450)), ((60, 452), (62, 60))):
    _i.brush([a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), b], 7, 1, .7, (0.6, 1, 0.5))
moon(_i, 340, 176, 50)
_i.range_(360, [(60, .3), (120, .7), (200, 1), (280, .6), (360, .85), (440, .5), (470, .3)], 2, .45, 150)
_i.mist(330, 40, .2)
_i.range_(450, [(60, .3), (110, .6), (180, .35), (380, .5), (430, .7), (470, .3)], 0, .6, 90)
crane(_i, 250, 170, 1.6, 0, .9)
_icon = _i.svg(seal_block(92, 92, 116, ["方", "寸"]))
open("tools/icon.svg", "w").write(_icon.replace('viewBox="0 0 512 512"', 'viewBox="0 0 512 512" width="512" height="512"', 1))

# seals: a rough cinnabar block with the sign brushed in white
DRY_S = ('<filter id="d" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="5"/>'
         '<feDisplacementMap in="SourceGraphic" scale=".9" xChannelSelector="R" yChannelSelector="G"/></filter>')
def seal(inner):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><defs>{DRY_S}</defs><g filter="url(#d)"><rect x=".5" y=".5" width="19" height="19" rx="2" fill="#b8361f"/>'
            f'<g fill="none" stroke="#fff1e0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">{inner}</g></g></svg>')
seals = {k: seal(v.split("<g ", 1)[1].split(">", 1)[1].rsplit("</g>", 1)[0]) for k, v in seals.items()}
# dock icons: the same lines, roughened like a dry brush (they are masks, so the colour still follows the text)
def icon(inner):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><defs>{DRY_S}</defs><g filter="url(#d)" fill="none" stroke="#000" stroke-width="2.1" '
            f'stroke-linecap="round" stroke-linejoin="round">{inner}</g></svg>')
dock = {k: icon(v.split("<g ", 1)[1].split(">", 1)[1].rsplit("</g>", 1)[0]) for k, v in dock.items()}


# --- roads by what they run through (owner 2026-12-17: 「路應該要分類，不止一種背景」): a lane between town walls, a mountain path,
# a path through the woods, a road along the river, a stone bridge; the 官道 through fields stays as it was
def roads(kind):
    p = Pic(sum(map(ord, kind)) + 202)
    if kind == "lane":
        # a narrow lane: a wall on each side running in, bamboo poles with washing overhead, a figure at the far end
        p.wash("M0 140 L120 200 L120 262 L0 262Z", 1, .55, 140, 262)
        p.wash("M400 120 L250 196 L250 262 L400 262Z", 1, .45, 120, 262)
        p.brush([(0, 140), (60, 170), (120, 200)], 3, 0, .9, (0.8, 1, 0.5))
        p.brush([(400, 120), (320, 160), (250, 196)], 3, 0, .85, (0.8, 1, 0.5))
        p.brush([(0, 150), (60, 178), (120, 207)], 1.4, 1, .6)
        p.brush([(120, 200), (120, 262)], 1.6, 1, .6); p.brush([(250, 196), (250, 262)], 1.6, 1, .6)
        p.brush([(40, 150), (200, 132), (360, 140)], 1.6, 1, .7, (0.5, 1, 0.5))
        for x, y in ((110, 138), (150, 135), (270, 134)):
            p.wash(f"M{x} {y} h18 l-2 18 h-14Z", 1, .5, y, y + 18)
        person(p, 186, 238, 1.2)
        p.brush([(140, 262), (176, 214), (196, 206)], 1.2, 2, .4); p.brush([(232, 262), (212, 214), (204, 206)], 1.2, 2, .4)
    elif kind == "pass":
        # a mountain path: a cliff on one side, the path winding up past a pine, a traveller with a staff
        p.range_(150, [(-10, .3), (60, .8), (150, 1), (230, .6), (320, .4), (420, .3)], 3, .3, 90)
        p.mist(140, 30, .18)
        p.wash("M400 60 Q340 90 330 150 Q320 210 280 262 L400 262Z", 1, .6, 60, 262)
        p.brush([(398, 62), (350, 90), (334, 150), (318, 210), (282, 262)], 3.4, 0, .9, (0.6, 1, 0.4))
        for y in (110, 150, 190): p.brush([(360, y), (346, y + 18)], 2, 0, .7, (0.3, 1, 0.1))
        p.brush([(60, 262), (140, 236), (220, 226), (270, 204), (300, 176)], 7, 2, .4, (1, .6, .15))
        p.pine(300, 186, .9, 1, .8)
        person(p, 170, 238, 1.2); p.brush([(176, 240), (180, 222)], 1, 0, .8)
    elif kind == "woodpath":
        # a path through the woods: tall trunks on both sides at different depths, light between them
        for x, s_, t in ((20, 1.7, 0), (70, 1.2, 1), (120, .9, 2), (300, 1.0, 2), (346, 1.4, 1), (392, 1.8, 0)):
            p.pine(x + 22 * s_, 258, s_, t, .85 - t * .15)
        p.mist(200, 30, .16)
        p.brush([(150, 262), (184, 236), (200, 212), (210, 196)], 8, 2, .35, (1, .6, .15))
        person(p, 204, 214, .8, 1)
    elif kind == "riverroad":
        # a road along the river: willows on the bank, the river on the other side with a sail far off
        p.range_(168, [(-10, .2), (300, .5), (360, .8), (420, .4)], 3, .3, 60)
        p.mist(156, 26, .16)
        p.ripples(200, 250, 6)
        p.brush([(180, 214), (200, 196)], 1.2, 1, .7); p.wash("M186 214 L198 198 L206 214Z", 1, .6, 196, 214)
        p.brush([(0, 232), (120, 220), (230, 214), (400, 210)], 2, 1, .6, (0.4, 1, 0.3))
        p.wash("M0 232 L230 214 L230 262 L0 262Z", 2, .35, 214, 262)
        p.willow(40, 250, 1.3); p.willow(110, 236, .9, 1, .6)
        person(p, 150, 240, 1.1); donkey(p, 166, 240)
    elif kind == "bridge":
        # a stone arch bridge over a stream, reeds at its foot
        p.range_(166, [(-10, .3), (40, .6), (120, .4), (420, .2)], 3, .3, 60)
        p.mist(154, 26, .16)
        p.brush([(60, 236), (120, 200), (200, 190), (280, 200), (340, 236)], 4, 0, .9, (0.6, 1, 0.6))
        p.brush([(150, 236), (200, 206), (250, 236)], 3, 0, .85, (0.6, 1, 0.6))
        p.brush([(70, 228), (130, 194), (200, 184), (270, 194), (330, 228)], 1.4, 1, .6)
        p.wash("M60 236 Q200 160 340 236 L250 236 Q200 200 150 236Z", 1, .4, 180, 236)
        p.ripples(238, 256, 5)
        for x in (40, 52, 64, 356, 368): p.brush([(x, 258), (x + 3, 236)], 1, 0, .7, (0.6, 1, 0.1))
        person(p, 214, 190, 1)
    return p.svg()

for _k in ("lane", "pass", "woodpath", "riverroad", "bridge"):
    lands[_k] = roads(_k)
seals.update({
    "lane": seal('<path d="M4 18 V4 M16 18 V4"/><path d="M4 7 Q10 5 16 7"/><path d="M9 7 v3 M12 7 v2"/>'),
    "pass": seal('<path d="M2 17 L9 5 L18 17"/><path d="M6 17 Q10 13 9 10 Q8 8 11 6"/>'),
    "woodpath": seal('<path d="M4 17 V5 M16 17 V5"/><path d="M8 18 Q10 12 10 6 M12 18 Q11 12 10 6"/>'),
    "riverroad": seal('<path d="M2 9 q2 -2 4 0 t4 0 t4 0 t4 0"/><path d="M2 15 L18 12"/><path d="M5 15 v-6"/>'),
    "bridge": seal('<path d="M2 14 Q10 4 18 14"/><path d="M6 14 Q10 9 14 14"/><path d="M2 17 q2 -2 4 0 t4 0 t4 0 t4 0"/>'),
})


# --- the road outside the walls and the 官道 itself apart (owner 2026-12-17: 「城內城外官道也要不同」)
def road2(kind):
    p = Pic(sum(map(ord, kind)) + 303)
    if kind == "outskirts":
        # the road into town: the wall and its gate tower ahead on the right, a tea stall under a willow by the road, travellers
        p.range_(156, [(-10, .2), (40, .5), (100, .3), (420, .1)], 3, .28, 50)
        p.mist(146, 26, .16)
        p.brush([(200, 196), (300, 186), (410, 180)], 3, 1, .75, (0.8, 1, 0.5))
        for x in range(206, 400, 20): p.brush([(x, 196 - (x - 200) * .08), (x, 189 - (x - 200) * .08), (x + 9, 189 - (x - 200) * .08), (x + 9, 196 - (x - 200) * .08)], 1.4, 1, .7, (1, 1, 1))
        p.wash("M200 196 L410 180 L410 222 L200 226Z", 2, .3, 180, 226)
        oblique(p, 280, 182, 70, 24, 10, 1, .8, k=.08, s=.9)
        p.brush([(0, 262), (100, 240), (200, 222), (280, 210)], 10, 2, .35, (1, .6, .2))
        p.willow(60, 236, 1.2, 1, .75)
        p.roof(84, 226, 40, 1, .8, .7)
        p.brush([(96, 238), (96, 250)], 1.2, 1, .6); p.brush([(118, 238), (118, 250)], 1.2, 1, .6)
        crowd(p, 140, 260, 244, 218, 4); donkey(p, 180, 236)
    elif kind == "road":
        # the 官道 across open country: a broad road running far off, a roadside pavilion (長亭) and a milestone, a rider
        p.range_(170, [(-10, .3), (60, .6), (140, .4), (220, .2), (300, .15), (420, .1)], 3, .3, 55)
        p.mist(158, 28, .16)
        p.brush([(400, 262), (300, 236), (220, 214), (170, 196), (140, 184)], 16, 2, .3, (1, .7, .15))
        p.brush([(250, 262), (210, 236), (180, 214), (158, 196), (140, 184)], 1.2, 1, .4, (0.5, 1, 0.2))
        # 長亭: four posts and a pyramid roof
        p.brush([(48, 214), (80, 202), (112, 214)], 3.6, 0, .9, (0.2, 1, 0.2)); p.brush([(80, 202), (80, 194)], 1.4, 0, .8)
        for x in (56, 104): p.brush([(x, 216), (x, 244)], 1.6, 0, .8)
        p.wash("M48 214 L80 202 L112 214Z", 1, .5, 200, 214)
        p.brush([(330, 250), (330, 232)], 4, 1, .7, (1, 1, 1))
        # a rider on the road
        donkey(p, 196, 222, 1.3); person(p, 204, 214, 1)
        p.willow(370, 240, 1, 1, .6)
    return p.svg()

for _k in ("outskirts", "road"):
    lands[_k] = road2(_k)
seals["outskirts"] = seal('<path d="M2 9 H18"/><path d="M4 9 v-3 M8 9 v-3 M12 9 v-3 M16 9 v-3"/><path d="M8 18 Q10 13 10 9 M12 18 Q11 13 10 9"/>')
seals["road"] = seal('<path d="M3 9 L10 5 L17 9"/><path d="M5 9 v6 M15 9 v6"/><path d="M8 18 L10 11 M13 18 L11 11"/>')


# --- snow that is not a grid (owner 2026-12-17: 「雪太密、太一致」): two tiles of flakes placed at random, of mixed sizes and
# brightness, few and far between; the near tile is larger and falls faster than the far one (style.css moves them)
def snow_tile(size, n, rmin, rmax, omin, omax, seed):
    r = random.Random(seed)
    dots = "".join(f'<circle cx="{r.uniform(0, size):.1f}" cy="{r.uniform(0, size):.1f}" r="{r.uniform(rmin, rmax):.2f}" fill="#fff" opacity="{r.uniform(omin, omax):.2f}"/>' for _ in range(n))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}">{dots}</svg>'
snow_near = snow_tile(220, 9, 1.4, 2.4, .55, .9, 11)
snow_far = snow_tile(140, 12, .6, 1.2, .3, .6, 12)

css = ["/* written by tools/make_art.py: ink-wash pictures for the page (owner 2026-12-17: 圖像功夫). Edit the script, not this file. */"]
css.append(f":root {{ --art-backdrop: {uri(backdrop)}; --art-banner: {uri(banner)}; }}")
css.append(f'body[data-weather="snow"] .scenebox .band .wx {{ background-image: {uri(snow_near)}, {uri(snow_far)}; background-size: 220px 220px, 140px 140px; animation: snowfall 22s linear infinite; }}')
# the card picture written out in full too, not only through a variable (owner 2026-12-17: nothing showed on an iPhone)
css.append(f".scenebox .band::before {{ background-image: {uri(backdrop)}; background-repeat: no-repeat; }}")
for k, v in lands.items():
    css.append(f'.scenebox .scene[data-kind="{k}"] .band::before {{ background-image: {uri(v)}; }}')
for k, v in seals.items():
    css.append(f'.title[data-kind="{k}"]::before {{ content: ""; background-image: {uri(v)}; background-size: 100% 100%; background-repeat: no-repeat; background-color: transparent; }}')
for k, v in dock.items():
    css.append(f'.dock button[data-tab="{k}"] b {{ font-size: 0; }} .dock button[data-tab="{k}"] b::before {{ content: ""; display: block; width: 22px; height: 22px; background: currentColor; -webkit-mask: {uri(v)} center / contain no-repeat; mask: {uri(v)} center / contain no-repeat; }}')
# since 2026-12-24 the places are painted by client/painter.ts; the old landscapes and seals stay in this script only
css = [c for c in css if ".band" not in c and not c.startswith(".title[data-kind")]
css[1] = f":root {{ --art-banner: {uri(banner)}; }}"
open("public/art.css", "w").write("\n".join(css) + "\n")
print("public/art.css written")
