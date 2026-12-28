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
def dashed(s,seed): # 潑墨 (owner 2026-12-28, with a picture of ink dashed on paper: 「裝備可以多啲呢類感覺，人物都係」): one great stroke flung round behind him, black and torn, blots where it struck, and drops along its way
    r=np.random.default_rng(seed+77);j=lambda k:r.normal(0,k)
    ln(s,[(430+j(12),1010,.15),(236+j(16),900,1.05),(150+j(16),700,1.2),(196+j(14),480,1.),(330+j(16),300,.75),(520+j(14),214,.12)],150,(.42,1.02),.96,side=.25,water=.25)
    ln(s,[(390+j(12),1040,.1),(250+j(14),950,.9),(196+j(12),800,1),(214,640,.7),(270,520,.05)],74,(.1,.95),.98,side=.3,water=.2)
    for x,y,z in ((250,948,46),(182,836,34),(330,1012,30),(214,560,20)): # where it struck
        x+=j(14);y+=j(14);a=r.uniform(0,6.28);q=disc(s,x,y,z);
        for _ in range(9): b=a+r.uniform(-1.5,1.5);d=z*r.uniform(.7,1.7);q=np.maximum(q,disc(s,x+np.cos(b)*d,y+np.sin(b)*d,z*r.uniform(.12,.5)))
        s.lay(np.clip(s.warp(blur(q,1.),z*.22,z*.9),0,1)*.97)
    for _ in range(150): # drops: long ones fly the way the brush went
        u=r.random();a=np.radians(118+150*u+j(9));R_=372+j(46)+70*r.random()**2;x=560+np.cos(a)*R_*1.02;y=640+np.sin(a)*R_*1.05;z=1.6+15*r.random()**4.6;t=a+np.pi/2+j(.35);l=z*r.uniform(1.,2.1) if z>4 else z
        if 20<x<1100 and 20<y<1180: s.lay(blur(poly(s,[(x+np.cos(t)*np.cos(v)*l*(1.15 if np.cos(v)<0 else .8)*q-np.sin(t)*np.sin(v)*z*.8*q*(.75 if np.cos(v)<0 else 1),y+np.sin(t)*np.cos(v)*l*(1.15 if np.cos(v)<0 else .8)*q+np.cos(t)*np.sin(v)*z*.8*q*(.75 if np.cos(v)<0 else 1)) for v,q in zip(np.linspace(0,6.1,16),r.uniform(.84,1.12,16))]),.8)*.96) if z>3 else s.lay(blur(disc(s,x,y,z),.6)*.92)
def scabbard(m,a,b,grip=.13):
    s=m.s;a,b=np.array(m(*a)),np.array(m(*b));v=(a-b)/np.hypot(*(a-b));n=np.array([-v[1],v[0]]);z=m.h;ln(s,[(*a,.9),(*((a+b)/2+n*3),1),(*b,.75)],z*.026,(.0,.18),.98);g=a+v*z*.012;ln(s,[(*(g-n*z*.03),.7),(*(g+n*z*.03),.7)],z*.014,0,.98);ln(s,[(*(g+v*z*.01),.9),(*(g+v*z*grip),1)],z*.02,(.0,.3),.95);e=g+v*z*(grip+.012);s.lay(disc(s,*e,z*.014)*.96)
    tassel(s,e[0],e[1]+4,z*.07,18,-.6*m.d,'R');k=(a*.75+b*.25);ln(s,[(*(k-n*z*.018),1),(*(k+n*z*.018),1)],z*.012,0,.3)
def strands(m,n,u,v,ln_=.34,wind=.2,w=.02,t=.95,grey=False):
    r=m.s.r
    for _ in range(n): a=u+r.normal(0,.012);k=r.uniform(.7,1.1);m.b([(a,v+r.normal(0,.01),.8),(a-wind*.35*k,v-ln_*.3*k,1),(a-wind*.8*k,v-ln_*.55*k+.02,.7),(a-wind*1.25*k,v-ln_*.7*k+r.normal(.02,.03),.04)],w*r.uniform(.5,1.1),t*(.35 if grey else 1),(.0,.75),.1,.1)
def man(seed,col,sash,a=.5,w=1.,h=900,x=560,female=False,tail=True,coat='D',lo=.07,hi=.97,back=None,look=None,knot=True,grey=False,skirt=1.05,headz=.05,after=None,sword=True,sleeves=True,ribbon_=True):
    s=Sheet(W,H,seed);r=s.r;behind(s,[(180,300,.1),(420,200,.8),(720,300,1),(900,560,.7),(960,800,.05)]);dashed(s,seed);m=Man(s,x,1098,h,1,col,a,sash);sweep(s,seed)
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
GOLD,TAWNY=(30,140,205),(70,124,176)
@hero
def dasheng(f): # 齊天大聖 (owner 2026-12-28: 「大聖應有大聖特殊裝束，一看就知」), dressed by the words of the old novel's third chapter: a crown with two long plumes, a coat of gold mail, shoes to walk the clouds in, and the staff
    def behind_(m):
        s=m.s # the cloud under him, the red cloak thrown back, the tail
        for i in range(5): x=300+i*130;ln(s,[(x-120,1112,.1),(x-50,1066-(i%2)*18,1),(x+40,1072,.9),(x+130,1110,.1)],58,(.2,1.),.3,side=.4,water=.7)
        q=cloth(m,[(.03,.83),(-.07,.84),(-.2,.72),(-.33,.62),(-.47,.6),(-.43,.5),(-.5,.42),(-.38,.36),(-.36,.24),(-.22,.3),(-.12,.4),(-.04,.6)],.2,.8,-1,.5,run=(1,.5));tint(s,q,(40,44,176),.9)
        m.b([(-.06,.42,.7),(-.2,.3,1),(-.36,.2,1),(-.47,.28,.9),(-.45,.4,.8),(-.37,.4,.5),(-.37,.34,.1)],.032,.9,(.05,.8),.1,.1,col=TAWNY)
    def mail(m):
        s=m.s;r=s.r
        for row in range(9):
            v=.8-row*.032
            for i in range(9):
                u=(i-4+(row%2)*.5)*.0195*(1.05-.03*row)+.004;c=m(u,v);z=m.h*.0125;ln(s,[(c[0]-z,c[1]-z*.5,.5),(c[0],c[1]+z*.9,1),(c[0]+z,c[1]-z*.5,.4)],4.4,(.0,.4),r.uniform(.55,.95))
        for k,(u0,u1) in enumerate(((-.085,-.03),(-.025,.035),(.04,.1))): # the skirt of the mail
            for row in range(5): v=.485-row*.036;m.b([(u0*.93*(1+row*.03),v,.5),((u0+u1)/2*(1+row*.03),v-.012,1),(u1*.88*(1+row*.03),v,.3)],.012,.85,(.0,.5),0,.1,col=GOLD)
        m.b([(-.035,.835,.7),(-.0,.82,1),(.045,.835,.6)],.03,.9,(.0,.4),0,col=(40,44,176))
        m.b([(-.08,.535,.7),(0,.52,1),(.09,.535,.7)],.03,.9,(.0,.4),0,col=(40,44,176))
    def staff(m):
        s=m.s;a,b=m(-.4,.99),m(.42,.6);a,b=np.array(a),np.array(b);ln(s,[(*a,1),(*((a+b)/2),1),(*b,1)],25,(.0,.35),.97);v=(b-a)/np.hypot(*(b-a))
        for p0,p1 in ((a,a+v*86),(b-v*86,b)): q=ribbon(s,[(*p0,1),(*p1,1)],28);s.lift(q*.95);tint(s,q,GOLD,1.);s.lay(q*.12);[ln(s,[(*(e-np.array([-v[1],v[0]])*16),1),(*(e+np.array([-v[1],v[0]])*16),1)],7,0,.95) for e in (p0,p1)]
    def look(m):
        s=m.s;r=s.r;m.head(.018,.892,.05,False)
        for i in range(80): g=r.uniform(-.6,3.9);u=.018+np.cos(g)*.034;v=.885+np.sin(g)*.034;m.b([(u,v,.9),(u+np.cos(g)*.026-.008,v+np.sin(g)*.026-.004,.04)],.011,r.uniform(.5,.95),(.0,.6),0,col=TAWNY) # fur all round the cheek
        c=m(.03,.888);q=np.clip(blur(disc(s,*c,19),2.4),0,1);s.lift(q);tint(s,q,(120,160,214),.95);s.lay(q*.05)
        m.b([(-.034,.925,.8),(.01,.945,1),(.062,.925,.7)],.024,.95,(.0,.2),0,col=GOLD);m.b([(-.005,.945,1),(.004,.985,.9),(.018,1.01,.1)],.036,.9,(.0,.3),0,col=GOLD);[m.b([(k*.03+.012,.94,.9),(k*.062+.01,.975,.5),(k*.066+.01,1.0,.04)],.02,.9,(.0,.3),0,col=GOLD) for k in (-1,1)]
        for k,(x,y,z) in enumerate(((-.2,1.2,-.5),(-.13,1.17,-.42))): # two long plumes, high over the head and down behind
            P=[(-.005+k*.03,.96,.9),(-.06+k*.03,1.12,1),(x,y,.95),(z*.72,1.12-k*.05,.8),(z,.93-k*.05,.1)];m.b(P,.017,.95,(.0,.5),0,.05,col=(46,50,170))
            q=path([(*m(*a[:2]),1) for a in P],16)[:,:2]
            for i in range(6,len(q)-2,2): t=q[i+1]-q[i];t=t/np.hypot(*t);n=np.array([-t[1],t[0]]);l=15*np.sin(np.pi*min(1,i/len(q)+.12))+4;[ln(s,[(*q[i],1),(*(q[i]+n*w*l-t*8),.05)],5,(.0,.6),.8) for w in (-1,1)]
    s=None
    return man(7201,GOLD,(40,44,176),.95,1.08,h=800,back=behind_,look=look,after=lambda m:(mail(m),staff(m)),sword=False,tail=False,ribbon_=False,skirt=.8)
RED,STEEL,WHITE=(40,44,176),(120,112,104),(214,220,224)
def scales(m,top,rows,col=None,w=.0195,per=9,t=(.5,.95)): # small scales, row over row, following the chest
    s=m.s;r=s.r
    for row in range(rows):
        v=top-row*.03
        for i in range(per): u=(i-(per-1)/2+(row%2)*.5)*w*(1.05-.03*row)+.004;c=m(u,v);z=m.h*.012;ln(s,[(c[0]-z,c[1]-z*.5,.5),(c[0],c[1]+z*.9,1),(c[0]+z,c[1]-z*.5,.4)],4.2,(.0,.4),r.uniform(*t))
def plates(m,col,rows=5,lo=.36): # the skirt of the coat of mail, three panels
    for u0,u1 in ((-.085,-.03),(-.025,.035),(.04,.09)):
        for row in range(rows): v=.485-row*(.485-lo)/rows;m.b([(u0*(1+row*.03),v,.5),((u0+u1)/2*(1+row*.03),v-.012,1),(u1*(1+row*.03),v,.3)],.012,.8,(.0,.5),0,.1,col=col)
def shoulder(m,col,trim): # a guard on the near shoulder, three leaves one over another
    for i in range(3): m.b([(-.035+i*.004,.83-i*.026,.5),(-.09-i*.006,.8-i*.028,1),(-.118-i*.004,.735-i*.028,.3)],.036,.92,(.0,.35),.2,.1,col=col)
    m.b([(-.02,.835,.5),(-.09,.82,1),(-.13,.74,.5)],.01,.9,(.0,.3),0,col=trim)
def cape(m,col,a=.9,L=None,lo=.15,hi=.75):
    q=cloth(m,L or [(.02,.84),(-.07,.845),(-.2,.75),(-.34,.68),(-.5,.66),(-.46,.55),(-.53,.45),(-.4,.38),(-.42,.24),(-.27,.27),(-.2,.16),(-.12,.32),(-.05,.6)],lo,hi,-1,.5,run=(1,.5));tint(m.s,q,col,a)
def plume(m,u,v,col,n=3):
    for i in range(n): m.b([(u,v,.7),(u-.05-.01*i,v+.085-.02*i,1),(u-.17-.02*i,v+.075-.045*i,.8),(u-.29+.03*i,v-.03-.05*i,.05)],.036-.006*i,.92,(.0,.55),.1,.05,col=col)
def helm(m,rim,col=None): # iron cap and a neck guard; the cheek of living skin under it
    m.head(.018,.892,.05,False);m.b([(-.04,.885,.8),(-.045,.86,1),(-.03,.835,.5)],.05,.92,(.0,.3),.1,.1,col=col);m.b([(-.04,.915,.9),(-.02,.96,1.25),(.03,.965,1.2),(.062,.92,.8)],.052,.97,(.0,.12),0,.05,col=col);m.b([(-.05,.908,.8),(.01,.927,1),(.07,.908,.7)],.017,.95,(.0,.2),0,col=rim);m.b([(.012,.985,1),(.016,1.02,.4)],.016,.95,(.0,.2),0,col=rim)
@hero
def dreamsword(f): # 夢: 三叉束髮冠, 黃金甲, 誅仙劍 (owner 2026-12-28: 「夢回的裝備太差，外觀不好看」)
    def look(m):
        m.head(.018,.892,.05,not f)
        ladyhair(m) if f else strands(m,6,-.03,.92,.34,.18,.018)
        m.b([(-.034,.932,.8),(.01,.95,1),(.062,.932,.7)],.02,.95,(.0,.2),0,col=GOLD)
        for a,b,h_ in ((-.026,-.05,1.005),(.012,.014,1.045),(.05,.078,1.0)): m.b([(a,.945,1),((a+b)/2,(.945+h_)/2,.8),(b,h_,.04)],.026,.95,(.0,.3),0,col=GOLD)
        c=m(.014,.95);q=disc(m.s,*c,5);tint(m.s,blur(q,.8),RED,1.)
        for i in (0,1): m.b([(-.04,.925,.6),(-.14,.95-i*.03,1),(-.24,.9-i*.03,.8),(-.38,.94-i*.06,.04)],.017,.9,(.0,.6),0,.05,col=RED)
    def after(m):
        scales(m,.79,9);plates(m,GOLD);shoulder(m,GOLD,RED);m.b([(-.08,.535,.7),(0,.52,1),(.09,.535,.7)],.03,.9,(.0,.4),0,col=RED);bow(m,-.07,.53,'D',1.4,1.4)
        s=m.s;a,b=np.array(m(.235,.68)),np.array(m(.44,1.02));v=(b-a)/np.hypot(*(b-a));n=np.array([-v[1],v[0]]) # the sword, drawn and raised, with a light along it
        for k in range(3): g=blur(ribbon(s,[(*(a+v*30),1),(*(b+v*10),.6)],46+30*k),14+8*k);tint(s,g*.5,GOLD,.5)
        ln(s,[(*(a+v*18),1),(*((a+b)/2),1),(*(b-v*20),.8),(*b,.05)],17,(.0,.2),.97);ln(s,[(*(a+v*30),.6),(*(b-v*30),.5)],4,(.0,.5),.0);ln(s,[(*(a+v*16-n*22),.7),(*(a+v*16+n*22),.7)],11,(.0,.2),.95);ln(s,[(*(a-v*34),.9),(*(a+v*12),1)],12,(.0,.3),.95);tassel(s,*(a-v*38),64,14,-.4,'R')
        sleeve(m,[(.05,.79,.08),(.14,.7,.1),(.225,.665,.12)],.06,.5)
    return man(7301+f,GOLD,RED,.9,1.02 if f else 1.1,h=830,female=f,back=lambda m:cape(m,RED),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.86)
@hero
def dreamblade(f): # 夢: 銀盔, 雁翎甲, 青龍偃月刀
    def look(m): helm(m,GOLD);plume(m,.01,1.0,RED);f and strands(m,7,-.03,.88,.44,.18,.02)
    def after(m):
        scales(m,.79,9,t=(.35,.8));plates(m,None);shoulder(m,None,GOLD);m.b([(-.08,.535,.7),(0,.52,1),(.09,.535,.7)],.03,.9,(.0,.4),0,col=LU);bow(m,-.07,.53,'D',1.4,1.4)
        s=m.s;x0,y0=m(.27,.0);x1,y1=m(.27,.93);ln(s,[(x0,y0,1),((x0+x1)/2,(y0+y1)/2,1),(x1,y1,1)],19,(.0,.3),.96)
        p=[(x1-13,y1+6),(x1+34,y1-34),(x1+66,y1-120),(x1+52,y1-222),(x1+16,y1-268),(x1+24,y1-190),(x1+8,y1-128),(x1-22,y1-104),(x1-6,y1-74)];q=roll(s,p,2);s.lift(q);s.lay(q*(.12+.62*s.fbm(46,4)));ln(s,[(x1+34,y1-34,.4),(x1+68,y1-120,1),(x1+54,y1-222,.8),(x1+16,y1-268,.2)],8,(.0,.4),.95)
        ln(s,[(x1-8,y1-10,.6),(x1+22,y1-62,1),(x1+12,y1-120,1),(x1+38,y1-170,.8),(x1+30,y1-218,.2)],14,(.0,.5),.35);tint(s,ribbon(s,[(x1-8,y1-10,.6),(x1+22,y1-62,1),(x1+12,y1-120,1),(x1+38,y1-170,.8),(x1+30,y1-218,.2)],20),LU,1.);ln(s,[(x1-20,y1+8,.8),(x1+22,y1+8,.8)],14,(.0,.2),.95);tassel(s,x1,y1+20,76,20,-.6,'R')
        sleeve(m,[(.05,.79,.08),(.15,.69,.1),(.258,.64,.12)],.06,.55)
    return man(7311+f,STEEL,LU,.75,1.04 if f else 1.16,h=770,female=f,back=lambda m:cape(m,LU,.85),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.86)
@hero
def dreamspear(f): # 夢: 四角盔, 長坂白袍, 火尖槍
    def look(m): helm(m,GOLD);plume(m,.01,1.0,RED);f and strands(m,7,-.03,.88,.44,.18,.02)
    def after(m):
        scales(m,.79,7,t=(.25,.55));shoulder(m,None,GOLD);m.b([(-.08,.535,.7),(0,.52,1),(.09,.535,.7)],.03,.9,(.0,.4),0,col=RED);bow(m,-.07,.53,'D',1.6,1.6)
        s=m.s;a,b=np.array(m(-.3,.36)),np.array(m(.46,.93));v=(b-a)/np.hypot(*(b-a));n=np.array([-v[1],v[0]]);ln(s,[(*a,.9),(*((a+b)/2),1),(*b,1)],17,(.0,.3),.96)
        for k in range(9): d=30+k*13;r=s.r;P=b+v*(d-40);t_=(P+n*r.uniform(-1,1)*10-v*20+np.array([-24-r.uniform(0,34),-46-r.uniform(0,40)]));ln(s,[(*P,.9),(*((P+t_)/2+n*8),1),(*t_,.04)],19,(.0,.6),.25);tint(s,ribbon(s,[(*P,.9),(*((P+t_)/2+n*8),1),(*t_,.04)],22),(38,96,214) if k%2 else (36,60,190),.95)
        q=roll(s,[tuple(b-n*13),tuple(b+v*44),tuple(b+v*118),tuple(b+v*44+n*0),tuple(b+n*13)],1.2);w=[tuple(b-n*2),tuple(b+v*40-n*21),tuple(b+v*122),tuple(b+v*40+n*21)];q=roll(s,w,1.4);s.lift(q);s.lay(q*.92);tassel(s,*(b-v*4),72,20,-.7,'R')
        sleeve(m,[(.05,.79,.08),(.13,.7,.1),(.2,.735,.12)],.06,.4)
    L=[(.02,.84),(-.07,.85),(-.22,.79),(-.38,.76),(-.55,.79),(-.52,.66),(-.58,.54),(-.45,.47),(-.46,.33),(-.3,.32),(-.2,.2),(-.12,.34),(-.05,.6)]
    return man(7321+f,WHITE,RED,.5,1.0 if f else 1.08,h=830,female=f,back=lambda m:cape(m,WHITE,.35,L,.05,.42),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.95)
def save(s,n):
    t='/tmp/ink-pictures';os.makedirs(t,exist_ok=True);f=f'{t}/h-{n}.png';alpha(s,f,edge=False);o=cv2.imread(f,cv2.IMREAD_UNCHANGED);v=o.astype(F);v[...,:3]*=v[...,3:]/255;v=cv2.resize(v,(504,540),interpolation=cv2.INTER_AREA);A=v[...,3:]/255;c=np.where(A>.04,v[...,:3]/np.maximum(A,.04),(25,25,24)).astype(F);c=cv2.GaussianBlur(c,(0,0),.7)
    cv2.imwrite(os.path.join(os.path.dirname(os.path.abspath(__file__)),f'../../public/ink/h-{n}.webp'),np.clip(np.hstack([c,np.repeat(A*255,3,2)]),0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,64])
if __name__=='__main__':
    for n,f in ALL.items():
        for g in (0,) if n=='dasheng' else (0,1):
            k=f"{n}-{'mf'[g]}"
            if len(sys.argv)<2 or n in sys.argv[1:] or k in sys.argv[1:]: save(f(bool(g)),k);print(k,flush=True)
    import hashlib,glob,re # the pictures' number, as export.py makes it
    R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');z=hashlib.sha256();[z.update(open(f,'rb').read()) for f in sorted(glob.glob(R+'/public/ink/*.webp')) if 'veil' not in f];p=R+'/src/client/ink.ts';t=open(p).read();open(p,'w').write(re.sub(r'INK = "\w+"',f'INK = "{z.hexdigest()[:8]}"',t))
