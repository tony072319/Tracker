'use strict';
// 画图。所有的图都是像素画，从 art/ 里的大图上抠，抠哪一块写在 sprites.js 里（那份是 art3d/pixel.py 写出来的）。
// 一格像素在屏幕上永远是整数个点，所以边总是齐的：手机上一格 4/3，电脑上一格 2。画布上用 draw，网页里用 pic。没下载好的图先空着，到了自己会补上。

const AT={};for(const f in SHEET)for(const n in SHEET[f].at||{})AT[n]=[f,...SHEET[f].at[n]]; // 名字 → 文件, x, y, 宽, 高, 左上角离原点 ox, oy, 一格几个像素
let PX=4/3;const setPx=()=>{const d=devicePixelRatio||1;PX=Math.max(1,Math.round((innerWidth<900?4/3:2)*d))/d;document.documentElement.style.setProperty('--p',PX+'px')};setPx();
const IMG={},src=f=>`art/${f}.webp`;
// 要一张图。还没下好先回 null，下好了叫一声 got
let got_=()=>paintKids();const img=(f,again=2)=>{let i=IMG[f];if(!i&&SHEET[f]){i=IMG[f]=new Image;i.src=src(f);i.decode().then(()=>{i.ok=1;got_()},()=>{delete IMG[f];if(again)setTimeout(()=>img(f,again-1),900)})}return i?.ok?i:null};
const want=(...L)=>L.forEach(f=>f&&img(f)),sheetOf=n=>AT[n]?.[0];
const board=(w,h,q)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return[e,e.getContext('2d',q)]};

// 一张图的纯色影子：挨打时闪白、身上冒红光用。记最近用过的几张
const SIL=new Map,sil=(n,col='#fff')=>{const k=n+col,had=SIL.get(k);if(had)return had;const s=AT[n],[e,c]=board(s[3],s[4]);c.drawImage(img(s[0]),s[1],s[2],s[3],s[4],0,0,s[3],s[4]);c.globalCompositeOperation='source-in';c.fillStyle=col;c.fillRect(0,0,s[3],s[4]);SIL.set(k,e);if(SIL.size>24)SIL.delete(SIL.keys().next().value);return e};
// 把一张图画在画布上：x y 是它的原点（人物是两脚中间）。r 转，sx sy 压扁拉长，a 透明，lit 闪白，flip 朝左
function draw(c,n,x,y,o){const s=AT[n],i=s&&img(s[0]);if(!i)return;const[,sx,sy,w,h,ox,oy]=s;x=Math.round(x);y=Math.round(y);if(!o){c.drawImage(i,sx,sy,w,h,x+ox,y+oy,w,h);return}
 const g=c.globalAlpha,W=Math.round(w*(o.sx??1)),H=Math.round(h*(o.sy??1)),X=Math.round(ox*(o.sx??1)),Y=Math.round(oy*(o.sy??1)),put=e=>e?c.drawImage(e,X,Y,W,H):c.drawImage(i,sx,sy,w,h,X,Y,W,H);if(o.a!=null)c.globalAlpha*=clamp(o.a);c.save();c.translate(x,y);if(o.flip)c.scale(-1,1);if(o.r){const m=Math.round(Y+H/2);c.translate(0,m);c.rotate(o.r);c.translate(0,-m)}put();if(o.lit>.3)put(sil(n,o.col));c.restore();c.globalAlpha=g}
const tallOf=n=>AT[n]?-AT[n][6]:40;

// ── 名字。pic('pet:4:1',72,'happy') 这样写，冒号后面是编号 ─────────────────────
const giOf=n=>{const g=gearAt(n);return n=='木剑'?'gi_arm_00':g?`gi_${{hold:'arm',hat:'hat',back:'back'}[g[1]]}_${two(LOOK[n])}`:''};
const NAME={ic:n=>'icon_'+n,mood:n=>'icon_m'+n,chest:n=>'icon_chest'+n,tool:c=>'icon_c'+c,skill:c=>'icon_k'+c,pet:(i,f,m)=>`pet_${i}${f||0}_${m||'ok'}`,boss:(c,p,m)=>`guard_${c}${p||0}_${m||'fight'}`,king:(i,_,m)=>`king_${two(+i)}_${m||'fight'}`,mob:(c,s,m)=>`mob_${c}${s||0}_${m||'fight'}`,
 home:i=>'town_h'+i,place:(i,l)=>form(+l)?`town_p${i}${form(+l)}`:'town_p00',town:n=>'town_'+n,gear:giOf};
const nameOf=(key,mood)=>{const[k,a,b]=key.split(':');return NAME[k](a,b,mood)};
const cut=(s,k,x=0,y=0)=>{const[W,H]=SHEET[s[0]].s,p=v=>`calc(${v}*var(--p))`;return`url(${src(s[0])}) ${p(-(s[1]+x)*k)} ${p(-(s[2]+y)*k)}/${p(W*k)} ${p(H*k)}`};
// 网页里的一张图，装进 size 见方的格子：挑一张放得下的最大的，小窗里要大的就整个放大两倍。foot：脚踩着格子的底边
function pic(key,size,mood,cls=''){if(key=='kid')return kidPic(size,mood);const A=Math.round(size*.75),n=nameOf(key,mood),L=[n,n+'@s',n+'@l'].filter(v=>AT[v]),k0=/_m\d$/.test(n)?4:3,p=v=>`calc(${v}*var(--p))`;let b=null;
 for(const v of L)for(let k=1;k<(v.endsWith('@s')?2:k0);k++){const s=AT[v],m=Math.max(s[3],s[4])*k;if(m<=A+1&&(!b||m>b.m||m==b.m&&k<b.k))b={s,k,m}}if(!b){const v=L.sort((a,b)=>AT[a][4]-AT[b][4])[0];if(!v)return`<i class="pic ${cls}" style="width:${p(A)};height:${p(A)}"></i>`;b={s:AT[v],k:1}}
 const{s,k}=b,w=s[3]*k,h=s[4]*k,up=Math.max(0,A-h),side=Math.max(0,A-w),foot=/^(pet|king|mob|guard|town)/.test(n),t=foot?up:up>>1,l=side>>1;
 return`<i class="pic ${cls}" style="width:${p(w)};height:${p(h)};margin:${p(t)} ${p(side-l)} ${p(up-t)} ${p(l)};background:${cut(s,k)}"></i>`}
// 清单里的小怪头像，日历里魔王的头
const faceOf=(c,s,m)=>{const a=AT[`mob_${c}${s||0}_${m||'fight'}@f`];return`<i class="pic" style="width:calc(28*var(--p));height:calc(28*var(--p));background:${cut(a,1)}"></i>`};
const kingFace=(i,m='ok')=>{const a=AT[`king_${two(i)}_${m}@s`],x=clamp(-a[5]-11,0,a[3]-22);return`<i class="pic" style="width:calc(22*var(--p));height:calc(20*var(--p));background:${cut(a,1,x)}"></i>`};

// ── 主角：十几块拼起来，胳膊腿能转，帽子、武器、背饰随便换 ───────────────────────
// 每一块都对着同一个原点（两脚中间），这里是转轴在哪
const PIV={neck:[0,-1.241],back:[-.15,-1.227],armN:[-.347,-1.068],armF:[.347,-1.138],legN:[-.217,-.471],legF:[.217,-.514],hand:[-.545,-.463]},AHOGE=['猫耳朵','兔耳朵','耳机','花环']; // 戴这几样，头顶那撮毛还露着
const kidParts=w=>({hat:w.hat&&gearAt(w.hat)?`hat_${two(LOOK[w.hat])}`:'',ahoge:!w.hat||AHOGE.includes(w.hat),arm:`arm_${two(LOOK[w.hold]??0)}`,back:w.back&&gearAt(w.back)?`back_${two(LOOK[w.back])}`:'',cape:!/披风/.test(w.back||'')}),kidFiles=w=>{const k=kidParts(w);return['hero',k.arm,k.hat,k.back].filter(Boolean)};
// p 是姿势：armN 拿武器的手，wpn 武器，armF 另一只手，legN legF 腿，head 头，cape back 背后的东西，sy 压扁拉长。弧度，顺时针为正
const IDLE={armN:.35,wpn:-.75,armF:.1},POSE=['armN','wpn','armF','legN','legF','head','cape','back','r'];
// 先按原来的样子拼好，U 是一格多少点
function joinKid(c,U,w,m,p){const k=kidParts(w),put=n=>{const s=AT[n],q=U/s[7];c.drawImage(img(s[0]),s[1],s[2],s[3],s[4],s[5]*q,s[6]*q,s[3]*q,s[4]*q)},at=(v,r,f)=>{const[a,b]=PIV[v];c.save();c.translate(a*U,b*U);c.rotate(r||0);c.translate(-a*U,-b*U);f();c.restore()};
 c.rotate(p.r||0);c.scale(1,p.sy??1);if(k.back)at('back',p.back,()=>put(k.back));if(k.cape)at('back',p.cape,()=>put('hero_cape'));
 at('armF',p.armF,()=>put('hero_armF'));at('legF',p.legF,()=>put('hero_legF'));at('legN',p.legN,()=>put('hero_legN'));put('hero_body');at('neck',p.head,()=>{put('hero_head_'+m);if(k.hat)put(k.hat);if(k.ahoge)put('hero_ahoge')});
 at('armN',p.armN,()=>{const[a,b]=PIV.hand;c.save();c.translate(a*U,b*U);c.rotate(p.wpn||0);put(k.arm);c.restore();put('hero_armN')})}
// 再变成像素：三乘三的点取平均成一格，收成这身打扮的二十二种颜色，描一圈深色边。和 art3d/pixel.py 一个做法
const LIN=Float32Array.from({length:256},(_,i)=>{i/=255;return i<=.04045?i/12.92:((i+.055)/1.055)**2.4}),gam=v=>255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055);
const toLab=(r,g,b)=>{const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]};
const toRgb=([L,a,b])=>{const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(v=>clamp(Math.round(gam(Math.max(0,v))),0,255))};
const closest=(P,L,a,b)=>{let k=0,d=9;for(let i=0;i<P.length;i++){const q=P[i],e=(q[0]-L)**2+(q[1]-a)**2+(q[2]-b)**2;if(e<d){d=e;k=i}}return k};
let KC=null;
function cells(u,w,m,p){const Z=3,W=Math.ceil(u*7.4),H=Math.ceil(u*6.6),X=W>>1,Y=Math.round(u*5.4);if(!KC||KC[0].width<W*Z||KC[0].height<H*Z)KC=board(W*Z,H*Z,{willReadFrequently:true});const c=KC[1],N=W*Z;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,KC[0].width,KC[0].height);c.translate(X*Z,Y*Z);joinKid(c,u*Z,w,m,p);
 const D=c.getImageData(0,0,N,H*Z).data,S=new Float32Array(W*H*4);for(let y=1;y<H*Z-1;y++)for(let x=1;x<N-1;x++){const i=(y*N+x)*4;if(!D[i+3])continue;const a=Math.min(D[i+3],D[i-1],D[i+7],D[i+3-N*4],D[i+3+N*4])/255;if(!a)continue;const j=((y/Z|0)*W+(x/Z|0))*4;S[j]+=LIN[D[i]]*a;S[j+1]+=LIN[D[i+1]]*a;S[j+2]+=LIN[D[i+2]]*a;S[j+3]+=a}
 return{S,W,H,X,Y,Z}}
const PALS_=new Map;
function dye(L,mean){const d=clamp((.62-L[0])/.5),l=clamp((L[0]-.78)/.22);return[(L[0]-mean)*1.14+mean,L[1]*1.16+d*.012,L[2]*1.16-d*.022+l*.014]}
function palette(w,key_){const had=PALS_.get(key_);if(had)return had;const A=[];for(const m of['fight','happy']){const{S,Z}=cells(20,w,m,IDLE);for(let j=0;j<S.length;j+=4)if(S[j+3]>Z*Z*.46)A.push(toLab(S[j]/S[j+3],S[j+1]/S[j+3],S[j+2]/S[j+3]))}
 const mean=sum(A.map(a=>a[0]))/A.length,X=A.map(a=>dye(a,mean)),C=[X[0]],far=X.map(()=>9);let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 while(C.length<22){const c=C.at(-1);let t=0,best=0;X.forEach((x,i)=>{const d=(x[0]-c[0])**2+(x[1]-c[1])**2+(x[2]-c[2])**2;if(d<far[i])far[i]=d;t+=far[i];if(far[i]>far[best])best=i});if(C.length>10){let r=rnd()*t;best=Math.max(0,far.findIndex(d=>(r-=d)<0))}C.push([...X[best]])}
 for(let n=0;n<10;n++){const Q=C.map(()=>[0,0,0,0]);for(const x of X){const q=Q[closest(C,x[0],x[1],x[2])];q[0]+=x[0];q[1]+=x[1];q[2]+=x[2];q[3]++}Q.forEach((q,i)=>{if(q[3])C[i]=[q[0]/q[3],q[1]/q[3],q[2]/q[3]]})}
 const o={C,mean,rgb:C.map(toRgb)};PALS_.set(key_,o);if(PALS_.size>6)PALS_.delete(PALS_.keys().next().value);return o}
// 一个姿势一张，画过的记着。u 一格几个像素。返回 [画布, 左上角离原点 x, y]
const KID=new Map;
function kid(w,m='ok',p=IDLE,u=20){const F=kidFiles(w);if(!F.map(f=>img(f)).every(Boolean))return null;const r=v=>Math.round((v||0)*10),wk=w.hat+w.hold+w.back,q=Object.fromEntries(POSE.map(k=>[k,r(p[k])/10]));q.sy=Math.round((p.sy??1)*50)/50;const k=[wk,m,u,q.sy,...POSE.map(k=>q[k])].join();let o=KID.get(k);if(o){KID.delete(k);KID.set(k,o);return o}
 const P=palette(w,wk),{S,W,H,X,Y,Z}=cells(u,w,m,q),I=new Int8Array(W*H).fill(-1);let x0=W,x1=0,y0=H,y1=0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,j=i*4;if(S[j+3]<=Z*Z*.46)continue;const L=dye(toLab(S[j]/S[j+3],S[j+1]/S[j+3],S[j+2]/S[j+3]),P.mean);I[i]=closest(P.C,L[0],L[1],L[2]);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<x0)return null;x0=Math.max(1,x0);y0=Math.max(1,y0);x1=Math.min(W-2,x1);y1=Math.min(H-2,y1);const w2=x1-x0+3,h2=y1-y0+3,[e,c]=board(w2,h2),D=c.createImageData(w2,h2);
 for(let y=-1;y<h2-1;y++)for(let x=-1;x<w2-1;x++){const i=(y+y0)*W+x+x0,j=((y+1)*w2+x+1)*4,N=[I[i-1],I[i+1],I[i-W],I[i+W]];let v=I[i];if(v<0){if(N.some(n=>n>=0))D.data.set([43,26,51,255],j);continue}if(!N.includes(v)){const a=N.find((n,k)=>n>=0&&N.indexOf(n)!=k);if(a!=null&&!N.includes(-1))v=a}D.data.set(P.rgb[v],j);D.data[j+3]=255}
 c.putImageData(D,0,0);o=[e,x0-1-X,y0-1-Y];KID.set(k,o);if(KID.size>140)KID.delete(KID.keys().next().value);return o}
function drawKid(c,x,y,w,m,p,{lit=0,a=1}={}){const o=kid(w,m,p);if(!o)return;x=Math.round(x)+o[1];y=Math.round(y)+o[2];const g=c.globalAlpha;c.globalAlpha*=a;c.drawImage(o[0],x,y);if(lit>.3){if(!o[3]){const[e,q]=board(o[0].width,o[0].height);q.drawImage(o[0],0,0);q.globalCompositeOperation='source-in';q.fillStyle='#fff';q.fillRect(0,0,e.width,e.height);o[3]=e}c.drawImage(o[3],x,y)}c.globalAlpha=g}
// 网页里的主角：先放一块空画布，画好了填进去。face 只露头
const kidPic=(size,mood='ok',cls='')=>`<canvas class="kid ${cls}" data-kid="${mood}" data-u="${Math.floor(size*.75/3.75)}"></canvas>`;
function paintKids(){for(const e of $$('canvas[data-kid]')){const w=worn(),k=w.hat+w.hold+w.back;if(e.dataset.ok==k)continue;const u=+e.dataset.u,face=e.classList.contains('face'),o=kid(w,e.dataset.kid,face?{...IDLE,armN:.1,wpn:-2.6}:IDLE,u);if(!o)continue;const c=e.getContext('2d');if(face){e.width=e.height=24;c.drawImage(o[0],12+o[1],Math.round(13+2.1*u)+o[2])}else{e.width=o[0].width;e.height=o[0].height;c.drawImage(o[0],0,0)}e.style.width=`calc(${e.width}*var(--p))`;e.style.height=`calc(${e.height}*var(--p))`;e.dataset.ok=k}}
new MutationObserver(()=>paintKids()).observe(document.documentElement,{childList:true,subtree:true});

// ── 每个月一片地方：天空上下两个颜色，飘的是什么，g 是页面的底色（和地面接得上） ───────────────────
const LAND=[['雪原','#6fa9ef','#e2f1ff','snow','#dcecff'],['花灯镇','#3f3488','#ff9f8a','lamp','#f6dde6'],['竹林','#7fd3c0','#f0fbd8','leaf','#dcf5d3','#9fd47a'],['花田','#7cc4fb','#ffe9f2','petal','#e0f6da','#ffb3cb'],['云海','#8298ee','#ffe8d6','mist','#dfeede'],['荷塘','#5dbbe9','#e2fbef','petal','#d5f7dd','#ffc2dc'],['海边','#37a0ee','#d6f6ff','bubble','#fff7d2'],['高山牧场','#55aaf0','#e6f7ff','petal','#daf4d2','#ffffff'],['果园','#6cbaee','#fff3cf','leaf','#dff3d3','#a9cf62'],['稻田','#62aeea','#ffe6b8','leaf','#fff0c6','#ffd76a'],['枫林','#82aee6','#ffdcb8','leaf','#fde0d0','#ff8a4f'],['星夜谷','#1d1f4c','#7a62b8','lamp','#d6d9fb']].map(([n,a,b,fx,g,col])=>({n,a,b,fx,g,col}));
const isNight=(d=new Date)=>d.getHours()<6||d.getHours()>=19,DARK=[1,11],seasonOf=(d=new Date)=>Math.floor(((d.getMonth()+10)%12)/3); // 0 春 1 夏 2 秋 3 冬
// 天：六条颜色，交界的地方掺着点，像素画的老办法。返回一张画布
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),blend=(a,b,k)=>`rgb(${hex(a).map((v,i)=>Math.round(v+(hex(b)[i]-v)*k))})`;
function sky(w,h,a,b,n=6){const[e,c]=board(w,h),C=[...Array(n)].map((_,i)=>blend(a,b,i/(n-1)));for(let y=0;y<h;y++){const v=y/h*(n-1),i=Math.floor(v),f=clamp((v-i-.5)*2);c.fillStyle=C[i];c.fillRect(0,y,w,1);if(f>0){c.fillStyle=C[Math.min(n-1,i+1)];for(let x=0;x<w;x++)if(BAY[(y&3)*4+(x&3)]<f)c.fillRect(x,y,1,1)}}return e}
// 一片地方的横幅：天、远景、近景叠起来，横着接得上。往下沉多少由 --ty 定，省得只看见一片地
const landCss=i=>{const{a,b}=LAND[i],n=5;return`background:url(${src(`land${i+1}near`)}) 30% calc(100% + var(--ty))/calc(400*var(--p)) auto repeat-x,url(${src(`land${i+1}far`)}) 20% calc(100% + var(--ty))/calc(460*var(--p)) auto repeat-x,linear-gradient(${[...Array(n)].map((_,j)=>`${blend(a,b,j/(n-1))} ${j*16}% ${(j+1)*16}%`).join()})`};
