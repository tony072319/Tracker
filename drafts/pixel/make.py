"""两张草稿用的像素图：主角、怪、伙伴、房子、雪山、海。先跑 kid.js 得到 kid_*.png，再跑这个。"""
from px import *
(HERE/'i').mkdir(exist_ok=True)
out=lambda n,o:Image.fromarray((o*255+.5).astype(np.uint8),'RGBA').save(HERE/f'i/{n}.png')
def spr(n,ppu,name=None,**k):
    im,ox,oy,U=frame(n); o=pixel(im,ppu/U,ox,oy,**k); out(name or n,o[0]); return o
M={}
for p in('idle','slash','walk','cheer','ok'):
    o=kid(p,20,k=22); out('hero_'+p,o[0]); M['hero_'+p]=(o[1],o[2])
for c in range(6):
    for m in('fight','hurt'):
        o=spr(f'mob_{c}0_{m}',20); M[f'mob_{c}0_{m}']=(o[1],o[2])
        # 小头像：28×28
        im,ox,oy,U=frame(f'mob_{c}0_{m}'); q,x0,y0=pixel(im,17/U,ox,oy); T=np.zeros((28,28,4)); h,w=q.shape[:2]; X=14+x0+1; Y=max(1,28-h) if h<27 else 1
        for yy in range(min(h,28-Y)):
            for xx in range(w):
                if 0<=X+xx<28 and q[yy,xx,3]>0: T[Y+yy,X+xx]=q[yy,xx]
        out(f'face_{c}_{m}',T)
for n in('king_00_fight','king_00_hurt','king_00_ok'): o=spr(n,18); M[n]=(o[1],o[2])
for i in range(8): o=spr(f'pet_{i}0_ok',17,k=14); M[f'pet_{i}0_ok']=(o[1],o[2])
for n in SHEET['icons']['at']:
    im,ox,oy,U=frame(n); f=20/max(im.shape[:2]); out(n,pixel(im,f,ox,oy,k=10,strip=3)[0])
for n in('town_h0','town_h1','town_p01','town_p11','town_p21','town_p31','town_p41','town_p51','town_shop','town_p00'): o=spr(n,18,k=24,strip=2); M[n]=(o[1],o[2])
im,ox,oy,U=frame('isle_0'); o=pixel(im,18/U,ox,oy,k=40,strip=0,line=0); out('isle',o[0]); M['isle']=(o[1],o[2])
# 雪山：天、云、地
W=land(1,w=294,h=172,k1=26,k2=30); h,w=172,294
B=np.array([[4,4,2,2],[1,3,0,2]]) ; bay=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16
sky=np.array([[.37,.62,.93],[.46,.70,.96],[.57,.78,.98],[.68,.85,.99],[.79,.91,1.],[.90,.95,1.]])
S=np.ones((h,w,4))
for y in range(h):
    v=min(y/104,1)*(len(sky)-1); 
    for x in range(w):
        i=int(v); fr=v-i; S[y,x,:3]=sky[min(i+(1 if fr>bay[y%4,x%4]*.55+.45 else 0),5)]
rng=np.random.default_rng(5)
def cloud(cx,cy,s):
    yy,xx=np.mgrid[0:h,0:w]; m=np.zeros((h,w),bool); hi=np.zeros((h,w),bool)
    for dx,dy,r in((-1.5,0,.8),(-.6,-.5,1.05),(.5,-.7,1.15),(1.5,-.05,.85),(0,.1,1.)):
        m|=((xx-cx-dx*s)**2+(yy-cy-dy*s)**2<(r*s)**2); hi|=((xx-cx-dx*s-1)**2+(yy-cy-dy*s+s*.28)**2<(r*s*.9)**2)
    m&=yy<cy+s*.5; S[m,:3]=(.84,.91,1.); S[m&hi,:3]=(1,1,1)
cloud(66,30,9); cloud(214,22,7); cloud(146,44,5)
S[...,:3]=S[...,:3]*(1-W[...,3:])+W[...,:3]*W[...,3:]
for _ in range(70):
    x,y=rng.integers(0,w),rng.integers(0,150); S[y,x,:3]=1
    if rng.random()<.25: S[y,min(x+1,w-1),:3]=1
out('snow',S)
# 海
H2,W2=360,294; Z=np.ones((H2,W2,4)); Z[...,:3]=(.27,.70,.90)
for _ in range(210):
    x,y,l=rng.integers(0,W2),rng.integers(0,H2),rng.integers(3,9); c=(.42,.80,.95) if rng.random()<.7 else (.22,.63,.86); Z[y,x:x+l,:3]=c; Z[(y+1)%H2,x+2:x+l+1,:3]=c if rng.random()<.5 else Z[(y+1)%H2,x+2:x+l+1,:3]
out('sea',Z)
# 小岛上用的小一号的人和怪
def kidS(p,ppu):
    o=kid(p,ppu,k=18); out(f's_hero_{p}',o[0]); AT2[f's_hero_{p}']=(o[1],o[2])
AT2=M
for p in('ok','cheer','walk','slash'): kidS(p,15)
for n in [f'mob_{c}0_{m}' for c in range(6) for m in('fight','hurt')]+[f'pet_{i}0_ok' for i in range(8)]:
    im,ox,oy,U=frame(n); o=pixel(im,14.5/U,ox,oy,k=14,strip=2.6); out('s_'+n,o[0]); AT2['s_'+n]=(o[1],o[2])
for n in('town_h0','town_h1','town_p01','town_p11','town_p21','town_p31','town_p41','town_p51','town_shop'):
    im,ox,oy,U=frame(n); o=pixel(im,16/U,ox,oy,k=24,strip=2); out('s_'+n,o[0]); AT2['s_'+n]=(o[1],o[2])
json.dump(AT2,open(HERE/'at.json','w'))
