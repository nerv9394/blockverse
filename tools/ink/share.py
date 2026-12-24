"""public/og.jpg, the picture a shared link shows: 1200 x 630."""
import pictures; pictures.W=1200
from places import *
s=Sheet(1200,1200,77);BR='/home/claude/google/fonts/ofl/yujiboku/YujiBoku-Regular.ttf'
s.lay(wash(s,poly(s,[(600,600),(780,180),(960,60),(1130,300),(1200,600)]),.18,60,1.,.1));s.lay(hill(s,ridge(s,600,170,330),.2,110,4))
crags(s,900,690,600,170,.98,190,4,.6);crags(s,650,690,300,120,.9,110,3,.6);crags(s,1130,690,380,120,.92,130,3,.6);tint(s,np.exp(-((s.X-910)/120)**2-((s.Y-360)/150)**2)*step(.05,.3,blur(s.D,6)),GREEN,.75);cloud(s,-200,1400,520,30,.8);mistfoot(s,540,640,90)
y=ridge(s,640,80,260);s.lay(hill(s,y,.98,70,1.4,.6));pines(s,y,480,760,9,40);birds(s,560,170,6,9);sun(s,1090,120,38)
for i,c in enumerate('方寸江湖'): s.lay(glyph(s,BR,c,128,150+(i%4)*0,96+i*146)*.97)
seal(s,248,470,62,'武',BR)
c,a=compose(s);o=np.clip(c+np.array((236,242,244),F)*(1-a)[...,None],0,255).astype(np.uint8)[:630]
cv2.imwrite(__file__.rsplit('/',1)[0]+'/../../public/og.jpg',o,[cv2.IMWRITE_JPEG_QUALITY,88])
