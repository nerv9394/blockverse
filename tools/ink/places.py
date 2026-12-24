"""The places, one picture for each kind: ink, and one touch of colour where it tells most. `python3 places.py name…`"""
from pictures import *
FONT='/home/claude/google/fonts/ofl/yujiboku/YujiBoku-Regular.ttf'
def back(s,y=360,amp=190,tone=.2,near=None): s.lay(hill(s,ridge(s,y,amp,320),tone,120,4)); (s.lay(hill(s,ridge(s,near,120,230),tone*2.1,80,2.5)) if near else None); cloud(s,-200,1300,(near or y)+70,36,.75)
def ground(s,y,tone=.5,amp=26,deep=70): s.lay(hill(s,ridge(s,y,amp,260),tone,deep,2,.6))
def hills():
    s=Sheet(W,H,3101);r=s.r;sky(s,(320,220,.18),(480,170,.3),590)
    for y,a,t,d in ((700,150,.42,95),(850,120,.72,95),(1070,110,.96,120)): s.lay(hill(s,ridge(s,y,a,420),t,d,2,.6,0,.45));mist(s,y+95,30,.65)
    tint(s,step(660,740,s.Y)*(1-step(880,1000,s.Y))*step(.3,.6,s.fbm(240,4)),GREEN,.4);P=[(500,1210,1.),(610,1090,.8),(520,1000,.5),(590,930,.32),(560,880,.18)];s.D*=1-blur(s.warp(ribbon(s,P,110),10,60),5)*.9
    hut(s,300,800,40,True);[tree(s,x,802,120,40,'D',0,.55) for x in (236,372)];tree(s,890,1050,480,170,'D',-.03,.92,left=600);walker(s,566,1030,64,True,None,True);birds(s,220,260,6,10);reeds(s,240,1130,90,18,1.5);return end(s)
def sea():
    s=Sheet(W,H,3102);r=s.r;sun(s,800,300,60);s.lay(hill(s,ridge(s,440,60,300),.16,50,4)*(1-step(300,520,s.X)));water(s,460,680,n=34,t=.32)
    for (x,y,z,t) in ((840,720,.85,.55),(700,850,1.25,.8),(300,980,1.75,.98)):   # each wave: one loaded sweep that turns over, and the foam it leaves white
        P=[(x-520*z,y+120*z,.3),(x-300*z,y+44*z,.85),(x-110*z,y-60*z,1.15),(x+36*z,y-124*z,1.),(x+140*z,y-104*z,.7),(x+176*z,y-44*z,.4),(x+136*z,y-6*z,.12)];s.D*=1-blur(ribbon(s,[(a,b+60*z,p) for a,b,p in P],210*z),24)*.8;s.lay(wash(s,s.warp(ribbon(s,[(a-10,b+50*z,p) for a,b,p in P[:5]],190*z),20,90),t*.5,16,.6,.2,1.,120));ln(s,P,120*z,(.0,.85),t,side=-.42,water=.22,bleed=8)
        for i in range(6): d=30+26*i;ln(s,[(x-(500-i*46)*z,y+(140+d*.5)*z,.1),(x-(250-i*30)*z,y+(50+d)*z,1),(x-(20-i*34)*z,y+(-20+d*1.3)*z,.8),(x+(250+i*30)*z,y+(80+d)*z,.05)],(40-i*4)*z,(.2,.95),t*(.85-.1*i),side=.3,water=.25)
        s.lay(flung(s,x+130*z,y-110*z,int(60*z),66*z,7*z,-.8));s.D*=1-flung(s,x+60*z,y-60*z,int(50*z),70*z,5*z,-.6)*.9
    tint(s,step(640,800,s.Y)*step(.1,.4,blur(s.D,14))*step(.35,.6,s.fbm(160,4)),BLUE,.5);boat_m(s,520,612,40);birds(s,240,250,6,11);return end(s,.5,1080)
def lake():
    s=Sheet(W,H,3103);r=s.r;sky(s,(380,200,.18),(500,120,.34),580);water(s,600,840,n=26,t=.32);boat_m(s,760,690,44)
    for (x,y,z,t) in ((420,800,90,.4),(760,790,84,.34),(250,900,150,.85),(890,900,150,.66),(560,1020,200,.92),(980,1070,140,.9)):   # leaves of lotus, each a pool of ink with the light left in it
        th=np.linspace(0,6.283,50);k=r.uniform(0,6);p=np.c_[x+np.cos(th)*z*(1+.07*np.sin(5*th+k)),y+np.sin(th)*z*.36*(1+.1*np.cos(4*th+k))];m=s.warp(poly(s,p),14,60);u=np.hypot((s.X-x)/z,(s.Y-y)/(z*.36));s.lay(wash(s,m,t,6,.25,.35,.95,90)*np.clip(.45+.65*u,0,1));[ln(s,[(x,y,.9),(x+np.cos(a)*z*.8,y+np.sin(a)*z*.27,.1)],5,(.2,.9),.45*t) for a in np.linspace(0,6,9)+r.uniform(0,.5)];z>100 and ln(s,[(x,y+6,1),(x+r.normal(0,14),y+120,.6)],9,(.1,.7),.8*t)
    def lotus(x,y,z,c=1.):
        ln(s,[(x+z*.1,y+z*.5),(x-z*.1,y+z*2.4),(x+z*.05,y+z*4)],z*.1,.2)
        for a in (-1.1,1.1,-.75,.75,-.4,.4,0): q=[(x,y+z*.5,.25),(x+np.sin(a)*z*.75,y+z*.1-np.cos(a)*z*.55,1.),(x+np.sin(a)*z*1.05,y+z*.2-np.cos(a)*z*1.15,.06)];m=s.warp(ribbon(s,q,z*.6,.03),3,30);s.lift(m*.95);g=np.clip((y+z*.5-s.Y)/(z*1.5),0,1);s.lay(m*(.08+.8*g**1.5*c)*(.7+.5*s.tex(40,3)),'R');s.lay((m-cv2.erode(m,np.ones((3,3))))*.38,'R')
    lotus(640,650,80);lotus(320,720,50,.85);ln(s,[(850,860,.6),(838,760,.8),(846,690,.5)],8,.2);ln(s,[(846,726,.4),(850,686,1),(842,636,.05)],32,.05,.9,'R');reeds(s,120,960,240,20,.6);birds(s,250,230,5,10);return end(s)
def bridge():
    s=Sheet(W,H,3104);r=s.r;sky(s,(330,220,.18),(460,140,.33),560);cf=Cam(560,700,52,0,dist=20,eye=1.);[far(s,cf,X,.6,w,h,t) for X,w,h,t in ((-7.6,1.1,.8,.36),(-5.,1.2,1.1,.44),(4.6,1.1,.9,.38),(7.4,1.2,1.1,.46))];[blots(s,x,650,44,24,14,9,.45) for x in (170,420,690,930)];mist(s,722,24,.9)
    for a,b in (((-20,868),(300,872)),((880,872),(1140,866))): q=[a,b,(b[0],b[1]+60),(a[0],a[1]+60)];m=s.warp(poly(s,q),9,60);s.lay(wash(s,m,.6,6,.3,.35,1.,150)*np.clip(1.2-.8*(s.Y-870)/60,0,1));ln(s,[(*a,.7),((a[0]+b[0])/2,a[1]+3,1),(*b,.6)],10,(.05,.8),.85)
    top=bridge_m(s,270,900,926,150,150,50);[walker(s,x,top(x)-3,h_,True,None,bool(k)) for x,h_,k in ((540,46,1),(576,44,0),(722,45,0))];reflect(s,930);water(s,960,1160,n=26);boat_m(s,820,1040,72);boat_m(s,300,990,38);willow(s,96,930,620,80,.9,1);boulder(s,1010,960,130,90);boulder(s,70,1010,120,80);birds(s,700,240,5,9);return end(s)
def ferry():
    s=Sheet(W,H,3105);r=s.r;sky(s,(350,220,.18),(470,130,.32),570);water(s,640,1150,n=44,t=.42);boat_m(s,430,700,30)
    P=[(1180,850,1),(960,872,.95),(780,892,.8),(640,900,.45)];s.lay(wash(s,s.warp(ribbon(s,[(a,b+26,p) for a,b,p in P],70),6,40),.42,6,.4,.2));ln(s,P,40,(.02,.75),.95,side=.35,water=.12)
    for x in range(660,1110,84): y=895-(x-660)*.09;ln(s,[(x,y,1),(x+jit(s,5),y+r.uniform(80,120),.35)],17,(.05,.8),.92,water=.12);r.random()<.8 and ln(s,[(x+6,y-6,1),(x+4+jit(s,3),y-r.uniform(50,80),.6)],10,(.05,.6),.9)
    ln(s,[(668,826,.5),(760,846,.8),(848,800,.5),(950,830,.7),(1090,790,.3)],6,(.1,.7),.8);hut(s,980,846,84);boat_m(s,430,930,104);boat_m(s,770,1040,60);folkline(s,((760,884,62,1),(796,882,58,2)));reeds(s,1050,1130,240,26,.9);reeds(s,120,1140,150,16,.8);birds(s,620,250,6,10);return end(s)
def gate():
    s=Sheet(W,H,2001);r=s.r;s.lay(hill(s,ridge(s,290,210,330),.18,170,5));s.lay(hill(s,ridge(s,430,170,240),.36,110,3,.6,0,.45));mist(s,520,60,.95);c=Cam(585,1010,122,-.5,dist=12,eye=.9)
    for X,Y,w_,t in ((-4.2,6,.9,.36),(-2.4,7,.8,.26),(4.6,6,.9,.34)): far(s,c,X,Y,w_,2.5,t)
    wx,wy,wh=2.55,1.25,2.35;A=lambda X,Y,Z:c(X*(1+.077*(1-Z/wh)),Y*(1+.11*(1-Z/wh)),Z);n=s.fbm(250,5);fade=np.clip(1.15-1.05*step(800,1030,s.Y+(s.fbm(190,4)-.5)*190),0,1)
    for q,t in (([c(-9,.3,1.7),c(-wx,.3,1.7),c(-wx,.3,0),c(-9,.3,0)],.42),([c(wx,.3,1.7),c(9,.3,1.7),c(9,.3,0),c(wx,.3,0)],.36)): m=s.warp(poly(s,q),6,70);s.lift(m);s.lay(wash(s,m,t,9,.5,.3,1.,200)*fade*step(.2,.6,s.fbm(210,4)))
    for q,t in (([A(wx,-wy,0),A(wx,wy,0),A(wx,wy,wh),A(wx,-wy,wh)],.97),([A(-wx,-wy,0),A(wx,-wy,0),A(wx,-wy,wh),A(-wx,-wy,wh)],.62)):
        m=s.warp(poly(s,q),5,60);s.lift(m*.98);s.lay(wash(s,m,t,4,.12,.35,1.,220)*fade);s.lay(m*np.exp(-np.clip(s.Y-min(p[1] for p in q),0,None)/38)*.4*n)
    for cx,cy in ((-1.7,1.6),(1.45,1.15),(-1.9,.8),(.9,1.85)):
        for _ in range(8): X,Z=cx+r.normal(0,.33),round((cy+r.normal(0,.22))/.14)*.14;st(s,A(X-.13,-wy,Z),A(X+.13,-wy,Z),3.4,(.2,.9),r.uniform(.35,.75));r.random()<.4 and st(s,A(X,-wy,Z),A(X,-wy,Z-.13),3,(.2,.8),.5)
    ar=[A(-.52,-wy,0)]+[A(np.cos(a)*.52,-wy,.95+np.sin(a)*.52) for a in np.linspace(np.pi,0,24)]+[A(.52,-wy,0)];m=blur(poly(s,ar),1.6);s.lay(m*np.clip(1-.75*step(900,1020,s.Y),0,1)*(.8+.3*s.tex(70,4)));ln(s,[(*p,.6+.5*np.sin(i/25*3.14)) for i,p in enumerate(ar)],8,(.0,.7),.95)
    ln(s,[(*A(-.4,-wy,wh-.02),.1),(*A(1.2,-wy,wh-.02),.9),(*A(wx,-wy,wh),1)],13,(.1,.9),.7,water=.3)
    q=[A(-.5,-wy,1.66),A(.5,-wy,1.66),A(.5,-wy,2.02),A(-.5,-wy,2.02)];s.lay(blur(poly(s,q),1)*.96);s.D*=1-glyph(s,FONT,'城門',31,*np.mean(q,0))*.95
    bh(s,c,0,.1,wh,1.95,.85,.78,.78,.4,5,1.,2,True)
    for P_,t in (([c(-wx,-wy,wh),c(wx,-wy,wh),c(wx,-wy,wh+.13),c(-wx,-wy,wh+.13)],.7),([c(wx,-wy,wh),c(wx,wy,wh),c(wx,wy,wh+.13),c(wx,-wy,wh+.13)],.95)): m=s.warp(poly(s,P_),3,30);s.lift(m);s.lay(wash(s,m,t,3,.1,.3,.9,110))
    for X in np.arange(-wx,wx-.2,.4): q=[c(X,-wy,wh+.1),c(X+.25,-wy,wh+.1),c(X+.25,-wy,wh+.31),c(X,-wy,wh+.31)];m=s.warp(poly(s,q),3,24);s.lift(m);s.lay(m*r.uniform(.6,.9)*(.6+.6*s.tex(40,4)));
    for Y in np.arange(-wy,wy-.2,.4): q=[c(wx,Y,wh+.1),c(wx,Y+.25,wh+.1),c(wx,Y+.25,wh+.31),c(wx,Y,wh+.31)];m=s.warp(poly(s,q),2,24);s.lift(m);s.lay(m*.95)
    
    for X in (-1.05,1.05): p=A(X,-wy-.05,1.5);lantern(s,p[0],p[1],13,1.1)
    air(s,.35);wetland(s,ridge(s,1110,50,300),.6,80);P=[(330,1230,1.5),(470,1110,.9),(552,1030,.5)];s.D*=1-blur(s.warp(ribbon(s,P,160),12,60),7)*.88
    for x,y,h_,st_ in ((536,1042,34,0),(556,1046,35,1),(500,1078,44,1)): walker(s,x,y,h_,True,None,bool(st_))
    sd_=grow(lambda T:np.mean(T[:,0]>330)*6+np.mean(T[:,1]>860)*6-min(1,T[:,0].std()/130),60,1130,640,.02,w=30,depth=7);t1=arbor(s,60,1130,640,.02,0,'D',.97,5,30,7,seed=sd_);crown(s,t1,420,6,'D',.8);arbor(s,1064,1150,400,-.06,0,'D',.5,5,16,6);rock(s,40,1150,120,90);birds(s,300,200,5,8);soak(s,.9,260,None,8,step(880,1050,s.Y)*step(.42,.66,s.fbm(190,4)));fibres(s);return s
def street():
    s=Sheet(W,H,2027);r=s.r;s.lay(hill(s,ridge(s,270,190,330),.17,160,5));s.lay(hill(s,ridge(s,410,140,240),.34,100,3,.6,0,.4));mist(s,500,54,.95)
    cg=Cam(505,640,34,-.5,dist=16,eye=0);q=[cg(-2.6,-.9,1.7),cg(2.6,-.9,1.7),cg(2.8,-.9,-1.2),cg(-2.8,-.9,-1.2)];m=s.warp(blur(poly(s,q),3),8,50);s.lay(wash(s,m,.42,8,.4,.3,1.,120)*np.clip(1.1-1.1*step(600,680,s.Y),0,1));bh(s,cg,0,0,1.7,1.9,.9,.8,.9,.4,3,.5,2,True);mist(s,690,40,1.)
    c=Cam(560,1010,112,-.55,dist=10,eye=1.5)
    pl=lambda u,v:(.852*u-.523*v,.523*u+.852*v)
    L=[(-.3,14.5,1.3,1.,1,.3),(3.4,13,1.3,1.1,2,.32),(-3.8,12.5,1.3,1.,1,.34),(2.2,9.6,1.2,1.05,1,.44),(-2.6,8.8,1.15,1.2,2,.5),(3.3,6.4,1.25,1.25,2,.66),(-3.5,5.4,1.3,1.05,1,.74),(2.75,3.,1.3,1.1,1,.88),(-3.3,1.9,1.35,1.4,2,.98)]+[(5.2,4.6,1.1,1.,1,.7),(-5.6,3.9,1.1,1.15,2,.74),(5.,.9,1.25,1.25,2,.97)]
    L.sort(key=lambda q:-q[1])
    for i,(a_,b_,w_,h_,tr,t) in enumerate(L):
        X,Y=pl(a_,b_);bh(s,c,X,Y,0,w_,.95,h_,.85,.34,3,t,tr,False,None,.12);p=c(X,Y-.95,0);z=c.k*10/(10+b_);m=np.exp(-((s.X-p[0])/(w_*z*1.5))**2-((s.Y-p[1]-4)/(z*.2))**2);s.D*=1-np.clip(m*(.5+.9*s.fbm(110,4)),0,1)*(.95 if t<.8 else .6)
        if i in (3,5): x_,y_=c(*pl(a_*.62,b_+1.2),0);T=arbor(s,x_,y_,250 if i==3 else 280,.0,0,'D',.6,5,13,6,seed=i+3);crown(s,T,220,5,'D',.55)
    P=[(610,1240,2.2),(520,1090,1.6),(600,980,1.),(560,890,.6),(590,830,.38),(560,795,.2)];s.D*=1-blur(s.warp(ribbon(s,P,170),16,90),9)*.9
    for i in range(20): u=r.random();q=path(P,20);a=q[int(u*(len(q)-1))];l=70*a[2]*r.uniform(.3,.9);X=a[0]+r.normal(0,46)*a[2];ln(s,[(X-l,a[1],.05),(X,a[1]+4,1),(X+l,a[1]-2,.05)],4+9*a[2],(.4,.98),.36,water=.45)
    p=c(*pl(1.6,2.),1.7);p=c(*pl(-3.4,.8),1.15);lantern(s,p[0],p[1],20,.9);p=c(*pl(1.75,5.6),1.1);lantern(s,p[0],p[1],13,.9)
    for u,v,z,ch,red in ((1.62,3.2,.36,'茶',False),(-1.85,3.9,.32,'米',False),(-1.42,1.2,.4,'酒',True)): p_=c(*pl(u,v),1.5);k_=c.k*10/(10+v);sign3(s,p_[0],p_[1],k_*z,k_*z*2.1,ch,red)
    for u,v in ((1.35,.7),(-1.3,3.4)): # stalls under an awning
        k_=c.k*10/(10+v);p_=c(*pl(u,v),0);[st(s,(p_[0]+g_*k_*.5,p_[1]),(p_[0]+g_*k_*.5,p_[1]-k_*1.05),5,(.0,.5)) for g_ in (-1,1)];ln(s,[(p_[0]-k_*.72,p_[1]-k_*.98,.4),(p_[0],p_[1]-k_*1.12,1),(p_[0]+k_*.72,p_[1]-k_*.95,.4)],k_*.3,(.0,.7),.8,side=.3,water=.2);ln(s,[(p_[0]-k_*.55,p_[1]-k_*.42,.6),(p_[0],p_[1]-k_*.4,1),(p_[0]+k_*.55,p_[1]-k_*.42,.5)],k_*.12,(.0,.7),.85);dabs(s,[(p_[0]+s.r.normal(0,k_*.26),p_[1]-k_*.5+jit(s,3)) for _ in range(16)],6,'R',.85,1.)
    for x,y,h_,k in ((548,806,26,0),(608,868,38,0),(452,1010,62,0),(676,1016,64,0),(566,826,30,0),(586,832,30,1),(572,888,40,0),(622,942,50,1),(560,1000,60,0),(588,1006,62,1),(486,1096,86,1)): walker(s,x,y,h_,True,None,bool(k))
    sd_=grow(lambda T:np.mean(T[:,0]<760)*6+np.mean(T[:,1]>820)*6-min(1,T[:,0].std()/130),1070,1170,680,-.06,w=30,depth=7);T=arbor(s,1070,1170,680,-.06,0,'D',.97,5,30,7,seed=sd_);crown(s,T,520,7,'D',.85);wetland(s,ridge(s,1180,26,200)+np.clip(900-np.arange(W),0,None)*.6,.8);rock(s,1010,1176,130,80)
    air(s,.35);birds(s,300,230,5,8);soak(s,.8,240,None,8,step(.5,.7,s.fbm(210,4))*step(1010,1120,s.Y));fibres(s);return s
def square():
    s=Sheet(W,H,3108);r=s.r;sky(s,(270,170,.17),(390,120,.3),480);c=Cam(610,960,134,-.18,dist=8.,eye=1.5)
    for X,Y,w,h,t,tr in ((-1.4,15,1.3,1.2,.3,2),(3.,16,1.3,1.1,.28,1),(6.4,13,1.4,1.2,.34,2),(-5.4,13,1.4,1.2,.32,1),(5.6,8.5,1.3,1.2,.52,1),(-4.6,8.,1.3,1.3,.54,2),(5.2,4.6,1.35,1.25,.82,2),(-5.4,4.4,1.4,1.2,.8,1)): bh(s,c,X,Y,0,w,.9,h,.85,.34,3,t,tr,False,None,.12);p=c(X,Y-.9,0);s.D*=1-np.exp(-((s.X-p[0])/190)**2-((s.Y-p[1]-6)/22)**2)*.8*s.fbm(110,4)
    mist(s,c(0,10,0)[1],14,.6);arch(s,c,1.15,5.6,1.9,2.5,'江湖',.97);floor_=[(r.uniform(140,1040),r.uniform(850,1080)) for _ in range(26)]
    for x,y in floor_: l=(y-700)*r.uniform(.12,.4);ln(s,[(x-l,y,.05),(x,y+3,1),(x+l,y-1,.05)],(y-740)*.035+2,(.35,.98),.36,water=.45)
    p=c(-2.05,2.3,0);T=tree(s,p[0],p[1],640,300,'D',.04,.95,GREEN,.075,left=-80,right=640);[ln(s,[(p[0]+x,p[1]-330+jit(s,26),.6),(p[0]+x+jit(s,3),p[1]-190+jit(s,30),.1)],3,(.1,.7),.6) for x in r.uniform(-130,210,16)];q=[(p[0]+96,p[1]-226),(p[0]+146,p[1]-228),(p[0]+146,p[1]-188),(p[0]+97,p[1]-186)];ln(s,[(p[0]+121,p[1]-320,.6),(p[0]+121,p[1]-228,.8)],4,.1);s.lift(poly(s,q));tint(s,poly(s,q),OCHRE,.85);s.lay(poly(s,q)*.25);ln(s,[(*q[3],.6),(*q[0],1),(*q[1],.8),(*q[2],.6)],5,(.0,.6));m=s.warp(poly(s,[(p[0]-120,p[1]+4),(p[0]+130,p[1]),(p[0]+134,p[1]+30),(p[0]-116,p[1]+34)]),5,40);s.lay(wash(s,m,.4,4,.2,.3));ln(s,[(p[0]-122,p[1]+4,.5),(p[0]+10,p[1],1),(p[0]+132,p[1]+1,.4)],9,(.05,.7),.85)
    folkline(s,((560,866,46,0),(590,870,48,2),(760,858,42,1),(820,900,58,1),(690,944,72,1),(480,946,70,2),(518,952,74,0),(900,866,44,0),(660,836,34,0)));birds(s,720,200,5,9);return end(s,.7,1060)
def hall():
    s=Sheet(W,H,3109);r=s.r;sky(s,(280,160,.17),(400,110,.28),500);c=Cam(610,1010,118,-.42,dist=12,eye=1.1);bh(s,c,-4.6,3.4,.3,1.3,.8,1.1,.8,.3,3,.42,1,False);bh(s,c,4.6,3.8,.3,1.3,.8,1.1,.8,.3,3,.42,1,False);mist(s,870,30,.6)
    q=[c(-3.2,-2.2,0),c(3.2,-2.2,0),c(3.2,2,0),c(3.2,2,.55),c(3.2,-2.2,.55),c(-3.2,-2.2,.55)];m=s.warp(poly(s,q),5,60);s.lay(wash(s,m,.4,5,.3,.3,1.,170));ln(s,[(*c(-3.2,-2.2,.55),.5),(*c(0,-2.2,.55),1),(*c(3.2,-2.2,.55),.9)],11,(.05,.8),.9)
    bh(s,c,0,0,.55,2.5,1.35,1.5,1.5,.5,5,1.,1,True,None,.24);stair(s,c,0,-2.1,-3.5,.85,.55,7);p=c(0,-1.45,1.98);plaque(s,p[0],p[1],'正堂',34);[lantern(s,*c(X,-1.6,1.45),26,.9) for X in (-1.45,1.4)];pine(s,120,1010,620,.02,.95);boulder(s,120,1040,110,70);tree(s,1050,1000,330,90,'D',-.05,.6,left=840);folkline(s,((520,1100,60,2),(846,1080,58,1),(880,1084,56,0)));birds(s,480,190,5,9);return end(s,.7,1090)
def palace():
    s=Sheet(W,H,3110);r=s.r;s.lay(hill(s,ridge(s,330,140,330),.13,150,6));mist(s,460,70,1.);c=Cam(570,1020,100,-.4,dist=14,eye=1.)
    for X,Y,w,t in ((-6.2,5,1.5,.34),(6.6,5.2,1.6,.34),(-5.2,1.6,1.4,.6),(5.6,1.9,1.4,.58)): bh(s,c,X,Y,.6,w,.9,1.2,1.,.36,3,t,1,True,None,.18,GAMBOGE)
    mist(s,850,40,.75)
    for i,(w,d,z) in enumerate(((4.4,3.6,0),(3.8,3.1,.42),(3.2,2.6,.84))): f=[c(-w,-d,z),c(w,-d,z),c(w,-d,z+.42),c(-w,-d,z+.42)];g=[c(w,-d,z),c(w,d,z),c(w,d,z+.42),c(w,-d,z+.42)];[s.lift(blur(poly(s,k),1)) for k in (f,g)];s.lay(wash(s,s.warp(poly(s,f),4,50),.26,4,.2,.3));s.lay(wash(s,s.warp(poly(s,g),4,50),.5,4,.2,.3));ln(s,[(*f[3],.4),(*c(0,-d,z+.42),1),(*f[2],.8),(*g[2],.3)],8,(.05,.85),.8);[ln(s,[(*c(x,-d,z+.42),1),(*c(x,-d,z+.62),.7)],7,(.0,.6),.7) for x in np.linspace(-w,w,13) if abs(x)>1.1]
    bh(s,c,0,0,1.26,2.5,1.4,1.5,1.3,.5,7,1.,2,True,None,.26,GAMBOGE);stair(s,c,0,-2.6,-5.,.95,1.26,12);folkline(s,((516,1140,50,0),(556,1150,52,1)));crane(s,250,430,0.1) if 0 else None;birds(s,220,300,6,10);mist(s,1150,30,.7);return end(s,.6,1100)
def temple():
    s=Sheet(W,H,3111);r=s.r;sky(s,(330,230,.18),(480,190,.3),620);crags(s,880,880,640,190,.6,190,3,.55);crags(s,180,900,470,170,.66,150,3,.5);mist(s,720,56,.9);s.lay(hill(s,(ridge(s,930,60,240)+np.abs(np.arange(W)-590)**1.55*.012).astype(F),.7,90,3,.55,0,.5));c=Cam(590,900,96,-.45,dist=13,eye=.8)
    bh(s,c,3.9,2.4,.2,1.2,.8,1.,.8,.3,3,.5,1,True);bh(s,c,-3.8,2.2,.2,1.2,.8,1.,.8,.3,3,.5,1,True);bh(s,c,0,0,0,2.2,1.2,1.2,1.15,.46,5,1.,2,True,None,.24);p=c(0,-1.25,1.62);P=[(590,1240,1.6),(640,1130,1.),(560,1030,.7),(600,930,.42)];s.D*=1-blur(s.warp(ribbon(s,P,120),10,60),5)*.85
    for i in range(15): u=i/14;a=path(P,20)[int((1-u)*56)];k=.35+1.1*(1-u);ln(s,[(a[0]-52*k,a[1]+jit(s,2),.1),(a[0],a[1]+3,1),(a[0]+52*k,a[1]+jit(s,2),.1)],10*k,(.15,.9),.7,water=.2)
    pine(s,150,980,460,.06,.95);pine(s,1000,1000,560,-.1,.97);walker(s,590,1064,58,False);walker(s,640,1130,74,True,None,True);mist(s,1180,40,.7);birds(s,300,220,5,10);return end(s,.7,1090)
def tower():
    s=Sheet(W,H,3112);r=s.r;sky(s,(330,220,.18),(480,150,.32),600);c=Cam(630,960,80,-.48,dist=16,eye=.6);[bh(s,c,X,3.2,0,1.2,.7,.9,.7,.3,3,.44,1,False) for X in (-4.6,4.8)];mist(s,880,30,.7);bh(s,c,0,0,0,2.1,1.4,1.45,.95,.5,5,1.,4,True,None,.24,None,.85);p=c(0,-1.45,1.75);lantern(s,*c(-1.8,-1.6,1.5),20,.8);lantern(s,*c(1.8,-1.6,1.5),20,.8);s.lay(hill(s,ridge(s,1000,26,260),.6,70,3,.6));s.D*=1-np.exp(-((s.X-610)/110)**2-((s.Y-1010)/40)**2)*.8;willow(s,150,1040,560,80,.9);boulder(s,980,1060,130,100);folkline(s,((580,1030,56,0),(620,1040,60,1),(760,1020,50,2)));birds(s,860,230,5,9);return end(s,.7,1080)
def pagoda():
    s=Sheet(W,H,3113);r=s.r;sky(s,(360,240,.18),(500,180,.32),620);c=Cam(600,970,74,-.6,dist=22,eye=.4);bh(s,c,-3.6,2.,0,1.3,.8,.9,.8,.3,3,.5,1,False);mist(s,900,26,.6);z=0;w=1.45
    for i in range(7): h=.92*(.94**i);bh(s,c,0,0,z,w,w,h,.42*(.95**i),.44,3,1.-.02*i,1,True,None,.16);z+=h*1.1+.2*(.95**i);w*=.9
    a=c(0,0,z+.1);ln(s,[(a[0],a[1],1),(a[0]+1,a[1]-100,.2)],15,(.0,.4));[ln(s,[(a[0]-16+i*4,a[1]-24-i*16,.3),(a[0],a[1]-22-i*16,1),(a[0]+16-i*4,a[1]-24-i*16,.3)],7,0) for i in range(4)]
    s.lay(hill(s,ridge(s,990,30,240),.8,80,2,.6));s.D*=1-np.exp(-((s.X-600)/120)**2-((s.Y-1000)/40)**2)*.7;pine(s,220,1050,470,.06);tree(s,950,1040,380,110,'D',-.05,.85,left=720);folkline(s,((560,1030,46,0),(640,1050,56,1)));birds(s,230,260,6,10);return end(s,.8,1100)
def village():
    s=Sheet(W,H,3114);r=s.r;sky(s,(360,220,.18),(490,130,.32),590)
    for y,t in ((700,.3),(790,.4)): s.lay(hill(s,ridge(s,y,60,320),t,60,3,.6));mist(s,y+60,20,.6)
    hut(s,870,760,46);hut(s,700,730,36);hut(s,300,770,42);[tree(s,x,y,h,40,'D',0,.55) for x,y,h in ((960,764,150),(620,736,120),(380,776,130))];mist(s,820,24,.7)
    hut(s,470,960,112,True,OCHRE,-.45);hut(s,800,990,84,False,OCHRE,.5);tree(s,190,1000,540,200,'D',.05,.95,right=420);[(ln(s,[(1010-i*46+jit(s,6),1080+i*2,1),(1012-i*46+jit(s,8),1010+i*2+jit(s,9),.4)],10,(.05,.8),r.uniform(.5,.9))) for i in range(9)];ln(s,[(620,1062,.1),(800,1048,.9),(1020,1040,.1)],8,(.1,.9),.75)
    P=[(330,1220,1.4),(430,1110,.9),(600,1030,.6),(640,900,.3)];s.D*=1-blur(s.warp(ribbon(s,P,110),10,60),5)*.75;walker(s,420,1096,70,True,None,True);walker(s,640,996,44,False);blots(s,256,1100,54,16,20,9,.9);dabs(s,[(256+r.normal(0,40),1096+r.normal(0,8)) for _ in range(14)],7,'R',.8,.9);birds(s,560,240,5,10);return end(s)
def forest():
    s=Sheet(W,H,3115);r=s.r;s.lay(wash(s,np.ones((H,W),F)*step(120,420,s.Y)*(1-step(760,980,s.Y)),.12,60,1.2,.05,1.,300))
    for i in range(13): x=r.uniform(-10,1130);a=r.uniform(-.03,.03)*900;ln(s,[(x,920,1.1),(x+a*.4+jit(s,8),560,.9),(x+a,80,.6)],r.uniform(16,38),(.1,.7),r.uniform(.12,.26),water=.4)
    for x,y in ((220,200),(520,130),(820,200),(1010,320),(90,360)): s.lay(wash(s,s.warp(poly(s,[(x-150,y),(x-60,y-80),(x+90,y-70),(x+160,y+10),(x+40,y+70),(x-90,y+60)]),40,90),.3,16,1.,.2,1.,90))
    mist(s,880,70,.95)
    for x,w,t in ((930,54,.62),(350,46,.5),(690,38,.42)): ln(s,[(x-6,1030,1.25),(x-14,720,.95),(x+16,360,.8),(x+4,-10,.6)],w,(.15,.6),t,side=.35,water=.2)
    for (x,y,t) in ((930,290,.7),(690,200,.5),(330,210,.55)): T=[(x+r.normal(0,120),y+r.normal(0,60)) for _ in range(70)];crown(s,T,460,9,'D',t)
    ln(s,[(110,1240,1.6),(180,980,1.05),(140,700,.95),(206,400,.85),(170,-30,.7)],120,(.2,.62),.98,side=-.36,water=.2,bleed=9);[ln(s,p,w_,(.05,.6),.96) for p,w_ in (([(196,520,1),(320,430,.7),(470,420,.4),(600,360,.08)],36),([(176,350,1),(70,240,.6),(-30,220,.2)],34),([(360,428,.8),(420,330,.5),(520,280,.06)],18))];T=[(420+r.normal(0,110),370+r.normal(0,56)) for _ in range(80)]+[(70+r.normal(0,90),180+r.normal(0,60)) for _ in range(60)];crown(s,T,900,10,'D',.95);tint(s,np.exp(-((s.X-420)/220)**2-((s.Y-380)/110)**2)*step(.05,.4,blur(s.D,4)),GREEN,.7)
    ln(s,[(1100,1240,1.4),(1050,900,1),(1084,520,.85),(1040,30,.7)],88,(.2,.65),.97,side=.35,water=.15);s.lay(hill(s,ridge(s,1070,40,220),.8,80,2,.6));P=[(560,1210,1.2),(630,1100,.7),(560,1010,.36),(604,940,.16)];s.D*=1-blur(s.warp(ribbon(s,P,170),14,70),7)*.88;walker(s,590,1070,70,True,None,True);reeds(s,330,1140,110,16,1);reeds(s,860,1140,110,16,1);return end(s,.8,1080)
def zhulin():
    s=Sheet(W,H,116);r=s.r
    for i in range(8): bamboo(s,r.uniform(0,1120),1000,r.uniform(760,1050),r.normal(0,.05),r.uniform(.1,.2),22,3)
    cloud(s,-200,1300,880,80,.85)
    for x,h,l,t,w,c in ((880,1080,-.04,.7,38,None),(330,1040,.03,.62,34,None),(150,1160,.05,.98,58,GREEN),(1010,1200,-.09,.95,54,None)): bamboo(s,x,1180,h,l,t,w,9 if c is None else 15,c)
    ground(s,1090,.7,30,70);boulder(s,680,1130,120,110);walker(s,560,1080,92,True);return end(s,.6,1060,.2)
def tao():
    s=Sheet(W,H,3117);r=s.r;sky(s,(340,220,.17),(480,150,.28),600);[tree(s,x,740,170,60,'R',0,.4) for x in (640,760,900)];hut(s,1000,760,38);mist(s,790,30,.8);s.lay(hill(s,(ridge(s,960,40,260)+np.exp(-((np.arange(W)-590)/150)**2)*150).astype(F),.55,80,3,.6));P=[(640,1240,2.),(560,1080,1.2),(660,960,.7),(590,860,.36),(630,790,.16)];m=s.warp(ribbon(s,P,190),16,80);s.D*=1-blur(m,6)*.93;tint(s,blur(m,8),BLUE,.32);[ln(s,[(x-40,y,.05),(x,y+3,1),(x+44,y,.05)],5,(.4,.98),.4,water=.4) for x,y in ((600+r.normal(0,60),r.uniform(960,1160)) for _ in range(16))]
    boat_m(s,600,1060,56);tree(s,200,1050,720,240,'R',.06,.7,left=-60,right=560);tree(s,980,1070,520,200,'R',-.05,.62,left=700);dabs(s,[(r.uniform(120,1040),r.uniform(640,1170)) for _ in range(60)],6,'R',.7,.9);birds(s,560,240,5,9);return end(s)
def feng():
    s=Sheet(W,H,2002);r=s.r;s.lay(hill(s,ridge(s,290,220,320),.18,170,5));s.lay(hill(s,ridge(s,430,140,240),.34,110,3,.6,0,.4));moon(s,350,170,36);mist(s,520,50,.9)
    c0=Cam(830,574,46,-.5,dist=14,eye=.6);bh(s,c0,-3.2,1.2,0,1.1,.7,.7,.8,.3,3,.4,1,False);bh(s,c0,3.6,1.5,0,1.1,.7,.7,.8,.3,3,.36,1,False);bh(s,c0,0,0,0,2.1,1.2,1.,1.1,.45,5,.62,2,True)
    for i in range(5): z=74-9*i;p=(545,520-i*26);s.lay(blur(poly(s,[(p[0]-z*.2,p[1]),(p[0]+z*.2,p[1]),(p[0]+z*.17,p[1]-24),(p[0]-z*.17,p[1]-24)]),1.5)*.34);ln(s,[(p[0]-z*.52,p[1]-24,.1),(p[0]-z*.3,p[1]-17,1),(p[0]+z*.3,p[1]-17,1),(p[0]+z*.52,p[1]-24,.1)],9,(.0,.6),.55)
    st(s,(545,402),(545,356),3.4,(.0,.3),.55);mist(s,606,34,1.);cf=Cam(560,728,52,0,dist=20,eye=1.)
    for X,w,h,t in ((-8.6,1.1,.8,.4),(-6.2,1.2,1.1,.5),(-3.4,.9,.8,.36),(-1.,1.,.9,.4),(1.6,.9,.8,.36),(4.2,1.2,1.15,.5),(7.2,1.1,.8,.42)): far(s,cf,X,.6,w,h,t)
    for x in (150,372,470,706,800,1000): blots(s,x,672,40,22,14,9,.5)
    mist(s,770,22,.85)
    x0,x1,yb=392,884,904;cx=(x0+x1)/2;Rr=114;top=lambda x:yb-44-152*np.cos(np.clip((x-cx)/(x1-x0)*np.pi,-1.57,1.57))**1.3;xs=np.linspace(x0,x1,40)
    ch=Cam(1010,850,94,0,dist=9,eye=1.1);bh(s,ch,-.62,1.3,0,.5,.45,.85,.5,.2,2,.7,1,False,-1,.06);bh(s,ch,.72,.9,0,.78,.6,1.15,.7,.24,3,.97,2,False,-1,.06);cl=Cam(120,850,94,0,dist=9,eye=1.1);bh(s,cl,1.45,1.5,0,.5,.4,.8,.45,.2,2,.6,1,False,1,.06);bh(s,cl,-.1,1.1,0,.95,.55,1.,.6,.22,3,.85,1,False,1,.06)
    for a,b in (((-20,850),(x0+20,854)),((x1-20,854),(1140,848))):
        q=[a,b,(b[0],b[1]+54),(a[0],a[1]+54)];m=s.warp(poly(s,q),7,60);s.lift(m);s.lay(wash(s,m,.62,5,.25,.35,1.,150)*np.clip(1.2-.7*(s.Y-852)/54,0,1));ln(s,[(*a,.7),((a[0]+b[0])/2,a[1]+3,1),(*b,.8)],11,(.0,.6))
        for _ in range(16): X,Y=r.uniform(a[0]+20,b[0]-20),866+16*r.integers(0,3);st(s,(X-18,Y),(X+18,Y+jit(s,1)),3.2,(.2,.9),r.uniform(.3,.7))
    q=[(x,top(x)) for x in xs]+[(x1+10,yb),(x0-10,yb)];s.lift(blur(poly(s,q),1));m=s.warp(poly(s,q),3,40)*(1-blur(disc(s,cx,yb,Rr),1));s.lay(wash(s,m,.66,3,.1,.3,1.,130));s.lay(m*step(.2,1,(s.X-cx)/250)*.3*s.fbm(90,4))
    for _ in range(26): X=r.uniform(x0+20,x1-20);Y=yb-14*r.integers(1,11);top(X)<Y-14 and np.hypot(X-cx,Y-yb)>Rr+26 and st(s,(X-13,Y),(X+13,Y),3,(.2,.9),r.uniform(.35,.75))
    ln(s,[(cx+np.cos(a)*(Rr+5),yb-np.sin(a)*(Rr+5),.6+.5*np.sin(a)) for a in np.linspace(np.pi,0,12)],12,(.0,.6));ln(s,[(x,top(x),.7+.4*np.sin(i/39*3.1)) for i,x in enumerate(xs)][::3],9,(.0,.5))
    px=np.linspace(x0+10,x1-10,14);ln(s,[(x,top(x)-27,.8) for x in np.linspace(x0+6,x1-6,14)],5,(.0,.7),.92);[st(s,(a,top(a)),(a+jit(s,1),top(a)-33),5,(.0,.4)) for a in px];[walker(s,x,top(x)-3,h_,True,None,bool(k)) for x,h_,k in ((612,38,1),(640,36,0),(716,38,1))]
    for i in range(5): ln(s,[(300-i*3,862+i*11,.6),(330,864+i*11,1),(362+i*6,862+i*11,.4)],7,(.0,.7),.9)
    walker(s,322,866,36);walker(s,948,850,38,True,None,True);y1=908;o=np.zeros_like(s.D);o[y1:y1+260]=cv2.flip(blur(s.D,2)[y1-260:y1],0)*np.linspace(.7,.0,260)[:,None].astype(F);o=cv2.remap(o,(s.X+(s.fbm(40,3,ax=4,ay=.7)-.5)*46).astype(F),s.Y,cv2.INTER_LINEAR);s.lay(blur(o,3)*step(.2,.62,s.fbm(90,4,ax=3,ay=.5)))
    air(s,.3);boat_m(s,905,985,42,.85);boat_m(s,478,975,36,.75);boat_m(s,650,1062,70)
    for i in range(26): y=r.uniform(960,1165);x=r.uniform(240,1040);l=r.uniform(40,130);ln(s,[(x-l,y,.05),(x-l*.2,y+4,1),(x+l,y-2,.05)],r.uniform(4,12),(.4,.98),r.uniform(.2,.5),water=.45)
    wetland(s,ridge(s,1130,30,200)+np.clip(np.arange(W)-300,0,None)*.6,.97);kw_=dict(w=44,depth=7);want=lambda T:np.mean(T[:,0]>560)*6+np.mean(T[:,1]>690)*8+np.mean(T[:,1]<170)*2-min(1,T[:,0].std()/190)-(T[:,0].max()>470);sd_=grow(want,110,1112,850,.03,**kw_);tp=arbor(s,110,1112,850,.03,0,'R',.97,5.6,44,7,seed=sd_);s.lay(flung(s,250,430,60,130,4),'R');crown(s,tp,2300,6.5,'R',.95);rock(s,40,1140,110,80);reeds(s,280,1172,120,22,1.1);dabs(s,[(r.uniform(150,960),r.uniform(560,1130)) for _ in range(40)],6,'R',.9,.9);birds(s,640,230,5,8);soak(s,.8,240,None,8,step(860,1000,s.Y)*step(.5,.7,s.fbm(190,4)));fibres(s);return s
def road():
    s=Sheet(W,H,3119);r=s.r;sky(s,(350,240,.18),(490,150,.32),590);P=[(180,1240,2.),(430,1090,1.4),(690,960,.95),(560,850,.55),(430,780,.34),(520,712,.2),(590,664,.1)]
    for y,a,t in ((710,60,.36),(850,70,.56),(1000,60,.82)): s.lay(hill(s,ridge(s,y,a,320),t,66,2,.6,0,.4))
    s.D*=1-blur(s.warp(ribbon(s,P,180,.03),16,80),6)*.93;hut(s,280,826,58);tree(s,200,822,170,50,'D',0,.6);tree(s,900,1020,600,240,'D',-.05,.95,left=560);q=[(748,1096),(750,1006),(768,984),(792,988),(802,1010),(800,1098)];m=s.warp(poly(s,q),4,30);s.lift(m);s.lay(wash(s,m,.55,3,.2,.4));walker(s,560,1040,92,True,None,True);walker(s,520,826,40,True);walker(s,488,806,34,False);birds(s,260,250,6,10);reeds(s,300,1140,90,16,1);return end(s)
def terrace():
    s=Sheet(W,H,3120);r=s.r;s.lay(hill(s,ridge(s,440,260,330),.16,170,5));crags(s,240,1000,640,170,.42,170,3,.5);mist(s,740,70,.95);yy=ridge(s,890,40,200)+np.where(np.arange(W)<520,(520-np.arange(W))*1.5,0);s.lay(hill(s,yy.astype(F),.97,220,2,.5,0,.7));c=Cam(790,884,96,-.4,dist=11,eye=.6)
    q=[c(-1.5,-1.2,0),c(1.5,-1.2,0),c(1.5,1.2,0),c(-1.5,1.2,0)];s.lift(blur(poly(s,q),6)*.8);[st(s,c(X,Y,0),c(X,Y,1.75),9,(.05,.6),.8,'R') for X,Y in ((-1.2,.9),(1.2,.9),(-1.2,-.9),(1.2,-.9))];ln(s,[(*c(-1.3,-.95,.5),.3),(*c(-.4,-.95,.5),1),(*c(-.3,-.95,.5),.2)],7,(.05,.7),.85);ln(s,[(*c(.4,-.95,.5),.2),(*c(1.3,-.95,.5),1),(*c(1.3,.95,.5),.3)],7,(.05,.7),.85);[st(s,c(X,-.95,0),c(X,-.95,.5),4) for X in (-1,-.7,.6,.9)];person(s,c,-.1,0,1.4);roof3(s,c,0,0,1.75,1.75,1.45,.12,1.15,.3,1.);p=c(0,0,2.9);ln(s,[(p[0],p[1]+8,1.1),(p[0],p[1]-34,.2)],17,(.0,.3));ln(s,[(*c(-1.5,-1.2,0),.3),(*c(0,-1.2,0),1),(*c(1.5,-1.2,0),.6)],13,(.05,.8),.9);pine(s,1030,930,500,-.16);birds(s,250,270,6,10);mist(s,1130,50,.8);return end(s,.6,1060,.25)
def desert():
    s=Sheet(W,H,121);sun(s,780,300,82);s.lay(hill(s,ridge(s,520,70,420),.14,70,3,.3));r=s.r
    for y,a,t in ((680,130,.3),(850,170,.42),(1040,170,.55)):
        yy=ridge(s,y,a,520,1);m=step(-2,3,s.Y-yy[None,:]);s.D*=1-m*.97;s.Q*=1-m*.95;tint(s,m*np.exp(-np.clip(s.Y-yy[None,:],0,None)/150),OCHRE,.34);s.lay(hill(s,yy,t,46,1.6,.3))
        for i in range(14): x=r.uniform(-40,1000);d=r.uniform(20,170);X=np.clip([x,x+70,x+150],0,W-1);ln(s,[(X[0],yy[int(X[0])]+d,.1),(X[1],yy[int(X[1])]+d+8,1),(X[2],yy[int(X[2])]+d+4,.1)],4,(.3,.7),.4)
    for i in range(6):
        x,y,z=330+i*74+jit(s,6),800-i*9+jit(s,3),30-i*2.6;t_=.95-.09*i;ln(s,[(x-z*.9,y-z*.95,.35),(x-z*.35,y-z*1.2,.85),(x+z*.3,y-z*1.18,.9),(x+z*.85,y-z*.95,.35)],z*.75,(.0,.6),t_,water=.1);[ln(s,[(x+d*z,y-z*1.3,.9),(x+d*z,y-z*1.72,.25)],z*.42,(.0,.4),t_) for d in (-.3,.32)];ln(s,[(x-z*.85,y-z*1.,.8),(x-z*1.25,y-z*1.05,.6),(x-z*1.3,y-z*1.75,.55),(x-z*1.62,y-z*1.74,.5)],z*.24,(.0,.4),t_);[ln(s,[(x+d*z,y-z*.8,.9),(x+d*z*1.04+jit(s,1.5),y,.35)],z*.15,(.0,.6),t_) for d in (-.62,-.44,.46,.66)]
    walker(s,252,808,62,True,None,True);return end(s,.6,1060,.2)
def graves():
    s=Sheet(W,H,3122);r=s.r;sky(s,(400,200,.18),(520,120,.28),620);moon(s,820,260,52);s.lay(hill(s,ridge(s,960,60,300),.66,100,3,.6));tree(s,220,1010,680,0,'D',.03,.97,None,.06,left=-60,right=560,bare_=True)
    for (x,y,h,l) in ((520,950,150,-.05),(740,985,200,.04),(940,950,130,.1),(640,900,70,.03),(860,896,64,-.06)):
        w=h*.3;t=.4 if h<100 else .72;q=[(x-w,y),(x-w+l*h,y-h*.86),(x-w*.5+l*h,y-h),(x+w*.55+l*h,y-h*.98),(x+w+l*h,y-h*.84),(x+w,y)];m=s.warp(poly(s,q),6,40);s.lift(m);s.lay(wash(s,m,t,3,.2,.45,1.,70)*np.clip(.5+.7*(s.X-x)/w,.3,1.1));ln(s,[(x-w,y,.2),(x-w+l*h,y-h*.86,.8),(x-w*.4+l*h,y-h,1)],8,(.05,.85),t);h>100 and ln(s,[(x+l*h*.6,y-h*.75,1),(x+l*h*.3,y-h*.35,.3)],9,(.3,.9),.5)
    [ln(s,[(x-20,y+4,.2),(x,y,1),(x+18,y-8,.8),(x+30,y-4,.1)],18,.05) for x,y in ((352,430),(690,776))];[ln(s,[(x-12,y,.1),(x,y+2,1),(x+13,y+4,.1)],12,(.1,.8),.7,'R' if i%4==0 else 'D') for i,(x,y) in enumerate((r.uniform(420,900),r.uniform(1010,1110)) for _ in range(14))];reeds(s,420,1020,120,24,1.4);reeds(s,980,1040,100,16,1.);walker(s,620,1064,66,True);mist(s,900,20,.5);return end(s)
def camp():
    s=Sheet(W,H,3123);r=s.r;sky(s,(330,220,.2),(450,140,.36),560)
    def tent(x,y,w,t):
        h=w*1.05;q=[(x-w,y),(x-w*.8,y-h*.36),(x-w*.3,y-h*.72),(x,y-h),(x+w*.3,y-h*.72),(x+w*.8,y-h*.36),(x+w,y)];m=s.warp(poly(s,q),w*.03,60);s.lift(blur(m,1));u=(s.X-x)/w;s.lay(wash(s,m,t,max(2,w*.02),.2,.35,1.,w*.8)*np.clip(.35+.9*u+.3*s.fbm(90,4),.1,1.05))
        for k in np.linspace(-.9,.95,7 if w>150 else 4): ln(s,[(x,y-h*.97,.5),(x+k*w*.5,y-h*.56,.9),(x+k*w,y-3,.4)],w*.045,(.15,.95),t*r.uniform(.5,.95),side=.3,water=.2)
        w>80 and fill(s,[(x-w*.17,y),(x-w*.02,y-h*.55),(x+w*.03,y-h*.55),(x+w*.17,y)],.95*min(1,t*1.3),.3,smooth=3);ln(s,[(x-w*.84,y-h*.33,.3),(x-w*.2,y-h*.25,1),(x+w*.4,y-h*.26,.9),(x+w*.84,y-h*.33,.3)],w*.06,(.05,.8),t)
    for x,y,w,t in ((200,740,60,.28),(420,720,54,.24),(700,726,58,.26),(930,740,64,.3),(300,810,84,.46),(900,820,96,.5)): tent(x,y,w,t)
    mist(s,840,30,.7);tent(570,1010,270,.86);flag(s,180,1070,520,1,True);flag(s,960,1060,440,-1,True);flag(s,820,850,170,1,True)
    for i in range(7): X=70+i*30+jit(s,7);ln(s,[(X,1130+jit(s,8),1),(X+20+jit(s,8),970+jit(s,24),.2)],12,(.0,.7),r.uniform(.6,.95))
    s.lay(hill(s,ridge(s,1070,24,240),.55,60,3,.6));x,y=800,1040;[ln(s,[(x+d,y,.8),(x+d*.4+jit(s,6),y-40,1),(x+d*.2+jit(s,8),y-90-abs(jit(s,20)),.05)],22,(.0,.7),.9,'R') for d in (-16,0,15)];s.lay(np.exp(-((s.X-x)/80)**2-((s.Y-y+40)/70)**2)*.16,'R');folkline(s,((760,1056,64,2),(850,1058,66,0),(420,1080,72,1)));return end(s,.6,1090)
def garden():
    s=Sheet(W,H,124);q=[(-10,1000),(-10,330),(1130,330),(1130,1000)];s.lay(wash(s,poly(s,q),.13,10,.2,.2,.8));
    ln(s,[(-20,318,.9),(300,304,1),(700,312,.9),(1140,300,.8)],40,(.0,.6),.97,side=.35);x=-10
    while x<1130: g=s.r.uniform(26,60);s.r.random()<.8 and ln(s,[(x,330+jit(s,4),.9),(x+jit(s,4),352+jit(s,7),.5)],s.r.uniform(12,24),(.0,.7),s.r.uniform(.3,.8),water=.2);x+=g
    ln(s,[(-10,366,.4),(560,372,1),(1130,364,.2)],9,(.1,.8),.7);x,y,R=590,730,290;s.lift(blur(disc(s,x,y,R),3));back_=ridge(s,640,140,200);d=disc(s,x,y,R-8);s.lay(hill(s,back_,.3,90,3)*d);an=np.linspace(-1.2,5.1,12);ln(s,[(x+np.cos(a)*R,y+np.sin(a)*R,[.6,1,1.1,1.1,1,1,.9,.9,.8,.7,.6,.4][i]) for i,a in enumerate(an)],64,(.0,.75),.97,side=.3)
    k=s.D.copy();bamboo(s,760,980,520,-.08,.7,20,16,GREEN);boulder(s,540,960,110,150);ln(s,[(420,820,.5),(520,790,.8),(640,800,.2)],0.1,0);willow(s,120,1050,600,60,.9);boulder(s,980,1080,120,200);ground(s,1010,.4,14,60);[blots(s,880+i*70,1090,46,22,14,14,.8,'R') for i in range(3)];return end(s,.6,1060,.2)
def crane_(s,x,y):
    """A crane going over: two wings and a neck."""
    ln(s,[(x-70,y-40,.05),(x-34,y-30,1),(x,y,.7)],26,(.05,.8),.6,water=.4);ln(s,[(x+66,y-52,.05),(x+30,y-34,1),(x,y,.7)],24,(.05,.8),.6,water=.4);ln(s,[(x-70,y-40,.8),(x-86,y-32,.05)],18,.1);ln(s,[(x+66,y-52,.8),(x+84,y-46,.05)],16,.1);ln(s,[(x-6,y+4,1),(x+26,y+10,.7),(x+54,y+4,.4)],9,.1,.9);ln(s,[(x+50,y+3,.8),(x+57,y+3,1)],7,0,1,'R');ln(s,[(x-4,y+4,.8),(x-46,y+18,.2)],5,.1)
def falls():
    s=Sheet(W,H,128);r=s.r;back(s,330,220,.2);x=580;n=np.arange(W)
    for side,tn in ((-1,.97),(1,.98)):   # two cliffs, and the gap the water found
        y0=ridge(s,300 if side<0 else 250,120,170);u=side*(n-x);yy=np.where(u>78+18*np.sin(n/9.),y0+np.clip(170-u,0,None)*.7,4000);yy=np.where(u>78,yy+np.clip(u-330,0,None)*.35,4000).astype(F);m=step(-2,3,s.Y-yy[None,:]);jag=s.X+(s.fbm(150,5)-.5)*110;m=cv2.remap(m,jag,s.Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);e=np.exp(-np.clip(side*(jag-x)-78,0,None)/120);s.D*=1-m*.9
        s.lay(m*(hill(s,np.minimum(yy,1300),tn,330,1.6,.5,0,.85)+e*.75*step(.4,.62,s.fbm(34,4,ax=.45,ay=3.4)))*(1-step(860,1010,s.Y+(s.tex(120,4)-.5)*160)))
    for i in range(34): X=r.normal(0,.5);a=250+r.uniform(0,420);ln(s,[(x+X*70,a,.1),(x+X*76+jit(s,4),a+140,.9),(x+X*92,min(930,a+r.uniform(260,480)),.05)],r.uniform(3,15),(.3,.95),r.uniform(.12,.5),water=.35)
    tint(s,np.exp(-((s.X-x)/92)**4)*step(250,340,s.Y)*(1-step(820,960,s.Y))*step(.25,.7,s.tex(120,4)),BLUE,.5)
    s.D*=1-np.exp(-((s.X-x)/250)**2-((s.Y-950)/80)**2)*.96;cloud(s,-200,1300,1000,36,.7);pine(s,250,300,250,.2);pine(s,905,330,300,-.2);boulder(s,380,1070,130,100);boulder(s,780,1080,160,120);ripples(s,1050,1180,240,900,26,.7);walker(s,790,975,92,True,None,True);return end(s,.6,1060,.2)
def cave():
    s=Sheet(W,H,129);r=s.r;c=(570,640);th=np.linspace(0,6.283,16,endpoint=False);P=np.c_[c[0]+np.cos(th)*330*(1+r.normal(0,.08,16)),c[1]+np.sin(th)*380*(1+r.normal(0,.07,16))];m=s.warp(poly(s,P),26,120);d=np.hypot((s.X-c[0])/1.05,(s.Y-c[1])*.95);s.lay((1-m)*np.exp(-np.clip(d-300,0,None)/170)*(.6+.6*s.fbm(130,5))*.99)
    s.lay((1-m)*step(.38,.62,s.fbm(90,5))*np.exp(-np.clip(d-300,0,None)/330)*.6);ed=m-cv2.erode(m,np.ones((5,5)));s.lay(blur(ed,1.5)*1.6*(.5+.7*s.fbm(60,4)))
    for j,k_ in enumerate((1.12,1.3,1.5)):
        for i in range(7): a=r.uniform(0,6.28);e=a+r.uniform(.25,.6);q=[(c[0]+np.cos(v)*335*k_*(1+.03*np.sin(9*v)),c[1]+np.sin(v)*385*k_*(1+.03*np.cos(8*v)),p) for v,p in zip(np.linspace(a,e,4),(.2,1,.8,.1))];ln(s,q,r.uniform(12,30),(.2,.7),.9-.15*j,side=.3)
    for x,l,w_ in ((360,90,34),(420,210,46),(470,80,26),(640,60,22),(700,160,38),(760,250,50),(810,110,30)): y0_=300+abs(x-570)**1.5*.02;ln(s,[(x,y0_-70,1.3),(x+jit(s,5),y0_+l*.4,.7),(x+jit(s,7),y0_+l*.75,.03)],w_,(.05,.8),r.uniform(.55,.95),side=.35,water=.25)
    ymist=hill(s,ridge(s,700,150,180),.24,80,3)*blur(m,6);s.lay(ymist);s.lay(hill(s,ridge(s,940,50,200),.8,60,2)*blur(m,6));walker(s,560,934,84,True);ln(s,[(584,892),(610,846)],4,0);lantern(s,612,868,15,.5);tint(s,np.exp(-((s.X-612)/110)**2-((s.Y-868)/90)**2),GAMBOGE,.7);s.D*=1-step(.62,1.02,np.hypot((s.X-565)/600,(s.Y-610)/640)+(s.fbm(160,4)-.5)*.3);return end(s,.6,1060,.2)
def deep():
    s=Sheet(W,H,3130);r=s.r;tint(s,np.exp(-((s.X-560)/440)**2-((s.Y-560)/460)**2)*step(.15,.6,s.fbm(240,4)),BLUE,.55);s.lay(wash(s,np.ones((H,W),F)*(1-step(200,760,s.Y)),.2,60,1.2,.05,1.,300))
    for i in range(10): x=r.uniform(120,980);ln(s,[(x,40,.5),(x-60,460,1),(x-150,900,.1)],r.uniform(40,100),(.5,.98),.16,water=.6)
    c=Cam(600,960,96,-.45,dist=13,eye=.6);bh(s,c,-3.8,2.4,0,1.2,.8,1.,.8,.3,3,.36,1,True);bh(s,c,4.,2.6,0,1.2,.8,1.,.8,.3,3,.34,1,True);bh(s,c,0,0,0,2.2,1.2,1.25,1.15,.46,5,.8,2,True,None,.26);mist(s,970,40,.8);s.lay(hill(s,ridge(s,1050,50,240),.7,80,3,.6))
    def carp(x,y,z,an,red):   # a body that bends, a fan of a tail, two whiskers
        C,S_=np.cos(an),np.sin(an);T=lambda u,v,p:(x+(C*u-S_*v)*z,y+(S_*u+C*v)*z,p);k='R' if red else 'D';ln(s,[T(-1.,.06,.45),T(-.6,-.06,.95),T(-.1,-.04,1.),T(.4,.12,.62),T(.8,.02,.25)],z*.42,(.05,.7),.92,k,side=.35,water=.25)
        for q_ in (-.5,-.18,.2,.52): ln(s,[T(.72,.04,.5),T(1.05,q_*.5,1),T(1.42,q_*1.1-.1,.05)],z*.16,(.1,.95),.75,k,water=.3)
        for q_ in (-1,1): ln(s,[T(-.5,q_*.16,.4),T(-.28,q_*.4,1),T(-.02,q_*.46,.05)],z*.13,(.2,.95),.6,k,water=.3)
        ln(s,[T(-.98,.08,.8),T(-1.14,.2,.1)],3,0,.9,k);s.D=np.maximum(s.D,disc(s,*T(-.8,-.07,1)[:2],max(1.6,z*.035))*.95)
    for a_ in ((330,470,86,.35,True),(470,380,60,.1,False),(820,420,74,2.7,False),(930,560,58,3.3,True),(250,640,52,-.3,False),(720,300,40,2.9,True)): carp(*a_)
    for i in range(20): x=r.choice([70,150,980,1060])+r.normal(0,36);h=r.uniform(260,560);d=r.normal(0,16);ln(s,[(x,1200,1),(x+26+d,1200-h*.35,1.),(x-22+d,1200-h*.7,.7),(x+18+d,1200-h,.05)],r.uniform(12,34),(.05,.75),r.uniform(.4,.95),side=.35,water=.25)
    for i in range(26): x,y=r.choice([430,760,300])+r.normal(0,30),r.uniform(120,860);z=r.uniform(3,13);an=np.linspace(.4,5.6,8);ln(s,[(x+np.cos(a)*z,y+np.sin(a)*z,.4+.6*np.sin(a/2)) for a in an],2.6,(.1,.7),.6)
    return end(s,.8,1080)
def window(s,x,y,R,moonlit=True):
    s.lift(blur(disc(s,x,y,R),3));an=np.linspace(-2.,4.2,12);ln(s,[(x+np.cos(a)*R,y+np.sin(a)*R,[.5,1,1.1,1.1,1,1,.9,.9,.8,.7,.6,.4][i]) for i,a in enumerate(an)],R*.2,(.0,.75),.97,side=.3)
def room():
    s=Sheet(W,H,3131);r=s.r;c=Cam(560,805,232,0,dist=4.6,eye=1.35);chamber(s,c,2.4,3.8,2.6,None,None,.95,2);x,y=c(.35,3.8,1.45);R_=168;m=blur(disc(s,x,y,R_),2);s.lift(m);s.lay(hill(s,ridge(s,y+60,90,170),.42,70,3)*m);s.lay(hill(s,ridge(s,y,90,150),.2,70,3)*m);tint(s,disc(s,x+70,y-70,16),(196,226,240),.9);D=s.D.copy();bamboo(s,x+92,y+190,420,-.08,.75,14,14,GREEN);s.D=np.where(m>.5,s.D,D).astype(F);s.Q*=m;an=np.linspace(-2.,4.2,12);ln(s,[(x+np.cos(a)*R_,y+np.sin(a)*R_,[.4,1,1.1,1,.9,.9,.9,.8,.7,.6,.5,.2][i]) for i,a in enumerate(an)],32,(.0,.85),.95,side=.35,water=.12)
    slab(s,c,-2.35,-.95,2.3,3.6,.0,.46,.6,.1,11);[st(s,c(X,Y,0),c(X,Y,2.25),11,(.05,.6)) for X,Y in ((-2.3,2.3),(-.95,2.3))];ln(s,[(*c(-2.4,2.3,2.25),.6),(*c(-1.6,2.3,2.28),1),(*c(-.85,2.3,2.25),.5)],12,(.05,.7),.9);drape(s,c(-1.95,2.28,2.22),120,300,False,.42);drape(s,c(-1.05,2.28,2.22),70,280,False,.46);fill(s,[c(-2.2,2.7,.5),c(-1.7,2.7,.5),c(-1.7,2.7,.66),c(-2.2,2.7,.66)],0,0,(140,124,92),.7,smooth=4)
    shade_table(s,c,.55,1.35,.62,.42,.66);p=c(.35,1.35,.66);q=path([(p[0]-46,p[1]-10),(p[0]-52,p[1]-46),(p[0]-18,p[1]-66),(p[0]+22,p[1]-64),(p[0]+48,p[1]-40),(p[0]+34,p[1]-4)],8);m=blur(poly(s,q),1.5);s.lift(m);s.lay(m*np.clip(.55+(s.X-p[0])/80,.15,.97)*(.7+.4*s.tex(50,4)));ln(s,[(p[0]+40,p[1]-30,1),(p[0]+64,p[1]-48,.7),(p[0]+72,p[1]-70,.3)],13,(.0,.4));ln(s,[(p[0]-46,p[1]-20,.8),(p[0]-76,p[1]-34,.9),(p[0]-64,p[1]-66,.8),(p[0]-34,p[1]-62,.6)],8,(.0,.5));bowl(s,p[0]+112,p[1]+4,19);bowl(s,p[0]-100,p[1]+10,18);ln(s,[(p[0]+6,p[1]-70,.1),(p[0]+26,p[1]-120,.8),(p[0]-12,p[1]-180,1),(p[0]+20,p[1]-250,.05)],44,(.5,.98),.34,water=.7)
    [shade_table(s,c,X,Y,.2,.18,.4,.8) for X,Y in ((-.4,1.1),(1.55,1.35))];p=c(1.9,2.9,1.3);ln(s,[(*c(1.9,2.9,0),1),(*c(1.9,2.9,1.2),.8)],9,(.0,.5));tint(s,np.exp(-((s.X-p[0])/60)**2-((s.Y-p[1])/60)**2),GAMBOGE,.55);ln(s,[(p[0],p[1]+16,.6),(p[0]+1,p[1]-4,1),(p[0],p[1]-26,.05)],13,0,.95,'R');floor(s,c);return vignette(s)
def tavern():
    s=Sheet(W,H,2031);r=s.r;c=Cam(560,805,232,0,dist=4.6,eye=1.35);X,Y,Z=2.5,4.4,2.7
    for q,t in (([c(-X,Y,0),c(X,Y,0),c(X,Y,Z),c(-X,Y,Z)],.2),([c(-X,-.9,0),c(-X,Y,0),c(-X,Y,Z),c(-X,-.9,Z)],.42),([c(X,-.9,0),c(X,Y,0),c(X,Y,Z),c(X,-.9,Z)],.5),([c(-X,.2,Z),c(-X,Y,Z),c(X,Y,Z),c(X,.2,Z)],.62)): m=s.warp(poly(s,q),8,80);s.lay(wash(s,m,t,14,.5,.12,1.,240))
    q=[c(-1.15,Y,.9),c(1.15,Y,.9),c(1.15,Y,2.3),c(-1.15,Y,2.3)];m=blur(poly(s,q),1.5);s.lift(m);s.lay(hill(s,ridge(s,540,80,170),.5,60,3)*m);s.lay(hill(s,ridge(s,490,90,150),.22,60,3)*m);x_,y_=c(.62,Y,1.95);tint(s,disc(s,x_,y_,15),(196,226,240),.9)
    for x,w in ((-1.15,9),(-.58,3.4),(0,8),(.58,3.4),(1.15,9)): st(s,c(x,Y,.86),c(x,Y,2.34),w,(.0,.6))
    for z,w in ((.9,9),(1.36,3),(1.83,3),(2.3,9)): st(s,c(-1.2,Y,z),c(1.2,Y,z),w,(.0,.7))
    for g in (-1,1): st(s,c(g*X,Y,0),c(g*X,Y,Z),14,(.1,.9),.7)
    for y,t in ((Y-.5,.97),(Y-1.9,.9),(Y-3.1,.62)): a,b=c(-X,y,Z-.08),c(X,y,Z-.08);z=c.k*c.d/(c.d+y);ln(s,[(*a,.8),((a[0]+b[0])/2,a[1]-2,1),(*b,.7)],z*.15,(.02,.75),t,side=.3,water=.1)
    for i in range(9,0,-1): z=.29*i;y=1.2+.3*i;q=[c(-X,y,z-.29),c(-1.85,y,z-.29),c(-1.85,y,z),c(-X,y,z)];m=blur(poly(s,q),1);s.lift(m);s.lay(m*r.uniform(.25,.55)*(.6+.6*s.tex(50,4)));
    ln(s,[(*c(-1.85,3.95,3.1),.5),(*c(-1.85,2.7,2.),1),(*c(-1.85,1.5,.95),.9)],9,(.1,.8),.7);[r.random()<.6 and st(s,c(-1.85,1.5+.3*i,.29*i+.05),c(-1.85,1.5+.3*i,.29*i+.75),4,(.0,.6),.9) for i in range(1,8)]
    for z in (1.,1.58): st(s,c(1.42,4.2,z-.02),c(2.46,4.2,z-.02),9,(.0,.6));[jar(s,*c(1.58+.25*i,4.2,z),15,38,.95) for i in range(4)];[ln(s,[(c(1.58+.25*i,4.2,z)[0]-7,c(0,4.2,z)[1]-38,.6),(c(1.58+.25*i,4.2,z)[0]+7,c(0,4.2,z)[1]-38,.8)],8,(.0,.3),.95,'R') for i in range(4)]
    walker(s,*c(2.05,3.3,0),150,False);slab(s,c,1.25,1.65,1.7,3.7,0,1.02,.7,.14,10);bowl(s,*c(1.42,2.1,1.02),15);jar(s,*c(1.45,3.1,1.02),20,48)
    def seat(x,y,k=.44):
        legs(s,c,x-k,x+k,y+k+.18,y+k+.36,.42,7,.6);slab(s,c,x-k,x+k,y+k+.18,y+k+.36,.36,.42,.6,.14,6);legs(s,c,x-k+.04,x+k-.04,y-k+.04,y+k-.04,.74,11);slab(s,c,x-k,x+k,y-k,y+k,.68,.76,.88,.1,10);p=c(x,y,.76);bowl(s,p[0]-46,p[1]+12,14);bowl(s,p[0]+44,p[1]+4,14);jar(s,p[0]-4,p[1]+4,24,58);ln(s,[(p[0]-13,p[1]-54,.6),(p[0]+6,p[1]-55,.8)],11,(.0,.3),.95,'R')
        for g in (-1,1): legs(s,c,x+g*(k+.24)-.08,x+g*(k+.24)+.08,y-k,y+k,.42,7,.85);slab(s,c,x+g*(k+.24)-.1,x+g*(k+.24)+.1,y-k,y+k,.36,.42,.8,.14,6)
        legs(s,c,x-k,x+k,y-k-.36,y-k-.18,.42,9);slab(s,c,x-k,x+k,y-k-.36,y-k-.18,.35,.42,.9,.12,8)
    seat(-.35,3.15,.4);seat(.42,1.35);seat(-1.12,1.0)
    person(s,c,-.75,3.62,1.25);person(s,c,.12,3.6,1.22,True);person(s,c,1.75,1.15,1.35)
    for x_,y_ in ((.42,1.35),(-1.12,1.),(-.35,3.15)): p=c(x_,y_,1.);ln(s,[(p[0],p[1]-26,.1),(p[0]+16,p[1]-70,.8),(p[0]-14,p[1]-120,1),(p[0]+18,p[1]-180,.05)],40,(.5,.98),.3,water=.7)
    drape(s,(c(2.1,4.3,2.2)[0],c(2.1,4.3,2.62)[1]),90,60,False,.6)
    p=c(-1.35,4.3,2.3);sign3(s,p[0]-4,p[1],58,142,'酒',True);[lantern(s,x,c(0,2.2,2.3)[1]+30,32,1.) for x in (420,742)]
    for _ in range(22): x,y=r.uniform(-2.1,2.),r.uniform(-.8,2.6);l=r.uniform(.15,.6);a,b=c(x-l,y,0),c(x+l,y,0);ln(s,[(*a,.05),((a[0]+b[0])/2,a[1]+2,1),(*b,.05)],r.uniform(5,13),(.4,.98),.4,water=.4)
    air(s,.3);B_=blur(s.D,4);k_=step(.46,.66,s.fbm(150,4))*.75;s.D=(s.D*(1-k_)+B_*k_).astype(F);e=step(0,150,s.X+(s.fbm(150,4)-.5)*170)*(1-step(980,1120,s.X+(s.fbm(150,4)-.5)*170))*step(20,230,s.Y+(s.fbm(170,4)-.5)*170)*(1-step(890,1060,s.Y+(s.fbm(160,4)-.5)*120));s.D*=e;soak(s,.7,250,None,8,(1-step(90,310,s.Y))*step(.4,.66,s.fbm(190,4)));fibres(s);return s
def forge():
    s=Sheet(W,H,3133);r=s.r;c=Cam(560,805,232,0,dist=4.6,eye=1.35);chamber(s,c,2.5,3.8,2.7,None,None,1.35,3)
    q=path([c(-1.75,3.3,0),c(-1.7,3.3,1.1),c(-1.2,3.3,1.5),c(-.95,3.3,2.7),c(-.35,3.3,2.7),c(-.1,3.3,1.5),c(.35,3.3,1.1),c(.4,3.3,0)],8);m=s.warp(blur(poly(s,q),2),10,70);s.lift(m*.6);s.lay(wash(s,m,.85,6,.3,.3,1.,130));fx,fy=c(-.68,3.2,.72);h=np.exp(-((s.X-fx)/92)**4-((s.Y-fy)/62)**4);s.D*=1-np.clip(h*1.2,0,1)*.96;s.lay(h*(.35+.6*s.fbm(50,4))*.85,'R');tint(s,np.exp(-((s.X-fx)/50)**2-((s.Y-fy-16)/34)**2),GAMBOGE,.95);[ln(s,[(fx+d,fy+48,.7),(fx+d*.7+jit(s,8),fy+4,1),(fx+d*.5+jit(s,10),fy-50-abs(jit(s,18)),.05)],24,(.0,.7),.85,'R') for d in (-48,-18,14,44)];s.lay(np.exp(-((s.X-fx)/260)**2-((s.Y-fy)/200)**2)*.12,'R')
    for i in range(5): x=1.2+.25*i;a=c(x,3.7,2.1);ln(s,[(*a,.7),(a[0]+jit(s,3),a[1]+r.uniform(90,170),r.uniform(.3,.9))],r.uniform(7,15),(.0,.6),.9);r.random()<.6 and ln(s,[(a[0]-14,a[1]+30,.4),(a[0]+16,a[1]+28,.8)],8,(.0,.5))
    st(s,c(1.05,3.7,2.12),c(2.4,3.7,2.12),9);person(s,c,-.25,2.2,1.72);x,y=c(.35,1.5,0);ln(s,[(x-60,y-2,1),(x+64,y-4,1)],50,(.0,.4),.95);ln(s,[(x,y-20,1.2),(x+2,y-110,.8)],64,(.0,.3),.97,side=.3);ln(s,[(x-128,y-150,.12),(x-70,y-138,.8),(x+20,y-136,1.1),(x+104,y-142,1)],54,(.0,.35),.98,side=.3);ln(s,[(x-60,y-168,.5),(x+20,y-172,1),(x+110,y-186,.5)],16,(.0,.2),1.,'R');a=c(-.02,2.,1.35);ln(s,[(a[0]-30,a[1]+44,.8),(a[0]+30,a[1]+4,.8),(x-6,y-250,.7)],15,(.0,.4));ln(s,[(x-34,y-232,1),(x+30,y-262,1)],44,(.0,.3),.98)
    for i in range(70): a=r.uniform(-3.0,-.1);d=abs(r.normal(0,1))*130+14;X,Y=x+10+np.cos(a)*d,y-176+np.sin(a)*d*.8;l=r.uniform(4,24);ln(s,[(X,Y,1),(X+np.cos(a)*l,Y+np.sin(a)*l,.1)],r.uniform(2.2,5.5),0,.95,'R')
    p=c(1.7,1.6,0);jar(s,p[0],p[1],62,120);ln(s,[(p[0]-46,p[1]-118,.3),(p[0],p[1]-108,1),(p[0]+46,p[1]-120,.3)],12,(.0,.5));person(s,c,-1.7,1.5,1.6,True);floor(s,c);return vignette(s)
def herbs():
    s=Sheet(W,H,3134);r=s.r;c=Cam(560,805,232,0,dist=4.6,eye=1.35);chamber(s,c,2.5,3.7,2.7,None,None,.9)
    q=[c(-1.95,3.4,0),c(1.8,3.4,0),c(1.8,3.4,2.3),c(-1.95,3.4,2.3)];m=s.warp(poly(s,q),5,60);s.lift(m*.8);s.lay(wash(s,m,.34,5,.2,.3,1.,170));n=0
    for j in range(6):   # a wall of drawers: some in shade, some only a knob, few with their edges
        for i in range(9):
            x0,x1=-1.9+.41*i,-1.9+.41*i+.37;z0=.18+.35*j;f=[c(x0,3.4,z0),c(x1,3.4,z0),c(x1,3.4,z0+.3),c(x0,3.4,z0+.3)];r.random()<.55 and fill(s,f,r.uniform(.12,.55),.95,smooth=3);r.random()<.5 and ln(s,[(*f[3],.3),(*f[2],1)],5,(.1,.9),.6);r.random()<.35 and ln(s,[(*f[1],.9),(*f[2],.2)],5,(.1,.9),.6);k=c((x0+x1)/2,3.4,z0+.07);ln(s,[(k[0]-5,k[1],.6),(k[0]+5,k[1]+2,1)],7,0,.9)
            if (i*2+j*3)%5<2: g=c((x0+x1)/2,3.4,z0+.2);s.lay(glyph(s,FONT,'參歸芍苓草桂薑棗菊蓮杞艾'[n%12],25,*g)*.8*(.6+.5*s.tex(20,3)));n+=1
    p=c(-.05,3.35,2.5);plaque(s,p[0],p[1],'回春堂',38)
    for x,y in ((-2.05,2.4),(-1.7,2.6),(2.,2.3),(2.3,2.2)): p=c(x,y,2.5);ln(s,[(p[0],p[1],.6),(p[0],p[1]+40,.8)],4,.1,.8);[ln(s,[(p[0],p[1]+40,1),(p[0]+k*9+jit(s,4),p[1]+90,.8),(p[0]+k*17+jit(s,6),p[1]+134+jit(s,12),.05)],9,(.05,.7),r.uniform(.5,.95)) for k in np.linspace(-1.4,1.4,8)];crown(s,[(p[0]+r.normal(0,17),p[1]+100+r.normal(0,20)) for _ in range(14)],60,6,'D',.75);tint(s,np.exp(-((s.X-p[0])/34)**2-((s.Y-p[1]-96)/44)**2)*step(.08,.4,blur(s.D,3)),GREEN,.8);ln(s,[(p[0]-7,p[1]+42,.7),(p[0]+7,p[1]+43,1)],9,0,.95,'R')
    person(s,c,.72,2.7,1.62);person(s,c,-.55,2.75,1.58);slab(s,c,-1.75,1.5,1.7,2.25,0,1.,.62,.12,13);[ln(s,[(*c(x,1.7,.86),.8),(*c(x+.02,1.7,.12),.2)],7,(.15,.9),.6) for x in (-.95,-.1,.72)]
    p=c(-1.,1.95,1.);ln(s,[(p[0],p[1],.9),(p[0]+1,p[1]-92,.8)],7,(.0,.4));ln(s,[(p[0]-52,p[1]-80,.4),(p[0],p[1]-92,1),(p[0]+52,p[1]-88,.4)],5,(.0,.4));[(ln(s,[(p[0]+g*50,p[1]-84,.5),(p[0]+g*50,p[1]-40,.4)],2.6,.1,.7),ln(s,[(p[0]+g*50-20,p[1]-40,.3),(p[0]+g*50,p[1]-32,1),(p[0]+g*50+20,p[1]-40,.3)],10,(.0,.4))) for g in (-1,1)]
    p=c(.1,1.95,1.);qq=path([(p[0]-44,p[1]-50),(p[0]-34,p[1]-10),(p[0]-10,p[1]),(p[0]+12,p[1]),(p[0]+34,p[1]-12),(p[0]+44,p[1]-50)],8);m=blur(poly(s,qq),1.2);s.lift(m);s.lay(m*np.clip(.5+(s.X-p[0])/70,.12,.97)*(.7+.4*s.tex(50,4)));ln(s,[(p[0]-46,p[1]-50,.4),(p[0],p[1]-45,1),(p[0]+46,p[1]-52,.4)],8,(.0,.6));ln(s,[(p[0]+4,p[1]-44,.9),(p[0]+46,p[1]-112,1.2)],14,(.0,.4),side=.3);jar(s,*c(1.1,1.95,1.),24,60);ln(s,[(c(1.1,1.95,1.)[0]-12,p[1]-58,.6),(c(1.1,1.95,1.)[0]+12,p[1]-58,.8)],11,(.0,.4),.95,'R');dabs(s,[c(-.4+r.normal(0,.09),1.95+r.normal(0,.05),1.02) for _ in range(46)],7,'D',.85,1.)
    shade_table(s,c,-1.35,.7,.36,.22,.45);shade_table(s,c,1.6,.8,.3,.24,.45);floor(s,c);return vignette(s)
def books():
    s=Sheet(W,H,3135);r=s.r;c=Cam(560,805,232,0,dist=4.6,eye=1.35);chamber(s,c,2.4,3.8,2.6,(-.55,1.,.95,2.15),None,.92,2)
    for z in (.35,.85,1.35,1.85):   # shelves of books and scrolls, more shade than edge
        st(s,c(-2.3,3.7,z),c(-.75,3.7,z),9,(.0,.7));k=-2.25
        while k<-.85: w=r.uniform(.12,.3);h=r.uniform(.16,.36);r.random()<.88 and fill(s,[c(k,3.7,z+.02),c(k+w*.9,3.7,z+.02),c(k+w*.9,3.7,z+h),c(k+.01,3.7,z+h)],r.uniform(.2,.85),.95,(None,None,BLUE,OCHRE)[r.integers(4)] if r.random()<.5 else None,.7,2.5);k+=w
    [ln(s,[(*c(1.35+.16*i,3.7,2.1),.8),(*c(1.35+.16*i,3.7,1.95),.6)],5,.1) for i in ()];q=[c(1.3,3.78,2.2),c(1.95,3.78,2.2),c(1.95,3.78,.95),c(1.3,3.78,.95)];m=blur(poly(s,q),1);s.lift(m*.9);s.lay(hill(s,ridge(s,(q[0][1]+q[2][1])/2+10,70,90),.75,50,2)*m);ln(s,[(*q[0],.8),(*q[1],.8)],9,(.0,.5));ln(s,[(*q[3],.8),(*q[2],.8)],10,(.0,.5))
    person(s,c,-.2,2.65,1.5);shade_table(s,c,.2,1.75,1.35,.5,.84,.92);y_=lambda x,Y=1.75:c(x,Y,.84)
    a=y_(-.3,1.95);b=y_(1.0,1.95);d=y_(1.1,1.4);e=y_(-.4,1.4);pg=[a,((a[0]+b[0])/2,a[1]+3),b,d,((d[0]+e[0])/2,d[1]+3),e];m=blur(poly(s,pg),1.2);s.lift(m);ln(s,[(*e,.4),((d[0]+e[0])/2,d[1]+4,1),(*d,.4)],6,(.1,.8),.7);[ln(s,[(*y_(.95-.15*i,1.86),.9),(*y_(.96-.155*i,1.6),.8),(*y_(.97-.16*i,1.6-.12*r.random()),.1)],7,(.05,.8),.9) for i in range(7)];s.lay(m*0)
    p=y_(-.85,1.85);[ (fill(s,[(p[0]-46,p[1]-i*15),(p[0]+46+jit(s,5),p[1]-i*15),(p[0]+44+jit(s,5),p[1]-13-i*15),(p[0]-44,p[1]-13-i*15)],.5,.9,(BLUE if i%2 else None),.7,1.5),ln(s,[(p[0]-48,p[1]-i*15,.5),(p[0]+48,p[1]-i*15,.8)],4,(.0,.6))) for i in range(4)]
    p=y_(1.32,1.9);ln(s,[(p[0]-24,p[1],1),(p[0]+22,p[1]-2,1)],26,(.0,.3));ln(s,[(p[0]-30,p[1]-6,.9),(p[0]-62,p[1]-74,.8),(p[0]-84,p[1]-128,.5)],10,(.0,.4),side=.3);p=y_(-1.05,1.5);jar(s,p[0],p[1],16,48);[ln(s,[(p[0]+k*3,p[1]-44,.8),(p[0]+k*12,p[1]-108-abs(jit(s,12)),.5)],5,(.0,.5),.9) for k in (-1,0,1.3)]
    p=c(-1.55,1.5,1.25);tint(s,np.exp(-((s.X-p[0])/70)**2-((s.Y-p[1])/70)**2),GAMBOGE,.5);ln(s,[(*c(-1.55,1.5,0),1),(*c(-1.55,1.5,1.12),.8)],10,(.0,.5));ln(s,[(p[0],p[1]+18,.6),(p[0]+1,p[1]-4,1),(p[0],p[1]-28,.05)],14,0,.95,'R');floor(s,c);return vignette(s)
def counter():
    s=Sheet(W,H,3136);r=s.r;c=Cam(560,805,232,0,dist=4.6,eye=1.35);chamber(s,c,2.5,3.9,2.7,(-.9,.9,1.05,2.2),None,1.05)
    for g in (-1,1):   # shelves of ledgers and boxes
        for z in (.6,1.15,1.7): st(s,c(g*1.15,3.8,z),c(g*2.35,3.8,z),9,(.0,.7));[fill(s,[c(g*1.2+g*k*.17,3.8,z+.02),c(g*1.2+g*(k+.8)*.17,3.8,z+.02),c(g*1.2+g*(k+.8)*.17,3.8,z+r.uniform(.2,.42)),c(g*1.2+g*k*.17,3.8,z+r.uniform(.2,.42))],r.uniform(.25,.9),.9,(OCHRE if r.random()<.12 else None),.7,2.5) for k in range(6) if r.random()<.85]
    p=c(0,3.7,2.46);plaque(s,p[0],p[1],'錢莊',42);person(s,c,-.5,2.8,1.66);person(s,c,.95,2.9,1.6);slab(s,c,-2.,1.95,1.7,2.35,0,1.08,.8,.12,15);[ln(s,[(*c(x,1.7,.94),.8),(*c(x+.02,1.7,.14),.2)],8,(.15,.9),.7) for x in (-1.2,-.4,.4,1.2)]
    P=lambda u,v:(c(-.62+.95*u,1.95,1.08)[0]+v*26,c(0,1.95,1.08)[1]-96*(1-v)-18*u*(1-v))   # an abacus leaning
    q=[P(0,0),P(1,0),P(1,1),P(0,1)];s.lift(blur(poly(s,q),2)*.85)
    for i in range(9): u=(i+.6)/9.4;ln(s,[(*P(u,.02),.7),(*P(u,.97),.6)],3.4,(.05,.8),.7);[ln(s,[(P(u,v)[0]-9,P(u,v)[1]+2,.15),(*P(u,v),1.1),(P(u,v)[0]+9,P(u,v)[1]-2,.1)],11,(.0,.3),r.uniform(.75,.98),'R' if i==3 and v<.2 else 'D') for v in [.14]+[.46+.12*k+(.08 if k>=r.integers(0,5) else 0) for k in range(4)]]
    [ln(s,[(*a,.7),((a[0]+b[0])/2,(a[1]+b[1])/2,1),(*b,.6)],w,(.0,.65),.97,side=.3) for a,b,w in ((P(-.02,0),P(1.03,0),13),(P(-.02,1),P(1.03,1),14),(P(0,-.03),P(0,1.03),12),(P(1,-.03),P(1,1.03),10),(P(0,.32),P(1,.32),6))]
    for i in range(9):   # money, loose and on a string
        x,y=c(1.05+.11*(i%5)+jit(s,.02),1.85+.1*(i//5),1.08);z=15;th=np.linspace(0,6.2832,30);e=np.c_[x+np.cos(th)*z,y-4+np.sin(th)*z*.45];bare(s,e,2);tint(s,poly(s,e)*(1-disc(s,x,y-4,4)),GAMBOGE,.95);ln(s,[(x+np.cos(a)*z,y-4+np.sin(a)*z*.45,.4+.6*abs(np.sin(a*.5))) for a in np.linspace(.3,6.,9)],4,(.0,.7),.9)
    person(s,c,1.55,1.2,1.5,True);person(s,c,-1.75,1.25,1.45);drape(s,(c(-2.2,1.4,2.5)[0],c(0,1.4,2.62)[1]),110,80,False,.55);floor(s,c);return vignette(s)
def bars():
    s=Sheet(W,H,3137);r=s.r;c=Cam(560,805,232,0,dist=4.6,eye=1.35);chamber(s,c,2.4,3.8,2.6,None,None,1.7,2);q=[c(.55,3.8,1.75),c(1.35,3.8,1.75),c(1.35,3.8,2.35),c(.55,3.8,2.35)];m=blur(s.warp(poly(s,q),4,40),2);s.lift(m);moon(s,*c(1.08,3.8,2.1),20);[st(s,c(x,3.8,1.72),c(x,3.8,2.38),9,(.0,.5)) for x in (.75,.95,1.15)];L=[q[3],q[2],c(.7,.9,0),c(-1.2,.9,0)];s.D*=1-blur(poly(s,L),30)*.55
    slab(s,c,-2.1,-1.,2.6,3.5,.0,.36,.7,.16,11);p=c(-1.4,2.9,.36);ln(s,[(p[0]-46,p[1],1),(p[0]-30,p[1]-62,1),(p[0]-22,p[1]-100,.6)],52,(.05,.7),.92,side=.3);ln(s,[(p[0]-34,p[1]-6,1),(p[0]+40,p[1]-2,.7)],36,(.1,.7),.8);ln(s,[(p[0]-28,p[1]-114,1),(p[0]-22,p[1]-126,.9)],26,0,.92)   # someone sits against the wall
    [ln(s,[(x,y,.8),(x+jit(s,44),y-abs(jit(s,20)),.05)],5,(.1,.8),r.uniform(.4,.85)) for x,y in ((c(r.uniform(-2,1.6),r.uniform(1.4,3.4),0)) for _ in range(60))]
    for i,X in enumerate(np.linspace(-1.95,1.95,8)): a,b=c(X+jit(s,.02),1.1,-.05),c(X+jit(s,.03),1.1,2.55);ln(s,[(*b,.95),((a[0]+b[0])/2+jit(s,4),(a[1]+b[1])/2,.85),(*a,1.05)],27*r.uniform(.85,1.15),(.05,.75),r.uniform(.8,.97),side=-.35,water=.18)
    for z in (.55,2.05): ln(s,[(*c(-2.1,1.1,z),.7),(*c(-.4,1.1,z+.03),1),(*c(2.1,1.1,z),.5)],24,(.05,.8),.9,side=.3,water=.12)
    x,y=c(.28,1.05,1.05);[ln(s,[(x-20,y-34,1),(x-22,y-66,.9),(x,y-84,1),(x+22,y-66,.9),(x+20,y-34,1)],11,(.0,.4))];qq=[(x-34,y-36),(x+34,y-38),(x+36,y+22),(x-33,y+24)];m=s.warp(poly(s,qq),3,30);s.lift(m);tint(s,m,OCHRE,.95);s.lay(m*.3*step(-.4,1,(s.X-x)/34));ln(s,[(x,y-18,1),(x+1,y+6,.6)],11,0);floor(s,c,12);return vignette(s)
def altar():
    s=Sheet(W,H,3138);r=s.r;sky(s,(350,220,.18),(470,150,.3),580);pine(s,960,900,480,-.12,.7);pine(s,170,920,380,.1,.6);mist(s,860,40,.7);yy=ridge(s,930,36,260)+np.abs(np.arange(W)-560)**1.6*.005;s.lay(hill(s,yy.astype(F),.85,120,3,.5,0,.6));steps(s,560,1010,110,4,32,24,.7);s.R*=1;x,y,k=560,900,.82
    q=path([(x-190*k,y-300*k),(x-176*k,y-190*k),(x-120*k,y-104*k),(x+120*k,y-104*k),(x+176*k,y-190*k),(x+190*k,y-300*k)],10);bare(s,q,4);m=s.warp(blur(poly(s,q),3),5,50);u=(s.X-x)/(190*k)+(s.fbm(110,4)-.5)*.8;s.lay(m*(.18+.8*step(-.35,.8,u))*(.65+.5*s.fbm(80,5)))
    for d,a in ((-1,.95),(1,.98),(.12,.75)): ln(s,[(x+d*112*k,y-140*k,1),(x+d*140*k,y-60*k,.8),(x+d*132*k,y+6,1.)],38*(1 if abs(d)==1 else .8),(.0,.6),a,side=.3,water=.1)
    ln(s,[(x-196*k,y-302*k,.5),(x-182*k,y-190*k,1),(x-120*k,y-100*k,.6)],17,(.05,.85),.85);ln(s,[(x+194*k,y-302*k,.8),(x+182*k,y-186*k,1.2),(x+110*k,y-100*k,.9)],46,(.0,.6),.97,side=-.35,water=.12);ln(s,[(x-214*k,y-306*k,.4),(x-60*k,y-290*k,1),(x+90*k,y-292*k,1),(x+218*k,y-310*k,.3)],26,(.0,.7));[ln(s,[(x+d*150*k,y-312*k,1),(x+d*158*k,y-392*k,.9),(x+d*96*k,y-398*k,.9),(x+d*96*k,y-312*k,1)],17,(.0,.5)) for d in (-1,1)]
    for d in (-26,2,28): ln(s,[(x+d*.8,y-250),(x+d*1.3,y-364)],7,0,.95,'R');s.lay(disc(s,x+d*1.3,y-367,6),'R')
    for d,g in ((-10,1.),(20,.7)): ln(s,[(x+d,y-376,.1),(x+d+60,y-450,.7),(x+d-56,y-550,1.1),(x+d+80,y-650,.9),(x+d+10,y-760,.1)],96*g,(.45,.95),.4,water=.6,side=.3)
    folkline(s,((400,1010,64,2),(450,1024,68,2),(730,1016,66,1)));birds(s,820,240,5,10);return end(s,.7,1070)
def fingers():
    s=Sheet(W,H,139);back(s,420,200,.18)
    for x,h,w,t in ((190,430,130,.8),(370,660,130,.9),(560,800,140,.98),(750,690,130,.92),(930,440,120,.8)):
        ln(s,[(x-8,1010,1.15),(x-14,1010-h*.5,1.05),(x+6,1010-h*.93,.85)],w,(.12,.36),t,side=-.38,water=.18,fade=lambda q:.25+.75*min(1,q*2.4));ln(s,[(x+34,1010-h*.9,.4),(x+46,1010-h*.5,.9),(x+36,1000,1)],52,(.35,.7),t,side=.3);pine(s,x+4,1010-h*.95,90,.1)
    cloud(s,-200,1300,900,60,.8);cloud(s,-200,1300,990,50,1.);m=np.exp(-((s.X-560)/26)**2-((s.Y-560)/44)**2);q=[(535,500),(588,496),(592,612),(538,616)];s.lift(poly(s,q)*.95);tint(s,poly(s,q),GAMBOGE,.95);[ln(s,[(563+k*13,512),(563+k*13,602)],5,.4,.9,'R') for k in (-1,0,1)];ground(s,1090,.9,60,80);walker(s,300,1100,84,True,None,True);return end(s,.6,1060,.2)
def ghostgate():
    s=Sheet(W,H,3140);r=s.r;s.lay(wash(s,np.ones((H,W),F)*(1-step(300,700,s.Y)),.3,60,1.2,.05,1.,320));crags(s,130,1010,700,200,.9,240,3,.7);crags(s,1000,1010,760,200,.9,250,3,.7);mist(s,860,70,.7);c=Cam(570,1010,150,-.12,dist=12,eye=.5)
    A_=[c(-1.35,0,0),c(1.35,0,0),c(1.35,0,2.3),c(-1.35,0,2.3)];m=s.warp(blur(poly(s,A_),4),10,60);g=np.clip((s.Y-c(0,0,2.3)[1])/330,0,1);s.lay(m*(.97-.7*g)*(.75+.4*s.fbm(130,4)))
    for X in (-1.5,1.5): ln(s,[(*c(X,0,0),1.2),(*c(X,0,1.4),.95),(*c(X,0,2.9),1.05)],58,(.05,.6),.98,side=.35,water=.12,bleed=8)
    for z,w_ in ((2.35,36),(2.75,26)): ln(s,[(*c(-1.9,0,z),.6),(*c(0,0,z+.03),1),(*c(1.9,0,z),.5)],w_,(.02,.7),.97)
    roof3(s,c,0,0,2.9,2.3,.8,1.35,.95,.3,1.);p=c(0,-.1,2.56);plaque(s,p[0],p[1],'幽冥',44);lantern(s,*c(-1.95,-.1,1.7),34,1.);lantern(s,*c(1.95,-.1,1.7),34,1.);[ln(s,[(440+i*70,1100,.1),(480+i*66,980,.9),(420+i*80,860,.8),(490+i*64,740,.05)],70,(.5,.95),.34,water=.6) for i in range(4)];P=[(560,1230,1.3),(620,1110,.8),(572,1010,.45)];s.D*=1-blur(s.warp(ribbon(s,P,190),14,70),8)*.7;[ln(s,[(x,y,.8),(x+jit(s,3),y-16,1),(x+jit(s,4),y-40,.05)],11,(.0,.6),.85,'R') for x,y in ((350,1080),(800,1090),(260,1130))];walker(s,590,1110,72,False);return end(s,.7,1090)
def abyss():
    s=Sheet(W,H,3141);r=s.r;sky(s,(360,240,.18),(500,170,.32),620);crags(s,60,1000,520,190,.86,200,3,.6);crags(s,1080,980,600,190,.86,210,3,.6);water(s,700,1170,n=52,t=.5);ln(s,[(110,722,1.),(320,746,.8),(560,752,.65),(800,742,.75),(1010,716,1)],16,(.03,.6),.95,side=.3);[ln(s,[(x,740,.6),(x+jit(s,6),770+abs(jit(s,14)),.05)],5,(.1,.8),.6) for x in range(200,960,84)];walker(s,470,744,72,True,None,True);boat_m(s,680,950,100);boat_m(s,330,860,40);tint(s,step(720,900,s.Y)*step(.45,.7,s.fbm(200,4)),BLUE,.36);birds(s,250,270,5,10);return end(s,.7,1080)
def angler():
    s=Sheet(W,H,3142);r=s.r;s.lay(hill(s,ridge(s,350,150,330),.14,100,5));s.lay(hill(s,ridge(s,440,70,260),.2,60,4)*(1-step(300,620,s.X)));mist(s,500,50,.9);x,y=620,700;ln(s,[(x-200,y-26,.12),(x-90,y+16,.9),(x+60,y+20,1),(x+220,y-40,.08)],42,(.0,.5),.97,side=.3)
    ln(s,[(x+54,y+2,1),(x+44,y-50,1.1),(x+38,y-96,.7)],80,(.02,.6),.88,side=.4,water=.2);h=[(x-46,y-96),(x+4,y-128),(x+32,y-164),(x+62,y-130),(x+122,y-102),(x+38,y-86)];m=s.warp(blur(poly(s,h),1.5),3,30);s.lift(m);tint(s,m,GAMBOGE,.72);s.lay(m*.3*s.tex(24,3)*step(-.3,1,(s.X-x-36)/80));ln(s,[(x-52,y-94,.2),(x+4,y-128,.8),(x+32,y-166,1),(x+64,y-130,.8),(x+126,y-100,.2)],8,(.0,.6));ln(s,[(x+30,y-54,1),(x-110,y-150,.7),(x-300,y-190,.1)],8,(.0,.4));ln(s,[(x-300,y-190,.6),(x-304,y+40,.4)],1.8,.1,.6);water(s,730,900,280,900,18,.42);water(s,900,1100,120,1000,10,.3)
    for i in range(110): z=r.uniform(1.5,4.5);m=disc(s,r.uniform(0,W),r.uniform(0,H),z);s.D*=1-m*.9
    reeds(s,170,1030,150,14,.8,.8);return end(s,.4,1080)
def jiangcun(): return ferry()
def yuan_snow():
    s=Sheet(W,H,3143);r=s.r;sk=wash(s,np.ones((H,W),F),.32,20,.3,.0,.9,300)*(1-step(480,900,s.Y));y1=ridge(s,540,300,300,1,[(780,400,130),(400,310,120)]);sh=step(-3,3,s.Y-y1[None,:]);s.lay(sk*(1-sh));s.lay(hill(s,y1,.36,60,1.8,.9,0,.4)*step(.42,.7,s.fbm(70,5)));y2=ridge(s,780,150,280);m=step(-3,3,s.Y-y2[None,:]);s.D*=1-m;s.lay(hill(s,y2,.42,40,2,.9,0,.4)*step(.35,.7,s.fbm(80,4)))
    hut(s,360,900,84,True,None);q=[(238,830),(300,740),(420,736),(500,824),(430,812),(360,822),(300,814)];s.lift(np.clip(blur(s.warp(poly(s,q),5,40),4)*1.2,0,1)*.93);hut(s,560,840,40,False,None);pine(s,880,970,520,-.06);tree(s,150,960,330,0,'D',.04,.8,bare_=True)
    for a,b,w in ((830,560,60),(960,640,60),(760,650,54),(900,480,40)): s.D*=1-blur(ribbon(s,[(a-w,b,.3),(a,b-9,1),(a+w,b,.3)],20),3)*.8
    P=[(500,1210,1.2),(640,1080,.8),(560,960,.4)];ln(s,P,80,(.6,.98),.22,water=.5);walker(s,620,1050,78,True,None,True);ln(s,[(606,992,.6),(622,998,1),(640,990,.4)],11,0,1,'R')
    for i in range(190): m=disc(s,r.uniform(0,W),r.uniform(0,H),r.uniform(1.6,5.5));s.D*=1-m*.95
    return end(s,.5,1090,.2)
# ---------- clouds, fire, and the great scenes that have a picture of their own (owner 2026-12-24: 「之後不同的特別場地會有特有的畫」)
HEMP=(92,150,198)
def cloudsea(s,layers,tone=.26):
    """Clouds as the old painters had them: they are the bare paper, and only the air behind their heads is washed grey (烘雲)."""
    r=s.r;x=np.arange(W)
    for y,amp,t in layers:
        top=np.full(W,float(y),F)
        for _ in range(9): c,w_=r.uniform(-60,W+60),r.uniform(70,190);top=np.minimum(top,y-amp*r.uniform(.35,1)*np.sqrt(np.clip(1-((x-c)/w_)**2,0,1)))
        top=cv2.GaussianBlur(top.reshape(1,-1).astype(F),(0,0),13).ravel();d=s.Y-top[None,:]+(s.fbm(60,4)-.5)*46+(s.fbm(16,3)-.5)*9;b=s.fbm(170,4)
        s.lift(step(-3,16+30*b,d)*.97);s.lay(step(-120,-2,d)*(1-step(-3,5,d))*tone*t*(.25+1.2*b));s.lay(step(50,190,d)*(1-step(200,330,d))*.16*t*step(.4,.65,s.fbm(210,4,ax=1,ay=2.2)))
def heaven():
    s=Sheet(W,H,3126);r=s.r;s.lay(wash(s,np.ones((H,W),F)*(1-step(420,760,s.Y)),.1,60,1.2,.05,1.,320));tint(s,(1-step(300,720,s.Y))*(.3+.7*s.fbm(300,4)),(172,122,58),.22);c=Cam(590,800,96,-.4,dist=13,eye=.4);sun(s,850,220,50)
    for X,Y,w,t in ((-5.,5,1.3,.3),(4.9,5.2,1.3,.3),(-3.8,1.6,1.2,.5),(4.2,1.8,1.2,.48)): bh(s,c,X,Y,.2,w,.8,1.1,.9,.34,3,t,1,True,None,.18,GAMBOGE)
    cloudsea(s,((690,80,.6),));bh(s,c,0,0,0,2.2,1.25,1.3,1.2,.48,5,1.,2,True,None,.26,GAMBOGE);cloudsea(s,((835,110,.9),(950,120,1.),(1070,110,.8)));birds(s,220,300,7,11);crane_(s,320,420);return end(s,.4,1080)
def nantian():
    s=Sheet(W,H,3127);r=s.r;s.lay(wash(s,np.ones((H,W),F)*(1-step(420,760,s.Y)),.1,60,1.2,.05,1.,320));tint(s,(1-step(300,720,s.Y))*(.3+.7*s.fbm(300,4)),(172,122,58),.22);c=Cam(570,860,150,-.2,dist=11,eye=.6);cb=Cam(620,700,56,-.4,dist=16,eye=.4);bh(s,cb,0,6,1.2,2.2,1.2,1.2,1.1,.46,5,.32,2,True,None,.24,GAMBOGE);cloudsea(s,((720,60,.5),));arch(s,c,0,0,2.1,2.9,'天門',1.,True,GAMBOGE,False)
    cloudsea(s,((880,100,.9),(980,120,1.),(1090,100,.8)));crane_(s,250,400);birds(s,860,420,5,9);return end(s,.4,1080)
def flames(s,y0,hi,t,cells=9):
    r=s.r;x=np.arange(W);h=np.full(W,hi*.22,F)
    for _ in range(cells): c=r.uniform(-20,W+20);h=np.maximum(h,hi*r.uniform(.45,1)*np.exp(-((x-c)/r.uniform(40,95))**2))
    h=cv2.GaussianBlur(h.reshape(1,-1).astype(F),(0,0),16).ravel();v=np.clip((y0-s.Y),0,None)
    X=np.clip(s.X+(s.fbm(120,4)-.5)*(50+v*.42)+26*np.sin(s.Y/88+s.X/240),0,W-1);H_=np.interp(X.ravel(),x,h).reshape(s.D.shape);u=(y0-s.Y)/H_
    n=np.clip(cv2.remap(s.fbm(44,4,ax=.42,ay=1.7),X.astype(F),s.Y,cv2.INTER_LINEAR),0,1);f=step(.0,.42,.95-u+(n-.5)*1.5+.35*step(.45,.0,u))*step(-.35,.12,u+(s.fbm(120,3)-.5)*.3);k=f*t*(.3+.95*np.clip(1-np.abs(u-.45),0,1)*(.55+.9*n));core=f*np.exp(-((u-.12)/.3)**2)*step(.3,.6,n)
    s.D*=1-f*.7;s.R*=1-core*.65;s.lay(np.clip(k*(1-core*.7),0,.95),'R');tint(s,core,(70,160,226),.85*t)
def fire():
    s=Sheet(W,H,125);r=s.r;s.lay(wash(s,poly(s,[(260,500),(420,120),(700,40),(900,160),(860,520)]),.3,60,1.1,.1));crags(s,560,960,700,230,.98,240,4,.6);crags(s,190,960,430,170,.95,150,3,.6);crags(s,940,960,500,160,.95,170,3,.6);tint(s,step(.04,.4,s.D)*step(380,620,s.Y),(62,98,170),.38)
    flames(s,1010,430,.6,8);s.lay(hill(s,ridge(s,1010,46,190),.75,120,2,.5));flames(s,1130,330,.92,8)
    for _ in range(46): x=r.uniform(120,1020);y=r.uniform(260,800);z=r.uniform(1.4,4);ln(s,[(x,y,.9),(x+r.normal(3,4),y-z*4,.1)],z*1.6,0,.9,'R')
    return end(s,.6,1090,.2)
def chair(s,c,x,y,d,t):
    """An armchair facing the aisle; d: which way."""
    a=.38;st(s,c(x+d*a,y-a,0),c(x+d*a,y-a,1.35),12,(.0,.4),t);st(s,c(x+d*a,y+a,0),c(x+d*a,y+a,1.35),10,(.0,.4),t);q=[c(x+d*a,y-a,.72),c(x+d*a,y+a,.72),c(x+d*a,y+a,1.35),c(x+d*a,y-a,1.35)];bare(s,q,1.5);tint(s,poly(s,q),OCHRE,.5);s.lay(poly(s,q)*.62*t);ln(s,[(*c(x+d*a,y-a-.08,1.38),.6),(*c(x+d*a,y,1.44),1),(*c(x+d*a,y+a+.08,1.38),.6)],17,(.0,.3),t)
    q=[c(x+d*a,y-a,.62),c(x-d*a,y-a,.62),c(x-d*a,y+a,.62),c(x+d*a,y+a,.62)];bare(s,q,1.5);s.lay(poly(s,q)*.5*t);k=c.k*c.d/(c.d+y)*.085
    st(s,c(x-d*a,y-a,0),c(x-d*a,y-a,.62),k,(.0,.4),t);[ln(s,[(*c(x+d*a,y+g*a,.98),1),(*c(x-d*a*.7,y+g*a,.98),.9),(*c(x-d*a,y+g*a,.62),.7)],k,(.0,.4),t) for g in (1,-1)];st(s,c(x-d*a,y-a,.6),c(x+d*a,y-a,.6),k,(.0,.4),t)
def juyi():
    # 梁山泊聚義廳: the apricot banner 替天行道, two rows of armchairs, fire in the braziers
    s=Sheet(W,H,7001);r=s.r;c=Cam(560,840,205,0,dist=5.2,eye=1.55);chamber(s,c,2.7,5.2,3.1,None,tone=.9,beams=3)
    for y,t in ((4.4,.6),(2.6,.8),(.8,.97)): [ln(s,[(*c(g*2.25,y,0),1),(*c(g*2.25,y,2.95),.9)],c.k*.24*c.d/(c.d+y),(.05,.6),t,side=.35*g,water=.2) for g in (-1,1)]
    a,b,e,d_=c(-.62,5,3.0),c(.62,5,3.0),c(.6,5,.95),c(-.6,5,1.0);q=[a,b,(e[0]+5,e[1]-8),((e[0]+d_[0])/2,e[1]+14),(d_[0]-4,d_[1])];p=s.warp(poly(s,q),5,46);s.lift(p);tint(s,p,(64,158,226),.9);s.lay(p*(.05+.3*step(.5,.75,s.fbm(60,4,ax=2,ay=.4))));ln(s,[(a[0]-16,a[1],1),(b[0]+16,b[1],1)],11,(.0,.3),.97)
    z=(e[1]-a[1])/4.5
    for i,ch in enumerate('替天行道'): g=glyph(s,FONT,ch,z*.86,(a[0]+b[0])/2,a[1]+z*(.72+i*.98));s.lay(blur(g,.8)*.95);s.words=np.maximum(getattr(s,'words',0),blur(g,.8)*.95)
    for y,t in ((3.9,.6),(2.6,.78),(1.3,.95)): [chair(s,c,g*1.35,y,g,t) for g in (-1,1)]
    chair_=c(0,4.3,0)
    for g in (-1,1):
        x,y=c(g*.78,3.9,0);k=.8;ln(s,[(x-26*k,y,1),(x,y-52*k,.8),(x+26*k,y,1)],6,(.0,.4),.95);p=[(x-34*k,y-74*k),(x+34*k,y-74*k),(x+20*k,y-50*k),(x-20*k,y-50*k)];s.lay(roll_(s,p)*.96)
        for i in range(9): u=r.uniform(-24,24)*k;h=r.uniform(26,66)*k;ln(s,[(x+u,y-74*k,1),(x+u*.7+r.normal(0,4),y-74*k-h*.55,.8),(x+u*.3+r.normal(0,6),y-74*k-h,.05)],15*k,(.0,.5),.85,'R' if i%2 else 'D') if i%2 else tint(s,ribbon(s,[(x+u,y-72*k,1),(x+u*.5,y-74*k-h*.7,.2)],18*k),GAMBOGE,.95)
    mist(s,1010,60,.7);return end(s,.4,1060,.25)
def roll_(s,p,f=1.5): return np.clip(blur(poly(s,p),f)*1.1,0,1)
def warship(s,x,y,z,t):
    p=path([(x-z,y-z*.2,1),(x-z*.7,y+z*.08,1),(x+z*.7,y+z*.08,1),(x+z,y-z*.24,1),(x+z*.6,y-z*.1,1),(x-z*.6,y-z*.1,1),(x-z,y-z*.2,1)],6)[:,:2];s.lay(roll_(s,p,1)*t);q=[(x-z*.42,y-z*.12),(x+z*.42,y-z*.12),(x+z*.36,y-z*.34),(x-z*.36,y-z*.34)];s.lay(roll_(s,q,1)*t*.6);ln(s,[(x-z*.5,y-z*.35,.3),(x,y-z*.42,1),(x+z*.5,y-z*.35,.3)],z*.09,0,t)
    st(s,(x,y-z*.3),(x,y-z*1.35),max(1.6,z*.045),(.0,.4),t);w_=z*.42;S=[(x+z*.03,y-z*1.3),(x+w_,y-z*1.2),(x+w_*1.1,y-z*.55),(x+z*.03,y-z*.5)];m=s.warp(poly(s,S),2,20);s.lift(m*.8);tint(s,m,HEMP,.35);s.lay(m*t*.22);[ln(s,[(x+z*.03,y-z*(1.3-i*.2),.7),(x+w_*1.05,y-z*(1.2-i*.165),.7)],1.6,(.0,.5),t*.7) for i in range(5)];d=disc(s,x-z*.3,y-z*.42,max(3.,z*.07));s.lift(d);tint(s,d,GAMBOGE,1.)
def chibi():
    # 赤壁: Cao's ships chained along the north shore, lamps for miles; one small boat of straw men in midstream, a red cliff on this side
    s=Sheet(W,H,7002);r=s.r;s.lay(hill(s,ridge(s,360,190,340),.17,170,5));s.lay(hill(s,ridge(s,500,110,260),.32,110,3,.6,0,.45));mist(s,596,40,.95);yy=ridge(s,610,16,150);s.lay(hill(s,yy,.45,40,2,.4))
    X=np.linspace(70,1050,8)
    for i,x in enumerate(X): warship(s,x,682+8*np.sin(i*1.7),80+9*np.sin(i*2.3),.72)
    ln(s,[(x,688+8*np.sin(i*1.7)+(5 if i%2 else 0),.8) for i,x in enumerate(X)],4,(.0,.6),.7)
    for i in range(26): x=r.uniform(40,1090);y=r.uniform(590,612);d=disc(s,x,y,r.uniform(2,3.6));s.lift(d);tint(s,d,GAMBOGE,1.)
    for i in range(24): x=X[i%8]+r.normal(0,8);ln(s,[(x-20,716+r.uniform(0,40),.05),(x,718+r.uniform(0,40),1),(x+22,717+r.uniform(0,40),.05)],5,(.3,.9),.3,water=.4)
    tint(s,step(680,820,s.Y)*(1-step(1090,1190,s.Y))*(.4+.8*s.fbm(220,4)),(172,122,58),.34);water(s,760,1180,n=60,t=.5)
    for k,(y,a) in enumerate(((860,24),(960,34),(1080,44))): x=np.linspace(-40,1160,16);ln(s,[(q,y+a*np.sin(q/95+k*1.7)*.5,.5+.5*np.sin(q/60+k)**2) for q in x],13+4*k,(.2,.97),.42,side=.3,water=.5)
    q=[(1180,470),(1060,440),(960,520),(930,640),(880,760),(860,900),(810,1010),(1180,1080)];p=s.warp(blur(poly(s,q),2),20,90);s.lift(p);s.lay(wash(s,p,.8,8,.3,.4,1.,120)*(1-.75*step(900,1040,s.Y)));tint(s,p*(1-step(880,1020,s.Y)),(66,84,176),.6)
    for i in range(16): x=r.uniform(900,1120);y=r.uniform(560,860);ln(s,[(x,y,.3),(x-r.uniform(4,20),y+r.uniform(50,120),1),(x-r.uniform(10,36),y+r.uniform(130,210),.1)],r.uniform(5,14),(.1,.85),.7,water=.2)
    pine(s,1010,470,230,-.2);boat_m(s,400,1010,120)
    for i,x in enumerate((332,366,434,468)): y=1000-abs(x-400)*.16;ln(s,[(x,y,1),(x+2,y-34,1),(x,y-60,.5)],15,(.1,.6),.5);tint(s,ribbon(s,[(x,y,1),(x+2,y-34,1),(x,y-60,.5)],18),HEMP,.8);s.lay(disc(s,x,y-68,8)*.6);tint(s,disc(s,x,y-68,9),HEMP,.8);ln(s,[(x-15,y-40,.5),(x+16,y-43,.5)],5,(.0,.5),.7)
    birds(s,300,250,6,9);return end(s,.4,1100,.25)
def lingtai():
    # 靈臺方寸山，斜月三星洞: the stele on the cliff, the shut door, a slanting moon and three stars
    s=Sheet(W,H,7003);r=s.r;s.lay(hill(s,ridge(s,340,230,330),.16,170,5));mist(s,640,60,.9);crags(s,210,900,520,170,.4,170,3,.5);mist(s,780,46,.9)
    q=[(420,1010),(440,820),(500,640),(560,470),(660,360),(800,320),(960,340),(1160,300),(1180,1100),(420,1100)];p=s.warp(blur(poly(s,q),2),24,100);s.lift(p);s.lay(wash(s,p,.62,10,.3,.4,1.,150)*(1-.5*step(880,1060,s.Y)));tint(s,p*step(.45,.7,s.fbm(150,4)),(132,156,92),.45)
    for i in range(34): x=r.uniform(500,1110);y=r.uniform(420,820);ln(s,[(x,y,.3),(x-r.uniform(2,22),y+r.uniform(50,130),1),(x-r.uniform(6,40),y+r.uniform(140,250),.1)],r.uniform(6,18),(.1,.85),r.uniform(.4,.85),side=-.3,water=.25)
    d=[(720,960),(722,800),(752,742),(800,722),(848,742),(878,800),(880,960)];s.lay(roll_(s,(d),3)*.98);dd=[(742,960),(744,806),(768,764),(800,750),(832,764),(856,806),(858,960)];m=roll_(s,(dd),1.5);s.lift(m);tint(s,m,OCHRE,.7);s.lay(m*(.32+.3*s.fbm(40,4)));ln(s,[(800,752,.8),(800,958,1)],5,(.0,.3),.95);[ln(s,[(800+g*13+np.cos(t)*8,868+np.sin(t)*9,.9) for t in np.linspace(0,6.3,9)],3.4,0,.95) for g in (-1,1)]
    q=[(556,966),(566,560),(588,530),(640,526),(662,552),(668,966)];p=s.warp(roll_(s,(q),1.2),3,40);s.lift(p);s.lay(p*(.16+.34*step(560,680,s.X))*(.7+.6*s.fbm(50,4)));ln(s,[(*a,.8) for a in (q)],6,(.0,.6),.9);b=[(540,962),(688,962),(700,1000),(530,1000)];s.lay(roll_(s,b)*.8)
    for x,w in ((637,'靈臺方寸山'),(594,'斜月三星洞')): 
        for i,ch in enumerate(w): k=blur(glyph(s,FONT,ch,44,x,592+i*74),.6)*.95;s.lay(k);s.words=np.maximum(getattr(s,'words',0),k)
    n=step(-60,60,960-s.Y+(s.fbm(160,4)-.5)*70);yy=ridge(s,990,18,170);s.lay(hill(s,yy,.6,120,2,.5));P=[(560,1230,1.5),(700,1110,.9),(780,1030,.5),(800,972,.35)];s.D*=1-blur(s.warp(ribbon(s,P,140),10,60),6)*.8
    x,y=300,210;o=disc(s,x,y,62)*(1-disc(s,x+30,y-14,60));s.lay(np.clip(blur(disc(s,x,y,64),40)-o,0,1)*.25);s.lift(blur(o,1));tint(s,o,(150,204,232),.95)
    for a,b_ in ((420,150),(470,232),(392,300)): k=disc(s,a,b_,7);s.lay(np.clip(blur(k,12)*3,0,.2));s.lift(blur(k,.8));tint(s,k,(150,204,232),.95)
    pine(s,960,360,300,-.22);crane_(s,360,560)
    return end(s,.4,1100,.25)
ALL='shan jiang mei hills sea lake bridge ferry gate street square hall palace temple tower pagoda village forest zhulin tao feng road terrace desert graves camp garden fire heaven nantian falls cave deep room tavern forge herbs books counter bars altar fingers ghostgate abyss angler yuan_snow juyi chibi lingtai'.split()
if __name__=='__main__':
    import os,traceback;out=os.environ.get('INK_OUT','/tmp/nb');os.makedirs(out,exist_ok=True)
    for n in sys.argv[1:] or ALL:
        t=time.time()
        try: s=globals()[n]()
        except Exception: traceback.print_exc();print('FAILED',n);continue
        save(s,f'{out}/k-{n}.png');alpha(s,f'{out}/{n}.png');print(n,round(time.time()-t,1),flush=True)
