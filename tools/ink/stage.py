"""The place where a watched fight stands (owner 2026-12-30, with a picture of a lake at evening: far rocks that sink into mist, a moon, still water): one lake, painted at dawn, by day, at dusk and by night.
The men stand on the water's edge at the foot of the picture, so the middle is kept pale and quiet, and the moon has the gap between the two names. The sun is always behind the hills. 
Then (2026-12-31) four more grounds in the same light: a ridge with pines, a wall and its gate, a camp, a courtyard. `python3 stage.py [lake|ridge|gate|camp|yard …]` -> public/ink/stage-[<place>-]<dawn|day|dusk|night>.webp"""
import os,sys
from ink import *
W,H,HZ=1200,900,610
SKY=dict( # above, below, far hills, near hills, their edge, mist; the page is pale at dawn and by day, dark at dusk and at night, and so is its lake
 day=((214,216,212),(236,240,242),(204,202,196),(172,166,156),(128,120,110),(246,248,248)),
 dawn=((214,204,196),(222,230,246),(206,192,198),(172,150,152),(132,110,110),(242,242,250)),
 dusk=((92,66,62),(118,120,190),(112,84,100),(76,54,60),(140,108,116),(148,124,150)),
 night=((74,54,38),(112,88,76),(98,76,64),(62,44,34),(120,98,82),(138,114,102)))
def hills(I,s,pts,col,edge,fade,seed,gr=.5):
    x=np.arange(W);y=np.interp(x,*zip(*pts)).astype(F);r=np.random.default_rng(seed);n=lambda k:(lambda z:z/z.std())(cv2.GaussianBlur(r.normal(0,1,(1,W)).astype(np.float32),(0,0),k)[0]);y=(y+n(14)*7+n(3)*1.8)[None,:]
    M=step(-1.4,1.4,s.Y-y);dep=np.clip((s.Y-y)/fade,0,1);cl=s.fbm(170,6,.62);f=s.fbm(5,2);a=M*np.clip(1.1-dep+(cl-.5)*.9*dep,0,1)*(1-step(HZ-60,HZ+2,s.Y+(cl-.5)*70));a=np.clip(a*(1-gr*.42*step(.52,.72,f*.6+cl*.5)*(.4+.6*dep)),0,1);I=I*(1-a[...,None])+np.array(col,F)*a[...,None]
    e=(np.exp(-((s.Y-y-2)/2.)**2)*step(.35,.7,s.fbm(140,3))*.6)[...,None];return I*(1-e)+np.array(edge,F)*e
def lay(I,g,col,much=.9,red=None):
    """Ink brushed on a sheet of its own, laid on the picture in the colour of that hour: nothing here is as black as the men."""
    D,R=np.clip(g.D,0,1)*much,np.clip(g.R,0,1)*much;I=I*(1-D[...,None])+np.array(col,F)*D[...,None];return I if red is None else I*(1-R[...,None])+np.array(red,F)*R[...,None]
def fog(I,s,mist,y,h,much=1.2,cell=280): f=s.fbm(cell,6,.6)*np.exp(-((s.Y-y)/h)**2);return I+(np.array(mist,F)-I)*np.clip(f*much,0,.94)[...,None]
def floor(I,s,mist,near,y=HZ,deep=.3):
    """Bare ground: the mist lies where it begins, a few dry strokes and grit nearer by."""
    y=y+(s.fbm(420,4)-.5)*36;t=np.clip((s.Y-y)/(H-y),0,1);c=s.fbm(240,5);b=np.array(mist,F)*(1-(t*deep+.12*(c-.5)*t)[...,None])+np.array(near,F)*(t*deep+.12*(c-.5)*t)[...,None];m=step(0,46,s.Y-y)[...,None];I=I*(1-m)+b*m;g=Sheet(W,H,31);r=g.r
    for _ in range(11): Y=HZ+40+(H-HZ-60)*r.random();x=r.uniform(-60,W);l=r.uniform(120,360);ln(g,[(x,Y,.1),(x+l*.4,Y+r.normal(0,5),1),(x+l,Y+r.normal(0,6),.05)],8+(Y-HZ)*.06,(.35,.95),r.uniform(.2,.5))
    return lay(I,g,near,.42)
def mix(a,b,t): return tuple(x*(1-t)+y*t for x,y in zip(a,b))
def water(I,s,k,mist):
    r=s.r;n=H-HZ;ref=I[np.maximum(2*HZ-np.arange(HZ,H),0)];yy,xx=np.mgrid[0:n,0:W].astype(np.float32);ref=cv2.remap(ref.astype(np.float32),xx+np.sin(yy/4.+np.sin(xx/90)*2)*(1+yy/26),yy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT);ref=cv2.GaussianBlur(ref,(0,0),3.4);u=np.clip(yy/n,0,1)[...,None];I[HZ:]=ref*(.74-.3*u)+np.array(mist,F)*(.26+.3*u)
    for _ in range(38): y=int(HZ+10+n*r.random()**1.3*.9);x=r.uniform(0,W);l=r.uniform(40,220);z=blur(ribbon(s,[(x-l,y,.1),(x,y,1),(x+l,y+r.normal(0,2),.1)],1.2+(y-HZ)/90),.6);I=I+(250-I)*(z*r.uniform(.1,.34)*(.45 if k in('dusk','night') else 1))[...,None]
    return I
def lake(I,s,k,c_):
    up,lo,far,nr,edge,mist=c_;I=hills(I,s,[(0,170),(70,150),(130,230),(190,214),(270,360),(350,400),(450,520),(620,590),(1200,720)],nr,edge,330,2);I=hills(I,s,[(0,760),(780,610),(900,480),(980,430),(1040,462),(1110,330),(1160,290),(1200,310)],nr,edge,320,3)
    return water(fog(I,s,mist,HZ-50,84),s,k,mist)
def ridge_(I,s,k,c_): # 山岡: the crest of a hill, the valley full of mist behind it, old pines from both sides
    up,lo,far,nr,edge,mist=c_;I=hills(I,s,[(0,300),(110,250),(210,330),(330,420),(520,560),(1200,700)],mix(far,nr,.5),edge,300,2);I=hills(I,s,[(0,720),(700,600),(850,440),(960,360),(1060,280),(1130,330),(1200,300)],mix(far,nr,.5),edge,300,3);I=fog(I,s,mist,HZ-70,100,1.35);I=floor(I,s,mist,nr,HZ+10,.5)
    g=Sheet(W,H,9);pine(g,70,690,430,.25);pine(g,1150,700,520,-.2);pine(g,985,640,190,.1,.6);boulder(g,1010,700,120,84,.8);boulder(g,215,690,84,50,.7);[reeds(g,x,y,z,16,.8,.7) for x,y,z in ((330,690,44),(890,700,50),(1100,740,60))];return fog(lay(I,g,mix(nr,(30,28,26),.45),.82),s,mist,HZ+70,36,.7)
def gate(I,s,k,c_): # 關前: a wall across the pass and the tower over its gate, half in the mist
    up,lo,far,nr,edge,mist=c_;I=hills(I,s,[(0,200),(90,160),(190,280),(330,400),(500,540),(1200,700)],mix(far,nr,.4),edge,300,2);I=hills(I,s,[(0,720),(720,560),(860,420),(980,300),(1090,220),(1200,170)],mix(far,nr,.4),edge,300,3);dk=mix(nr,(30,28,26),.3)
    g=Sheet(W,H,14);top=lambda x:470+10*np.sin(x/170)+abs(x-600)*.03;xs=np.linspace(-20,1220,40);p=[(x,top(x)) for x in xs]+[(1220,700),(-20,700)];fill(g,p,.62,.6,smooth=2.5);[ln(g,[(x,top(x)-3,.9),(x+18,top(x)-3,1)],19,(.0,.35),g.r.uniform(.45,.8)) for x in np.arange(-10,1210,40)]
    for _ in range(46): x=g.r.uniform(0,W);y=g.r.uniform(500,600);ln(g,[(x,y),(x+g.r.uniform(14,34),y+g.r.normal(0,1.5))],4,(.1,.8),g.r.uniform(.2,.5))
    q=[(455,455),(745,455),(768,690),(432,690)];bare(g,q,3);fill(g,q,.8,.5);[ln(g,[(x,452,.9),(x+18,452,1)],17,(.0,.3),.85) for x in range(452,745,37)];house(g,600,446,146,46,38,.95,bays=5,tiers=2,base=False);a=[(556,690),(556,600)]+[(600+np.cos(t)*44,600-np.sin(t)*46) for t in np.linspace(np.pi,0,14)]+[(644,600),(644,690)];g.lift(blur(poly(g,a),2));b=np.zeros((H,W),F)
    for z in (p,q,[(484,446),(716,446),(716,400),(690,360),(670,322),(530,322),(510,360),(484,400)]): b=np.maximum(b,blur(poly(s,z),2.5))
    b=b[...,None];I=I*(1-b)+np.array(mix(nr,mist,.5),F)*b;I=lay(I,g,dk,.72);m=blur(poly(s,a),2)[...,None]*.5;I=I*(1-m)+np.array(mist,F)*m
    I=floor(I,s,mist,nr,HZ+34,.42);return fog(I,s,mist,HZ+18,62,1.3)
def camp(I,s,k,c_): # 校場, 轅門: tents, a palisade, a banner at each side
    up,lo,far,nr,edge,mist=c_;dk=mix(nr,(30,28,26),.35);I=fog(I,s,mist,HZ-90,90,1.1);g=Sheet(W,H,21)
    def tent(x,y,w,t):
        h=w*1.02;q=[(x-w,y),(x-w*.78,y-h*.36),(x-w*.28,y-h*.74),(x,y-h),(x+w*.28,y-h*.74),(x+w*.78,y-h*.36),(x+w,y)];m=g.warp(poly(g,q),w*.03,60);g.lift(blur(m,1));u=(g.X-x)/w;g.lay(m*t*np.clip(.42+.6*u+.4*g.fbm(80,4),.12,1));[ln(g,[(x,y-h*.97,.5),(x+v*w*.5,y-h*.56,.9),(x+v*w,y-3,.4)],w*.05,(.15,.95),t*.9,side=.3) for v in (-.9,-.45,.1,.5,.95)];fill(g,[(x-w*.17,y),(x-w*.02,y-h*.52),(x+w*.03,y-h*.52),(x+w*.17,y)],t,.3,smooth=3)
    for x,y,w,t in ((420,575,54,.4),(560,566,42,.32),(700,570,46,.34),(822,580,60,.42),(300,600,96,.62),(960,606,112,.66),(120,630,150,.85),(1130,640,160,.9)): tent(x,y,w,t)
    def banner(x,y,h,d,l,w): # a pennon in the wind: broad at the pole, two tails
        ln(g,[(x,y),(x,y-h)],8,.05);t=np.linspace(0,1,14);f=lambda v:np.sin(v*6.2-.6)*l*.055*(.3+v);u=[(x+d*l*v,y-h+14+f(v)+w*.10*v) for v in t];b=[(x+d*l*v,y-h+14+w*(1-.42*v)+f(v-.05)+w*.12*v) for v in t];m=g.warp(poly(g,u+[(x+d*l*.80,(u[-1][1]+b[-1][1])/2+3)]+b[::-1]),7,60);c=np.sin(np.clip((g.X-x)*d/l,0,1)*6.2+.9)*.5+.5;g.lay(blur(m,1.2)*(.5+.32*c)*(.75+.5*g.fbm(60,4)),'R');[ln(g,[(x+d*l*v,y-h+20+f(v)+w*q,.2),(x+d*l*(v+.2),y-h+20+f(v+.2)+w*q,1),(x+d*l*(v+.42),y-h+20+f(v+.42)+w*q,.05)],5,(.1,.8),.5,'R') for v,q in ((.05,.3),(.3,.5),(.5,.25))]
    banner(214,690,430,1,190,78);banner(1010,690,390,-1,170,70)
    for a,b in ((-10,330),(880,1210)):
        for x in np.arange(a,b,30): X=x+g.r.normal(0,5);ln(g,[(X,712,1),(X+g.r.normal(6,6),618+g.r.normal(0,10),.25)],13,(.0,.6),g.r.uniform(.6,.95))
        ln(g,[(a,672,.8),((a+b)/2,664,1),(b,672,.6)],8,(.1,.7),.8)
    I=floor(I,s,mist,nr,HZ+10,.46);I=lay(I,g,dk,.78,mix((52,58,168),nr,.3 if k in('dawn','day') else .5));return fog(I,s,mist,HZ+92,34,.8)
def yard(I,s,k,c_): # 院子: a white wall and its roofed gate standing open, bamboo, a willow
    up,lo,far,nr,edge,mist=c_;dk=mix(nr,(30,28,26),.4);pale=mix(mist,(250,250,250) if k in('dawn','day') else mist,.4);g=Sheet(W,H,33);top=lambda x:392+7*np.sin(x/210);xs=np.linspace(-20,1220,40);m=blur(poly(s,[(x,top(x)) for x in xs]+[(1220,720),(-20,720)]),2)*(.86+.12*s.fbm(200,4));behind_=I.copy();I=I*(1-m[...,None])+np.array(mix(pale,nr,.2),F)*m[...,None]
    st_=s.fbm(130,5)*step(.45,.7,s.fbm(210,4))*m*.3*step(520,660,s.Y);I=I*(1-st_[...,None])+np.array(nr,F)*st_[...,None];x,y=600,688;D_=[(x-66,y+20),(x-66,472),(x+66,472),(x+66,y+20)];d=blur(poly(s,D_),1.5)[...,None]
    gd=fog(hills(behind_,s,[(0,600),(520,590),(580,540),(640,566),(700,600),(1200,600)],mix(far,nr,.6),edge,120,8),s,mist,HZ+20,60,1.1);I=I*(1-d)+gd*d;b=blur(poly(s,[(x-104,y+20),(x-104,430),(x+104,430),(x+104,y+20)]),2)[...,None]*(1-d);I=I*(1-b)+np.array(mix(pale,nr,.42),F)*b
    ln(g,[(-20,top(0)-4,.9),(300,top(300)-6,1),(760,top(760)-4,.9),(1220,top(1200)-6,.8)],26,(.0,.55),.92,side=.35);X=-10
    while X<1210: ln(g,[(X,top(X)+4,.9),(X+g.r.normal(0,3),top(X)+20+g.r.normal(0,4),.4)],g.r.uniform(9,15),(.0,.6),g.r.uniform(.3,.75),water=.2);X+=g.r.uniform(18,38)
    b=blur(poly(g,[(x-104,440),(x+104,440),(x+104,340),(x-104,340)]),3);g.lift(b);[fill(g,[(x+q*66,y+6),(x+q*66,474),(x+q*30,492),(x+q*30,y+20)],.62,.4) for q in (-1,1)]
    [ln(g,[(x+q*82,y+8,1),(x+q*82,440,1)],19,(.0,.3),.92) for q in (-1,1)];ln(g,[(x-92,466,1),(x+92,466,1)],15,(.0,.3),.92);fill(g,[(x-40,428),(x+40,428),(x+40,454),(x-40,454)],.75,.3);roof(g,x,424,146,62,.95);[ln(g,[(x-90-q*14,y+2+q*11,.6),(x,y+4+q*11,1),(x+90+q*14,y+2+q*11,.5)],10,(.1,.6),.6) for q in (0,1)]
    r_=blur(poly(s,[(x-140,424),(x-82,362),(x+82,362),(x+140,424)]),2)[...,None];I=I*(1-r_)+np.array(mix(nr,mist,.35),F)*r_
    I=lay(I,g,dk,.8);g=Sheet(W,H,34);bamboo(g,1010,690,430,-.05,.9,15,20,None);bamboo(g,1090,700,520,-.1,.95,17,22,None);bamboo(g,1160,700,400,.02,.8,14,16,None);willow(g,60,700,600,90,.9,1,None);boulder(g,960,694,84,70,.8);boulder(g,200,700,60,44,.7);I=floor(I,s,mist,nr,HZ+66,.42);return fog(lay(I,g,dk,.84),s,mist,HZ+100,30,.8)
def snow(I,s,k,c_): # 雪地: white hills, bare trees, a frozen river nobody can see, and the snow still coming down
    up,lo,far,nr,edge,mist=c_;wh=dict(dawn=(250,248,252),day=(252,251,249),dusk=(196,172,190),night=(172,148,132))[k];I=I+(np.array(mix(up,nr,.25),F)-I)*(.55*step(HZ,0,s.Y))[...,None]
    for pts,c,sd in (([(0,300),(150,250),(300,340),(470,460),(640,560),(1200,640)],.30,2),([(0,640),(620,580),(800,450),(930,360),(1060,300),(1200,340)],.22,3)): I=hills(I,s,pts,mix(wh,nr,c),mix(nr,wh,.35),260,sd,1.1)
    g=Sheet(W,H,41);r=g.r
    def bare_tree(x,y,h,d):
        P=[(x,y,1.3),(x+d*h*.05,y-h*.3,1),(x-d*h*.02,y-h*.6,.7),(x+d*h*.1,y-h*.95,.1)];ln(g,P,h*.075,(.1,.5),.95,side=.3)
        for f,q in ((.32,1),(.42,-1),(.52,1),(.62,-1),(.72,1),(.82,-1)):
            a=(x+d*h*(.05-abs(f-.35)*.12),y-h*f);l=h*(1.05-f)*.62;e=(a[0]+q*l*.8,a[1]-l*.55);b=((a[0]+e[0])/2,(a[1]+e[1])/2+l*.06);ln(g,[(*a,1),(*b,.7),(*e,.08)],h*.03,(.05,.4),.9);[ln(g,[(a[0]+(e[0]-a[0])*v,a[1]+(e[1]-a[1])*v+l*.03,.9),(a[0]+(e[0]-a[0])*v+q*l*w*.5,a[1]+(e[1]-a[1])*v-l*.36,.05)],h*.014,.1,.85) for v,w in ((.35,-.2),(.55,.4),(.75,.1))]
    bare_tree(110,700,470,1);bare_tree(1105,706,430,-1);bare_tree(985,650,190,1);[reeds(g,x,y,z,18,1.1,.8) for x,y,z in ((300,668,54),(880,676,60),(760,650,34),(430,652,36))];I=floor(I,s,wh,nr,HZ+6,.16);I=lay(I,g,mix(nr,(30,28,26),.5),.85);b=(np.exp(-((s.Y-712-(s.fbm(160,4)-.5)*22)/15)**2)*.96)[...,None];I=I*(1-b)+np.array(wh,F)*b;z=Sheet(W,H,42);r=z.r
    for _ in range(9): x=r.uniform(0,W);y=HZ+r.uniform(60,250);l=r.uniform(90,240);ln(z,[(x-l,y,.05),(x,y-r.uniform(4,12),1),(x+l,y+3,.05)],9,(.1,.8),.6)
    I=lay(I,z,mix(wh,nr,.35),.5);f=np.zeros((H,W),F)
    for _ in range(230): x,y,q=r.uniform(0,W),r.uniform(0,H),r.choice((2.,3.,4.5),p=(.5,.35,.15));f=np.maximum(f,0);yy,xx=slice(max(0,int(y-9)),int(y+9)),slice(max(0,int(x-9)),int(x+9));f[yy,xx]=np.maximum(f[yy,xx],np.exp(-(np.hypot(s.X[yy,xx]-x,s.Y[yy,xx]-y)/q)**3)*r.uniform(.5,.95))
    return I+(np.array(mix(wh,(255,255,255),.6),F)-I)*f[...,None]
PLACES={'':lake,'ridge':ridge_,'gate':gate,'camp':camp,'yard':yard,'snow':snow}
def stage(p,k):
    up,lo,far,nr,edge,mist=SKY[k];s=Sheet(W,H,77);r=s.r;c=s.fbm(600,5);t=np.clip(s.Y/HZ+(c-.5)*.4,0,1)[...,None];I=np.array(up,F)*(1-t)+np.array(lo,F)*t
    if k=='night': x,y=600,215;d=np.hypot(s.X-x,s.Y-y);I=I+(np.array((214,214,210),F)-I)*(np.exp(-(d/120)**1.2)*.42)[...,None];m=blur(disc(s,x,y,44),1.2)[...,None];I=I*(1-m)+np.array((232,238,240),F)*m
    else: x,y=(640,392) if k=='day' else (600,440);x+=190*(p in('gate','yard'));col=dict(day=(150,196,238),dawn=(136,160,244),dusk=(96,122,238))[k];d=np.hypot(s.X-x,s.Y-y);I=I+(np.array((140,160,232) if k=='dusk' else (226,236,250),F)-I)*(np.exp(-(d/170)**1.3)*.6)[...,None];m=(blur(disc(s,x,y,52),1.4)*(.55 if k=='day' else .85)*(1-step(y-8,y+22,s.Y)))[...,None];I=I*(1-m)+np.array(col,F)*m
    I=hills(I,s,[(0,400),(240,440),(420,372),(560,430),(660,396),(780,452),(980,360),(1200,430)],far,far,250,1,.3)
    g=Sheet(W,H,5);birds(g,820,250,5,9);I=PLACES[p](lay(I,g,(26,25,24),.7),s,k,SKY[k]);cv2.imwrite(os.path.join(os.path.dirname(os.path.abspath(__file__)),f'../../public/ink/stage-{p and p+"-"}{k}.webp'),cv2.resize(np.clip(I,0,255).astype(np.uint8),(900,675),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,70])
if __name__=='__main__': [stage(p,k) for p in PLACES if not sys.argv[1:] or (p or 'lake') in sys.argv[1:] for k in SKY]
