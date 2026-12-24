"""The pictures of the game, each a word in ink with one thing painted finely. `python3 pictures.py name…` writes them."""
from ink import *
from loose import *
from mo import *
import sys,time
W,H=1120,1200
def crags(s,x,y,h,w,tone,deep,n=5,cut=.8):
    """One mountain: a spire, its shoulders, nearer rocks in front."""
    r=s.r
    for j,(k,tn) in enumerate(((1,tone*.62),(.8,tone),(.52,tone*.85))):
        P=[(x+(j-1)*w*.3*(j>0)*r.choice([-1,1]),h*k,w*(.36+.08*j)),(x+w*.2,h*k*.93,w*.2)]+[(x+q_*w*(.42+.2*j)*r.uniform(.85,1.2),h*k*r.uniform(.42,.8),w*r.uniform(.17,.32)) for q_ in np.linspace(-1,1,n)]
        yy=ridge(s,y+j*16,h*.05,120,1,P);env=np.exp(-np.abs((np.arange(W)-x)/(w*1.05))**5);yy=yy+(1-env)*500;yy=yy+np.interp(np.arange(W),np.arange(0,W,7),r.normal(0,3.2,len(range(0,W,7))));s.D*=1-step(-2,3,s.Y-yy[None,:])*np.exp(-np.clip(s.Y-yy[None,:],0,None)/(deep*1.5))*(.75 if j else 0);s.lay(hill(s,yy.astype(F),tn,deep,1.6,.5,0,cut)*(1-step(y-150,y-10,s.Y+(s.tex(90,4)-.5)*130)))
def sun(s,x,y,r): m=disc(s,x,y,r);c=s.fbm(70,5);s.D*=1-m*.9;s.lay(m*(.62+.42*c)*(.86+.14*step(0,.5,blur(1-m,6)*2)),'R')
def cloud(s,x0,x1,y,h,a=.9):
    m=np.exp(-((s.Y-y-(s.fbm(260,4)-.5)*h*1.6)/h)**2)*step(x0,x0+160,s.X)*(1-step(x1-160,x1,s.X));s.D*=1-np.clip(m*a*(.55+.8*s.fbm(130,4)),0,1)
def shan():
    s=Sheet(W,H,12);s.lay(wash(s,poly(s,[[120,820],[420,330],[560,110],[760,420],[1010,820]]),.2,70,1.,.1)*(1-step(560,900,s.Y)));s.lay(hill(s,ridge(s,770,240,340),.2,170,5))
    crags(s,560,960,790,215,.98,250,4,.6);crags(s,205,960,430,165,.97,150,3,.6);crags(s,915,960,520,165,.95,175,3,.6);G=np.exp(-((s.X-575)/150)**2-((s.Y-560)/210)**2)*step(.25,.5,s.fbm(150,4));tint(s,G*step(.05,.3,blur(s.D,6)),GREEN,.75)
    cloud(s,-200,1300,700,46,.75);mistfoot(s,740,930,190)
    y=ridge(s,1040,110,280);s.lay(hill(s,y,.4,70,2.5));y=ridge(s,1105,120,250);s.lay(hill(s,y,.98,110,1.4,.6));pines(s,y,90,380,13,52);pines(s,y,860,1050,8,44)
    for i in range(6): X=s.r.uniform(420,820);pines(s,y,X,X+6,1,s.r.uniform(18,34))
    s.lay(flung(s,770,300,34,90,9));birds(s,180,250,6,10);sun(s,930,215,50);return end(s,.6,1080,.2)
def jiang():
    s=Sheet(W,H,33);s.lay(hill(s,ridge(s,300,190,330),.22,130,4));y=ridge(s,350,150,240,1,[(930,200,70),(1010,150,60)]);s.lay(hill(s,y,.55,95,2,.5,0,.5));cloud(s,-200,1300,400,34,.85)
    P=[[760,430,.07],[600,475,.15],[520,530,.26],[660,590,.4],[800,660,.58],[700,765,.82],[430,850,1.05],[400,985,1.35],[620,1130,1.9],[900,1330,2.6]];m=ribbon(s,P,235,.03);m=s.warp(m,14,60);inv=cv2.distanceTransform((m<.5).astype(np.uint8),cv2.DIST_L2,5);dep=step(400,1000,s.Y);n=s.fbm(170,5);n2=s.fbm(36,5,ax=2.4,ay=.6)
    under=step(-.25,.4,cv2.Sobel(blur(m,16),cv2.CV_32F,0,1)*-400+(n-.5)*.9);m=np.maximum(m,step(1080,1110,s.Y)*step(330,420,s.X)*(1-step(1000,1080,s.X)));bank=(1-m)*step(430,520,s.Y)*np.exp(-inv/((10+80*dep)*(.25+1.5*n)))*(.35+.65*under);s.lay(np.clip(bank*(.6+.75*n2),0,1)*(.45+.55*dep)*.98);s.lay((1-m)*step(440,900,s.Y)*.3*step(.45,.8,n)*np.exp(-inv/260))
    for i in range(230):
        X,Y=s.r.uniform(60,1060),s.r.uniform(520,1130);
        if m[int(Y),int(X)]<.3 and inv[int(Y),int(X)]<26+40*(Y/1200): z=(Y-380)*.045*s.r.uniform(.6,1.5);e=s.r.normal(.15,.35);s.lay(pull(s,[[X,Y,1],[X+z*e*.4,Y-z*.6,.7],[X+z*e,Y-z,.1]],max(2.2,z*.13),lambda t:.1,s.r.uniform(.6,.97)))
    for i in range(34):
        X,Y=s.r.uniform(200,1000),s.r.uniform(600,1160);l=(Y-450)*s.r.uniform(.06,.22)
        if all(m[min(H-1,int(Y)),int(np.clip(X+q,0,W-1))]>.9 for q in (0,l/2,l)): s.lay(pull(s,[[X,Y,.2],[X+l*.5,Y+3,1],[X+l,Y,.1]],2.6,lambda t:.35,.4))
    boat(s,560,905,74);y=(ridge(s,600,46,120)+160*(1-step(780,960,np.arange(W)))).astype(F);s.lay(hill(s,y,.8,34,2)*step(800,900,s.X));pines(s,y,900,1070,9,78,.95);tint(s,m*np.exp(-cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5)/46)*step(450,700,s.Y),BLUE,.46);birds(s,220,200,7,10);tint(s,ribbon(s,[[525,880,.6],[545,866,1],[570,880,.6]],34),GAMBOGE,.8);return s
def mei():
    s=Sheet(W,H,5);r=s.r;tips=[];s.lay(wash(s,poly(s,[[40,260],[420,90],[620,620],[380,1100],[20,1000]]),.15,80,1.,.12))
    def limb(p,wd,d,n,**k):
        s.lay(pull(s,p,wd,d,**k));q=path(p,14)
        for i in range(n):
            j=int(r.uniform(.25,1)*(len(q)-1));a=q[j];an=np.arctan2(*(q[min(len(q)-1,j+3),:2]-q[max(0,j-3),:2])[::-1])+r.choice([-1,1])*r.uniform(.35,1.);l=r.uniform(50,190);z=[[a[0],a[1],1]]
            for v in (.75,.5,.22): an+=r.normal(0,.42);z.append([z[-1][0]+np.cos(an)*l/3,z[-1][1]+np.sin(an)*l/3,v]);tips.append(z[-1][:2])
            s.lay(pull(s,z,max(5,wd*.16),lambda t:.05+.25*t,.93))
    # the trunk leans, breaks and turns; one side drowned, the other scraped dry
    limb([[470,30,.35],[395,150,.7],[420,300,.85],[330,440,1.05],[385,610,1.],[300,790,1.2],[330,950,1.3],[230,1230,1.7]],165,lambda t:.44+.16*np.sin(t*13+1),4,side=-.34,water=.22)
    for (p,w,d) in (([[452,60,.4],[372,200,.8],[392,310,.7],[306,450,.9],[352,600,.6]],62,lambda t:.25+.3*t),([[330,640,.5],[262,800,1],[286,960,.9],[190,1180,1.1]],74,lambda t:.18+.35*t)): s.lay(pull(s,p,w,d,.98))
    limb([[352,452,1],[470,408,.95],[560,330,.75],[700,360,.62],[790,300,.5],[930,318,.32],[1040,268,.14]],70,lambda t:.08+.42*t,17,water=.05,side=.22);limb([[318,470,1],[215,430,.7],[165,330,.5],[70,310,.18]],50,lambda t:.12+.35*t,8,side=.2)
    limb([[322,800,1],[450,850,.85],[540,800,.6],[660,870,.48],[800,840,.18]],56,lambda t:.1+.42*t,12,side=.25);limb([[418,190,.9],[520,120,.6],[640,140,.25]],36,lambda t:.2,6)
    for i in range(70): q=path([[452,60],[372,200],[392,310],[306,450],[352,600],[262,800],[286,960]] and [[452,60,1],[306,450,1],[262,800,1],[230,1150,1]],20);a=q[r.integers(len(q))];s.lay(disc(s,a[0]+r.normal(0,46),a[1]+r.normal(0,16),r.uniform(1.5,5))*.95)
    r.shuffle(tips);back=[t for t in tips[::2]];front=tips[1::2]
    def bloom(X,Y,z,v,open_=True):
        m=np.zeros((H,W),np.uint8);f=r.uniform(.55,1);tl=r.uniform(-.7,.7);t0=r.uniform(0,6);R2=np.array([[np.cos(tl),-np.sin(tl)],[np.sin(tl),np.cos(tl)]])
        P=np.zeros((H,W),F);x0,y0,x1,y1=[int(v_) for v_ in (max(0,X-3*z),max(0,Y-3*z),min(W,X+3*z),min(H,Y+3*z))]
        if x1<=x0 or y1<=y0: return
        if not open_: cv2.circle(m,(int(X*16),int(Y*16)),int(z*.55*16),255,-1,cv2.LINE_AA,4);q=m[y0:y1,x0:x1].astype(F)/255;s.D[y0:y1,x0:x1]*=1-q*.9;s.R[y0:y1,x0:x1]=np.maximum(s.R[y0:y1,x0:x1]*(1-q),q*v);return
        ys,xs=np.mgrid[y0:y1,x0:x1].astype(F);u=(xs-X)*R2[0,0]+(ys-Y)*R2[1,0];w=((xs-X)*R2[0,1]+(ys-Y)*R2[1,1])/f
        for k in range(5):
            a=t0+k*1.2566;pr=z*.62*r.uniform(.88,1.12);dd=np.hypot(u-np.cos(a)*z*.72,w-np.sin(a)*z*.72)/pr;q=1-step(.9,1.06,dd+.05*np.sin(5*np.arctan2(w,u)+a));tn=v*(.7+.3*np.clip(dd,0,1)**2)*r.uniform(.86,1.05);s.D[y0:y1,x0:x1]*=1-q*.94;s.R[y0:y1,x0:x1]=s.R[y0:y1,x0:x1]*(1-q)+q*np.clip(tn,0,1)
        if z>8:
            for k in range(9): a=r.uniform(0,6.28);l=z*r.uniform(.35,.62);e=[np.cos(a)*l,np.sin(a)*l*f];e=R2@e;c=(int((X+e[0])*16),int((Y+e[1])*16));mm=np.zeros((H,W),np.uint8);cv2.line(mm,(int(X*16),int(Y*16)),c,150,1,cv2.LINE_AA,4);cv2.circle(mm,c,int(z*.09*16)+8,255,-1,cv2.LINE_AA,4);s.D=np.maximum(s.D,mm.astype(F)/255*.85)
    for x,y in back:
        for _ in range(r.integers(1,4)): bloom(x+r.normal(0,17),y+r.normal(0,15),r.uniform(6,10),r.uniform(.28,.5))
    for x,y in front:
        for _ in range(r.integers(1,4)): bloom(x+r.normal(0,15),y+r.normal(0,14),r.uniform(8,16.5),r.uniform(.9,1.1))
        if r.random()<.7: bloom(x+r.normal(0,24),y+r.normal(0,22),r.uniform(5,9),1,False)
    for _ in range(16): x,y=r.uniform(420,1040),r.uniform(430,1120);m=ribbon(s,[[x-6,y,.3],[x,y+r.normal(0,4),1],[x+7,y+3,.2]],8);s.lay(m*r.uniform(.5,.95),'R')
    s.lay(flung(s,470,1010,34,110,8));return s
def sword(s,x,y,ang,L,z):
    c,n=np.cos(ang),np.sin(ang);T=lambda u,v:[x+c*u-n*v,y+n*u+c*v];body=poly(s,[T(0,-z),T(L*.93,-z*.72),T(L,0),T(L*.93,z*.72),T(0,z)]);s.lift(np.clip(blur(body,8)*1.2,0,.9));s.lift(body);U=((s.X-x)*c+(s.Y-y)*n)/L;V=(s.Y-y)*c-(s.X-x)*n
    s.lay(body*np.where(V<0,.66+.24*np.cos(U*9)**2,.04+.1*np.cos(U*13)**2)*(.85+.3*s.fbm(90,3)));q=np.abs(np.abs(V)-z*(1-.28*np.clip(U/.93,0,1)));s.lay(np.where((U>0)&(U<.93),1-step(.5,1.9,q),0)*.95);s.lay((body-cv2.erode(body,np.ones((3,3))))*.9)
    g=poly(s,[T(8,-z*3),T(-4,-z*3.4),T(-26,-z*2),T(-22,0),T(-26,z*2),T(-4,z*3.4),T(8,z*3),T(-2,z),T(-2,-z)]);s.lift(blur(g,5)*.8);s.lift(g);s.lay(g*.96);h=poly(s,[T(-20,-z*.8),T(-20-L*.2,-z*.72),T(-20-L*.2,z*.72),T(-20,z*.8)]);s.lift(np.clip(blur(h,5)*1.1,0,.85));s.lift(h);s.lay(h*(.66+.32*(np.sin(U*L*.33+V*.35)>0)));p=disc(s,*T(-30-L*.2,0),z*1.5);s.lift(p);s.lay(p*.95);tassel(s,*T(-34-L*.2,0),165)
def tassel(s,x,y,l,n=20):
    for i in range(n): e=s.r.normal(0,1);m=pull(s,[[x,y,.8],[x-l*.06+e*3,y+l*.27,.9],[x+l*.09+e*10,y+l*.57,1],[x-l*.03+e*21,y+l*s.r.uniform(.88,1.06),.2]],6.5,lambda t:.12+.4*t);s.lift(m*.85);s.lay(m*s.r.uniform(.75,1),'R')
def xia():
    s=Sheet(W,H,3);q=lambda l:[[130+a*880,150+c*880,p] for a,c,p in l]
    s.lay(pull(s,q([[.44,.25,.2],[.6,.31,.85],[.8,.34,1],[.98,.42,.8],[1.1,.6,.25]]),165,lambda t:.16+.72*t,water=.12,side=-.4,thin=.2));s.lay(pull(s,q([[.51,.5,.3],[.64,.68,1.],[.79,.87,1.2],[1.0,.98,.6]]),215,lambda t:.0+.7*t**1.4,water=.42,side=.42,thin=.1,bleed=14))
    s.lay(pull(s,q([[.0,.55,.2],[.08,.48,.8],[.2,.41,.75],[.35,.36,.85],[.47,.35,.8],[.54,.43,.95],[.5,.56,1.05],[.4,.72,.95],[.25,.88,.8],[.06,.99,.3]]),180,lambda t:.0+.8*t**1.8,water=.0,side=.3,bleed=9));s.lay(pull(s,q([[.17,.2,.2],[.24,.15,.8],[.34,.08,.85],[.475,-.03,1.1],[.6,.07,.95],[.84,.19,.3]]),160,lambda t:.0+.78*t**1.4,side=-.38,water=.05,bleed=7))
    s.lay(flung(s,905,700,110,100,15,.7));s.lay(flung(s,240,1010,50,80,10));s.lay(flung(s,560,150,30,150,7));sword(s,330,760,-2.02,620,9);return s
def ring(s,c,R,wide,**k):
    an=np.linspace(-2.25,3.55,12);s.lay(pull(s,[[c[0]+np.cos(a)*R*(1+.03*np.sin(3*a)),c[1]+np.sin(a)*R*.97,[.3,.85,1.1,1.15,1.05,.98,.95,.9,.85,.7,.55,.2][i]] for i,a in enumerate(an)],wide,lambda t:.0+.9*t**1.35,bleed=11,**k))
def seng():
    s=Sheet(W,H,14);c=(570,600);s.lay(wash(s,disc(s,650,690,200),.14,90,1.,.08));ring(s,c,370,205,water=.1,side=-.42,thin=.12);s.lay(flung(s,300,330,50,100,11));s.lay(flung(s,900,930,36,90,9));r=s.r
    P=path([[560,335,1],[745,425,1],[800,625,1],[655,800,1],[440,785,1],[345,610,1],[405,420,1],[560,335,1]],60);L=np.r_[0,np.cumsum(np.hypot(*np.diff(P[:,:2],axis=0).T))];n=27
    for i in range(n):
        d=L[-1]*(i+.5)/n;x,y=np.interp(d,L,P[:,0])+r.normal(0,1.5),np.interp(d,L,P[:,1])+r.normal(0,1.5);z=(23 if i else 30)*r.uniform(.93,1.06);th=np.linspace(0,6.283,40,endpoint=False);rad=z*(1+.035*np.cos(2*th+r.uniform(0,6))+.02*np.cos(3*th+r.uniform(0,6)));m=poly(s,np.c_[x+np.cos(th)*rad,y+np.sin(th)*rad]);s.lift(np.clip(blur(m,5)*1.15,0,.9));s.lift(m)
        # one touch of the brush each: a drop with a sliver left bare
        a=r.uniform(-2.5,-2.);gx,gy=x+np.cos(a)*z*.42,y+np.sin(a)*z*.42;bare=1-step(.55,1.05,np.hypot((s.X-gx)*np.cos(a)+(s.Y-gy)*np.sin(a),(-(s.X-gx)*np.sin(a)+(s.Y-gy)*np.cos(a))*.5)/(z*.23));w=s.fbm(28,4) if i%5==0 else w;q=m*(.62+.5*w)*(1-.92*bare)
        s.lay(np.clip(q*(1 if i else 1.15),0,1),'D' if i else 'R')
    tassel(s,566,362,200);return s
def yi():
    s=Sheet(W,H,41);r=s.r;q=lambda l:[[130+a*880,150+c*880,p] for a,c,p in l]
    # a healer: herbs in one flourish, and the gourd
    s.lay(pull(s,q([[.1,.16,.2],[.3,.1,.9],[.55,.13,.8],[.86,.05,.35]]),130,lambda t:.05+.75*t,side=.35,water=.1));s.lay(pull(s,q([[.3,-.04,.3],[.31,.1,.9],[.25,.28,.3]]),95,lambda t:.1+.5*t));s.lay(pull(s,q([[.66,-.06,.3],[.65,.08,.9],[.6,.26,.25]]),95,lambda t:.0+.7*t))
    s.lay(pull(s,q([[.16,.3,.2],[.1,.55,.9],[.12,.82,1.1],[.4,.99,1.15],[.75,.97,1.],[1.02,.84,.3]]),190,lambda t:.0+.85*t**1.4,side=-.4,water=.12,bleed=10))
    def bulb(x,y,a,b,seed): th=np.linspace(0,6.283,60,endpoint=False);return poly(s,np.c_[x+np.cos(th)*a*(1+.02*np.cos(3*th+seed)),y+np.sin(th)*b])
    g=np.maximum(bulb(590,735,168,158,1),np.maximum(bulb(600,505,104,98,2),poly(s,[[535,560],[665,560],[680,630],[520,630]])));g=step(.42,.58,blur(g,9));s.lift(np.clip(blur(g,12)*1.25,0,.96));s.lift(g);n=s.warp(s.fbm(120,6),40,80);dx=np.clip((s.X-590)/170,-1,1);inner=blur(g,34);rim=g*(1-step(.55,.97,inner));t=.13+.5*step(-.1,1.05,dx+(n-.5)*.7)+.22*(n-.35);s.lay(g*np.clip(t,.03,.9)*(.92+.12*s.grain)+rim*.34*step(-.9,.6,dx+.4*n));hi=np.exp(-(((s.X-515)/20)**2+((s.Y-680)/62)**2))+np.exp(-(((s.X-556)/13)**2+((s.Y-480)/34)**2));s.D*=1-g*np.clip(hi,0,1)*.85
    s.lay(pull(s,[[600,412,.9],[604,380,.8],[628,340,.7],[668,322,.3]],24,lambda t:.1,.96))
    for a in ([[500,596,.6],[560,618,1],[640,618,1],[700,594,.6]],[[502,608,.5],[600,632,1],[698,606,.5]]): m=pull(s,a,15,lambda t:.08,.97);s.lift(m);s.lay(m,'R')
    tint(s,g*(1-.55*np.clip(hi,0,1)),GAMBOGE,.62);tint(s,g*step(-.1,.9,dx+(n-.5)*.8),OCHRE,.55);tassel(s,676,612,190,14)
    for i in range(9): x,y=130+880*r.uniform(.0,1.),170+880*r.uniform(.12,.42);an=r.uniform(0,6.28);l=r.uniform(26,58);s.lay(pull(s,[[x,y,.1],[x+np.cos(an)*l*.5,y+np.sin(an)*l*.5,1],[x+np.cos(an)*l,y+np.sin(an)*l,.05]],l*.5,lambda t:.15,.9,water=.35,side=.3)) if not 440<x<760 else None
    s.lay(flung(s,900,880,60,90,11));return s
def zhou():
    s=Sheet(W,H,52);s.lay(hill(s,ridge(s,400,200,330),.2,120,4));cloud(s,-200,1300,450,40,.8)
    s.lay(pull(s,[[110,640,.15],[260,760,.75],[520,815,1.15],[800,775,.95],[1020,620,.2]],210,lambda t:.0+.62*t**1.6,side=-.36,water=.1,bleed=10));s.lay(pull(s,[[330,700,.5],[380,560,.9],[540,500,1.1],[690,560,.9],[720,690,.4]],78,lambda t:.2+.45*t,side=.3,water=.15))
    roof=poly(s,[[345,705],[372,590],[440,520],[540,498],[640,520],[700,600],[722,700]]);tint(s,s.warp(roof,6,60),GAMBOGE,.62)
    for i in range(9): x=395+i*36;m=pull(s,[[x-6,700,.5],[x+(i-4)*2,590+abs(i-4)*9,1],[x+(i-4)*5,545+abs(i-4)**2*3.4,.4]],8,lambda t:.25,.8);s.lay(m)
    s.lay(pull(s,[[868,490,.75],[846,570,.95],[870,640,1.15],[862,720,1.35]],100,lambda t:.12+.4*t,side=.38,water=.18));hat=poly(s,[[752,486],[800,440],[866,398],[930,440],[984,480],[930,492],[866,497],[800,494]]);hat=s.warp(hat,4,40);s.lift(np.clip(blur(hat,4)*1.1,0,1));tint(s,hat,GAMBOGE,.7);[s.lay(pull(s,[[866+s.r.normal(0,3),400,.7],[866+(v*.5),440+abs(v)*.05,1],[866+v,490-abs(v)*.08,.3]],5,lambda t:.2+.4*t,.8)) for v in np.linspace(-108,112,17)];s.lay(pull(s,[[750,488,.2],[866,500,1],[986,482,.2]],13,lambda t:.1));s.lay(pull(s,[[752,484,.3],[800,440,.8],[866,396,1],[930,440,.8],[984,480,.2]],10,lambda t:.1));s.lay(pull(s,[[980,250,.7],[930,560,1],[872,960,.6]],11,lambda t:.12+.2*t,.97));m=pull(s,[[826,585,.7],[866,596,1],[900,582,.6]],13,lambda t:.1);s.lift(m);s.lay(m,'R')
    for i in range(26): Y=s.r.uniform(870,1120);X=s.r.uniform(110,860);l=s.r.uniform(60,280);s.lay(pull(s,[[X,Y,.1],[X+l*.3,Y+s.r.normal(0,5),1],[X+l*.7,Y+s.r.normal(0,5),.8],[X+l,Y,.05]],s.r.uniform(4,13),lambda t:.3+.4*t,s.r.uniform(.3,.8)))
    birds(s,200,250,6,11);return s
if __name__=='__main__':
    import os;out=os.environ.get('INK_OUT','/tmp/nb')
    for n in sys.argv[1:]:
        t=time.time();s=globals()[n]();save(s,f'{out}/k-{n}.png')
        for m in 'dn': alpha(s,f'{out}/{n}-{m}.png',m=='n')
        print(n,round(time.time()-t,1),flush=True)
