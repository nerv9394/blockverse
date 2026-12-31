"""The men of the old books whom one meets in the watched fights: 呂布, 關羽, 張飛, 趙雲, 哪吒, 孫悟空, 秦瓊, 尉遲恭, 典韋, 馬超, 岳飛, 武松, 林沖, 二郎神, 黃忠, 孫策, 太史慈, 牛魔王, 白玉堂, 張遼, 楊再興, 楊志, 燕青, 張清, 紅孩兒, 白娘子, 小青, 法海, 觀音, 黃飛虎, 魯智深, 呂洞賓, 鐵拐李, 孔宣, 豬八戒, 李逵, 宋江, 孫夫人, 趙公明, 獨角兕大王, 通天教主, 太上老君, 虎力大仙 (2026-12-30).
The owner saw them drawn in five other ways (plates and light, splashed ink over a draft, faces with eyes, black shades) and chose the first: 「人物畫法外形，最初的比較好」: the manner of heroes.py, a coat of pale wet ink, small scales, no face,
and one thing that is his. From the pictures he sent only the cloak is taken: it is the great thing in the picture, cloth at the neck, ink and drops at its end (cloak.py), and one colour is his.
`python3 greats.py [name ...]` paints them into public/ink/h-<name>-m.webp; INK_OUT=/dir leaves the paintings there."""
import sys,os
import heroes
from heroes import *
from cloak import cloak,silk
class At:
    def __init__(a,m,u,v): a.s=m.s;a.J=dict(neck=np.array((0.,0.)));a.o=m(u,v)
    def p(a,k,dx=0,dy=0): k=np.array(k,float);return (a.o[0]+k[0]+14,a.o[1]+k[1]-4)
WAY={ # for each: the way it flies from his neck, its half widths, colour, seed, how much ink in it
 'lvbu':([(0,0),(-110,-20),(-260,30),(-400,-90),(-640,-250)],[34,96,190,280,340],(34,34,190),1,.34),'guanyu':([(0,0),(-110,0),(-270,20),(-410,-120),(-640,-270)],[34,96,186,270,330],(84,118,40),12,.36),
 'zhangfei':([(0,0),(-120,-10),(-270,20),(-390,-130),(-620,-300)],[36,104,200,290,350],None,3,0),'zhaoyun':([(0,0),(-120,-10),(-280,30),(-410,-100),(-650,-250)],[34,98,190,280,330],(200,184,170),4,.24),
 'qinqiong':([(0,0),(-120,-20),(-270,30),(-410,-90),(-650,-240)],[34,98,190,280,340],(52,120,176),7,.36),'yuchi':([(0,0),(-120,-10),(-280,10),(-410,-130),(-640,-280)],[36,104,200,290,350],(120,78,44),8,.5),
 'dianwei':([(0,0),(-110,10),(-250,10),(-390,-110),(-600,-290)],[36,100,180,260,320],(44,72,128),21,.5),'machao':([(0,0),(-120,-30),(-280,10),(-410,-130),(-640,-280)],[34,98,190,290,350],(150,132,40),22,.34),
 'yuefei':([(0,0),(-120,-10),(-270,30),(-410,-90),(-650,-250)],[34,98,190,280,340],(104,48,96),23,.42),'linchong':([(0,0),(-120,0),(-270,40),(-420,-50),(-640,-190)],[34,96,180,270,330],(150,126,98),24,.42),
 'erlang':([(0,0),(-120,-20),(-270,20),(-410,-110),(-640,-270)],[34,98,190,280,340],(96,186,220),25,.26),
 'huangzhong':([(0,0),(-120,-10),(-270,30),(-410,-90),(-640,-250)],[34,98,190,280,340],(30,120,196),26,.34),'sunce':([(0,0),(-110,-30),(-250,0),(-370,-140),(-540,-290)],[34,94,176,260,300],(34,30,170),27,.42),
 'taishici':([(0,0),(-115,10),(-260,50),(-400,-50),(-620,-190)],[34,96,180,260,320],(96,124,44),28,.42),'niumowang':([(0,0),(-105,10),(-230,20),(-350,-90),(-520,-260)],[38,100,176,250,300],(52,44,120),29,.5),
 'zhangliao':([(0,0),(-120,0),(-270,20),(-400,-90),(-600,-260)],[34,98,184,270,320],(104,60,34),30,.55),'yangzaixing':([(0,0),(-120,-30),(-270,10),(-400,-130),(-610,-290)],[34,98,190,280,330],(204,196,188),31,.3),
 'yangzhi':([(0,0),(-110,20),(-240,60),(-370,-20),(-560,-160)],[34,90,160,230,280],(92,84,62),32,.5),'yanqing':([(0,0),(-100,-10),(-220,30),(-340,-60),(-520,-210)],[28,74,130,190,230],(60,132,190),33,.34),
 'zhangqing':([(0,0),(-110,-10),(-250,30),(-380,-80),(-570,-240)],[32,90,170,250,300],(64,120,84),34,.4),'honghaier':([(0,0),(-100,-30),(-220,-20),(-330,-170),(-470,-350)],[34,92,170,250,290],(30,70,214),35,.2),'huangfeihu':([(0,0),(-105,-10),(-230,20),(-345,-80),(-510,-230)],[34,92,168,235,275],(80,40,84),37,.42),'zhaogongming':([(0,0),(-110,10),(-240,20),(-360,-90),(-530,-250)],[36,96,175,245,290],(54,48,46),38,.55)}
def flying(n): # the hook for man(back=...)
    def back(m): C,Wd,c,sd,ink=WAY[n];cloak(At(m,-.02,.80),C,Wd,c,sd,.5,1.06,2.6,ink or .4)
    return back
def scarf(m): x,y=m(-.02,.80);silk(m.s,[(x+10,y),(x-120,y-30),(x-260,y+40),(x-370,y-50),(x-420,y-190),(x-330,y-330),(x-400,y-400)],74.,(36,36,206),6,1.2,.5,ph0=.25)
SKIN=(138,172,206);DARK=(70,62,58)
def cheek(m,col,a=.8): # the colour of his face, laid thinly on the skin and not on the hair
    s=m.s;c=m(.036,.886);z=.05*m.h;q=blur(disc(s,c[0]+z*.12,c[1]+z*.1,z*.62),z*.12);tint(s,q*np.clip(1-s.D*1.5,0,1),col,a)
def beard(m,n,ln_,spread,w=.012,u=.052,v=.858,t=.93): # hairs of the brush from the jaw down
    r=m.s.r
    for _ in range(n): a=u+r.normal(-.012,.013);k=r.uniform(.7,1.05)*ln_;e=r.normal(0,spread);m.b([(a,v+r.normal(0,.006),.8),(a+.008+e*.4,v-k*.5,1),(a-.004+e,v-k,.04)],w,r.uniform(.7,t),(.0,.7),.1,.1)
def shaft(m,u0,v0,u1,v1,w=19):
    s=m.s;a,b=np.array(m(u0,v0)),np.array(m(u1,v1));ln(s,[(*a,.95),(*((a+b)/2),1),(*b,1)],w,(.0,.3),.96);v=(b-a)/np.hypot(*(b-a));return a,b,v,np.array([-v[1],v[0]])
def steel(m,p,t=.7,rim=None): # a head of iron: grey clouds in it, a dark edge
    s=m.s;q=roll(s,p,1.6);s.lift(q);s.lay(q*(.14+t*s.fbm(46,4)));rim and ln(s,[(*a,k) for a,k in rim],8,(.0,.35),.95)
def pheasant(m,col,ends,u=.0): # two long plumes, over the head and down behind
    s=m.s
    for k,(x,y,z,w) in enumerate(ends):
        P=[(u+k*.03,.98,.9),(u-.05+k*.03,1.12,1),(x,y,.95),(z*.76,w+.17,.8),(z,w,.1)];m.b(P,.016,.95,(.0,.5),0,.05,col=col);q=path([(*m(*a[:2]),1) for a in P],16)[:,:2]
        for i in range(6,len(q)-2,2): t=q[i+1]-q[i];t=t/np.hypot(*t);n=np.array([-t[1],t[0]]);l=14*np.sin(np.pi*min(1,i/len(q)+.12))+4;[ln(s,[(*q[i],1),(*(q[i]+n*g*l-t*8),.05)],5,(.0,.6),.8) for g in (-1,1)]
def belt(m,col): m.b([(-.08,.535,.7),(0,.52,1),(.09,.535,.7)],.03,.9,(.0,.4),0,col=col)
BLUE_=(150,96,52)
@hero
def lvbu(f): # the gold crown of three prongs with its plumes, a red flowered coat, linked mail with a belt of lions, the painted halberd: the words of the novel's fifth chapter
    def look(m):
        m.head(.018,.892,.05,False);strands(m,6,-.03,.92,.34,.2,.018);pheasant(m,(46,50,170),((-.22,1.2,-.52,.86),(-.14,1.16,-.43,.78)))
        m.b([(-.034,.932,.8),(.01,.95,1),(.062,.932,.7)],.022,.95,(.0,.2),0,col=GOLD)
        for a,b,h_ in ((-.026,-.045,1.0),(.012,.014,1.04),(.05,.072,.995)): m.b([(a,.945,1),((a+b)/2,(.945+h_)/2,.8),(b,h_,.04)],.026,.95,(.0,.3),0,col=GOLD)
    def after(m):
        s=m.s;r=s.r;scales(m,.79,9,t=(.55,.97));plates(m,RED);shoulder(m,None,GOLD);belt(m,GOLD);bow(m,-.07,.53,'R',1.4,1.4)
        a,b,v,n=shaft(m,.29,.0,.29,.98)
        for g in (1,-1): # a crescent on either side of the point
            c=b-v*34+n*g*34;ln(s,[(*(c+v*64+n*g*22),.05),(*(c+v*30+n*g*2),1),(*(c-v*0-n*g*2),1.1),(*(c-v*34+n*g*6),.9),(*(c-v*66+n*g*26),.05)],21,(.0,.3),.9);[ln(s,[(*(b-v*(34+d)),.8),(*(c-v*d),.8)],7,0,.95) for d in (18,-18)]
        steel(m,[tuple(b-n*12-v*8),tuple(b+v*40-n*17),tuple(b+v*142),tuple(b+v*40+n*17),tuple(b+n*12-v*8)],.6,[(tuple(b+n*11),.5),(tuple(b+v*40+n*16),1),(tuple(b+v*142),.2)])
        tassel(s,b[0],b[1]+72,84,22,-.6,'R');sleeve(m,[(.05,.79,.08),(.16,.69,.1),(.276,.64,.12)],.06,.55)
    return man(7401,RED,GOLD,.8,1.1,h=790,back=flying('lvbu'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.88)
@hero
def guanyu(f): # green coat and green cap, a face like dark dates, the long beard, and the crescent blade on its long shaft
    def look(m):
        m.head(.018,.892,.05,False);cheek(m,(62,74,168),.85)
        m.b([(-.045,.9,.9),(-.03,.955,1.3),(.02,.972,1.2),(.06,.925,.7)],.05,.95,(.0,.15),0,.05,col=LU);m.b([(-.05,.915,.7),(.008,.932,1),(.066,.914,.7)],.014,.95,(.0,.2),0,col=GOLD)
        for i in (0,1): m.b([(-.04,.93,.8),(-.1,.9-i*.03,1),(-.15,.8-i*.05,.9),(-.24+i*.04,.72-i*.06,.05)],.03,.9,(.0,.6),.1,.1,col=LU)
        beard(m,34,.27,.022)
    def after(m):
        s=m.s;belt(m,GOLD);bow(m,-.07,.53,'D',1.4,1.4);scales(m,.66,4,per=8,t=(.35,.7))
        for k in range(26): r=s.r;a=.05+r.normal(0,.013);m.b([(a,.86,.8),(a+.01+r.normal(0,.008),.76,1),(a-.004+r.normal(0,.02),.86-r.uniform(.2,.3),.04)],.011,r.uniform(.75,.95),(.0,.6),.1,.1)
        x0,y0=m(.3,.0);x1,y1=m(.3,.93);ln(s,[(x0,y0,1),((x0+x1)/2,(y0+y1)/2,1),(x1,y1,1)],19,(.0,.3),.96)
        p=[(x1-13,y1+6),(x1+38,y1-34),(x1+74,y1-120),(x1+58,y1-226),(x1+14,y1-276),(x1+25,y1-194),(x1+8,y1-128),(x1-26,y1-104),(x1-6,y1-74)];q=roll(s,p,2);s.lift(q);s.lay(q*(.1+.55*s.fbm(46,4)));tint(s,q,LU,.55);ln(s,[(x1+38,y1-34,.4),(x1+76,y1-120,1),(x1+60,y1-226,.8),(x1+14,y1-276,.2)],8,(.0,.4),.95)
        ln(s,[(x1-20,y1+8,.8),(x1+22,y1+8,.8)],14,(.0,.2),.95);tassel(s,x1,y1+20,76,20,-.6,'R');sleeve(m,[(.05,.79,.08),(.17,.7,.11),(.286,.64,.13)],.06,.55)
    return man(7411,LU,GOLD,.92,1.16,h=780,back=flying('guanyu'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=1.)
@hero
def zhangfei(f): # broad and black, a beard like a tiger's that stands out all round, and the spear whose head winds like a snake
    def look(m):
        m.head(.018,.89,.056,True);cheek(m,(92,120,160),.6);r=m.s.r
        for i in range(110): g=r.uniform(-2.5,.05);u=.026+np.cos(g)*.034;v=.874+np.sin(g)*.036;l=r.uniform(.03,.066);m.b([(u,v,.9),(u+np.cos(g)*l,v+np.sin(g)*l,.04)],.012,r.uniform(.8,.97),(.0,.5),0)
        m.b([(-.04,.925,.8),(.005,.945,1),(.066,.926,.7)],.026,.95,(.0,.3),0,col=RED);[m.b([(-.04,.925,.6),(-.13,.95-i*.03,1),(-.24,.9-i*.04,.05)],.018,.9,(.0,.6),0,.05,col=RED) for i in (0,1)]
    def after(m):
        s=m.s;scales(m,.79,8,per=10,t=(.6,.97));shoulder(m,DARK,GOLD);belt(m,RED);bow(m,-.08,.53,'D',1.5,1.5)
        a,b,v,n=shaft(m,-.34,.3,.42,.86,21);g=np.linspace(0,1,40);mid=[b+v*(170*t)+n*(11*np.sin(t*13.5)*(.35+.65*t)*(1-t**6)) for t in g];wd=[(15*(1-t**2.2)+1)*min(1,.45+t*4) for t in g];steel(m,[tuple(p+n*w) for p,w in zip(mid,wd)]+[tuple(p-n*w) for p,w in list(zip(mid,wd))[::-1]],.6,[(tuple(p+n*w*.9),.9*(1-t)+.1) for p,w,t in zip(mid,wd,g)])
        tassel(s,*(b-v*6),80,22,-.7,'R');sleeve(m,[(.06,.79,.09),(.15,.69,.12),(.225,.7,.13)],.06,.6)
    return man(7421,DARK,RED,.75,1.36,h=770,back=flying('zhangfei'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.95,headz=.056)
@hero
def zhaoyun(f): # white coat, silver mail, a long spear, and the child asleep under the breastplate
    def look(m): helm(m,STEEL);plume(m,.01,1.0,WHITE)
    def after(m):
        s=m.s;scales(m,.79,8,t=(.3,.6));plates(m,None,4);shoulder(m,None,STEEL);belt(m,BLUE_);bow(m,-.07,.53,'D',1.4,1.4)
        a,b,v,n=shaft(m,-.36,.34,.44,.9,16);steel(m,[tuple(b-n*3),tuple(b+v*34-n*18),tuple(b+v*122),tuple(b+v*34+n*18)],.5,[(tuple(b+n*4),.5),(tuple(b+v*34+n*17),1),(tuple(b+v*122),.1)]);tassel(s,*(b-v*4),78,20,-.7,'R');sleeve(m,[(.05,.79,.08),(.14,.68,.1),(.215,.715,.12)],.06,.4)
        o=m(.045,.675);z=.074*m.h;t=np.linspace(0,6.28,22)[:-1];p=[(o[0]+np.cos(a)*z*(.82+.1*np.sin(a*2)),o[1]+np.sin(a)*z*1.12) for a in t];q=roll(s,p,5);s.lift(q);tint(s,q,BLUE_,.8);s.lay(q*(.03+.5*s.fbm(34,4)*step(-z,z,o[0]-s.X)))
        for d in (-.5,.05,.55): ln(s,[(o[0]-z*.75,o[1]+z*(d-.25),.2),(o[0],o[1]+z*(d+.22),1),(o[0]+z*.78,o[1]+z*(d-.12),.1)],6,(.0,.6),.6)
        for L_ in ([(-.06,.835,.6),(.0,.74,1),(.1,.61,.5)],[(.1,.81,.5),(.05,.7,1),(-.06,.575,.6)]): m.b(L_,.014,.9,(.0,.4),0,col=RED)
        c=(o[0]+z*.12,o[1]-z*1.02);q=blur(disc(s,*c,z*.4),1.6);s.lift(q);tint(s,q,SKIN,.95);s.lay(q*.06);q=blur(disc(s,c[0]-z*.12,c[1]-z*.16,z*.4)*(1-disc(s,c[0]+z*.16,c[1]+z*.16,z*.4)),1.2);s.lay(q*.85)
    return man(7431,WHITE,BLUE_,.5,1.08,h=820,back=flying('zhaoyun'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.95)
@hero
def nezha(f): # a child on two wheels of wind and fire, the red cloth that stirs the sea about him, the gold ring, the spear with a head of flame
    def back(m):
        s=m.s;P=[(.12,.42,.3),(-.12,.46,1),(-.42,.62,1.1),(-.56,.9,1),(-.3,1.17,1),(.12,1.2,1),(.42,1.08,.8),(.58,1.16,.05)];Q=[(-.1,.5,.4),(-.38,.4,1),(-.62,.5,.9),(-.74,.4,.05)]
        q=path([(*m(*a[:2]),1) for a in P],14)[:,:2];q2=path([(*m(*a[:2]),1) for a in Q],14)[:,:2]
        for q,w in ((q,46.),(q2,34.)):
            t=np.gradient(q,axis=0);t/=np.hypot(*t.T)[:,None]+1e-6;n=np.c_[-t[:,1],t[:,0]];g=np.linspace(0,1,len(q));turn=np.cos(g*8.2+.5);wd=w*(np.sin(np.pi*np.clip(g,.02,.99))**.45)[:,None];A=q+n*wd*(turn[:,None]);B=q-n*wd*(turn[:,None]*.9)
            for near in (0,1): # the far side of the silk darker
                z=0*s.D
                for i in range(len(q)-1):
                    if (turn[i]>0)==bool(near): z=np.maximum(z,poly(s,[tuple(A[i]),tuple(A[i+1]+t[i]*2),tuple(B[i+1]+t[i]*2),tuple(B[i])]))
                z=blur(z,1.3);s.lift(z*.95);c=s.fbm(60,4);tint(s,z*(.7+.3*c),RED if near else (34,36,140),.95);s.lay(z*((.02+.12*c) if near else .24))
            for e,d in ((A,.75),(B,.5)): ln(s,[(*p,.8) for p in e[::4]],5,(.1,.8),d)
            for f_ in (.35,-.3): ln(s,[(*p,.7) for p in (q+n*wd*turn[:,None]*f_)[::4]],7,(.3,1.),.3)
    def look(m):
        s=m.s;m.head(.018,.868,.078,False)
        for u,k in ((-.045,-1),(.05,1)): c=m(u,.968);z=.036*m.h;q=blur(s.warp(disc(s,*c,z),z*.12,z*.8),1.1);s.lift(q);s.lay(q*.93);m.b([(u-.03,.945,.8),(u+.004,.94,1),(u+.03,.95,.7)],.016,.9,(.0,.3),0,col=RED);m.b([(u-.02,.945,.8),(u-.07*(k<0)-.02,.9,1),(u-.1*(k<0)-.05,.84,.05)],.014,.9,(.0,.5),0,col=RED)
    def after(m):
        s=m.s;r=s.r;m.b([(-.075,.76,.6),(-.02,.73,1),(.06,.745,.8)],.05,.9,(.0,.4),0,col=LU);[feather(m,(u,.5),(u*1.5,.38),.045,.8,(.0,.5),LU,.0) for u in (-.09,-.05,-.01,.03,.07,.1)];belt(m,RED)
        c=m(-.21,.6);an=np.linspace(0,6.5,26);R_=.105*m.h;L_=[(c[0]+np.cos(t)*R_*.72,c[1]+np.sin(t)*R_,1) for t in an];q=ribbon(s,L_,15);s.lift(q);tint(s,q,GOLD,1.);s.lay(q*(.08+.25*s.fbm(30,3)));ln(s,[(x+3,y+4,k) for x,y,k in L_],4,(.0,.6),.7)
        a,b,v,n=shaft(m,-.38,.3,.5,.94,14)
        for k in range(11): d=16+k*11;O=b+v*(d-40);t_=O+n*r.uniform(-1,1)*10-v*16+np.array([-22-r.uniform(0,30),-40-r.uniform(0,40)]);E=[(*O,.9),(*((O+t_)/2+n*8),1),(*t_,.04)];ln(s,E,18,(.0,.6),.22);tint(s,ribbon(s,E,21),(38,96,214) if k%2 else (36,60,190),.95)
        steel(m,[tuple(b-n*2),tuple(b+v*34-n*17),tuple(b+v*104),tuple(b+v*34+n*17)],.7);tassel(s,*(b-v*4),62,18,-.7,'R');sleeve(m,[(.05,.72,.09),(.15,.64,.11),(.235,.7,.12)],.06,.45)
        for u,g in ((-.1,0),(.14,1)): # the wheels
            c=m(u,-.055);R_=.088*m.h
            for k in range(30): t=r.uniform(0,6.28);O=np.array([c[0]+np.cos(t)*R_,c[1]+np.sin(t)*R_*.62]);e=O+np.array([-np.sin(t)*26-34-r.uniform(0,46),np.cos(t)*14-10-r.uniform(0,30)]);E=[(*O,.9),(*((O+e)/2+[0,-8]),1),(*e,.04)];ln(s,E,14,(.0,.7),.16);tint(s,ribbon(s,E,17),(38,110,222) if k%3 else (36,60,190),.9)
            E=[(c[0]+np.cos(t)*R_,c[1]+np.sin(t)*R_*.62,1) for t in np.linspace(0,6.5,24)];ln(s,E,13,(.0,.5),.95);[ln(s,[(*c,.7),(c[0]+np.cos(t)*R_,c[1]+np.sin(t)*R_*.62,.8)],5,(.0,.5),.8) for t in np.linspace(.3,5.6,6)]
    return man(7441,(96,110,216),RED,.7,1.12,h=640,x=580,back=back,look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.8,headz=.078,lo=.1)
@hero
def xingzhe(f): # the pilgrim: a band of gold round the head, a plain coat, the skirt of a tiger's hide, the staff on his shoulder
    def back(m): m.b([(-.06,.42,.7),(-.2,.3,1),(-.36,.2,1),(-.47,.28,.9),(-.45,.42,.8),(-.36,.44,.5),(-.35,.37,.1)],.036,.9,(.0,.5),.1,.1,bare_=.95,col=TAWNY)
    def look(m):
        s=m.s;r=s.r;m.head(.03,.865,.064,False)
        for i in range(110): g=r.uniform(-.7,4.);u=.03+np.cos(g)*.044;v=.858+np.sin(g)*.046;m.b([(u,v,.9),(u+np.cos(g)*.032-.01,v+np.sin(g)*.032-.005,.04)],.012,r.uniform(.5,.95),(.0,.6),0,col=TAWNY)
        c=m(.052,.86);q=np.clip(blur(disc(s,*c,24),2.4),0,1);s.lift(q);tint(s,q,(120,160,214),.95);s.lay(q*.05);L_=[(-.03,.888,.9),(.02,.91,1),(.088,.89,.8)];q=ribbon(s,[(*m(u,v),k) for u,v,k in L_],.02*m.h);s.lift(blur(q,1.));tint(s,q,GOLD,1.);s.lay(q*.06);ln(s,[(*m(u,v-.011),k) for u,v,k in L_],4,(.0,.4),.8)
    def after(m):
        s=m.s;r=s.r;q=cloth(m,[(-.105,.54),(.11,.54),(.15,.4),(.165,.27),(.1,.23),(.03,.27),(-.06,.22),(-.15,.27),(-.135,.42)],.05,.4,-1,.3);tint(s,q,(46,132,214),.95)
        for k in range(26): v=r.uniform(.27,.51);u=r.uniform(-.12,.13);d=1 if u>0 else -1;m.b([(u,v,.9),(u-d*.022,v-.012,1),(u-d*.05,v-.004,.05)],.014,.95,(.0,.4),0)
        belt(m,RED);bow(m,-.07,.53,'R',1.3,1.3)
        a,b,v,n=shaft(m,-.42,.98,.36,.62,22)
        for p0,p1 in ((a,a+v*80),(b-v*80,b)): q=ribbon(s,[(*p0,1),(*p1,1)],25);s.lift(q*.95);tint(s,q,GOLD,1.);s.lay(q*.12);[ln(s,[(*(e-n*15),1),(*(e+n*15),1)],6,0,.95) for e in (p0,p1)]
        sleeve(m,[(.05,.76,.08),(.14,.66,.1),(.235,.665,.11)],.06,.45)
    return man(7451,(60,128,176),RED,.62,1.0,h=740,back=lambda m:(back(m),scarf(m)),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.8,headz=.056)
def iron(m,a,b,w=22,n=6): # 鐧, 鞭: a rod in joints, a guard, a grip
    s=m.s;a,b=np.array(m(*a)),np.array(m(*b));l=np.hypot(*(b-a));v=(b-a)/l;q=np.array([-v[1],v[0]]);g=a+v*92;ln(s,[(*(a-v*6),1),(*g,1)],15,(.0,.3),.95);ln(s,[(*g,1),(*((g+b)/2),.95),(*b,.5)],w,(.0,.25),.72);ln(s,[(*(g+q*w*.3),.8),(*(b+q*w*.2),.4)],6,(.0,.4),.95)
    for i in range(n): p=g+v*(l-92)*(i+.6)/n;ln(s,[(*(p-q*w*.75),.8),(*(p+q*w*.75),.8)],8,(.0,.2),.95)
    k=ribbon(s,[(*(g-q*26),1),(*(g+q*26),1)],12);s.lift(k);tint(s,k,GOLD,1.);s.lay(k*.15);tassel(s,*(a-v*10),54,16,-.5,'R')
@hero
def qinqiong(f): # old gold, a yellow face, the red tuft, two square irons
    Y=(52,120,176)
    def look(m): helm(m,RED,Y);cheek(m,(90,180,222),.7);plume(m,.01,1.0,RED);beard(m,12,.1,.014)
    def after(m):
        scales(m,.79,9,t=(.4,.85));plates(m,None);shoulder(m,None,GOLD);belt(m,RED);bow(m,-.07,.53,'D',1.4,1.4);iron(m,(-.02,.44),(-.42,.2));iron(m,(.27,.58),(.3,1.12));sleeve(m,[(.05,.79,.08),(.16,.69,.1),(.262,.64,.12)],.06,.55)
    return man(7461,Y,RED,.85,1.12,h=790,back=flying('qinqiong'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.92)
@hero
def yuchi(f): # deep blue, a black face, the iron whip lifted
    N_=(104,66,40)
    def look(m): helm(m,GOLD,DARK);cheek(m,(70,84,104),.95);plume(m,.01,1.0,DARK);beard(m,46,.17,.03,.014)
    def after(m):
        scales(m,.79,9,per=10,t=(.55,.95));plates(m,None);shoulder(m,DARK,GOLD);belt(m,GOLD);bow(m,-.08,.53,'D',1.5,1.5);iron(m,(.235,.66),(.4,1.2),26,8);sleeve(m,[(.06,.79,.09),(.15,.69,.12),(.236,.71,.13)],.06,.6)
    return man(7471,N_,GOLD,.8,1.3,h=780,back=flying('yuchi'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.95,headz=.053)
def felt(m,col,rim,tuft=RED): # 氈笠: a low hat of felt with a turned brim, a red tuft on it
    s=m.s;L=[(-.105,.915),(-.05,.945),(-.035,.985),(.02,1.0),(.066,.98),(.08,.94),(.128,.91),(.06,.902),(.0,.9),(-.06,.902)];q=roll(s,[m(*p) for p in L],4);s.lift(q);tint(s,q,col,1.);s.lay(q*(.06+.5*s.fbm(60,4)*step(40,-60,s.X-m(.02,.95)[0])));m.b([(-.108,.914,.5),(.01,.897,1),(.13,.909,.4)],.012,.85,(.0,.3),0,col=rim);tassel(s,*m(.02,1.003),70,16,-1.1,'R')
def spear(m,u0,v0,u1,v1,w=16,l=122,k=18): a,b,v,n=shaft(m,u0,v0,u1,v1,w);steel(m,[tuple(b-n*3),tuple(b+v*34-n*k),tuple(b+v*l),tuple(b+v*34+n*k)],.6,[(tuple(b+n*4),.5),(tuple(b+v*34+n*(k-1)),1),(tuple(b+v*l),.1)]);tassel(m.s,*(b-v*4),80,22,-.7,'R');return a,b,v,n
@hero
def dianwei(f): # broad as a door, no helmet: a rust-brown coat, two short iron halberds, one lifted, one behind him
    C_=(44,72,128)
    def ji(m,a,b):
        a,b,v,n=shaft(m,*a,*b,20);steel(m,[tuple(b-n*9),tuple(b+v*30-n*14),tuple(b+v*92),tuple(b+v*30+n*14),tuple(b+n*9)],.7,[(tuple(b+n*9),.5),(tuple(b+v*30+n*13),1),(tuple(b+v*92),.1)]);c=b-v*18+n*30;ln(m.s,[(*(c+v*48+n*18),.05),(*(c+v*20),1),(*(c-v*20),1),(*(c-v*50+n*20),.05)],20,(.0,.3),.92);[ln(m.s,[(*(b-v*(18+d)),.8),(*(c-v*d),.8)],7,0,.95) for d in (13,-13)]
    def look(m):
        m.head(.018,.89,.056,True);cheek(m,(92,124,170),.6);r=m.s.r
        for i in range(60): g=r.uniform(-2.3,.0);u=.026+np.cos(g)*.032;v=.874+np.sin(g)*.034;l=r.uniform(.015,.04);m.b([(u,v,.9),(u+np.cos(g)*l,v+np.sin(g)*l,.04)],.011,r.uniform(.8,.97),(.0,.5),0)
        m.b([(-.04,.925,.8),(.005,.945,1),(.066,.926,.7)],.022,.95,(.0,.3),0,col=OCHRE);m.b([(-.04,.925,.6),(-.13,.94,1),(-.22,.88,.05)],.018,.9,(.0,.6),0,.05,col=OCHRE)
    def after(m):
        scales(m,.76,7,per=11,t=(.5,.9));shoulder(m,DARK,STEEL);belt(m,OCHRE);bow(m,-.08,.53,'D',1.5,1.5);ji(m,(.02,.47),(-.4,.27));ji(m,(.225,.58),(.36,1.0));sleeve(m,[(.06,.79,.1),(.15,.69,.13),(.238,.7,.14)],.06,.55)
    return man(7481,C_,OCHRE,.8,1.42,h=780,back=flying('dianwei'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.95,headz=.056)
@hero
def machao(f): # 錦馬超: silver over brocade, a helmet with a lion's mane, everything about him bright; the long spear low
    B=(150,132,40)
    def look(m):
        helm(m,GOLD,STEEL);plume(m,.01,1.0,WHITE,4);r=m.s.r
        for i in range(40): a=r.uniform(-.05,.0);v=r.uniform(.86,.94);m.b([(a,v,.8),(a-.03-r.uniform(0,.03),v+r.normal(0,.012),1),(a-.07-r.uniform(0,.05),v-.03+r.normal(0,.02),.04)],.013,r.uniform(.5,.9),(.0,.6),0,col=OCHRE)
    def after(m): scales(m,.79,8,t=(.35,.7));plates(m,B,5);shoulder(m,B,GOLD);belt(m,GOLD);bow(m,-.07,.53,'D',1.4,1.4);spear(m,-.4,.44,.5,.78);sleeve(m,[(.05,.79,.08),(.14,.68,.1),(.222,.665,.12)],.06,.4)
    return man(7491,(196,190,166),GOLD,.55,1.08,h=810,back=flying('machao'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.92)
@hero
def yuefei(f): # plum-coloured coat, silver helmet, red tuft; the spear upright, the bow at his back
    Z=(104,48,96)
    def back(m):
        flying('yuefei')(m);P=[(-.1,.92),(-.2,.86),(-.235,.72),(-.2,.56),(-.09,.47)];m.b([(u,v,k) for (u,v),k in zip(P,(.3,.9,1,.9,.3))],.022,.95,(.0,.2),0,col=OCHRE);ln(m.s,[(*m(-.1,.92),.8),(*m(-.09,.47),.8)],3,(.0,.2),.8)
    def look(m): helm(m,GOLD,STEEL);plume(m,.01,1.0,RED);beard(m,14,.12,.014)
    def after(m): scales(m,.79,9,t=(.45,.9));plates(m,None);shoulder(m,None,GOLD);belt(m,RED);bow(m,-.07,.53,'D',1.4,1.4);spear(m,.29,.0,.29,1.02,17,140,20);sleeve(m,[(.05,.79,.08),(.16,.69,.1),(.276,.64,.12)],.06,.55)
    return man(7501,Z,RED,.8,1.12,h=790,back=back,look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.92)
@hero
def wusong(f): # as he came over the ridge: a coat of red silk, a white felt hat, his bundle on his back, the cudgel in his hand
    def back(m): s=m.s;q=roll(s,[m(-.03,.8),m(-.12,.83),m(-.2,.77),m(-.205,.66),m(-.13,.61),m(-.04,.64)],7);s.lift(q);tint(s,q,BLUE_,.85);s.lay(q*(.1+.6*s.fbm(60,5)));[feather(m,(-.17,.8),(-.24,.86-i*.05),.03,.8,(.0,.5),BLUE_) for i in (0,1)]
    def look(m): m.head(.018,.89,.052,False);felt(m,(214,220,222),DARK);strands(m,4,-.03,.88,.26,.16,.016)
    def after(m): m.b([(.05,.83,.7),(-.02,.74,1),(-.09,.64,.6)],.017,.95,(.0,.3),0,col=BLUE_);belt(m,DARK);bow(m,-.07,.53,'D',1.4,1.4);shaft(m,-.33,.28,.36,.93,24);sleeve(m,[(.05,.79,.08),(.13,.68,.11),(.19,.755,.12)],.06,.5)
    return man(7511,(40,46,170),DARK,.85,1.18,h=780,back=back,look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.78,headz=.052)
@hero
def linchong(f): # the instructor in the snow: grey-blue, a felt hat, the patterned spear on his shoulder with a gourd of wine on the end of it
    def look(m): m.head(.018,.89,.052,False);cheek(m,(110,140,180),.4);felt(m,(150,140,128),DARK);beard(m,16,.07,.02)
    def after(m):
        s=m.s;belt(m,DARK);bow(m,-.07,.53,'D',1.4,1.4);a,b,v,n=shaft(m,.33,.55,-.42,.98,16);k=np.array([4.,1.]);steel(m,[tuple(b-n*3),tuple(b+v*34-n*18),tuple(b+v*120),tuple(b+v*34+n*18)],.6,[(tuple(b+n*4),.5),(tuple(b+v*34+n*17),1),(tuple(b+v*120),.1)]);tassel(s,*(b-v*2),70,20,.5,'R')
        c=b-v*92;ln(s,[(*c,.8),(c[0]+4,c[1]+46,.8)],4,0,.9);x,y=c[0]+4,c[1]+46
        for dy,z in ((22,20),(62,33)): q=blur(disc(s,x,y+dy,z),1.2);s.lift(q);tint(s,q,(52,120,190),1.);s.lay(q*(.05+.5*step(z*.9,-z,s.X-x)*s.fbm(40,3)))
        m.b([((x-m(0,0)[0])/m.h-.026,(m(0,0)[1]-y-40)/m.h,.7),((x-m(0,0)[0])/m.h+.026,(m(0,0)[1]-y-40)/m.h,.7)],.011,.95,0,0,col=RED);sleeve(m,[(.05,.79,.08),(.12,.68,.1),(.2,.635,.12)],.06,.5)
    return man(7521,(128,104,78),DARK,.75,1.14,h=780,back=flying('linchong'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.95,headz=.052)
@hero
def erlang(f): # a coat of pale goose-yellow, a cap with a pair of wings like a phoenix, the blade with three points and two edges
    Y=(110,196,224)
    def look(m):
        helm(m,GOLD,STEEL)
        for i in range(4): m.b([(-.01,.935,.7),(-.05-.012*i,.99+.014*i-.02,1),(-.085-.014*i,1.06-.028*i,.05)],.017,.95,(.0,.3),0,col=GOLD)
    def after(m):
        s=m.s;scales(m,.79,8,t=(.35,.7));plates(m,BLUE_);shoulder(m,None,GOLD);belt(m,BLUE_);bow(m,-.07,.53,'D',1.4,1.4);a,b,v,n=shaft(m,.29,.0,.29,.93,17)
        steel(m,[tuple(b+v*x+n*y) for x,y in ((-6,-9),(24,-20),(70,-24),(112,-46),(108,-20),(120,-14),(176,0),(120,14),(108,20),(112,46),(70,24),(24,20),(-6,9))],.6,[(tuple(b+v*x+n*y),k) for x,y,k in ((24,20,.6),(70,24,1),(112,46,.1))]);ln(s,[(*b,.8),(*(b+v*150),.1)],5,(.0,.3),.8);tassel(s,b[0],b[1]+16,78,20,-.6,'R');sleeve(m,[(.05,.79,.08),(.16,.69,.1),(.276,.64,.12)],.06,.4)
    return man(7531,Y,BLUE_,.7,1.1,h=800,back=flying('erlang'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.92)
@hero
def huangzhong(f): # the old general of Changsha: white beard, a great bow at his back, the broad blade upright
    A=(30,120,196)
    def back(m):
        flying('huangzhong')(m);P=[(-.1,.98),(-.21,.9),(-.26,.72),(-.21,.52),(-.09,.42)];m.b([(u,v,k) for (u,v),k in zip(P,(.3,.9,1,.9,.3))],.026,.95,(.0,.2),0,col=DARK);ln(m.s,[(*m(-.1,.98),.8),(*m(-.09,.42),.8)],3,(.0,.2),.8)
    def look(m):
        helm(m,GOLD,STEEL);plume(m,.01,1.0,A);r=m.s.r
        P=[m(*q) for q in ((.046,.868),(.07,.872),(.09,.825),(.088,.77),(.066,.69),(.05,.74),(.036,.80))];q=roll(m.s,P,4);m.s.lift(q);tint(m.s,q,(226,230,230),1.)
        for i in range(15): k=(i-7)/7;m.b([(.058+k*.01,.87,.15),(.064+k*.024,.815,1),(.064+k*.018,.755,.8),(.066+k*.006+r.normal(0,.004),.69+r.uniform(-.015,.03),.05)],.0042,r.uniform(.3,.7),(.0,.4),0,0)
    def after(m):
        s=m.s;scales(m,.79,8,t=(.45,.9));plates(m,None);shoulder(m,None,GOLD);belt(m,GOLD);bow(m,-.07,.53,'D',1.4,1.4);a,b,v,n=shaft(m,.29,.0,.29,.8,18)
        steel(m,[tuple(b+v*x+n*y) for x,y in ((-6,-8),(40,-16),(120,-30),(176,-62),(166,-14),(130,16),(80,24),(30,16),(-6,8))],.6,[(tuple(b+v*x+n*y),k) for x,y,k in ((30,16,.6),(90,23,1),(150,4,.8),(176,-60,.1))]);tassel(s,b[0],b[1]+16,78,20,-.6,'R');sleeve(m,[(.05,.79,.08),(.16,.69,.1),(.276,.64,.12)],.06,.5)
    return man(7541,(48,112,150),GOLD,.75,1.16,h=780,back=back,look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.95)
@hero
def sunce(f): # 小霸王: young, bareheaded but for a gold crown, crimson and gold, the spear thrust forward
    C_=(34,30,150)
    def look(m): m.head(.018,.89,.052,True);m.b([(-.03,.935,.7),(.012,.96,1),(.058,.935,.6)],.024,.95,(.0,.3),0,col=GOLD);[m.b([(.012+q*.02,.955,1),(.012+q*.035,1.0,.1)],.016,.95,(.0,.3),0,col=GOLD) for q in (-1,0,1)];strands(m,5,-.03,.9,.24,.18,.016)
    def after(m): scales(m,.79,8,t=(.4,.8));plates(m,GOLD,4);shoulder(m,None,GOLD);belt(m,GOLD);bow(m,-.07,.53,'D',1.4,1.4);spear(m,-.34,.36,.46,.94);sleeve(m,[(.05,.79,.08),(.14,.69,.1),(.21,.735,.12)],.06,.5)
    return man(7551,C_,GOLD,.8,1.1,h=790,back=flying('sunce'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.9,headz=.052)
@hero
def taishici(f): # two short halberds crossed at his back, a bow in his hand; sea-green
    G=(96,120,48)
    def ji(m,a,b):
        a,b,v,n=shaft(m,*a,*b,15);steel(m,[tuple(b-n*7),tuple(b+v*26-n*11),tuple(b+v*78),tuple(b+v*26+n*11),tuple(b+n*7)],.7,[(tuple(b+v*26+n*10),1),(tuple(b+v*78),.1)]);c=b-v*14+n*24;ln(m.s,[(*(c+v*40+n*14),.05),(*(c+v*16),1),(*(c-v*16),1),(*(c-v*40+n*14),.05)],16,(.0,.3),.92)
    def back(m): flying('taishici')(m);ji(m,(.12,.52),(-.17,1.02));ji(m,(-.12,.52),(-.03,1.08))
    def look(m): helm(m,GOLD,STEEL);plume(m,.01,1.0,G);beard(m,12,.06,.014)
    def after(m):
        scales(m,.79,8,t=(.45,.9));plates(m,None);shoulder(m,None,STEEL);belt(m,OCHRE);bow(m,-.07,.53,'D',1.4,1.4);P=[(.24,1.0,.3),(.315,.9,.9),(.31,.79,1.2),(.29,.7,1.2),(.31,.61,1.2),(.315,.5,.9),(.24,.4,.3)];m.b(P,.024,.95,(.0,.15),0,col=OCHRE);ln(m.s,[(*m(.24,1.0),.8),(*m(.24,.4),.8)],3,(.0,.2),.85);sleeve(m,[(.05,.79,.08),(.17,.7,.1),(.285,.7,.12)],.06,.5)
    return man(7561,G,OCHRE,.8,1.12,h=790,back=back,look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.92)
@hero
def niumowang(f): # the Bull King: two great horns, a hide of black, the iron staff; everything broad
    K=(40,52,60)
    def look(m):
        m.head(.018,.885,.062,False)
        for q in (-1,1): m.b([(.018+q*.045,.925,.9),(.018+q*.13,.95,1),(.018+q*.165,1.02,.7),(.018+q*.13,1.09,.05)],.042,.95,(.0,.25),0,col=(150,176,190))
        cheek(m,(70,84,120),.8);beard(m,44,.1,.026,.014);m.b([(-.04,.94,.7),(.02,.955,1),(.07,.94,.7)],.02,.95,(.0,.3),0,col=GOLD)
    def after(m): scales(m,.77,7,per=11,t=(.6,.95));plates(m,GOLD,4);shoulder(m,DARK,GOLD);belt(m,RED);bow(m,-.08,.53,'R',1.5,1.5);a,b,v,n=shaft(m,-.4,.3,.42,.9,30);[ln(m.s,[(*(e+v*q-n*17),1),(*(e+v*q+n*17),1)],13,0,.9) for e,w in ((a,1),(b,-1)) for q in (w*10,w*30)];sleeve(m,[(.06,.79,.1),(.15,.68,.13),(.22,.73,.14)],.06,.6)
    return man(7571,K,RED,.95,1.46,h=790,back=flying('niumowang'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.95,headz=.062)
@hero
def baiyutang(f): # 錦毛鼠: white from head to foot, a pale silk scarf in the wind, the blade behind him: he is at his ease and knows it
    def back(m): x,y=m(-.02,.80);silk(m.s,[(x+10,y),(x-120,y-30),(x-260,y+40),(x-370,y-50),(x-420,y-190),(x-330,y-330),(x-400,y-400)],74.,(196,168,120),7,1.2,.5,ph0=.25)
    def look(m): m.head(.018,.89,.05,True);m.b([(-.03,.925,.7),(.012,.94,1),(.06,.922,.6)],.017,.95,(.0,.3),0,col=BLUE_);m.b([(-.03,.925,.6),(-.14,.95,1),(-.26,.88,.05)],.018,.9,(.0,.6),0,.05,col=BLUE_);strands(m,5,-.03,.88,.3,.18,.016)
    def after(m):
        belt(m,BLUE_);bow(m,-.07,.53,'D',1.4,1.4);tassel(m.s,*m(.06,.52),110,16,-.3,'R');a,b,v,n=shaft(m,.235,.62,.29,.7,15);steel(m,[tuple(b-n*9),tuple(b+v*60-n*14),tuple(b+v*190-n*12),tuple(b+v*250-n*34),tuple(b+v*200+n*10),tuple(b+v*70+n*10),tuple(b+n*7)],.35,[(tuple(b+n*8),.5),(tuple(b+v*110+n*10),1),(tuple(b+v*250-n*30),.1)]);ln(m.s,[(*(b-n*20),1),(*(b+n*20),1)],9,0,.95);sleeve(m,[(.05,.79,.08),(.15,.67,.1),(.235,.625,.13)],.07,.25)
    return man(7581,(212,206,196),BLUE_,.4,1.0,h=800,back=back,look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.95,headz=.05)
@hero
def zhangliao(f): # iron-dark mail over ink blue, a cheek guard, the great moon-bladed halberd low: he shouts his own name and the way opens
    N=(110,62,28)
    def look(m): helm(m,STEEL);plume(m,.01,1.0,N);m.b([(-.02,.905,.8),(-.03,.86,1),(.0,.825,.5)],.04,.95,(.0,.2),0,col=STEEL);beard(m,18,.08,.016)
    def after(m):
        s=m.s;scales(m,.79,9,per=10,t=(.6,.95));plates(m,None);shoulder(m,DARK,STEEL);belt(m,RED);bow(m,-.07,.53,'R',1.4,1.4);a,b,v,n=shaft(m,-.38,.36,.42,.86,18);steel(m,[tuple(b-n*4),tuple(b+v*34-n*16),tuple(b+v*124),tuple(b+v*34+n*16),tuple(b+n*4)],.6,[(tuple(b+v*34+n*15),1),(tuple(b+v*124),.1)])
        for q in (-1,1): c=b+v*4+n*q*46;steel(m,[tuple(c-v*62+n*q*2),tuple(c-v*24+n*q*20),tuple(c+v*24+n*q*20),tuple(c+v*62+n*q*2),tuple(c+v*24+n*q*4),tuple(c-v*24+n*q*4)],.6,[(tuple(c-v*50+n*q*8),.2),(tuple(c+n*q*20),1),(tuple(c+v*50+n*q*8),.2)]);ln(s,[(*(b+v*10+n*q*10),1),(*(b+v*10+n*q*48),1)],8,0,.9);ln(s,[(*(b-v*8+n*q*10),1),(*(b-v*8+n*q*48),1)],8,0,.9)
        tassel(s,*(b-v*30),80,22,-.7,'R');sleeve(m,[(.05,.79,.08),(.14,.68,.11),(.222,.7,.12)],.06,.6)
    return man(7591,N,RED,.85,1.18,h=790,back=flying('zhangliao'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.92)
@hero
def yangzaixing(f): # all in white, and what one sees first in the snow is the red upon his spear
    def look(m): helm(m,RED,STEEL);plume(m,.01,1.0,RED,4)
    def after(m): scales(m,.79,8,t=(.25,.55));plates(m,RED,4);shoulder(m,None,STEEL);belt(m,RED);bow(m,-.07,.53,'R',1.5,1.5);a,b,v,n=spear(m,-.3,.98,.46,.52,16,130,19);tassel(m.s,*(b-v*10),130,34,-.9,'R');sleeve(m,[(.05,.79,.08),(.13,.69,.1),(.2,.665,.12)],.06,.3)
    return man(7601,(222,216,210),RED,.35,1.08,h=810,back=flying('yangzaixing'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.92)
@hero
def yangzhi(f): # 青面獸: the blue mark over half his face, a hat of felt with a red tuft, the sword of his fathers held out for sale
    C_=(58,74,96)
    def look(m):
        m.head(.018,.89,.054,False);s=m.s;c=m(.04,.888);z=.054*m.h;q=blur(s.warp(disc(s,c[0]+z*.05,c[1]-z*.05,z*.72),z*.2,z*.7),2);s.lift(q*.9);tint(s,q,(128,92,34),1.);felt(m,(196,202,204),DARK);beard(m,14,.05,.018)
    def after(m):
        m.b([(.05,.83,.7),(-.02,.74,1),(-.09,.64,.6)],.017,.95,(.0,.3),0,col=DARK);belt(m,OCHRE);bow(m,-.07,.53,'D',1.4,1.4);a,b,v,n=shaft(m,.14,.62,.225,.68,15);steel(m,[tuple(b-n*9),tuple(b+v*50-n*15),tuple(b+v*220-n*15),tuple(b+v*285-n*32),tuple(b+v*236+n*10),tuple(b+v*60+n*11),tuple(b+n*7)],.3,[(tuple(b+n*8),.5),(tuple(b+v*130+n*11),1),(tuple(b+v*285-n*28),.1)]);ln(m.s,[(*(b-n*21),1),(*(b+n*21),1)],10,0,.95);m.b([(.205,.655,.8),(.17,.6,1),(.18,.54,.05)],.014,.95,(.0,.5),0,col=RED)
        sleeve(m,[(.05,.79,.08),(.13,.67,.11),(.195,.655,.12)],.06,.5)
    return man(7611,C_,OCHRE,.85,1.2,h=790,back=flying('yangzhi'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.88,headz=.054)
@hero
def yanqing(f): # slight, a flower at his temple, the little crossbow; the pedlar's drum hangs at his belt
    C_=(70,150,196)
    def look(m):
        m.head(.018,.89,.049,True);m.b([(-.03,.925,.7),(.012,.94,1),(.06,.922,.6)],.02,.95,(.0,.3),0,col=DARK);strands(m,4,-.03,.88,.24,.14,.015);s=m.s
        for k in range(5): a=k*1.2566+.3;m.b([(-.022+np.cos(a)*.006,.925+np.sin(a)*.006,.6),(-.022+np.cos(a)*.022,.925+np.sin(a)*.022,1.1),(-.022+np.cos(a)*.03,.925+np.sin(a)*.03,.3)],.022,.95,(.0,.2),0,col=RED)
    def after(m):
        s=m.s;belt(m,DARK);bow(m,-.07,.53,'D',1.4,1.4);a,b,v,n=shaft(m,.12,.655,.36,.745,20);c=b-v*18
        ln(s,[(*(c+n*78-v*44),.3),(*(c+n*46-v*8),.9),(*c,1.2),(*(c-n*46-v*8),.9),(*(c-n*78-v*44),.3)],13,(.0,.2),.95);ln(s,[(*(c+n*78-v*44),.8),(*(c-v*74),.8),(*(c-n*78-v*44),.8)],3,0,.8);ln(s,[(*(c-v*74),1),(*(b+v*34),.6)],5,0,.95)
        x,y=m(-.02,.44);ln(s,[(x,y-46,.8),(x,y+50,.8)],7,0,.9);q=blur(disc(s,x,y-6,24),1.2);s.lift(q);tint(s,q,RED,1.);s.lay(q*.08);[ln(s,[(x+d*24,y-6,.8),(x+d*44,y+14,.5)],4,0,.9) for d in (-1,1)];[s.lay(blur(disc(s,x+d*45,y+17,6),1)*.95) for d in (-1,1)]
        sleeve(m,[(.05,.79,.08),(.13,.69,.09),(.2,.675,.11)],.06,.4)
    return man(7621,C_,DARK,.6,.94,h=790,back=flying('yanqing'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.85,headz=.049)
@hero
def zhangqing(f): # 沒羽箭: moss green, the brocade bag at his belt, one arm thrown back, and the stones already on their way
    C_=(74,118,92)
    def look(m): m.head(.018,.89,.05,True);m.b([(-.03,.925,.7),(.012,.945,1),(.06,.925,.6)],.024,.95,(.0,.3),0,col=RED);m.b([(-.03,.925,.6),(-.12,.95,1),(-.2,.9,.05)],.018,.9,(.0,.6),0,.05,col=RED);strands(m,4,-.03,.88,.22,.14,.015)
    def after(m):
        s=m.s;scales(m,.79,8,t=(.4,.8));plates(m,None,4);shoulder(m,None,GOLD);belt(m,GOLD);bow(m,-.07,.53,'D',1.4,1.4);x,y=m(.055,.45);q=roll(s,[(x-26,y-40),(x+26,y-40),(x+42,y+14),(x+24,y+44),(x-24,y+44),(x-42,y+14)],5);s.lift(q);tint(s,q,RED,.95);s.lay(q*(.05+.5*s.fbm(30,4)));m.b([((x-m(0,0)[0])/m.h-.03,.487,.8),((x-m(0,0)[0])/m.h+.03,.487,.8)],.013,.95,0,0,col=GOLD)
        spear(m,-.34,.08,-.17,.99,14,110,16);sleeve(m,[(.05,.79,.08),(.16,.74,.1),(.265,.79,.11)],.06,.5)
        for u,v,z in ((.35,.835,15),(.45,.87,13),(.53,.855,11)): c=m(u,v);q=blur(s.warp(disc(s,*c,z),z*.14,z),1);s.lift(q);s.lay(q*(.55+.5*step(-z,z,s.Y-c[1])));ln(s,[(c[0]-z*6,c[1]+z*1.6,.05),(c[0]-z*3,c[1]+z*.7,.6),(c[0]-z*1.2,c[1],1)],z*.9,(.7,.1),.35)
    return man(7631,C_,GOLD,.75,1.06,h=790,back=flying('zhangqing'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.86)
@hero
def honghaier(f): # the Red Boy: small, barefoot, an apron worked with gold, the spear with a head of flame, and fire behind him for a cloak
    FL=(28,84,214)
    def look(m):
        s=m.s;m.head(.018,.86,.082,False);c=m(.0,.962);z=.05*m.h;q=blur(s.warp(disc(s,*c,z),z*.12,z*.8),1.1);s.lift(q);s.lay(q*.93);m.b([(-.04,.93,.8),(.0,.925,1),(.04,.932,.7)],.02,.95,(.0,.3),0,col=GOLD);m.b([(.0,.99,.8),(-.05,1.06,1),(-.13,1.04,.05)],.018,.95,(.0,.5),0,col=RED)
    def after(m):
        s=m.s;m.b([(-.075,.6,.7),(.0,.615,1),(.085,.6,.7)],.026,.95,(.0,.2),0,col=GOLD);belt(m,GOLD);bow(m,-.07,.53,'R',1.5,1.5);[m.b([(-.08+.012*i,.36-.05*i,.4),(.0,.345-.05*i,1),(.09-.01*i,.36-.05*i,.4)],.011,.95,(.0,.4),0,col=GOLD) for i in range(3)]
        a,b,v,n=shaft(m,-.36,.24,.4,.86,17);p=[tuple(b+v*x+n*y) for x,y in ((-6,-8),(26,-24),(62,-14),(94,-34),(112,-8),(166,-10),(120,10),(88,22),(66,12),(30,26),(-6,8))];q=roll(s,p,2);s.lift(q);tint(s,q,FL,1.);s.lay(q*.06);tassel(s,*(b-v*6),84,24,-.7,'R');sleeve(m,[(.05,.76,.08),(.14,.665,.1),(.21,.69,.11)],.06,.35)
    return man(7641,(44,46,186),GOLD,.8,1.02,h=640,back=flying('honghaier'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.8,headz=.08)
def lady(m,col=None): # the hair up, two pins, the long hair down her back
    m.head(.014,.892,.047,False);strands(m,9,-.03,.91,.5,.2,.024);bun(m,0,.89);[m.b([(-.03,.955,.8),(-.03+q*.055,.985+abs(q)*.012,1),(-.03+q*.085,.985,.3)],.009,.95,0,0,col=col or GOLD) for q in (-1,1)]
@hero
def baisuzhen(f): # Lady White: white upon white, a sash of pale green, two swords, and the river standing up behind her
    J=(170,190,140)
    def back(m): x,y=m(-.02,.80);silk(m.s,[(x+10,y),(x-110,y+10),(x-250,y-70),(x-330,y-200),(x-240,y-320),(x-90,y-370),(x+60,y-340)],62.,(236,230,220),11,1.4,.2,ph0=.3);silk(m.s,[(x,y+40),(x-140,y+110),(x-280,y+90),(x-400,y+190)],44.,J,12,1.,.5,ph0=.6)
    def look(m): lady(m);m.b([(.03,.955,.7),(.045,.975,1),(.04,.99,.2)],.014,.95,(.0,.2),0,col=RED)
    def after(m):
        s=m.s;m.b([(-.03,.84,.6),(.03,.76,1),(.075,.68,.4)],.014,.8,(.0,.4),0,col=J);belt(m,J);bow(m,-.06,.53,'D',1.5,1.5)
        for p,q in (((.2,.665),(.29,.73)),((.1,.62),(.02,.565))): a,b,v,n=shaft(m,*p,*q,12);steel(m,[tuple(b-n*8),tuple(b+v*190-n*5),tuple(b+v*226),tuple(b+v*190+n*5),tuple(b+n*8)],.3,[(tuple(b),.5),(tuple(b+v*110),1),(tuple(b+v*220),.1)]);ln(s,[(*(b-n*17),1),(*(b+n*17),1)],9,0,.95)
        sleeve(m,[(.05,.79,.07),(.13,.68,.1),(.205,.67,.15)],.08,.2)
    return man(7651,(222,216,206),J,.28,.94,h=800,female=True,back=back,look=look,after=after,sword=False,tail=False,ribbon_=False,headz=.047)
@hero
def xiaoqing(f): # Little Green, who never could wait: the sword already up
    G=(112,150,52)
    def back(m): x,y=m(-.02,.80);silk(m.s,[(x+10,y),(x-120,y-40),(x-260,y+20),(x-370,y-60),(x-450,y-190)],58.,(96,140,44),13,1.3,.5,ph0=.2)
    def look(m): m.head(.014,.892,.047,False);strands(m,7,-.03,.91,.4,.18,.022);[ (lambda c,z:(m.s.lift(blur(disc(m.s,*c,z),1)),m.s.lay(blur(disc(m.s,*c,z),1)*.93)))(m(u,.955),.026*m.h) for u in (-.04,.04)];[m.b([(u-.02,.935,.8),(u+.02,.93,.8)],.013,.95,0,0,col=RED) for u in (-.04,.045)]
    def after(m):
        belt(m,DARK);bow(m,-.06,.53,'D',1.5,1.5);a,b,v,n=shaft(m,.215,.745,.27,.83,12);steel(m,[tuple(b-n*8),tuple(b+v*190-n*5),tuple(b+v*226),tuple(b+v*190+n*5),tuple(b+n*8)],.3,[(tuple(b),.5),(tuple(b+v*110),1),(tuple(b+v*220),.1)]);ln(m.s,[(*(b-n*17),1),(*(b+n*17),1)],9,0,.95);tassel(m.s,*a,70,15,.4,'R');sleeve(m,[(.05,.79,.07),(.14,.7,.1),(.215,.745,.12)],.07,.35)
    return man(7661,G,DARK,.65,.88,h=770,female=True,back=back,look=look,after=after,sword=False,tail=False,ribbon_=False,headz=.047)
@hero
def fahai(f): # the monk on the hill: a robe of ochre, the red mantle, the dragon-headed staff, the bowl
    Y=(66,150,206)
    def look(m):
        s=m.s;c=m(.018,.89);z=.052*m.h;q=blur(s.warp(disc(s,*c,z),z*.06,z),1.2);s.lift(q);tint(s,q,SKIN,.95);s.lay(q*(.04+.3*step(z*.5,-z,s.X-c[0])));r=s.r
        m.b([(-.006,.895,.7),(-.012,.885,1),(-.004,.87,.6)],.011,.6,(.0,.2),0,0);m.b([(-.03,.925,.2),(.015,.936,1),(.055,.915,.1)],.012,.22,(.2,.9),0,0);m.b([(.052,.90,.4),(.068,.905,1),(.076,.898,.3)],.008,.8,(.0,.3),0,0);m.b([(.06,.878,.4),(.074,.872,1),(.066,.862,.4)],.008,.3,0,0,0)
        for i in range(22): u=.052+r.normal(0,.012);l=r.uniform(.05,.12);m.b([(u,.86,.4),(u+.008,.86-l*.5,1),(u+r.normal(0,.012),.86-l,.05)],.006,r.uniform(.35,.75),(.0,.4),0,0)
    def after(m):
        s=m.s;P=[m(*q) for q in ((-.085,.835),(-.03,.85),(.0,.80),(.045,.70),(.085,.58),(.105,.44),(.09,.40),(.02,.375),(-.07,.30),(-.15,.27),(-.145,.42),(-.12,.6),(-.115,.74))];q=blur(roll(s,P,9),1.6);c=s.fbm(90,5);s.lift(q*.92);tint(s,q*(.72+.4*c),(44,46,168),.95);s.lay(q*(.02+.55*c*step(110,-110,s.X-m(0,0)[0])))
        for k in (.0,.22,.45,.7): m.b([(-.06+k*.03,.82-k*.05,.2),(-.05+k*.09,.62-k*.06,1),(-.09+k*.19,.40-k*.02,.7),(-.13+k*.2,.31+k*.05,.05)],.012,.5,(.1,.9),0,0)
        m.b([(-.03,.85,.7),(.0,.80,1),(.045,.70,1),(.085,.58,1),(.105,.44,.8),(.09,.40,.3)],.016,.95,(.0,.3),0,col=GOLD);m.b([(.09,.40,.4),(.02,.375,1),(-.07,.30,1),(-.15,.27,.3)],.013,.95,(.0,.4),0,col=GOLD)
        c=m(.02,.735);t=np.linspace(0,6.3,16);ln(s,[(c[0]+np.cos(k)*13,c[1]+np.sin(k)*13,1) for k in t],7,0,.0);q=blur(disc(s,*c,13)-disc(s,*c,7),1);tint(s,np.clip(q,0,1),GOLD,1.)
        a,b,v,n=shaft(m,.29,.0,.29,.94,19);c=b+v*44;ln(s,[(*b,1),(*(b+v*30-n*30),1),(*(b+v*84-n*34),1),(*(b+v*118),.9),(*(b+v*84+n*34),1),(*(b+v*34+n*30),1),(*(b+v*6),.8)],15,(.0,.2),.95);m.b([(.262,.95,.7),(.32,.95,.7)],.018,.95,0,0,col=GOLD)
        for d in (-1,1): t=np.linspace(0,6.3,14);x,y=c[0]+d*34,c[1]+34;ln(s,[(x+np.cos(k)*17,y+np.sin(k)*17,.8) for k in t],5,0,.9)
        sleeve(m,[(.05,.79,.08),(.16,.69,.11),(.276,.64,.14)],.06,.35)
    return man(7671,Y,RED,.55,1.14,h=800,look=look,after=after,sword=False,tail=False,ribbon_=False,headz=.05)
@hero
def guanyin(f): # white, a veil from the crown, the vase and the willow; the ring behind her is only light
    def back(m):
        s=m.s;c=m(.014,.9);d=np.hypot(s.X-c[0],s.Y-c[1]);z=.165*m.h;q=np.exp(-((d-z)/7)**2)*(.6+.6*s.fbm(90,4));tint(s,np.clip(q,0,1),(120,196,232),1.);g=np.clip(1-d/z,0,1)**.5*(d<z);tint(s,blur(g,6)*.35,(200,232,246),1.);x,y=m(-.02,.80);silk(s,[(x+10,y),(x-120,y+60),(x-250,y+20),(x-350,y+110),(x-470,y+60)],50.,(236,232,224),17,1.2,.2,ph0=.4)
    def look(m):
        s=m.s;m.head(.014,.892,.047,False);P=[m(*q) for q in ((.03,.965),(-.03,.985),(-.075,.93),(-.1,.8),(-.13,.6),(-.08,.58),(-.04,.76),(-.025,.88))];q=roll(s,P,5);s.lift(q);tint(s,q,(228,226,220),1.);s.lay(q*(.05+.35*s.fbm(60,4)*step(30,-60,s.X-m(-.05,0)[0])));[m.b([(.012+k*.02,.95,.8),(.012+k*.028,.985-abs(k)*.01,1),(.012+k*.03,1.01-abs(k)*.018,.1)],.014,.95,(.0,.2),0,col=GOLD) for k in (-1,0,1)];m.b([(-.02,.948,.7),(.05,.945,.7)],.013,.95,0,0,col=GOLD)
    def after(m):
        s=m.s;[m.b([(-.03+i*.01,.80-i*.035,.5),(.02,.765-i*.05,1),(.065-i*.004,.795-i*.03,.5)],.008,.95,(.0,.2),0,col=GOLD) for i in range(2)];belt(m,GOLD);bow(m,-.06,.53,'D',1.5,1.5);x,y=m(.235,.71)
        q=roll(s,[(x-9,y-52),(x+9,y-52),(x+8,y-34),(x+24,y-8),(x+18,y+20),(x-18,y+20),(x-24,y-8),(x-8,y-34)],2);s.lift(q);tint(s,q,(206,214,190),1.);s.lay(q*(.06+.4*step(20,-20,s.X-x)))
        for k,(dx,dy) in enumerate(((70,-120),(100,-70),(30,-150),(110,-30))): ln(s,[(x,y-52,.6),(x+dx*.5,y-52+dy*.8,1),(x+dx,y-52+dy*.55,.1)],4,(.0,.3),.8);[ln(s,[(x+dx*t,y-52+dy*(1.9*t-1.35*t*t),.3),(x+dx*t+8,y-52+dy*(1.9*t-1.35*t*t)+12,1),(x+dx*t+9,y-52+dy*(1.9*t-1.35*t*t)+26,.05)],6,(.0,.3),.62) for t in (.35,.5,.65,.8,.95)]
        sleeve(m,[(.05,.79,.07),(.14,.69,.1),(.215,.67,.15)],.07,.18)
    return man(7681,(224,220,212),GOLD,.24,.94,h=800,female=True,back=back,look=look,after=after,sword=False,tail=False,ribbon_=False,headz=.047)
@hero
def huangfeihu(f): # the prince who rode out through five passes: old gold and dark purple, a tiger's skin at the shoulder
    P_=(70,40,72)
    def look(m): helm(m,GOLD,STEEL);plume(m,.01,1.0,OCHRE);beard(m,20,.09,.017)
    def after(m): scales(m,.79,8,t=(.5,.9));plates(m,GOLD,5);shoulder(m,OCHRE,GOLD);[m.b([(-.1+i*.03,.83-i*.006,.2),(-.095+i*.03,.79,1),(-.11+i*.03,.755,.1)],.012,.95,(.0,.2),0) for i in range(3)];belt(m,GOLD);bow(m,-.07,.53,'D',1.4,1.4);spear(m,-.36,.42,.46,.8,18,150,22);sleeve(m,[(.05,.79,.08),(.14,.68,.11),(.222,.68,.12)],.06,.55)
    return man(7691,P_,GOLD,.8,1.18,h=790,back=flying('huangfeihu'),look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.92)
@hero
def luzhishen(f): # the Flowery Monk: a belly, a string of great beads, a black robe open at the chest, sixty-two pounds of iron with a moon at one end
    K=(64,60,56)
    def look(m):
        s=m.s;c=m(.02,.885);z=.06*m.h;q=blur(s.warp(disc(s,*c,z),z*.06,z),1.2);s.lift(q);tint(s,q,SKIN,1.);s.lay(q*(.04+.35*step(z*.5,-z,s.X-c[0])));r=s.r
        m.b([(-.006,.895,.7),(-.012,.885,1),(-.004,.87,.6)],.011,.6,(.0,.2),0,0);m.b([(-.03,.925,.2),(.015,.936,1),(.055,.915,.1)],.012,.22,(.2,.9),0,0);m.b([(.052,.90,.4),(.068,.905,1),(.076,.898,.3)],.008,.8,(.0,.3),0,0);
        for i in range(70): g=r.uniform(-2.2,.1);u=.026+np.cos(g)*.036;v=.866+np.sin(g)*.036;l=r.uniform(.012,.034);m.b([(u,v,.9),(u+np.cos(g)*l,v+np.sin(g)*l,.05)],.01,r.uniform(.8,.97),(.0,.5),0)
    def after(m):
        s=m.s;P=[m(*q) for q in ((-.01,.82),(.05,.81),(.085,.74),(.08,.64),(.03,.6),(-.01,.7))];q=roll(s,P,6);s.lift(q);tint(s,q,SKIN,.95);s.lay(q*.1*s.fbm(40,4))
        for i in range(13): t=i/12*np.pi;c=m(.025+np.cos(t)*.082,.80-np.sin(t)*.15);z=13;q=blur(disc(s,*c,z),1);s.lift(q);tint(s,q,(40,64,120),.9);s.lay(q*(.35+.5*step(-z,z,s.Y-c[1])))
        belt(m,OCHRE);bow(m,-.08,.53,'D',1.5,1.5);a,b,v,n=shaft(m,-.34,.24,.4,.86,24);steel(m,[tuple(b-n*10),tuple(b+v*24-n*50),tuple(b+v*84-n*74),tuple(b+v*50-n*30),tuple(b+v*42),tuple(b+v*50+n*30),tuple(b+v*84+n*74),tuple(b+v*24+n*50),tuple(b+n*10)],.6,[(tuple(b+v*82-n*70),.2),(tuple(b+v*48),1),(tuple(b+v*82+n*70),.2)]);steel(m,[tuple(a-n*9),tuple(a-v*40-n*32),tuple(a-v*84-n*30),tuple(a-v*84+n*30),tuple(a-v*40+n*32),tuple(a+n*9)],.6,[(tuple(a-v*84-n*28),1),(tuple(a-v*84+n*28),1)]);sleeve(m,[(.07,.78,.1),(.16,.67,.13),(.225,.695,.14)],.06,.55)
    return man(7701,K,OCHRE,.8,1.46,h=780,look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.95,headz=.06)
@hero
def lvdongbin(f): # the immortal with the sword on his back: a square cap, a robe of pale moon-blue, the fly-whisk, and the wind under his sleeves
    M=(176,150,104)
    def back(m):
        x,y=m(-.02,.80);silk(m.s,[(x+10,y),(x-120,y-20),(x-260,y+50),(x-380,y-30),(x-440,y-170)],52.,(190,168,126),21,1.2,.35,ph0=.2);a,b,v,n=shaft(m,-.12,.84,-.18,.95,14);tassel(m.s,*b,90,16,-1.1,'R');ln(m.s,[(*(a+v*22-n*20),1),(*(a+v*22+n*20),1)],10,0,.95);ln(m.s,[(*a,1),(*m(.1,.52),1)],17,(.0,.2),.92)
    def look(m):
        m.head(.018,.89,.049,False);s=m.s;P=[m(*q) for q in ((-.035,.93),(-.045,.99),(.03,1.005),(.062,.985),(.06,.925))];q=roll(s,P,3);s.lift(q);tint(s,q,M,.9);s.lay(q*(.1+.5*s.fbm(40,4)));m.b([(-.04,.932,.8),(.062,.928,.8)],.013,.95,0,0,col=DARK);m.b([(-.04,.94,.7),(-.1,.9,1),(-.17,.9,.05)],.02,.9,(.0,.6),0,.05,col=DARK);beard(m,16,.11,.013)
    def after(m):
        belt(m,DARK);bow(m,-.07,.53,'D',1.4,1.4);tassel(m.s,*m(.05,.52),100,14,-.2,'R');a,b,v,n=shaft(m,.17,.66,.29,.8,12);r=m.s.r
        for i in range(34): u=r.normal(0,.02);l=r.uniform(.2,.3);m.b([(.292,.802,.8),(.345+u,.83+u*.4,1),(.375+u*1.4,.80-l*.45,.9),(.36+u*2.6,.80-l,.04)],.0075,r.uniform(.25,.6),(.0,.6),0,0)
        sleeve(m,[(.05,.79,.08),(.13,.69,.1),(.205,.695,.15)],.07,.3)
    return man(7711,M,DARK,.5,1.02,h=800,back=back,look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=1.0,headz=.049)
@hero
def tieguaili(f): # Iron-Crutch Li: black, lame, hair like a bush in a ring of gold, the crutch that floats, and a gourd with a thread of smoke going up from it
    B=(72,92,104)
    def back(m):
        s=m.s;x,y=m(-.17,.66)
        for dy,z in ((-26,30),(34,46)): q=blur(disc(s,x,y+dy,z),1.3);s.lift(q);tint(s,q,(44,112,186),1.);s.lay(q*(.05+.6*step(z*.9,-z,s.X-x+8)*s.fbm(40,3)))
        m.b([(-.2,.665,.8),(-.14,.665,.8)],.014,.95,0,0,col=RED);ln(s,[(x,y-56,1),(x+2,y-72,.8)],11,0,.95)
        for k,w in ((0,1.),(1,.7)): ln(s,[(x,y-76,.1),(x-40-k*20,y-150,.8),(x+20-k*10,y-240,1),(x-60-k*30,y-330,1.2),(x-10-k*60,y-430,.1)],26*w,(.3,1.),.3)
    def look(m):
        m.head(.022,.86,.056,False);cheek(m,(70,92,130),.7);r=m.s.r
        for i in range(90): g=r.uniform(.5,4.3);l=r.uniform(.03,.085);u=.012+np.cos(g)*.045;v=.872+np.sin(g)*.045;m.b([(u,v,.9),(u+np.cos(g+r.normal(0,.4))*l*.6,v+np.sin(g)*l*.6,1),(u+np.cos(g+r.normal(0,.6))*l,v+np.sin(g)*l,.04)],.011,r.uniform(.75,.97),(.0,.6),0)
        m.b([(-.04,.895,.8),(.012,.915,1),(.07,.89,.7)],.015,.95,0,0,col=GOLD);beard(m,34,.08,.024)
    def after(m):
        belt(m,OCHRE);bow(m,-.08,.53,'D',1.5,1.5);[m.b([(x,.17,.8),(x+d,.11,1),(x+d*1.6,.045,.05)],.02,.75,(.2,.9),.2,.2) for x,d in ((-.13,-.02),(-.07,.01),(.0,-.01),(.07,.015),(.12,.02))];a,b,v,n=shaft(m,.27,.0,.235,.72,24);ln(m.s,[(*(b-n*50+v*12),.7),(*b,1.1),(*(b+n*54+v*10),.7)],24,(.0,.2),.95);sleeve(m,[(.06,.77,.09),(.14,.67,.11),(.232,.7,.12)],.06,.55)
    return man(7721,B,OCHRE,.85,1.12,h=740,back=back,look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.86,headz=.056)
@hero
def kongxuan(f): # five lights stand up behind him like a fan, green, yellow, red, white, black: he has not raised his hand
    G=(110,104,36)
    def back(m):
        s=m.s;r=s.r;o=np.array(m(-.03,.68))
        for i,c in enumerate(((60,52,46),(222,214,200),(40,44,196),(50,176,226),(92,150,44))): # five sweeps of a dry brush, black behind and green over his head
            a0=180-i*21-4;L=(400,450,490,500,470)[i]
            for j in range(9):
                g=np.radians(a0-10+j*2.5+r.normal(0,.8));l=L*r.uniform(.8,1.06);u=np.array([np.cos(g),-np.sin(g)]);n=np.array([-u[1],u[0]])*r.uniform(8,34);P=[(*(o+u*l*t+n*np.sin(t*np.pi*.9)),k) for t,k in ((.08,.15),(.35,.6),(.65,1.),(.86,1.),(1.,.12))];q=blur(ribbon(s,P,r.uniform(13,22)),1.8);d=np.clip(np.hypot(s.X-o[0],s.Y-o[1])/l,0,1);f=step(.3+.55*d,.75+.25*d,s.fbm(9,3)*.5+.75);tint(s,q*(.25+.6*d)*np.clip(f,0,1),c,.9);s.lay(q*.1*d)
            for j in (-1,1):
                g=np.radians(a0+j*6);e=o+np.array([np.cos(g),-np.sin(g)])*L*(.80 if j>0 else .87);z=17;q=blur(s.warp(disc(s,*e,z),3,30),1.6);s.lift(q*.85);tint(s,q,GOLD,.95);q=blur(disc(s,*e,z*.5),1.4);s.lay(q*.85)
    def look(m): helm(m,GOLD,STEEL);plume(m,.01,1.0,(48,50,190),4);beard(m,12,.07,.012)
    def after(m): scales(m,.79,9,per=10,t=(.5,.9));plates(m,GOLD,4);shoulder(m,None,GOLD);belt(m,GOLD);bow(m,-.07,.53,'D',1.4,1.4);a,b,v,n=shaft(m,.29,.0,.29,.78,18);steel(m,[tuple(b+v*x+n*y) for x,y in ((-6,-8),(40,-18),(120,-34),(190,-70),(178,-16),(136,20),(80,28),(30,18),(-6,8))],.6,[(tuple(b+v*x+n*y),k) for x,y,k in ((30,18,.6),(90,27,1),(156,4,.8),(188,-66,.1))]);tassel(m.s,b[0],b[1]+16,78,20,-.6,'R');sleeve(m,[(.05,.79,.08),(.16,.69,.1),(.276,.64,.12)],.06,.55)
    return man(7731,G,GOLD,.8,1.1,h=790,back=back,look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.92)
@hero
def bajie(f): # the pig: ears like fans, a snout, a belly under a black robe, the rake with nine teeth on his shoulder
    K=(66,62,60)
    def look(m):
        s=m.s;c=m(.02,.885);z=.064*m.h;q=blur(s.warp(disc(s,*c,z),z*.08,z),1.4);s.lift(q);tint(s,q,(120,128,168),.95);s.lay(q*(.12+.45*step(z*.6,-z,s.X-c[0])*s.fbm(40,3)))
        P=[m(*p) for p in ((.06,.9),(.105,.885),(.125,.87),(.122,.838),(.09,.84),(.05,.85))];q=roll(s,P,2);s.lift(q);tint(s,q,(128,136,186),1.);s.lay(q*.1);e=m(.121,.855);q=blur(s.warp(disc(s,*e,15),2,20),1);s.lift(q);tint(s,q,(104,108,164),1.);s.lay(q*.22);[s.lay(blur(disc(s,e[0]+3,e[1]+d*6,3.2),.8)*.9) for d in (-1,1)]
        P=[m(*p) for p in ((.01,.93),(-.04,.965),(-.11,.945),(-.15,.875),(-.12,.85),(-.06,.86),(-.01,.89))];q=roll(s,P,5);s.lift(q);tint(s,q,(104,110,150),1.);s.lay(q*(.12+.6*s.fbm(40,4)));m.b([(-.0,.915,.3),(-.06,.92,1),(-.12,.875,.1)],.013,.7,(.0,.5),0,0)
        m.b([(-.025,.935,.8),(.02,.95,1),(.075,.925,.7)],.017,.95,0,0,col=DARK);m.b([(.058,.902,.4),(.074,.908,1),(.086,.9,.3)],.008,.85,0,0,0)
    def after(m):
        s=m.s;P=[m(*q) for q in ((-.01,.8),(.06,.8),(.12,.7),(.125,.58),(.04,.565),(-.01,.68))];q=blur(roll(s,P,8),1.5);s.lift(q);tint(s,q,(150,164,206),.95);s.lay(q*.22*s.fbm(50,4));m.b([(.02,.61,.3),(.07,.595,1),(.12,.62,.2)],.01,.45,(.0,.5),0,0)
        belt(m,RED);bow(m,-.09,.52,'R',1.5,1.5);a,b,v,n=shaft(m,.33,.55,-.36,.96,20);ln(s,[(*(b-n*96),.8),(*(b+n*78),.8)],24,0,.95);[ln(s,[(*(b+n*(-92+i*21)),1),(*(b+n*(-92+i*21)+np.array([-10,30])),.9),(b[0]+n[0]*(-92+i*21)-4,b[1]+n[1]*(-92+i*21)+66,.08)],11,(.0,.1),.9) for i in range(9)];sleeve(m,[(.07,.78,.1),(.16,.66,.13),(.235,.62,.14)],.06,.6)
    return man(7741,K,RED,.85,1.6,h=740,look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.92,headz=.062)
@hero
def likui(f): # the Black Whirlwind: bare to the waist, two broad axes, a red cloth about his hair
    K=(52,58,74);S=(62,78,112)
    def axe(m,a,b,q):
        a,b,v,n=shaft(m,*a,*b,19);steel(m,[tuple(b-v*34+n*q*4),tuple(b-v*78+n*q*92),tuple(b-v*36+n*q*122),tuple(b+v*16+n*q*124),tuple(b+v*60+n*q*98),tuple(b+v*18+n*q*4)],.6,[(tuple(b-v*76+n*q*92),.4),(tuple(b-v*10+n*q*123),1),(tuple(b+v*58+n*q*98),.3)])
    def look(m):
        m.head(.02,.885,.06,False);cheek(m,S,1.);r=m.s.r
        for i in range(80): g=r.uniform(-2.5,.15);u=.026+np.cos(g)*.036;v=.866+np.sin(g)*.036;l=r.uniform(.018,.05);m.b([(u,v,.9),(u+np.cos(g)*l,v+np.sin(g)*l,.05)],.012,r.uniform(.85,.98),(.0,.5),0)
        m.b([(-.04,.92,.8),(.01,.945,1),(.072,.92,.7)],.028,.95,(.0,.3),0,col=RED);m.b([(-.04,.925,.6),(-.12,.96,1),(-.18,.9,.05)],.022,.9,(.0,.6),0,.05,col=RED)
    def after(m):
        s=m.s;P=[m(*q) for q in ((-.1,.82),(-.04,.85),(.03,.845),(.1,.815),(.135,.745),(.115,.65),(.1,.555),(-.075,.555),(-.095,.65),(-.125,.74))];m.b([(-.09,.79,.9),(-.165,.69,1),(-.13,.565,.75),(-.02,.5,.5)],.085,.55,(.0,.2),0,.05,col=S);q=blur(roll(s,P,8),1.6);s.lift(q);tint(s,q,S,1.);s.lay(q*(.06+.55*s.fbm(60,4)*step(70,-70,s.X-m(0,0)[0])));m.b([(.0,.76,.3),(.05,.735,1),(.11,.75,.3)],.012,.55,(.0,.5),0,0);m.b([(.03,.7,.4),(.035,.62,1),(.03,.575,.2)],.01,.45,(.0,.5),0,0);r=s.r
        for i in range(26): u,v=.05+r.normal(0,.025),.74+r.normal(0,.03);m.b([(u,v,.8),(u+r.normal(0,.008),v-.02,.1)],.006,.8,(.0,.4),0,0)
        belt(m,RED);bow(m,-.08,.53,'R',1.5,1.5);axe(m,(.05,.5),(-.31,.38),1);axe(m,(.2,.64),(.31,.95),-1)
        for C,w in (([(.09,.79),(.17,.68),(.222,.715)],.1),): m.b([(*p,k) for p,k in zip(C,(1,1,.6))],w*.72,.1,0,.0,col=S);m.b([(.12,.77,.2),(.185,.665,1),(.23,.7,.2)],.012,.7,(.0,.5),0,0)
    return man(7751,K,RED,.9,1.4,h=780,look=look,after=after,sword=False,tail=False,ribbon_=False,sleeves=False,skirt=.8,headz=.06)
@hero
def songjiang(f): # short and dark, in a clerk's cap and the red coat of a chief he never quite wore easily: the banner behind him says what he wanted it to say
    C_=(38,40,132)
    def back(m):
        s=m.s;x,y0=m(-.19,.04)[0],m(0,.04)[1];y=m(0,1.12)[1];ln(s,[(x,y0,1),(x,y,.8)],14,(.0,.2),.92);P=[(x+4,y+16),(x-90,y+30),(x-210,y+6),(x-330,y+40),(x-310,y+130),(x-352,y+226),(x-220,y+200),(x-100,y+226),(x+4,y+206)];q=s.warp(poly(s,P),10,80);c=np.sin((x-s.X)/42+s.Y/150)*.5+.5;q=blur(q,1.4);s.lift(q);tint(s,q*(.6+.5*c),(66,170,214),.95);s.lay(q*(.02+.3*c*s.fbm(70,4)));[ln(s,[(x-60-i*82,y+40,.1),(x-70-i*82,y+120,1),(x-54-i*82,y+205,.1)],8,(.2,.9),.4) for i in range(4)];ln(s,[(x+14,y+8,1),(x-16,y+8,1)],10,0,.95)
    def look(m):
        m.head(.018,.89,.051,False);cheek(m,(84,110,150),.7);s=m.s;P=[m(*q) for q in ((-.045,.925),(-.05,.965),(-.03,1.0),(.03,.998),(.045,.96),(.066,.95),(.068,.925))];q=roll(s,P,4);s.lift(q);s.lay(q*(.75+.3*s.fbm(40,3)));[m.b([(-.04,.945+k*.012,.6),(-.11,.955+k*.03,1),(-.18,.94+k*.045,.3)],.013,.95,(.0,.2),0,0) for k in (-1,1)];beard(m,18,.075,.017)
    def after(m): m.b([(-.03,.84,.6),(.03,.76,1),(.08,.67,.4)],.018,.9,(.0,.3),0,col=GOLD);belt(m,GOLD);bow(m,-.07,.53,'D',1.4,1.4);[m.b([(-.1+i*.0,.2-i*.035,.4),(.0,.185-i*.035,1),(.13,.2-i*.035,.4)],.011,.95,(.0,.4),0,col=GOLD) for i in range(2)];a,b,v,n=shaft(m,.1,.615,.03,.575,13);steel(m,[tuple(b-n*8),tuple(b+v*190-n*5),tuple(b+v*222),tuple(b+v*190+n*5),tuple(b+n*8)],.2,[(tuple(b),.5),(tuple(b+v*110),1),(tuple(b+v*216),.1)]);sleeve(m,[(.05,.79,.08),(.13,.68,.11),(.2,.655,.15)],.06,.5)
    return man(7761,C_,GOLD,.8,1.14,h=720,back=back,look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=1.0,headz=.051)
@hero
def sunfuren(f): # Lady Sun, brought up among swords: rose and dark, a hair-crown of gold, a blade at her belt and one in her hand
    P_=(112,84,190)
    def back(m): x,y=m(-.02,.80);silk(m.s,[(x+10,y),(x-120,y-30),(x-260,y+30),(x-370,y-70),(x-420,y-210)],58.,(96,70,184),31,1.3,.4,ph0=.25)
    def look(m): lady(m);[m.b([(-.03+k*.02,.965,.7),(-.03+k*.034,1.0-abs(k)*.012,1),(-.03+k*.04,1.03-abs(k)*.02,.1)],.014,.95,(.0,.2),0,col=GOLD) for k in (-1,0,1)]
    def after(m):
        s=m.s;scales(m,.79,6,t=(.3,.6));m.b([(-.03,.84,.6),(.03,.76,1),(.075,.68,.4)],.014,.8,(.0,.4),0,col=GOLD);belt(m,GOLD);bow(m,-.06,.53,'D',1.5,1.5);scabbard(m,(.11,.585),(-.27,.42));a,b,v,n=shaft(m,.215,.70,.29,.76,12);steel(m,[tuple(b-n*8),tuple(b+v*180-n*5),tuple(b+v*216),tuple(b+v*180+n*5),tuple(b+n*8)],.3,[(tuple(b),.5),(tuple(b+v*110),1),(tuple(b+v*210),.1)]);ln(s,[(*(b-n*17),1),(*(b+n*17),1)],9,0,.95);tassel(s,*a,70,15,.4,'R');sleeve(m,[(.05,.79,.07),(.14,.69,.1),(.215,.70,.12)],.07,.35)
    return man(7771,P_,GOLD,.6,.92,h=790,female=True,back=back,look=look,after=after,sword=False,tail=False,ribbon_=False,headz=.047)
@hero
def zhaogongming(f): # the lord of all the world's money, before he was: black beard, iron cap, a black coat worked in gold, the steel whip, and the pearls that nobody could look at
    K=(58,52,50)
    def back(m):
        flying('zhaogongming')(m);s=m.s;o=m(.02,.86)
        for i in range(11): g=np.radians(12+i*15.5);R=.27*m.h;x,y=o[0]+np.cos(g)*R,o[1]-np.sin(g)*R*.92;z=15;q=np.exp(-(np.hypot(s.X-x,s.Y-y)/34)**2);tint(s,q*.75,((60,176,232),(120,160,70),(60,60,206),(214,176,120),(200,150,190))[i%5],.95);q=blur(disc(s,x,y,z),1.2);s.lift(q);tint(s,q,(226,238,244),1.);s.lay(q*(.05+.4*step(2,z,np.hypot(s.X-x+4,s.Y-y+5))))
    def look(m): helm(m,GOLD,DARK);beard(m,44,.11,.024);cheek(m,(80,100,140),.7)
    def after(m): scales(m,.79,8,t=(.6,.95));plates(m,GOLD,5);shoulder(m,None,GOLD);belt(m,GOLD);bow(m,-.08,.53,'D',1.5,1.5);iron(m,(.17,.6),(.36,.93),12,9);sleeve(m,[(.06,.79,.09),(.15,.67,.12),(.226,.695,.13)],.06,.55)
    return man(7781,K,GOLD,.9,1.3,h=780,back=back,look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.95,headz=.054)
@hero
def sidawang(f): # the king of Jindou with one horn: blue-grey hide, a long spear, and the pale ring that takes whatever you have
    B=(124,104,78)
    def look(m):
        s=m.s;c=m(.02,.885);z=.064*m.h;q=blur(s.warp(disc(s,*c,z),z*.08,z),1.4);s.lift(q);tint(s,q,(128,112,88),1.);s.lay(q*(.12+.5*step(z*.6,-z,s.X-c[0])*s.fbm(40,3)));P=[m(*p) for p in ((.055,.905),(.11,.88),(.13,.855),(.118,.828),(.07,.83),(.045,.85))];q=roll(s,P,3);s.lift(q);tint(s,q,(136,122,100),1.);s.lay(q*(.1+.2*s.fbm(30,3)));m.b([(.112,.85,.7),(.122,.858,.8)],.008,.95,0,0,0);m.b([(.055,.9,.4),(.072,.906,1),(.084,.896,.3)],.009,.9,0,0,0)
        m.b([(-.01,.915,.6),(-.05,.93,1),(-.1,.9,.05)],.026,.85,(.0,.4),0);m.b([(.035,.935,1.1),(.055,1.0,1),(.03,1.075,.6),(-.015,1.115,.04)],.045,.95,(.0,.2),0,col=(150,176,190));m.b([(-.03,.93,.7),(.02,.948,1),(.075,.928,.7)],.018,.95,0,0,col=GOLD);strands(m,6,-.03,.9,.2,.16,.02)
    def after(m):
        s=m.s;scales(m,.78,7,per=10,t=(.5,.9));plates(m,STEEL,4);shoulder(m,DARK,STEEL);belt(m,RED);bow(m,-.08,.53,'R',1.5,1.5);spear(m,-.36,.2,.3,1.0,17,140,20);sleeve(m,[(.06,.79,.1),(.14,.7,.12),(.2,.775,.13)],.06,.55)
        c=m(.4,.72);z=.07*m.h;d=np.hypot((s.X-c[0])*1.25,s.Y-c[1]);q=np.exp(-((d-z)/7.5)**2);g=np.exp(-((d-z)/30)**2);s.lift(np.clip(g*.8,0,1));tint(s,g*.35,(236,206,150),.9);s.lay(q*.22);ln(s,[(c[0]+np.cos(a)*(z+8)/1.25,c[1]+np.sin(a)*(z+8),.7) for a in np.linspace(.2,2.6,12)],4,(.1,.7),.8);ln(s,[(c[0]+np.cos(a)*(z-8)/1.25,c[1]+np.sin(a)*(z-8),.7) for a in np.linspace(3.4,6.,12)],4,(.1,.7),.7)
    return man(7791,B,RED,.8,1.42,h=790,look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=.92,headz=.062)
def fourswords(m): # hung in the air behind him, points down
    s=m.s
    for i,(u,v,l) in enumerate(((-.36,1.08,250),(-.25,1.17,280),(.24,1.17,280),(.35,1.08,250))):
        b=np.array(m(u,v),dtype=float);w=np.array([.06*(1 if u<0 else -1),1.]);w/=np.hypot(*w);n=np.array([-w[1],w[0]]);steel(m,[tuple(b-n*8),tuple(b+w*l*.86-n*6),tuple(b+w*l),tuple(b+w*l*.86+n*6),tuple(b+n*8)],.35,[(tuple(b),.4),(tuple(b+w*l*.5),1),(tuple(b+w*l*.98),.1)]);ln(s,[(*(b-n*20),1),(*(b+n*20),1)],9,0,.95);ln(s,[(*b,1),(*(b-w*44),1)],11,0,.95);tassel(s,*(b-w*44),50,12,.3,'R')
@hero
def tongtian(f): # the Master who turned nobody away: dark red and black, a high crown, four swords hanging behind him
    C_=(46,34,96)
    def look(m): m.head(.018,.89,.05,False);P=[m(*q) for q in ((-.04,.93),(-.046,.985),(-.028,1.03),(.01,1.05),(.045,1.02),(.056,.975),(.06,.925))];q=roll(m.s,P,3);m.s.lift(q);tint(m.s,q,GOLD,.95);m.s.lay(q*(.08+.4*m.s.fbm(40,3)));[m.b([(-.02+k*.028,.94,.3),(-.02+k*.026,.985,1),(-.012+k*.018,1.03,.3)],.006,.6,0,0,0) for k in range(3)];m.b([(-.085,.975,.8),(.1,.975,.8)],.009,.95,0,0,0);m.b([(-.045,.932,.8),(.066,.928,.8)],.013,.95,0,0,0);strands(m,8,-.03,.9,.34,.16,.02);beard(m,24,.13,.017)
    def after(m): s=m.s;[m.b([(-.03+i*.012,.845,.7),(.03+i*.012,.72,1),(.045+i*.012,.55,.8)],.016,.95,(.0,.2),0,col=c) for i,c in ((0,GOLD),(1.6,DARK))];belt(m,GOLD);bow(m,-.07,.53,'D',1.5,1.5);[m.b([(-.13,.2-i*.035,.4),(.0,.18-i*.035,1),(.14,.2-i*.035,.4)],.012,.95,(.0,.4),0,col=GOLD) for i in range(3)];sleeve(m,[(.05,.79,.08),(.14,.7,.12),(.215,.74,.19)],.07,.6)
    return man(7801,C_,GOLD,.85,1.16,h=800,back=fourswords,look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=1.1,headz=.05)
@hero
def laojun(f): # the old man who minds the furnace: white from brow to belt, a yellow robe, a fan of plantain leaf, and he has come for his ox
    Y=(96,178,220);WH=(228,232,232)
    def white(m,P,n,a,b,w=.0042):
        s=m.s;q=roll(s,[m(*p) for p in P],5);s.lift(q);tint(s,q,WH,1.);r=s.r
        for i in range(n): k=(i-(n-1)/2)/((n-1)/2);m.b([(a[0]+k*a[2],a[1],.15),((a[0]+b[0])/2+k*(a[2]+b[2]),(a[1]+b[1])/2,1),(b[0]+k*b[2]*.5+r.normal(0,.004),b[1]+r.uniform(-.015,.03),.05)],w,r.uniform(.3,.65),(.0,.4),0,0)
    def look(m):
        s=m.s;c=m(.018,.89);z=.052*m.h;q=blur(s.warp(disc(s,*c,z),z*.06,z),1.2);s.lift(q);tint(s,q,SKIN,.95);s.lay(q*(.04+.3*step(z*.5,-z,s.X-c[0])));white(m,[(-.045,.93),(.0,.955),(.03,.94),(.0,.90),(-.01,.86),(-.05,.82),(-.06,.88)],9,(-.01,.945,.02),(-.035,.82,.018));q=blur(disc(s,*m(-.005,.965),19),1.2);s.lift(q);tint(s,q,WH,1.);s.lay(q*.12);m.b([(-.05,.965,.8),(.045,.975,.8)],.009,.95,0,0,col=GOLD);m.b([(.052,.905,.6),(.075,.905,1),(.09,.885,.2)],.009,.3,0,0,0)
    def after(m):
        s=m.s;belt(m,DARK);bow(m,-.07,.53,'D',1.5,1.5);a,b,v,n=shaft(m,.22,.64,.27,.76,12);P=[tuple(b-n*6),tuple(b+v*30-n*58),tuple(b+v*110-n*78),tuple(b+v*190-n*40),tuple(b+v*214),tuple(b+v*190+n*40),tuple(b+v*110+n*78),tuple(b+v*30+n*58),tuple(b+n*6)];q=s.warp(roll(s,P,3),5,40);s.lift(q);tint(s,q,(64,140,104),.95);s.lay(q*(.05+.3*s.fbm(50,3)));ln(s,[(*b,1),(*(b+v*205),.1)],5,(.0,.3),.8);[ln(s,[(*(b+v*(20+i*24)),.8),(*(b+v*(52+i*28)+n*d*62),.1)],3,(.0,.5),.6) for i in range(5) for d in (-1,1)];sleeve(m,[(.05,.79,.08),(.14,.68,.11),(.212,.665,.17)],.07,.3)
        white(m,[(.036,.876),(.078,.874),(.102,.81),(.108,.72),(.09,.61),(.07,.555),(.052,.62),(.036,.74),(.03,.82)],17,(.057,.874,.012),(.072,.56,.024));m.b([(.05,.872,.7),(.09,.862,1),(.1,.82,.1)],.007,.45,(.0,.3),0,0)
    return man(7811,Y,DARK,.5,1.1,h=760,look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=1.05,headz=.05)
@hero
def huli(f): # the Tiger Strength Immortal: the court's own rain-maker in robes of state, and under the crown the stripes
    G=(52,120,196)
    def back(m):
        s=m.s;m.b([(*p,k) for p,k in zip(((-.1,.42),(-.24,.36),(-.36,.44),(-.4,.6),(-.33,.7)),(1,1,1,.9,.4))],.045,.9,(.0,.3),0,col=(60,130,206));[m.b([(u-.02,v,.3),(u,v+.012,1),(u+.02,v-.002,.3)],.014,.95,(.0,.3),0,0) for u,v in ((-.16,.395),(-.22,.37),(-.29,.385),(-.355,.44),(-.385,.51),(-.392,.58))]
    def look(m):
        s=m.s;c=m(.02,.885);z=.06*m.h;q=blur(s.warp(disc(s,*c,z),z*.08,z),1.3);s.lift(q);tint(s,q,(70,148,218),1.);s.lay(q*(.05+.3*step(z*.6,-z,s.X-c[0])));P=[m(*p) for p in ((.05,.89),(.09,.875),(.1,.855),(.085,.838),(.05,.84))];q=roll(s,P,3);s.lift(q);tint(s,q,(206,224,236),1.);m.b([(.088,.873,.8),(.102,.866,.6)],.012,.95,0,0,0);[m.b([(-.03+i*.004,.905-i*.017,.2),(-.005,.897-i*.017,1),(.012,.905-i*.018,.1)],.011,.95,(.0,.3),0,0) for i in range(4)];m.b([(.05,.902,.4),(.068,.91,1),(.08,.9,.3)],.009,.9,0,0,0);[m.b([(.08,.853-i*.006,.6),(.125,.856-i*.014,.05)],.004,.8,0,0,0) for i in range(3)];q=blur(disc(s,*m(-.03,.935),17),1.2);s.lift(q);tint(s,q,(60,130,206),1.);s.lay(q*.15)
        P=[m(*q) for q in ((-.03,.93),(-.035,.99),(.0,1.02),(.04,1.015),(.062,.975),(.066,.925))];q=roll(s,P,3);s.lift(q);s.lay(q*(.7+.3*s.fbm(40,3)));m.b([(-.04,.932,.8),(.07,.928,.8)],.013,.95,0,0,col=GOLD)
    def after(m): s=m.s;[m.b([(-.03+i*.012,.845,.7),(.03+i*.012,.72,1),(.045+i*.012,.55,.8)],.016,.95,(.0,.2),0,col=c) for i,c in ((0,DARK),(1.6,GOLD))];belt(m,DARK);bow(m,-.07,.53,'D',1.5,1.5);a,b,v,n=shaft(m,.2,.64,.255,.76,12);steel(m,[tuple(b-n*8),tuple(b+v*180-n*5),tuple(b+v*216),tuple(b+v*180+n*5),tuple(b+n*8)],.3,[(tuple(b),.5),(tuple(b+v*110),1),(tuple(b+v*210),.1)]);ln(s,[(*(b-n*17),1),(*(b+n*17),1)],9,0,.95);sleeve(m,[(.05,.79,.09),(.13,.68,.12),(.2,.665,.17)],.07,.45)
    return man(7821,(56,44,120),DARK,.8,1.2,h=790,back=back,look=look,after=after,sword=False,tail=False,ribbon_=False,skirt=1.05,headz=.058)
MEN=('lvbu','guanyu','zhangfei','zhaoyun','nezha','xingzhe','qinqiong','yuchi','dianwei','machao','yuefei','wusong','linchong','erlang','huangzhong','sunce','taishici','niumowang','baiyutang','zhangliao','yangzaixing','yangzhi','yanqing','zhangqing','honghaier','baisuzhen','xiaoqing','fahai','guanyin','huangfeihu','luzhishen','lvdongbin','tieguaili','kongxuan','bajie','likui','songjiang','sunfuren','zhaogongming','sidawang','tongtian','laojun','huli')
if __name__=='__main__':
    import hashlib,glob,re
    o=os.environ.get('INK_OUT','');o and os.makedirs(o,exist_ok=True);heroes.dashed=lambda s,n:None # no ring of ink behind these: the cloak has its place
    for n in MEN:
        if len(sys.argv)<2 or n in sys.argv[1:]: s=ALL[n](False);o and alpha(s,f'{o}/g-{n}.png',edge=False);save(s,f'{n}-m');print(n,flush=True)
    R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');z=hashlib.sha256();[z.update(open(f,'rb').read()) for f in sorted(glob.glob(R+'/public/ink/*.webp')) if 'veil' not in f];p=R+'/src/client/ink.ts';t=open(p).read();open(p,'w').write(re.sub(r'INK = "\w+"',f'INK = "{z.hexdigest()[:8]}"',t))
