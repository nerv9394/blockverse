"""What the game shows of itself outside its own pages: the picture of a shared link (public/og.jpg), the cover for shops, the icons, and the loading page's landscape and name.
`python3 share.py [folder for the shop cover]`. The logo (owner 2026-12-24: 「logo 用甲」) is one inch square, 方寸, drawn in a single stroke, with hills and a sun in it."""
import pictures
from places import *
ZMX='/home/claude/google/fonts/ofl/zhimangxing/ZhiMangXing-Regular.ttf';YB='/home/claude/google/fonts/ofl/yujiboku/YujiBoku-Regular.ttf'
PAPER=np.array((236,242,244),F);PUB=__file__.rsplit('/',1)[0]+'/../../public/'
def flat(s): c,a=compose(s);return np.clip(c+PAPER*(1-a)[...,None],0,255).astype(np.uint8)
def size(o,w,h): return cv2.resize(o,(w,h),interpolation=cv2.INTER_AREA)
def cover():
    w=1500;pictures.W=w;s=Sheet(w,900,91);r=s.r
    y0=ridge(s,330,230,360);s.lay(hill(s,y0,.2,170,5));sun(s,900,float(y0[900])-26,74);s.lay(hill(s,ridge(s,430,170,280),.3,120,3,.6,0,.4))
    y=ridge(s,560,90,240,1,[(1060,270,120),(1190,180,90),(930,150,80)]);s.lay(hill(s,y,.62,120,2,.5,0,.5));mist(s,600,46,.95,-200,1700)
    y=ridge(s,640,36,200);s.lay(hill(s,y,.34,40,2)*step(300,620,s.X));mist(s,672,20,.9,-200,1700)
    pass
    water(s,700,890,0,w,40,.4);boat_m(s,700,770,74);boat_m(s,520,716,24)
    yy=ridge(s,800,24,160)+np.interp(np.arange(w),[0,930,1030,1130,1290,1500],[400,400,60,-80,-135,-170]);s.lift(blur(step(0,8,s.Y-yy[None,:]),2));s.lay(hill(s,yy.astype(F),.98,130,1.6,.6))
    kw_=dict(w=40,depth=7);sd=grow(lambda T:-4.*(T[:,1].min()<70)-np.mean(T[:,0]>1470)*6-np.mean(T[:,1]>430)*6+T[:,0].std()/90-(T[:,0].min()<1060)*2,1330,float(yy[1330])+8,520,-.12,**kw_);tp=arbor(s,1330,float(yy[1330])+8,520,-.12,0,'D',.97,5.6,40,7,cloudy=0,seed=sd);crown(s,tp,1700,7.5,'D',.85)
    walker(s,1150,float(yy[1150])+7,104,True,None,True)
    s.D*=1-.62*(1-step(60,620,s.X+(s.fbm(300,3)-.5)*160));birds(s,1000,150,6,11);end(s,.5,860,.2);return s
def veil():
    pictures.W=1120;s=Sheet(1120,1500,58);r=s.r;s.far=ridge(s,470,300,330);s.lay(hill(s,s.far,.2,180,5));s.lay(hill(s,ridge(s,620,210,260),.32,130,3,.6,0,.4))
    y=ridge(s,800,80,240,1,[(800,300,120),(960,190,90),(640,150,80)]);s.lay(hill(s,y,.62,130,2,.5,0,.5));mist(s,850,48,.95)
    y=ridge(s,900,40,200);s.lay(hill(s,y,.36,46,2)*(1-step(500,820,s.X)));mist(s,935,22,.9);water(s,970,1330,n=54,t=.42);boat_m(s,560,1110,112);boat_m(s,300,1000,34)
    yy=ridge(s,1330,30,160)+np.interp(np.arange(1120),[0,170,330,460,1120],[-130,-90,60,300,400]);s.lift(blur(step(0,8,s.Y-yy[None,:]),2));s.lay(hill(s,yy.astype(F),.97,130,1.6,.6));reeds(s,250,1330,200,20,.95);reeds(s,1010,1330,170,14,.6);birds(s,300,330,6,12)
    s.D*=1-step(1290,1470,s.Y+(s.fbm(230,4)-.5)*120);return s
def title(s,x,y,z,gap):
    for i,c in enumerate('方寸江湖'): m=glyph(s,ZMX,c,z,x,y+i*gap);s.lift(blur(m,9)*.8);s.lay(np.maximum(written(s,m,.2,1.,3),step(.45,.75,blur(m,1.2))*(.9+.1*s.grain)*(1-.55*step(.62,.8,s.tex(26,4)*.5+s.fbm(9,3,ax=6,ay=.8)*.5)*step(.3,.9,m))))
def frame(s,a,b,w,dry=(.0,.6)):
    c=26;P=[(a-20,a+8,.7),(a+90,a-6,1.05),((a+b)/2,a+4,.92),(b-c*2,a-4,1.),(b,a+10,1.12),(b+6,a+c*2,1.),(b-4,(a+b)/2,.86),(b+2,b-c*2,1.),(b-8,b,1.12),(b-c*3,b+4,.95),((a+b)/2,b-4,.8),(a+c*2,b+6,.8),(a+4,b-8,.95),(a-2,b-c*3,.8),(a+3,(a+b)/2+30,.6),(a-2,a+190,.2)];ln(s,P,w,dry,.99,water=.05,bleed=4)
def A():
    pictures.W=1024;s=Sheet(1024,1024,7);m=((s.X>170)&(s.X<862)&(s.Y>170)&(s.Y<862)).astype(F)
    y=ridge(s,650,26,260,1,[(380,300,130),(560,130,110)]);sun(s,600,430,112);s.R*=1-step(-2,3,s.Y-y[None,:]);s.lay(hill(s,y,.72,230,2,.5,0,.5)*m)
    y=ridge(s,770,34,240,1,[(715,190,120),(860,120,90)]);s.lift(blur(step(0,8,s.Y-y[None,:]),2)*m);s.lay(hill(s,y,.99,260,2,.5,0,.4)*m);mm=np.exp(-((s.Y-812-(s.fbm(260,4)-.5)*46)/30)**2)*m;s.D*=1-mm*.7
    frame(s,160,868,108);return s
def name():
    s=Sheet(1000,280,5)
    for i,c in enumerate('方寸江湖'):
        m=glyph(s,ZMX,c,225,130+i*245,140);s.lay(np.maximum(written(s,m,.2,1.,3),step(.45,.75,blur(m,1.2))*.96))
    return s
if __name__=='__main__':
    s=cover();title(s,185,130,235,186);seal(s,322,742,62,'武',YB);o=flat(s);cv2.imwrite(PUB+'og.jpg',size(o[14:802],1200,630),[cv2.IMWRITE_JPEG_QUALITY,88])
    if len(sys.argv)>1: cv2.imwrite(sys.argv[1]+'/cover.png',size(o[:830,50:1096],1260,1000));cv2.imwrite(sys.argv[1]+'/banner.png',o[:830])
    o=flat(A())
    for n,z in (('icon-512',512),('icon-192',192),('apple-touch-icon',180)): Image.fromarray(cv2.cvtColor(size(o,z,z),cv2.COLOR_BGR2RGB)).quantize(200).save(f'{PUB}icons/{n}.png')
    cv2.imwrite(PUB+'icons/favicon-64.png',size(o[72:956,72:956],64,64));cv2.imwrite((sys.argv+['/tmp'])[1]+'/logo.png',o)
    s=veil();c,a=compose(s);k=np.maximum(a,step(-2,3,s.Y-s.far[None,:]))*(1-step(.96,1,s.Y/s.h)) # the hills are not glass: the page's own paper lies under them, so a sun behind them is hidden
    e=step(0,.1,s.X/s.w+(s.fbm(150,5)-.5)*.1)*step(0,.1,1-s.X/s.w+(s.fbm(150,5)-.5)*.1);o=PAPER+(c+PAPER*(1-a)[...,None]-PAPER)*e[...,None]
    cv2.imwrite(PUB+'ink/veil.webp',size(np.dstack([np.clip(o,0,255),k*255]).astype(np.uint8),780,1045),[cv2.IMWRITE_WEBP_QUALITY,66]);print('crest where the sun rises',float(s.far[770:810].min()),float(s.far[720:860].max()))
    s=name();im=np.dstack([np.full((280,1000,3),26,np.uint8),(np.clip(s.D,0,1)*255).astype(np.uint8)]);cv2.imwrite(PUB+'../scripts/splash/name.webp',size(im,500,140),[cv2.IMWRITE_WEBP_QUALITY,50])
