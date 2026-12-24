"""The places, one picture for each kind: ink, and one touch of colour where it tells most. `python3 places.py name…`"""
from pictures import *
FONT='/home/claude/google/fonts/ofl/yujiboku/YujiBoku-Regular.ttf'
def back(s,y=360,amp=190,tone=.2,near=None): s.lay(hill(s,ridge(s,y,amp,320),tone,120,4)); (s.lay(hill(s,ridge(s,near,120,230),tone*2.1,80,2.5)) if near else None); cloud(s,-200,1300,(near or y)+70,36,.75)
def ground(s,y,tone=.5,amp=26,deep=70): s.lay(hill(s,ridge(s,y,amp,260),tone,deep,2,.6))
def hills():
    s=Sheet(W,H,101);back(s,420,240,.2,560)
    for y,a,t,d in ((720,150,.45,90),(860,130,.8,90),(1060,120,.97,120)): s.lay(hill(s,ridge(s,y,a,420),t,d,2,.6)); cloud(s,-200,1300,y+95,30,.6)
    tint(s,step(690,760,s.Y)*(1-step(900,1010,s.Y))*step(.3,.6,s.fbm(240,4)),GREEN,.42);P=[(500,1190,1.),(610,1090,.8),(520,1000,.5),(590,930,.32),(560,880,.18)];s.D*=1-blur(ribbon(s,P,110),3)*.9
    tree(s,840,1010,330,170,lean=-.06);walker(s,566,1030,74,True,None,True);birds(s,220,260,6,11);reeds(s,240,1110,90,18,1.5);return s
def sea():
    s=Sheet(W,H,102);sun(s,800,300,74);r=s.r
    for j,(y,t) in enumerate(((470,.3),(540,.4),(620,.5))): ripples(s,y,y+50,-60,1060,16,t,.8)
    for (x,y,z,t,w) in ((760,760,1.0,.75,.2),(300,900,1.45,.97,.05)):
        P=[(x-440*z,y+110*z,.3),(x-250*z,y+20*z,.8),(x-60*z,y-110*z,1.1),(x+90*z,y-170*z,.9),(x+190*z,y-90*z,.6),(x+150*z,y-10*z,.35),(x+80*z,y-30*z,.1)];ln(s,P,150*z,(.0,.75),t,side=-.35,water=w)
        for i in range(5): ln(s,[(x-(400-i*40)*z,y+(140+i*16)*z,.2),(x-(200-i*30)*z,y+(70+i*22)*z,1),(x+(40+i*50)*z,y+(10+i*34)*z,.9),(x+(330+i*30)*z,y+(90+i*24)*z,.1)],(46-i*5)*z,(.15+.05*i,.7),t*(.95-.1*i),side=.3)
        s.lay(flung(s,x+150*z,y-140*z,int(70*z),70*z,8*z,-.9))
    tint(s,step(700,800,s.Y)*step(.1,.4,blur(s.D,14))*step(.35,.6,s.fbm(160,4)),BLUE,.55);ripples(s,1060,1170,60,1000,16,.8,1.2);ln(s,[(560,560,.2),(600,585,1),(660,575,.2)],22,.05);fill(s,[(606,570),(604,480),(655,545)],.35);birds(s,240,250,6,12);return s
def lake():
    s=Sheet(W,H,103);back(s,400,200,.2,480);ripples(s,560,760,60,1000,26,.4);r=s.r
    for (x,y,z,t) in ((250,900,150,.95),(560,1010,190,.9),(880,890,150,.7),(420,800,90,.45),(740,770,80,.35),(960,1060,140,.95)):
        th=np.linspace(0,6.283,50);p=np.c_[x+np.cos(th)*z*(1+.05*np.sin(5*th)),y+np.sin(th)*z*.34*(1+.06*np.cos(4*th))];m=s.warp(poly(s,p),8,50);s.lay(wash(s,m,t,5,.12,.3,.75,90));[ln(s,[(x,y,1),(x+np.cos(a)*z*.85,y+np.sin(a)*z*.29,.3)],5,.25,.5) for a in np.linspace(0,6,11)]
        if z>100: ln(s,[(x,y,1),(x+r.normal(0,14),y+120,.8)],10,.3)
    def lotus(x,y,z,c=1.):
        ln(s,[(x+z*.1,y+z*.5),(x-z*.1,y+z*2.4),(x+z*.05,y+z*4)],z*.1,.2)
        for a in (-1.1,1.1,-.75,.75,-.4,.4,0): q=[(x,y+z*.5,.25),(x+np.sin(a)*z*.75,y+z*.1-np.cos(a)*z*.55,1.),(x+np.sin(a)*z*1.05,y+z*.2-np.cos(a)*z*1.15,.06)];m=ribbon(s,q,z*.62,.02);s.lift(m*.95);g=np.clip((y+z*.5-s.Y)/(z*1.5),0,1);s.lay(m*(.16+.68*g*c)*(.85+.3*s.tex(40,3)),'R');s.lay((m-cv2.erode(m,np.ones((3,3))))*.55,'R')
    lotus(620,640,96);lotus(310,690,58,.9);ln(s,[(850,800,.6),(838,720,.8),(846,660,.5)],8,.2);ln(s,[(846,690,.4),(850,650,1),(842,600,.05)],34,.05,.9,'R');ln(s,[(838,618,1),(870,606,.7),(888,622,.1)],7,0);reeds(s,120,930,240,18,.6);birds(s,250,230,5,11);return s
def bridge():
    s=Sheet(W,H,104);back(s,380,220,.2,470);x0,x1,y=150,1000,800;n=60;t=np.linspace(0,1,n);top=np.c_[x0+(x1-x0)*t,y-250*np.sin(np.pi*t)**1.15];low=np.c_[x1-90-(x1-x0-180)*t,y+60-250*np.sin(np.pi*t)**.85];P=np.vstack([top,[[x1+40,y+80]],low,[[x0-40,y+80]]]);bare(s,P,3);m=poly(s,P);s.lay(wash(s,m,.55,3,.05,.3,.8,120))
    for i in range(1,17): a=np.pi*i/17;c=(575-np.cos(a)*335,y+60-np.sin(a)*250);d=(575-np.cos(a)*395,y+20-np.sin(a)*285);ln(s,[(*c,1),(*d,.8)],4,.2,.7)
    ln(s,[(*p,1) for p in top[::6]]+[(*top[-1],.6)],22,(.02,.3));ln(s,[(*p,1) for p in low[::6]],16,(.05,.4))
    for i in range(2,n-1,4): q=top[i];ln(s,[(q[0],q[1]),(q[0],q[1]-50)],9,.05)
    ln(s,[(p[0],p[1]-48,.8) for p in top[2::6]],8,(.05,.3));walker(s,470,565,86,True);ln(s,[(494,498,.1),(470,470,1),(440,498,.1)],0.1,0);willow(s,90,880,560,90,.85,1);boulder(s,930,930,170,120);boulder(s,120,960,150,90)
    ripples(s,900,1150,160,920,40,.7,1.1);tint(s,(1-step(300,430,np.abs(s.X-570)))*step(850,960,s.Y)*step(.35,.6,s.fbm(180,4)),BLUE,.35);birds(s,700,240,5,11);return s
def ferry():
    s=Sheet(W,H,105);back(s,390,210,.2,500);sun(s,300,330,46)
    ripples(s,620,1140,-40,900,70,.6,1.);ln(s,[(1160,820,1),(900,850,.9),(700,880,.8),(610,895,.5)],58,(.15,.5),.95,side=.3)
    for x in range(640,1100,74): ln(s,[(x,880-(x-640)*.07),(x+4,1010-(x-640)*.06)],17,(.1,.4))
    for (a,b) in ((620,905),(700,896),(780,888)): ln(s,[(a,b-10),(a+3,b-120)],14,.1)
    ln(s,[(623,800,.8),(700,830,.8),(783,776,.8)],6,.1);boat(s,400,880,120);tint(s,ribbon(s,[[334,850,.5],[352,826,1],[400,820,1],[430,850,.5]],58),GAMBOGE,.8);flag(s,960,850,300,1,True);reeds(s,1040,1120,260,26,.9);birds(s,620,260,6,11);return s
def gate():
    s=Sheet(W,H,106);back(s,330,150,.18);L=[(70,1010),(100,620),(1030,620),(1060,1010)];bare(s,L);m=poly(s,L);s.lay(wash(s,m,.62,4,.06,.3,.85,150))
    for j in range(9): y=650+j*40;ln(s,[(86,y,.8),(560,y+3,1),(1040,y,.8)],3,.4,.5);[ln(s,[(x+(j%2)*36,y),(x+(j%2)*36,y+38)],3,.3,.42) for x in range(110,1020,74)]
    for x in range(110,1010,62): q=[(x,620),(x,582),(x+38,582),(x+38,620)];bare(s,q,2);fill(s,q,.85,.3)
    th=np.linspace(np.pi,2*np.pi,30);A=[(450,1012)]+[(565+np.cos(t)*115,830+np.sin(t)*120) for t in th]+[(680,1012)];bare(s,A,3);fill(s,A,.97,.12);ln(s,[(*p,1) for p in A[::4]]+[(680,1012,1)],20,(.05,.3))
    for d in (-1,1): p=[(565+d*8,1008),(565+d*8,790),(565+d*86,820),(565+d*86,1008)];fill(s,p,.2,.4,None);tint(s,poly(s,p),(40,52,150),.0)
    house(s,565,600,360,130,96,.97,None,True,5,2);fill(s,[(490,642),(640,642),(640,700),(490,700)],.97,.05);box(s,490,642,640,700,6);s.D*=1-glyph(s,FONT,'城門',50,565,670)*.95;lantern(s,300,700,34,.8);lantern(s,830,700,34,.8);ground(s,1020,.5,14,60);walker(s,420,1090,84,True);walker(s,730,1100,78,False);birds(s,180,220,5,11);return s
def street():
    s=Sheet(W,H,107);back(s,300,140,.16);house(s,720,640,130,62,90,.5,None,False,3,2,False,False);house(s,420,650,120,58,84,.42,None,False,3,1,False,False);cloud(s,-200,1300,660,40,.7)
    house(s,930,910,260,120,210,.95,None,False,3,2,False,True);house(s,180,930,250,120,220,.97,None,False,3,1,False,True);r=s.r
    for i in range(9): y=960+i*26;ln(s,[(200-i*28,y,.4),(560,y+6,1),(920+i*28,y,.3)],4+i*.8,(.35,.7),.45)
    for (x,y,z) in ((455,700,30),(505,770,38),(690,745,34)): lantern(s,x,y,z,.9)
    ln(s,[(420,640,.5),(560,690,.7),(735,640,.5)],5,.1);flag(s,430,930,330,1,False);
    for (x,y,h,t) in ((560,900,70,1),(610,930,84,0),(500,985,104,1),(665,1040,120,1)): walker(s,x,y,h,t,None,x==665)
    return s
def square():
    s=Sheet(W,H,108);back(s,340,170,.18);house(s,560,690,190,80,96,.45,None,False,5,2);cloud(s,-200,1300,700,40,.7)
    for x in (210,440,680,910): ln(s,[(x,980,1.1),(x,430,1)],34 if x in (440,680) else 28,(.02,.35),.97,side=.35);boulder(s,x,1000,38,60)
    for (a,b,y) in ((190,930,560),(420,700,470)): ln(s,[(a,y,.9),(560,y-6,1),(b,y,.8)],32,(.05,.3),.97);ln(s,[(a,y+58,.8),(b,y+58,.7)],18,(.05,.4))
    for (x,y,w,h) in ((325,520,150,58),(795,520,150,58),(560,420,190,80)): roof(s,x,y,w,h)
    q=[(486,496),(634,496),(634,556),(486,556)];bare(s,q,3);s.lay(poly(s,q)*.92,'R');s.lift(glyph(s,FONT,'江湖',52,560,526)*.95);ground(s,1010,.42,12,70)
    for (x,y,h) in ((330,1060,96),(520,1090,104),(600,1080,92),(800,1070,100)): walker(s,x,y,h,s.r.random()<.5,None,x==520)
    birds(s,200,250,5,11);return s
def hall():
    s=Sheet(W,H,109);back(s,320,150,.16);pine(s,140,980,640,-.05,.75);house(s,600,960,420,200,260,.97,None,True,5,1);lantern(s,400,800,40,.7);lantern(s,800,800,40,.7);q=[(500,700),(700,700),(700,764),(500,764)];bare(s,q,2);fill(s,q,.96,.05);box(s,500,700,700,764,7);s.D*=1-glyph(s,FONT,'正堂',54,600,730)*.95
    for i in range(4): ln(s,[(420-i*34,990+i*30,.8),(600,994+i*30,1),(780+i*34,990+i*30,.6)],15,(.1,.5),.85)
    boulder(s,300,1090,60,90);boulder(s,900,1090,60,90);return s
def palace():
    s=Sheet(W,H,110);cloud(s,-200,1300,400,60);sun(s,880,240,54);house(s,250,820,170,80,100,.45,GAMBOGE,True,3,1);house(s,880,820,170,80,100,.45,GAMBOGE,True,3,1);cloud(s,-200,1300,840,46,.85);house(s,565,860,380,170,190,.97,GAMBOGE,True,7,2)
    for i in range(6): w=330+i*44;q=[(565-w,880+i*36),(565+w,880+i*36),(565+w+16,908+i*36),(565-w-16,908+i*36)];bare(s,q,2);fill(s,q,.14,.8);ln(s,[(565-w,880+i*36,.8),(565,880+i*36,1),(565+w,880+i*36,.7)],7,(.05,.4))
    for i in range(6): ln(s,[(505-i*9,880+i*36),(500-i*9,912+i*36)],5,.1);ln(s,[(625+i*9,880+i*36),(630+i*9,912+i*36)],5,.1)
    cloud(s,-200,420,1050,40,.8);cloud(s,760,1400,1080,40,.8);birds(s,220,300,6,12);return s
def temple():
    s=Sheet(W,H,111);back(s,440,260,.22);crags(s,800,900,600,190,.6,190,3,.5);crags(s,210,980,460,170,.7,150,3,.5);cloud(s,-200,1300,700,50,.85);pine(s,150,1010,430,.1,.9);house(s,560,930,270,125,150,.97,None,True,5,2);pine(s,950,1020,520,-.12,.97)
    for i in range(7): w=70+i*20;ln(s,[(560-w,960+i*30,.7),(560,960+i*30,1),(560+w,960+i*30,.6)],10,(.15,.5),.8)
    walker(s,545,1090,84,False);cloud(s,-200,1300,1150,46,.8);birds(s,300,220,5,11);return s
def tower():
    s=Sheet(W,H,112);back(s,380,220,.2,480);moon_=None;sun(s,240,300,56);house(s,620,940,240,105,140,.97,None,True,3,4);lantern(s,404,790,26,.6);lantern(s,836,790,26,.6);willow(s,170,1040,520,80,.8);ground(s,970,.6,20,70);boulder(s,980,1040,130,120);cloud(s,-200,1300,1120,40,.8);birds(s,860,220,5,11);return s
def pagoda():
    s=Sheet(W,H,113);back(s,420,240,.2,540);x=600;y=980
    for i in range(7): k=1-.085*i;w=178*k;h=66*k;wl=62*k;q=[(x-w*.72,y),(x+w*.72,y),(x+w*.68,y-wl-14),(x-w*.68,y-wl-14)];bare(s,q,3);fill(s,q,.16,.8);fill(s,[(x-w*.17,y),(x+w*.17,y),(x+w*.17,y-wl*.66),(x-w*.17,y-wl*.66)],.85,.2,GAMBOGE if i%2 else None);[ln(s,[(x+d*w*.7,y),(x+d*w*.68,y-wl)],8,.05,.95,'R') for d in (-1,1)];y-=wl;roof(s,x,y,w,h*.62,.97);y-=h*.42
    ln(s,[(x,y,1),(x,y-90,.3)],16,.05);[ln(s,[(x-18+i*4,y-22-i*16,.6),(x+18-i*4,y-22-i*16,.6)],6,0) for i in range(4)]
    ground(s,990,.8,24,80);pine(s,240,1060,430,.1);tree(s,930,1040,300,150,lean=-.05);birds(s,220,260,6,11);cloud(s,-200,1300,1130,40,.8);return s
def village():
    s=Sheet(W,H,114);back(s,400,220,.2,520);hut(s,790,760,92,False,OCHRE);tree(s,960,790,260,130,tone=.6);cloud(s,300,1300,800,26,.7);tree(s,150,960,520,230,lean=.08);hut(s,430,950,170,True);hut(s,800,1010,120)
    for i in range(12): ln(s,[(560+i*36,1090-i*3),(560+i*36,1020-i*3)],10,.2)
    ln(s,[(545,1050,.8),(760,1036,.9),(980,1016,.7)],8,.2);ln(s,[(545,1076,.8),(760,1062,.9),(980,1042,.7)],8,.25);P=[(330,1190,1),(390,1090,.7),(470,1010,.4)];s.D*=1-blur(ribbon(s,P,110),4)*.7;walker(s,362,1120,92,True);[blots(s,210+i*44,1110+(i%2)*12,18,10,6,14,.95) for i in range(3)];birds(s,560,250,5,11);return s
def forest():
    s=Sheet(W,H,115);r=s.r
    for i in range(9): x=r.uniform(20,1100);ln(s,[(x,900,1),(x+r.normal(0,16),500,.9),(x+r.normal(0,30),60,.7)],r.uniform(24,48),(.1,.4),.22,water=.3)
    cloud(s,-200,1300,860,80,.9)
    for x,w,t in ((930,64,.6),(330,58,.5),(700,52,.45)): ln(s,[(x,1010,1.2),(x-12,700,1),(x+18,340,.9),(x+6,20,.8)],w,(.3,.4),t,side=.3)
    for x,y in ((930,330),(330,260),(700,200),(520,120)): blots(s,x,y,190,90,60,30,.55)
    ln(s,[(170,1230,1.7),(210,980,1.1),(178,700,1),(230,400,.9),(190,-20,.85)],140,(.4,.46),.98,side=-.3,water=.15);ln(s,[(214,520,1),(360,430,.7),(520,440,.3)],46,(.1,.4));ln(s,[(196,330,1),(60,230,.6),(-30,210,.3)],44,.15);blots(s,400,400,220,80,80,32,.95);blots(s,90,170,200,90,70,34,.95);tint(s,np.exp(-((s.X-420)/230)**2-((s.Y-400)/110)**2)*step(.05,.4,blur(s.D,4)),GREEN,.8)
    ln(s,[(1080,1230,1.4),(1046,900,1),(1080,520,.9),(1040,60,.8)],96,(.36,.44),.97,side=.3);ground(s,1060,.8,40,80);P=[(560,1200,1),(620,1090,.6),(560,1010,.3),(600,950,.15)];s.D*=1-blur(ribbon(s,P,170),5)*.88;walker(s,585,1065,82,True,None,True);reeds(s,330,1130,110,16,1);reeds(s,850,1130,110,16,1);return s
def zhulin():
    s=Sheet(W,H,116);r=s.r
    for i in range(8): bamboo(s,r.uniform(0,1120),1000,r.uniform(760,1050),r.normal(0,.05),r.uniform(.1,.2),22,3)
    cloud(s,-200,1300,880,80,.85)
    for x,h,l,t,w,c in ((880,1080,-.04,.7,38,None),(330,1040,.03,.62,34,None),(150,1160,.05,.98,58,GREEN),(1010,1200,-.09,.95,54,None)): bamboo(s,x,1180,h,l,t,w,9 if c is None else 15,c)
    ground(s,1090,.7,30,70);boulder(s,680,1130,120,110);walker(s,560,1080,92,True);return s
def tao():
    s=Sheet(W,H,117);back(s,420,220,.18,560);tree(s,820,760,330,190,'R',-.05,.5);cloud(s,-200,1300,800,40,.8);tree(s,300,1060,760,420,'R',.08,.75);tree(s,950,1080,460,240,'R',-.1,.7);P=[(560,1200,1.2),(660,1060,.8),(560,960,.5),(620,880,.25)];ripples(s,900,1160,450,720,24,.7,.7);tint(s,blur(ribbon(s,P,240),6),BLUE,.4);boat(s,600,1040,62)
    for i in range(26): x,y=s.r.uniform(120,1040),s.r.uniform(760,1160);ln(s,[(x-6,y,.3),(x,y+2,1),(x+7,y+4,.2)],8,0,s.r.uniform(.5,.9),'R')
    return s
def feng():
    s=Sheet(W,H,118);back(s,400,200,.2,500);moon(s,820,250,60);x0,x1,y=430,1010,850;t=np.linspace(0,1,40);top=np.c_[x0+(x1-x0)*t,y-150*np.sin(np.pi*t)];low=np.c_[x1-60-(x1-x0-120)*t,y+50-150*np.sin(np.pi*t)**.85];P=np.vstack([top,low]);bare(s,P,3);fill(s,P,.5,.7);ln(s,[(*p,1) for p in top[::5]]+[(*top[-1],1)],15,.05);ln(s,[(*p,1) for p in low[::5]],11,(.1,.4));boulder(s,440,900,110,70);boulder(s,1010,910,130,90);tree(s,190,1010,820,430,'R',.1,.92);ripples(s,890,1150,120,980,46,.7);boat(s,680,1010,92);tint(s,ribbon(s,[[630,985,.5],[646,966,1],[680,962,1],[704,985,.5]],46),GAMBOGE,.8)
    for i in range(18): x,y=s.r.uniform(200,900),s.r.uniform(500,1150);ln(s,[(x-9,y,.3),(x,y+2,1),(x+10,y+5,.2)],11,0,.9,'R')
    house(s,940,560,90,44,52,.4,None,False,3,2,False,False);return s
def road():
    s=Sheet(W,H,119);back(s,400,240,.2,540);P=[(180,1230,2.),(420,1080,1.5),(700,960,1.),(560,840,.6),(420,770,.36),(520,700,.2),(600,650,.1)]
    for y,a,t in ((700,60,.4),(850,70,.62),(1000,60,.85)): s.lay(hill(s,ridge(s,y,a,320),t,60,2,.6))
    m=ribbon(s,P,190,.03);s.D*=1-blur(s.warp(m,9,60),3)*.95;tree(s,890,1010,600,300,lean=-.09);house(s,250,830,80,38,46,.8,None,False,3,1,True,False);flag(s,350,835,150,1,True)
    q=[(760,1100),(760,1000),(782,980),(806,1000),(806,1100)];bare(s,q);fill(s,q,.5,.6);ln(s,[(*p,1) for p in q],7,.05);walker(s,560,1030,118,True,None,True);walker(s,520,815,48,True);birds(s,260,250,6,11);reeds(s,300,1130,90,14,1);return s
def terrace():
    s=Sheet(W,H,120);back(s,460,260,.18);crags(s,250,1000,620,170,.45,170,3,.5);cloud(s,-200,1300,760,60,.9);yy=ridge(s,900,40,200)+np.where(np.arange(W)<500,(500-np.arange(W))*1.6,0);s.lay(hill(s,yy.astype(F),.98,200,2,.5,0,.4));x,y=780,870
    for d in (-1,-.36,.36,1): ln(s,[(x+d*120,y,1),(x+d*120,y-180,1)],14,.05,.95,'R')
    ln(s,[(x-140,y-46),(x+140,y-46)],8,.1);[ln(s,[(x+k*24,y-46),(x+k*24,y-6)],5,.1,.8) for k in range(-5,6)];roof(s,x,y-180,190,110);ln(s,[(x,y-300,1),(x,y-345,.4)],16,0);ln(s,[(x-170,y+4),(x+170,y+4)],22,(.05,.4));walker(s,x-20,y,110,False);pine(s,1010,930,470,-.2);birds(s,250,270,6,11);sun(s,460,330,46);cloud(s,-200,1300,1120,44,.7);return s
def desert():
    s=Sheet(W,H,121);sun(s,780,300,82);s.lay(hill(s,ridge(s,520,70,420),.14,70,3,.3));r=s.r
    for y,a,t in ((680,130,.3),(850,170,.42),(1040,170,.55)):
        yy=ridge(s,y,a,520,1);m=step(-2,3,s.Y-yy[None,:]);s.D*=1-m*.97;s.Q*=1-m*.95;tint(s,m*np.exp(-np.clip(s.Y-yy[None,:],0,None)/150),OCHRE,.34);s.lay(hill(s,yy,t,46,1.6,.3))
        for i in range(14): x=r.uniform(-40,1000);d=r.uniform(20,170);X=np.clip([x,x+70,x+150],0,W-1);ln(s,[(X[0],yy[int(X[0])]+d,.1),(X[1],yy[int(X[1])]+d+8,1),(X[2],yy[int(X[2])]+d+4,.1)],4,(.3,.7),.4)
    for i,x in enumerate((360,470,580)):
        y=790+i*7;z=46;ln(s,[(x-z*.8,y-z*.6,.5),(x-z*.3,y-z*1.25,1),(x+z*.05,y-z*.75,.9),(x+z*.35,y-z*1.2,1),(x+z*.75,y-z*.6,.5)],z*.62,.05);ln(s,[(x+z*.7,y-z*.7,1),(x+z*1.05,y-z*.5,.8),(x+z*1.25,y-z*1.3,.7),(x+z*1.55,y-z*1.3,.9)],z*.24,.05);[ln(s,[(x+d*z,y-z*.6,1),(x+d*z*1.05,y+z*.5,.6)],z*.14,.05) for d in (-.6,-.45,.45,.62)]
    walker(s,260,800,86,True,None,True);return s
def graves():
    s=Sheet(W,H,122);back(s,440,200,.2);moon(s,830,270,64);r=s.r;ln(s,[(200,1010,1.3),(230,780,1),(170,560,.8),(260,330,.4)],80,(.3,.45),.98,side=.25)
    for (a,b,c) in (((222,700),(360,560),(470,520)),((190,600),(80,470),(40,330)),((210,480),(330,330),(420,250)),((330,585),(400,470),(410,390)),((250,360),(200,250),(230,160))): ln(s,[(*a,1),(*b,.6),(*c,.1)],30,(.1,.3))
    s.lay(hill(s,ridge(s,980,60,300),.7,90,2,.6))
    for (x,y,h,l) in ((520,960,170,-.05),(720,1000,230,.04),(930,960,150,.09)):
        w=h*.32;q=[(x-w+l*0,y),(x-w+l*h,y-h*.9),(x-w*.6+l*h,y-h),(x+w*.6+l*h,y-h),(x+w+l*h,y-h*.9),(x+w,y)];bare(s,q);fill(s,q,.34,.8);ln(s,[(*p,1) for p in q],9,(.05,.4));[ln(s,[(x+k*w*.4+l*h*.5,y-h*.78),(x+k*w*.4+l*h*.2,y-h*.3)],5,.5,.7) for k in (-1,0,1)]
    for x,y in ((452,378),(120,330),(620,770)): ln(s,[(x-22,y+4,.2),(x,y,1),(x+18,y-8,.8),(x+30,y-4,.1)],20,.05);
    for i in range(14): x,y=r.uniform(440,900),r.uniform(1040,1150);ln(s,[(x-10,y),(x+10,y+5)],15,.1,.8,'R' if i%3==0 else 'D')
    reeds(s,400,1010,120,22,1.4);cloud(s,-200,1300,900,24,.6);return s
def camp():
    s=Sheet(W,H,123);back(s,380,220,.22,520)
    for x,y,w in ((230,760,90),(880,750,96),(660,730,70)): q=[(x-w,y),(x,y-w*1.1),(x+w,y)];bare(s,q);fill(s,q,.35,.7);ln(s,[(x-w,y),(x,y-w*1.1),(x+w,y)],8,.1,.6)
    cloud(s,-200,1300,790,34,.7);x,y,w=560,1010,330;q=[(x-w,y),(x-w*.82,y-130),(x,y-370),(x+w*.82,y-130),(x+w,y)];bare(s,q,4);fill(s,q,.2,.9)
    for k in np.linspace(-1,1,11): ln(s,[(x,y-366,.3),(x+k*w*.5,y-240+abs(k)*20,.8),(x+k*w*.86,y-126,1),(x+k*w,y,.8)],13,(.25,.6),.75,side=.3)
    ln(s,[(x-w*.86,y-120,.6),(x-w*.4,y-92,1),(x,y-104,.8),(x+w*.4,y-92,1),(x+w*.86,y-120,.6)],16,(.05,.4));fill(s,[(x-60,y),(x-8,y-215),(x+8,y-215),(x+60,y)],.95,.2);flag(s,190,1060,560,1,True);flag(s,930,1050,470,-1,True)
    for i in range(9): X=80+i*22;ln(s,[(X,1120),(X+16,960)],10,.1)
    ground(s,1050,.5,20,60);walker(s,720,1090,110,True);return s
def garden():
    s=Sheet(W,H,124);q=[(-10,1000),(-10,330),(1130,330),(1130,1000)];s.lay(wash(s,poly(s,q),.13,10,.2,.2,.8));
    for x in range(20,1120,62): ln(s,[(x,306,1),(x+31,322,1),(x+62,306,1)],26,.12,.95)
    ln(s,[(-10,350,1),(560,354,1),(1130,350,1)],14,(.05,.4));x,y,R=590,730,290;s.lift(blur(disc(s,x,y,R),3));back_=ridge(s,640,140,200);d=disc(s,x,y,R-8);s.lay(hill(s,back_,.3,90,3)*d);an=np.linspace(-1.2,5.1,12);ln(s,[(x+np.cos(a)*R,y+np.sin(a)*R,[.6,1,1.1,1.1,1,1,.9,.9,.8,.7,.6,.4][i]) for i,a in enumerate(an)],64,(.0,.75),.97,side=.3)
    k=s.D.copy();bamboo(s,760,980,520,-.08,.7,20,16,GREEN);boulder(s,540,960,110,150);ln(s,[(420,820,.5),(520,790,.8),(640,800,.2)],0.1,0);willow(s,120,1050,600,60,.9);boulder(s,980,1080,120,200);ground(s,1010,.4,14,60);[blots(s,880+i*70,1090,46,22,14,14,.8,'R') for i in range(3)];return s
def fire():
    s=Sheet(W,H,125);crags(s,560,960,700,230,.98,240,4,.6);crags(s,190,960,430,170,.95,150,3,.6);crags(s,940,960,500,160,.95,170,3,.6);r=s.r;cloud(s,-200,1300,980,40,.4)
    for k,(y0,am,tn) in enumerate(((1010,380,.42),(1070,300,.7),(1130,230,.98))):
        X=s.X+(s.fbm(150,4)-.5)*190*np.clip((y0-s.Y)/300,0,1.2)+36*np.sin(s.Y/58+k*2);top=np.zeros(W,F)
        for _ in range(11): px=r.uniform(0,W);top=np.maximum(top,am*r.uniform(.45,1)*np.exp(-np.abs((np.arange(W)-px)/r.uniform(34,70))**1.2))
        t=np.interp(X.ravel(),np.arange(W),top).reshape(H,W);d=s.Y-(y0-t);m=step(-4,8+30*s.tex(60,4),d);g=np.exp(-np.clip(d,0,None)/(150*(.4+1.1*s.fbm(120,4))));q=m*(1-step(y0-40,y0+90,s.Y+(s.tex(150,4)-.5)*120))*np.clip(.25+.9*g,0,1)*tn*(.72+.5*s.tex(70,5));s.D*=1-q*.85;s.lay(q,'R')
    for i in range(60): x=r.uniform(100,1040);y=r.uniform(240,820);s.lay(disc(s,x,y,r.uniform(1.5,5))*r.uniform(.6,1),'R')
    s.lay(wash(s,poly(s,[(300,420),(520,60),(860,120),(780,420)]),.34,50,1.,.1));return s
def heaven(gate_=False):
    s=Sheet(W,H,126 if not gate_ else 127);r=s.r;sun(s,830,240,66)
    if gate_:
        for x in (300,470,680,850): ln(s,[(x,980,1.1),(x,430,1)],40,(.02,.4),.97,side=.35)
        ln(s,[(270,560),(575,552),(880,560)],36,.1);ln(s,[(270,640),(880,640)],18,.2);roof(s,385,520,150,64,.97,GAMBOGE);roof(s,765,520,150,64,.97,GAMBOGE);roof(s,575,420,210,96,.97,GAMBOGE);q=[(500,548),(650,548),(650,614),(500,614)];bare(s,q);s.lay(poly(s,q)*.9,'R');s.lift(glyph(s,FONT,'天門',50,575,582))
    else: house(s,600,760,260,120,140,.97,GAMBOGE,True,5,2);house(s,250,640,110,52,60,.5,GAMBOGE,True,3,1);house(s,920,650,100,48,56,.45,GAMBOGE,True,3,1)
    for (x,y,z,t) in ((240,820,1.1,.7),(820,860,1.2,.9),(480,980,1.5,.95),(960,1060,1.1,.8),(140,1060,1.,.7),(700,700,.6,.4),(300,560,.6,.3)):
        q=blur(poly(s,[(x-240*z,y+30*z),(x-150*z,y-60*z),(x,y-90*z),(x+150*z,y-50*z),(x+250*z,y+30*z)]),24);s.lift(np.clip(q*1.7,0,1))
        for (a,b,k) in ((-120,0,1.),(10,-30,1.25),(140,10,.9)):
            c=(x+a*z,y+b*z);R=62*z*k;an=np.linspace(3.3,-3.4,9) if a>=0 else np.linspace(-.1,6.4,9);ln(s,[(c[0]+np.cos(u)*R*(1-.09*i),c[1]-abs(np.sin(u))*R*(1-.09*i) if i<4 else c[1]+np.sin(-u)*R*.55*(1-.09*i),[.2,.8,1,1,.9,.7,.5,.3,.1][i]) for i,u in enumerate(an)],30*z,(.05,.7),t,side=.4,water=.2)
        ln(s,[(x-260*z,y+36*z,.1),(x-60*z,y+46*z,1),(x+120*z,y+40*z,.8),(x+290*z,y+30*z,.1)],34*z,(.1,.75),t*.8,water=.25)
    birds(s,200,300,7,12);return s
def nantian(): return heaven(True)
def falls():
    s=Sheet(W,H,128);back(s,380,220,.2);crags(s,180,1010,800,250,.97,300,4,.6);crags(s,930,1010,760,240,.97,280,4,.6);x=560;q=[(x-70,190),(x+76,190),(x+116,900),(x-112,900)];m=s.warp(poly(s,q),16,70);s.lift(np.clip(blur(m,3)*1.1,0,1));r=s.r
    for i in range(46): X=r.uniform(-1,1);ln(s,[(x+X*66,200+r.uniform(0,300),.3),(x+X*78+r.normal(0,5),520,.9),(x+X*106,r.uniform(760,900),.1)],r.uniform(3,11),(.35,.75),r.uniform(.15,.5),water=.2)
    tint(s,blur(m,10)*step(.02,.5,1-np.abs(s.X-560)/130)*(.5+.5*s.tex(120,4)),BLUE,.42);ln(s,[(380,250,.8),(470,196,1),(560,200,.7),(650,190,1),(760,240,.8)],70,(.2,.4),.98,side=.3);cloud(s,280,860,900,50,1.);cloud(s,240,900,930,40,1.);boulder(s,380,1040,120,110);boulder(s,740,1060,150,120);boulder(s,560,1110,90,60);ripples(s,1000,1160,200,900,24,.7);pine(s,250,330,260,.2);pine(s,900,380,280,-.15);walker(s,745,945,84,True,None,True);return s
def cave():
    s=Sheet(W,H,129);r=s.r;c=(570,640);th=np.linspace(0,6.283,16,endpoint=False);P=np.c_[c[0]+np.cos(th)*330*(1+r.normal(0,.08,16)),c[1]+np.sin(th)*380*(1+r.normal(0,.07,16))];m=s.warp(poly(s,P),26,120);d=np.hypot((s.X-c[0])/1.05,(s.Y-c[1])*.95);s.lay((1-m)*np.exp(-np.clip(d-300,0,None)/170)*(.6+.6*s.fbm(130,5))*.99)
    s.lay((1-m)*step(.38,.62,s.fbm(90,5))*np.exp(-np.clip(d-300,0,None)/330)*.6);ed=m-cv2.erode(m,np.ones((5,5)));s.lay(blur(ed,1.5)*1.6*(.5+.7*s.fbm(60,4)))
    for j,k_ in enumerate((1.12,1.3,1.5)):
        for i in range(7): a=r.uniform(0,6.28);e=a+r.uniform(.25,.6);q=[(c[0]+np.cos(v)*335*k_*(1+.03*np.sin(9*v)),c[1]+np.sin(v)*385*k_*(1+.03*np.cos(8*v)),p) for v,p in zip(np.linspace(a,e,4),(.2,1,.8,.1))];ln(s,q,r.uniform(12,30),(.2,.7),.9-.15*j,side=.3)
    for x,l in ((420,130),(500,200),(560,110),(650,180),(720,120)): ln(s,[(x,250,1.2),(x+4,250+l*.5,.8),(x+2,250+l,.05)],52,(.05,.4))
    ymist=hill(s,ridge(s,700,150,180),.24,80,3)*blur(m,6);s.lay(ymist);s.lay(hill(s,ridge(s,940,50,200),.8,60,2)*blur(m,6));walker(s,560,930,130,True);ln(s,[(604,870),(650,780)],6,0);lantern(s,652,812,26,.5);tint(s,np.exp(-((s.X-652)/110)**2-((s.Y-812)/110)**2),GAMBOGE,.7);s.D*=1-step(.62,1.02,np.hypot((s.X-565)/600,(s.Y-610)/640)+(s.fbm(160,4)-.5)*.3);return s
def deep():
    s=Sheet(W,H,130);tint(s,np.exp(-((s.X-560)/420)**2-((s.Y-560)/420)**2)*step(.2,.6,s.fbm(220,4)),BLUE,.5);r=s.r
    for i in range(9): x=r.uniform(120,980);ln(s,[(x,60,.6),(x-60,460,1),(x-150,900,.2)],r.uniform(30,80),(.4,.9),.14,water=.4)
    house(s,600,960,260,120,140,.75,None,True,5,2);cloud(s,-200,1300,960,34,.6);fish(s,360,460,190,.25,True);fish(s,800,360,120,3.0);fish(s,240,740,90,-.2);fish(s,900,600,80,2.8,True)
    for i in range(16): x=r.choice([90,170,980,1050])+r.normal(0,30);ln(s,[(x,1200,1),(x+30,1040,.9),(x-24,880,.7),(x+20,r.uniform(640,780),.1)],r.uniform(14,32),(.05,.5),r.uniform(.5,.95),side=.3)
    for i in range(26): x,y=r.choice([430,760,300])+r.normal(0,26),r.uniform(120,860);z=r.uniform(4,15);an=np.linspace(0,6.28,9);ln(s,[(x+np.cos(a)*z,y+np.sin(a)*z,.8) for a in an],2.4,.2,.7)
    return s
def table(s,y=900,x0=150,x1=1010): ln(s,[(x0,y,.8),(560,y+6,1),(x1,y-2,.7)],46,(.05,.6),.97,side=.35);ln(s,[(x0+70,y+20,1),(x0+50,y+260,.8)],34,(.1,.5));ln(s,[(x1-70,y+20,1),(x1-50,y+260,.8)],34,(.1,.5))
def window(s,x,y,R,moonlit=True):
    s.lift(blur(disc(s,x,y,R),3));an=np.linspace(-2.,4.2,12);ln(s,[(x+np.cos(a)*R,y+np.sin(a)*R,[.5,1,1.1,1.1,1,1,.9,.9,.8,.7,.6,.4][i]) for i,a in enumerate(an)],R*.2,(.0,.75),.97,side=.3)
def room():
    s=Sheet(W,H,131);s.lay(wash(s,disc(s,600,430,330),.12,70,.9,.1));window(s,600,430,270);d=disc(s,600,430,255);s.lay(hill(s,ridge(s,560,150,200),.25,80,3)*d);D=s.D.copy();bamboo(s,730,700,470,-.12,.75,16,18,GREEN);window(s,600,430,0.1) if 0 else None;table(s)
    # a pot, two cups, and steam
    pot=np.c_[430+np.cos(np.linspace(0,6.28,50))*104,808+np.sin(np.linspace(0,6.28,50))*80];bare(s,pot);m=poly(s,pot);dx=(s.X-430)/104;s.lay(m*np.clip(.45+.5*step(-.4,1,dx+(s.tex(90,5)-.5)*.8),0,.97));ln(s,[(525,800,.9),(590,770,.7),(612,716,.5)],34,.05);ln(s,[(338,760,.6),(290,790,.8),(300,850,.8),(345,852,.5)],16,.1);ln(s,[(372,742,.7),(430,724,1),(488,742,.7)],24,.05);s.lay(disc(s,430,704,13)*.95)
    for x in (720,840): q=[(x-46,836),(x+46,836),(x+28,888),(x-28,888)];bare(s,q);fill(s,q,.2,.8);ln(s,[(x-48,836,.8),(x-30,888,1),(x+30,888,1),(x+48,836,.8)],8,.1);ln(s,[(x-46,836),(x+46,836)],6,.1,.8);fill(s,[(x-38,842),(x+38,842),(x+32,854),(x-32,854)],0,0,GREEN,.9)
    ln(s,[(612,690,.1),(640,620,.8),(600,540,.7),(640,450,.1)],30,.6,.3,water=.4);return s
def tavern():
    s=Sheet(W,H,132);table(s,930);
    def jar(x,y,w,h,t=.97): p=[(x-w*.45,y-h),(x-w*.5,y-h*.86),(x-w,y-h*.6),(x-w*.92,y-h*.25),(x-w*.55,y),(x+w*.55,y),(x+w*.92,y-h*.25),(x+w,y-h*.6),(x+w*.5,y-h*.86),(x+w*.45,y-h)];bare(s,p);m=s.warp(blur(poly(s,p),3),3,40);dx=(s.X-x)/w;s.lay(m*np.clip(.5+.5*step(-.8,.8,dx+(s.fbm(110,5)-.5)*1.1),0,t));s.D*=1-m*np.exp(-((dx+.5)/.13)**2-((s.Y-y+h*.55)/(h*.22))**2)*.7
    jar(620,905,175,400);jar(330,905,115,260);q=[(545,640),(620,565),(695,640),(620,715)];m=poly(s,q);s.lift(m);s.lay(m*(.8+.2*s.fbm(40,3)),'R');s.lift(glyph(s,FONT,'酒',96,620,640)*.97)
    ln(s,[(530,505,.7),(620,488,1),(710,505,.7)],52,.05,.95,'R');ln(s,[(540,520),(620,528),(700,520)],10,.1);
    for x in (850,945): q=[(x-52,846),(x+52,846),(x+26,900),(x-26,900)];bare(s,q);fill(s,q,.35,.8);ln(s,[(x-54,846,.8),(x-28,902,1),(x+28,902,1),(x+54,846,.8)],9,.1);ln(s,[(x-52,846),(x+52,846)],6,.1)
    ln(s,[(80,240,.8),(560,214,1),(1060,240,.7)],24,(.05,.5));lantern(s,230,390,62,1.2);lantern(s,930,380,56,1.2);return s
def forge():
    s=Sheet(W,H,133);r=s.r;q=[(330,760),(560,740),(930,720),(830,820),(700,840),(690,930),(790,1010),(440,1010),(530,930),(520,840)];bare(s,q,4);m=s.warp(blur(poly(s,q),4),5,50);s.lay(m*np.clip(.6+.5*(s.fbm(150,5)),0,.98));ln(s,[(330,760,.5),(560,738,1),(930,718,.4)],18,(.05,.4));ln(s,[(180,830,.9),(400,780,1),(700,712,1),(960,640,.5)],38,.03,.97);ln(s,[(560,742,1),(720,706,1),(950,640,.4)],30,.0,1.,'R')
    ln(s,[(760,250,.9),(690,420,1),(640,560,.9)],36,(.05,.3),.95,side=.3);q=[(540,540),(720,600),(690,700),(510,640)];bare(s,q);fill(s,q,.97,.15);ln(s,[(540,540),(720,600),(690,700),(510,640),(540,540)],14,0)
    for i in range(80): a=r.uniform(-3.0,-.1);d=abs(r.normal(0,1))*230+30;x,y=690+np.cos(a)*d,700+np.sin(a)*d;l=r.uniform(5,34);ln(s,[(x,y,1),(x+np.cos(a)*l,y+np.sin(a)*l,.1)],r.uniform(2.5,7),0,.95,'R')
    s.lay(wash(s,poly(s,[(120,500),(300,180),(560,140),(500,500)]),.26,50,1.,.1));q=[(480,1010),(760,1010),(800,1150),(440,1150)];fill(s,q,.6,.8);ln(s,[(430,1150),(810,1150)],20,.2);return s
def herbs():
    s=Sheet(W,H,134);x0,y0=170,170
    for j in range(4):
        for i in range(5): x,y=x0+i*156,y0+j*132;box(s,x,y,x+148,y+124,7,(.05,.3),.85);fill(s,[(x+4,y+4),(x+144,y+4),(x+144,y+120),(x+4,y+120)],s.r.uniform(.05,.3),.9);s.lay(disc(s,x+74,y+92,9)*.95);g=glyph(s,FONT,'參茶歸花芍朮苓草桂薑棗麥菊蓮杞茸麝連竹柏'[j*5+i],50,x+74,y+46);s.lay(g*.85)
    table(s,960);q=[(360,770),(760,770),(690,935),(430,935)];bare(s,q);m=blur(poly(s,q),3);s.lay(m*np.clip(.3+.65*step(-.8,.9,(s.X-560)/200+(s.fbm(100,5)-.5)),0,.95));ln(s,[(350,770,.8),(560,784,1),(770,770,.8)],18,.05);ln(s,[(820,560,1.2),(700,700,.9),(600,790,1.1)],38,.05,.95);blots(s,500,752,110,20,26,20,.9);tint(s,np.exp(-((s.X-500)/150)**2-((s.Y-752)/50)**2)*step(.1,.4,blur(s.D,3)),GREEN,.95);tree(s,880,945,190,90,wide=.05);tint(s,np.exp(-((s.X-885)/100)**2-((s.Y-830)/90)**2)*step(.05,.3,blur(s.D,3)),GREEN,.95);return s
def books():
    s=Sheet(W,H,135);table(s,930);q=[(240,690),(560,730),(880,690),(900,880),(560,915),(220,880)];bare(s,q);s.lay(poly(s,q)*.05);ln(s,[(240,690,.8),(400,690,1),(560,732,.8),(720,690,1),(880,690,.6)],9,.05);ln(s,[(220,880,.8),(390,872,1),(560,915,.8),(730,872,1),(900,880,.6)],13,(.05,.3));ln(s,[(560,732),(560,915)],7,.1);ln(s,[(240,690),(220,880)],7,.1);ln(s,[(880,690),(900,880)],7,.1)
    for k in range(5): 
        for d in (-1,1): x=560+d*(60+k*56);ln(s,[(x,728-k*2),(x+d*3,890-k*3)],11,.55,.8)
    ln(s,[(900,240,.7),(780,480,.9),(690,650,.9)],26,.03,.95,side=.4,water=.2);ln(s,[(690,650,.9),(668,694,1.1),(640,740,.05)],44,.05);an=np.linspace(0,6.2,7);ln(s,[(905+np.cos(a)*22,205+np.sin(a)*22,.8) for a in an],5,0,1.,'R')
    for i,(w,c) in enumerate(((250,None),(230,BLUE),(260,None),(220,OCHRE),(240,None))): y=640-i*62;x=330+s.r.normal(0,14);q=[(x-w/2,y),(x+w/2,y),(x+w/2,y-56),(x-w/2,y-56)];bare(s,q,2);fill(s,q,.12 if c else .7,.6,c,.8);ln(s,[(x-w/2,y),(x+w/2,y)],7,.05);ln(s,[(x-w/2,y-56),(x+w/2,y-56),(x+w/2,y)],7,.05)
    q=[(930,880),(1010,880),(1000,915),(940,915)];fill(s,q,.95);s.lay(wash(s,disc(s,820,330,170),.14,60,.9,.1));s.D=np.clip(s.D,0,1);seal(s,800,820,44,'文',FONT);return s
def counter():
    s=Sheet(W,H,136);table(s,960);x0,x1,y0,y1=210,930,430,860;bare(s,[(x0,y0),(x1,y0),(x1,y1),(x0,y1)])
    for i in range(9): x=x0+50+i*78;ln(s,[(x,y0),(x,y1)],8,.1,.8);k=s.r.integers(0,2);up=[y0+48+k*30];lo=[y1-30-j*48-(40 if j>=s.r.integers(0,5) else 0) for j in range(5)];[ (lambda X,Y:(s.lift(poly(s,[(X-33,Y),(X,Y-23),(X+33,Y),(X,Y+23)])),s.lay(poly(s,[(X-33,Y),(X,Y-23),(X+33,Y),(X,Y+23)])*(.72+.3*s.tex(40,3)),'R' if (i==4 and Y<y0+90) else 'D'),s.lift(poly(s,[(X-20,Y-3),(X-4,Y-14),(X+4,Y-13),(X-10,Y-2)])*.7)))(x,Y) for Y in up+lo ]
    ln(s,[(x0-10,y0),(x1+10,y0)],34,(.02,.3),.97);ln(s,[(x0-10,y1),(x1+10,y1)],34,(.02,.4),.97);ln(s,[(x0,y0),(x0,y1)],34,.05,.97);ln(s,[(x1,y0),(x1,y1)],34,.1,.97);ln(s,[(x0,y0+128),(x1,y0+128)],22,.05,.97)
    for (x,y,z) in ((420,1100,54),(545,1120,46),(650,1106,40)): m=disc(s,x,y,z);s.lift(blur(m,3));q=poly(s,[(x-z*.28,y-z*.28),(x+z*.28,y-z*.28),(x+z*.28,y+z*.28),(x-z*.28,y+z*.28)]);tint(s,m*(1-q),GAMBOGE,.9);ln(s,[(x+np.cos(a)*z,y+np.sin(a)*z) for a in np.linspace(0,6.4,12)],7,.05);ln(s,[(x-z*.28,y-z*.28),(x+z*.28,y-z*.28),(x+z*.28,y+z*.28),(x-z*.28,y+z*.28),(x-z*.28,y-z*.28)],4,0)
    s.lay(wash(s,disc(s,300,250,150),.14,60,.9,.1));flag(s,880,420,330,-1,True);return s
def bars():
    s=Sheet(W,H,137);r=s.r;s.lay(wash(s,poly(s,[(120,120),(1010,120),(1010,1080),(120,1080)]),.42,30,.6,.2,.9));moon(s,700,340,70);
    for i,x in enumerate(range(190,1000,122)): ln(s,[(x,70,1),(x+r.normal(0,8),600,1),(x+r.normal(0,8),1130,1.05)],56,(.03,.3),.98,side=.35)
    for y in (250,860): ln(s,[(110,y,1),(560,y+8,1),(1030,y-4,.8)],50,(.05,.45),.98)
    q=[(500,800),(640,800),(640,930),(500,930)];bare(s,q);fill(s,q,.9,.3);an=np.linspace(3.3,6.1,8);ln(s,[(570+np.cos(a)*48,800+np.sin(a)*74) for a in an],20,.05);tint(s,poly(s,q),OCHRE,.9);s.D*=1-poly(s,q)*.45;s.lay(disc(s,570,856,12)*.97);ln(s,[(570,860),(570,898)],11,0);return s
def altar():
    s=Sheet(W,H,138);back(s,420,220,.2)
    for i in range(4): w=440-i*92;y=1040-i*96;q=[(570-w,y),(570+w,y),(570+w*.96,y-90),(570-w*.96,y-90)];bare(s,q);fill(s,q,.25,.9);ln(s,[(570-w,y),(570+w,y)],14,(.05,.4));ln(s,[(570-w*.96,y-90),(570+w*.96,y-90)],18,(.05,.3))
    for i in range(12): ln(s,[(530-i*.8,664+i*32),(612+i*.8,664+i*32)],7,.2,.7)
    x,y=570,650;ln(s,[(x-88,y-96,.7),(x-70,y-30,1),(x,y-14,1),(x+70,y-30,1),(x+88,y-96,.7)],52,.05);ln(s,[(x-100,y-104),(x+100,y-104)],18,0);[ln(s,[(x+d*52,y-10),(x+d*66,y+18)],22,0) for d in (-1,1)]
    for d in (-22,0,22): ln(s,[(x+d*.6,y-104),(x+d,y-220)],6,0,.9,'R');s.lay(disc(s,x+d,y-222,6),'R');ln(s,[(x+d,y-232,.1),(x+d*2+26,y-320,.8),(x+d*2-30,y-420,1),(x+d*3+30,y-540,.1)],30,.55,.34,water=.4)
    flag(s,250,1010,400,-1,True);flag(s,890,1010,400,1,True);birds(s,760,230,5,11);return s
def fingers():
    s=Sheet(W,H,139);back(s,420,200,.18)
    for x,h,w,t in ((190,430,130,.8),(370,660,130,.9),(560,800,140,.98),(750,690,130,.92),(930,440,120,.8)):
        ln(s,[(x-8,1010,1.15),(x-14,1010-h*.5,1.05),(x+6,1010-h*.93,.85)],w,(.12,.36),t,side=-.38,water=.18,fade=lambda q:.25+.75*min(1,q*2.4));ln(s,[(x+34,1010-h*.9,.4),(x+46,1010-h*.5,.9),(x+36,1000,1)],52,(.35,.7),t,side=.3);pine(s,x+4,1010-h*.95,90,.1)
    cloud(s,-200,1300,900,60,.8);cloud(s,-200,1300,990,50,1.);m=np.exp(-((s.X-560)/26)**2-((s.Y-560)/44)**2);q=[(535,500),(588,496),(592,612),(538,616)];s.lift(poly(s,q)*.95);tint(s,poly(s,q),GAMBOGE,.95);[ln(s,[(563+k*13,512),(563+k*13,602)],5,.4,.9,'R') for k in (-1,0,1)];ground(s,1090,.9,60,80);walker(s,300,1100,84,True,None,True);return s
def ghostgate():
    s=Sheet(W,H,140);crags(s,150,1010,640,200,.9,230,3,.6);crags(s,980,1010,700,200,.9,240,3,.6);cloud(s,-200,1300,860,60,.6)
    for x in (360,790): ln(s,[(x,1040,1.15),(x+4,440,1)],72,(.02,.4),.99,side=.3)
    ln(s,[(290,500,.8),(575,488,1),(870,500,.7)],58,(.02,.3),.99);roof(s,575,440,340,120,.99);A=[(380,1040),(380,520),(770,520),(770,1040)];g=np.clip((s.Y-540)/500,0,1);s.lay(poly(s,A)*(.98-.75*g)*(.8+.3*s.fbm(110,4)));q=[(480,512),(670,512),(670,588),(480,588)];bare(s,q);fill(s,q,.97,.1);s.D*=1-glyph(s,FONT,'幽冥',62,575,550)*.95
    for x in (300,850): lantern(s,x,660,46,.8)
    for i in range(3): ln(s,[(440+i*110,1080,.1),(470+i*100,960,.9),(430+i*120,860,.7),(480+i*90,760,.05)],60,.6,.3,water=.4)
    P=[(570,1200,1.2),(600,1100,.8),(575,1040,.5)];s.D*=1-blur(ribbon(s,P,190),6)*.7;walker(s,590,1130,88,False);return s
def abyss():
    s=Sheet(W,H,141);back(s,420,240,.2,560);ripples(s,560,1180,-60,1060,110,.75,1.2);ln(s,[(-20,700,1.),(300,716,.9),(620,700,.7),(900,712,.6),(1140,700,.5)],19,(.02,.3),.97);boulder(s,40,840,190,170);boulder(s,1090,800,170,150);walker(s,520,702,110,False,None,True);boat(s,700,960,150);tint(s,step(720,900,s.Y)*step(.45,.7,s.fbm(200,4)),BLUE,.45);cloud(s,-200,1300,1120,40,.6);sun(s,830,270,58);birds(s,250,280,5,11);return s
def angler():
    s=Sheet(W,H,142);s.lay(hill(s,ridge(s,360,150,330),.13,90,4));x,y=600,820;boat(s,x,y,0.1) if 0 else None;ln(s,[(x-210,y-26,.2),(x-90,y+16,.9),(x+60,y+18,1),(x+230,y-40,.15)],50,(.0,.4));ln(s,[(x+40,y-6,.9),(x+30,y-60,1.),(x+44,y-104,.8)],86,(.0,.4),.92,side=.35,water=.1);h=[(x-56,y-108),(x+36,y-190),(x+136,y-116),(x+40,y-100)];bare(s,h);tint(s,poly(s,h),GAMBOGE,.8);[ln(s,[(x+36,y-190),(x+36+k*20,y-108)],4,.3,.8) for k in range(-4,6)];ln(s,[(x-62,y-106,.4),(x+36,y-94,1),(x+140,y-114,.4)],11,.05);ln(s,[(x-60,y-108),(x+36,y-192),(x+138,y-114)],8,.05)
    ln(s,[(x-10,y-50,1),(x-200,y-190,.6),(x-360,y-250,.2)],8,.05);ln(s,[(x-360,y-250),(x-366,y+60)],1.6,.05,.7);ripples(s,860,960,340,860,16,.6);
    for i in range(90): s.D*=1-disc(s,s.r.uniform(0,W),s.r.uniform(0,H),s.r.uniform(1.5,3.5))*.9 if i<20 else 1
    return s
def jiangcun(): return ferry()
def yuan_snow():
    s=Sheet(W,H,143);sky=wash(s,np.ones((H,W),F),.3,20,.2,.0,.7,300)*(1-step(500,900,s.Y))
    y1=ridge(s,560,330,300,1,[(760,420,130),(420,330,120)]);sh=step(-3,3,s.Y-y1[None,:]);s.lay(sky*(1-sh));s.lay(hill(s,y1,.34,60,1.6,.9)*step(.45,.7,s.fbm(60,5)));y2=ridge(s,860,170,280);m=step(-3,3,s.Y-y2[None,:]);s.D*=1-m;s.lay(hill(s,y2,.4,36,2,.9));hut(s,400,960,130,True);s.D*=1;q=[(262,908),(330,800),(470,800),(538,908),(470,884),(400,892),(330,884)];s.lift(np.clip(blur(poly(s,q),5)*1.3,0,1));pine(s,840,1010,460,-.05)
    for i in range(170): x,y=s.r.uniform(0,W),s.r.uniform(0,H);z=s.r.uniform(2,6);s.D*=1-disc(s,x,y,z)*.95
    P=[(520,1200,1),(640,1090,.7),(600,1000,.4)];ln(s,P,60,(.5,.9),.25);walker(s,640,1060,100,True,None,True);ln(s,[(622,985,.8),(645,992,1),(664,984,.5)],14,0,1,'R');return s
ALL='shan jiang mei hills sea lake bridge ferry gate street square hall palace temple tower pagoda village forest zhulin tao feng road terrace desert graves camp garden fire heaven nantian falls cave deep room tavern forge herbs books counter bars altar fingers ghostgate abyss angler yuan_snow'.split()
if __name__=='__main__':
    import os,traceback;out=os.environ.get('INK_OUT','/tmp/nb');os.makedirs(out,exist_ok=True)
    for n in sys.argv[1:] or ALL:
        t=time.time()
        try: s=globals()[n]()
        except Exception: traceback.print_exc();print('FAILED',n);continue
        save(s,f'{out}/k-{n}.png');alpha(s,f'{out}/{n}.png');print(n,round(time.time()-t,1),flush=True)
