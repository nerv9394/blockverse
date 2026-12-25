"""Three places of 《寄不到的信》 (2026-12-25), made after their own words: 北海 beihai, 莫賀延磧 moheyan, 桃花源 taoyuan."""
import sys
from places import *
from mo import *
from folk import QING,LU,STRAW,Man,body,sleeve
def sheep(s,x,y,z,g=1,t=.8,horn=True):
    """A ram is the paper itself: a cloud of wool with grey under it, a dark face, two curled horns."""
    r=s.r;P=[(x+np.cos(a)*z*1.05*r.uniform(.93,1.07),y-z*.92+np.sin(a)*z*.62*r.uniform(.92,1.08)) for a in np.linspace(0,6.28,15)[:-1]];m=s.warp(roll_(s,P,1.6),3,22);s.lay(np.clip(blur(m,z*.13)-m,0,1)*.7*t);s.lift(m)
    s.lay(m*step(y-z*1.0,y-z*.2,s.Y+(s.fbm(18,3)-.5)*z*.7)*.36*t);[ln(s,[(x+d*z,y-z*.42,1),(x+d*z+jit(s,1),y,.7)],z*.17,(.0,.4),t) for d in (-.62,-.36,.4,.64)]
    hx,hy=x+g*z*1.1,y-z*1.12;h=roll_(s,[(hx-g*z*.26,hy-z*.24),(hx+g*z*.12,hy-z*.26),(hx+g*z*.4,hy+z*.24),(hx+g*z*.22,hy+z*.38),(hx-g*z*.16,hy+z*.2)],1.2);s.lift(h);s.lay(h*.85*t)
    if horn: ln(s,[(hx-g*z*.05,hy-z*.24,1),(hx-g*z*.34,hy-z*.34,1),(hx-g*z*.42,hy-z*.02,.8),(hx-g*z*.16,hy+z*.06,.4)],z*.16,(.0,.4),.75*t)
    for _ in range(3): a=r.uniform(-.7,.6);ln(s,[(x+a*z,y-z*r.uniform(.7,1.3),.2),(x+a*z+z*.14,y-z*r.uniform(.8,1.2),.8)],z*.06,(.2,.8),.35*t)
def geese(s,x,y,n,z):
    for i in range(n):
        k=(i+1)//2;g=-1 if i%2 else 1;a,b=x+k*z*2.5+jit(s,3),y+g*k*z*(1.25 if g>0 else .5)+jit(s,3);q=z*(1-.03*k);ln(s,[(a-q*.75,b-q*.5,.1),(a-q*.2,b-q*.2,1),(a,b,.8),(a+q*.3,b-q*.28,1),(a+q*.95,b-q*.42,.1)],q*.2,(.0,.5),.8);ln(s,[(a-q*.55,b+q*.08,.3),(a,b,1),(a+q*.4,b+q*.05,.3)],q*.17,0,.85)
def beihai():
    # the lake is frozen to the sky; rams, no trees, no road; a man who faces south with a bare staff
    s=Sheet(W,H,7201);r=s.r;hz=470;s.lay(wash(s,np.ones((H,W),F),.4,24,.3,.0,.9,340)*(1-step(hz-190,hz+10,s.Y))*.9);s.lay(hill(s,ridge(s,hz-40,44,260),.26,60,4,.7,0,.45)*(1-step(hz-4,hz+4,s.Y)));mist(s,hz-6,13,.75,120,900)
    ice=step(hz-3,hz+3,s.Y)*(1-step(690,780,s.Y+(s.fbm(150,4)-.5)*120));tint(s,ice*step(hz-6,hz+120,s.Y)*(.15+.8*s.fbm(260,4,ax=2.4,ay=.5)),(168,138,104),.2);s.lay(ice*.17*step(.4,.72,s.fbm(230,4,ax=3.2,ay=.4)));mist(s,hz,20,.95);[ln(s,[(x,y,.05),(x+l*.5,y+jit(s,3),1),(x+l,y+jit(s,3),.05)],w,(.45,.97),.3,water=.5) for x,y,l,w in ((60,560,420,20),(520,610,520,26),(-40,650,380,24),(700,540,360,14))]
    for i in range(26): # cracks and wind over ice: long, low, broken
        y=hz+8+230*r.random()**1.5;k=(y-hz)/230;x=r.uniform(-60,1100);l=r.uniform(60,260)*(.35+k);ln(s,[(x,y,.05),(x+l*.45,y+r.normal(0,3+5*k),1),(x+l,y+r.normal(0,4+9*k),.05)],1.6+3.4*k,(.4,.97),.5)
    for X,Y,a in ((700,500,.7),(330,560,.9)): 
        x,y=X,Y
        for _ in range(7): b=x+r.uniform(-60,60)*a;d=y+r.uniform(14,34)*a;ln(s,[(x,y,.6),((x+b)/2+jit(s,6),(y+d)/2,1),(b,d,.6)],2.6*a,(.1,.7),.5);x,y=b,d
    x_=np.arange(W);y1=(ridge(s,760,40,300)-70*np.exp(-((x_-1010)/210)**2)).astype(F);m=step(-3,3,s.Y-y1[None,:]);s.lift(m);s.Q*=1-m;s.lay(hill(s,y1,.3,50,2.4,.9,0,.45)*step(.34,.68,s.fbm(90,4)))
    y2=ridge(s,940,46,330);m=step(-3,3,s.Y-y2[None,:]);s.D*=1-m*.9;s.lay(hill(s,y2,.24,60,2.4,.9,0,.4)*step(.38,.7,s.fbm(100,4)))
    # the path, to and fro: from the fold to where there is nothing
    P=[(1000,800,.35),(860,850,.6),(660,880,.9),(470,960,1.25),(330,1090,1.7),(300,1230,2.1)];p=s.warp(ribbon(s,P,46),6,40);s.lay(p*.2*(.4+s.fbm(40,4)));ln(s,P,30,(.5,.97),.36,water=.5)
    # the fold: a low wall of stones, and a torn felt tent
    for i,u in enumerate(np.linspace(0,1,17)): x=880+u*250;y=812+26*np.sin(u*3.1);boulder(s,x+jit(s,3),y+jit(s,3),r.uniform(17,27),r.uniform(15,25),r.uniform(.5,.85))
    q=[(950,770),(966,700),(1010,664),(1062,652),(1112,672),(1150,772)];t=s.warp(roll_(s,q,2),5,46);s.lift(t);tint(s,t,STRAW,.32);s.lay(t*(.2+.5*step(1040,1140,s.X))*(.5+.8*s.fbm(60,4)));ln(s,[(952,770,.6),(968,700,1),(1012,664,.9),(1062,652,1),(1112,672,.7)],7,(.0,.6),.85);bare(s,[(1000,772),(1012,710),(1034,712),(1040,772)],1.5);s.lay(roll_(s,[(1000,772),(1012,710),(1034,712),(1040,772)],1.5)*.8)
    for i in range(5): ln(s,[(1062+jit(s,8),654,.8),(1080+r.uniform(-8,50),628-r.uniform(0,20),.1)],6,(.2,.9),.6)
    for x,y,z,g in ((820,826,17,-1),(872,846,19,1),(770,852,20,-1),(710,838,17,1),(905,880,23,-1),(828,888,25,1),(742,902,26,-1),(945,930,29,-1),(840,952,31,1)): sheep(s,x,y,z,g,.9 if y>860 else .72)
    m_=Man(s,470,1010,268,-1,STRAW,.5,None);body(m_,.05,.7,.04,1.15,1.25,'D');m_.head(-.02,.9,.05,False,True)
    hx,hy=m_(.0,.915);[ln(s,[(hx+a,hy-14,.8),(hx+a*1.4-3,hy+10,1),(hx+a*1.2+8,hy+34,.1)],10,(.0,.8),.14) for a in (-9,0,9)]
    ln(s,[(392,1020,1),(396,880,.95),(394,716,.8)],8,(.0,.35),.95);[ln(s,[(390,y,1),(400,y-1,1)],5,0,.9) for y in (962,898,838,778)];sleeve(m_,[(.03,.77,.1),(.2,.68,.1),(.3,.7,.085)],.08,.5)
    ln(s,[(390,734,1),(399,732,1)],7,0,1.,'D');ln(s,[(389,734,1),(401,732,1)],8,0,.35);tint(s,ribbon(s,[(388,734,1),(396,731,1.1),(402,735,1),(409,750,.8),(407,770,.35)],5),(150,96,34),1.)
    for i in range(12): u=i/12;x=440-60*u+(-1)**i*8*(1+u);y=1034+170*u;s.lay(blur(disc(s,x,y,3.4+3*u),1.6)*.35)
    geese(s,250,180,11,24)
    for i in range(150): m=disc(s,r.uniform(0,W),r.uniform(0,H),r.uniform(1.4,4.6));s.D*=1-m*.95
    return end(s,.45,1120,.18)
def horse(s,x,y,z,g=1,col=(52,84,168)):
    """An old thin horse drinking: neck down, ribs, a tail the wind takes. `x`,`y`: between its feet."""
    f=lambda P:[(x+g*a*z,y-b*z) for a,b in P];L=lambda P,w,d=(.0,.5),t=.9,**k: ln(s,[(x+g*a*z,y-b*z,p) for a,b,p in P],w*z,d,t,**k)
    leg=lambda P,t: (s.lift(blur(ribbon(s,f3(P),.1*z),1)*.9),tint(s,ribbon(s,f3(P),.1*z),col,.8),s.lay(ribbon(s,f3(P),.1*z)*t))
    f3=lambda P:[(x+g*a*z,y-b*z,p) for a,b,p in P]
    leg([(-.46,.66,1.5),(-.44,.46,1.),(-.52,.32,.72),(-.45,.1,.5),(-.44,.02,.72)],.62);leg([(.3,.66,1.1),(.31,.38,.72),(.3,.33,.8),(.29,.08,.46),(.31,.02,.7)],.62)
    B=[(-.62,.94),(-.5,1.04),(-.2,.99),(.12,.97),(.34,1.07),(.5,1.0),(.74,.72),(.98,.4),(1.06,.3),(1.2,.16),(1.17,.07),(1.06,.05),(.94,.2),(.82,.3),(.62,.5),(.5,.62),(.32,.57),(.0,.6),(-.3,.62),(-.56,.62),(-.66,.78)]
    m=s.warp(roll_(s,f(B),2.),3,34);s.lift(m);tint(s,m*(.6+.5*s.fbm(60,4)),col,.86);s.lay(m*(.16+.6*step(y-.86*z,y-.52*z,s.Y)*(.4+.8*s.fbm(40,4))))
    leg([(-.54,.74,2.),(-.6,.52,1.2),(-.68,.38,.8),(-.61,.12,.52),(-.59,.02,.8)],.3);leg([(.44,.7,1.5),(.47,.42,.8),(.47,.36,.9),(.45,.09,.5),(.48,.02,.8)],.3)
    for a in (-.44,.31,-.59,.48): ln(s,[(x+g*(a-.03)*z,y-.03*z,.9),(x+g*(a+.05)*z,y,.9)],.06*z,0,.95)
    for i in range(5): L([(-.08+i*.085,.9,.2),(-.1+i*.085,.76,.9),(-.06+i*.085,.65,.2)],.022,(.1,.7),.55)
    L([(.32,1.08,.6),(.52,1.02,1),(.76,.74,.9),(.97,.43,.4)],.09,(.0,.75),.9);[L([(.5+i*.12,1.0-i*.155,.7),(.5+i*.12+.03,.86-i*.155,.1)],.07,(.1,.8),.8) for i in range(4)]
    L([(-.62,.96,.7),(-.78,.8,1),(-.8,.5,.8),(-.9,.28,.1)],.12,(.0,.85),.9);L([(1.0,.46,1),(1.0,.55,.2)],.05,0,.9);L([(-.62,.95,.5),(-.4,1.03,.9),(-.1,.98,.6),(.2,.98,.7),(.36,1.07,.8)],.035,(.0,.6),.9)
def moheyan():
    # 八百里沙河: nothing in the sky, nothing on the ground; a line of hoofprints that bends, and at its end an old red horse at the water
    s=Sheet(W,H,7202);r=s.r;x_=np.arange(W);tint(s,(1-step(200,620,s.Y))*(.35+.6*s.fbm(330,4)),STRAW,.3);s.lay((1-step(120,520,s.Y))*.1*s.fbm(300,4))
    Y=[]
    for y,a,t,dp,sh in ((468,40,.16,40,0),(560,70,.26,50,260),(690,96,.36,70,-240),(850,70,.3,90,140)):
        yy=(ridge(s,y,a*.55,560,1)+a*np.sin((x_+sh)/W*4.4)).astype(F);yy=cv2.GaussianBlur(yy.reshape(1,-1),(0,0),16).ravel();m=step(-2,3,s.Y-yy[None,:]);s.D*=1-m*.97;s.Q*=1-m*.95;s.K*=1-m*.95 if s.K.ndim==2 else 1;n=s.fbm(240,4,ax=.7,ay=1.5);d=np.clip(s.Y-yy[None,:],0,None)
        tint(s,m*np.exp(-d/(dp*2.6))*(.5+.8*n),OCHRE,.4);s.lay(hill(s,yy,t,dp,1.6,.3)*(.35+.95*step(.3,.65,s.fbm(300,3))));Y.append(yy)
        for i in range(16): # ripples of the wind, lying along the slope
            x=r.uniform(-40,1050);q=r.uniform(24,170);l=r.uniform(50,190);X=np.clip([x,x+l*.5,x+l],0,W-1).astype(int);ln(s,[(x,yy[X[0]]+q,.05),(x+l*.5,yy[X[1]]+q+r.uniform(3,10),1),(x+l,yy[X[2]]+q+3,.05)],r.uniform(2.4,5),(.35,.95),.34)
    # the last beacon, far behind
    bx=930;by=float(Y[1][bx])+10;q=[(bx-22,by),(bx-15,by-62),(bx+15,by-62),(bx+24,by)];m=s.warp(roll_(s,q,1.4),2,30);s.lift(m);tint(s,m,OCHRE,.5);s.lay(m*(.4+.4*step(bx-10,bx+20,s.X)));ln(s,[(bx-20,by-63,.6),(bx,by-66,1),(bx+20,by-63,.6)],7,(.0,.5),.85);ln(s,[(bx+2,by-68,1),(bx+2,by-84,.3)],3.5,0,.7);mist(s,by+8,8,.5,840,1040)
    # hoofprints: from the tower, straight at first, then a wide bend nobody would have thought of
    B=np.array([(914,626),(800,668),(640,716),(480,744),(330,790),(250,868),(330,940),(470,968),(590,985)],float);T=np.linspace(0,1,74);c_=np.linspace(0,1,len(B));from scipy.interpolate import CubicSpline as CS;fx,fy=CS(c_,B[:,0]),CS(c_,B[:,1])
    for i,t in enumerate(T):
        x,y=float(fx(t)),float(fy(t));k=.35+.9*t;dx,dy=float(fx(t,1)),float(fy(t,1));n=np.hypot(dx,dy);g=(-1)**i*6*k;a,b=x-dy/n*g,y+dx/n*g*.6;ln(s,[(a-4*k,b,.5),(a,b+2.6*k,1),(a+4*k,b,.5)],4.6*k,(.0,.4),.42+.3*t)
    # an empty water skin, where the line turns
    q=[(196,846),(214,832),(240,838),(250,852),(230,862),(204,860)];m=roll_(s,q,1.4);tint(s,m,(70,104,140),.7);s.lay(m*(.12+.4*step(844,864,s.Y)));ln(s,[(248,848,1),(264,842,.8)],6,0,.7);s.lay(blur(disc(s,284,862,17)*step(852,862,s.Y),3)*.18)
    # the spring
    yy=(1012+16*np.sin(x_/170.)).astype(F);u=((s.X-790)/330)**2+((s.Y-1066-(s.fbm(90,4)-.5)*34)/66)**2;gr=step(1.35,.75,u);gr=blur(gr,9)*step(.2,.62,s.fbm(70,4)+gr*.35);tint(s,gr*(.35+.7*s.fbm(60,4)),LU,.5);s.lay(gr*.16*s.fbm(50,4));w=step(1.,.86,((s.X-800)/190)**2+((s.Y-1070-(s.fbm(70,3)-.5)*12)/33)**2);s.lift(w);s.Q*=1-w;s.K*=1-w if s.K.ndim==2 else 1;tint(s,w*(.4+.6*s.fbm(120,4,ax=2,ay=.5)),(160,132,96),.36);s.lay(w*(.1+.3*(1-step(1040,1066,s.Y))))
    for i in range(90):
        a=r.uniform(0,6.28);x=800+np.cos(a)*r.uniform(196,318);y=1070+np.sin(a)*r.uniform(35,62);h=r.uniform(14,34)*(1+.5*np.sin(a));ln(s,[(x,y,1),(x+r.normal(0,5),y-h*.6,.8),(x+r.normal(0,14),y-h,.05)],4.4,(.0,.5),r.uniform(.45,.9));i%3==0 and tint(s,ribbon(s,[(x,y,1),(x+6,y-h,.1)],7),LU,.7)
    horse(s,610,1068,122,1)
    [ln(s,[(745-i*10,1071+i*4,.05),(745,1075+i*5,1),(745+i*14,1071+i*4,.05)],3,(.2,.8),.5) for i in (1,2,3)]
    # the monk has sat up: his back, his bare head, a load of scrolls beside him; he is looking at the sky
    m_=Man(s,980,1118,150,-1,(70,118,176),.62,None);q=[(934,1118),(942,1074),(960,1040),(984,1030),(1008,1042),(1026,1078),(1034,1118),(984,1126)];m=s.warp(roll_(s,q,2.),4,34);s.lift(m);tint(s,m*(.7+.5*s.fbm(50,4)),(76,122,170),.62);s.lay(m*(.16+.5*step(975,1030,s.X)*(.5+.8*s.fbm(36,4))));ln(s,[(966,1046,.4),(976,1078,.9),(962,1112,.3)],8,(.1,.8),.6);ln(s,[(1010,1052,.4),(1002,1086,.8),(1018,1114,.2)],7,(.1,.8),.6)
    k=blur(disc(s,980,1014,17.5),1.3);s.lift(k);tint(s,k,(138,172,206),.85);s.lay(k*(.07+.2*step(976,1000,s.X)));s.lay(blur(disc(s,980,1033,9),3)*.4)
    q=[(1052,1118),(1050,1070),(1062,1058),(1094,1060),(1100,1072),(1096,1120)];m=s.warp(roll_(s,q,1.6),2,30);s.lift(m);tint(s,m,STRAW,.75);s.lay(m*(.12+.4*step(1070,1100,s.X)));[ln(s,[(1052,y,.8),(1096,y+3,.8)],3.4,(.0,.5),.7) for y in (1082,1102)];s.lay(blur(((s.X-1010)**2/110**2+(s.Y-1122)**2/9**2<1).astype(F),5)*.22)
    return end(s,.35,1150,.15)
def taoyuan():
    # out of the narrow dark gap: level fields, houses, a pond, and nobody in a hurry
    s=Sheet(W,H,7203);r=s.r;x_=np.arange(W);tint(s,(1-step(200,560,s.Y))*(.2+.6*s.fbm(300,4)),STRAW,.16);s.lay(hill(s,ridge(s,350,150,300),.13,150,5));s.lay(hill(s,ridge(s,450,130,250),.24,100,3,.6,0,.42));tint(s,step(330,500,s.Y)*(1-step(500,620,s.Y))*s.fbm(200,4),LU,.24);mist(s,590,46,.97)
    # level fields: long low banks one behind another, water or young green between them, mist over what is far
    B=[]
    for i,(y,a) in enumerate(((640,8),(672,10),(712,12),(764,15),(832,18),(916,22),(1020,26))):
        yy=(y+a*np.sin(x_/(170.+i*30)+i*1.9)+.5*(ridge(s,0,a,200))).astype(F);B.append(yy)
    for i,(p,q) in enumerate(zip(B,B[1:]+[np.full(W,1160.,F)])):
        m=step(-2,3,s.Y-p[None,:])*(1-step(-3,2,s.Y-q[None,:]));k=(.3+.8*s.fbm(200+30*i,4,ax=1.8,ay=.6))*step(.22,.5,s.fbm(240,3)+.08);wet=i in (1,4);tint(s,m*k,(160,134,98) if wet else (LU if i%2 else (112,176,186)),.26 if wet else .4)
        z=(q-p).mean();s.lay(m*np.exp(-np.clip(s.Y-p[None,:],0,None)/(z*.22))*.2*(.4+s.fbm(70,4)))
        for _ in range(3): X0=r.uniform(100,820);l=r.uniform(160,330);X=[int(np.clip(v,0,W-1)) for v in (X0,X0+l*.5,X0+l)];ln(s,[(v,p[v],w_) for v,w_ in zip(X,(.1,1,.1))],3+i*1.1,(.2,.95),.6)
        if not wet:
            clump=s.fbm(110+16*i,3)
            for row in np.arange(.22,.95,.26 if i<4 else .17):
                u=r.uniform(110,260)
                while u<980:
                    v=int(u);h=(3+z*.13)*r.uniform(.7,1.2);row_=row+r.normal(0,.045)
                    if clump[int(np.clip(p[v]+z*row_,0,H-1)),v]>.5 and r.random()<.9: [ln(s,[(u,p[v]+z*row_,1),(u+d*h*.6,p[v]+z*row_-h,.1)],1.3+z*.013,(.0,.5),r.uniform(.35,.7)) for d in (-.6,.1,.7)]
                    u+=r.uniform(.4,2.4)*(9+z*.15)
    for u,i in ((410,2),(690,3),(330,4),(800,4)): a,b=B[i][u],B[i+1][min(W-1,u+30)];ln(s,[(u,a,.6),(u+16,(a+b)/2,1),(u+26,b,.7)],3+i*1.3,(.2,.9),.55)
    P=[(600,1180,2.),(640,1040,1.25),(560,900,.85),(620,790,.55),(570,710,.36),(590,640,.2)];m=blur(s.warp(ribbon(s,P,62),9,60),4);s.D*=1-m*.93;s.Q*=1-m*.9;tint(s,m,STRAW,.12)
    w=blur(((s.X-776)**2/118**2+(s.Y-886-(s.fbm(70,3)-.5)*18)**2/26**2<1).astype(F),3);s.lift(w);s.Q*=1-w;tint(s,w*(.3+.7*s.fbm(90,4,ax=2,ay=.5)),(160,132,96),.34);s.lay(w*.07);k=blur(((s.X-790)**2/17**2+(s.Y-892)**2/6**2<1).astype(F),2);s.Q*=1-k;tint(s,k,GAMBOGE,.8);[ln(s,[(790-l,898+4*n,.05),(790,899+4*n,1),(790+l,898+4*n,.05)],2.4,(.3,.9),.4) for n,l in ((1,26),(2,40),(3,30))]
    for x,y,z in ((452,640,26),(500,634,20),(690,640,26),(748,650,30),(345,722,46),(842,742,50)): hut(s,x,y,z,False)
    for x,y,h in ((410,652,80),(640,640,60),(815,662,90)): tree(s,x,y,h,h*.34,'D',0,.42)
    tree(s,900,812,200,64,'R',-.05,.36);tree(s,290,770,150,48,'R',.05,.3);tree(s,236,900,300,90,'D',.06,.7)
    mist(s,655,16,.55,300,800);mist(s,800,16,.45,150,600)
    for x,h,c_,g in ((636,84,QING,1),(684,80,(70,120,170),-1)): m_=Man(s,x,834,h,g,c_,.5,None);body(m_,.05,.7,.03,1.1,1.15,'D');m_.head(.02,.9,.05,False,True)
    m_=Man(s,476,1012,86,1,(92,112,196),.42,None);body(m_,.05,.68,.02,1.1,1.1,'D');m_.head(.02,.88,.06,False,False)
    for x,y,z,g in ((540,1040,12,1),(574,1026,10,-1)): ln(s,[(x-g*z*1.2,y-z*1.3,.15),(x-g*z*.5,y-z*.7,1),(x+g*z*.4,y-z*.6,1),(x+g*z*.8,y-z*1.3,.4)],z*.7,(.0,.3),.8);tint(s,disc(s,x+g*z*.86,y-z*1.45,z*.22),(50,50,200),1.);ln(s,[(x,y-z*.4,1),(x,y,.8)],2,0,.8)
    birds(s,600,330,4,8)
    # the gap itself: dark wet rock close by, and light only through the middle
    a=np.arctan2(s.Y-690,s.X-560);R0=1+.11*np.sin(3*a+.8)+.07*np.sin(5*a+2.)+.04*np.sin(9*a);d=np.sqrt(((s.X-560)/400)**2+((s.Y-690)/570)**2)/R0+(s.fbm(130,4)-.5)*.2+(s.fbm(26,3)-.5)*.05;m=step(.985,1.02,d);s.lift(m);s.Q*=1-m
    s.lay(m*(.62+.36*step(1.22,1.0,d))*(1-.5*step(.52,.74,s.fbm(110,4,ax=.7,ay=1.6)))*(.84+.22*s.fbm(34,4)))
    for i in range(150): # the rock's own grain (皴): dry, pale, following the fall of the stone
        t=r.uniform(0,6.28);k=r.uniform(1.06,1.7);x,y=560+np.cos(t)*400*k,690+np.sin(t)*570*k;l=r.uniform(60,200);g=np.cos(t);ln(s,[(x-g*14,y-l*.5,.3),(x+jit(s,12),y-l*.1,.9),(x+g*10+jit(s,12),y+l*.3,.7),(x+g*22+jit(s,16),y+l*.6,.2)],r.uniform(5,30),(.55,.98),.95,water=.3)
    e=np.exp(-((d-.985)/.02)**2);s.D*=1-e*.5*step(.4,.66,s.fbm(60,3));tint(s,m*step(.56,.74,s.fbm(120,4))*step(1.3,1.06,d)*step(1.0,1.05,d),LU,.22)
    for i in range(9): # a few hanging stems
        t=r.uniform(3.7,5.7);x,y=560+np.cos(t)*380,690+np.sin(t)*548;l=r.uniform(50,130);P=[(x,y-16,.9),(x+jit(s,8),y+l*.4,.8),(x+jit(s,16),y+l,.1)];ln(s,P,3.4,(.0,.5),.85);dabs(s,[(x+jit(s,9),y+u) for u in np.arange(0,l,9)],5,'D',.8,1.2)
    return end(s,.3,1160,.12)
ALL='beihai moheyan taoyuan'.split()
if __name__=='__main__':
    import os;out=os.environ.get('INK_OUT','/tmp/nb')
    for n in sys.argv[1:] or ALL: q=globals()[n]();soften(q);save(q,f'{out}/k-{n}.png');print(n,flush=True)
