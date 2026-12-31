"""Three browsers in one public world (owner 2026-12-31: "u cannot test in multiple browsers?"): each a player of his own, born there with nothing. They earn a hut, visit, meddle, act at once; one shuts his browser and comes back.
Run from the root after a build:  python3 tools/friends.py [page port] [room server port]    pictures: /tmp/mu-*.png. Only Chrome is at hand here: Safari and real phones are for the owner."""
import sys,subprocess,time,json
from playwright.sync_api import sync_playwright
P,S=(sys.argv[1:]+["11090","8790"])[:2] if len(sys.argv)>2 else ("11090","8790")
W=[subprocess.Popen([sys.executable,"-m","http.server",P,"-d","dist"],stdout=-3,stderr=-3),subprocess.Popen(["node","tools/roomserver.mjs",S],stdout=-3,stderr=-3)]; time.sleep(1.5)
js=open("dist/client/main.js").read()+"\nwindow.__me=()=>me();window.__g=()=>game;window.__C=C;window.__home=()=>homePage();window.__act=(a)=>act({player:ME,...a});window.__no=(p)=>noHome(game,p);window.__walk=(x,y)=>walkTo(x,y,true);window.__join=()=>joinOnline('public','',null);window.__mode=()=>mode;"
p=sync_playwright().start(); b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); errs=[]
class U:
  def __init__(s,name,loc,w,h):
    s.n=name; s.c=b.new_context(viewport={"width":w,"height":h},locale=loc,has_touch=True,is_mobile=True,device_scale_factor=2)
    s.c.add_init_script("try{localStorage.setItem('blockverse.dreamt','1');localStorage.setItem('blockverse.server','http://localhost:%s')}catch{}"%S); s.open()
  def open(s):
    s.g=s.c.new_page(); s.g.set_default_timeout(15000); s.g.on("pageerror",lambda e:errs.append(s.n+": "+str(e)))
    s.g.route("**/client/main.js*",lambda r:r.fulfill(body=js,content_type="text/javascript")); s.g.goto(f"http://localhost:{P}/"); s.g.wait_for_function("window.__booted"); time.sleep(1)
  def birth(s):
    g=s.g; g.fill(".wizform input",s.n); g.click(".wizform button[type=submit]"); time.sleep(.5)
    for _ in range(2): g.click(".wizbtn.opt >> nth=0"); time.sleep(.4)
    for _ in range(10):
      if s.e("()=>!!__me()?.martial"): break
      s.e("()=>{const v=[...document.querySelectorAll('.wizbtn')].filter(b=>b.offsetParent);(v.find(b=>b.classList.contains('primary'))||v[0])?.click()}"); time.sleep(.6)
    s.e("()=>{const m=__me().martial;m.exp=5000;m.money=5000;m.quests={list:[],done:{},ends:{}};for(const q of __C.quests.list())if(q.guide!==undefined)m.quests.done[q.id]=1;__me().inventory={planks:90,stone:90,wood:40,sand:40,caoyao:4,iron:5}}")
  def e(s,f,a=None): return s.g.evaluate(f,a)
  def join(s,again=False):
    s.e("()=>__join()"); s.g.wait_for_function("()=>__mode()==='guest'"); time.sleep(1.5)
    if not s.e("()=>!!__me()?.character"):
      s.e("()=>[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/建立新角色|new character|create/i.test(b.textContent))?.click()"); time.sleep(.7)
      if s.g.locator(".wizform input").count(): s.g.fill(".wizform input",s.n); s.g.click(".wizform button[type=submit]"); time.sleep(.5)
      for _ in range(14):
        if s.e("()=>!!__me()?.martial"): break
        s.e("()=>{const v=[...document.querySelectorAll('.wizbtn')].filter(b=>b.offsetParent);(v.find(b=>b.classList.contains('primary'))||v.find(b=>b.classList.contains('opt'))||v[0])?.click()}"); time.sleep(.8)
    ck(s.n+" is born, or comes back",s.e("()=>!!__me()?.martial")); time.sleep(1); print(s.n,"in at",s.pos(),"bag",s.bag())
  def bag(s): return s.e("()=>JSON.stringify(__me().inventory)")
  def has(s,k): return s.e("(k)=>__me().inventory[k]??0",k)
  def gather(s,tile,item,n):
    for _ in range(30):
      if s.has(item)>=n: return True
      t=s.e("""([tile,done])=>{const p=__me(),w=__g().world,ok=(x,y)=>__C.tiles.get(w.get(x,y))?.walkable&&!__C.tiles.get(w.get(x,y)).trap;let best=null;const seen=new Set([p.x+','+p.y]),q=[[p.x,p.y,0]];for(let i=0;i<q.length&&i<9000;i++){const [x,y,d]=q[i];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,k=X+','+Y;if(w.get(X,Y)===tile&&!w.isTown(X,Y))return [x,y,X,Y];if(seen.has(k)||!ok(X,Y))continue;seen.add(k);q.push([X,Y,d+1])}}return null}""",[tile,0])
      if not t: print("  no",tile); return False
      s.walk(t[0],t[1])
      for _ in range(6):
        if s.e("([x,y])=>__g().world.get(x,y)",t[2:])!=tile: break
        s.e("(a)=>__act(a)",dict(type="dig",x=t[2],y=t[3])); time.sleep(.25)
    return s.has(item)>=n
  def errand(s):
    ck(s.n+" digs wood",s.gather("tree","wood",3)); [s.act(type="craft",recipe="planks") for _ in range(2)]
    y=s.e("()=>{const n=__g().npcs.get('yanglaoban');return [n.x,n.y]}"); ck(s.n+" finds 楊老闆",s.walk(*y)); s.act(type="ask",target="楊老闆",topic="自己的房子"); time.sleep(.5)
    s.e("()=>[...document.querySelectorAll('#popChips .chip')].find(b=>/^(接下|Take|Accept)/.test(b.textContent))?.click()"); time.sleep(.6); s.act(type="report",target="楊老闆"); print("  ",s.n,"bag",s.bag())
  def pos(s): return s.e("()=>[__me().x,__me().y]")
  def act(s,**a): 
    s.e("()=>{window.__last=document.querySelector('#log').textContent.length}"); s.e("(a)=>__act(a)",a); time.sleep(.5); t=s.e("()=>document.querySelector('#log').textContent.slice(window.__last)").strip(); print("  ",s.n,{k:v for k,v in a.items() if k!='type'} if a.get('type')=='home' else a,"→",t[-150:]); return t
  def walk(s,x,y):
    for _ in range(3):
      s.e("([x,y])=>__walk(x,y)",[x,y])
      last=None
      for i in range(120):
        time.sleep(.5); q=s.pos()
        if q==[x,y]: return True
        if q==last and i%4==3: break
        last=q if i%4==1 else last
    print("  ",s.n,"stopped at",s.pos(),"for",[x,y]); return s.pos()==[x,y]
  def homes(s): return s.e("()=>JSON.stringify([...__g().homes.entries()])")
  def shot(s,n): s.g.screenshot(path=f"/tmp/mu-{n}.png")
FREE="""(far)=>{const p=__me(),o=[p.x,p.y];let hit;for(let r=13;r<70&&!hit;r++)for(let i=-r;i<=r&&!hit;i++)for(const [x,y] of [[i,-r],[i,r],[-r,i],[r,i]]){const q={id:p.id,x,y,inventory:{},martial:p.martial,character:p.character};if((!far||Math.max(Math.abs(x-far[0]),Math.abs(y-far[1]))<30)&&!__no(q)&&__g().world.get(x,y)==='grass'){hit=[x,y];break}}return hit}"""
def same(*u): return len({json.dumps(json.loads(x.homes()),sort_keys=True) for x in u})==1 # (the order of the fields is no matter)
def ck(name,ok): print(("OK   " if ok else "FAIL ")+name)
try:
  A=U("阿木","zh-TW",393,780); B=U("Brook","en-US",412,915); D=U("阿石","zh-TW",360,640)
  for u in (A,B,D): u.join()
  A.errand(); D.errand(); A.gather("sand","sand",2); A.gather("tree","wood",7); [A.act(type="craft",recipe="planks") for _ in range(1)]
  at=A.e(FREE,None); print("spot",at); ck("A walks there",A.walk(*at)); A.act(type="home",op="found",name="聽雨軒"); time.sleep(.5)
  ck("all three see the home",same(A,B,D) and "聽雨軒" in B.homes())
  x,y=at; A.act(type="move",dir="s"); A.act(type="home",op="build",id="pu"); A.act(type="home",op="sow",item="caoyao")
  A.act(type="move",dir="n"); A.act(type="home",op="shape",id="pond",dir="e"); A.act(type="home",op="shape",id="tree",dir="w"); A.act(type="move",dir="n"); A.act(type="home",op="shape",id="fence",dir="e")
  tiles="([x,y])=>{const o=[];for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)o.push(__g().world.get(x+i,y+j));return o.join()}"
  ck("same ground in all three",A.e(tiles,at)==B.e(tiles,at)==D.e(tiles,at)); print("  ",B.e(tiles,at))
  ck("B walks to it",B.walk(x,y+1)); ck("B sees its name",("聽雨軒" in B.g.inner_text("#scene"))); B.shot("B-plot")
  B.act(type="home",op="reap"); B.act(type="move",dir="n"); B.act(type="dig",x=x-1,y=y); B.act(type="dig",x=x-1,y=y); B.act(type="place",x=x,y=y+1,item="planks"); B.act(type="home",op="get",item="stone",count=5); B.act(type="home",op="leave",name="聽雨軒")
  ck("B changed nothing",A.e(tiles,at)==B.e(tiles,at) and A.homes()==B.homes())
  B.shot("B-house")
  D.walk(x+6,y) or D.walk(x-6,y); D.act(type="home",op="found",name="搶地")
  sp=D.e(FREE,at); print("D's spot",sp); ck("D walks to his own",D.walk(*sp)); D.act(type="home",op="found",name="石屋"); time.sleep(.5); ck("two homes, the same everywhere",same(A,B,D) and A.e("()=>__g().homes.size")==2)
  # both at once
  D.e("(a)=>__act(a)",dict(type="home",op="shape",id="pond",dir="s")); A.e("(a)=>__act(a)",dict(type="home",op="name",name="聽雨樓")); time.sleep(1); ck("acting at once leaves all alike",same(A,B,D))
  # A shuts his browser; others stay; he comes back
  before=json.loads(B.homes()); A.g.close(); time.sleep(1.5); ck("it stands while he is away",json.loads(B.homes())==before); A.open(); print("A mode after reopening",A.e("()=>__mode()")); 
  if A.e("()=>__mode()")!="guest": A.join()
  time.sleep(1.5); ck("he has his map and keys again",A.e("()=>!document.querySelector('#minimap').hidden&&[...document.querySelectorAll('button')].some(b=>b.offsetParent&&/背包/.test(b.textContent))")); ck("he is still its owner",A.e("()=>__g().homes.has(__me().id)")); ck("all alike after coming back",same(A,B,D)); ck("he can walk",A.walk(x,y+1)); A.e("()=>__home()"); time.sleep(.6); print(A.g.inner_text("#popup")[:260]); A.shot("A-back"); A.act(type="home",op="sow",item="caoyao")
  ck("clocks alike",len({u.e("()=>__g().time") for u in (A,B,D)})<=2); print("errors",errs)
finally:
  b.close(); p.stop(); [w.kill() for w in W]
