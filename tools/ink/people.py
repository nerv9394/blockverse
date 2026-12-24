"""The people: a flourish of the brush, and the one thing that tells who it is, painted finely. No faces (owner 2026-12-24: 「無必要畫表情」)."""
from places import *
def swirl(s,k=0,w=190,**o):
    """Six ways of throwing the ink behind a thing."""
    q=lambda l:[[110+a*900,130+c*900,p] for a,c,p in l];S=[
     [[.02,.74,.2],[.2,.62,.8],[.5,.66,1.1],[.82,.52,1.],[.98,.24,.7],[.86,.04,.25]],
     [[.1,.2,.2],[.04,.52,.95],[.16,.84,1.15],[.5,.98,1.1],[.84,.86,.8],[1.02,.66,.15]],
     [[.94,.12,.2],[.6,.06,.9],[.2,.2,1.1],[.06,.54,1.1],[.3,.88,1.],[.76,.94,.7],[1.02,.82,.15]],
     [[.0,.34,.2],[.3,.2,.9],[.62,.34,1.1],[.5,.62,1.1],[.24,.82,.9],[.5,.98,.7],[1.0,.92,.15]],
     [[.06,.92,.2],[.34,.9,1.],[.66,.98,1.1],[1.02,.84,.2]],
     [[.88,.0,.2],[1.,.3,.8],[.88,.66,1.1],[.56,.92,1.1],[.16,.94,.6],[-.02,.8,.1]]][k]
    s.lay(wash(s,ribbon(s,q(S),w*1.7),.1,60,.9,.06));d=o.pop('dry',(.0,.85));ln(s,q(S),w,d,o.pop('tone',.96),side=o.pop('side',-.38),water=o.pop('water',.14),thin=o.pop('thin',.08),bleed=10,**o)
def cloth_red(s,p,w,**k): ln(s,p,w,(.05,.5),.97,'R',side=.2,**k)
def straw(s,x,y,w,h,tilt=0.):
    c,n=np.cos(tilt),np.sin(tilt);T=lambda u,v:(x+c*u-n*v,y+n*u+c*v);p=[T(-w,h*.5),T(-w*.45,-h*.18),T(0,-h*.5),T(w*.45,-h*.18),T(w,h*.5),T(w*.5,h*.62),T(0,h*.66),T(-w*.5,h*.62)];bare(s,p,5);tint(s,blur(poly(s,p),1.5),GAMBOGE,.72);s.lay(blur(poly(s,p),2)*.34*step(-.2,1,((s.X-x)*c+(s.Y-y)*n)/w))
    for k in np.linspace(-.96,.96,27): ln(s,[(*T(s.r.normal(0,3),-h*.47),.5),(*T(k*w*.55,h*(-.12+.0*k)),.9),(*T(k*w,h*(.62-.14*k*k)),.5)],5,(.1,.5),.75)
    for f in (.35,.6,.82): ln(s,[(*T(k*w*f,h*(-.5+1.12*f-.1*f*k*k)),.8) for k in np.linspace(-1,1,7)],3.4,.3,.6)
    ln(s,[(*T(-w*1.03,h*.48),.2),(*T(-w*.5,h*.63),.9),(*T(0,h*.68),1),(*T(w*.5,h*.63),.9),(*T(w*1.03,h*.48),.2)],13,(.05,.3));ln(s,[(*T(-w*1.0,h*.49),.3),(*T(-w*.45,-h*.18),.9),(*T(0,-h*.52),1),(*T(w*.45,-h*.18),.9),(*T(w*1.0,h*.49),.3)],10,.08)
def rod(s,a,b,w,tone=.95,dry=(.05,.25),col=None): 
    p=ribbon(s,[(*a,1),((a[0]+b[0])/2,(a[1]+b[1])/2,1),(*b,1)],w*1.3,.02);s.lift(np.clip(blur(p,4)*1.2,0,1));(tint(s,p,col,.8) if col else None);ln(s,[a,b],w,dry,tone,side=.35,water=.1 if not col else .5)
def coin(s,x,y,z,f=1.):
    th=np.linspace(0,6.2832,40);e=np.c_[x+np.cos(th)*z*f,y+np.sin(th)*z];bare(s,e,4);h=[(x-z*.3*f,y-z*.3),(x+z*.3*f,y-z*.3),(x+z*.3*f,y+z*.3),(x-z*.3*f,y+z*.3)];m=poly(s,e)*(1-poly(s,h));tint(s,m,GAMBOGE,.92);s.lay(m*.3*step(-.3,1,(s.X-x)/z));[ln(s,[(x+np.cos(t)*z*f*q,y+np.sin(t)*z*q) for t in np.linspace(0,6.4,14)],w,.1) for q,w in ((1,10),(.84,4))];box(s,x-z*.3*f,y-z*.3,x+z*.3*f,y+z*.3,6,.05)
def leaves(s,n,x0,x1,y0,y1,z=16,into='D'):
    for i in range(n): x,y=s.r.uniform(x0,x1),s.r.uniform(y0,y1);a=s.r.uniform(-.6,1.2);ln(s,[(x-np.cos(a)*z,y-np.sin(a)*z,.1),(x,y,1),(x+np.cos(a)*z,y+np.sin(a)*z,.05)],z*.8,.1,s.r.uniform(.5,.95),into)
def xia():
    # at ease: the sword is in its scabbard, the hat hangs from it, wind in the willow leaves (owner: 「展昭應該是收劍，休閑，俠風」)
    s=Sheet(W,H,301);swirl(s,3,205);
    def T(u,v): a=(285,985);b=(815,330);d=np.hypot(b[0]-a[0],b[1]-a[1]);c,n=(b[0]-a[0])/d,(b[1]-a[1])/d;return (a[0]+c*u*d-n*v,a[1]+n*u*d+c*v)
    q=[T(0,-14),T(.02,-20),T(.76,-23),T(.76,23),T(.02,20),T(0,14)];bare(s,q,9);m=blur(poly(s,q),1.2);v=((s.Y-985)*(815-285)-(s.X-285)*(330-985))/842;s.lay(m*np.clip(.97-.5*np.exp(-((v+8)/5.)**2),0,1))
    for u,w in ((.0,.045),(.27,.035),(.55,.035),(.725,.035)): p=[T(u,-26),T(u+w,-26),T(u+w,26),T(u,26)];bare(s,p,2);tint(s,poly(s,p),GAMBOGE,.95);s.lay(poly(s,p)*.18);ln(s,[T(u,-26),T(u,26)],5,0);ln(s,[T(u+w,-26),T(u+w,26)],5,0)
    p=[T(.765,-40),T(.785,-50),T(.8,-36),T(.8,36),T(.785,50),T(.765,40)];bare(s,p,4);s.lay(poly(s,p)*.97);p=[T(.8,-17),T(.965,-15),T(.965,15),T(.8,17)];bare(s,p,5);s.lay(poly(s,p)*.4);[ln(s,[T(.81+i*.0125,-16),T(.82+i*.0125,16)],6,0,.95) for i in range(12)];d=T(.985,0);p=disc(s,*d,22);s.lift(blur(p,3));s.lay(p*.97)
    e=T(1.01,0);cloth_red(s,[(*e,.6),(e[0]+70,e[1]-34,1),(e[0]+130,e[1]+20,.9),(e[0]+215,e[1]-6,.2)],17)
    for i in range(18): g=s.r.normal(0,1);ln(s,[(e[0]+8,e[1],.6),(e[0]+60,e[1]+26+g*6,1),(e[0]+118,e[1]+70+g*14,.9),(e[0]+196+g*10,e[1]+84+g*26,.1)],7,(.1,.5),.95,'R')
    straw(s,420,560,215,150,-.32);cloth_red(s,[(596,560,.4),(622,640,.9),(590,720,.8),(628,800,.1)],10);leaves(s,16,120,1010,120,520,20);birds(s,190,250,4,11);return s
def dao():
    import pictures
    return pictures.xia()
def nv():
    s=Sheet(W,H,302);swirl(s,5,170,tone=.9,water=.3);x,y=520,470;R=265;s.lift(blur(disc(s,x,y,R),4));m=disc(s,x,y,R);s.lay(m*.07*(.5+s.fbm(140,4)));an=np.linspace(-1.9,4.45,14);ln(s,[(x+np.cos(a)*R,y+np.sin(a)*R,1) for a in an],22,(.0,.45),.97,side=.2)
    ln(s,[(330,640,.9),(430,540,1),(500,520,.8),(610,420,.6),(700,370,.2)],20,(.05,.4));ln(s,[(480,530,.8),(520,430,.6),(500,330,.2)],11,.1);ln(s,[(590,440,.8),(660,480,.6),(730,480,.2)],10,.1)
    def bloom(X,Y,z,v=1.):
        for i in range(5): a=i*1.2566+s.r.uniform(0,.3);q=disc(s,X+np.cos(a)*z*.75,Y+np.sin(a)*z*.68,z*.62);d=np.hypot(s.X-X,s.Y-Y)/z;s.D*=1-q;s.R=s.R*(1-q)+q*np.clip((.35+.5*d)*v,0,1)
        for i in range(8): a=s.r.uniform(0,6.28);ln(s,[(X,Y),(X+np.cos(a)*z*.5,Y+np.sin(a)*z*.5)],2.5,0,.9);s.lay(disc(s,X+np.cos(a)*z*.55,Y+np.sin(a)*z*.55,2.6))
    for X,Y,z in ((505,520,40),(610,425,46),(500,335,30),(705,372,26),(415,552,28),(728,480,20),(560,380,17),(660,300,14)): bloom(X,Y,z)
    rod(s,(610,722),(735,1080),26,.97);cloth_red(s,[(712,1000,.6),(780,1040,1),(760,1110,.9),(850,1150,.2)],22);cloth_red(s,[(708,1004,.6),(650,1050,1),(680,1120,.8),(610,1170,.1)],20);return s
def daoshi():
    s=Sheet(W,H,303);c=(560,600);R=350;ln(s,[(c[0]+np.cos(a)*R,c[1]+np.sin(a)*R,p) for a,p in zip(np.linspace(-2.6,1.75,9),(.2,.6,.95,1.15,1.2,1.15,1.,.7,.2))],250,(.0,.55),.97,side=-.35,water=.12,bleed=10);ln(s,[(c[0]+np.cos(a)*R,c[1]+np.sin(a)*R,p) for a,p in zip(np.linspace(.6,4.4,9),(.1,.4,.7,.9,1.,.9,.7,.5,.1))],150,(.35,.95),.6,side=.3,water=.3);s.lift(blur(disc(s,745,470,38),4));s.lay(disc(s,380,745,34)*.95)
    rod(s,(250,980),(640,520),30,.97);[ln(s,[(250+a*390-14,980-a*460-12),(250+a*390+14,980-a*460+12)],10,0) for a in (.1,.5,.86)]
    for i in range(64): g=s.r.normal(0,1);h=[(646,512,.8),(720+g*8,430+g*12,1),(800+g*20,470+g*26,.9),(850+g*30,620+g*30,.7),(830+g*46,820+s.r.normal(0,50),.05)];m=ribbon(s,h,9);s.lift(m*.9);ln(s,h,6,(.1,.6),s.r.uniform(.25,.8))
    cloth_red(s,[(640,524,.9),(662,498,1)],44);return s
def shusheng():
    s=Sheet(W,H,304);swirl(s,4,250,dry=(.0,.9));rod(s,(800,180),(560,690),44,.95,col=OCHRE);[ln(s,[(800-240*a-24,180+510*a-11),(800-240*a+24,180+510*a+11)],10,0) for a in (.04,.94)];ln(s,[(556,696,.9),(536,752,1.25),(498,816,.9),(452,880,.05)],80,(.0,.3),.99);an=np.linspace(0,6.5,10);ln(s,[(815+np.cos(a)*20,146+np.sin(a)*24) for a in an],7,0,1,'R')
    for a in (0,1,2): ln(s,[(810,170,.8),(850+a*12,240,1),(836+a*20,330,.2)],6,.2,.95,'R')
    q=[(170,250),(430,210),(470,560),(210,600)];bare(s,q);tint(s,poly(s,q),GAMBOGE,.16);ln(s,[(150,252,1),(446,206,1)],24,.05);ln(s,[(196,606,1),(486,560,1)],24,.05);[ln(s,[(230+i*52,290-i*8,.8),(238+i*52,400-i*8,1),(250+i*52,530-i*8,.5)],15,.62,.9) for i in range(4)];seal(s,214,540,36,'文',FONT);s.lay(flung(s,760,860,40,80,10));return s
def lao():
    s=Sheet(W,H,305);swirl(s,1,175,water=.3);ln(s,[(640,1110,.7),(610,860,.8),(640,600,.95),(600,380,1.),(640,230,1.05),(760,190,1.1),(830,270,1.),(780,350,.8),(716,318,.5)],50,(.1,.4),.97,side=-.35,water=.12)
    for x,y in ((636,620),(604,420),(618,850)): an=np.linspace(0,6.,7);ln(s,[(x+np.cos(a)*13,y+np.sin(a)*18) for a in an],6,.1)
    def bulb(x,y,a,b): th=np.linspace(0,6.283,50);return poly(s,np.c_[x+np.cos(th)*a,y+np.sin(th)*b])
    g=step(.42,.58,blur(np.maximum(bulb(800,640,84,80),np.maximum(bulb(800,526,52,50),bulb(800,575,40,50))),6));s.lift(np.clip(blur(g,6)*1.2,0,1));tint(s,g,GAMBOGE,.8);tint(s,g*step(-.3,.9,(s.X-800)/84),OCHRE,.6);s.lay(g*.4*step(0,1.2,(s.X-800)/84));ln(s,[(800,478,1),(796,420,.8),(770,350,.6)],9,.1);cloth_red(s,[(756,576,.8),(800,590,1),(846,574,.7)],14);cloth_red(s,[(826,584,.7),(866,660,1),(840,740,.1)],12);leaves(s,9,150,560,170,520,20);return s
def tong():
    s=Sheet(W,H,306);swirl(s,0,160,water=.3);rod(s,(560,640),(520,1110),30,.97,col=OCHRE);x,y,R=570,460,190;s.lift(blur(disc(s,x,y,R+14),4));m=disc(s,x,y,R);g=np.hypot(s.X-x,s.Y-y)/R;s.lay(m*np.clip(.62+.36*g,0,1)*(.8+.3*s.fbm(90,4))*(step(.72,.76,g)),'R');tint(s,m*(1-step(.7,.74,g)),(214,232,240),.9);an=np.linspace(0,6.45,18);ln(s,[(x+np.cos(a)*R,y+np.sin(a)*R) for a in an],15,(.0,.3));ln(s,[(x+np.cos(a)*R*.73,y+np.sin(a)*R*.73) for a in an],8,.15);s.lay(glyph(s,FONT,'福',170,x,y)*.93,'R')
    for i in range(16): a=i*6.283/16;s.lift(disc(s,x+np.cos(a)*R*.86,y+np.sin(a)*R*.86,9));tint(s,disc(s,x+np.cos(a)*R*.86,y+np.sin(a)*R*.86,9),GAMBOGE,.95)
    for d in (-1,1): ln(s,[(x+d*R,y,.8),(x+d*(R+80),y+60+30*(d>0),1),(x+d*(R+120),y+150-90*(d>0),.8)],7,.1);p=disc(s,x+d*(R+122),y+166-90*(d>0),25);s.lift(blur(p,3));s.lay(p*.95)
    return s
def spear(s,a,b,w=22):
    rod(s,a,b,w,.97);d=np.array(b,F)-np.array(a,F);d/=np.hypot(*d);n=np.array([-d[1],d[0]]);t=np.array(b,F);L=130
    q=[t-n*9,t+d*L*.3-n*30,t+d*L*1.25,t+d*L*.3+n*30,t+n*9];bare(s,q,6);s.lay(poly(s,q)*.12);h=[t,t+d*L*.3+n*30,t+d*L*1.25];s.lay(poly(s,h)*.78);[ln(s,[tuple(u),tuple(v)],5,0) for u,v in zip(q,q[1:])];ln(s,[tuple(t),tuple(t+d*L*1.25)],3,0)
    for i in range(26): g=s.r.normal(0,1);e=t-d*6;ln(s,[(*e,.8),(e[0]-d[0]*60+n[0]*g*22,e[1]-d[1]*60+n[1]*g*22+16,1),(e[0]-d[0]*110+n[0]*g*46,e[1]-d[1]*110+n[1]*g*46+60,.1)],10,(.1,.5),.95,'R')
def bing():
    s=Sheet(W,H,307);swirl(s,1,185);spear(s,(300,1100),(760,330));x,y,R=440,690,170;s.lift(blur(disc(s,x,y,R),4));m=disc(s,x,y,R);g=np.hypot(s.X-x,s.Y-y)/R;s.lay(m*np.clip(.28+.55*step(-.7,1,(s.X-x)/R+(s.fbm(110,4)-.5)),0,1));an=np.linspace(0,6.45,18);ln(s,[(x+np.cos(a)*R,y+np.sin(a)*R) for a in an],26,(.0,.35));ln(s,[(x+np.cos(a)*R*.62,y+np.sin(a)*R*.62) for a in an],8,.3);p=disc(s,x,y,38);s.lift(p);tint(s,p,GAMBOGE,.9);s.lay(p*.3*step(-.4,1,(s.X-x)/38));ln(s,[(x+np.cos(a)*38,y+np.sin(a)*38) for a in an],7,0);[s.lay(disc(s,x+np.cos(a)*R*.82,y+np.sin(a)*R*.82,9)*.95) for a in np.linspace(0,5.5,8)];return s
def jiang_():
    s=Sheet(W,H,308);swirl(s,4,260);rod(s,(330,1100),(330,140),26,.97);q=[(340,190),(850,170),(800,420),(870,650),(340,630)];m=s.warp(poly(s,q),14,120);s.lift(blur(m,3));s.lay(m*(.72+.36*s.fbm(150,5))*(.9+.1*np.sin(s.X/40)),'R');s.lift(glyph(s,FONT,'帥',300,560,405)*.97)
    for i in range(7): y=190+i*70;ln(s,[(845,y,.8),(900,y+14,1),(960+s.r.normal(0,16),y+s.r.normal(0,20),.1)],22,(.1,.7),.95,'R')
    spear(s,(900,1120),(960,560),20);ln(s,[(318,150,1),(330,90,.3)],26,0);return s
def guan():
    s=Sheet(W,H,309);swirl(s,4,220);x,y=560,520
    for d in (-1,1): q=[(x+d*150,y+60),(x+d*260,y+18),(x+d*430,y+30),(x+d*440,y+78),(x+d*300,y+96),(x+d*170,y+96)];bare(s,q,5);m=s.warp(blur(poly(s,q),3),5,60);s.lay(m*(.75+.25*s.fbm(80,4)));ln(s,[(*p,.9) for p in q],7,.1)
    q=[(x-210,y+150),(x-200,y-20),(x-120,y-60),(x-104,y-200),(x,y-240),(x+104,y-200),(x+120,y-60),(x+200,y-20),(x+210,y+150)];bare(s,q,6);m=s.warp(blur(poly(s,q),5),5,70);s.lay(m*np.clip(.62+.45*s.fbm(120,5),0,.98));s.D*=1-m*np.exp(-((s.X-x+110)/20)**2-((s.Y-y-20)/80)**2)*.6;ln(s,[(x-196,y-18,.6),(x-60,y-36,1),(x+60,y-36,1),(x+196,y-18,.6)],12,.1,1);ln(s,[(x-216,y+150,.8),(x,y+172,1),(x+216,y+150,.8)],30,.05)
    q=[(x-22,y+20),(x+22,y+20),(x+22,y+76),(x-22,y+76)];s.lift(poly(s,q));tint(s,poly(s,q),GREEN,.95);box(s,x-22,y+20,x+22,y+76,5,0);q=[(420,850),(600,850),(600,1010),(420,1010)];bare(s,q);s.lay(blur(poly(s,q),1.5)*(.8+.25*s.fbm(60,4)),'R');s.lift(glyph(s,FONT,'官印',74,510,930)*.96);return s
def shang():
    s=Sheet(W,H,310);swirl(s,2,190);cloth_red(s,[(600,150,.5),(560,260,1),(590,380,.9),(566,520,.8),(590,700,.8),(560,900,.8),(600,1010,.6)],15);ln(s,[(560,190,.8),(520,140,1),(590,100,1),(640,150,.9),(590,200,.7)],15,.05,.95,'R');coin(s,580,360,118);coin(s,562,610,118,.93);coin(s,590,860,118)
    for i in range(14): g=s.r.normal(0,1);ln(s,[(590,980,.8),(592+g*10,1050,1),(596+g*26,1140,.1)],8,(.1,.5),.95,'R')
    return s
def gong():
    s=Sheet(W,H,311);swirl(s,0,190);rod(s,(300,1060),(700,420),44,.95,col=OCHRE);q=[(540,250),(850,410),(770,560),(460,400)];bare(s,q,7);m=blur(poly(s,q),3);s.lay(m*np.clip(.66+.4*s.fbm(110,5),0,.98));[ln(s,[a,b],12,.05) for a,b in zip(q,q[1:]+q[:1])];s.D*=1-m*np.exp(-((s.X-600)*.46-(s.Y-320))**2/160.)*.4
    for i in range(90): a=s.r.uniform(-2.9,.6);d=abs(s.r.normal(0,1))*150+30;x,y=820+np.cos(a)*d,560+np.sin(a)*d;l=s.r.uniform(6,40);ln(s,[(x,y,1),(x+np.cos(a)*l,y+np.sin(a)*l,.1)],s.r.uniform(3,8),0,.95,'R')
    return s
def dian():
    s=Sheet(W,H,312);swirl(s,1,185);x,y,w,h=590,860,205,480;th=[(x-w*.4,y-h),(x-w*.42,y-h*.88),(x-w*.8,y-h*.74),(x-w,y-h*.52),(x-w*.96,y-h*.26),(x-w*.62,y),(x+w*.62,y),(x+w*.96,y-h*.26),(x+w,y-h*.52),(x+w*.8,y-h*.74),(x+w*.42,y-h*.88),(x+w*.4,y-h)];bare(s,th,8);m=step(.4,.6,blur(poly(s,th),10));dx=(s.X-x)/w;s.lay(m*np.clip(.42+.56*step(-.8,.7,dx+(s.fbm(120,5)-.5)*1.),0,.97));s.D*=1-m*np.exp(-((dx+.56)/.1)**2-((s.Y-y+h*.5)/(h*.22))**2)*.75
    ln(s,[(x-w*.62,y-h*1.0,.6),(x,y-h*1.05,1),(x+w*.62,y-h*1.,.6)],70,.05,.97,'R');cloth_red(s,[(x+w*.44,y-h*.94,.8),(x+w*.72,y-h*.8,1),(x+w*.64,y-h*.62,.1)],24);ln(s,[(x-w*.46,y-h*.92),(x,y-h*.9),(x+w*.46,y-h*.92)],11,.1);q=[(x-90,y-250),(x,y-340),(x+90,y-250),(x,y-160)];m=poly(s,q);s.lift(m);s.lay(m*(.82+.2*s.fbm(40,3)),'R');s.lift(glyph(s,FONT,'酒',112,x,y-250)*.97)
    for X in (320,): q=[(X-70,930),(X+70,930),(X+36,1010),(X-36,1010)];bare(s,q);fill(s,q,.25,.8);ln(s,[(X-72,930,.8),(X-38,1012,1),(X+38,1012,1),(X+72,930,.8)],10,.1);ln(s,[(X-72,930),(X+72,930)],8,.1);fill(s,[(X-60,938),(X+60,938),(X+50,956),(X-50,956)],0,0,GAMBOGE,.8)
    return s
def yue():
    s=Sheet(W,H,313);swirl(s,2,215);x,y=430,850;rod(s,(x+6,y),(760,170),26,.97,col=WOOD);q=[(x-96,y-30),(x-50,y-96),(x+44,y-88),(x+96,y-14),(x+56,y+72),(x-50,y+66)];bare(s,q,7);m=poly(s,q);s.lay(m*np.clip(.62+.4*s.fbm(70,4),0,.97));tint(s,m,WOOD,.6);[ln(s,[a,b],10,.05) for a,b in zip(q,q[1:]+q[:1])];q2=[(x+(a-x)*.62,y+(b-y)*.62) for a,b in q];s.D*=1-poly(s,q2)*.6;tint(s,poly(s,q2),OCHRE,.8)
    for (a,b,d) in ((.8,-1,.0),(.88,-1,.0)): X,Y=x+6+(754-x)*a,y+(170-y)*a;ln(s,[(X+20,Y+10,.8),(X-86,Y-40,1),(X-104,Y-50,1.2)],20,.05)
    ln(s,[(760,176,1),(800,140,.9),(792,96,.4)],30,.05);ln(s,[(x-10,y-40),(706,262)],2.6,0,.8);ln(s,[(x+10,y-34),(722,268)],2.6,0,.8);rod(s,(250,900),(880,560),14,.97,col=OCHRE);ln(s,[(256,884,.8),(560,740,1),(874,546,.8)],7,.55,.6);cloth_red(s,[(250,902,.8),(200,950,1),(226,1020,.8),(170,1080,.1)],16);return s
def gai():
    s=Sheet(W,H,314);swirl(s,4,230,water=.3);bamboo(s,330,1080,980,.36,.95,34,5,GREEN);x,y=690,800;q=[(x-210,y-90),(x-150,y-82),(x-110,y-116),(x-60,y-80),(x+210,y-90),(x+150,y+60),(x+80,y+120),(x-80,y+120),(x-150,y+60)];bare(s,q,6);m=blur(poly(s,q),2);dx=(s.X-x)/210;s.lay(m*np.clip(.2+.7*step(-.7,1,dx+(s.fbm(120,5)-.5)*.9),0,.95));ln(s,[(x-212,y-90,.8),(x-150,y+60,1),(x-80,y+122,1),(x+80,y+122,1),(x+150,y+60,1),(x+212,y-90,.8)],14,(.05,.4));[ln(s,[a,b],11,.1) for a,b in zip(q[:5],q[1:5])];ln(s,[(x+40,y-80,1),(x+60,y-20,.8),(x+30,y+30,.7),(x+56,y+90,.2)],5,.1);coin(s,x-20,y+185,34,1.);return s
def zei():
    s=Sheet(W,H,315);swirl(s,2,210,dry=(.1,.95))
    def sabre(a,b,d):
        a,b=np.array(a,F),np.array(b,F);u=(b-a)/np.hypot(*(b-a));n=np.array([-u[1],u[0]])*d;L=np.hypot(*(b-a));P=lambda t,v:tuple(a+u*L*t+n*v);q=[P(0,-10),P(.5,-6),P(.85,16),P(1,62),P(.92,64),P(.6,44),P(0,26)];bare(s,q,9);m=blur(poly(s,q),1);s.lay(m*.1);h=[P(0,-10),P(.5,-6),P(.85,16),P(1,62),P(.84,40),P(.5,16),P(0,10)];s.lay(poly(s,h)*.86*(.8+.3*s.tex(90,4)));ln(s,[(*P(0,26),1),(*P(.6,44),1),(*P(.92,64),1),(*P(1,62),.5)],5,.05);ln(s,[(*P(0,-10),1),(*P(.5,-6),1),(*P(.85,16),1),(*P(1,62),.4)],7,0);p=[P(-.03,-30),P(.01,-34),P(.01,46),P(-.03,42)];bare(s,p,3);tint(s,poly(s,p),GAMBOGE,.95);[ln(s,[g,f],5,0) for g,f in zip(p,p[1:]+p[:1])];ln(s,[P(-.03,6),P(-.26,-4)],28,.05);[ln(s,[P(-.05-i*.026,-10),P(-.04-i*.026,18)],5,0,.9,'R') for i in range(8)];e=P(-.28,-4);cloth_red(s,[(*e,.8),(e[0]+d*-40,e[1]+50,1),(e[0]+d*10,e[1]+100,.9),(e[0]+d*-50,e[1]+150,.1)],24)
    sabre((330,860),(840,260),1);sabre((800,860),(290,260),-1);s.lay(flung(s,570,980,60,120,13));return s
def nong():
    s=Sheet(W,H,316);swirl(s,4,250,water=.25);rod(s,(300,1080),(700,240),30,.95,col=OCHRE);ln(s,[(690,262,.9),(780,230,1.),(880,330,.9),(900,420,.5)],44,(.05,.3),.97);straw(s,520,640,270,190,-.12);
    for i in range(5):
        X=780+i*50;ln(s,[(X,1040,.8),(X+20,880,.8),(X+60+i*6,760,.4)],7,.1,.9)
        for j in range(5): ln(s,[(X+20+j*8,872-j*21,.2),(X+36+j*8,852-j*21,1),(X+46+j*8,828-j*21,.1)],16,.05,.8)
    tint(s,np.exp(-((s.X-920)/160)**2-((s.Y-800)/90)**2)*step(.05,.3,blur(s.D,3)),GAMBOGE,.95);return s
def xian():
    s=Sheet(W,H,317);sun(s,430,400,190);swirl(s,5,170,water=.3);crane(s,560,640,330,1)
    for (x,y,z,t) in ((250,1040,1.1,.8),(820,1080,1.2,.9),(540,1120,.9,.6)): 
        for (a,b,k) in ((-100,0,1.),(10,-26,1.2),(130,8,.85)): c=(x+a*z,y+b*z);R=54*z*k;an=np.linspace(3.3,-3.4,9) if a>=0 else np.linspace(-.1,6.4,9);ln(s,[(c[0]+np.cos(u)*R*(1-.09*i),c[1]-abs(np.sin(u))*R*(1-.09*i) if i<4 else c[1]+np.sin(-u)*R*.55*(1-.09*i),[.2,.8,1,1,.9,.7,.5,.3,.1][i]) for i,u in enumerate(an)],26*z,(.05,.7),t,side=.4,water=.2)
    return s
def gui():
    s=Sheet(W,H,318);
    for i in range(5): d=(-1)**i;ln(s,[(300+i*130,1160,.1),(260+i*130+d*70,960,.8),(380+i*110-d*80,740,1),(320+i*110+d*70,480,.8),(430+i*80-d*50,200,.05)],120,(.25,.95),.55,side=.35*d,water=.35)
    x,y,z=590,560,170;ln(s,[(380,190,.8),(600,170,1),(640,330,.8)],24,(.05,.3));th=np.linspace(0,6.283,50);p=np.c_[x+np.cos(th)*z*.8,y+np.sin(th)*z];tint(s,np.exp(-((s.X-x)/300)**2-((s.Y-y)/320)**2),GREEN,.6);bare(s,p,5);m=poly(s,p);tint(s,m,(196,224,204),.9);s.lay(m*.35*np.hypot((s.X-x)/(z*.8),(s.Y-y)/z)**2);[ln(s,[(x+t*z*.35,y-z*.95),(x+t*z*1.5,y),(x+t*z*.35,y+z*.95)],5,.1,.6) for t in (-.5,-.2,.2,.5)];[ln(s,[(x-z*.42,y+q*z*.98),(x+z*.42,y+q*z*.98)],26,0) for q in (-1,1)];ln(s,[(x,y-z),(630,330)],6,0);s.lay(glyph(s,FONT,'奠',150,x,y)*.9);[ln(s,[(x+i*10,y+z*1.05,1),(x+i*14,y+z*1.75+s.r.normal(0,20),.2)],7,.2,.8) for i in range(-4,5)];return s
def shou():
    s=Sheet(W,H,319);s.lay(wash(s,poly(s,[(200,300),(800,160),(980,700),(500,1040),(180,800)]),.14,90,1.,.08))
    for i,(x,y,l,w) in enumerate(((290,330,560,92),(450,220,720,116),(620,190,760,120),(790,250,640,96))): ln(s,[(x+90,y,.08),(x+70,y+l*.22,1.),(x+10,y+l*.55,.95),(x-90,y+l*.85,.5),(x-150,y+l,.04)],w,(.0,.8),.98,side=.3,bleed=6)
    for x,y,h in ((410,680,120),(560,760,150),(735,720,100)): ln(s,[(x,y,1),(x-4,y+h*.6,.6),(x-2,y+h,.9)],13,.05,.95,'R');s.lay(disc(s,x-2,y+h,9),'R')
    s.lay(flung(s,330,960,70,120,15,2.4));s.lay(flung(s,860,250,40,90,11));return s
def she():
    s=Sheet(W,H,320);P=[(230,1010,.1),(420,1060,.6),(700,1040,.9),(860,900,1.),(700,790,1.05),(430,800,1.1),(300,660,1.1),(440,540,1.05),(680,540,1.),(800,420,.95),(700,290,.9),(560,270,1.),(470,310,.6)];ln(s,P,150,(.0,.35),.97,side=-.4,water=.14,bleed=6);q=path([(*p[:2],p[2]) for p in P],16)
    for i in range(20,len(q)-26,7): p=q[i];g=q[min(len(q)-1,i+2),:2]-q[i-2,:2];g=g/np.hypot(*g);n=np.array([-g[1],g[0]]);[s.lift(ribbon(s,[(p[0]+n[0]*v-g[0]*9,p[1]+n[1]*v-g[1]*9,.2),(p[0]+n[0]*(v+7),p[1]+n[1]*(v+7),1),(p[0]+n[0]*v+g[0]*9,p[1]+n[1]*v+g[1]*9,.2)],5)*.75) for v in (-30*p[2],-10*p[2],12*p[2],32*p[2])]
    s.lift(disc(s,540,266,10));s.lay(disc(s,540,266,8),'R');ln(s,[(470,316,.8),(400,348,.8),(360,340,.2)],7,0,1,'R');ln(s,[(400,348,.7),(364,376,.1)],6,0,1,'R');leaves(s,8,150,980,120,240,18);return s
def qin():
    s=Sheet(W,H,321);q=lambda l:[(560+a*430,600+b*430,p) for a,b,p in l]
    ln(s,q([(-.05,.0,.5),(-.4,-.42,1.1),(-.8,-.55,1.),(-1.15,-.3,.15)]),190,(.0,.75),.98,side=.35);ln(s,q([(.08,.0,.5),(.45,-.5,1.1),(.85,-.7,1.),(1.2,-.5,.12)]),190,(.0,.8),.98,side=-.35)
    for d,o in ((-1,0),(1,-.14)):
        for i in range(7): f=i/6;ln(s,q([(d*(.3+.72*f),-.42+o*f,.4),(d*(.36+.78*f),-.1+o*f+.06*f,1),(d*(.42+.82*f),.32-.36*f+o*f,.05)]),64,(.05,.75),s.r.uniform(.6,.97),side=.2)
    ln(s,q([(.0,-.28,.5),(.02,-.05,1.1),(.0,.3,.9),(-.04,.62,.3)]),150,(.05,.5),.97,side=.3,water=.15);[ln(s,q([(-.02,.45,.6),(k*.12,.7,1),(k*.24,.98,.1)]),52,(.1,.7),.9) for k in (-1.2,-.4,.4,1.2)];ln(s,q([(.0,-.3,.9),(.04,-.42,1.),(.12,-.44,.6)]),72,.05,.98);tint(s,ribbon(s,q([(.12,-.46,1),(.22,-.42,.7),(.25,-.34,.1)]),34),GAMBOGE,1.);ln(s,q([(.12,-.47,.8),(.23,-.42,.7),(.25,-.33,.1)]),9,0);s.lift(disc(s,590,415,8));s.lay(disc(s,590,415,7),'R');cloud(s,-200,1300,1130,40,.5);return s
def yu():
    s=Sheet(W,H,322);an=np.linspace(-.4,5.2,10);ln(s,[(560+np.cos(a)*360,610+np.sin(a)*340,[.1,.5,.8,1,1.1,1,.8,.6,.4,.1][i]) for i,a in enumerate(an)],150,(.1,.95),.6,side=.4,water=.35);fish(s,520,480,250,.35,True);fish(s,640,800,210,3.4);
    for i in range(9): x,y=s.r.uniform(200,900),s.r.uniform(200,1000);z=s.r.uniform(6,18);ln(s,[(x+np.cos(a)*z,y+np.sin(a)*z,.8) for a in np.linspace(0,6.3,10)],3,.2,.7)
    return s
def ke():
    # anyone at all: a traveller seen from behind, under a straw hat
    s=Sheet(W,H,323);swirl(s,4,230,water=.3);ln(s,[(560,430,.62),(500,640,.92),(540,860,1.12),(520,1060,1.25)],330,(.0,.62),.9,side=.42,water=.24,bleed=8);ln(s,[(600,470,.5),(700,640,.9),(690,830,.9),(720,1010,.3)],120,(.1,.8),.95,side=-.3);ln(s,[(440,520,.4),(360,680,.8),(330,820,.5)],96,(.1,.7),.95,side=.3);rod(s,(300,1100),(350,400),20,.97,col=OCHRE);cloth_red(s,[(420,700,.6),(540,734,1),(690,706,.6)],26);cloth_red(s,[(650,720,.7),(700,820,1),(668,930,.1)],20);straw(s,560,350,250,190,.03);return s
def fu():
    # a woman of the town: an oil-paper umbrella
    s=Sheet(W,H,324);swirl(s,1,170,water=.3);rod(s,(560,400),(640,1060),20,.97,col=OCHRE);ln(s,[(640,1060,1),(650,1120,.9),(600,1130,.4)],20,.05);x,y=540,430;n=12;T=lambda a,k:(x+np.cos(a)*390*k,y+190*k*0+(-np.sin(a))*0+(1-np.sin(a))*0+(-250*np.sin(a)*k)+150*k*(1-np.sin(a))*.35);an=np.linspace(np.pi,0,n);R=[(x+np.cos(a)*400,y+90+np.sin(a)*46*0+(18 if i%2 else 0)) for i,a in enumerate(an)];q=[(x,y-210)]+R;bare(s,q,6)
    for i in range(n-1): m=poly(s,[(x,y-210),(x+(R[i][0]-x)*.55,y-150+abs(R[i][0]-x)*.12),R[i],((R[i][0]+R[i+1][0])/2,y+84),R[i+1],(x+(R[i+1][0]-x)*.55,y-150+abs(R[i+1][0]-x)*.12)]);s.lift(m);s.lay(m*(.9 if i%2 else .7)*(.75+.35*s.tex(110,4)),'R')
    for r_ in R: ln(s,[(x,y-212,.8),(x+(r_[0]-x)*.55,y-150+abs(r_[0]-x)*.12,1),(*r_,.6)],6,.1,.9)
    ln(s,[(x,y-206,1),(x+4,y-262,.6)],22,0);cloth_red(s,[(644,1040,.7),(700,1070,1),(680,1140,.8),(740,1180,.1)],16);leaves(s,12,160,980,640,1000,13,'R');return s
WHO='xia dao nv seng yi zhou daoshi shusheng lao tong bing jiang_ guan shang gong dian yue gai zei nong xian gui shou she qin yu ke fu'.split()
if __name__=='__main__':
    import os,traceback;out=os.environ.get('INK_OUT','/tmp/nb');os.makedirs(out,exist_ok=True)
    for n in sys.argv[1:] or WHO:
        t=time.time()
        try: s=globals()[n]()
        except Exception: traceback.print_exc();print('FAILED',n);continue
        save(s,f'{out}/k-p-{n}.png');alpha(s,f'{out}/p-{n}.png');print(n,round(time.time()-t,1),flush=True)
