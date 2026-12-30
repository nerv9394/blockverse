"""A cloak that is larger than the man (owner 2026-12-30, with pictures of a small man and a cloak that fills the sky): where it is held it is cloth with folds that open; further on a wash; at its end torn ink, scraped paper and drops. And a long silk that turns over as it flies.
The manner only is learnt: nothing is traced or copied from any picture."""
from ink import *
W,H=1120,1200
def dye(s,m,col,a=1.): q=np.clip(m*a,0,1);n=q+s.Q*(1-q);s.K=(np.array(col,F)*q[...,None]+s.K*(s.Q*(1-q))[...,None])/np.maximum(n,1e-4)[...,None];s.Q=n
def sheet(s,X,Y,Z,col,lining,edge=None,dark=.8,seed=0,dry=0,dryside=None,amb=.05,shadow=.35,sheen=.25,te=(.955,.985),cover=None):
    """X,Y,Z: grids [down, across]. edge: the colour of a border along the hem. dry: how much of the hem runs out as dry brush."""
    r=np.random.default_rng(seed);nt,na=X.shape;V=np.dstack([X,Y,Z]).astype(np.float64);da=np.gradient(V,axis=1);dt=np.gradient(V,axis=0);N=np.cross(da,dt);N/=np.linalg.norm(N,axis=2)[...,None]+1e-9;face=N[...,2]>0;Nf=np.where(face[...,None],N,-N)
    L=np.array((-.42,-.5,.757));d=np.clip((Nf*L).sum(2),0,1);hv=L+np.array((0,0,1));hv/=np.linalg.norm(hv);sp=np.clip((Nf*hv).sum(2),0,1)**14
    hh=cv2.GaussianBlur(Z.astype(np.float32),(0,0),9);ao=np.clip((hh-Z)/22,0,1) # deep between two folds no light comes
    B={k:np.zeros((s.h,s.w),np.float32) for k in 'mdfpaot'};T,A_=np.mgrid[0:1:nt*1j,0:1:na*1j];q=(Z[:-1,:-1]+Z[1:,1:]).ravel();o=np.argsort(q,kind='stable');P16=np.round(np.dstack([X,Y])*16).astype(np.int32)
    I,J=np.unravel_index(o,(nt-1,na-1));quad=np.stack([P16[I,J],P16[I,J+1],P16[I+1,J+1],P16[I+1,J]],1)
    val={'m':np.ones_like(d),'d':d,'f':face.astype(float),'p':sp,'a':A_,'o':ao,'t':T}
    for k,b in B.items():
        v=val[k][I,J] if k in 'mf' else (val[k][I,J]+val[k][I+1,J+1])*.5
        for c,x in zip(quad,v): cv2.fillConvexPoly(b,c,float(x),cv2.LINE_8,4)
    M=np.clip(blur(B['m'],.9),0,1);n=B['m']+1e-6;g=lambda k,z=1.2:blur(B[k],z)/np.maximum(blur(B['m'],z),1e-3)
    d,f,sp,ao,t=g('d'),g('f',.7),g('p'),g('o',2.),B['t']
    if dry: # it runs out thread by thread, along its own fall
        ln_=lambda w:(lambda z:np.clip((z-np.percentile(z,3))/(np.percentile(z,97)-np.percentile(z,3)),0,1))(cv2.GaussianBlur(r.random((1,2400)).astype(np.float32),(0,0),w)[0]);h=.5*ln_(2.2)+.3*ln_(9)+.2*ln_(40);H_=h[np.clip(B['a']*2399,0,2399).astype(int)];k=dry*(1 if dryside is None else np.clip(dryside(B['a']),0,1));M=M*(1-step(H_-.1,H_+.1,(t-(1-.42*k))/(.42*k+1e-3)*1.12))
    if cover is not None: M=M*cover
    if shadow: sh=blur(cv2.warpAffine(M,np.float32([[1,0,7],[0,1,12]]),(s.w,s.h)),9)*(1-M)*shadow;s.lay(sh)
    s.lift(M);wv=s.fbm(3,2);dye(s,M*f,col,1.);dye(s,M*(1-f),lining,1.);c=s.fbm(170,5)
    if edge is not None: e=step(te[0]-.004,te[0]+.004,t)*(1-step(te[1]-.004,te[1]+.004,t))*M;dye(s,e,edge,1.)
    tone=np.clip((1-d)*1.25-.12,0,1)**1.15*dark+ao*.55*dark+amb+(c-.5)*.16*dark+(wv-.5)*.04+(1-f)*.22;s.lay(np.clip(M*tone,0,.96));s.lift(M*sp*sheen*f)
    b=np.clip(M*(1-blur(M,2.2))*2.2,0,1);s.lay(b*.5*s.fbm(60,3));return M
def smooth(r,n,k): z=cv2.GaussianBlur(r.normal(0,1,(1,n+80)).astype(np.float32),(0,0),k)[0][40:-40];return (z-z.mean())/(z.std()+1e-6)
def field(s,C,Wd,nt=260,na=300,ripple=0,seed=0): # the plane of a long cloth: C its middle, Wd half its width along the way; gives for every point how far along (T) and how far across (A)
    r=np.random.default_rng(seed);q=path([(*c,w) for c,w in zip(C,Wd)],60);q=q[np.linspace(0,len(q)-1,nt).astype(int)];q=cv2.GaussianBlur(q.astype(np.float32),(0,0),sigmaX=.01,sigmaY=6,borderType=cv2.BORDER_REPLICATE);g=np.gradient(q[:,:2],axis=0);g/=np.hypot(*g.T)[:,None]+1e-6;N=np.c_[-g[:,1],g[:,0]];a=np.linspace(-1,1,na)[None,:];t=np.linspace(0,1,nt)[:,None]
    sh=ripple*t*np.sin(2*np.pi*(1.6*t+.35*a)+r.uniform(0,6));X=q[:,0][:,None]+N[:,0][:,None]*a*q[:,2][:,None]+g[:,0][:,None]*sh;Y=q[:,1][:,None]+N[:,1][:,None]*a*q[:,2][:,None]+g[:,1][:,None]*sh;return X,Y,t,a
def raster(s,X,Y,V,order=None): # many values carried by one mesh
    nt,na=X.shape;P16=np.round(np.dstack([X,Y])*16).astype(np.int32);I,J=np.mgrid[0:nt-1,0:na-1];I,J=I.ravel(),J.ravel()
    if order is not None: o=np.argsort(((order[:-1,:-1]+order[1:,1:])*.5).ravel(),kind='stable');I,J=I[o],J[o]
    q=np.stack([P16[I,J],P16[I,J+1],P16[I+1,J+1],P16[I+1,J]],1);O=[]
    for v in V: b=np.zeros((s.h,s.w),np.float32);x=(v[I,J]+v[I+1,J+1])*.5;[cv2.fillConvexPoly(b,c,float(z),cv2.LINE_8,4) for c,z in zip(q,x)];O.append(b)
    return O
def tex_along(s,T,A,seed,ct,ca,oct_=4,warp=.0): # clouds and scratches that lie along the cloth
    r=np.random.default_rng(seed);h=900;w=900;o=np.zeros((h,w),F);am=1
    for i in range(oct_): g=r.random((max(3,int(h/(ct/2**i)))+3,max(3,int(w/(ca/2**i)))+3)).astype(F);o+=am*cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC);am*=.55
    lo,hi=np.percentile(o,[1,99]);o=np.clip((o-lo)/(hi-lo),0,1);mt=np.clip(T*(h-1)+warp*(s.fbm(120,4)-.5)*h,0,h-1).astype(F);ma=np.clip((A*.5+.5)*(w-1)+warp*(s.fbm(90,4)-.5)*w,0,w-1).astype(F);return cv2.remap(o,ma,mt,cv2.INTER_LINEAR)
def cloak(m,C,Wd,col=None,seed=0,torn=.5,tone=1.,folds=2.6,ink=.4,ripple=40):
    """Out of the neck it comes as cloth, with folds that open; further on it is a wash; at the end torn ink and scraped paper."""
    s=m.s;n0=np.array(m.p(m.J["neck"]+(-14,4)));C=[tuple(n0+np.array(c)) for c in C];X,Y,t,a=field(s,C,Wd,seed=seed,ripple=ripple);ph=2*np.pi*folds*a*(1+.12*np.sin(3*t))+2.2*t+smooth(np.random.default_rng(seed),a.shape[1],34)[None,:]*.8;amp=np.exp(-t*2.1);sd=np.clip(.5-.5*np.sin(ph)*1.,0,1)*amp*np.ones_like(X)
    M,T,A,S=raster(s,X,Y,[np.ones_like(X),t*np.ones_like(X),a*np.ones_like(X),sd]);n=np.maximum(blur(M,1.2),1e-3);S=blur(S,1.6)/n
    big=tex_along(s,T,A,seed+1,420,300,5,.05);str_=tex_along(s,T,A,seed+2,420,70,5,.05);fine=tex_along(s,T,A,seed+3,200,9,3,.02);cloud=s.fbm(230,6,.6);c2=s.fbm(70,5)
    ed=1-np.abs(A);edge=step(.05*T,.07+.50*T,ed+(cloud-.5)*1.05*T**1.1+(c2-.5)*.55*T+(str_-.5)*.25*T-.02);end=step(.0,.26,(1-T)+(cloud-.55)*1.15*T**2+(c2-.5)*.4*T**2+(str_-.5)*.40*T**2-.16);K=np.clip(M*edge*end*step(0,150,s.X+(cloud-.5)*150)*(1-step(.66,.90,T+(c2-.5)*.22)),0,1)
    scr=step(.66,.80,.42*str_+.26*fine+.32*c2+(big-.5)*.5)*step(.10,.55,T)*torn;K=K*(1-scr*(.75+.25*s.grain)) # paper scraped bare, along the way it flies
    d=(.30+.78*step(.18,.82,.62*big+.38*cloud))*(.66+.42*step(.05,.5,T)*(1-.55*step(.62,1.,T)))+S*.75+(str_-.5)*.16*step(.05,.4,T)+(c2-.5)*.22*T;rim=np.clip(K-blur(K,7),0,1)*(.25+.75*s.fbm(120,3));d=np.clip(d*tone,0,1)
    s.lift(np.clip(K*1.1,0,1)*.9)
    if col is not None: dye(s,K*np.clip(.72+.45*(big-.3),0,1),col,1.);s.lay(np.clip(K*(d*ink+S*.35)+rim*.28,0,.95))
    else: s.lay(np.clip(K*d*(.93+.12*s.grain)+rim*.35,0,.98))
    r=s.r;ys,xs=np.where((K>.15)&(K<.6)&(T>.35)) # flakes off its edge
    for _ in range(150):
        if not len(ys): break
        i=r.integers(len(ys));x,y=xs[i]+r.normal(0,22),ys[i]+r.normal(0,22);z=r.exponential(2.6)+.7
        if z<12: m=blur(s.warp(disc(s,x,y,z),z*.3,z*2) if z>4 else disc(s,x,y,z),.6);col is not None and dye(s,m,col,.9);s.lay(m*(r.uniform(.3,.9) if col is None else r.uniform(.05,.45)))
    return K
def silk(s,C,w,col,seed=0,turns=1.4,dark=.46,ph0=.3): # a long scarf of silk, turning over as it goes, in folds that run with it
    X,Y,t,a=field(s,C,[1]*len(C),nt=520,na=70,seed=seed);n=np.sin(np.pi*np.clip(t,.003,1))**.4*(.35+.65*t**.5);ang=ph0+2*np.pi*turns*t+.5*np.sin(5*t);q0=X[:,35:36],Y[:,35:36];nx=(X[:,-1:]-X[:,:1])/2;ny=(Y[:,-1:]-Y[:,:1])/2;b=a*w*n;Z=np.sin(ang)*b+7*np.sin(2*np.pi*(2.2*a+1.4*t)+3*np.sin(4*t))*n;X=q0[0]+nx*(np.cos(ang)*b);Y=q0[1]+ny*(np.cos(ang)*b)+.30*np.sin(ang)*b
    return sheet(s,X,Y,Z,col,tuple(int(c*.86) for c in col),None,dark,seed,.5,lambda q:np.ones_like(q),shadow=.12,sheen=.2)
