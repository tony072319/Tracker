'use strict';
// 画图。所有的图都从 art/ 里的大图上抠，抠哪一块写在 sprites.js 里（那份是 art3d/pack.py 写出来的）。
// 画布上用 draw，网页里用 pic。没下载好的图先空着，到了自己会补上。

const AT={};for(const f in SHEET)for(const n in SHEET[f].at||{})AT[n]=[f,...SHEET[f].at[n]]; // 名字 → 文件, x, y, 宽, 高, 左上角离原点 ox, oy, 一格几个像素
const IMG={},src=f=>`art/${f}.webp`;
// 要一张图。还没下好先回 null，下好了叫一声 got
let got_=null;const img=(f,again=2)=>{let i=IMG[f];if(!i&&SHEET[f]){i=IMG[f]=new Image;i.src=src(f);i.decode().then(()=>{i.ok=1;got_?.()},()=>{delete IMG[f];if(again)setTimeout(()=>img(f,again-1),900)})}return i?.ok?i:null};
const want=(...L)=>L.forEach(f=>img(f)),sheetOf=n=>AT[n]?.[0];

// 一张图的纯色影子：挨打时闪白用。记最近用过的几张
const SIL=new Map,sil=(n,col='#fff')=>{const k=n+col,had=SIL.get(k);if(had)return had;const s=AT[n],i=img(s[0]),e=document.createElement('canvas');e.width=Math.ceil(s[3]/2);e.height=Math.ceil(s[4]/2);const c=e.getContext('2d');c.drawImage(i,s[1],s[2],s[3],s[4],0,0,e.width,e.height);c.globalCompositeOperation='source-in';c.fillStyle=col;c.fillRect(0,0,e.width,e.height);SIL.set(k,e);if(SIL.size>14){const[o]=SIL.keys();SIL.get(o).width=0;SIL.delete(o)}return e};
// 把一张图画在画布上：x y 是它的原点（人物是两脚中间），U 是一格多少点。r 转，sx sy 压扁拉长，a 透明，lit 闪白
function draw(c,n,x,y,U,o){const s=AT[n],i=s&&img(s[0]);if(!i)return;const k=U/s[7];c.save();c.translate(x,y);if(o){if(o.r)c.rotate(o.r);if(o.a!=null)c.globalAlpha*=clamp(o.a)}c.scale(k*(o?.sx??1),k*(o?.sy??1));c.drawImage(i,s[1],s[2],s[3],s[4],s[5],s[6],s[3],s[4]);if(o?.lit>0){c.globalAlpha*=clamp(o.lit);c.drawImage(sil(n,o.col),s[5],s[6],s[3],s[4])}c.restore()}
const tallOf=n=>AT[n]?-AT[n][6]/AT[n][7]:2,wideOf=n=>AT[n]?AT[n][3]/AT[n][7]:2;

// ── 名字。pic('pet:4:1',72,'happy') 这样写，冒号后面是编号 ─────────────────────
const giOf=n=>{const g=gearAt(n);return n=='木剑'?'gi_arm_00':g?`gi_${{hold:'arm',hat:'hat',back:'back'}[g[1]]}_${two(LOOK[n])}`:''};
const NAME={ic:n=>'icon_'+n,mood:n=>'icon_m'+n,chest:n=>'icon_chest'+n,tool:c=>'icon_c'+c,skill:c=>'icon_k'+c,pet:(i,f,m)=>`pet_${i}${f||0}_${m||'ok'}`,boss:(c,p,m)=>`guard_${c}${p||0}_${m||'fight'}`,king:(i,_,m)=>`king_${two(+i)}_${m||'fight'}`,mob:(c,s,m)=>`mob_${c}${s||0}_${m||'fight'}`,
 home:i=>'town_h'+i,place:(i,l)=>form(+l)?`town_p${i}${form(+l)}`:'town_p00',town:n=>'town_'+n,gear:giOf};
const nameOf=(key,mood)=>{const[k,a,b]=key.split(':');return NAME[k](a,b,mood)};
// 网页里的一张图，装进 size 见方的格子。foot：脚踩着格子的底边
function pic(key,size,mood,cls=''){if(key=='kid')return kidPic(size,mood);const n=nameOf(key,mood),s=AT[n];if(!s)return`<i class="pic ${cls}" style="width:${size}px;height:${size}px"></i>`;
 const[W,H]=SHEET[s[0]].s,k=size/Math.max(s[3],s[4]),w=s[3]*k,h=s[4]*k,up=size-h,foot=/^(pet|king|mob|guard|town)/.test(n),r=v=>+v.toFixed(2);
 return`<i class="pic ${cls}" style="width:${r(w)}px;height:${r(h)}px;margin:${r(foot?up:up/2)}px ${r((size-w)/2)}px ${r(foot?0:up/2)}px;background:url(${src(s[0])}) ${r(-s[1]*k)}px ${r(-s[2]*k)}px/${r(W*k)}px ${r(H*k)}px no-repeat"></i>`}
// 一张大头：圆框里露出上半截。r 是圆框多大
function facePic(key,size,mood,zoom=1.7){const n=nameOf(key,mood),s=AT[n];if(!s)return'';const[W,H]=SHEET[s[0]].s,k=size*zoom/s[3],cx=-s[5]*k;
 return`<i class="pic facepic" style="width:${size}px;height:${size}px;background:url(${src(s[0])}) ${(size/2-cx-s[1]*k).toFixed(1)}px ${(size*.06-s[2]*k).toFixed(1)}px/${(W*k).toFixed(1)}px ${(H*k).toFixed(1)}px no-repeat"></i>`}

// ── 主角：十几块拼起来，胳膊腿能转，帽子、武器、背饰随便换 ───────────────────────
// 每一块都对着同一个原点（两脚中间），这里是转轴在哪
const PIV={neck:[0,-1.241],back:[-.15,-1.227],armN:[-.347,-1.068],armF:[.347,-1.138],legN:[-.217,-.471],legF:[.217,-.514],hand:[-.545,-.463]},AHOGE=['猫耳朵','兔耳朵','耳机','花环']; // 戴这几样，头顶那撮毛还露着
const kidParts=w=>({hat:w.hat&&gearAt(w.hat)?`hat_${two(LOOK[w.hat])}`:'',ahoge:!w.hat||AHOGE.includes(w.hat),arm:`arm_${two(LOOK[w.hold]??0)}`,back:w.back&&gearAt(w.back)?`back_${two(LOOK[w.back])}`:'',cape:!/披风/.test(w.back||'')});
// p 是姿势：armN 拿武器的手，wpn 武器，armF 另一只手，legN legF 腿，head 头，r 整个人，sx sy 压扁拉长，lit 闪白。弧度，顺时针为正
const IDLE={armN:.35,wpn:-.75,armF:.1};
function drawKid(c,x,y,U,w,m='ok',p=IDLE){const k=kidParts(w),o={lit:p.lit};c.save();c.translate(x,y);if(p.r)c.rotate(p.r);c.scale((p.sx??1)*(p.flip?-1:1),p.sy??1);if(p.a!=null)c.globalAlpha*=p.a;
 const at=(v,r,f)=>{const[a,b]=PIV[v];c.save();c.translate(a*U,b*U);c.rotate(r||0);c.translate(-a*U,-b*U);f();c.restore()},d=n=>draw(c,n,0,0,U,o);
 if(k.back)at('back',p.back,()=>d(k.back));if(k.cape)at('back',p.cape,()=>d('hero_cape'));
 at('armF',p.armF,()=>d('hero_armF'));at('legF',p.legF,()=>d('hero_legF'));at('legN',p.legN,()=>d('hero_legN'));d('hero_body');
 at('neck',p.head,()=>{d('hero_head_'+m);if(k.hat)d(k.hat);if(k.ahoge)d('hero_ahoge')});
 at('armN',p.armN,()=>{const[a,b]=PIV.hand;draw(c,k.arm,a*U,b*U,U,{r:p.wpn,...o});d('hero_armN')});c.restore()}
// 网页里的主角：同样几块，用 CSS 叠。h 是多高的格子，脚踩底边
function kidPic(h,m='ok',w=worn(),p=IDLE){const U=h/3.75,k=kidParts(w),r=v=>+v.toFixed(2);
 const one=(n,v,rot,cls='',inner='',at=[0,0])=>{const s=AT[n];if(!s)return'';const[W,H]=SHEET[s[0]].s,q=U/s[7],[a,b]=v?PIV[v]:[0,0];
  return`<i class="${cls}" style="left:${r(at[0]*U+s[5]*q)}px;top:${r(at[1]*U+s[6]*q)}px;width:${r(s[3]*q)}px;height:${r(s[4]*q)}px;background:url(${src(s[0])}) ${r(-s[1]*q)}px ${r(-s[2]*q)}px/${r(W*q)}px ${r(H*q)}px no-repeat;transform-origin:${r((a-at[0])*U-s[5]*q)}px ${r((b-at[1])*U-s[6]*q)}px;transform:rotate(${rot||0}rad)">${inner}</i>`};
 const spin=(v,rot,html,cls)=>{const[a,b]=PIV[v];return`<u class="${cls}" style="transform-origin:${r(a*U)}px ${r(b*U)}px;--r:${rot||0}rad">${html}</u>`}; // 一组一起转
 const hand=PIV.hand,arm=AT[k.arm]?(()=>{const s=AT[k.arm],[W,H]=SHEET[s[0]].s,q=U/s[7];return`<i style="left:${r(hand[0]*U+s[5]*q)}px;top:${r(hand[1]*U+s[6]*q)}px;width:${r(s[3]*q)}px;height:${r(s[4]*q)}px;background:url(${src(s[0])}) ${r(-s[1]*q)}px ${r(-s[2]*q)}px/${r(W*q)}px ${r(H*q)}px no-repeat;transform-origin:${r(-s[5]*q)}px ${r(-s[6]*q)}px;transform:rotate(${p.wpn||0}rad)"></i>`})():'';
 return`<span class="kid" style="width:${h}px;height:${h}px"><span>${spin('back',0,(k.back?one(k.back):'')+(k.cape?one('hero_cape'):''),'kb')}${spin('armF',p.armF,one('hero_armF'),'kf')}${one('hero_legF')}${one('hero_legN')}${one('hero_body')}${spin('neck',0,one('hero_head_'+m)+(k.hat?one(k.hat):'')+(k.ahoge?one('hero_ahoge'):''),'kh')}${spin('armN',p.armN,arm+one('hero_armN'),'kn')}</span></span>`}

// ── 每个月一片地方：天空上下两个颜色，飘的是什么 ──────────────────────────────
const LAND=[['雪原','#7db6f2','#dff0ff','snow'],['花灯镇','#463a8c','#ff9f8a','lamp'],['竹林','#8fdcc8','#f0fbd8','leaf','#9fd47a'],['花田','#8ed0ff','#ffe9f2','petal','#ffb3cb'],['云海','#8fa8f2','#ffe8d6','mist'],['荷塘','#6fc6ee','#e2fbef','petal','#ffc2dc'],['海边','#3fa9f2','#d6f6ff','bubble'],['高山牧场','#5fb4f5','#e6f7ff','petal','#ffffff'],['果园','#79c4f2','#fff3cf','leaf','#a9cf62'],['稻田','#6fb8ee','#ffe6b8','leaf','#ffd76a'],['枫林','#8fb8ea','#ffdcb8','leaf','#ff8a4f'],['星夜谷','#232456','#7a62b8','lamp']].map(([n,a,b,fx,col])=>({n,a,b,fx,col}));
const isNight=(d=new Date)=>d.getHours()<6||d.getHours()>=19,DARK=[1,11],seasonOf=(d=new Date)=>Math.floor(((d.getMonth()+10)%12)/3); // 0 春 1 夏 2 秋 3 冬
// 一片地方的小图，当横幅用：天、远景、近景叠起来
const landCss=i=>`background:url(${src(`land${i+1}near`)}) 30% 100%/auto 168% repeat-x,url(${src(`land${i+1}far`)}) 20% 60%/auto 120% repeat-x,linear-gradient(${LAND[i].a},${LAND[i].b} 70%)`;
