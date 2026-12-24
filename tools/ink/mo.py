"""The manner of the places (owner 2026-12-24: 「直線太搶」, 「像小朋友作畫」): true perspective underneath, ink on top. What is seen first is the mass of ink; a line is pale, a little bowed,
broken, and only where nothing else would tell the shape. Buildings stand in a small world of their own (`Cam`), so that they are in proportion."""
from ink import *
from loose import *
from loose import _sweep,_roots
FONT='/home/claude/google/fonts/ofl/yujiboku/YujiBoku-Regular.ttf'
def cloud(s,x0,x1,y,h,a=.9):
    m=np.exp(-((s.Y-y-(s.fbm(260,4)-.5)*h*1.6)/h)**2)*step(x0,x0+160,s.X)*(1-step(x1-160,x1,s.X));s.D*=1-np.clip(m*a*(.55+.8*s.fbm(130,4)),0,1)
def mist(s,y,h,a=.95,x0=-200,x1=1320): cloud(s,x0,x1,y,h,a)
class Cam:
    def __init__(c,cx,cy,k,az=-.52,el=.0,dist=9.,eye=1.2): c.cx,c.cy,c.k,c.az,c.d,c.eye=cx,cy,k,az,dist,eye
    def __call__(c,X,Y,Z):
        a,b=np.cos(c.az),np.sin(c.az);x=X*a-Y*b;y=X*b+Y*a;f=c.d/(c.d+y);return (c.cx+x*c.k*f,c.cy-((Z-c.eye)*f+c.eye)*c.k)
class Rule:
    """Fine lines drawn along a ruler: straight, but the ink breathes."""
    def __init__(q,s): q.s=s;q.L=[np.zeros((s.h,s.w),np.uint8) for _ in range(5)];q.V=(.98,.8,.6,.42,.26)
    def line(q,a,b,w=2.,t=.9,w2=None):
        a,b=np.array(a,float),np.array(b,float);d=b-a;n=np.hypot(*d)
        if n<.5: return
        nx=np.array([-d[1],d[0]])/n;w2=w if w2 is None else w2;p=np.array([a+nx*w/2,b+nx*w2/2,b-nx*w2/2,a-nx*w/2]);cv2.fillPoly(q.L[int(np.argmin([abs(v-t) for v in q.V]))],[np.round(p*16).astype(np.int32)],255,cv2.LINE_AA,4)
    def poly(q,P,w=2.,t=.9): [q.line(a,b,w,t) for a,b in zip(P,P[1:])]
    def dot(q,p,r,t=.9): cv2.circle(q.L[int(np.argmin([abs(v-t) for v in q.V]))],tuple(int(round(v*16)) for v in p),int(max(.6,r)*16),255,-1,cv2.LINE_AA,4)
    def quad(q,P,t=.9): cv2.fillPoly(q.L[int(np.argmin([abs(v-t) for v in q.V]))],[np.round(np.array(P)*16).astype(np.int32)],255,cv2.LINE_AA,4)
    def lay(q,mask=None,into='D',a=1.):
        s=q.s;o=np.zeros((s.h,s.w),F)
        for l,v in zip(q.L,q.V): o=np.maximum(o,l.astype(F)/255*v)
        o*=np.clip(.62+.55*s.fbm(90,4),0,1)*(.9+.14*s.grain)*a
        if mask is not None: o*=mask
        s.lay(o,into);q.L=[np.zeros((s.h,s.w),np.uint8) for _ in range(5)]
def dabs(s,P,z,into='D',tone=.9,spread=.5,an0=.3):
    """Leaves, each one small touch, many hundreds of them, in four strengths of ink."""
    r=s.r;L=[np.zeros((s.h,s.w),np.uint8) for _ in range(5)]
    for x,y in P:
        a=an0+r.normal(0,spread);l=z*r.uniform(.6,1.4);w=l*r.uniform(.3,.5);c,n=np.cos(a),np.sin(a);q=[(-l,0),(-l*.3,-w),(l*.5,-w*.7),(l,0),(l*.3,w),(-l*.5,w*.8)];cv2.fillPoly(L[r.integers(5)],[np.round(np.array([(x+c*u-n*v,y+n*u+c*v) for u,v in q])*16).astype(np.int32)],255,cv2.LINE_AA,4)
    for l,t in zip(L,(1,.84,.64,.44,.27)): m=l.astype(F)/255*t*tone; s.D*=(1-m*.7) if into=='R' else 1; s.lay(m,into)
def arbor(s,x,y,h,lean=.1,leaf=0,into='R',tone=.95,z=6,w=None,depth=6,droop=0.,cloudy=.25,seed_b=2.3,seed=None,dry=False):
    """A tree that forks as trees do: every limb thinner and a little more crooked than the one it leaves."""
    r=s.r if seed is None else np.random.default_rng(seed);tips=[]
    def limb(px,py,a,l,wd,k):
        n=6;X,Y,an=px,py,a;pts=[(X,Y,1)];bend=r.normal(0,.05);e=.62
        for i in range(n): an+=bend+r.normal(0,.045)+.03*np.sin(an+np.pi/2)*-1+droop*.03*np.sign(np.cos(an));X+=np.cos(an)*l/n;Y+=np.sin(an)*l/n;pts.append((X,Y,1-(1-e)*(i+1)/n))
        if dry: pass
        elif wd>6: ln(s,pts,wd,(.1,.5),tone,side=-.3)
        else: [R.line(p[:2],q[:2],max(.8,wd*p[2]),(.98 if wd>2.2 else .8 if wd>1.2 else .6)*tone,max(.7,wd*q[2])) for p,q in zip(pts,pts[1:])]
        if k<=1: tips.extend([(X,Y),((px+X)/2,(py+Y)/2)])
        elif k==2: tips.append((X,Y))
        if k==0: return
        g=r.uniform(.3,.62);f=r.uniform(.35,.65)
        limb(X,Y,an-g*f*1.6,l*r.uniform(.72,.9),wd*e*r.uniform(.8,.98),k-1);limb(X,Y,an+g*(1-f)*1.9,l*r.uniform(.6,.86),wd*e*r.uniform(.6,.9),k-1)
        if y-Y>h*.3 and r.random()<.75: q=pts[r.integers(2,5)];limb(q[0],q[1],an+r.choice([-1,1])*r.uniform(.5,.95),l*r.uniform(.5,.75),wd*.42,max(0,k-2))
    w=w or h*.055
    if dry: limb(x,y,-np.pi/2+lean,h*.27,w,depth);return tips
    R=Rule(s);limb(x,y,-np.pi/2+lean,h*.27,w,depth);R.lay()
    for g in (-1,-.3,.6,1.2): ln(s,[(x+g*w*.2,y-h*.03,.8),(x+g*w*.7,y+h*.004,.8),(x+g*w*1.7,y+h*r.uniform(.008,.02),.05)],w*.5,(.05,.6),tone)
    if leaf:
        T=np.array(tips);W_=r.random(len(T))**3;W_/=W_.sum();P=[(T[i]+r.normal(0,h*.021,2)) for i in r.choice(len(T),leaf,p=W_)]
        if cloudy: d=np.zeros((s.h,s.w),F);[cv2.circle(d,(int(a),int(b)),int(h*.03),1.,-1) for a,b in tips if 0<a<s.w and 0<b<s.h];s.lay(np.clip(blur(d,h*.012),0,1)*cloudy*step(.35,.75,s.fbm(70,4)),into)
        dabs(s,P,z,into,tone,.9)
    return tips
def grow(ok,*a,**k):
    """The first tree that grows where the picture wants it."""
    best=None
    for sd in range(400):
        T=np.array(arbor(None,*a,seed=sd,dry=True,**k));v=ok(T)
        if best is None or v<best[0]: best=(v,sd)
    return best[1]
def soak(s,amt=.8,cell=260,seed=None,k=9,where=None):
    """The sheet was damp: in places ink creeps out along the fibres, loses its edge and dries with a rim; elsewhere it stays as the brush left it."""
    w=step(.42,.72,s.fbm(cell,4))*amt if where is None else np.clip(where,0,1)*amt
    f=s.fbm(46,4,.5);g=s.fbm(80,4)
    for n in ('D','R','Q'):
        X=getattr(s,n);b=blur(X,k);b=cv2.remap(b,(s.X+(f-.5)*30+(g-.5)*46).astype(F),(s.Y+(g-.5)*46).astype(F),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);e=step(.08,.34,b);rim=e*(1-step(.34,.5,b));o=np.clip(b*(.72+.5*f)*e+rim*.1,0,1)
        if n=='Q': s.K=np.where((X>o)[...,None],s.K,cv2.GaussianBlur(s.K,(0,0),k)/(np.maximum(cv2.GaussianBlur((s.Q>.02).astype(F),(0,0),k),.05))[...,None])
        setattr(s,n,(X*(1-w)+o*w).astype(F))
def fibres(s):
    n=s.fbm(3,3,ax=3,ay=1.4);s.D*=.95+.1*n
def sign3(s,x,y,w,h,ch,red=False,pole=None):
    """A shop's sign or a banner hung straight."""
    q=[(x-w/2,y),(x+w/2,y),(x+w/2,y+h),(x-w/2,y+h)];m=poly(s,q);s.lift(m);s.lay(m*(.92 if red else .9)*(.85+.2*s.tex(50,3)),'R' if red else 'D');n=len(ch);[s.lift(glyph(s,FONT,g,int(min(w*.8,h/n*.86)),x,y+h*(i+.5)/n)*.95) for i,g in enumerate(ch)];R=Rule(s);R.line((x-w*.6,y),(x+w*.6,y),2.4,.98);pole and R.line(pole,(x,y),1.4,.8);R.lay()
def st(s,a,b,w,dry=(.05,.55),t=.95,into='D',p=(1,.75,.9)):
    """Hardly a line: bowed a little, paler than the ink about it, broken where the eye can finish it."""
    r=s.r;a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.hypot(*d);n=np.array([-d[1],d[0]])/(L+1e-6);bow=r.normal(0,.007)*L;P=lambda u:a+d*u+n*bow*4*u*(1-u);t=t*r.uniform(.5,.86) if into=='D' else t*r.uniform(.6,.95)
    parts=[(0,1)] if L<46 or r.random()<.35 else [(0,r.uniform(.35,.7))]+([(r.uniform(.74,.84),1)] if r.random()<.65 else [])
    for u,v in parts: ln(s,[(*P(u),p[0]*r.uniform(.5,1)),(*P((u+v)/2),p[1]),(*P(v),p[2]*r.uniform(.05,.6))],max(1.8,w*1.12),(dry[0]+.12,min(.98,dry[1]+.3)),t,into,water=.12)
def roof3(s,c,x,y,z,ow,od,rw,rh,lift=.16,tone=1.,col=None,sx=None,u=None):
    """A hipped roof, its eaves at height z: a wet mass, hairs of a dry brush in it here and there, the ridge and the eaves in one stroke each."""
    r=s.r;P=lambda X,Y,Z:c(x+X,y+Y,z+Z);ze=0.;zr=rh;sx=sx or (1 if c.az<0 else -1);u=u or c.k;pf=lambda v:zr-(zr-ze)*(1-(1-v)**1.55);up=lambda t:lift*np.abs(t)**5
    fr=lambda t,v:P(t*(rw+(ow-rw)*v),-od*v,pf(v)+up(t)*v**3);sd=lambda t,v:P(sx*(rw+(ow-rw)*v),t*od*v,pf(v)+up(t)*v**3);V=np.linspace(0,1,9);E=[fr(t,1) for t in np.linspace(-1,1,21)];S_=[sd(t,1) for t in np.linspace(-1,1,13)]
    A=[fr(-1,v) for v in V[::-1]]+[fr(1,v) for v in V]+E[::-1];B=[P(sx*rw,0,zr)]+[sd(-1,v) for v in V]+S_+[sd(1,v) for v in V[::-1]];MA,MB=blur(poly(s,A),1),blur(poly(s,B),1);s.lift(np.clip(MA+MB,0,1))
    y0,y1=min(p[1] for p in A),max(p[1] for p in E);gg=np.clip((s.Y-y0)/(y1-y0+1),0,1);c1=s.fbm(max(50,u*.9),5);WU=np.clip(MA+MB,0,1)
    if col: tint(s,WU,col,.6)
    s.lay(MA*tone*np.clip(1.0-.62*gg+.95*(c1-.5),.05,.98)*(.4 if col else 1));s.lay(MB*tone*np.clip(.9-.3*gg+.6*(c1-.5),.2,1)*(.6 if col else 1))
    L=r.uniform(.3,.6) if sx>0 else r.uniform(.4,.7);_sweep(s,lambda t,v:fr(2*t-1,v),abs(E[-1][0]-E[0][0]),y1-y0,tone*.42,light=L,col=col);_sweep(s,lambda t,v:sd(2*t-1,max(v,.02)),max(14,abs(S_[-1][0]-S_[0][0])),y1-y0,tone*.5,light=2.,col=col)
    H=max(2.2,u*.05)
    def edge(Q,w0): n=len(Q);ln(s,[(*p,.35+.75*np.abs(2*i/(n-1)-1)**1.5 if 0<i<n-1 else .1) for i,p in enumerate(Q)],w0,(.05,.8),tone*.88,water=.1)
    a,b=E[0],E[1];E2=[(a[0]+(a[0]-b[0])*.5,a[1]-u*.07)]+E[::2]+[(E[-1][0]+(E[-1][0]-E[-2][0])*.5,E[-1][1]-u*.07)];edge(E2,H*1.25);edge(S_[::2],H)
    for f in ((lambda v:fr(sx,v)),(lambda v:fr(-sx,v))): ln(s,[(*f(v),p) for v,p in ((0,.8),(.35,.9),(.7,.9),(1,.6))],H*.95,(.1,.85),tone*.8)
    a,b=np.array(P(-rw*1.03,0,zr)),np.array(P(rw*1.03,0,zr));e=(b-a)/np.hypot(*(b-a));ln(s,[(*(a-e*H*.6-[0,H*2.2]),.1),(*a,1.15),(*(a+(b-a)*.35),.75),(*(a+(b-a)*.7),.8),(*b,1.15),(*(b+e*H*.6-[0,H*2.2]),.1)],H*1.6,(.0,.7),tone*.95)
    return WU
def bh(s,c,x,y,z,w,d,h,rh,over=.34,bays=5,tone=1.,tiers=1,red=True,sx=None,lift=.16,col=None,kw=.76):
    sx=sx or (1 if c.az<0 else -1);P=lambda X,Y,Z:c(x+X,y+Y,z+Z);u=abs(P(w,0,0)[0]-P(-w,0,0)[0])/(2*w)/max(.3,np.cos(c.az));r=s.r;ow,od=w+over,d+over
    Fr=[P(-w,-d,0),P(w,-d,0),P(w,-d,h),P(-w,-d,h)];Sd=[P(sx*w,-d,0),P(sx*w,d,0),P(sx*w,d,h),P(sx*w,-d,h)];mf,ms=blur(poly(s,Fr),1.2),blur(poly(s,Sd),1.2);s.lift(np.clip(mf+ms,0,1))
    top=min(p[1] for p in Fr[2:]);bot=max(p[1] for p in Fr[:2]);g=np.clip((s.Y-top)/(bot-top+1),0,1);n1=s.fbm(max(40,u*.8),4)
    s.lay(mf*tone*(np.exp(-g/.3)*.8+.05)*(.5+.8*n1));s.lay(ms*tone*(np.exp(-g/.35)*.6+.34)*(.45+.95*n1))
    for i in range(bays):   # doors and windows are breaths of ink, no two alike
        a,b=-1+2*(i+.16)/bays,-1+2*(i+.84)/bays;dr=i==bays//2;z1=h*.8;z0=.02*h if dr else h*r.uniform(.24,.34);q=[P(a*w,-d,z0),P(b*w,-d,z0),P(b*w,-d,z1),P(a*w,-d,z1)];fill(s,q,tone*(.8 if dr else r.uniform(.22,.55)),.95,smooth=max(1.2,u*.02))
        if u>70 and not dr:
            for v in (.34,.68): r.random()<.7 and st(s,P((a+(b-a)*v)*w,-d,z0),P((a+(b-a)*v)*w,-d,z1*r.uniform(.86,1)),u*.012,(.2,.8),tone*.6)
    k='R' if red else 'D'
    for i in range(bays+1): X=(-1+2*i/bays)*w;(r.random()<.72 or i in (0,bays)) and st(s,P(X,-d,.02*h),P(X,-d,h*.98),u*.034,(.05,.5),(.9 if red else .95)*min(1,tone*1.1),k)
    for v in ((-.33,.33) if d>.4 else ()): st(s,P(sx*w,v*d,0),P(sx*w,v*d,h*.96),u*.026,(.1,.6),.8*tone,k)
    st(s,P(sx*w,d,h*.1),P(sx*w,d,h*.96),u*.03,(.1,.6),.85*tone,k);st(s,P(-w,-d,h*.9),P(w,-d,h*.9),u*.04,(.05,.6),.85*tone)
    m=[P(-sx*ow,-od,h*1.1),P(sx*ow,-od,h*1.1),P(sx*ow,od,h*1.1),P(sx*w,d,h*.92),P(sx*w,-d,h*.92),P(-sx*w,-d,h*.92)];s.lay(blur(poly(s,m),max(1,u*.012))*.72*tone*(.7+.5*s.tex(40,4)))
    WU=roof3(s,c,x,y,z+h*1.1,ow,od,max(.12,w-d*.55),rh,lift,tone,col,sx,u);pf=lambda v:h*1.1+rh*(1-1+(1-v)**1.55)
    # the damp gets into it: here and there the edge is gone
    bx=np.clip(WU+mf+ms,0,1);bx=blur(bx,8)*step(.46,.66,s.fbm(max(60,u*.9),4));B_=blur(s.D,max(2.,u*.035));s.D=(s.D*(1-bx*.6)+B_*bx*.6).astype(F)
    if tiers>1: bh(s,c,x,y,z+pf(np.clip((d*kw+.02)/od,0,1))-.04,w*kw,d*kw,h*.62,rh*1.06,over*.95,bays,tone,tiers-1,red,sx,lift,col,kw)
def far(s,c,x,y,w,h,t,sx=1): # a house far off: roof and shadow only
    a=[c(x-w-.2,y,h),c(x+w+.2,y,h),c(x+w*.6,y,h+w*.55),c(x-w*.6,y,h+w*.55)];m=s.warp(blur(poly(s,a),1.5),4,30);s.lift(m);s.lay(m*t*(.55+.7*s.fbm(60,4)));ln(s,[(*c(x-w-.34,y,h+.1),.1),(*c(x-w*.7,y,h),1),(*c(x+w*.7,y,h),1),(*c(x+w+.34,y,h+.1),.1)],max(3,c.k*.05*c.d/(c.d+y)*2),(.05,.6),t);ln(s,[(*a[3],1),(*a[2],.7)],4,(.0,.5),t*1.1);q=[c(x-w,y,h),c(x+w,y,h),c(x+w,y,0),c(x-w,y,0)];s.lay(blur(poly(s,q),2)*t*.35*np.exp(-np.clip(s.Y-q[0][1],0,None)/18))
def wetland(s,yy,t=.95,deep=90): s.lay(hill(s,yy.astype(F),t,deep,2,.5,0,.6))
def crown(s,tips,n,z,into,tone,ragged=.5):
    """Leaves: first the wet cloud they stand in, broken; then touches, many small and some large, more where the boughs crowd."""
    r=s.r;T=np.array(tips);d=np.zeros((s.h,s.w),F)
    for a,b in T: 0<a<s.w and 0<b<s.h and cv2.circle(d,(int(a),int(b)),int(z*3.4),1.,-1)
    d=s.warp(blur(d,z*1.2),26,70);s.lay(np.clip(wash(s,d,tone*.62,7,ragged,.45,.95,90),0,1)*step(.32,.62,s.fbm(120,4)),into);w=r.random(len(T))**3;w/=w.sum();P=[T[i]+r.normal(0,z*3.1,2) for i in r.choice(len(T),n,p=w)]
    dabs(s,P[:int(n*.75)],z,into,tone,.9);dabs(s,P[int(n*.75):],z*1.9,into,tone*.7,.9)
def air(s,a=.5,cell=230): s.D*=1-a*step(.55,.85,s.fbm(cell,4))
def r_(s,a,b): return s.r.uniform(a,b)
def boat_m(s,x,y,z,t=.98):
    ln(s,[(x-z*1.65,y-z*.24,.15),(x-z*.8,y+z*.1,.9),(x+z*.4,y+z*.14,1),(x+z*1.7,y-z*.28,.1)],z*.3,(.0,.4),t);arc=[(x-z*.6+z*1.2*(1-np.cos(a))/2,y-np.sin(a)*z*.5) for a in np.linspace(0,np.pi,16)];m=blur(poly(s,arc),1);s.lift(m);s.lay(m*(.05+.5*step(-.2,1.,(s.X-x)/(z*.58))**1.5)*(.55+.7*s.tex(40,4)));[ln(s,[(x+z*.61*t,y-z*.05,.5),(x+z*.58*t,y-z*.275*np.sqrt(1-t*t),1),(x+z*.48*t,y-z*.465*np.sqrt(max(.05,1-t*t)),.4)],max(1.4,z*.035),(.1,.8),.6) for t in (-.5,-.18,.16,.5)];ln(s,[(*p,.5+.6*np.sin(i/15*3.1)) for i,p in enumerate(arc)],z*.075,(.0,.5),t);walker(s,x+z*1.12,y,z*.72);st(s,(x+z*1.5,y-z*1.45),(x+z*1.02,y+z*.5),z*.045,(.0,.4),t*.9)
    for i in range(4): ln(s,[(x-z*r_(s,.6,1.9),y+z*(.28+.12*i),.1),(x,y+z*(.32+.12*i),1),(x+z*r_(s,.6,1.9),y+z*(.27+.12*i),.1)],z*.07,(.3,.95),t*.5,water=.4)
def slab(s,c,x0,x1,y0,y1,z0,z1,t,top=.12,w=7):
    """A board, a bench, a counter: its face in shade, its top nearly paper, one loaded stroke along the edge."""
    f=[c(x0,y0,z0),c(x1,y0,z0),c(x1,y0,z1),c(x0,y0,z1)];g=[c(x0,y0,z1),c(x1,y0,z1),c(x1,y1,z1),c(x0,y1,z1)];d=x1 if x1<0 else x0 if x0>0 else None
    if d is not None: q=[c(d,y0,z0),c(d,y1,z0),c(d,y1,z1),c(d,y0,z1)];m=blur(poly(s,q),1.2);s.lift(m);s.lay(m*min(.95,t*1.25)*(.6+.6*s.tex(60,4)))
    for q,v in ((g,top),(f,t)): m=blur(poly(s,q),1.2);s.lift(m);s.lay(m*v*(.55+.75*s.tex(70,4)))
    s.r.random()<.6 and ln(s,[(*f[3],.3),((f[3][0]*.45+f[2][0]*.55),f[3][1]+2,1),(*f[2],.1)],w*.9,(.1,.95),.7,water=.2)
def legs(s,c,x0,x1,y0,y1,z,w,t=1.25):
    for y,k in ((y1,.7),(y0,1.)):
        for x in (x0,x1): a_,b_=c(x,y,z),c(x+jit(s,.008),y,0);ln(s,[(*a_,1),((a_[0]+b_[0])/2+jit(s,1),(a_[1]+b_[1])/2,.7),(*b_,.5)],w*k,(.05,.75),.8*k,water=.1)
def tree(s,x,y,h,dab=130,into='D',lean=.05,tone=.9,col=None,wide=.045,left=-9999,right=9999,seed=None,bare_=False):
    """A tree that forks as trees do, kept between `left` and `right`."""
    dep=7 if h>330 else 6 if h>200 else 5;kw=dict(w=max(5,h*wide),depth=dep)
    if seed is None: seed=grow(lambda T:np.mean((T[:,0]<left)|(T[:,0]>right))*7+np.mean(T[:,1]>y-h*.42)*6-min(1,T[:,0].std()/(h*.24)),x,y,h,lean,**kw)
    T=arbor(s,x,y,h,lean,0,into,min(.97,tone*1.05),5,kw['w'],dep,seed=seed)
    if not bare_: crown(s,T,int(min(2400,h*1.5+dab*2)) if into=='D' else int(min(2800,h*2.6)),max(4,h*.0095),into,tone)
    if col: tint(s,np.exp(-((s.X-x-lean*h*.5)/(h*.42))**2-((s.Y-y+h*.65)/(h*.34))**2)*step(.08,.4,blur(s.D,4)),col,.6)
    return T
def boat(s,x,y,z): boat_m(s,x,y,z)
def house(s,x,y,w,h,wall,tone=.95,col=None,red=False,bays=3,tiers=1,lit=False,base=True,d=None):
    """The older call, for a house here and there: x, y the foot of it, w half its width in pixels."""
    c=Cam(x,y,w/2,-.5 if (d or (1 if x<560 else -1))>0 else .5,dist=15,eye=.9);bh(s,c,0,0,0,1.75,.95,wall/(w/2),h/(w/2)*1.05,.36,bays,tone,tiers,red,None,.16,col);lit and tint(s,np.exp(-((s.X-x)/(w*.7))**2-((s.Y-y+wall*.45)/(wall*.4))**2)*(1-step(.4,.8,s.D)),GAMBOGE,.7)
def hut(s,x,y,w,smoke=False,col=OCHRE,az=None):
    c=Cam(x,y,w/1.5,az if az is not None else (-.5 if x<560 else .5),dist=12,eye=1.1);bh(s,c,0,0,0,1.3,.85,.8,1.05,.3,3,.9,1,False,None,.0,col)
    if smoke: ln(s,[(x+w*.4,y-w*1.5,.1),(x+w*.7,y-w*2.,.7),(x+w*.2,y-w*2.7,1.1),(x+w*.8,y-w*3.4,.8),(x+w*.5,y-w*4.1,.1)],w*.42,(.45,.95),.26,water=.6)
def bridge_m(s,x0,x1,yb,Rr,rise=108,base_=44,t=.66,railh=33):
    """A bridge of one arch: a bow of wet stone, never ruled."""
    r=s.r;cx=(x0+x1)/2;top=lambda x:yb-base_-(rise+base_)*np.cos(np.clip((x-cx)/(x1-x0)*np.pi,-1.57,1.57))**1.3;xs=np.linspace(x0,x1,40);q=[(x,top(x)) for x in xs]+[(x1+10,yb),(x0-10,yb)];s.lift(blur(poly(s,q),1));m=s.warp(poly(s,q),3,40)*(1-blur(disc(s,cx,yb,Rr),1));s.lay(wash(s,m,t,3,.1,.3,1.,130));s.lay(m*step(.2,1,(s.X-cx)/((x1-x0)/2))*.3*s.fbm(90,4))
    for _ in range(int((x1-x0)/22)): X=r.uniform(x0+20,x1-20);Y=yb-14*r.integers(1,11);top(X)<Y-14 and np.hypot(X-cx,Y-yb)>Rr+26 and st(s,(X-13,Y),(X+13,Y),3,(.2,.9),r.uniform(.35,.75))
    ln(s,[(cx+np.cos(a)*(Rr+5),yb-np.sin(a)*(Rr+5),.6+.5*np.sin(a)) for a in np.linspace(np.pi,0,12)],12,(.0,.6),t*1.45);ln(s,[(x,top(x),.7+.4*np.sin(i/39*3.1)) for i,x in enumerate(xs)][::3],9,(.0,.5),t*1.45)
    px=np.linspace(x0+10,x1-10,max(6,int((x1-x0)/36)));ln(s,[(x,top(x)-railh*.82,.8) for x in np.linspace(x0+6,x1-6,14)],5,(.05,.75),t*1.3);[st(s,(a,top(a)),(a+jit(s,1),top(a)-railh),5,(.0,.4)) for a in px];return top
def reflect(s,y1,deep=260,a=.7,x0=-99,x1=9999): o=np.zeros_like(s.D);o[y1:y1+deep]=(cv2.flip(blur(s.D,2)[y1-deep:y1],0)*np.linspace(a,.0,deep)[:,None].astype(F))[:s.h-y1];o=cv2.remap(o,(s.X+(s.fbm(40,3,ax=4,ay=.7)-.5)*46).astype(F),s.Y,cv2.INTER_LINEAR);s.lay(blur(o,3)*step(.2,.62,s.fbm(90,4,ax=3,ay=.5))*step(x0,x0+60,s.X)*(1-step(x1-60,x1,s.X)))
def water(s,y0,y1,x0=-40,x1=1160,n=30,t=.45):
    """Still water: long wet strokes that never meet."""
    r=s.r
    for i in range(n): u=r.random()**.8;y=y0+(y1-y0)*u;x=r.uniform(x0,x1);l=r.uniform(30,70)+100*u*r.random();ln(s,[(x-l,y,.05),(x-l*.2,y+4,1),(x+l,y-2,.05)],r.uniform(3,6)+8*u,(.4,.98),r.uniform(.4,1)*t,water=.45)
def arch(s,c,x,y,w,h,ch,tone=1.,red=True,col=None,seat=True):
    """The gate of honour that stands in the open: four posts, three small roofs. ch: its name."""
    xs=(-w,-w*.38,w*.38,w);hs=(h*.76,h,h,h*.76);P=lambda X,Z,Y=0:c(x+X,y+Y,Z);u=c.k*c.d/(c.d+y)
    for a,b,z in ((-w,-w*.38,h*.62),(w*.38,w,h*.62),(-w*.38,w*.38,h*.82)):
        q=[P(a,z),P(b,z),P(b,z+h*.12),P(a,z+h*.12)];s.lay(blur(poly(s,q),1.5)*.5*tone*(.5+.8*s.tex(50,4)));[ln(s,[(*P(a,z+dz),.8),(*P((a+b)/2,z+dz),1),(*P(b,z+dz),.7)],u*.07,(.02,.7),tone*.9) for dz in (0,h*.13)]
    for X,H_ in zip(xs,hs): ln(s,[(*P(X,0),1.12),(*P(X,H_*.5),.9),(*P(X,H_*1.02),1)],u*.17,(.04,.5),tone,side=-.3,water=.12);seat and boulder(s,P(X,0)[0],P(X,0)[1]+4,u*.22,u*.26,tone)
    for X,W_,z,rh in ((-w*.69,w*.3,h*.8,h*.17),(w*.69,w*.3,h*.8,h*.17),(0,w*.4,h*1.03,h*.23)): roof3(s,c,x+X,y,z,W_+.12,.34,W_*.62,rh,.1,tone,col,None,u)
    q=[P(-w*.26,h*.85),P(w*.26,h*.85),P(w*.26,h*1.0),P(-w*.26,h*1.0)];m=blur(poly(s,q),1);s.lift(m);s.lay(m*.93*(.8+.25*s.tex(40,3)),'R' if red else 'D');z_=abs(q[1][0]-q[0][0]);[s.lift(glyph(s,FONT,g,int(z_*.4),q[0][0]+z_*(.27+.46*i)+(0 if len(ch)>1 else z_*.23),(q[0][1]+q[2][1])/2)*.96) for i,g in enumerate(ch)]
def plaque(s,x,y,ch,z=34,red=False):
    w=z*1.25*len(ch)+z*.4;q=[(x-w/2,y-z*.8),(x+w/2,y-z*.8),(x+w/2,y+z*.8),(x-w/2,y+z*.8)];m=s.warp(blur(poly(s,q),1),2,20);s.lift(m);s.lay(m*.94*(.85+.2*s.tex(40,3)),'R' if red else 'D');[s.lift(glyph(s,FONT,g,z,x+(i-(len(ch)-1)/2)*z*1.25,y)*.96) for i,g in enumerate(ch)]
def stair(s,c,x,y0,y1,w,z,n=8):
    """Steps going up to a door: from y1 (the ground) to y0 (height z)."""
    q=[c(x-w,y0,z),c(x+w,y0,z),c(x+w*1.1,y1,0),c(x-w*1.1,y1,0)];m=blur(poly(s,q),1.5);s.lift(m);s.lay(m*.14*s.tex(60,4))
    for i in range(n): u=(i+.5)/n;a,b=c(x-w,y0+(y1-y0)*u,z*(1-u)),c(x+w,y0+(y1-y0)*u,z*(1-u));k=s.r.uniform(.2,.8);ln(s,[(*a,.3),(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k+1,1),(*b,.15)],5+5*u,(.1,.9),s.r.uniform(.45,.85),water=.15)
    for g in (-1,1): ln(s,[(*c(x+g*w*1.08,y0,z+.1),.7),(*c(x+g*w*1.18,y1,.1),1)],10,(.05,.8),.8)
def folkline(s,L,scale=1.): [walker(s,x,y,h*scale,bool(k&1 or k==0),None,k==1) for x,y,h,k in L]
def sky(s,a=(290,200,.18),b=(430,150,.33),m=520): s.lay(hill(s,ridge(s,a[0],a[1],330),a[2],170,5));s.lay(hill(s,ridge(s,b[0],b[1],240),b[2],105,3,.6,0,.42));mist(s,m,52,.93)
def end(s,wet=.8,y=1000,a=.3):
    """Air through it, damp at its foot, the weave of the paper."""
    air(s,a);soak(s,wet,240,None,8,step(y-70,y+90,s.Y)*step(.46,.68,s.fbm(200,4)));fibres(s);return s
def chamber(s,c,X,Y,Z,window=None,view=None,tone=1.,beams=3,stairs=False):
    """A room, made by its shade; its edges are hardly drawn. window: (x0, x1, z0, z1)."""
    for q,t in (([c(-X,Y,0),c(X,Y,0),c(X,Y,Z),c(-X,Y,Z)],.2),([c(-X,-.9,0),c(-X,Y,0),c(-X,Y,Z),c(-X,-.9,Z)],.42),([c(X,-.9,0),c(X,Y,0),c(X,Y,Z),c(X,-.9,Z)],.5),([c(-X,.2,Z),c(-X,Y,Z),c(X,Y,Z),c(X,.2,Z)],.62)): m=s.warp(poly(s,q),8,80);s.lay(wash(s,m,t*tone,14,.5,.12,1.,240))
    if window:
        a,b,z0,z1=window;q=[c(a,Y,z0),c(b,Y,z0),c(b,Y,z1),c(a,Y,z1)];m=blur(poly(s,q),1.5);s.lift(m);yy=q[0][1]
        if view!=0: s.lay(hill(s,ridge(s,yy-20,80,170),.5,60,3)*m);s.lay(hill(s,ridge(s,yy-60,90,150),.22,60,3)*m);tint(s,disc(s,*c(a+(b-a)*.78,Y,z0+(z1-z0)*.75),14),(196,226,240),.9)
        for u in np.linspace(a,b,5): st(s,c(u,Y,z0-.04),c(u,Y,z1+.04),8 if u in (a,b) else 4,(.0,.6))
        for z in np.linspace(z0,z1,4): st(s,c(a-.05,Y,z),c(b+.05,Y,z),8 if z in (z0,z1) else 3.4,(.0,.7))
    for g in (-1,1): st(s,c(g*X,Y,0),c(g*X,Y,Z),14,(.1,.9),.7)
    for y,t in ((Y-.5,.97),(Y-1.9,.86),(Y-3.1,.55))[:beams]: a,b=c(-X,y,Z-.08),c(X,y,Z-.08);z=c.k*c.d/(c.d+y);ln(s,[(*a,.8),((a[0]+b[0])/2,a[1]-2,1),(*b,.7)],z*.15,(.02,.75),t*tone,side=.3,water=.1)
def vignette(s,y0=20,y1=230,b0=930,b1=1100):
    B_=blur(s.D,4);k_=step(.46,.66,s.fbm(150,4))*.7;s.D=(s.D*(1-k_)+B_*k_).astype(F);e=step(0,150,s.X+(s.fbm(150,4)-.5)*170)*(1-step(980,1120,s.X+(s.fbm(150,4)-.5)*170))*step(y0,y1,s.Y+(s.fbm(170,4)-.5)*170)*(1-step(b0,b1,s.Y+(s.fbm(160,4)-.5)*120));s.D*=e;fibres(s);return s
def floor(s,c,n=22):
    r=s.r
    for _ in range(n): x,y=r.uniform(-2.1,2.),r.uniform(-.8,2.6);l=r.uniform(.15,.6);a,b=c(x-l,y,0),c(x+l,y,0);ln(s,[(*a,.05),((a[0]+b[0])/2,a[1]+2,1),(*b,.05)],r.uniform(5,13),(.4,.98),.4,water=.4)
def shade_table(s,c,x,y,w,d,h,t=.88): legs(s,c,x-w+.05,x+w-.05,y-d+.04,y+d-.04,h-.04,11);slab(s,c,x-w,x+w,y-d,y+d,h-.08,h,t,.1,10)
def person(s,c,x,y,h=1.5,hat=False,staff=False,t=.62):
    """Somebody in a room: a shade among the shades, never the blackest thing there."""
    p=c(x,y,0);D=s.D.copy();walker(s,p[0],p[1],abs(c(x,y,h*.94)[1]-p[1]),hat,None,staff);s.D=(D+(blur(s.D,1.6)-D)*t).astype(F)
def drape(s,p,w,h,red=True,t=.8):
    """A cloth hung in a door: folds, and it does not reach the floor."""
    r=s.r
    for i in range(5): x=p[0]+w*(i-2)/4.6;ln(s,[(x,p[1],.9),(x+jit(s,3),p[1]+h*.5,1),(x+jit(s,7),p[1]+h*r.uniform(.86,1),.35)],w*.3,(.0,.75),t*r.uniform(.6,1),'R' if red else 'D',side=.35,water=.25)
def rock(s,x,y,w,h,t=.95): boulder(s,x,y,w,h,t)
