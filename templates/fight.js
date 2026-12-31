'use strict';
// 模板二（打怪）和模板三（养成）共用：今天这只怪的血、扔过去的东西、称号、装备、宝箱。

// ── 今天要做的事，就是今天这只怪的血 ─────────────────────────────
const mine=()=>S.tasks.filter(k=>k.w==S.wave),pend=new Set; // pend：点了、还没砸到的
const left=()=>sum(mine().filter(k=>!k.at||pend.has(k.id)));
function sync(){ // 新加的事算到当前这只怪头上；它已经倒了、或者收服了，就来下一只
 const fresh=S.tasks.filter(k=>k.w==null);if(!fresh.length)return false;
 const old=mine(),next=S.wave!=null&&(S.caught.includes(S.wave)||old.length>0&&old.every(k=>k.at));S.wave=(S.wave||0)+(next?1:0);S.tasks.forEach(k=>{if(k.w==null||next&&!k.at)k.w=S.wave});return next}

// ── 画大怪：血越少越慌，倒了就压扁，头上转星星。st 记着它现在怎么了 ───────────
const foeState=()=>({come:-9,hurt:0,push:0,dead:0,wob:0});
function drawFoe(c,f,st,{x,y,z,p,fall,t,dt}){
 const age=t-st.come,drop=age<.45?(1-(age/.45)**2)*fall:0,land=age>.45&&age<.75?Math.sin((age-.45)/.3*Math.PI)*.22:0,hurt=st.hurt>t,q=hurt?Math.sin((st.hurt-t)*22)*.13:0,dead=st.dead&&t>st.dead,k=dead?Math.min(1,(t-st.dead)/.18):0;
 st.push*=Math.pow(.002,dt);oval(c,x,y,62*z*(1+k*.2),12.4*z*(1+k*.2),'rgba(40,20,60,.35)');const br=Math.sin(t*2.4)*.018*(1-k),wob=st.wob>t?Math.sin(t*34)*.07:p<.4&&!dead?Math.sin(t*22)*.012:0;
 at(c,x+st.push,y-drop,wob+st.push*.004,[z*(1-br+land+q+k*.3)*1.02,z*(1+br-land-q-k*.5)*1.02],c=>f.d(c,dead?'dizzy':hurt?'hurt':p>.62?'lazy':'ok',t));
 if(!dead&&!hurt&&p<=.62)for(let i=0;i<(p<.35?3:1);i++){const a=(t*.9+i*.37)%1;at(c,x+(i%2?-1:1)*(52+a*16)*z,y-(118-a*26)*z,0,z*.8*(1-a*.4),c=>path(c,'M0-9C5-2 7 1 7 5C7 10 4 12 0 12C-4 12-7 10-7 5C-7 1-5-2 0-9Z','#8fdcf2',2.8))}
 if(dead)for(let i=0;i<4;i++){const a=t*3+i*Math.PI/2;star(c,x+Math.cos(a)*48*z,y-(88+Math.sin(a)*10)*z,9*z,'#ffe27a',2.8)}}

// ── 扔出去的东西、砸中的白星、碎片 ────────────────────────────────
function makeFx(){let shots=[],bits=[],stars=[];return{
 clear(){shots=[]},
 shoot(o){shots.push({a:0,...o})}, // x0 y0 到 x1 y1，拱多高 up，类别 c，大小 s，到了做什么 hit
 boom(x,y,s){stars.push({x,y,l:1,s})},
 toss(x,y,n,v=1){if(!calm)for(let i=0;i<n;i++)bits.push({x,y,vx:(Math.random()-.55)*420*v,vy:-Math.random()*320*v-120,l:.8+Math.random()*.7,r:5+Math.random()*6,c:pick(['#ffe27a','#ff8fa0','#fff','#8fe0c0'])})},
 draw(c,dt,z,floor){
  shots=shots.filter(o=>{o.a+=dt/.36;if(o.a>=1){o.hit();return false}at(c,o.x0+(o.x1-o.x0)*o.a,o.y0+(o.y1-o.y0)*o.a-Math.sin(o.a*Math.PI)*o.up,o.a*8,z*o.s,c=>{c.translate(0,22);TOOL[o.c](c)});return true});
  stars=stars.filter(o=>{o.l-=dt*3.2;if(o.l<=0)return false;const s=1.25-o.l*.5;c.globalAlpha=Math.min(1,o.l*2.4);const q=new Path2D;for(let i=0;i<18;i++){const a=i*Math.PI/9,r=(i%2?30:58)*s*o.s*z;q.lineTo(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r)}q.closePath();inked(c,q,'#fff',3.6);c.globalAlpha=1;return true});
  bits=bits.filter(b=>(b.l-=dt)>0);for(const b of bits){b.vy+=640*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>floor-4){b.y=floor-4;b.vy*=-.45;b.vx*=.6}c.globalAlpha=clamp(b.l*3);star(c,b.x,b.y,b.r,b.c,2.4);c.globalAlpha=1}}}}
const BONK=['砰','啪','咚','啵'],OUCH=['哎哟！','别打别打。','我错了嘛。'];

// ── 称号和装备 ─────────────────────────────────────────────
const TITLE=[[1,'新人'],[3,'冒险者'],[8,'老手'],[14,'高手'],[22,'宗师']],titleAt=l=>TITLE.filter(t=>t[0]<=l).at(-1)[1];
const RARE=['普通','稀有','传说'],ODDS=[65,28,7];
// 箱子里能开出什么：名字、戴头上还是拿手里、稀有度
const GEAR=[['小芽','hat',0],['草帽','hat',0],['贝雷帽','hat',0],['厨师帽','hat',0],['平底锅','hold',0],['大铅笔','hold',0],['猫耳朵','hat',1],['蘑菇帽','hat',1],['巫师帽','hat',1],['皇冠','hat',2],['星星棒','hold',2]];
const ADVICE=['去楼下走两圈。','翻几页书。','把那封邮件回了。','给朋友打个电话。'];
const wearing=g=>S.wear[g[1]]==g[0],suit=()=>`${S.wear.hat||''}+${S.wear.hold||''}`,portrait=()=>pic('kid:'+suit(),132,'happy');
// 自己的样子和四样本事
function stats(){const v=CAT.map((_,c)=>Math.round(sum([...S.days.flatMap(d=>d.list),...done()].filter(k=>k.c==c))/10)),m=Math.max(...v),low=v.indexOf(Math.min(...v));
 return`<div class="self"><span class="suit">${portrait()}</span><ul class="stat">${CAT.map((c,i)=>`<li><b>${c.a}</b><span class="bar s${i}"><i style="width:${v[i]/m*100}%"></i></span><em>${v[i]}</em></li>`).join('')}</ul></div><p>${CAT[low].a}最低。${ADVICE[low]}</p>`}
// 衣柜：点哪件就穿哪件
const closet=()=>`<h3>点一下就换上，还差&nbsp;${GEAR.length-S.gear.length}&nbsp;件集齐</h3><ul class="gears">${GEAR.map((g,i)=>S.gear.includes(g[0])?`<li><button type="button" data-wear="${i}" aria-pressed="${wearing(g)}">${pic(g[1]+':'+g[0],50)}<span>${g[0]}</span></button></li>`:`<li class="dim">${pic(g[1]+':'+g[0],50)}<span>${RARE[g[2]]}</span></li>`).join('')}</ul>`;
// 升级的箱子。开箱：先抽稀有度，再在没有的里面挑一件
const chestHtml=()=>S.gear.length>=GEAR.length?'<p>箱子都开完了。</p><button type="button" class="big x">接着来</button>':`<button type="button" class="chest" data-chest aria-label="打开宝箱">${pic('chest:shut',150)}</button><p>点一下箱子。</p>`;
function unbox(){
 const free=GEAR.map((g,i)=>i).filter(i=>!S.gear.includes(GEAR[i][0])),has=[0,1,2].filter(r=>free.some(i=>GEAR[i][2]==r));let q=Math.random()*has.reduce((s,r)=>s+ODDS[r],0);const r=has.find(r=>(q-=ODDS[r])<0)??has[0];
 const i=pick(free.filter(i=>GEAR[i][2]==r)),g=GEAR[i];S.gear.push(g[0]);SND.open();const w={...S.wear,[g[1]]:g[0]};
 openPop(`<h2>${g[0]}</h2><p>${RARE[r]}的，收进背包了。</p><div class="loot r${r}">${pic(`kid:${w.hat||''}+${w.hold||''}`,190,'happy')}</div><div class="two"><button type="button" class="big" data-on="${i}">${g[1]=='hat'?'戴上':'拿着'}</button><button type="button" class="plain x">先收着</button></div>`)}
document.addEventListener('click',e=>{const w=e.target.closest('[data-wear]'),on=e.target.closest('[data-on]');
 if(w){const g=GEAR[w.dataset.wear];S.wear[g[1]]=wearing(g)?g[1]=='hold'?'木剑':'':g[0];SND.pop();document.querySelectorAll('[data-wear]').forEach(b=>b.setAttribute('aria-pressed',wearing(GEAR[b.dataset.wear])));document.querySelectorAll('.suit').forEach(b=>fill(b,portrait()))}
 else if(e.target.closest('[data-chest]'))unbox();
 else if(on){const g=GEAR[on.dataset.on];S.wear[g[1]]=g[0];pop.close();view().wore?.();SND.open()}});
