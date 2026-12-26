# A newcomer on a phone who only ever taps the red button, on a pretended clock (needs playwright and Chrome; `npm run build` first):
#   python3 tools/walk.py zh-TW 600 [port] [folder for pictures] > walk.txt
# One line a tap: the time, where he is, what he has, what the screen said, what he pressed. Read it for circles, long waits and lost bouts.
import sys,subprocess,time,re
from playwright.sync_api import sync_playwright
loc,N=sys.argv[1],int(sys.argv[2]); port=sys.argv[3] if len(sys.argv)>3 else "8801"; OUT=sys.argv[4] if len(sys.argv)>4 else "/tmp"
w=subprocess.Popen([sys.executable,"-m","http.server",port,"-d","dist"],stdout=-3,stderr=-3); time.sleep(1); errs=[]
js=open("dist/client/main.js").read()+"\nwindow.__me=()=>me();window.__g=()=>game;window.__C=C;"
p=sync_playwright().start(); b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
c=b.new_context(viewport={"width":393,"height":585},locale=loc,has_touch=True); g=c.new_page(); g.set_default_timeout(4000); g.on("pageerror",lambda e:errs.append(str(e)))
g.route("**/client/main.js*",lambda r:r.fulfill(body=js,content_type="text/javascript")); g.clock.install(); W=lambda ms:g.clock.run_for(ms); sim=[0]
c.add_init_script("try{localStorage.setItem(\"blockverse.dreamt\",\"1\")}catch{}")
g.goto(f"http://localhost:{port}/"); g.wait_for_function("window.__booted"); W(1000)
g.fill(".wizform input","Alex"); g.click(".wizform button[type=submit]"); W(400)
for _ in range(2): g.click(".wizbtn.opt >> nth=0"); W(300)
g.click(".wizbtn.primary"); W(300); g.click(".wizbtn.primary"); W(300); g.click(".wizrow button >> nth=0"); W(1500)
seen=0; last=None; same=0; t=0
try:
  for i in range(N):
    log=g.inner_text("#log"); new=log[seen:] if len(log)>=seen else log; seen=len(log)
    st=g.evaluate("(()=>{const p=__me(),m=p.martial;return `t${__g().time} (${p.x},${p.y}) exp${m.exp} pot${m.potential??m.pot} 文${m.money} 氣${Math.floor(m.qi.cur)}/${m.qi.max} 精${Math.floor(m.jing.cur)} on:${(m.quests?.list??[]).map(q=>q.id+(q.progress?'*':''))}`})()")
    B=g.evaluate("[...document.querySelectorAll('.deck button,#deck button,#popChips button')].filter(b=>b.offsetParent&&!b.disabled&&b.textContent).map(b=>(b.classList.contains('primary')?'*':'')+b.textContent)")
    g.evaluate("()=>[...document.querySelectorAll('.sheet')].filter(x=>x.offsetParent&&!x.hidden).forEach(x=>x.querySelector('.sheet-head button')?.click())"); W(200)
    pick=g.evaluate("""(()=>{const v=q=>[...document.querySelectorAll(q)].filter(b=>b.offsetParent&&!b.disabled);const P=v('#popChips button');const pop=v('#popChips button.primary')[0]||(P.length?P.find(b=>!/^‹|back/.test(b.className+b.textContent))||P[0]:null);const x=pop||v('.foot.primary')[0]||v('button.primary')[0];if(!x)return null;const t=x.textContent;x.click();return (pop?'pop ':'')+t})()""")
    print(f"#{i} {t/1000:.0f}s {st}\n   {new.strip()[-260:]!r}\n   TAP {pick} | {B[:9]}")
    if i<6 or i%10==0: g.screenshot(path=f"{OUT}/{loc[:2]}{i:03d}.png")
    same=same+1 if pick==last else 0; last=pick
    if pick is None and same>=2: g.evaluate("()=>{const x=[...document.querySelectorAll('.deck button,#deck button')].filter(b=>b.offsetParent&&!b.disabled&&b.textContent)[0];if(__me().dream)x?.click()}")
    if same>=130: print("STUCK on",pick); break
    if pick is None: g.screenshot(path=f"{OUT}/{loc[:2]}none{i}.png")
    d=1600; W(d); t+=d
    for _ in range(40):
      if not g.evaluate("/走路中|停下|Stop|Walking/.test(document.querySelector('#chips').innerText)"): break
      W(700); t+=700
finally: w.kill(); print("errors",errs); g.screenshot(path=f"{OUT}/{loc[:2]}end.png")
b.close(); p.stop()
