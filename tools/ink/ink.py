"""Ink and water on paper, worked out pixel by pixel (owner 2026-12-24: 「這才是水墨風」). A picture is one sheet of ink depth, 0 paper to 1 black, and one of red."""
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
F=np.float32
class Sheet:
    def __init__(s,w,h,seed): s.w,s.h=w,h; s.r=np.random.default_rng(seed); s.D=np.zeros((h,w),F); s.R=np.zeros((h,w),F); s.K=np.zeros((h,w,3),F); s.Q=np.zeros((h,w),F); s.paper=s.fbm(3,2); s.grain=np.clip(.5+(s.paper-.5)*1.6,0,1); s.Y,s.X=np.mgrid[0:h,0:w].astype(F)
    def fbm(s,cell,oct=5,fall=.55,ax=1.,ay=1.):
        o=np.zeros((s.h,s.w),F);a=1;t=0
        for i in range(oct):
            c=max(1.5,cell/2**i);g=s.r.random((int(s.h/(c*ay))+4,int(s.w/(c*ax))+4)).astype(F);o+=a*cv2.resize(g,(int(g.shape[1]*c*ax),int(g.shape[0]*c*ay)),interpolation=cv2.INTER_CUBIC)[:s.h,:s.w] if int(g.shape[1]*c*ax)>=s.w and int(g.shape[0]*c*ay)>=s.h else a*cv2.resize(g,(s.w,s.h),interpolation=cv2.INTER_CUBIC);t+=a;a*=fall
        o/=t;lo,hi=np.percentile(o[::7,::7],[1,99]);return np.clip((o-lo)/(hi-lo),0,1).astype(F)
    def tex(s,cell,oct=4):
        """One of three clouds of this grain, kept: a stroke needs one, and a picture has hundreds of strokes."""
        k=s.__dict__.setdefault('kept',{}).setdefault((cell,oct),[])
        if len(k)<3: k.append(s.fbm(cell,oct)); return k[-1]
        return k[s.r.integers(3)]
    def warp(s,m,amp,cell): return cv2.remap(m,(s.X+(s.fbm(cell)-.5)*2*amp).astype(F),(s.Y+(s.fbm(cell)-.5)*2*amp).astype(F),cv2.INTER_LINEAR)
    def lay(s,d,sheet='D'): x=getattr(s,sheet); setattr(s,sheet,1-(1-x)*(1-np.clip(d,0,1)))
    def lift(s,m): s.D*=1-np.clip(m,0,1); s.R*=1-np.clip(m,0,1); s.Q*=1-np.clip(m,0,1)
def step(a,b,x): t=np.clip((x-a)/(b-a+1e-6),0,1); return t*t*(3-2*t)
def blur(m,k): 
    if k<.4: return m
    if k>12: q=cv2.resize(m,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); return cv2.resize(cv2.GaussianBlur(q,(0,0),k/4),(m.shape[1],m.shape[0]),interpolation=cv2.INTER_LINEAR)
    return cv2.GaussianBlur(m,(0,0),k)
def wash(s,m,tone=.6,bleed=10,ragged=.35,edge=.35,cloud=.7,cell=140):
    """A wet patch: it creeps along the fibres, pools at its rim, clears where water pushed it away."""
    b=blur(m,bleed)+(s.fbm(cell*.35,6)-.5)*ragged*.8+(s.paper-.5)*.1; soft=.03+.42*s.fbm(cell*1.6,3)**2.2
    a=step(.5-soft,.5+soft*.6,b); rim=a*(1-step(.5,.5+.16+soft*.2,b))*(soft<.2)
    c=s.fbm(cell,5); bloom=s.fbm(cell*.6,4); push=step(.42,.5,bloom)*(1-step(.5,.62,bloom))
    a=a*step(.02,.16,blur(m,bleed*1.6));rim=rim*step(.02,.16,blur(m,bleed*1.6))
    return np.clip(a*tone*(1-cloud+cloud*1.35*c)+rim*edge*tone+a*push*.18*tone,0,1)*(.86+.28*s.grain)
def lic(s,vx,vy,n=46,cell=2.1):
    g=s.r.random((s.h,s.w)).astype(F); g=cv2.GaussianBlur(g,(0,0),cell*.5); o=g.copy(); 
    for d in (1,-1):
        x,y=s.X.copy(),s.Y.copy()
        for i in range(n): u=cv2.remap(vx,x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);v=cv2.remap(vy,x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);x+=u*d*1.6;y+=v*d*1.6;o+=cv2.remap(g,x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    lo,hi=np.percentile(o[::5,::5],[1,99]); return np.clip((o-lo)/(hi-lo),0,1).astype(F)
def flow(m,k=9):
    """Which way the brush went at each point of a written shape: along its edges."""
    b=cv2.GaussianBlur(m,(0,0),3);gx=cv2.Sobel(b,cv2.CV_32F,1,0);gy=cv2.Sobel(b,cv2.CV_32F,0,1);A,B,C=[blur(q,k) for q in (gx*gx,gx*gy,gy*gy)];t=.5*np.arctan2(2*B,A-C)+np.pi/2;return np.cos(t).astype(F),np.sin(t).astype(F)
def written(s,m,dry,tone=.96,rough=5,cell=2.2):
    """A mask written with a loaded brush: solid where wet, bristles and flying white where `dry` (0..1) is high."""
    vx,vy=flow(m); br=lic(s,vx,vy,40,cell); coarse=lic(s,vx,vy,54,cell*3.4); b=.62*br+.38*coarse; m2=s.warp(m,rough*.5,26); b2=cv2.GaussianBlur(m2,(0,0),1.1); inner=blur(m2,9)
    solid=step(.42,.6,b2+(br-.5)*.55*dry); gap=step(dry*.92-.16,dry*.92+.1,b+.1*(s.paper-.5)+.16*(1-inner)*0)
    c=s.fbm(190,4); d=solid*gap*tone*(.8+.2*c)*(.9+.14*s.grain)
    halo=step(.12,.6,blur(m2,7)+(s.fbm(30,4)-.5)*.3)*(1-dry)*.16
    return np.clip(np.maximum(d,halo*c),0,1)
def drops(s,x,y,n,spread,big=16,to=None,tone=.95,power=2.6):
    """Flung ink: many specks and a few heavy drops, drawn out along the way they flew."""
    m=np.zeros((s.h*2,s.w*2),np.uint8);r=s.r
    for i in range(n):
        a=r.uniform(0,6.283) if to is None else to+r.normal(0,.42); d=abs(r.normal(0,1))*spread; X,Y=x+np.cos(a)*d,y+np.sin(a)*d; z=big*r.random()**power+.8; long=1+r.random()*min(3,d/spread*1.8)*(z<big*.55)
        n2=14;th=np.linspace(0,6.283,n2,endpoint=False);rad=z*(1+r.normal(0,.1,n2));p=np.stack([np.cos(th)*rad*long,np.sin(th)*rad],1);R=np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]]);p=p@R+[X,Y]
        cv2.fillPoly(m,[np.round(p*2*16).astype(np.int32)],255,cv2.LINE_AA,4)
    m=cv2.resize(m,(s.w,s.h),interpolation=cv2.INTER_AREA).astype(F)/255; return m*tone*(.82+.25*s.fbm(60,3))
def path(pts,n=26):
    P=np.array(pts,F);P=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(P)-2):
        for t in np.linspace(0,1,n,endpoint=False): a,b,c,d=P[i-1:i+3];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    o.append(P[-2]);return np.array(o)
def ribbon(s,pts,wide,jag=.06):
    """Shape of one stroke through points [x, y, pressure]."""
    q=path(pts);g=np.gradient(q[:,:2],axis=0);g/=np.linalg.norm(g,axis=1)[:,None]+1e-6;nrm=np.stack([-g[:,1],g[:,0]],1);tilt=.72+.28*np.abs(g[:,0]*.7-g[:,1]*-.7);w=np.maximum(.02,q[:,2])*wide/2*tilt
    n=len(q);e=lambda:np.interp(np.arange(n),np.linspace(0,n,max(4,n//4)),s.r.normal(0,jag,max(4,n//4)));L=q[:,:2]+nrm*(w*(1+e()))[:,None];Rr=q[:,:2]-nrm*(w*(1+e()))[:,None]
    m=np.zeros((s.h,s.w),np.uint8);k=4
    for i in range(n-1): cv2.fillConvexPoly(m,np.round(np.array([L[i],L[i+1],Rr[i+1],Rr[i]])*16).astype(np.int32),255,cv2.LINE_AA,k)
    cv2.circle(m,tuple(np.round(q[0,:2]*16).astype(int).tolist()),int(w[0]*16),255,-1,cv2.LINE_AA,4);return m.astype(F)/255
def along(s,pts,f):
    """A map of f(how far along the stroke), for dryness."""
    from scipy.spatial import cKDTree
    q=path(pts,14);T=cKDTree(q[:,:2]);h,w=s.h//4,s.w//4;yy,xx=np.mgrid[0:h,0:w]*4;_,i=T.query(np.stack([xx.ravel(),yy.ravel()],1));v=np.array([f(t) for t in i/len(q)],F).reshape(h,w);return cv2.resize(cv2.GaussianBlur(v,(0,0),2),(s.w,s.h))
def glyph(s,font,ch,size,cx,cy,fat=0):
    im=Image.new('L',(s.w,s.h));f=ImageFont.truetype(font,size);d=ImageDraw.Draw(im);b=d.textbbox((0,0),ch,font=f,stroke_width=fat);d.text((cx-(b[0]+b[2])/2,cy-(b[1]+b[3])/2),ch,255,font=f,stroke_width=fat,stroke_fill=255);return np.asarray(im).astype(F)/255
def ridge(s,y0,amp,seed_cell=260,sharp=1.,peaks=()):
    n=s.w;v=np.zeros(n,F);a=1.;c=seed_cell
    while c>3: g=s.r.random(int(n/c)+3);v+=a*np.interp(np.arange(n)/c,np.arange(len(g)),g);a*=.52;c/=2
    v=(v-v.min())/(v.max()-v.min());y=y0-amp*v**sharp
    for px,ph,pw in peaks: y=np.minimum(y,y0-ph*np.exp(-np.abs((np.arange(n)-px)/pw)**1.7)-amp*.35*(v-.5))
    return y.astype(F)
def hill(s,y,tone,deep,bleed=2.,streak=.5,soft=.0,cut=0.):
    """A hill in one loaded sweep: black along the crest, drowned in water below; `cut` adds the slanting axe-strokes of rock."""
    s.crest=np.minimum(getattr(s,"crest",np.full(s.w,1e6,F)),y)
    d=s.Y-y[None,:]+(s.fbm(22,4)-.5)*9; top=step(-bleed,bleed+soft,d); wet=s.fbm(230,5); fall=np.exp(-np.clip(d,0,None)/(deep*(.18+1.75*wet**1.4)))
    sl=cv2.GaussianBlur(np.gradient(cv2.GaussianBlur(y.reshape(1,-1),(0,0),14).ravel()).reshape(1,-1).astype(F),(0,0),10); lean=np.clip(-sl*.8,-.5,.5); XX=(s.X+np.clip(d,0,300)*lean).astype(F)
    v=cv2.remap(s.fbm(60,5,ax=.8,ay=1.5),XX,s.Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); pool=s.fbm(120,4); o=top*tone*fall*(1-streak*.8+streak*1.5*v)*(.75+.5*pool)
    if cut:
        f=cv2.remap(s.fbm(26,4,ax=.34,ay=3.2),XX,s.Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); g=cv2.remap(s.fbm(90,4,ax=.45,ay=2.2),XX,s.Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); shade=step(-.25,.35,np.broadcast_to(sl,(s.h,s.w))+(pool-.5)*.8)
        far=np.exp(-np.clip(d,0,None)/(deep*2.1)); o=np.maximum(o*(1-cut*.55*step(.45,.75,f)*(1-shade*.6)),top*tone*far*step(.6-.24*shade,.72-.2*shade,.6*f+.4*g)*(.5+.5*shade)*cut)
    return np.clip(o,0,tone)*(.93+.1*s.grain)
# ---------- a little colour, in the one place that says what the picture is (owner 2026-12-24: 「最代表性的地方用少量色彩」) ----------
OCHRE,GAMBOGE,GREEN,BLUE,WOOD=(62,122,186),(74,168,214),(128,146,92),(140,124,92),(58,82,122)   # 赭石 藤黃 石綠 花青 檀木, as blue green red
def tint(s,m,col,a=.6,cell=110):
    """Thin mineral colour, floated on wet: uneven, gathered at its rim."""
    m=np.clip(m,0,1);c=s.fbm(cell,5);rim=m*(1-step(.55,.95,blur(m,7)));q=np.clip(m*a*(.5+.75*c)+rim*a*.25,0,1)*(.9+.16*s.grain);n=q+s.Q*(1-q);s.K=(np.array(col,F)*q[...,None]+s.K*(s.Q*(1-q))[...,None])/np.maximum(n,1e-4)[...,None];s.Q=n
def compose(s,night=False):
    """Colour under, ink over it, red on top: returns colour and cover."""
    D,R=np.clip(s.D,0,1),np.clip(s.R,0,1);I=np.array((226,234,238) if night else (26,25,24),F);C=np.array((52,66,214) if night else (36,36,184),F);a=s.Q*(.8 if night else 1);c=s.K*a[...,None]
    for q,k in ((D,I),(R,C)): c=c*(1-q)[...,None]+k*q[...,None];a=a*(1-q)+q
    return c,a
def save(s,f,paper=(236,242,244)):
    c,a=compose(s);cv2.imwrite(f,np.clip(c+np.array(paper,F)*(1-a)[...,None],0,255).astype(np.uint8))

# ---------- a brush whose hairs run with the stroke ----------
def pull(s,pts,wide,dry=lambda t:.2+.5*t,tone=.97,hairs=None,ragged=.07,bleed=.0,fade=None,water=0.,side=0.,thin=0.,into=None):
    """One stroke [x, y, pressure 0..1]. Each hair carries its own ink and runs out when `dry` passes it."""
    from scipy.spatial import cKDTree
    pp=np.array(pts,F);q=path(pts,int(min(400,max(30,np.hypot(*np.diff(pp[:,:2],axis=0).T).max()/max(1.2,wide*.12)))));x,y=q[:,0],q[:,1];pw=np.maximum(.015,q[:,2])*wide/2;L=np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(y)))];g=np.gradient(q[:,:2],axis=0);g/=np.linalg.norm(g,axis=1)[:,None]+1e-6
    a=int(max(0,(x-pw).min()-50)),int(max(0,(y-pw).min()-50));b=int(min(s.w,(x+pw).max()+50)),int(min(s.h,(y+pw).max()+50))
    if b[0]<=a[0] or b[1]<=a[1]: return None if into else np.zeros((s.h,s.w),F)
    X,Y=s.X[a[1]:b[1],a[0]:b[0]],s.Y[a[1]:b[1],a[0]:b[0]];wob=s.tex(60,4)[a[1]:b[1],a[0]:b[0]]-.5;XX=X+wob*wide*.05
    z2=1 if wide<26 else 2
    d,i=cKDTree(np.c_[x,y]).query(np.c_[XX[::z2,::z2].ravel(),Y[::z2,::z2].ravel()],workers=-1);sh=XX[::z2,::z2].shape;i=i.reshape(sh)
    sx=XX[::z2,::z2]-x[i];sy=Y[::z2,::z2]-y[i];off=(-g[i,1]*sx+g[i,0]*sy)/pw[i];along_=L[i]+g[i,0]*sx+g[i,1]*sy;dist=np.hypot(sx,sy)/pw[i]
    up=lambda m:cv2.resize(m.astype(F),(X.shape[1],X.shape[0]),interpolation=cv2.INTER_LINEAR);off,al,dist=up(off),up(along_),up(dist)
    K=hairs or max(8,int(wide*.42));M=max(8,int(L[-1]/16));r=s.r;h=r.random((M,K)).astype(F);h=cv2.GaussianBlur(h,(0,0),sigmaX=.55,sigmaY=5.5);h=(h-h.min())/(np.ptp(h)+1e-6);c=cv2.GaussianBlur(r.random((M,max(4,K//7))).astype(F),(0,0),sigmaX=.6,sigmaY=6);c=cv2.resize((c-c.min())/(np.ptp(c)+1e-6),(K,M));H=np.clip((.55*h+.45*c-.5)*1.5+.5,0,1)
    u=np.clip((off*.5+.5)*(K-1),0,K-1).astype(F);v=np.clip(al/L[-1]*(M-1),0,M-1).astype(F);hair=cv2.remap(H,u,v,cv2.INTER_CUBIC);t=np.clip(al/L[-1],0,1);D=np.clip(np.interp(t,np.linspace(0,1,40),[dry(z) for z in np.linspace(0,1,40)]),0,1.1).astype(F)
    pg=s.paper[a[1]:b[1],a[0]:b[0]];gr=s.grain[a[1]:b[1],a[0]:b[0]];cl=s.tex(170,4)[a[1]:b[1],a[0]:b[0]]
    lim=1+(hair-.55)*(.16+.5*D)+wob*ragged*3; px=2.2/np.maximum(8,np.interp(t,np.linspace(0,1,len(pw)),pw)); edge=1-step(lim-px-.02,lim+px,dist)
    gap=step(D-.13,D+.09,hair+.17*(pg-.5)+.12); den=edge*gap*tone*(.86+.17*cl)*(.95+.07*gr)
    if water or side or thin:
        # the brush holds water on one side and ink on the other; where it is wet the ink floats, gathers and dries dark at the rim
        n1=s.tex(150,6)[a[1]:b[1],a[0]:b[0]];n2=s.tex(70,5)[a[1]:b[1],a[0]:b[0]];mar=cv2.remap(n1,((X-a[0])+(n2-.5)*90).astype(F),((Y-a[1])+(n1-.5)*90).astype(F),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
        W=np.clip(water+side*np.clip(off,-1,1)+thin*t+(mar-.5)*.95*(.35+min(1,water+abs(side)+thin)),0,1);W=W*W*(3-2*W);rim=step(lim-.2,lim-.03,dist)*edge;vein=np.exp(-((mar-.52)/.022)**2)
        den=den*(1-W*.84)+W*edge*(rim*.2+vein*.1)*(.5+.5*gap)
    if fade is not None: den=den*np.interp(t,np.linspace(0,1,20),[fade(z) for z in np.linspace(0,1,20)])
    if into and not bleed:
        g=getattr(s,into)[a[1]:b[1],a[0]:b[0]]
        if into=='R': s.D[a[1]:b[1],a[0]:b[0]]*=1-den*.92
        g[:]=1-(1-g)*(1-np.clip(den,0,1)); return None
    o=np.zeros((s.h,s.w),F);o[a[1]:b[1],a[0]:b[0]]=den
    if bleed: o=np.maximum(o,step(.2,.75,blur((o>.3).astype(F),bleed)+(s.tex(34,5)-.5)*.5)*.3*s.tex(120,4))
    if into: s.lay(o,into); return None
    return o
def flung(s,x,y,n,spread,big=16,to=None,tone=.97,power=3.):
    """Drops with round heads and thin tails."""
    r=s.r;m=np.zeros((s.h,s.w),np.uint8);sh=4
    for i in range(n):
        a=r.uniform(0,6.283) if to is None else to+r.normal(0,.35);d=abs(r.normal(0,1))*spread;X,Y=x+np.cos(a)*d,y+np.sin(a)*d;z=big*r.random()**power+.7
        P=lambda p:tuple(int(round(v*16)) for v in p)
        th=np.linspace(0,6.283,40,endpoint=False);w=sum(r.normal(0,.05)*np.cos(k*th+r.uniform(0,6)) for k in (2,3,4,5));rad=z*(1+w);cv2.fillPoly(m,[np.round(np.c_[X+np.cos(th)*rad,Y+np.sin(th)*rad]*16).astype(np.int32)],255,cv2.LINE_AA,4)
        if r.random()<.45:
            l=z*r.uniform(1.5,6);e=(X+np.cos(a)*l,Y+np.sin(a)*l);nx,ny=-np.sin(a)*z*.55,np.cos(a)*z*.55;cv2.fillPoly(m,[np.round(np.array([[X+nx,Y+ny],[X*.45+e[0]*.55+nx*.25,Y*.45+e[1]*.55+ny*.25],e,[X*.45+e[0]*.55-nx*.25,Y*.45+e[1]*.55-ny*.25],[X-nx,Y-ny]])*16).astype(np.int32)],255,cv2.LINE_AA,4)
            if z>5: cv2.circle(m,P((e[0]+np.cos(a)*z,e[1]+np.sin(a)*z)),int(z*3),255,-1,cv2.LINE_AA,4)
    m=m.astype(F)/255;return m*tone*(.86+.16*s.fbm(50,3))
def poly(s,p,k=1): m=np.zeros((s.h,s.w),np.uint8);cv2.fillPoly(m,[np.round(np.array(p)*16).astype(np.int32)],255,cv2.LINE_AA,4);return m.astype(F)/255
def disc(s,x,y,r): m=np.zeros((s.h,s.w),np.uint8);cv2.circle(m,(int(x*16),int(y*16)),int(r*16),255,-1,cv2.LINE_AA,4);return m.astype(F)/255
def mistfoot(s,y0,y1,amp=140): s.D*=1-step(y0,y1,s.Y+(s.fbm(230,4)-.5)*amp)
def birds(s,x,y,n,z=9):
    for i in range(n):
        a,b=x+i*z*2.6+s.r.normal(0,5),y-abs(i-n*.6)*z*.9+s.r.normal(0,5);q=z*s.r.uniform(.8,1.3);s.lay(pull(s,[[a-q,b-q*.55,.3],[a-q*.4,b-q*.5,1],[a,b,.7],[a+q*.5,b-q*.6,1],[a+q*1.2,b-q*.45,.1]],q*.42,lambda t:0,.85))
def boat(s,x,y,z):
    s.lay(pull(s,[[x-z*1.5,y-z*.16,.25],[x-z*.6,y+z*.14,.9],[x+z*.5,y+z*.15,1],[x+z*1.5,y-z*.22,.2]],z*.34,lambda t:.0));s.lay(pull(s,[[x-z*.55,y+.02*z,.5],[x-z*.4,y-z*.4,.9],[x,y-z*.46,1],[x+z*.25,y,.5]],z*.2,lambda t:.25));s.lay(pull(s,[[x+z*.85,y-z*.6,.7],[x+z*.8,y-z*.3,1],[x+z*.86,y+z*.02,.8]],z*.26,lambda t:0));s.lay(pull(s,[[x+z*.6,y-z*.6,.2],[x+z*.88,y-z*.86,1],[x+z*1.16,y-z*.58,.2]],z*.17,lambda t:0));s.lay(pull(s,[[x+z*1.2,y-z*1.3,.8],[x+z*.75,y+z*.6,.5]],z*.05,lambda t:0))
    s.lay(pull(s,[[x-z*1.3,y+z*.42,.2],[x,y+z*.5,1],[x+z*1.3,y+z*.4,.1]],z*.16,lambda t:.5,.3))
def pines(s,ys,x0,x1,n,z,tone=.95):
    """Dabs of black standing on a crest: a wood seen from far off."""
    for i in range(n):
        X=s.r.uniform(x0,x1);Y=float(ys[int(np.clip(X,0,s.w-1))])+3;h=z*s.r.uniform(.5,1.2);s.lay(pull(s,[[X,Y,.8],[X+s.r.normal(0,.05)*h,Y-h,.5]],h*.09,lambda t:0,tone))
        for j in range(5):
            f=.42+.14*j;w=h*.42*(1.15-f)*s.r.uniform(.8,1.3);s.lay(pull(s,[[X-w,Y-h*f+w*.18,.3],[X,Y-h*f-w*.14,1],[X+w,Y-h*f+w*.18,.2]],h*.15,lambda t:.15,tone))
def seal(s,x,y,z,ch,font):
    m=poly(s,[[x,y],[x+z,y+s.r.normal(0,1)],[x+z,y+z],[x,y+z]]);g=glyph(s,font,ch,int(z*.82),x+z/2,y+z/2);m=m*(1-g)*step(.12,.3,s.fbm(7,3));s.lift(m);s.lay(m*.92,'R')

def alpha(s,f,night=False,size=None,edge=True):
    """The picture without its paper: for the page to lay on day or night."""
    c,A=compose(s,night);c=c/np.maximum(A,1e-4)[...,None]
    n=(s.fbm(150,5)-.5); A=A if not edge else A*step(0,.17,s.X/s.w+n*.13)*step(0,.1,1-s.X/s.w+n*.07)*step(.01,.17,1-s.Y/s.h+n*.12)  # the sheet has no edge
    o=np.dstack([c,A*255]);o=np.clip(np.where(A[...,None]<.012,0,o),0,255).astype(np.uint8);o=o if size is None else cv2.resize(o,size,interpolation=cv2.INTER_AREA);cv2.imwrite(f,o)

# ---------- things made of strokes ----------
def ln(s,pts,wide,dry=.15,tone=.95,into='D',**k):
    """A stroke laid straight on the sheet. `dry` is one number or (start, end)."""
    pts=[(*p,1) if len(p)==2 else p for p in pts]; a,b=dry if isinstance(dry,tuple) else (dry,dry); pull(s,pts,wide,lambda t:a+(b-a)*t,tone,into=into,**k)
def fill(s,p,tone,cloud=.5,col=None,a=.6,smooth=2.):
    """A flat patch of wash inside a drawn shape."""
    m=blur(poly(s,p),smooth)
    if col: tint(s,m,col,a)
    if tone: s.lay(m*tone*(1-cloud+cloud*1.4*s.tex(110,5)))
    return m
def bare(s,p,soft=4): m=poly(s,p);s.lift(np.clip(blur(m,soft)*1.3,0,1))
def roof(s,x,y,w,h,tone=.95,col=None,ends=True):
    """A hipped roof from the front: ridge, falling tiles, eaves that turn up. y is the eave, w half its width."""
    a=.56;L=lambda t:(x+t*w*a,y-h);E=lambda t:(x+t*w*1.02,y-h*.16*abs(t)**5);n=max(5,int(w/9))
    p=[L(-1),L(1)]+[(x+w*(a+(1.02-a)*v**.8),y-h*(1-v)**1.35-h*.16*v**5) for v in np.linspace(0,1,8)]+[(x-w*(a+(1.02-a)*v**.8),y-h*(1-v)**1.35-h*.16*v**5) for v in np.linspace(1,0,8)]
    bare(s,p,3);fill(s,p,tone*(.3 if col else .55),.6,col,.75,1.5)
    for i in range(n+1):
        t=i/n*2-1;q=[(x+w*t*(a+(1.02-a)*v**.8),y-h*(1-v)**1.35-h*.16*abs(t)**5*v**5) for v in (0,.35,.7,1)];ln(s,[(*q[0],.7),(*q[1],.8),(*q[2],1),(*q[3],.9)],max(1.4,w/n*.95),(.12,.42),tone)
    ln(s,[(x-w*1.1,y-h*.34,.15),(x-w*.98,y-h*.1,.8),(x-w*.6,y+h*.02,1),(x,y+h*.04,1),(x+w*.6,y+h*.02,1),(x+w*.98,y-h*.1,.8),(x+w*1.1,y-h*.34,.15)],max(2,h*.15),.05,tone)
    ln(s,[(x-w*a*1.12,y-h*1.2,.3),(x-w*a*.94,y-h*1.02,1),(x,y-h*.98,.9),(x+w*a*.94,y-h*1.02,1),(x+w*a*1.12,y-h*1.2,.3)],max(2.2,h*.19),.05,tone)
def house(s,x,y,w,h,wall,tone=.95,col=None,red=False,bays=3,tiers=1,lit=False,base=True):
    """Walls and pillars under a roof; y is the ground."""
    top=y-wall
    for t in range(tiers):
        k=1-.17*t;W=w*k;hh=h*(1-.1*t);wl=wall*(1 if t==0 else .55);yb=y if t==0 else top+hh*.1;top=yb-wl;ww=W*.8;p=[(x-ww,yb),(x+ww,yb),(x+ww,top),(x-ww,top)];bare(s,p,3);fill(s,p,.1,.8)
        for i in range(bays):
            a=x-ww+(2*ww)*(i+.16)/bays;b=x-ww+(2*ww)*(i+.84)/bays;c=top+wl*.24;door=i==bays//2 and t==0;d=yb if door else yb-wl*.3;q=[(a,c),(b,c),(b,d),(a,d)]
            if lit: fill(s,q,0,0,GAMBOGE,.85)
            fill(s,q,.18 if lit else .62 if door else .34,.5)
            if W>70:
                for v in np.linspace(a,b,5)[1:-1]: ln(s,[(v,c),(v,d)],max(1,W*.008),.2,.6)
                ln(s,[(a,(c+d)/2),(b,(c+d)/2)],max(1,W*.008),.2,.5)
        for i in range(bays+1): X=x-ww+2*ww*i/bays;ln(s,[(X,top),(X,yb)],max(2,W*.035),.05,.95,'R' if red else 'D')
        roof(s,x,top,W,hh,tone,col);top-=hh*.98;w_=W
    if base:
        for i in range(3): ln(s,[(x-w*(.9+i*.05),y+i*max(3,h*.07),.6),(x,y+2+i*max(3,h*.07),1),(x+w*(.9+i*.05),y+i*max(3,h*.07),.5)],max(2,h*.07),(.1,.5),.8)
def hut(s,x,y,w,smoke=False,col=OCHRE):
    """A thatched cottage."""
    h=w*.62;p=[(x-w*.72,y),(x+w*.72,y),(x+w*.72,y-w*.5),(x-w*.72,y-w*.5)];bare(s,p,3);fill(s,p,.12,.7);fill(s,[(x-w*.16,y),(x+w*.16,y),(x+w*.16,y-w*.36),(x-w*.16,y-w*.36)],.7);fill(s,[(x+w*.32,y-w*.16),(x+w*.56,y-w*.16),(x+w*.56,y-w*.36),(x+w*.32,y-w*.36)],.45)
    q=[(x-w*1.05,y-w*.4),(x-w*.5,y-w*.5-h),(x+w*.5,y-w*.5-h),(x+w*1.05,y-w*.4)];bare(s,q,3);fill(s,q,.12,.6,col,.8)
    for i in range(int(w*.55)): t=s.r.uniform(-1,1);v=s.r.uniform(0,.5);a=(x+t*w*(.5+.5*v),y-w*.5-h*(1-v));e=min(1,v+s.r.uniform(.3,.6));ln(s,[(*a,1),(x+t*w*(.5+.55*e),y-w*.5-h*(1-e)+w*.1*e,.3)],max(1.3,w*.03),(.1,.5),s.r.uniform(.4,.95))
    ln(s,[(x-w*.56,y-w*.5-h*.97,.6),(x,y-w*.52-h,1),(x+w*.56,y-w*.5-h*.97,.6)],w*.13,.15);ln(s,[(x-w*1.08,y-w*.38,.5),(x,y-w*.44,1),(x+w*1.08,y-w*.38,.4)],w*.07,(.2,.5))
    if smoke:
        for i in range(3): ln(s,[(x+w*.4,y-w*.6-h,.2),(x+w*(.5+.1*i),y-w*1.1-h,.7),(x+w*(.2+.3*i),y-w*1.7-h,1),(x+w*(.7+.4*i),y-w*2.4-h,.3)],w*.26,.35,.16,water=.4)
def lantern(s,x,y,z,cord=1.):
    ln(s,[(x,y-z*(1+cord)),(x,y-z*.8)],max(1.5,z*.07),0);th=np.linspace(0,6.283,40);p=np.c_[x+np.cos(th)*z*.82,y+np.sin(th)*z];m=poly(s,p);s.lift(np.clip(blur(m,4)*1.2,0,1));g=np.hypot((s.X-x)/(z*.82),(s.Y-y)/z);s.lay(m*np.clip(.55+.5*g,0,1)*(.8+.3*s.tex(50,3)),'R')
    for t in (-.45,0,.45): ln(s,[(x+t*z*.35,y-z*.95),(x+t*z*1.55,y),(x+t*z*.35,y+z*.95)],max(1,z*.045),.1,.45)
    for q in (-1,1): ln(s,[(x-z*.4,y+q*z*.98),(x+z*.4,y+q*z*.98)],z*.2,0)
    for i in range(5): ln(s,[(x+(i-2)*z*.08,y+z*1.05,1),(x+(i-2)*z*.14,y+z*1.75,.3)],max(1.4,z*.07),.1,.95,'R')
def pine(s,x,y,h,lean=0.,tone=.97):
    """A pine near by: bent trunk, flat pads of needles."""
    r=s.r;P=[(x,y,1.2),(x+lean*h*.3+r.normal(0,.02)*h,y-h*.3,1),(x+lean*h*.45-h*.05,y-h*.6,.75),(x+lean*h,y-h*.95,.3)];ln(s,P,h*.1,.42,tone,side=-.2);q=path(P,12)
    for j,f in enumerate(np.linspace(.4,1,9)):
        a=q[min(len(q)-1,int(f*(len(q)-1)))];d=(-1)**j;l=h*(.42-.27*(f-.4)/.6)*r.uniform(.75,1.15);e=(a[0]+d*l,a[1]+r.normal(-.02,.03)*h)
        if f<.98: ln(s,[(a[0],a[1],1),((a[0]+e[0])/2,a[1]+h*.03,.8),(*e,.4)],h*.028,.15,tone)
        for t in np.linspace(.3,1,4) if f<.98 else (0,):
            X,Y=a[0]+d*l*t,a[1]+(e[1]-a[1])*t-h*.012;w=h*r.uniform(.07,.115)
            for i in range(26): an=np.pi*(1.02+.96*i/25)+r.normal(0,.05);ln(s,[(X,Y+h*.012,1),(X+np.cos(an)*w,Y+np.sin(an)*w*.62,.25)],max(1.4,h*.0075),.05,r.uniform(.5,1)*tone)
def bamboo(s,x,y,h,lean=.05,tone=.95,wide=None,leaves=16,col=None):
    r=s.r;w=wide or h*.03;n=7;p=[(x+lean*h*(i/n)**1.6,y-h*i/n) for i in range(n+1)]
    for a,b in zip(p,p[1:]):
        d=(b[0]-a[0],b[1]-a[1]);ln(s,[(a[0]+d[0]*.03,a[1]+d[1]*.03,1.1),(a[0]+d[0]*.5,a[1]+d[1]*.5,.85),(a[0]+d[0]*.95,a[1]+d[1]*.95,1.1)],w,.25,tone*.8,side=.45,water=.18);ln(s,[(b[0]-w*.6,b[1]+w*.12),(b[0]+w*.6,b[1]+w*.12)],max(1.5,w*.18),0,tone)
    for i in range(leaves):
        a=p[r.integers(2,n+1)];d=r.choice([-1,1]);bx,by=a[0]+d*r.uniform(.02,.16)*h,a[1]+r.uniform(-.06,.04)*h;ln(s,[(*a,1),(bx,by,.4)],max(1.4,w*.13),.1,tone)
        for k in range(r.integers(3,6)): an=r.uniform(.15,1.35)*(1 if d>0 else 1)+(0 if d>0 else np.pi-1.5);l=h*r.uniform(.07,.15);pts=[(bx,by,.2),(bx+np.cos(an)*l*.4,by+np.sin(an)*l*.4,1),(bx+np.cos(an)*l,by+np.sin(an)*l,.05)];ln(s,pts,l*.2,.06,tone*r.uniform(.55,1))
    if col: m=np.exp(-((s.X-x-lean*h*.6)/(h*.2))**2-((s.Y-y+h*.6)/(h*.33))**2);tint(s,m*step(.05,.4,blur(s.D,3)),col,.7)
def blots(s,x,y,w,h,n,z,tone=.9,into='D',v=.35,col=None):
    """Foliage: wet dabs, thick in the middle."""
    r=s.r
    for i in range(n):
        X,Y=x+r.normal(0,.42)*w,y+r.normal(0,.42)*h;q=z*r.uniform(.6,1.4);an=r.uniform(-.5,.5);ln(s,[(X-np.cos(an)*q,Y-np.sin(an)*q,.35),(X,Y-q*.1,1),(X+np.cos(an)*q,Y+np.sin(an)*q,.25)],q*1.05,.08,tone*r.uniform(1-v*1.6,1),into)
    if col: tint(s,np.exp(-((s.X-x)/w)**2-((s.Y-y)/h)**2)*step(.08,.4,blur(s.D,3)),col,.7)
def tree(s,x,y,h,dab=130,into='D',lean=.05,tone=.9,col=None,wide=.09):
    r=s.r;T=(x+lean*h,y-h*.55);ln(s,[(x,y,1.3),(x+lean*h*.2-h*.03,y-h*.28,.9),(*T,.6)],h*wide,.35,.97,side=.2)
    for i in range(7): a=-1.57+(i-3)*.36+r.normal(0,.1);l=h*r.uniform(.24,.4);e=(T[0]+np.cos(a)*l,T[1]+np.sin(a)*l);b=(x+lean*h*.7,y-h*r.uniform(.36,.56));ln(s,[(*b,1),((b[0]+e[0])/2+r.normal(0,.03)*h,(b[1]+e[1])/2,.7),(*e,.2)],h*.035,.15,.95);blots(s,e[0],e[1],h*.17,h*.12,dab//7,h*.024,tone,into,.4)
    if col: tint(s,np.exp(-((s.X-T[0])/(h*.42))**2-((s.Y-T[1]+h*.2)/(h*.3))**2)*step(.08,.4,blur(s.D,3)),col,.7)
def willow(s,x,y,h,n=60,tone=.85,d=1,col=GREEN):
    r=s.r;P=[(x,y,1.3),(x+d*h*.06,y-h*.35,1),(x+d*h*.02,y-h*.62,.8),(x+d*h*.16,y-h*.88,.4)];ln(s,P,h*.1,.4,.97,side=.2);tips=[]
    for i in range(8): a=(x+d*h*.04,y-h*r.uniform(.5,.75));e=(x+r.uniform(-.38,.5)*h*d,y-h*r.uniform(.82,1.02));ln(s,[(*a,1),((a[0]+e[0])/2,(a[1]+e[1])/2-h*.05,.6),(*e,.2)],h*.03,.15);tips+=[e,((a[0]+e[0])/2,(a[1]+e[1])/2-h*.04)]
    for i in range(n):
        a=tips[r.integers(len(tips))];l=h*r.uniform(.25,.62);w=r.normal(.03,.05)*h;X=a[0]+r.normal(0,.03)*h;q=[(X,a[1],.8),(X+w*.8,a[1]+l*.4,.8),(X+w,a[1]+l,.2)];ln(s,q,max(1.6,h*.004),.2,tone*r.uniform(.5,1));c=path(q,7)
        for u in c[2::2]: g=r.choice([-1,1]);ln(s,[(u[0],u[1],.6),(u[0]+g*h*.008,u[1]+h*.014,1),(u[0]+g*h*.012,u[1]+h*.034,.1)],max(2,h*.008),.05,tone*r.uniform(.4,1))
    if col: tint(s,np.exp(-((s.X-x-d*h*.06)/(h*.42))**2-((s.Y-y+h*.6)/(h*.36))**2)*step(.03,.3,blur(s.D,4)),col,.7)
def boulder(s,x,y,w,h,tone=.9):
    n=9;P=[(x-w,y)]+[(x-w+2*w*(i+.5)/n,y-h*(1-abs((i+.5)/n*2-1)**2.4)*s.r.uniform(.75,1.1)) for i in range(n)]+[(x+w,y)];bare(s,P,2);m=s.warp(poly(s,P),5,30);n1=s.tex(110,5);g=np.clip((s.X-x)/w*.5+.5,0,1);s.lay(m*tone*np.clip(.12+.75*step(.25,1,g+(n1-.5)*.9),0,1))
    ln(s,[(*p,.6+.5*(i%2)) for i,p in enumerate(P)],max(3,h*.07),(.1,.45),tone)
    for i in range(6): a=P[s.r.integers(2,n)];ln(s,[(*a,1),(a[0]+s.r.normal(0,.1)*w,a[1]+h*.25,.8),(a[0]+s.r.normal(.05,.14)*w,a[1]+h*.55,.2)],max(3,h*.08),(.3,.8),tone*.8)
def reeds(s,x,y,h,n=14,spread=.5,tone=.9):
    r=s.r
    for i in range(n): X=x+r.normal(0,spread)*h*.5;l=h*r.uniform(.5,1.1);d=r.normal(.12,.2)*h;ln(s,[(X,y,.8),(X+d*.35,y-l*.6,.8),(X+d,y-l,.1)],max(2,h*.02),.1,tone*r.uniform(.5,1))
def ripples(s,y0,y1,x0,x1,n,tone=.6,big=1.):
    r=s.r
    for i in range(n): t=r.random();Y=y0+(y1-y0)*t;l=(30+170*t)*big*r.uniform(.5,1.2);X=r.uniform(x0,x1-l*.5);ln(s,[(X,Y,.1),(X+l*.3,Y+r.normal(0,2+4*t),1),(X+l*.65,Y+r.normal(0,2+4*t),.8),(X+l,Y,.05)],2+7*t*big,(.25,.75),tone*r.uniform(.5,1))
def flag(s,x,y,h,d=1,red=True,ch=None,font=None):
    ln(s,[(x,y),(x,y-h)],h*.018,.05);p=[(x,y-h*.97,.9),(x+d*h*.2,y-h*.99,1),(x+d*h*.38,y-h*.9,1),(x+d*h*.6,y-h*.95,.5)];ln(s,p,h*.24,(.0,.5),.95,'R' if red else 'D')
def walker(s,x,y,h,hat=True,col=None,staff=False):
    """A traveller far off: four touches of the brush."""
    ln(s,[(x,y-h*.78,.55),(x+h*.03,y-h*.45,.9),(x-h*.02,y-h*.02,1.15)],h*.34,(.0,.35),.9,side=.3,water=.1)
    if hat: ln(s,[(x-h*.24,y-h*.76,.2),(x,y-h*.95,1),(x+h*.24,y-h*.76,.2)],h*.2,.05,.97)
    else: s.lay(disc(s,x,y-h*.88,h*.1)*.95)
    if staff: ln(s,[(x+h*.26,y-h*1.02),(x+h*.2,y)],max(2,h*.035),.1)
def fish(s,x,y,z,an=0.,red=False):
    c,n=np.cos(an),np.sin(an);T=lambda u,v,p:(x+(c*u-n*v)*z,y+(n*u+c*v)*z,p);k='R' if red else 'D';ln(s,[T(-.95,.02,.15),T(-.55,-.12,.8),T(0,-.06,1),T(.6,.1,.5),T(.95,.02,.2)],z*.5,(.0,.4),.95,k,side=.3,water=.1)
    for q in (-.34,.3): ln(s,[T(.8,.03,.3),T(1.15,q*.6,1),T(1.5,q*1.5,.1)],z*.2,(.1,.7),.9,k)
    for q in (-1,1): ln(s,[T(-.35,q*.12,.4),T(-.15,q*.4,1),T(.12,q*.52,.1)],z*.14,(.1,.7),.75,k)
def crane(s,x,y,z,d=1):
    """A crane standing: a white body closed by two strokes, black tail, long neck, red crown."""
    T=lambda u,v,p=1.:(x+d*u*z,y+v*z,p);b=[T(u,v)[:2] for u,v in ((-.62,.12),(-.3,-.14),(.1,-.2),(.36,-.1),(.3,.12),(0,.24),(-.35,.24))];bare(s,b,5);fill(s,b,.07,.9)
    ln(s,[T(-.55,.02,.3),T(-.2,-.17,1),T(.18,-.2,.8),T(.38,-.1,.3)],z*.05,.15,.8,water=.2);ln(s,[T(-.4,.24,.3),T(0,.26,1),T(.3,.12,.3)],z*.045,.3,.7)
    for i in range(7): ln(s,[T(-.2-.03*i,-.04+.035*i,.3),T(-.5-.03*i,.06+.04*i,1),T(-.86+.03*i,.26+.05*i,.05)],z*.13,(.05,.5),.97)
    ln(s,[T(.3,-.1,1.),T(.52,-.3,.8),T(.36,-.58,.7),T(.44,-.86,.7),T(.62,-.92,.8)],z*.085,(.05,.25),.97);ln(s,[T(.62,-.92,.9),T(1.,-.84,.05)],z*.055,.05,.9);ln(s,[T(.53,-.965,.8),T(.63,-.965,1)],z*.065,0,1,'R')
    for u in (-.02,.12): ln(s,[T(u,.22,.9),T(u+.02,.66,.8),T(u-.03,1.1,.8)],z*.034,.1,.95);ln(s,[T(u-.14,1.12,.3),T(u-.02,1.1,1),T(u+.16,1.12,.2)],z*.035,.1,.95)
def box(s,x0,y0,x1,y1,w,dry=.1,tone=.95):
    for a,b in (((x0,y0),(x1,y0)),((x1,y0),(x1,y1)),((x0,y1),(x1,y1)),((x0,y0),(x0,y1))): ln(s,[a,b],w,dry,tone)
def behind(s,x,y,r):
    """Sun and moon stand behind the hills, always (owner 2026-12-24: 「太陽一定是山後」): where to put one meant for x, y so that enough of it is seen over the crest, and what the hills leave of it."""
    c=getattr(s,"crest",None)
    if c is None: return x,y,1.
    g=cv2.GaussianBlur(c.reshape(1,-1).astype(F),(0,0),r*.4).ravel();best=min(range(int(max(r+20,x-280)),int(min(s.w-r-20,x+280)),10),key=lambda X:abs(X-x)+4*max(0,r+40-min(y,g[X]-r*.3)));y=min(y,float(g[best])-r*.3);return best,y,1-step(-2,3,s.Y-c[None,:])
def moon(s,x,y,r):
    x,y,seen=behind(s,x,y,r);m=disc(s,x,y,r)*seen;s.lay(np.clip(blur(m,r*.7)-m,0,1)*seen*.34*s.tex(150,4));s.D*=1-m*.95;tint(s,m,(196,226,240),.95)
def soften(s,thin=.45,lost=1.4,cell=130):
    """Last of all, water over the whole sheet: a thin hard line gives way more than a mass, and an edge is firm in one place and runs in another (owner 2026-12-24: 「直線太搶」, 「唔駛咁明確線條」)."""
    k=step(.3,.52,s.fbm(cell,4));e=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))
    for n in ('D','R'):
        d=getattr(s,n);body=blur(cv2.morphologyEx(d,cv2.MORPH_OPEN,e),1.2);line=np.clip(d-body,0,None);d=body+line*(1-thin*(1-.55*k));run=s.warp(blur(d,lost),3,12);setattr(s,n,(d*k+run*(1-k)).astype(F)) # it runs along the fibres, it does not go out of focus
    if hasattr(s,'words'): s.D=np.maximum(s.D,s.words) # what is written stays legible
    return s
