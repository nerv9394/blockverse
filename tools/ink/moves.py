"""The ink of a 絕招 as it is let go (client/flash.ts): one stroke for each way of fighting, and the great blot behind the great ones."""
from places import *
def fx_gang():
    s=Sheet(W,H,401);ln(s,[(1010,70,.35),(860,250,1.05),(640,520,1.2),(400,820,1.05),(130,1120,.15)],330,(.0,.82),.98,side=-.4,water=.08,bleed=10);ln(s,[(1070,190,.1),(900,420,.6),(690,700,.7),(500,960,.1)],110,(.25,.95),.8);s.lay(flung(s,240,1010,110,130,20,2.4));s.lay(flung(s,960,130,50,90,13));s.lay(flung(s,560,620,40,260,11));return s
def fx_kuai():
    s=Sheet(W,H,402)
    for i,(o,w,t) in enumerate(((0,120,.98),(190,150,.98),(390,104,.95),(-150,54,.7),(520,46,.7))): ln(s,[(1080-i*14,40+o,.06),(840,250+o,.9),(520,470+o,1),(240,640+o,.6),(30,740+o,.03)],w,(.0,.92),t,side=.35 if i%2 else -.35,bleed=5)
    s.lay(flung(s,140,820,70,130,12,2.7));s.lay(flung(s,900,260,30,120,8));return s
def fx_qiao():
    s=Sheet(W,H,403);an=np.linspace(-.6,8.2,17);ln(s,[(560+np.cos(a)*(120+34*i*.72+60),600+np.sin(a)*(110+34*i*.72+50),[.1,.4,.7,.9,1,1.05,1.1,1.1,1.05,1,.95,.85,.75,.6,.45,.25,.05][i]) for i,a in enumerate(an)],150,(.0,.9),.98,side=.42,water=.16,bleed=8);s.lay(flung(s,900,830,60,120,12));s.lay(flung(s,300,250,40,110,10));return s
def fx_burst():
    s=Sheet(W,H,404);r=s.r;d=np.hypot((s.X-560)/1.0,(s.Y-600)/1.02);an=np.arctan2(s.Y-600,s.X-560);k=np.interp(an,np.linspace(-np.pi,np.pi,73),np.r_[(v:=r.uniform(.72,1.12,72)),v[0]]);m=step(0,26,405*k*(.86+.3*s.fbm(120,5))-d);m=s.warp(m.astype(F),16,60);s.lay(np.clip(m*(.9+.1*s.fbm(170,5)),0,1)*.99)
    for i in range(84):
        a=r.uniform(0,6.283);R0=r.uniform(270,400);l=r.uniform(40,210)*r.uniform(.5,1);x,y=560+np.cos(a)*R0,600+np.sin(a)*R0;ln(s,[(x,y,1.3),(x+np.cos(a)*l*.4,y+np.sin(a)*l*.4,.42),(x+np.cos(a)*l,y+np.sin(a)*l,.12)],r.uniform(9,34),(.0,.35),.98);z=r.random()**2.4*9+1.4;s.lay(disc(s,min(1100,max(20,x+np.cos(a)*(l+z*1.2))),min(1180,max(20,y+np.sin(a)*(l+z*1.2))),z)*.97)
    s.lay(flung(s,560,600,230,400,11,2.8));return s
ALL=['fx_gang','fx_kuai','fx_qiao','fx_burst']
if __name__=='__main__':
    for n in sys.argv[1:] or ALL: save(globals()[n](),f'/tmp/nb/k-{n}.png')
