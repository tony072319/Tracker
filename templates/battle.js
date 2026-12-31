'use strict';
// 模板二：打怪。
// 今天要做的事就是今天这只怪的血，做完一件就扔过去砸它一下。以前的日子是战报里的一排怪。
(()=>{
const box=$('#bw'),cv=$('#bc'),cx=cv.getContext('2d'),msg=$('#bmsg'),field=$('#bfield'),moves=$('#moves'),log=$('#blist'),say=$('#bsay');

const foe=()=>FOE[(S.wave||0)%FOE.length],st=foeState(),me={cast:0,joy:0},fx=makeFx();
const catchUp=()=>{const next=sync();if(next){st.dead=0;st.come=now()}return next}; // 新加的事归到怪头上，来了下一只就让它从天上掉下来

// ── 舞台 ─────────────────────────────────────────────────
let W=0,H=0,D=1,HX=0,EX=0,FY=0,Z=1,shake=0;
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
 if(max)drawFoe(c,f,st,{x:EX,y:FY,z:Z,p,fall:H,t,dt});
 // 主角
 const cast=me.cast>t?1-(me.cast-t)/.34:0,joy=me.joy>t,arm=cast?cast<.4?2.4+cast:2.6-(cast-.4)*3:joy?2.1:1.15+Math.sin(t*2.4)*.06,hop=joy?Math.abs(Math.sin((me.joy-t)*8))*22:cast?Math.sin(cast*Math.PI)*12:0;
 shade(HX,38*Z);at(c,HX+(cast?Math.sin(cast*Math.PI)*16:0),FY-hop*Z,cast?.12*Math.sin(cast*Math.PI):0,[Z,Z*(1+Math.sin(t*2.8)*.014)],c=>kid(c,{t,look:joy?0:6,mood:joy?'happy':t%3.9<.13?'shut':max&&!st.dead?'fight':'ok',arms:joy?[2.1,2.1]:[.4,arm],...S.wear}));
 fx.draw(c,dt,Z,FY);
}
let hush=0;const tell=(text,ms=2600)=>{say.textContent=text;say.hidden=false;clearTimeout(hush);hush=setTimeout(()=>say.hidden=true,ms)};

// ── 出招：身体扔哑铃，学习扔书，工作扔锤子，生活扔爱心；硬仗的个头最大 ─────────
function strike(k,clear){
 me.cast=now()+.34;const s=[.8,1.15,2][k.s],hit=()=>{
  pend.delete(k.id);const x=SIZE[k.s].x,n=left(),r=cv.getBoundingClientRect(),X=r.left+EX,Y=r.top+FY-92*Z;
  st.hurt=now()+.34;st.push=[9,15,30][k.s];shake=[2,4,10][k.s];fx.boom(EX-18*Z,FY-78*Z,[.8,1,1.6][k.s]);fx.toss(EX,FY-70*Z,[3,5,12][k.s]);SND.hit();render();
  floatText(X-26*Z,Y-2,BONK[k.c]+'！','bonk');setTimeout(()=>floatText(X+34*Z,Y+6,'-'+x,'hit'),120);
  msg.textContent=`${k.t}，打掉 ${x} 血。`;if(n&&Math.random()<.7)setTimeout(()=>tell(pick(OUCH),1500),200);
  if(!n){say.hidden=true;st.dead=now()+.3;const f=foe().n;setTimeout(()=>{me.joy=now()+2;SND.open();fx.toss(EX,FY-70*Z,26,1.3);msg.textContent=`${f}倒了。${clear?`今天全做完，再加 ${CLEAR_XP} 点。`:''}`},calm?0:480)}
  reward(n?1100:2300)};
 calm?hit():setTimeout(()=>pend.has(k.id)&&fx.shoot({x0:HX+30*Z,y0:FY-64*Z,x1:EX-16*Z,y1:FY-78*Z,up:78*Z,c:k.c,s,hit}),120)}

// ── 指令台 ────────────────────────────────────────────────
function render(){
 if(catchUp())msg.textContent=`又来了一只${foe().n}。`;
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

// ── 背包、战报的按钮 ─────────────────────────────────────────
$('#blog').onclick=()=>{SND.tap();report(todo().length?1:0)};$('#bbag').onclick=()=>{SND.tap();openPop(`${head('背包')}${stats()}${closet()}<h3>怎么算</h3>${RULES}`,'wide')};
pop.addEventListener('click',e=>{const d=e.target.closest('button[data-day]');if(tpl!='battle'||!d)return;SND.tap();report(+d.dataset.day);pop.querySelector(`[data-day="${d.dataset.day}"]`).focus()});

VIEWS.battle={talk:'喊一招',render,size,draw,
 done(k,from,clear){pend.add(k.id);SND.tap();render();strike(k,clear)},leave(){pend.clear();fx.clear()},
 undo(k){pend.delete(k.id);render();msg.textContent=`撤回了${k.t}，${foe().n}长回 ${SIZE[k.s].x} 血。`},
 added(list){const a=list.filter(o=>o.kind!=2),next=catchUp();render();if(list.length)msg.textContent=!a.length?'记下了，经验 +10。':next?`又来了一只${foe().n}，${left()} 血。`:`多了 ${a.length} 招，${foe().n}长了 ${sum(a)} 血。`;if(next)setTimeout(()=>tell(pick(foe().say)),700)},
 wore(){me.joy=now()+1.6},
 reward(l){const t=TITLE.find(x=>x[0]==l);render();openPop(`<h2>升到 ${l} 级</h2>${t?`<p>称号换成「${t[1]}」。</p>`:''}${chestHtml()}`,S.gear.length>=GEAR.length?'':'must')}};
msg.textContent='今天要做的事就是它的血。做完哪件，就点哪招。';
setInterval(()=>{if(tpl=='battle'&&!document.hidden&&!pop.open&&!talk.open&&say.hidden&&left()&&!st.dead)tell(pick(foe().say))},9000);
setTimeout(()=>tell(foe().say[0],3600),1200);
})();
