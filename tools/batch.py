"""Add a batch of people and errands: python3 tools/batch.py path/to/batch.py   (once only; it appends)

The batch file is Python run with these helpers in hand:
  npc(id, name, en, [ids], room, "m"/"f", [tags], (desc, en), (greet, en), (chat, en), [(topic, en, answer, en)…], "extra: record, fields,")
  E(id, name, en, giver, topic, topic_en, (what the giver tells when asked, en) or None if another errand has the same topic,
    (intro, en), (done, en), goal, "exp: 500, pot: 300, virtue: 10", "minExp: 3_000,", chapter title, hint_en, text_en, against_id)
  S(room, hint, text, more)   goal: a 迷題; more e.g. "night: true, waits: 24, " or 'carry: "buyi", ' + W("披", "蓋")
  K(npc, count)               goal: a kill
  W(word, …)                  the words that answer it (each needs an English line: put it in MORE)
  LINK.append((chapter title, errand id))     link an errand that exists to a 話本 chapter
  MORE = [(text, en), …]      other lines to translate (items, weapons, answers)
A new item, skill or place is still added to its own data file. Then: merge.mjs, build, playquests, bosses (see CLAUDE.md)."""
import json, os, re, runpy, sys
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"
D = B + "src/shared/data/"
js = lambda s: json.dumps(s, ensure_ascii=False)
N, Q, ASK, LINK = [], [], [], []
def npc(id, name, en, ids, room, g, tags, desc, greet, chat, asks, extra=""):
    N.append(dict(id=id, name=name, en=en, ids=ids, room=room, g=g, tags=tags, desc=desc, greet=greet, chat=[chat], ask={k: (ke, a, ae) for k, ke, a, ae in asks}, extra=extra))
def E(id, name, en, giver, topic, topic_en, ask, intro, done, goal, reward, extra, link, hint=None, text=None, against=None):
    if ask: ASK.append((giver, topic, topic_en, ask[0], ask[1]))
    r = "reward: { " + reward + " }," + (f'\n    against: ["{against}"],' if against else "")
    Q.append(dict(id=id, name=name, en=en, giver=giver, askTopic=topic, intro=intro, done=done, goal="goal: { " + goal + " },", reward=r, extra=extra, hint=hint, text=text))
    if link: LINK.append((link, id))
def S(room, hint, text, more=""): return f'secret: {{ room: "{room}", {more}hint: "{hint}", text: "{text}" }}'
def K(n, c=1): return f'kill: {{ npc: "{n}", count: {c} }}'
W = lambda *w: "words: [" + ", ".join('"' + x + '"' for x in w) + "], "

def main(path):
    got = runpy.run_path(path, dict(npc=npc, E=E, S=S, K=K, W=W, N=N, Q=Q, ASK=ASK, LINK=LINK))
    tsv = list(got.get("MORE", []))
    npcs, quests, sagas = (open(D + f).read() for f in ("npcs.ts", "quests.ts", "sagas.ts"))
    for x in N: assert f'id: {js(x["id"])},' not in npcs, "npc there already: " + x["id"]
    for x in Q: assert f'id: {js(x["id"])},' not in quests, "errand there already: " + x["id"]
    out = [f"  // ---------- batch {os.path.basename(path)} ----------"]
    for n in N:
        chat = ", ".join(js(z) for z, _ in n["chat"]); ask = ", ".join(f"{js(k)}: {js(a)}" for k, (_, a, _e) in n["ask"].items())
        out.append(f'''  {{
    id: {js(n["id"])}, name: {js(n["name"])}, ids: {js(n["ids"])}, gender: {js("male" if n["g"] == "m" else "female")}, tags: {js(n["tags"])},
    desc: {js(n["desc"][0])},
    home: {{ room: {js(n["room"])} }},
    greet: {js(n["greet"][0])},
    chat: [{chat}],
    ask: {{ {ask} }},
    {n["extra"]}
  }},''')
        tsv += [(n["name"], n["en"]), n["desc"], n["greet"]] + n["chat"]
        for k, (ke, a, ae) in n["ask"].items(): tsv += [(k, ke), (a, ae)]
    if N: i = npcs.rindex("];"); npcs = npcs[:i] + "\n".join(out) + "\n" + npcs[i:]
    out = [f"  // ---------- batch {os.path.basename(path)} ----------"]
    for q in Q:
        out.append(f'''  {{
    id: {js(q["id"])}, name: {js(q["name"])}, giver: {js(q["giver"])}, askTopic: {js(q["askTopic"])}, {q["extra"]}
    intro: {js(q["intro"][0])},
    done: {js(q["done"][0])},
    {q["goal"]}
    {q["reward"]}
  }},''')
        tsv += [(q["name"], q["en"]), q["intro"], q["done"]]
        if q["hint"]: tsv += [(re.search(r'hint: "([^"]+)"', q["goal"]).group(1), q["hint"]), (re.search(r'text: "([^"]+)"', q["goal"]).group(1), q["text"])]
    if Q: i = quests.rindex("];"); quests = quests[:i] + "\n".join(out) + "\n" + quests[i:]
    # topics: someone with nothing else to talk of shows the word, or no one would ever ask
    bare, epi, asked = {}, open(D + "episodes.ts").read(), open(D + "asked.ts").read()
    for g, t, te, z, e in ASK:
        own = f'id: "{g}",'
        # one made from a row (data/keepers.ts, countryfolk.ts): what he tells besides stands in asked.ts
        if own not in npcs and own not in epi:
            line = f'  {js(g)}: {{ '; row = f'{js("~" + t)}: {js(z)}, '; k = asked.find(line)
            asked = asked[:k + len(line)] + row + asked[k + len(line):] if k >= 0 else asked[:asked.rindex("};")] + line + row[:-2] + " },\n};\n"
            tsv += [("~" + t, te), (z, e)]; continue
        src = npcs if own in npcs else epi
        i = src.index(own); j = src.index("ask: {", i); assert j - i < 3500, g; k = j + len("ask: {"); d = 0
        for end in range(k, len(src)):
            if src[end] == "{": d += 1
            elif src[end] == "}":
                if d == 0: break
                d -= 1
        if g not in bare: bare[g] = not re.search(r'"[^"~][^"]*": "', src[k:end])
        key = t if bare[g] else "~" + t
        src = src[:k] + f" {js(key)}: {js(z)}," + src[k:]; tsv += [(key, te), (z, e)]
        if own in npcs: npcs = src
        else: epi = src
    books = open(D + "books.ts").read()
    for title, q in LINK:
        own = f'title: "{title}"'
        if own not in sagas and own not in epi: # (a chapter of data/books.ts: the room, the title, the text, then the rest)
            assert books.count(own) == 1, title; i = books.index(own); n = min(x for x in (books.find("\n   }", i), books.find("\n   {", i)) if x > 0); seg = books[i:n]
            m = re.search(r"quests: \[([^\]]*)\]", seg)
            seg = seg[:m.start()] + "quests: [" + (m.group(1).strip().rstrip(",") + ", " if m.group(1).strip() else "") + js(q) + "]" + seg[m.end():] if m else seg.replace(own + ",", own + f",\n    quests: [{js(q)}],", 1)
            assert js(q) in seg, title; books = books[:i] + seg + books[n:]; continue
        src = sagas if own in sagas else epi
        i = src.index(own); j = max(m.start() for m in re.finditer(r"\{\s*room: ", src[:i])); seg = src[j:i]
        if js(q) in seg: continue
        seg = re.sub(r"quests: \[([^\]]*)\]", lambda m: "quests: [" + (m.group(1).rstrip(" ,\n") + ", " if m.group(1).strip() else "") + js(q) + "]", seg) if "quests: [" in seg \
            else re.sub(r'(\{\s*room: "[^"]+",\s*)', lambda m: m.group(1) + f"quests: [{js(q)}], ", seg, count=1)
        src = src[:j] + seg + src[i:]
        if own in sagas: sagas = src
        else: epi = src
    for f, s in (("npcs.ts", npcs), ("quests.ts", quests), ("sagas.ts", sagas), ("episodes.ts", epi), ("asked.ts", asked), ("books.ts", books)): open(D + f, "w").write(s)
    T = B + "i18n/en.tsv"; have = {l.split("\t", 1)[0] for l in open(T) if "\t" in l}; k = 0
    with open(T, "a") as f:
        for a, b in tsv:
            a = a.replace("\n", "\\n")
            if b and a not in have: f.write(a + "\t" + b.replace("\n", "\\n") + "\n"); have.add(a); k += 1
    print("npcs", len(N), "errands", len(Q), "topics", len(ASK), "English lines", k)

if __name__ == "__main__": main(sys.argv[1])
