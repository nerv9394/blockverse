"""Places many stories go to, each with a picture made after its own words (2026-12-25): 蓬萊閣, 人參果園, 五丈原中軍帳, 隆中草廬, 登天石階, 號舍."""
import sys
from places import *
from mo import *
from folk import QING,LU,STRAW,Man,body,sleeve
def penglai():
    # a high hall on a sea cliff, looking east: sea and sky are one colour
    s=Sheet(W,H,7101);r=s.r;sun(s,250,506,54);hz=520;s.lift(step(hz-2,hz+2,s.Y+(s.fbm(60,3)-.5)*3));tint(s,step(hz-330,hz+20,s.Y+(s.fbm(200,4)-.5)*160)*(1-step(hz,hz+500,s.Y))*(.4+.7*s.fbm(260,4)),QING,.42);s.lay(step(hz,hz+10,s.Y)*(1-step(hz+60,hz+260,s.Y))*.1*s.fbm(200,4))
    water(s,hz+20,1180,n=70,t=.42)
    for x,y,w in ((90,hz+4,60),(330,hz+2,38)): s.lay(np.exp(-((s.X-x)/w)**2-((s.Y-y+8)/14)**2)*.28*step(hz+6,hz-2,s.Y))
    q=[(1180,560),(1000,600),(840,640),(640,665),(520,700),(470,780),(500,860),(455,960),(480,1060),(400,1190),(1180,1190)];p=s.warp(blur(poly(s,q),2),24,90);s.lift(p);s.lay(wash(s,p,.75,9,.3,.4,1.,130)*(1-.6*step(1000,1130,s.Y)));tint(s,p*step(.45,.7,s.fbm(140,4)),LU,.35)
    for i in range(36): x=r.uniform(480,1110);y=r.uniform(690,930);ln(s,[(x,y,.3),(x-r.uniform(2,22),y+r.uniform(50,120),1),(x-r.uniform(6,40),y+r.uniform(130,230),.1)],r.uniform(6,18),(.1,.85),r.uniform(.4,.85),side=-.3,water=.25)
    c=Cam(770,690,92,.42,dist=16,eye=.3);bh(s,c,2.6,2.,0,1.1,.7,.8,.8,.3,3,.5,1,True);bh(s,c,0,0,0,1.75,1.1,1.25,.85,.46,5,1.,2,True,None,.24)
    pine(s,1040,650,330,-.16);pine(s,560,712,170,-.3)
    for x,y in ((470,1010),(430,1090),(520,1130)): [ln(s,[(x-r.uniform(20,70),y+r.normal(0,8),.1),(x-10,y-r.uniform(6,26),1),(x+r.uniform(20,60),y+r.normal(0,8),.1)],r.uniform(5,10),(.3,.95),.5,water=.4) for _ in range(4)]
    boat_m(s,190,820,40);crane_(s,380,250);birds(s,520,330,5,9);return end(s,.4,1120,.25)
def renshen():
    # 人參果樹: one great tree, a few fruits like sleeping babies, a little gold in them
    s=Sheet(W,H,7102);r=s.r;s.lay(hill(s,ridge(s,330,190,320),.14,170,5));s.lay(hill(s,ridge(s,560,110,240),.22,110,3,.6,0,.45));mist(s,700,60,.9)
    ln(s,[(-20,800,.8),(560,792,1),(1140,802,.8)],22,(.05,.6),.55);q=[(-10,806),(1130,806),(1130,905),(-10,905)];s.lay(wash(s,poly(s,q),.12,8,.2,.2,.8));0
    yy=ridge(s,960,18,180);s.lift(blur(step(0,8,s.Y-yy[None,:]),2)*.8);s.lay(hill(s,yy,.55,120,1.8,.5));x=540;y=float(yy[x])+16
    f=lambda T:-3.*(T[:,1].min()<110)-np.mean(T[:,0]>1040)*9-np.mean(T[:,0]<80)*9-np.mean(T[:,1]>660)*7+T[:,0].std()/60-abs(T[:,0].mean()-570)/45;sd=grow(f,x,y,800,.0,w=84,depth=7);tp=arbor(s,x,y,800,.0,0,'D',.96,5.6,84,7,cloudy=0,seed=sd)
    for t in tp[::3]: tint(s,np.exp(-((s.X-t[0])**2+(s.Y-t[1])**2)/70**2),LU,.32)
    crown(s,tp,3000,10,'D',.7)
    P=sorted([t for t in tp if 300<t[1]<660 and 170<t[0]<980],key=lambda t:t[0]);P=[P[int(i*(len(P)-1)/6)] for i in range(7)]
    for i,(px,py) in enumerate(P):
        px,py=px+0.,py+26+12*(i%3);z=15+3*(i%2);ln(s,[(px,py-46,.6),(px+2,py-z*1.5,.9)],3.4,0,.9);m=np.clip(blur(np.maximum(disc(s,px,py-z*.95,z*.72),np.maximum(roll_(s,[(px-z*.8,py-z*.3),(px+z*.8,py-z*.3),(px+z*.95,py+z*.7),(px+z*.4,py+z*1.35),(px-z*.4,py+z*1.35),(px-z*.95,py+z*.7)],2),0)),1.3),0,1);s.lift(np.clip(blur(m,2.5)*1.25,0,1));tint(s,m,(142,190,228),.9);s.lay(m*(.04+.2*step(-z,z,s.X-px)));tint(s,np.exp(-((s.X-px)**2+(s.Y-py)**2)/(z*2.6)**2),GAMBOGE,.25);[ln(s,[(px+g*3,py-z*1.62,.6),(px+g*13,py-z*2.,1),(px+g*20,py-z*1.6,.1)],7,(.0,.4),.85) for g in (-1,1)]
    boulder(s,170,1040,110,110);return end(s,.5,1100,.25)
def wuzhang():
    # 五丈原: the seven lamps in the shape of the Dipper, one of them just gone out; the wind has come in with the flap
    s=Sheet(W,H,7103);r=s.r;c=Cam(560,850,205,0,dist=5.2,eye=1.7)
    top=c(0,3.2,3.5);L=[(-40,1010),(-40,380),(top[0]-150,150),(top[0]+150,150),(1160,380),(1160,1010)];m=s.warp(poly(s,L),10,90);s.lay(wash(s,m,.62,14,.4,.15,1.,240)*(.75+.35*s.fbm(200,4)));
    for k in np.linspace(-1.35,1.35,9): ln(s,[(top[0]+k*70,130,.5),(top[0]+k*260,430,1),(top[0]+k*520,960,.5)],20,(.1,.95),.6,side=.3,water=.3)
    q=[(742,800),(752,560),(822,360),(892,560),(902,800)];f=s.warp(roll_(s,q,2.5),5,60);s.lift(f);s.lay(f*(.42-.2*step(420,800,s.Y)));s.lay(hill(s,ridge(s,700,40,120),.45,60,3)*f)   # night outside
    for a,b in ((800,480),(842,540),(815,590)): d=disc(s,a,b,2.6);s.lift(d*f)
    for g,xs in ((-1,(742,752)),(1,(902,892))): p=[(822,360),(xs[1],560),(xs[0],800),(xs[0]+g*(26 if g<0 else 64),806),(xs[1]+g*(34 if g<0 else 92),590)];k=s.warp(roll_(s,p,1.6),5,50);s.lift(k);tint(s,k,STRAW,.45);s.lay(k*(.18+.4*s.fbm(60,4,ax=2,ay=.5)));ln(s,[(822,358,.5),(xs[1]+g*(34 if g<0 else 92),590,1),(xs[0]+g*(26 if g<0 else 64),806,.6)],8,(.0,.6),.8)
    fl=step(792,806,s.Y+(s.fbm(150,3)-.5)*14);s.lift(fl*.8);s.lay(fl*(.24+.22*s.fbm(170,4)));tint(s,fl*(1-step(900,1090,s.Y+(s.fbm(150,4)-.5)*160))*step(40,220,s.X)*(1-step(900,1080,s.X)),OCHRE,.2)
    P=[(160,880,.8),(292,838,.74),(404,866,.8),(520,912,.9),(560,1040,1.12),(842,1056,1.16),(812,902,.88)];ln(s,[(x,y-128*k,.8) for x,y,k in P]+[(P[3][0],P[3][1]-128*P[3][2],.8)],1.8,(.3,.9),.4)
    m_=Man(s,668,846,268,-1,QING,.42,None);body(m_,.05,.7,.03,1.05,1.1,'D');sleeve(m_,[(.05,.78,.09),(.13,.7,.1),(.22,.77,.09)],.08,.5);m_.head(.02,.9,.05,False,True);q=m_(.005,.955);s.lay(roll_(s,[(q[0]-16,q[1]+8),(q[0]-13,q[1]-14),(q[0]+14,q[1]-14),(q[0]+16,q[1]+8)],1)*.95)
    for i,(x,y,k) in enumerate(P):
        t=y-120*k;ln(s,[(x-18*k,y,.6),(x,y-6*k,1.6),(x+18*k,y,.6)],9*k,0,.95);ln(s,[(x,y,1.2),(x+1,y-60*k,.6),(x,t,.9)],8*k,(.0,.3),.96);p=[(x-25*k,t-6*k),(x+25*k,t-6*k),(x+13*k,t+10*k),(x-13*k,t+10*k)];s.lay(roll_(s,p)*.97)
        if i==3: [ln(s,[(x+g*4,t-10*k,.3),(x-14+g*8,t-54*k,.8),(x-52+g*12,t-96*k,.6),(x-120+g*20,t-120*k,.05)],9,(.3,.95),.6,water=.5) for g in (0,1)];continue
        w=np.exp(-((s.X-x)**2+(s.Y-t)**2)/(46*k)**2);s.D*=1-w*.4;tint(s,w,GAMBOGE,.4);tint(s,ribbon(s,[(x-1,t-4*k,.7),(x-4*k,t-20*k,1.1),(x-14*k,t-46*k,.05)],18*k),(60,150,238),1.);ln(s,[(x,t-6*k,.8),(x-7*k,t-28*k,.1)],6*k,0,.8,'R')
    return vignette(s,40,240,1050,1180)
def caolu():
    # 隆中: a thatched hall among old pines, a brushwood gate not quite shut, the hill like a sleeping dragon behind
    s=Sheet(W,H,7104);r=s.r;x=np.arange(W);y0=430-150*np.exp(-((x-250)/120)**2)-90*np.exp(-((x-480)/140)**2)-190*np.exp(-((x-790)/190)**2)-60*np.exp(-((x-1060)/90)**2)+ridge(s,30,30,120);s.lay(hill(s,ridge(s,300,140,330),.12,170,5));s.lay(hill(s,y0.astype(F),.3,150,4,.6,0,.4));mist(s,640,56,.95)
    bamboo_=[bamboo(s,900+i*44,800+jit(s,8),400+jit(s,40),-.04+.02*i,.45,14,14,GREEN) for i in range(4)]
    hut(s,540,800,190);hut(s,770,790,84);pine(s,240,860,600,.1);pine(s,92,850,380,-.06)
    yy=ridge(s,850,12,200);s.lay(hill(s,yy,.42,120,2,.5));P=[(560,1240,1.5),(500,1080,1.),(560,960,.6),(545,850,.32)];s.D*=1-blur(s.warp(ribbon(s,P,170),12,60),7)*.85
    for a,b in ((60,425),(660,1080)):
        for u in np.arange(a,b,15): h=r.uniform(58,84);Y=1000+10*np.sin(u/120);ln(s,[(u+jit(s,3),Y+6,1),(u+jit(s,4),Y-h,.6)],6,(.1,.7),r.uniform(.5,.9))
        for v in (24,54): ln(s,[(a-6,1000-v,.8),((a+b)/2,1004-v+jit(s,3),1),(b+4,1002-v,.8)],6,(.1,.7),.8)
    for u in (428,656): ln(s,[(u,1012,1),(u+jit(s,2),850,.9)],17,(.05,.5),.95)
    hut_=[(392,858),(440,806),(646,806),(692,858)];bare(s,hut_,2);tint(s,roll_(s,hut_),OCHRE,.6);s.lay(roll_(s,hut_)*.14);[ln(s,[(r.uniform(420,664),808+r.uniform(0,8),1),(r.uniform(400,684),856+r.uniform(0,8),.3)],4,(.1,.6),.7) for _ in range(50)];ln(s,[(430,806,.7),(546,801,1),(656,806,.7)],12,(.05,.4),.9)
    for A,B in (((440,1006),(500,1030)),((646,1006),(566,1022))):
        q=[A,B,(B[0],B[1]-122),(A[0],A[1]-116)];bare(s,q,1.5);s.lay(poly(s,q)*.1);[ln(s,[(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,1),(A[0]+(B[0]-A[0])*t+jit(s,2),A[1]-116-(6)*t,.8)],6,(.1,.7),.85) for t in np.linspace(0,1,6)];ln(s,[(A[0],A[1]-90,.8),(B[0],B[1]-34,.8)],6,(.1,.6),.8)
    birds(s,640,190,5,9);crane_(s,880,300);return end(s,.5,1110,.25)
def tianjie():
    # 登天石階: white steps going up until they are lost in cloud
    s=Sheet(W,H,7105);r=s.r;s.lay(wash(s,np.ones((H,W),F)*(1-step(380,720,s.Y)),.08,60,1.2,.05,1.,320));tint(s,(1-step(300,760,s.Y))*(.3+.7*s.fbm(300,4)),QING,.2);crags(s,220,900,640,210,.42,180,3,.5);crags(s,960,940,760,220,.5,180,3,.5);cloudsea(s,((700,90,.7),))
    T=np.linspace(0,1,60);cx=lambda t:560+150*np.sin(t*7.2+.5)*(1-t)**.75+20*t;cy=lambda t:1160-960*(1-(1-t)**1.35);w=lambda t:150*(1-t)**1.25+9
    L=[(cx(t)-w(t)*1.25-(260*(1-t)**.9+26)*(.75+.5*r.random()),cy(t)+20) for t in np.linspace(0,1,15)];R_=[(cx(t)+w(t)*1.25+(240*(1-t)**.9+26)*(.75+.5*r.random()),cy(t)+20) for t in np.linspace(1,0,15)];m=s.warp(blur(poly(s,L+[(cx(1),cy(1)-46)]+R_),2),22,80);s.lift(m);s.lay(wash(s,m,.62,8,.3,.4,1.,130)*np.clip(.35+.9*np.abs(s.X-560)/420,0,1));tint(s,m*step(.48,.7,s.fbm(140,4)),LU,.4)
    for _ in range(60):
        t=r.uniform(.02,.92);g=r.choice([-1,1]);x=cx(t)+g*(w(t)*1.3+r.uniform(10,180)*(1-t)**.8);y=cy(t);h=r.uniform(60,150)*(1-t*.7);ln(s,[(x,y-h*.3,.3),(x+g*r.uniform(4,26),y+h*.3,1),(x+g*r.uniform(10,40),y+h,.1)],r.uniform(5,17)*(1-t*.6),(.1,.85),r.uniform(.4,.85),side=.3*g,water=.25)
    path_=blur(poly(s,[(cx(t)-w(t),cy(t)) for t in T]+[(cx(t)+w(t),cy(t)) for t in T[::-1]]),1.6);s.lift(path_)
    y=1165.
    while y>206:
        t=float(np.interp(-y,[-cy(u) for u in T],T));x,W_=cx(t),w(t);h=max(3.4,21*(1-t)**1.1);a=r.uniform(-.12,.12);k=r.uniform(.3,.7);ln(s,[(x-W_*r.uniform(.9,1.04),y,.3),(x-W_+2*W_*k,y+h*.1,1),(x+W_*r.uniform(.9,1.04),y,.35)],h*.34,(.1,.9),.8-.45*t,water=.2);s.lay(roll_(s,[(x-W_,y),(x+W_,y),(x+W_,y+h*.45),(x-W_,y+h*.45)],1.5)*.2*(1-t*.5)*(.5+.9*s.fbm(60,3)));y-=h
    for q in ((.12,1,210),(.33,-1,170),(.55,1,120),(.7,-1,90)): pine(s,cx(q[0])+q[1]*(w(q[0])*1.3+70*(1-q[0])),cy(q[0])+10,q[2],.12*q[1])
    def puff(x,y,w_,h): b=s.fbm(60,4);u=np.exp(-((s.X-x)/w_)**2-((s.Y-y-(b-.5)*60)/h)**2);M=step(.3,.75,u);s.lift(M*.97);s.lay(step(.12,.3,u)*(1-step(.3,.42,u))*.16*step(y+20,y-30,s.Y))
    for x,y,a,b in ((250,700,200,44),(880,610,190,40),(480,470,130,26),(760,400,170,32),(430,330,150,30),(640,232,170,34),(120,960,150,46),(1010,930,160,50)): puff(x,y,a,b)
    crane_(s,300,300);crane_(s,900,480);walker(s,cx(.2)+14,cy(.2),64,True,None,True);birds(s,860,200,5,9);return end(s,.4,1130,.25)
def haoshe():
    # 貢院號舍: rows of cells like the holes of a honeycomb, a board, a brush and one lamp in each
    s=Sheet(W,H,7106);r=s.r;sky(s,(300,140,.12),(380,90,.16),420);c=Cam(560,770,150,0,dist=4.4,eye=1.5)
    far_=c(0,14,0);s.lay(step(far_[1]-6,far_[1]+60,s.Y)*.16*(.6+.8*s.fbm(140,4)))
    for g in (-1,1):
        X=g*1.55;Z=1.75;A=[c(X,-1.6,0),c(X,14,0),c(X,14,Z),c(X,-1.6,Z)];m=s.warp(poly(s,A),3,60);s.lift(m);s.lay(m*(.2+.2*s.fbm(90,4)))
        for i in range(13):
            y0=-1.55+i*1.15;y1=y0+.92;t=max(.35,.95-.045*i);q=[c(X,y0,.02),c(X,y1,.02),c(X,y1,1.5),c(X,y0,1.5)];s.lay(roll_(s,q,1.2)*t*(.6+.45*s.fbm(50,4)))
            b=[c(X-g*.04,y0,.72),c(X-g*.04,y1,.72),c(X-g*.04,y1,.8),c(X-g*.04,y0,.8)];s.lift(roll_(s,b,1));tint(s,roll_(s,b,1),OCHRE,.75);s.lay(roll_(s,b,1)*.2)
            k=c.k*c.d/(c.d+y0)/150;lx,ly=c(X-g*.02,(y0+y1)/2,.92)
            if i in (1,2,4,5,7,8,10) or (g>0 and i==3): s.D*=1-np.exp(-((s.X-lx)**2+(s.Y-ly)**2)/(46*k)**2)*.45;tint(s,np.exp(-((s.X-lx)**2+(s.Y-ly)**2)/(44*k)**2),GAMBOGE,.7);tint(s,disc(s,lx,ly,max(1.6,6*k)),(60,160,240),1.)
            if i<9 and (i+(g>0))%3!=0: # one bent over his paper: a shade only
                hx,hy=c(X+g*.02,(y0+y1)/2+.22,1.12);z=17*k;s.lay(roll_(s,[(hx-z*1.2,hy+z*2.6),(hx-z,hy+z*.9),(hx,hy+z*.5),(hx+z,hy+z*.9),(hx+z*1.2,hy+z*2.6)],2)*.75);s.lay(blur(disc(s,hx,hy,z*.7),1.4)*.9);tint(s,disc(s,hx-g*z*.25,hy+z*.1,z*.45),(138,172,206),.5)
            a_,b_=c(X,y0-.1,0),c(X,y0-.1,Z);ln(s,[(*a_,1),(*b_,.9)],max(2,15*k),(.05,.5),.8*t+.1)
        o=.5;R_=[c(X-g*o,-1.8,Z-.08),c(X-g*o,14,Z-.08),c(X+g*.9,14,Z+.62),c(X+g*.9,-1.8,Z+.62)];M=s.warp(poly(s,R_),4,60);s.lift(M);s.lay(M*(.45+.4*s.fbm(110,4)));
        for y in np.arange(-1.7,14,.32): a_,b_=c(X-g*o,y,Z-.08),c(X+g*.9,y,Z+.62);k=c.k*c.d/(c.d+y)/150;ln(s,[(*a_,1),(*b_,.7)],max(1.4,9*k),(.05,.8),.7,water=.1)
        ln(s,[(*c(X-g*o,-1.8,Z-.1),1.3),(*c(X-g*o,3,Z-.1),.5),(*c(X-g*o,14,Z-.1),.15)],22,(.05,.6),.92)
    for y in np.arange(-1.6,13,.7): a,b=c(-1.5,y,0),c(1.5,y,0);k=c.k*c.d/(c.d+y)/150;ln(s,[(*a,.1),((a[0]+b[0])/2+jit(s,40),a[1]+2,1),(*b,.1)],7*k,(.4,.98),.4,water=.3)
    cc=Cam(560,far_[1]+4,52,-.001,dist=14,eye=.4);bh(s,cc,0,0,0,1.3,.7,1.3,.75,.4,3,.62,2,True);mist(s,far_[1]+6,14,.5,330,800)
    s.D*=1-.9*step(1000,1090,s.Y+(s.fbm(170,4)-.5)*110)*(1-np.exp(-((s.X-560)/330)**2)*.5);x,y=c(.05,3.6,0);walker(s,x,y,86,False,None,False);lantern(s,x+34,y-58,15,.4)
    return end(s,.4,1130,.25)
ALL='penglai renshen wuzhang caolu tianjie haoshe'.split()
if __name__=='__main__':
    for n in sys.argv[1:] or ALL: q=globals()[n]();soften(q);save(q,f'/tmp/nb/k-{n}.png');print(n,flush=True)
