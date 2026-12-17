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

css = ["/* written by tools/make_art.py: ink-wash pictures for the page (owner 2026-12-17: 圖像功夫). Edit the script, not this file. */"]
css.append(f":root {{ --art-backdrop: {uri(backdrop)}; --art-banner: {uri(banner)}; }}")
# the card picture written out in full too, not only through a variable (owner 2026-12-17: nothing showed on an iPhone)
css.append(f".scenebox .band::before {{ background-image: {uri(backdrop)}; background-repeat: no-repeat; }}")
for k, v in seals.items():
    css.append(f'.title[data-kind="{k}"]::before {{ content: ""; background-image: {uri(v)}, linear-gradient(160deg, #d4553a, #8f2414); background-size: 16px 16px, cover; background-position: center; background-repeat: no-repeat; }}')
for k, v in dock.items():
    css.append(f'.dock button[data-tab="{k}"] b {{ font-size: 0; }} .dock button[data-tab="{k}"] b::before {{ content: ""; display: block; width: 22px; height: 22px; background: currentColor; -webkit-mask: {uri(v)} center / contain no-repeat; mask: {uri(v)} center / contain no-repeat; }}')
open("public/art.css", "w").write("\n".join(css) + "\n")
print("public/art.css written")
