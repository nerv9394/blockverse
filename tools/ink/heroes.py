"""The player's own picture for a fight, by people and sex (owner 2026-12-26, to a flat coloured figure: 「人物圖太隨便，又沒了水墨風」): the manner of folk.py, one great figure without a landscape, standing on a dry sweep of the wide brush.
`python3 heroes.py` paints all twenty into public/ink/h-<people>-<m|f>.webp (colour on the left half, cover on the right); with names, only those. INK_OUT=/dir also leaves the paintings there."""
import sys,os
from ink import *
from folk import *
import folk
def feather(m,a,b,w,t=.9,dry=(.02,.75),col=None,sag=.03): m.b([(*a,.7),((a[0]+b[0])/2,(a[1]+b[1])/2+sag,1),(*b,.06)],w,t,dry,.35,.25,col=col)
def sweep(s,seed): # the ground: one wide dry stroke, and what flew off it
    r=np.random.default_rng(seed);y=1096;ln(s,[(110,y+26,.25),(330,y+4,1),(640,y+10,.9),(900,y-6,.7),(1040,y-22,.05)],96,(.3,1.),.62,side=.3,water=.5);ln(s,[(230,y+40,.2),(560,y+34,1),(880,y+22,.1)],40,(.1,.9),.5,water=.6)
    for _ in range(26): x=r.uniform(120,1040);z=r.exponential(3.4)+1.2;s.lay(blur(disc(s,x,y+r.normal(4,30),min(z,11)),.8)*r.uniform(.4,.95))
def behind(s,L,w=210,t=.3): ln(s,L,w,(.35,1.05),t,side=.4,water=.6) # a pale sweep of the brush behind him, that he may stand out of something
def scabbard(m,a,b,grip=.13):
    s=m.s;a,b=np.array(m(*a)),np.array(m(*b));v=(a-b)/np.hypot(*(a-b));n=np.array([-v[1],v[0]]);z=m.h;ln(s,[(*a,.9),(*((a+b)/2+n*3),1),(*b,.75)],z*.026,(.0,.18),.98);g=a+v*z*.012;ln(s,[(*(g-n*z*.03),.7),(*(g+n*z*.03),.7)],z*.014,0,.98);ln(s,[(*(g+v*z*.01),.9),(*(g+v*z*grip),1)],z*.02,(.0,.3),.95);e=g+v*z*(grip+.012);s.lay(disc(s,*e,z*.014)*.96)
    tassel(s,e[0],e[1]+4,z*.07,18,-.6*m.d,'R');k=(a*.75+b*.25);ln(s,[(*(k-n*z*.018),1),(*(k+n*z*.018),1)],z*.012,0,.3)
def strands(m,n,u,v,ln_=.34,wind=.2,w=.02,t=.95,grey=False):
    r=m.s.r
    for _ in range(n): a=u+r.normal(0,.012);k=r.uniform(.7,1.1);m.b([(a,v+r.normal(0,.01),.8),(a-wind*.35*k,v-ln_*.3*k,1),(a-wind*.8*k,v-ln_*.55*k+.02,.7),(a-wind*1.25*k,v-ln_*.7*k+r.normal(.02,.03),.04)],w*r.uniform(.5,1.1),t*(.35 if grey else 1),(.0,.75),.1,.1)
def man(seed,col,sash,a=.5,w=1.,h=900,x=560,female=False,tail=True,coat='D',lo=.07,hi=.97,back=None,look=None,knot=True,grey=False,skirt=1.05,headz=.05,after=None,sword=True,sleeves=True,ribbon_=True):
    s=Sheet(W,H,seed);r=s.r;behind(s,[(180,300,.1),(420,200,.8),(720,300,1),(900,560,.7),(960,800,.05)]);m=Man(s,x,1098,h,1,col,a,sash);sweep(s,seed)
    back and back(m)
    if not female: feet(m,.05,-.06,.055)
    if tail: # the skirt of the coat thrown back by the wind
        cloth(m,[(-.05,.52),(-.12,.46),(-.22,.4),(-.32,.41),(-.41,.35),(-.31,.32),(-.24,.27),(-.13,.3),(-.06,.4)],.1,.72,-1,.7,run=(1,.35))
        m.b([(-.12,.42,.3),(-.26,.37,1),(-.43,.36,.05)],.02,.8,(.2,.95),.2,.2)
    body(m,lo,hi,.012,w*(.9 if female else 1.),(1.22 if female else skirt),coat)
    if female: m.b([(-.02,.5,.3),(-.05,.3,1),(-.12,.08,.1)],.014,.8,(.1,.8),0);m.b([(.03,.5,.3),(.07,.28,1),(.09,.07,.1)],.012,.6,(.1,.9),0)
    if sleeves:
        sleeve(m,[(.06*w,.79,.08),(.13*w,.68,.1),(.215*w,.7,.13)],.06,.5);sleeve(m,[(-.055*w,.795,.095),(-.1*w,.665,.115),(-.0*w,.575,.13)],.2,.97,True,.4)
    if sword: scabbard(m,(.12*w,.6),(-.34*w,.36))
    if ribbon_: bow(m,-.07*w,.53,'D',1.5,1.5)
    look(m) if look else m.head(.014,.895,headz,knot,grey)
    if female and not look: ladyhair(m)
    if not female and not look: m.b([(-.02,.965,.6),(-.09,.945,1),(-.17,.965,.8),(-.3,.91,.04)],.014,.97,(.0,.7),0,.05,col=sash);strands(m,3,-.03,.93,.2,.14,.014)
    after and after(m);return end(s,.35,1190,.25)
def ladyhair(m,t=.97,grey=False): strands(m,9,-.03,.91,.5,.2,.024,t,grey);bun(m,0,.895);m.b([(-.03,.95,.5),(-.11,.93,1),(-.2,.96,.7),(-.33,.92,.04)],.013,.95,(.0,.7),0,.05,col=m.sash)
def head_(m,**k): m.head(.014,.895,.05,**k)
ALL={}
def hero(f): ALL[f.__name__.strip('_')]=f;return f
@hero
def human(f): return man(7101+f,YAN if f else DIAN,ZI if f else QING,.45,female=f)
@hero
def hill_(f):
    def fur(m): 
        r=m.s.r
        for i in range(70): u=r.uniform(-.13,.13)*1.1;v=.8-abs(u)*.35+r.normal(0,.014);m.b([(u,v,.8),(u+u*.35+r.normal(0,.01),v-.06,.05)],.013,r.uniform(.6,.97),(.0,.7),0)
        strands(m,12,-.02,.93,.2,.1,.02);[m.b([(-.02+i*.012,.95,.8),(-.05+i*.02,1.0+r.normal(0,.01),.05)],.02,.95,(.0,.6),0) for i in range(5)]
        if not f: [m.b([(.045,.865,.8),(.06+r.normal(0,.012),.81,.8),(.05+r.normal(0,.02),.745,.04)],.012,.9,(.0,.7),0) for _ in range(12)]
    return man(7111+f,OCHRE,STRAW,.62,1.12 if f else 1.3,female=f,after=fur,look=lambda m:head_(m,knot=False),tail=False)
@hero
def sylvan(f):
    def mantle(m):
        r=m.s.r
        for i in range(150): k=r.uniform(0,1);u=(r.uniform(-.1,.1))*(1+k*.5)-.03*k;v=.83-.3*k-abs(u)*.4;a=r.uniform(-.6,.6);m.b([(u,v,.2),(u-.012+a*.01,v-.02,1),(u-.02+a*.02,v-.045,.05)],.018,r.uniform(.4,.95),(.0,.5),.2,.2,col=LU if r.random()<.75 else None)
        ladyhair(m) if f else strands(m,7,-.03,.92,.32,.18,.018)
        for a,b in (((-.02,.95),(-.1,1.02)),((.0,.955),(-.03,1.05)),((.025,.95),(.05,1.03)),((-.035,.93),(-.13,.96))): feather(m,a,b,.026,.85,(.0,.5),LU,.01)
    return man(7121+f,LU,OCHRE,.62,.94,female=f,after=mantle,look=lambda m:head_(m,knot=not f))
@hero
def yumin(f):
    def wings(m):
        for far in (1,0):
            for i in range(13): 
                g=np.radians(108+i*8.2+far*13);l=(.62-.024*i)*(1-.12*far);o=(-.05+far*.03,.76-far*.01);feather(m,o,(o[0]+np.cos(g)*l,o[1]+np.sin(g)*l*.88),.052-.0012*i,.42 if far else .9-.02*i,(.02,.85),None,.05)
            for i in range(9): g=np.radians(112+i*10);l=.27;feather(m,(-.05,.76),(-.05+np.cos(g)*l,.76+np.sin(g)*l*.85),.045,.5+.4*(1-far),(.0,.6),None,.04)
    return man(7131+f,DIAN if not f else QING,LU,.35,.9,female=f,back=wings,tail=False,h=800)
@hero
def jiaoren(f):
    def sea(m):
        s=m.s
        for i in range(8): y=1050+i*13;x=560+(-1)**i*40;L=[(x-330+i*22,y,.05),(x-160,y-26-i%3*8,1),(x,y+4,.7),(x+170,y-22,1),(x+340-i*16,y+6,.05)];ln(s,L,20,(.1,.9),.6,water=.5);tint(s,ribbon(s,L,26),QING,.5)
        for g in (200,222,246): a=np.radians(g);feather(m,(-.1,.24),(-.1+np.cos(a)*.36,.27+np.sin(a)*.22),.075,.7,(.05,.9),QING,.02)
    def fins(m):
        strands(m,14,-.03,.93,.62,.26,.024)
        for v,k in ((.915,.1),(.9,.115),(.885,.095)): feather(m,(-.005,v),(-.005-k,v+.035),.018,.55,(.0,.6),QING,.0)
        [m.s.lay(blur(disc(m.s,*m(u,v),z),1)*.0+0) for u,v,z in ()]
    return man(7141+f,QING,DIAN,.7,.95,female=f,back=sea,after=fins,look=lambda m:head_(m,knot=False),skirt=1.15)
@hero
def longbo(f):
    def far(m):
        s=m.s;s.lay(hill(s,ridge(s,930,130,150),.34,130,2.4,.6)*step(1190,1040,s.Y));mist(s,1050,40,.8);birds(s,330,560,7,8);birds(s,860,480,5,7)
    def pines(m):
        s=m.s;[loosepine(s,x,y,z) for x,y,z in ((250,1100,92),(310,1112,66),(860,1090,80),(925,1100,58),(800,1110,46))]
    return man(7151+f,ZI if f else DIAN,STRAW,.5,1.22,h=1000,female=f,back=far,after=pines,headz=.043,look=lambda m:(m.head(.014,.893,.043),strands(m,4,-.03,.92,.2,.14,.014),f and ladyhair(m)))
def loosepine(s,x,y,z):
    ln(s,[(x,y,1),(x+4,y-z*.5,.8),(x+2,y-z,.3)],5,(.0,.4),.9)
    for i in range(6): k=1-i/6.5;ln(s,[(x-z*.36*k,y-z*(.3+i*.12)+4,.1),(x,y-z*(.36+i*.12),1),(x+z*.34*k,y-z*(.3+i*.12)+5,.1)],9*k+3,(.05,.7),.88)
@hero
def junzi(f):
    def cap_(m):
        m.head(.014,.893,.05,False);c=m(.0,.955);z=m.h/500
        if f: ladyhair(m)
        else: m.s.lay(blur(poly(m.s,[(c[0]-22*z,c[1]+15*z),(c[0]-19*z,c[1]-26*z),(c[0]+15*z,c[1]-31*z),(c[0]+24*z,c[1]+9*z)]),1.5)*.96);[m.b([(-.03,.95,.6),(-.1-g*.03,.9,1),(-.17-g*.06,.8-g*.05,.7),(-.27-g*.04,.74-g*.08,.05)],.018,.9,(.0,.6),0) for g in (0,1)]
    def jade(m): m.b([(.03,.53,.7),(.045,.44,1),(.05,.37,.6)],.008,.9,(.0,.3),0,col=LU);c=m(.05,.355);an=np.linspace(0,6.4,14);ln(m.s,[(c[0]+np.cos(t)*13,c[1]+np.sin(t)*13,1) for t in an],8,0,.3);tint(m.s,blur(disc(m.s,*c,18),1),LU,.9);tassel(m.s,c[0],c[1]+16,44,12)
    return man(7161+f,YAN if f else QING,LU,.3,1.,lo=.03,hi=.62,female=f,look=cap_,after=jade,tail=False,skirt=1.25)
@hero
def qingqiu(f):
    def tails(m):
        s=m.s
        r=s.r
        for i in range(4): # each a brush full of hairs, thin at the root, full, and white at the tip
            g=np.radians(150+i*22);n=np.array([-np.sin(g),np.cos(g)]);v=np.array([np.cos(g),np.sin(g)]);l=.5-.03*abs(i-1.5);o=np.array([-.05,.46])
            for k in range(46):
                q=r.uniform(-1,1);a=o+v*l*r.uniform(.02,.5);b=a+v*l*r.uniform(.25,.42);wide=lambda p:.085*np.sin(np.pi*np.clip(np.dot(p-o,v)/l,0,1)**.8);A=a+n*(q*wide(a)+.03*np.dot(a-o,v)/l);B=b+n*(q*wide(b)*.9+.12*(np.dot(b-o,v)/l)**2);C=(A+B)/2+n*q*.012
                m.b([(*A,.5),(*C,1),(*B,.04)],.026,r.uniform(.25,.75),(.05,.95),.2,.3,col=OCHRE if np.dot(b-o,v)<l*.8 and r.random()<.75 else None)
    def ears(m):
        ladyhair(m) if f else strands(m,6,-.03,.92,.34,.18,.018)
        for u,l in ((-.035,-.012),(.03,.014)): p=[m(u-.024,.93),m(u+l,1.022),m(u+.024,.935)];q=roll(m.s,p,1.4);m.s.lift(q);m.s.lay(q*.93);p=[m(u-.008,.945),m(u+l*.9,.998),m(u+.012,.946)];q=roll(m.s,p,1.4);m.s.lift(q*.8);tint(m.s,q,(110,130,220),.7)
    return man(7171+f,YAN if f else OCHRE,DIAN,.5,.94,female=f,back=tails,look=lambda m:head_(m,knot=False),after=ears,tail=False)
@hero
def jiuli(f):
    def axe(m):
        s=m.s;pole(m,(.25,.02),(.25,1.02),18);p=[m(.25,1.0),m(.34,1.055),m(.405,.95),m(.385,.83),m(.33,.76),m(.25,.85)];q=roll(s,p,2);s.lift(q);s.lay(q*(.25+.7*s.fbm(50,4)));ln(s,[(*m(.34,1.055),.4),(*m(.405,.95),1),(*m(.33,.76),.4)],9,(.0,.4),.95);tassel(s,*m(.25,.8),60,16,-.5,'R')
    def horns(m):
        if f: ladyhair(m)
        else: strands(m,8,-.03,.92,.3,.14,.02)
        m.b([(-.055,.935,.7),(.0,.965,1),(.058,.925,.6)],.034,.95,(.0,.4),0,col=OCHRE)
        for g in (-1,1): m.b([(g*.035,.955,1),(g*.105,.975,.9),(g*.135,1.045,.6),(g*.1,1.1,.05)],.034,.95,(.0,.5),.3,.1)
    return man(7181+f,OCHRE if not f else YAN,DIAN,.45,1.1 if f else 1.2,female=f,after=horns,back=axe,look=lambda m:head_(m,knot=False),sword=False,h=860)
@hero
def busimin(f):
    def staff(m):
        s=m.s;ln(s,[(*m(.25,.0),1),(*m(.235,.4),.8),(*m(.262,.75),.9),(*m(.23,.98),.8),(*m(.3,1.06),.5),(*m(.34,1.02),.2)],22,(.0,.6),.95)
        for u,v,l in ((.3,1.05,.09),(.24,.95,.08),(.32,1.0,.07)): [feather(m,(u,v),(u+np.cos(a)*l,v+np.sin(a)*l),.022,.7,(.0,.5),LU,.0) for a in (.2,1.1,2.1)]
    def hair(m):
        s=m.s;c=m(.03,.885);q=np.clip(blur(disc(s,c[0]+6,c[1]+6,38),6),0,1);skin=np.exp(-((s.X-c[0]-14)/34)**2-((s.Y-c[1]-4)/44)**2);s.lay(skin*.5);strands(m,16,-.03,.93,.5,.2,.022,.95,True)
        if f: m.b([(-.04,.945,.5),(-.012,.985,1.1),(.022,.963,.6)],.05,.4,(.0,.5),0)
        else: [m.b([(.045,.865,.8),(.065+s.r.normal(0,.01),.79,.9),(.045+s.r.normal(0,.02),.66,.04)],.011,.35,(.1,.9),0) for _ in range(14)]
    return man(7191+f,DIAN if f else STRAW,OCHRE,.5,.98,female=f,back=staff,after=hair,look=lambda m:head_(m,knot=not f,grey=True),sword=False)
def save(s,n):
    t='/tmp/ink-pictures';os.makedirs(t,exist_ok=True);f=f'{t}/h-{n}.png';alpha(s,f,edge=False);o=cv2.imread(f,cv2.IMREAD_UNCHANGED);v=o.astype(F);v[...,:3]*=v[...,3:]/255;v=cv2.resize(v,(504,540),interpolation=cv2.INTER_AREA);A=v[...,3:]/255;c=np.where(A>.04,v[...,:3]/np.maximum(A,.04),(25,25,24)).astype(F);c=cv2.GaussianBlur(c,(0,0),.7)
    cv2.imwrite(os.path.join(os.path.dirname(os.path.abspath(__file__)),f'../../public/ink/h-{n}.webp'),np.clip(np.hstack([c,np.repeat(A*255,3,2)]),0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,64])
if __name__=='__main__':
    for n,f in ALL.items():
        for g in (0,1):
            k=f"{n}-{'mf'[g]}"
            if len(sys.argv)<2 or n in sys.argv[1:] or k in sys.argv[1:]: save(f(bool(g)),k);print(k,flush=True)
    import hashlib,glob,re # the pictures' number, as export.py makes it
    R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');z=hashlib.sha256();[z.update(open(f,'rb').read()) for f in sorted(glob.glob(R+'/public/ink/*.webp')) if 'veil' not in f];p=R+'/src/client/ink.ts';t=open(p).read();open(p,'w').write(re.sub(r'INK = "\w+"',f'INK = "{z.hexdigest()[:8]}"',t))
