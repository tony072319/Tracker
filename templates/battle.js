'use strict';
// 模板二：打怪。
// 今天要做的事就是今天这只怪的血，做完一件就扔过去砸它一下。以前的日子是战报里的一排怪。
(()=>{
const box=$('#bw'),cv=$('#bc'),cx=cv.getContext('2d'),msg=$('#bmsg'),field=$('#bfield'),moves=$('#moves'),log=$('#blist'),say=$('#bsay');

const TITLE=[[1,'新人'],[3,'冒险者'],[8,'老手'],[14,'高手'],[22,'宗师']],titleAt=l=>TITLE.filter(t=>t[0]<=l).at(-1)[1];
const RARE=['普通','稀有','传说'],ODDS=[65,28,7];
// 箱子里能开出什么：名字、戴头上还是拿手里、稀有度
const GEAR=[['小芽','hat',0],['草帽','hat',0],['贝雷帽','hat',0],['厨师帽','hat',0],['平底锅','hold',0],['大铅笔','hold',0],['猫耳朵','hat',1],['蘑菇帽','hat',1],['巫师帽','hat',1],['皇冠','hat',2],['星星棒','hold',2]];
const BONK=['砰','啪','咚','啵'],OUCH=['哎哟！','别打别打。','我错了嘛。'];
const ADVICE=['去楼下走两圈。','翻几页书。','把那封邮件回了。','给朋友打个电话。'];

// ── 怪和血 ────────────────────────────────────────────────
const mine=()=>S.tasks.filter(k=>k.w==S.wave),pend=new Set; // pend：点了、还没砸到的
const left=()=>sum(mine().filter(k=>!k.at||pend.has(k.id))),foe=()=>FOE[(S.wave||0)%FOE.length];
const st={come:-9,hurt:0,push:0,dead:0,wob:0},me={cast:0,joy:0,ouch:0};
function sync(){ // 新加的事算到当前这只怪头上；它已经倒了，就来下一只
 const fresh=S.tasks.filter(k=>k.w==null);if(!fresh.length)return false;
 const old=mine(),next=S.wave!=null&&old.length>0&&old.every(k=>k.at);S.wave=(S.wave||0)+(next?1:0);fresh.forEach(k=>k.w=S.wave);
 if(next){st.dead=0;st.come=now()}return next}

// ── 舞台 ─────────────────────────────────────────────────
let W=0,H=0,D=1,HX=0,EX=0,FY=0,Z=1,shake=0,shots=[],bits=[],stars=[];
function size(){
 const b=box.getBoundingClientRect();if(!b.width||tpl!='battle')return;
 W=b.width;H=b.height;D=Math.min(devicePixelRatio||1,3);cv.width=W*D;cv.height=H*D;cv.style.width=W+'px';cv.style.height=H+'px';
 Z=clamp(Math.min((H-134)/160,W/330),.7,2.4);const g=Math.min(W*.27,135*Z);HX=W/2-g*1.06;EX=W/2+g*.78;FY=H-26;
 document.body.style.setProperty('--sky','#ffb84d');document.body.style.setProperty('--on','#3b2233')}
const shade=(x,w)=>oval(cx,x,FY,w,w*.2,'rgba(40,20,60,.35)');
function draw(t,dt){
 if(!W)return;const c=cx,f=foe(),max=sum(mine()),hp=left(),p=max?hp/max:0;
 c.setTransform(D,0,0,D,0,0);c.lineJoin=c.lineCap='round';shake*=Math.pow(.004,dt);if(!calm&&shake>.3)c.translate((Math.random()-.5)*shake*2,(Math.random()-.5)*shake*2);
 // 一圈放射光，中心在怪身后；地面和下面的指令台连成一片
 c.fillStyle='#ffb84d';c.fillRect(-20,-20,W+40,H+40);c.fillStyle='#ffc873';const ex=EX,ey=FY-70*Z;for(let i=0;i<12;i++){const a=i*Math.PI/6+(calm?0:t*.06),r=W+H;c.beginPath();c.moveTo(ex,ey);c.lineTo(ex+Math.cos(a)*r,ey+Math.sin(a)*r);c.lineTo(ex+Math.cos(a+.262)*r,ey+Math.sin(a+.262)*r);c.fill()}
 const g=new Path2D(`M-20 ${H+30}V${FY-8}C${W*.2} ${FY-26} ${W*.32} ${FY-20} ${W*.5} ${FY-14}S${W*.84} ${FY-28} ${W+20} ${FY-12}V${H+30}Z`);inked(c,g,'#5b4a8f',4);
 // 怪：血越少越慌；倒了就压扁，头上转星星
 if(max){const age=t-st.come,drop=age<.45?(1-(age/.45)**2)*H:0,land=age>.45&&age<.75?Math.sin((age-.45)/.3*Math.PI)*.22:0,hurt=st.hurt>t,q=hurt?Math.sin((st.hurt-t)*22)*.13:0,dead=st.dead&&t>st.dead,k=dead?Math.min(1,(t-st.dead)/.18):0;
  st.push*=Math.pow(.002,dt);shade(EX,62*Z*(1+k*.2));const br=Math.sin(t*2.4)*.018*(1-k),wob=st.wob>t?Math.sin(t*34)*.07:p<.4&&!dead?Math.sin(t*22)*.012:0;
  at(c,EX+st.push,FY-drop,wob+st.push*.004,[Z*(1-br+land+q+k*.3)*1.02,Z*(1+br-land-q-k*.5)*1.02],c=>f.d(c,dead?'dizzy':hurt?'hurt':p>.62?'lazy':'ok',t));
  if(!dead&&!hurt&&p<=.62)for(let i=0;i<(p<.35?3:1);i++){const a=(t*.9+i*.37)%1;at(c,EX+(i%2?-1:1)*(52+a*16)*Z,FY-(118-a*26)*Z,0,Z*.8*(1-a*.4),c=>path(c,'M0-9C5-2 7 1 7 5C7 10 4 12 0 12C-4 12-7 10-7 5C-7 1-5-2 0-9Z','#8fdcf2',2.8))}
  if(dead)for(let i=0;i<4;i++){const a=t*3+i*Math.PI/2;star(c,EX+Math.cos(a)*48*Z,FY-(88+Math.sin(a)*10)*Z,9*Z,'#ffe27a',2.8)}}
 // 主角
 const cast=me.cast>t?1-(me.cast-t)/.34:0,joy=me.joy>t,arm=cast?cast<.4?2.4+cast:2.6-(cast-.4)*3:joy?2.1:1.15+Math.sin(t*2.4)*.06,hop=joy?Math.abs(Math.sin((me.joy-t)*8))*22:cast?Math.sin(cast*Math.PI)*12:0;
 shade(HX,38*Z);at(c,HX+(cast?Math.sin(cast*Math.PI)*16:0),FY-hop*Z,cast?.12*Math.sin(cast*Math.PI):0,[Z,Z*(1+Math.sin(t*2.8)*.014)],c=>kid(c,{t,look:joy?0:6,mood:joy?'happy':t%3.9<.13?'shut':max&&!st.dead?'fight':'ok',arms:joy?[2.1,2.1]:[.4,arm],...S.wear}));
 // 扔出去的东西、星星碎片
 shots=shots.filter(o=>{o.a+=dt/.36;if(o.a>=1){o.hit();return false}const x=HX+30*Z+(EX-HX-46*Z)*o.a,y=FY-(64+Math.sin(o.a*Math.PI)*78+o.a*14)*Z;at(c,x,y,o.a*8,Z*o.s,c=>{c.translate(0,22);TOOL[o.c](c)});return true});
 stars=stars.filter(o=>{o.l-=dt*3.2;if(o.l<=0)return false;const s=1.25-o.l*.5;c.globalAlpha=Math.min(1,o.l*2.4);const q=new Path2D;for(let i=0;i<18;i++){const a=i*Math.PI/9,r=(i%2?30:58)*s*o.s*Z;q.lineTo(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r)}q.closePath();inked(c,q,'#fff',3.6);c.globalAlpha=1;return true});
 bits=bits.filter(b=>(b.l-=dt)>0);for(const b of bits){b.vy+=640*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>FY-4){b.y=FY-4;b.vy*=-.45;b.vx*=.6}c.globalAlpha=clamp(b.l*3);star(c,b.x,b.y,b.r,b.c,2.4);c.globalAlpha=1}
}
const toss=(n,v=1)=>{if(!calm)for(let i=0;i<n;i++)bits.push({x:EX,y:FY-70*Z,vx:(Math.random()-.55)*420*v,vy:-Math.random()*320*v-120,l:.8+Math.random()*.7,r:5+Math.random()*6,c:pick(['#ffe27a','#ff8fa0','#fff','#8fe0c0'])})};
let hush=0;const tell=(text,ms=2600)=>{say.textContent=text;say.hidden=false;clearTimeout(hush);hush=setTimeout(()=>say.hidden=true,ms)};

// ── 出招：身体扔哑铃，学习扔书，工作扔锤子，生活扔爱心；硬仗的个头最大 ─────────
function strike(k,clear,up){
 me.cast=now()+.34;const s=[.8,1.15,2][k.s],hit=()=>{
  pend.delete(k.id);const x=SIZE[k.s].x,n=left(),r=cv.getBoundingClientRect(),X=r.left+EX,Y=r.top+FY-92*Z;
  st.hurt=now()+.34;st.push=[9,15,30][k.s];shake=[2,4,10][k.s];stars.push({x:EX-18*Z,y:FY-78*Z,l:1,s:[.8,1,1.6][k.s]});toss([3,5,12][k.s]);SND.hit();render();
  floatText(X-26*Z,Y-2,BONK[k.c]+'！','bonk');setTimeout(()=>floatText(X+34*Z,Y+6,'-'+x,'hit'),120);
  msg.textContent=`${k.t}，打掉 ${x} 血。`;if(n&&Math.random()<.7)setTimeout(()=>tell(pick(OUCH),1500),200);
  if(!n){say.hidden=true;st.dead=now()+.3;const f=foe().n;setTimeout(()=>{me.joy=now()+2;SND.open();toss(26,1.3);msg.textContent=`${f}倒了。${clear?`今天全做完，再加 ${CLEAR_XP} 点。`:''}`},calm?0:480)}
  if(up)reward(n?1100:2300)};
 calm?hit():setTimeout(()=>shots.push({a:0,c:k.c,s,hit}),120)}

// ── 指令台 ────────────────────────────────────────────────
function render(){
 if(sync())msg.textContent=`又来了一只${foe().n}。`;
 const L=level(S.total),f=foe(),max=sum(mine()),n=left(),a=todo(),b=logOf(done(),S.notes),had=moves.contains(document.activeElement);
 if(n&&st.dead){st.dead=0;st.come=now()}else if(!n&&max&&!pend.size&&!st.dead)st.dead=now();
 $('#blv').textContent=L.l+' 级';$('#btitle').textContent=titleAt(L.l);setBar($('#bbar'),L);$('#bnext').textContent=`还差 ${L.n-L.x} 点升级`;
 $('#fname').textContent=max?f.n:'还没有怪';$('#fhp').textContent=max?n?`还剩 ${n}`:'倒了':'';for(const e of['#fbar','#fghost'])$(e).style.width=max?n/max*100+'%':'0';
 fill(moves,(a.length?`<ul class="mv">${a.map(k=>`<li><button type="button" class="move m${k.c}" data-id="${k.id}" aria-label="做完：${esc(k.t)}，加 ${SIZE[k.s].x} 点">${pic('tool:'+k.c,[32,38,46][k.s])}<span>${esc(k.t)}<em>${CAT[k.c].a} +${SIZE[k.s].x}</em></span></button></li>`).join('')}</ul>`:`<p class="none">${b.length?'今天没有要打的了。想到别的，再喊一招。':'今天还没有怪。喊一招，它就来了。'}</p>`));
 fill(log,(b.length?`<h3>今天打过的</h3>${b.map(k=>`<p class="did">${k.note?pic('note',26):pic('tool:'+k.c,26)}<span>${esc(k.t)}</span>${k.id?`<button type="button" data-undo="${k.id}" aria-label="撤回：${esc(k.t)}">撤回</button>`:''}</p>`).join('')}`:'')+'<p class="soft">示例内容，刷新会还原。</p>');
 if(had)moves.querySelector('.move')?.focus()}
field.onclick=e=>{const a=e.target.closest('[data-id]'),b=e.target.closest('[data-undo]');if(a)finish(+a.dataset.id,a);else if(b)undo(+b.dataset.undo)};
cv.onclick=e=>{const x=e.clientX-cv.getBoundingClientRect().left,f=foe(),L=level(S.total);SND.tap();
 if(Math.abs(x-EX)<80*Z&&mine().length){if(st.dead)tell('……');else{st.wob=now()+.35;tell(pick(f.say))}}
 else if(Math.abs(x-HX)<54*Z){me.joy=now()+.8;msg.textContent=`再有 ${L.n-L.x} 点就到 ${L.l+1} 级，能开一个箱子。`}};

// ── 战报：最近四周，一天一只怪 ───────────────────────────────────
function report(n){
 const all=[...Array(28)].map((_,j)=>27-j),day=i=>i?S.days[i-1]:{list:done(),note:S.notes.map(x=>x.t).join(' '),left:todo().length};
 const how=i=>{const d=day(i);return!d.list.length?'rest':d.left?i?'fled':'now':'won'},WORD={rest:'歇着',fled:'逃了',now:'正在打',won:'打倒了'},cnt=s=>all.filter(i=>how(i)==s).length,d=day(n),dt=dayAgo(n);
 openPop(`${head('战报')}<p>四周打倒 ${cnt('won')} 只，逃了 ${cnt('fled')} 只，歇了 ${cnt('rest')} 天。</p>
 <div class="cal foes">${all.slice(0,7).map(i=>`<b>${week(dayAgo(i))}</b>`).join('')}${all.map(i=>`<button type="button" data-day="${i}" class="${how(i)}${i==n?' on':''}" aria-label="${md(dayAgo(i))}，${WORD[how(i)]}">${how(i)=='rest'?'<i></i>':pic('foe:'+(i?hash(i,9)*4|0:(S.wave||0)%4),36,how(i)=='won'?'dizzy':'lazy')}<span>${dayAgo(i).getDate()}</span></button>`).join('')}</div>
 <article><h3>${n?`${md(dt)} 周${week(dt)}`:'今天'}，${WORD[how(n)]}<b>${d.list.length&&n?`+${dayXp(d)}`:''}</b></h3>${d.note?`<p class="note">${esc(d.note)}</p>`:''}<p>${d.list.length?esc(d.list.map(k=>k.t).join('、')):'什么都没安排。'}</p></article>`,'wide')}

// ── 背包：点哪件就穿哪件 ────────────────────────────────────────
const wearing=g=>S.wear[g[1]]==g[0],suit=()=>`${S.wear.hat||''}+${S.wear.hold||''}`;
function bag(){
 const v=CAT.map((_,c)=>Math.round(sum([...S.days.flatMap(d=>d.list),...done()].filter(k=>k.c==c))/10)),m=Math.max(...v),low=v.indexOf(Math.min(...v)),l=S.claimed;
 openPop(`${head('背包')}<div class="self"><span id="suit">${pic('kid:'+suit(),132,'happy')}</span><ul class="stat">${CAT.map((c,i)=>`<li><b>${c.a}</b><span class="bar s${i}"><i style="width:${v[i]/m*100}%"></i></span><em>${v[i]}</em></li>`).join('')}</ul></div><p>${CAT[low].a}最低。${ADVICE[low]}</p>
 <h3>点一下就换上，还差 ${GEAR.length-S.gear.length} 件集齐</h3><ul class="gears">${GEAR.map((g,i)=>S.gear.includes(g[0])?`<li><button type="button" data-wear="${i}" aria-pressed="${wearing(g)}">${pic(g[1]+':'+g[0],50)}<span>${g[0]}</span></button></li>`:`<li class="dim">${pic(g[1]+':'+g[0],50)}<span>${RARE[g[2]]}</span></li>`).join('')}</ul><h3>怎么算</h3>${RULES}`,'wide')}
$('#blog').onclick=()=>{SND.tap();report(todo().length?1:0)};$('#bbag').onclick=()=>{SND.tap();bag()};
pop.addEventListener('click',e=>{const d=e.target.closest('[data-day]'),w=e.target.closest('[data-wear]'),c=e.target.closest('[data-chest]'),on=e.target.closest('[data-on]');if(tpl!='battle')return;
 if(d&&d.tagName=='BUTTON'){SND.tap();report(+d.dataset.day);pop.querySelector(`[data-day="${d.dataset.day}"]`).focus()}
 else if(w){const g=GEAR[w.dataset.wear];S.wear[g[1]]=wearing(g)?g[1]=='hold'?'木剑':'':g[0];SND.pop();pop.querySelectorAll('[data-wear]').forEach(b=>b.setAttribute('aria-pressed',wearing(GEAR[b.dataset.wear])));fill($('#suit'),pic('kid:'+suit(),132,'happy'))}
 else if(c)unbox();else if(on){const g=GEAR[on.dataset.on];S.wear[g[1]]=g[0];pop.close();me.joy=now()+1.6;SND.open()}});
// 开箱：先抽稀有度，再在没有的里面挑一件
function unbox(){
 const free=GEAR.map((g,i)=>i).filter(i=>!S.gear.includes(GEAR[i][0])),has=[0,1,2].filter(r=>free.some(i=>GEAR[i][2]==r));let q=Math.random()*has.reduce((s,r)=>s+ODDS[r],0);const r=has.find(r=>(q-=ODDS[r])<0)??has[0];
 const i=pick(free.filter(i=>GEAR[i][2]==r)),g=GEAR[i];S.gear.push(g[0]);SND.open();const w={...S.wear,[g[1]]:g[0]};
 openPop(`<h2>${g[0]}</h2><p>${RARE[r]}的，收进背包了。</p><div class="loot r${r}">${pic(`kid:${w.hat||''}+${w.hold||''}`,190,'happy')}</div><div class="two"><button type="button" class="big" data-on="${i}">${g[1]=='hat'?'戴上':'拿着'}</button><button type="button" class="plain x">先收着</button></div>`)}

VIEWS.battle={talk:'喊一招',render,size,draw,
 done(k,from,clear,up){pend.add(k.id);SND.tap();render();strike(k,clear,up)},
 undo(k){pend.delete(k.id);render();msg.textContent=`撤回了${k.t}，${foe().n}长回 ${SIZE[k.s].x} 血。`},
 added(list){const a=list.filter(o=>o.kind!=2),next=sync();render();if(list.length)msg.textContent=!a.length?'记下了，经验 +10。':next?`又来了一只${foe().n}，${sum(a)} 血。`:`多了 ${a.length} 招，${foe().n}长了 ${sum(a)} 血。`;if(next)setTimeout(()=>tell(pick(foe().say)),700)},
 reward(l){const t=TITLE.find(x=>x[0]==l),all=S.gear.length>=GEAR.length;render();
  openPop(`<h2>升到 ${l} 级</h2>${t?`<p>称号换成「${t[1]}」。</p>`:''}${all?'<p>箱子都开完了。</p><button type="button" class="big x">继续打</button>':`<button type="button" class="chest" data-chest aria-label="打开宝箱">${pic('chest:shut',150)}</button><p>点一下箱子。</p>`}`,all?'':'must')}};
msg.textContent='今天要做的事就是它的血。做完哪件，就点哪招。';
setInterval(()=>{if(tpl=='battle'&&!document.hidden&&!pop.open&&!talk.open&&say.hidden&&left()&&!st.dead)tell(pick(foe().say))},9000);
setTimeout(()=>tell(foe().say[0],3600),1200);
})();
