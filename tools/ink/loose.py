"""Buildings and trees in the free hand (寫意): owner 2026-12-24, 「同 some part 還是太生硬」. A roof is a few broad dry strokes, whose hairs leave the tiles; a house stands a
little aslant and is lost here and there in mist; nothing is ruled, mirrored or counted out."""
from ink import *
def jit(s,a): return s.r.normal(0,a)
def _sweep(s,at,wide,h,tone,light=.4,col=None):
    """Ink laid down a slope: `at(t, v)` is the point t across and v down it."""
    from scipy.interpolate import LinearNDInterpolator
    r=s.r;tt,vv=np.meshgrid(np.linspace(-.02,1.02,34),np.linspace(0,1.,14));q=np.array([at(t,min(v,1.)) for t,v in zip(tt.ravel(),vv.ravel())]);a=np.floor(q.min(0)).astype(int)-2;b=np.ceil(q.max(0)).astype(int)+2;a=np.maximum(a,0);b=np.minimum(b,[s.w,s.h])
    if (b<=a).any(): return
    X,Y=s.X[a[1]:b[1],a[0]:b[0]],s.Y[a[1]:b[1],a[0]:b[0]];m=LinearNDInterpolator(q,np.c_[tt.ravel(),vv.ravel()],fill_value=-1)(X,Y);t,v=m[...,0].astype(F),m[...,1].astype(F);inn=t>-.5
    TW=max(24,int(wide*2));TH=max(24,int(h*1.4));N=lambda cx,cy:cv2.resize(cv2.GaussianBlur(r.random((max(3,int(TH/cy)+2),max(3,int(TW/cx)+2))).astype(F),(0,0),.6),(TW,TH),interpolation=cv2.INTER_CUBIC);nz=lambda g:np.clip((g-np.percentile(g,2))/(np.percentile(g,98)-np.percentile(g,2)+1e-6),0,1)
    hair=nz(.5*nz(N(3,TH*.7))+.3*nz(N(8,TH*.5))+.2*nz(N(2,TH*.25)));low=nz(N(TW*.22,TH*.45));u=np.linspace(0,1,TW,dtype=F)[None];d=np.linspace(0,1,TH,dtype=F)[:,None]
    ribs=max(6,wide/13);ph=np.cumsum(np.maximum(.35,1+r.normal(0,.3,TW)));ph=ph/ph[-1]*ribs;rib=.5+.5*np.cos(2*np.pi*ph)[None].astype(F)
    lit=np.exp(-((u-light)/.24)**2);dry=np.clip(.16+.3*d+.34*lit*(.4+.6*d)+(low-.5)*.5,0,.95);k=.62*hair+.38*rib;g=step(dry-.16,dry+.14,k+.1);wet=np.clip(1-dry*1.15,0,1)*.55
    ink=np.maximum(g*(1-.32*lit),wet*(.55+.5*low))
    e=cv2.remap(ink.astype(F),np.clip(t*(TW-1),0,TW-1),np.clip(v*(TH-1),0,TH-1),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);cut=1-step(.9,1.,v+(s.tex(9,2)[a[1]:b[1],a[0]:b[0]]-.5)*.1)
    o=np.zeros((s.h,s.w),F);o[a[1]:b[1],a[0]:b[0]]=np.where(inn,e*cut,0)*(.9 if col else 1);s.lay(np.clip(o,0,1)*tone*(.92+.1*s.grain))
def steps(s,x,y,w,n,gap=30,grow=22,tone=.85,rail=False):
    """Stairs as one sees them in mist: each a touch longer than the last, broken, none quite level."""
    r=s.r;Y=y+gap*n*(1+.05*n)
    if rail:
        for d in (-1,1): p=[(x+d*(w+4),y-6),(x+d*(w+34),y-8),(x+d*(w+grow*n+58),Y),(x+d*(w+grow*n+8),Y)];bare(s,p,3);fill(s,p,.42 if d>0 else .16,.9,smooth=3);ln(s,[(x+d*(w+4),y-10,1),(x+d*(w+grow*n*.5+8),(y+Y)/2,.9),(x+d*(w+grow*n+10),Y,.2)],15,(.0,.8),tone,side=.3);ln(s,[(x+d*(w+36),y-10,.8),(x+d*(w+grow*n*.5+36),(y+Y)/2,.7),(x+d*(w+grow*n+60),Y,.1)],9,(.1,.9),tone*.8)
    for i in range(n):
        a,b=x-w-grow*i*(1 if rail else r.uniform(.6,1.3)),x+w+grow*i*(1 if rail else r.uniform(.6,1.3));yy=y+gap*i*(1+.05*i)+jit(s,2);f=1-.5*i/n;c=r.uniform(a+.35*(b-a),a+.65*(b-a));g=r.uniform(.0,.12)*(b-a)
        ln(s,[(a,yy+jit(s,3),.15),((a+c)/2,yy+3+jit(s,2),1),(c-g,yy+5,.3)],13,(.1,.75),tone*f,side=.3);ln(s,[(c+g*.3,yy+5,.2),((c+b)/2,yy+3+jit(s,2),.9),(b,yy+jit(s,4)-2,.1)],11,(.2,.8),tone*f*.85)
def roof(s,x,y,w,h,tone=.95,col=None,ends=True,d=1,side=True):
    """y the eave, w half the width, h the height; d the way its gable looks. Front plane, gable plane, ridge, eaves."""
    r=s.r;P=lambda u,v:(x+d*u*w,y+v*h)
    FL,FR,BR=(-1.02,-.06),(.5,.1),(1.04,-.16);L,R=(-.6,-1.0),(.36,-.96)
    def face(a,b,A,B,v):   # a..b along the ridge, A..B along the eave: the point at (t, v)
        return lambda t,v:( (a[0]+(b[0]-a[0])*t)+((A[0]+(B[0]-A[0])*t)-(a[0]+(b[0]-a[0])*t))*v**.82, (a[1]+(b[1]-a[1])*t)+((A[1]+(B[1]-A[1])*t)-(a[1]+(b[1]-a[1])*t))*(1-(1-v)**1.4)-.2*abs(2*t-1)**5*v**4 )
    fr=face(L,R,FL,FR,0);gb=face(R,(.44,-.95),FR,BR,0);O=lambda f,ts,vs:[P(*f(t,v)) for t,v in zip(ts,vs)]
    N=10;edge=lambda f:O(f,np.linspace(0,1,N),[0]*N)+O(f,[1]*N,np.linspace(0,1,N))+O(f,np.linspace(1,0,N),[1]*N)+O(f,[0]*N,np.linspace(1,0,N))
    A=blur(poly(s,edge(fr)),1.5);B=blur(poly(s,edge(gb)),1.5);U=np.clip(A+B,0,1);s.lift(np.clip(blur(U,2)*1.1,0,1))
    c=s.fbm(max(40,w*.7),4)
    if col: tint(s,U,col,.62,int(max(40,w*.6)))
    s.lay(A*tone*(.1 if col else .2)*(.3+1.3*c));s.lay(B*tone*(.4 if col else .62)*(.6+.6*c))
    # the tiles: the whole slope is one sweep of a wide flat brush; its hairs run down to the eave and leave the ribs, black by the ridge and in the shade, dry where the light falls
    _sweep(s,lambda t,v:P(*fr(t,v)),w*.78,h,tone,light=r.uniform(.3,.55),col=col);_sweep(s,lambda t,v:P(*gb(t,v)),w*.28,h,tone,light=2.,col=col)
    H=max(2.4,h*.15)
    # eaves: from the corners inward, thin where the sun is; the corners flick up
    ln(s,[(*P(-1.16,-.34),.08),(*P(-1.04,-.12),.75),(*P(-.8,.0),1),(*P(-.35,.05),.7),(*P(.02,.07),.25)],H,(.0,.55),tone);ln(s,[(*P(.62,-.12),.08),(*P(.5,.08),1),(*P(.3,.1),.9),(*P(.04,.08),.35)],H*1.05,(.0,.5),tone);ln(s,[(*P(.5,.09),.9),(*P(.8,-.04),.8),(*P(1.06,-.2),.6),(*P(1.17,-.42),.06)],H*.9,(.0,.3),tone)
    ln(s,[(*P(*gb(0,v)),p) for v,p in ((0,.8),(.5,.8),(1,.7))],H*.8,(.05,.35),tone)
    # the ridge: pressed at its ends
    ln(s,[(*P(-.72,-1.28),.12),(*P(-.61,-1.06),1.15),(*P(-.3,-.99),.7),(*P(.08,-.96),.75),(*P(.38,-1.0),1.2),(*P(.5,-1.26),.1)],H*1.35,(.0,.28),tone)
def house(s,x,y,w,h,wall,tone=.95,col=None,red=False,bays=3,tiers=1,lit=False,base=True,d=None):
    """Walls are white paper: what shows is the shadow under the eaves, a few posts, a dark door, a breath of a window. y is the ground."""
    r=s.r;d=d or (1 if x<W0/2 else -1);top=y-wall
    for t in range(tiers):
        k=1-.18*t;W=w*k;hh=h*(1-.08*t);wl=wall*(1 if t==0 else .5);yb=y if t==0 else top+hh*.16;top=yb-wl;P=lambda u,v:(x+d*u*W,top+v*wl)
        fl,fr,br=-.8,.38,.82;sk=.1*h/wl if wl else 0;f=[P(fl,-.1),P(fr,.05),P(fr,1+sk*.5),P(fl,1)];g=[P(fr,.05),P(br,-.12),P(br,1-sk*.6),P(fr,1+sk*.5)];F_,G_=poly(s,f),poly(s,g);s.lift(np.clip(blur(F_+G_,3)*1.2,0,1))
        sh=np.exp(-np.clip(s.Y-top,0,None)/(wl*.3));c=s.tex(70,4);s.lay(blur(F_,1.5)*tone*sh*.62*(.45+.9*c));s.lay(blur(G_,1.5)*tone*(.2+.5*sh)*(.45+.9*c))
        nb=max(2,bays-2)+1 if bays>3 else bays
        for i in range(nb):
            a,b=fl+(fr-fl)*(i+.2)/nb,fl+(fr-fl)*(i+.82)/nb;m=(a+b)/2;door=t==0 and i==nb//2
            if door: 
                q=[P(a,.26),P(b,.3),P(b,1.02),P(a,1.0)];fill(s,q,.0 if lit else .8*tone,.45);lit and fill(s,q,.12,.6,GAMBOGE,.9)
            else:
                z=(b-a)*W;o=r.uniform(.35,.75);lit and fill(s,[P(a,.3),P(b,.32),P(b,.7),P(a,.68)],0,0,GAMBOGE,.8)
                fill(s,[P(a,.3+jit(s,.02)),P(b,.32+jit(s,.02)),P(b,.7),P(a,.68)] if t==0 else [P(a,.34),P(b,.36),P(b,.9),P(a,.88)],tone*o*.8,.95,smooth=max(1.5,z*.05))
                if W>110:
                    for v_ in np.linspace(.12,.88,3): r.random()<.8 and ln(s,[(*P(a+(b-a)*v_+jit(s,.004),.3+.04*r.random()),1),(*P(a+(b-a)*v_+jit(s,.005),.7-.12*r.random()),.6)],max(1.4,W*.009),(.1,.7),tone*.75)
                    ln(s,[(*P(a,.5+jit(s,.02)),.9),(*P(b,.51+jit(s,.02)),.5)],max(1.2,W*.008),(.1,.7),tone*.6)
        for i in range(nb+1):
            u=fl+(fr-fl)*i/nb;ln(s,[(*P(u,.0),1),(*P(u+jit(s,.004),.5),.8),(*P(u,1.0+.02*r.random()),1.)],max(2,W*.034)*r.uniform(.85,1.1),(.02,.45),.95 if red else tone,'R' if red else 'D')
        ln(s,[(*P(br,-.1),.9),(*P(br,.55),.8),(*P(br,.92),.6)],max(2,W*.03),(.05,.5),.9 if red else tone*.85,'R' if red else 'D')
        roof(s,x,top,W,hh,tone,col,d=d);top-=hh*.9
    if base:
        P=lambda u,v:(x+d*u*w,y+v*h);ln(s,[(*P(-.98,.05),.3),(*P(-.4,.09),1),(*P(.4,.13),.9)],max(3,h*.13),(.05,.7),tone*.9,side=.3);ln(s,[(*P(.4,.13),.9),(*P(.96,-.04),.3)],max(3,h*.12),(.1,.6),tone*.85)
        ln(s,[(*P(-.8,.24),.1),(*P(-.1,.29),.8),(*P(.5,.27),.2)],max(2,h*.07),(.4,.8),tone*.6)
W0=1120
def pine(s,x,y,h,lean=0.,tone=.97):
    """A pine: a trunk that turns, boughs of uneven length, needles in wet fans that run into one another."""
    r=s.r;b=.07*r.choice([-1,1]);P=[(x+b*h*.2,y,1.12),(x+(lean*.2-b)*h,y-h*.26,1.05),(x+(lean*.55+b)*h,y-h*.55,.8),(x+(lean*.8-b*.4)*h,y-h*.8,.55),(x+lean*h,y-h*.96,.2)];ln(s,P,h*.066,(.22,.6),tone,side=-.3,water=.06);ln(s,[(a+h*.012,b_,p*.5) for a,b_,p in P[:4]],h*.045,(.5,.85),tone*.9);_roots(s,x+b*h*.2,y,h,h*.05,tone);q=path(P,14)
    for i in range(5): a=q[int(r.uniform(.05,.6)*len(q))];ln(s,[(a[0]-h*.02,a[1],.2),(a[0]+h*.008,a[1]+h*.014,1),(a[0]+h*.024,a[1]-h*.01,.1)],h*.013,.1,tone*.8)
    fs=[.36,.5,.57,.7,.78,.9,1.];pads=[];sd=r.choice([-1,1])
    for j,f in enumerate(fs):
        a=q[min(len(q)-1,int(f*(len(q)-1)))];g=sd*(-1)**j;l=h*(.5-.42*(f-.36)/.64)*r.uniform(.6,1.2);e=(a[0]+g*l,a[1]+r.uniform(-.09,.05)*h)
        if f<1: ln(s,[(a[0],a[1],1),(a[0]+g*l*.4,a[1]+r.uniform(.0,.05)*h,.75),(*e,.3)],h*.03,(.1,.45),tone)
        pads+=[(a[0]+g*l*u,a[1]+(e[1]-a[1])*u-h*.015,h*z*r.uniform(.8,1.2),r.uniform(.55,1)) for u,z in ((.5,.085),(.78,.1),(1.03,.08))] if f<1 else [(a[0],a[1],h*.1,1),(a[0]-h*.05,a[1]+h*.05,h*.08,.7)]
    for X,Y,z,t in pads:
        s.lay(wash(s,poly(s,[(X-z*1.1,Y+z*.1),(X-z*.6,Y-z*.42),(X+z*.1,Y-z*.55),(X+z*.8,Y-z*.35),(X+z*1.15,Y+z*.1)]),.34*t,z*.12,.5,.1,.8,40))
        for i in range(int(r.integers(13,19))):
            an=np.pi*(1.04+.92*r.random());o=r.normal(0,.35)*z;k=z*r.uniform(.6,1.15);ln(s,[(X+o,Y+z*.1,.9),(X+o+np.cos(an)*k*.6,Y+z*.1+np.sin(an)*k*.42,.8),(X+o+np.cos(an)*k,Y+z*.12+np.sin(an)*k*.62,.05)],max(1.6,h*.0095),(.0,.4),r.uniform(.45,1)*t*tone)
def blots(s,x,y,w,h,n,z,tone=.9,into='D',v=.35,col=None):
    """Foliage: a wet cloud first, then dabs of many sizes, thick at the heart, some flown off."""
    r=s.r;s.lay(np.exp(-(((s.X-x)/(w*.8))**2+((s.Y-y)/(h*.8))**2)**1.3)*tone*.34*step(.3,.75,s.tex(46,4)),into)
    for i in range(int(n*1.7)):
        far=r.random()<.1;X,Y=x+r.normal(0,.7 if far else .38)*w,y+r.normal(0,.7 if far else .38)*h;q=z*(r.random()**2*1.15+.36)*(.6 if far else 1);an=r.normal(.1,.8);wet=r.random()<.35
        ln(s,[(X-np.cos(an)*q*.75,Y-np.sin(an)*q*.75,.5),(X+jit(s,.1)*q,Y-q*.1,1),(X+np.cos(an)*q*.6,Y+np.sin(an)*q*.75,.65)],q*r.uniform(1.,1.6),(.0,.3),tone*r.uniform(max(.12,1-v*2),1)*(.45 if wet else 1),into,water=.35 if wet else 0)
    if col: tint(s,np.exp(-((s.X-x)/w)**2-((s.Y-y)/h)**2)*step(.08,.4,blur(s.D,3)),col,.7)
def tree(s,x,y,h,dab=130,into='D',lean=.05,tone=.9,col=None,wide=.09):
    r=s.r;b=r.choice([-1,1])*.05;T=(x+lean*h,y-h*.56);_roots(s,x-b*h*.4,y,h,h*wide*.75,.95);ln(s,[(x-b*h*.4,y,1.35),(x+(lean*.1-b)*h,y-h*.2,.95),(x+(lean*.6+b)*h,y-h*.4,.85),(*T,.2)],h*wide,(.25,.55),.97,side=.35,water=.08)
    for i in range(8):
        a=-1.57+(i-3.5)*.36+r.normal(0,.2);l=h*r.uniform(.16,.44);e=(T[0]+np.cos(a)*l*1.15,T[1]+np.sin(a)*l+h*.05);f=r.uniform(.58,1.);k=(x+(lean*f+b*np.sin(f*3))*h,y-h*.56*f-h*.02)
        ln(s,[(*k,.8),(k[0]*.55+e[0]*.45+r.normal(0,.04)*h,k[1]*.5+e[1]*.5+h*.03,.65),(*e,.08)],h*.036*r.uniform(.6,1.2),(.05,.5),.95)
        z=r.uniform(.6,1.35);blots(s,e[0],e[1],h*.17*z,h*.1*z,int(dab/8*z),h*.026,tone,into,.4)
    if col: tint(s,np.exp(-((s.X-T[0])/(h*.42))**2-((s.Y-T[1]+h*.2)/(h*.3))**2)*step(.08,.4,blur(s.D,3)),col,.7)
def _roots(s,x,y,h,w,tone=.95):
    """Where a trunk meets the ground: a few toes, and then the ground takes it."""
    r=s.r
    for g in (-1,-.4,.35,1): ln(s,[(x+g*w*.22,y-h*.07,.7),(x+g*w*.5,y-h*.02,.9),(x+g*w*r.uniform(.9,1.5),y+h*r.uniform(.0,.03),.08)],w*.5,(.05,.6),tone*r.uniform(.7,1))
    ln(s,[(x-w*2.2,y+h*.02,.05),(x-w*.3,y+h*.012,.8),(x+w*2.4,y+h*.025,.05)],w*.5,(.3,.85),tone*.6,water=.3)
def walker(s,x,y,h,hat=True,col=None,staff=False):
    """A traveller far off: a robe in two touches, wide at the hem, a sleeve, a hat."""
    r=s.r;d=r.choice([-1,1]);T=lambda u,v:(x+d*u*h,y-v*h)
    ln(s,[(*T(.0,.8),.35),(*T(-.05,.5),.8),(*T(-.13,.03),1.1)],h*.26,(.0,.5),.95,side=.25);ln(s,[(*T(.03,.79),.3),(*T(.08,.45),.7),(*T(.12,.05),.95)],h*.22,(.15,.7),.62,water=.2)
    ln(s,[(*T(.03,.7),.5),(*T(.15,.52),1),(*T(.24,.5),.3)],h*.1,(.0,.4),.95)
    for u in (-.09,.06): ln(s,[(*T(u,.04),1),(*T(u+.05,-.03),.2)],h*.055,0,.9)
    if hat: ln(s,[(*T(-.23,.79),.1),(*T(-.05,.93),.9),(*T(.04,.95),1),(*T(.25,.8),.1)],h*.15,(.0,.2),.97)
    else: ln(s,[(*T(.0,.83),.9),(*T(.02,.9),1),(*T(-.01,.96),.5)],h*.13,0,.95)
    if staff: ln(s,[(*T(.27,1.0),.9),(*T(.24,.5),.7),(*T(.27,-.02),.6)],max(2,h*.032),(.0,.4))
def flag(s,x,y,h,d=1,red=True,ch=None,font=None):
    """A banner in the wind: cloth that leaves the pole square and ends in torn hairs."""
    r=s.r;ln(s,[(x-d*h*.012,y,.8),(x,y-h*.5,1),(x+d*h*.006,y-h*1.03,.5)],max(3,h*.02),(.0,.3));k='R' if red else 'D';a=y-h*.985
    cut=step(-1.5,1.5,d*(s.X-x)+(s.tex(9,2)-.5)*4)
    for (dy,w,pts,t,dr) in ((.095,.15,((-.08,.0),(.12,-.03),(.3,.045),(.47,-.01),(.62,.05)),.97,(.02,.95)),(.17,.075,((-.08,.0),(.13,-.02),(.3,.05),(.44,.0),(.55,.07)),.8,(.15,1.0)),(.045,.05,((-.08,.0),(.12,-.035),(.31,.03),(.5,-.03),(.7,.0)),.75,(.25,1.0))):
        o=pull(s,[[x+d*u*h,a+(dy+v)*h,p] for (u,v),p in zip(pts,(1,1,.95,.8,.45))],h*w*1.15,lambda q:dr[0]+(dr[1]-dr[0])*q**1.4,t,side=.3)*cut
        if red: s.D*=1-o*.9
        s.lay(o,k)
def ledge(s,y=930,x0=120,x1=1010,tone=.95):
    """The edge of a table: one dry sweep, no legs."""
    ln(s,[(x0,y+6,.1),(x0+(x1-x0)*.25,y-3,1),(x0+(x1-x0)*.65,y+5,.9),(x1,y-8,.08)],50,(.05,.9),tone,side=.4);ln(s,[(x0+130,y+40,.1),((x0+x1)/2,y+46,.8),(x1-160,y+36,.05)],26,(.5,.95),tone*.6);s.lay(wash(s,poly(s,[(x0+80,y+10),(x1-90,y+4),(x1-220,y+120),(x0+240,y+130)]),.16,40,.8,.05))
def jar(s,x,y,w,h,tone=.97,d=1):
    """A wine jar: the dark side in one full stroke, the light side in a wet one, white paper left between."""
    p=[(x-w*.42,y-h),(x-w*.46,y-h*.88),(x-w*.96,y-h*.62),(x-w,y-h*.4),(x-w*.55,y),(x+w*.55,y),(x+w,y-h*.4),(x+w*.96,y-h*.62),(x+w*.46,y-h*.88),(x+w*.42,y-h)];q=path(p,8);bare(s,q,4);m=s.warp(blur(poly(s,q),2.5),4,50);u=d*(s.X-x)/w+(s.fbm(120,4)-.5)*.5
    s.lay(m*tone*(.1+.9*step(-.1,.75,u))*(.72+.4*s.fbm(90,5)));s.lay(m*tone*.55*step(-.55,-.95,u)*(.6+.6*s.tex(60,4)));rib=s.fbm(16,3,ax=6.,ay=.5);s.D*=1-m*.3*step(.55,.8,rib)
    ln(s,[(x+d*w*.44,y-h*.9,.4),(x+d*w*.86,y-h*.68,1),(x+d*w*.9,y-h*.38,1.1),(x+d*w*.5,y-h*.02,.7)],w*.34,(.0,.45),tone,side=-.3);ln(s,[(x-d*w*.46,y-h*.88,.4),(x-d*w*.97,y-h*.6,.9),(x-d*w*.97,y-h*.36,.7),(x-d*w*.56,y-h*.01,.3)],w*.09,(.05,.7),tone)
    ln(s,[(x-w*.56,y,.2),(x,y+h*.012,1),(x+w*.6,y-h*.004,.3)],w*.1,(.05,.5),tone)
def bowl(s,x,y,z,t=.95): q=[(x-z,y-z*.75),(x+z,y-z*.75),(x+z*.42,y),(x-z*.42,y)];bare(s,q,2);ln(s,[(x-z,y-z*.75,.3),(x-z*.8,y-z*.3,1),(x-z*.3,y,.8),(x+z*.4,y,.6)],z*.2,(.05,.5),t);ln(s,[(x+z*1.02,y-z*.78,.4),(x+z*.8,y-z*.3,1.2),(x+z*.38,y,.8)],z*.42,(.0,.5),t,water=.15);ln(s,[(x-z*1.04,y-z*.75,.3),(x,y-z*.66,.8),(x+z*1.04,y-z*.77,.5)],z*.1,(.05,.5),t)

def billow(s,x,y,z,t=.8):
    """A bank of cloud: white paper heaped up, its shoulders touched with a wet brush, its foot dissolved."""
    r=s.r;xs=np.cumsum([0]+[z*r.uniform(.5,1.25) for _ in range(6)]);xs=x+xs-xs[-1]/2;top=lambda u:y-z*1.5*np.exp(-((u-x)/(z*1.9))**2)
    P=[]
    for a,b in zip(xs,xs[1:]):
        c=(a+b)/2;R=(b-a)/2;h=R*r.uniform(1.,1.5);P.append([(c+np.cos(v)*R*1.12,(top(a)*(1+np.cos(v)*-1)/2+top(b)*(1+np.cos(v))/2)-np.sin(v)*h) for v in np.linspace(np.pi*1.02,-.02,9)])
    e=[p for q in P for p in q]+[(xs[-1]+z,y+z*.5),(xs[0]-z,y+z*.5)];m=poly(s,e);s.lift(np.clip(blur(m,z*.07)*1.4,0,1))
    s.lay(np.clip(blur(m,2)-blur(m,z*.3),0,1)*.5*t*step(.25,.75,s.fbm(110,4))*(1-step(y-z*.75,y-z*.1,s.Y)))
    for q in P:
        if r.random()<.22: continue
        k=r.random();a=r.uniform(.0,.2);v=q[int(a*8):] if k<.5 else q[:9-int(a*8)];n=len(v);ln(s,[(*p,.15+.9*np.sin(np.pi*(i+.4)/(n+.2))) for i,p in enumerate(v)],z*.16*r.uniform(.7,1.3),(.1,.9),t*r.uniform(.3,.85),side=.5,water=.5)
        if k>.45: c=q[4];ln(s,[(c[0]-z*.2,c[1]+z*.42,.1),(c[0]+z*.06,c[1]+z*.26,.9),(c[0]+z*.36,c[1]+z*.46,.1)],z*.12,(.2,.9),t*.6,water=.4)
    ln(s,[(xs[0]-z*.6,y+z*.36,.05),(x,y+z*.46,1),(xs[-1]+z*.8,y+z*.3,.05)],z*.34,(.3,.95),t*.42,water=.5)
