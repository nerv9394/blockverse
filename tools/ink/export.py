"""All pictures → public/ink (WebP, 780 px wide: colour and, beside it, cover) and src/client/ink.ts. `python3 export.py` paints everything (about five minutes); with names, only those.
INK_FROM=/dir takes RGBA pictures painted earlier instead of painting again."""
import sys,os,hashlib,glob,math,importlib
from ink import *
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(HERE,'../..');OUT=os.path.join(ROOT,'public/ink');os.makedirs(OUT,exist_ok=True);CACHE=os.environ.get('INK_FROM','/tmp/ink-pictures');os.makedirs(CACHE,exist_ok=True)
import places,story,folk,moves
SET=[(n,places,n) for n in places.ALL]+[(n,story,n) for n in story.ALL]+[(n,folk,'p-'+n) for n in folk.WHO]+[(n,moves,n.replace('_','-')) for n in moves.ALL];only=set(sys.argv[1:])
small=[]
# In the game a place is only the ground under the words: its cinnabar is turned down (owner 2026-12-24: 「其實一般景用紅色好似太搶，可以平淡d」), less where the red is what the place is
HUSH={'fire':.25,'tao':.4,'feng':.5,'mei':.4,'wuzhang':.2}
def quiet(o,k):
    v=o.astype(F);b,g,r=v[...,0],v[...,1],v[...,2];q=(np.clip((r-np.maximum(g,b*1.0))/95,0,1)*np.clip((g+18-np.abs(g-b)*0-60)*-1/60+1.2,0,1)*k)[...,None];v[...,:3]=v[...,:3]*(1-q*.82)+np.array((104,112,150),F)*q*.82;v[...,3:]*=1-q*.34;return np.clip(v,0,255).astype(np.uint8)
def mark(o,x,y,z):
    h=z//2;p=cv2.copyMakeBorder(o.astype(F),400,400,400,400,cv2.BORDER_CONSTANT)[y+400-h:y+400+h,x+400-h:x+400+h];p[...,:3]*=p[...,3:]/255;p=cv2.resize(p,(128,128),interpolation=cv2.INTER_AREA);Y,X=np.mgrid[0:128,0:128].astype(F);p*=np.clip((1.-np.hypot(X-63.5,Y-63.5)/64)/.12,0,1)[...,None];a=p[...,3:]/255
    return np.clip(np.dstack([p[...,:3]/np.maximum(a,1e-3),255*a[...,0]**.8]),0,255).astype(np.uint8)
for fn,mod,name in SET:
    f=f'{CACHE}/{name}.png'
    if fn in only or name in only or not os.path.exists(f): sheet=getattr(mod,fn)();mod in (places,story) and soften(sheet);alpha(sheet,f,edge=mod is not moves);print('painted',name,flush=True)
    o=cv2.imread(f,cv2.IMREAD_UNCHANGED)
    if mod in (places,story): o=quiet(o,HUSH.get(name,1.))
    v=o.astype(F);v[...,:3]*=v[...,3:]/255;v=cv2.resize(v,(780,836),interpolation=cv2.INTER_AREA);A=v[...,3:]/255
    if mod is folk: small.append((fn,mark(o,*folk.BOX[fn])))
    # colour on the left, cover on the right: a WebP's own transparency is stored without loss and trebled the size
    c=np.where(A>.04,v[...,:3]/np.maximum(A,.04),(25,25,24)).astype(F);c=cv2.GaussianBlur(c,(0,0),.8);al=np.repeat(A*255,3,2);cv2.imwrite(f'{OUT}/{name}.webp',np.clip(np.hstack([c,al]),0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,62])
cols=6;rows=math.ceil(len(small)/cols);S=np.zeros((rows*128,cols*128,4),np.uint8)
for i,(n,q) in enumerate(small): S[i//cols*128:i//cols*128+128,i%cols*128:i%cols*128+128]=q
v=S.astype(F);A=v[...,3:]/255;cv2.imwrite(f'{OUT}/people.webp',np.clip(np.hstack([np.where(A>.02,v[...,:3],25),np.repeat(v[...,3:],3,2)]),0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,72])
h=hashlib.sha256();[h.update(open(f,'rb').read()) for f in sorted(glob.glob(OUT+'/*.webp')) if 'veil' not in f]
open(os.path.join(ROOT,'src/client/ink.ts'),'w').write(f'''// Written by tools/ink/export.py: the pictures in public/ink. Do not edit by hand.
export const INK = "{h.hexdigest()[:8]}";
export const PLACES = {str([n for _,_,n in SET if not n.startswith(("p-","fx-"))]).replace("'",'"')} as const;
/** The people, in the order of the small sheet people.webp ({cols} across, {rows} down). */
export const PEOPLE = {str([n for n,_ in small]).replace("'",'"')} as const;
export const ACROSS = {cols}, DOWN = {rows};
''')
print(sum(os.path.getsize(f) for f in glob.glob(OUT+'/*.webp'))//1024,'KB in',len(glob.glob(OUT+'/*.webp')))
