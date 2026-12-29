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
for _ in range(8):
  if g.evaluate("()=>!!__me()?.martial"): break
  g.evaluate("()=>{const v=[...document.querySelectorAll('.wizbtn')].filter(b=>b.offsetParent);(v.find(b=>b.classList.contains('primary'))||v[0])?.click()}"); W(500)
W(1500)
E=int(sys.argv[5]) if len(sys.argv)>5 else 0
if E:
  g.evaluate("""(e)=>{const p=__me(),m=p.martial,lv=Math.floor(Math.cbrt(e*10)*.95);m.exp=e;m.pot=200;m.money=1200;m.master='zhanzhao';for(const k of ['unarmed','sword','dodge','parry','force'])m.skills[k]={lv,pts:0};
   const d={};for(const q of __C.quests.list())if(q.guide!==undefined)d[q.id]=1;for(const k of ['zhan-bandit','wang-lili','wang-qiuyu','smith-iron','huatuo-herbs','storyteller-mohua','storyteller-cave'])d[k]=1;for(const q of __C.quests.list())if((q.minExp??0)<(e<100000?60000:150000))d[q.id]=1;m.quests={list:[],done:d,ends:{}};p.inventory.tiejian=1;m.wield='tiejian';const z=__g().npcs.get('zhanzhao');p.x=z.x;p.y=z.y}""",E); W(5000)
seen=0; last=None; same=0; t=0
try:
  for i in range(N):
    log=g.inner_text("#log"); new=log[seen:] if len(log)>=seen else log; seen=len(log)
    st=g.evaluate("(()=>{const p=__me(),m=p.martial;return `t${__g().time} (${p.x},${p.y}) exp${m.exp} pot${m.potential??m.pot} 文${m.money} 氣${Math.floor(m.qi.cur)}/${m.qi.max} 精${Math.floor(m.jing.cur)} on:${(m.quests?.list??[]).map(q=>q.id+(q.progress?'*':''))}`})()")
    B=g.evaluate("[...document.querySelectorAll('.deck button,#deck button,#popChips button')].filter(b=>b.offsetParent&&!b.disabled&&b.textContent).map(b=>(b.classList.contains('primary')?'*':'')+b.textContent)")
    if g.evaluate("()=>{const s=document.querySelector('#sagaSheet');if(!s||s.hidden||!s.offsetParent&&getComputedStyle(s).display=='none')return false;const b=[...s.querySelectorAll('button')].filter(b=>b.offsetParent);const f=b.find(x=>/追讀|跟著|開始|從頭|[Ff]ollow|Begin/.test(x.textContent)&&!x.classList.contains('note-row'))||b.find(x=>x.classList.contains('note-row'))||b.find(x=>x.textContent==='✕');window.__log=b.map(x=>x.textContent.slice(0,24));f?.click();return true}"): W(600); print('   SAGA',g.evaluate('__log')[:12]); continue
    if g.evaluate("()=>{const s=document.querySelector('#atlasSheet');const b=s&&!s.hidden&&s.querySelector('#atlasRow .primary');if(!b)return false;window.__say=document.querySelector('#atlasSay').textContent;b.click();return true}"): print('   ATLAS',g.evaluate('__say')); W(1200); [W(700) for _ in range(300) if (lambda a:(W(700),a!=g.evaluate('__me().x+","+__me().y'))[1])(g.evaluate('__me().x+","+__me().y'))]; continue
    g.evaluate("()=>[...document.querySelectorAll('.sheet')].filter(x=>x.offsetParent&&!x.hidden).forEach(x=>x.querySelector('.sheet-head button')?.click())"); W(200)
    pick=g.evaluate("""(()=>{const v=q=>[...document.querySelectorAll(q)].filter(b=>b.offsetParent&&!b.disabled);const P=v('#popChips button');const pop=v('#popChips button.primary')[0]||(P.length?P.find(b=>!/^‹|back/.test(b.className+b.textContent))||P[0]:null);const x=pop||v('.foot.primary')[0]||v('button.primary')[0];if(!x)return null;const t=x.textContent;x.click();return (pop?'pop ':'')+t})()""")
    print(f"#{i} {t/1000:.0f}s {st}\n   {new.strip()[-260:]!r}\n   TAP {pick} | {B[:9]}")
    if i<6 or i%10==0: g.screenshot(path=f"{OUT}/{loc[:2]}{i:03d}.png")
    same=same+1 if pick==last else 0; last=pick
    if pick is None and not g.evaluate("!!(__me().martial.fight||__me().martial.busy||__me().martial.faint)"):
      pick=g.evaluate("""()=>{const v=[...document.querySelectorAll('.deck button,#deck button')].filter(b=>b.offsetParent&&!b.disabled);const x=v.find(b=>/^(指引|Guide)$/.test(b.textContent));if(!x)return null;x.click();return '('+x.textContent+')'}""")
    if same>=25: print("STUCK on",pick); break
    if pick is None: g.screenshot(path=f"{OUT}/{loc[:2]}none{i}.png")
    d=1600; W(d); t+=d
    for _ in range(40):
      q=g.evaluate("(()=>{const p=__me();return p.x+','+p.y+','+(p.martial.busy?1:0)})()")
      W(500); t+=500
      if q.endswith('0') and g.evaluate("(()=>{const p=__me();return p.x+','+p.y+','+(p.martial.busy?1:0)})()")==q: break
      W(700); t+=700
finally: w.kill(); print("errors",errs); g.screenshot(path=f"{OUT}/{loc[:2]}end.png")
b.close(); p.stop()
