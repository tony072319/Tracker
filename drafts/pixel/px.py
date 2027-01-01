"""把渲染好的角色变成像素画：先去掉旧描边，缩小，收成少数几种颜色，再描一圈一格宽的深色边。"""
import json
from pathlib import Path
import numpy as np
from PIL import Image
HERE=Path(__file__).resolve().parent; APP=str(HERE.parents[1]/'app')+'/'
t=open(APP+'sprites.js').read(); SHEET=json.JSONDecoder().raw_decode(t[t.index('const SHEET=')+12:])[0]
AT={f:(s,*v) for s,d in SHEET.items() for f,v in d.get('at',{}).items()}
_c={}
def sheet(s):
    if s not in _c: _c[s]=np.asarray(Image.open(f'{APP}art/{s}.webp').convert('RGBA')).astype(np.float32)/255
    return _c[s]
def frame(n):
    s,x,y,w,h,ox,oy,U=AT[n]; return sheet(s)[y:y+h,x:x+w],ox,oy,U
M1=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]]); M2=np.array([[.2104542553,.793617785,-.0040720468],[1.9779984951,-2.428592205,.4505937099],[.0259040371,.7827717662,-.808675766]])
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); gam=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
lab=lambda c:np.cbrt(np.clip(lin(c)@M1.T,0,None))@M2.T
def rgb(L): return np.clip(gam(((L@np.linalg.inv(M2).T)**3)@np.linalg.inv(M1).T),0,1)
def erode(a,r):
    k=int(np.ceil(r)); P=np.pad(a,k); o=a.copy()
    for dy in range(-k,k+1):
        for dx in range(-k,k+1):
            if dx*dx+dy*dy<=r*r: o=np.minimum(o,P[k+dy:k+dy+a.shape[0],k+dx:k+dx+a.shape[1]])
    return o
def kmeans(X,k,it=14,seed=3):
    r=np.random.default_rng(seed); C=[X[r.integers(len(X))]]
    for _ in range(k-1):
        d=np.min([((X-c)**2).sum(1) for c in C],0); C.append(X[np.argmax(d)] if len(C)<k//2 else X[r.choice(len(X),p=d/d.sum())])
    C=np.array(C)
    for _ in range(it):
        q=((X[:,None]-C[None])**2).sum(2).argmin(1)
        for i in range(k):
            m=q==i
            if m.any(): C[i]=X[m].mean(0)
    return C
def shrink(im,f,ox,oy,strip=3.2):
    """缩小 f 倍，原点对准格子。返回 rgb(线性预乘后还原)、a"""
    a=im[...,3].copy()
    if strip: a=erode(a,strip)
    h,w=a.shape; x0,y0=int(np.floor(ox*f))-1,int(np.floor(oy*f))-1; W,H=int(np.ceil((ox+w)*f))+1-x0,int(np.ceil((oy+h)*f))+1-y0
    # 每个小格里取平均
    xs=(np.arange(w)+.5+ox)*f-x0; ys=(np.arange(h)+.5+oy)*f-y0; ix,iy=xs.astype(int),ys.astype(int); c=lin(im[...,:3])
    S=np.zeros((H,W,4)); yy,xx=np.meshgrid(iy,ix,indexing='ij')
    for i in range(3): np.add.at(S[...,i],(yy,xx),c[...,i]*a)
    np.add.at(S[...,3],(yy,xx),a); n=np.zeros((H,W)); np.add.at(n,(yy,xx),1)
    A=S[...,3]/np.maximum(n,1); C=S[...,:3]/np.maximum(S[...,3:],1e-6); return gam(C),A,x0,y0
def pixel(im,f,ox,oy,k=18,edge=(.17,.10,.20),con=1.14,sat=1.16,strip=3.2,line=1,pal=None):
    c,A,x0,y0=shrink(im,f,ox,oy,strip); on=A>.46
    L=lab(c); mL=L[on][:,0].mean(); L[...,0]=(L[...,0]-mL)*con+mL; L[...,1:]*=sat
    dark=np.clip((.62-L[...,0])/.5,0,1)[...,None]; L=L+dark*np.array([0,.012,-.022]); lite=np.clip((L[...,0:1]-.78)/.22,0,1); L=L+lite*np.array([0,.0,.014]) # 暗处偏紫，亮处偏暖
    X=L[on]; C=kmeans(X,min(k,len(np.unique(X.round(3),axis=0)))) if pal is None else pal
    q=((L[:,:,None]-C[None,None])**2).sum(3).argmin(2)
    # 去掉孤零零的一格
    for _ in range(1):
        P=np.pad(np.where(on,q,-1),1,constant_values=-1); N=[P[1+dy:P.shape[0]-1+dy,1+dx:P.shape[1]-1+dx] for dy,dx in((0,1),(1,0),(0,-1),(-1,0))]
        same=sum((n==q) for n in N); S=np.stack(N)
        for y,x in zip(*np.where(on&(same==0))):
            v=S[:,y,x]; v=v[v>=0]
            if len(v)>=3:
                b=np.bincount(v); m=b.argmax()
                if b[m]>=2: q[y,x]=m
    o=np.zeros((*on.shape,4)); o[...,:3]=rgb(C[q]); o[...,3]=on
    if line:
        P=np.pad(on,1); nb=P[2:,1:-1]|P[:-2,1:-1]|P[1:-1,2:]|P[1:-1,:-2]; e=nb&~on
        o[e,:3]=edge; o[e,3]=1
    return o,x0,y0
def up(o,k): return Image.fromarray((np.repeat(np.repeat(o,k,0),k,1)*255+.5).astype(np.uint8),'RGBA')
def kid(n,ppu,**k):
    im=np.asarray(Image.open(HERE/f'kid_{n}.png').convert('RGBA')).astype(np.float32)/255; a=im[...,3]>.01; y=np.where(a.any(1))[0]; x=np.where(a.any(0))[0]; im=im[y[0]:y[-1]+1,x[0]:x[-1]+1]
    return pixel(im,ppu/200,x[0]-550,y[0]-900,strip=4.2,**k)
def land(m,w=195,h=150,k1=22,k2=26):
    W=np.zeros((h,w,4))
    for part,k in(('far',k1),('near',k2)):
        im=sheet(f'land{m}{part}'); H,Wd=im.shape[:2]; f=h*1.0/H if part=='far' else w/Wd*1.35
        s=np.asarray(Image.fromarray((im*255).astype(np.uint8),'RGBA').resize((int(Wd*f),int(H*f)),Image.BOX)).astype(np.float32)/255
        s=s[:,(s.shape[1]-w)//2:][:,:w]; y0=0 if part=='far' else h-s.shape[0]; r0=max(0,-y0); s=s[r0:r0+h-max(0,y0)]; y0=max(0,y0)
        on=s[...,3]>.5
        if not on.any(): continue
        L=lab(s[...,:3]); X=L[on]; C=kmeans(X[::max(1,len(X)//5000)],k); q=((L[:,:,None]-C[None,None])**2).sum(3).argmin(2); W[y0:y0+s.shape[0]][on]=np.concatenate([rgb(C[q]),np.ones((*q.shape,1))],-1)[on]
    return W
