"""The place where a watched fight stands (owner 2026-12-30, with a picture of a lake at evening: far rocks that sink into mist, a moon, still water): one lake, painted at dawn, by day, at dusk and by night.
The men stand on the water's edge at the foot of the picture, so the middle is kept pale and quiet, and the moon has the gap between the two names. The sun is always behind the hills. `python3 stage.py` -> public/ink/stage-<dawn|day|dusk|night>.webp"""
import os,sys
from ink import *
W,H,HZ=1200,900,610
SKY=dict( # above, below, far hills, near hills, their edge, mist; the page is pale at dawn and by day, dark at dusk and at night, and so is its lake
 day=((214,216,212),(236,240,242),(204,202,196),(172,166,156),(128,120,110),(246,248,248)),
 dawn=((214,204,196),(222,230,246),(206,192,198),(172,150,152),(132,110,110),(242,242,250)),
 dusk=((92,66,62),(118,120,190),(112,84,100),(76,54,60),(140,108,116),(148,124,150)),
 night=((74,54,38),(112,88,76),(98,76,64),(62,44,34),(120,98,82),(138,114,102)))
def hills(I,s,pts,col,edge,fade,seed,gr=.5):
    x=np.arange(W);y=np.interp(x,*zip(*pts)).astype(F);r=np.random.default_rng(seed);n=lambda k:(lambda z:z/z.std())(cv2.GaussianBlur(r.normal(0,1,(1,W)).astype(np.float32),(0,0),k)[0]);y=(y+n(14)*7+n(3)*1.8)[None,:]
    M=step(-1.4,1.4,s.Y-y);dep=np.clip((s.Y-y)/fade,0,1);cl=s.fbm(170,6,.62);f=s.fbm(5,2);a=M*np.clip(1.1-dep+(cl-.5)*.9*dep,0,1)*(1-step(HZ-60,HZ+2,s.Y+(cl-.5)*70));a=np.clip(a*(1-gr*.42*step(.52,.72,f*.6+cl*.5)*(.4+.6*dep)),0,1);I=I*(1-a[...,None])+np.array(col,F)*a[...,None]
    e=(np.exp(-((s.Y-y-2)/2.)**2)*step(.35,.7,s.fbm(140,3))*.6)[...,None];return I*(1-e)+np.array(edge,F)*e
def stage(k):
    up,lo,far,nr,edge,mist=SKY[k];s=Sheet(W,H,77);r=s.r;c=s.fbm(600,5);t=np.clip(s.Y/HZ+(c-.5)*.4,0,1)[...,None];I=np.array(up,F)*(1-t)+np.array(lo,F)*t
    if k=='night': x,y=600,215;d=np.hypot(s.X-x,s.Y-y);I=I+(np.array((214,214,210),F)-I)*(np.exp(-(d/120)**1.2)*.42)[...,None];m=blur(disc(s,x,y,44),1.2)[...,None];I=I*(1-m)+np.array((232,238,240),F)*m
    else: x,y=(640,392) if k=='day' else (600,440);col=dict(day=(150,196,238),dawn=(136,160,244),dusk=(96,122,238))[k];d=np.hypot(s.X-x,s.Y-y);I=I+(np.array((140,160,232) if k=='dusk' else (226,236,250),F)-I)*(np.exp(-(d/170)**1.3)*.6)[...,None];m=(blur(disc(s,x,y,52),1.4)*(.55 if k=='day' else .85)*(1-step(y-8,y+22,s.Y)))[...,None];I=I*(1-m)+np.array(col,F)*m
    I=hills(I,s,[(0,400),(240,440),(420,372),(560,430),(660,396),(780,452),(980,360),(1200,430)],far,far,250,1,.3)
    I=hills(I,s,[(0,170),(70,150),(130,230),(190,214),(270,360),(350,400),(450,520),(620,590),(1200,720)],nr,edge,330,2);I=hills(I,s,[(0,760),(780,610),(900,480),(980,430),(1040,462),(1110,330),(1160,290),(1200,310)],nr,edge,320,3)
    f=s.fbm(280,6,.6)*np.exp(-((s.Y-(HZ-50))/84)**2);I=I+(np.array(mist,F)-I)*np.clip(f*1.3,0,.94)[...,None]
    n=H-HZ;ref=I[np.maximum(2*HZ-np.arange(HZ,H),0)];yy,xx=np.mgrid[0:n,0:W].astype(np.float32);ref=cv2.remap(ref.astype(np.float32),xx+np.sin(yy/4.+np.sin(xx/90)*2)*(1+yy/26),yy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT);ref=cv2.GaussianBlur(ref,(0,0),3.4);u=np.clip(yy/n,0,1)[...,None];I[HZ:]=ref*(.74-.3*u)+np.array(mist,F)*(.26+.3*u)
    for _ in range(38): y=int(HZ+10+n*r.random()**1.3*.9);x=r.uniform(0,W);l=r.uniform(40,220);z=blur(ribbon(s,[(x-l,y,.1),(x,y,1),(x+l,y+r.normal(0,2),.1)],1.2+(y-HZ)/90),.6);I=I+(250-I)*(z*r.uniform(.1,.34)*(.45 if k in('dusk','night') else 1))[...,None]
    g=Sheet(W,H,5);birds(g,820,250,5,9);a,A=compose(g);I=I*(1-A[...,None]*.8)+a*.8;cv2.imwrite(os.path.join(os.path.dirname(os.path.abspath(__file__)),f'../../public/ink/stage-{k}.webp'),cv2.resize(np.clip(I,0,255).astype(np.uint8),(900,675),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,70])
if __name__=='__main__': [stage(k) for k in SKY]
