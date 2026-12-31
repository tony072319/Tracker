'use strict';
// 模板一：小星球。
// 要做的事是睡在土里的种子，做完就醒过来，长到地面上。一天一块地，转一转就翻到前几天。
(()=>{
const root=$('#planet'),cv=$('#pc'),cx=cv.getContext('2d'),soil=$('#psoil'),list=$('#plist'),say=$('#psay'),book=$('#pbook');
const RAD=Math.PI/180,SOIL=['#935c48','#824c3c','#704034'],GRASS='#8bd66a';
// 天色跟着当地时间走：天、外圈、内圈、星星、云、字
const SKY={morning:['#ffcfae','#ffdcc0','#ffe9d4','#fff','#fff','#3b2233'],day:['#8fdce6','#a6e5ea','#c0eeee','#fff','#fff','#3b2233'],dusk:['#f8a598','#fbb9a4','#fdcfb4','#fff3c9','#ffe9dc','#3b2233'],night:['#2b3566','#36427a','#43518e','#ffe27a','#5d6cab','#fff']};
const hour=()=>new Date().getHours(),sky=(h=hour())=>h<5||h>=20?'night':h<9?'morning':h<17?'day':'dusk';
const LINES=[['腿酸了，值。','出了一身汗，舒服。'],['脑子又多一道弯。','记住了，真的。'],['这块石头总算搬走了。','可以放心睡了。'],['家里亮堂多了。','心里也干净了。']];

// ── 星球多大、转到哪 ─────────────────────────────────────────
let W=0,H=0,V=0,D=1,R=300,X=0,Y=0,Z=1,round=false,day=0,rot=-7,aim=-7,drag=null,jolt=0;
const TOP=46; // 顶上那一行按钮的高度
const mid=n=>n?-24-49*(n-.5):-4; // 第 n 天前那块地的正中（度），今天在最上面，往左越来越早
const cam=n=>n?-mid(n):-7; // 看第 n 天时星球转到哪。看今天要偏右一点，房子才露得全
const near=a=>((a+180)%360+360)%360-180;
function size(){
 const b=root.getBoundingClientRect();if(!b.width||tpl!='planet')return;
 W=b.width;H=b.height;const side=H<=480&&W>=600;V=side?W*.46:W>=1000?W-410:W;D=Math.min(devicePixelRatio||1,3);R=Math.min((H-TOP-216)/2,(V-180)/2,420);round=R>=205;X=V/2;root.classList.toggle('side',side); // V 是星球占的宽；side 是手机横着拿
 if(round){Y=H-62-R;Z=R/290} // 整颗星球
 else{R=Math.max(V*.84,280);Y=(side?H-92:clamp(H*.395,232,390))+R;Z=clamp(V/390,.86,1.25)} // 屏幕窄，只看见上半边
 cv.width=W*D;cv.height=H*D;cv.style.width=W+'px';cv.style.height=H+'px';
 const w=side?W-V:round?R*1.4:V,top=side?0:Y-R+31*Z;Object.assign(soil.style,{left:(side?V:X-w/2)+'px',width:w+'px',top:top+'px',height:(round?Y+R*.84:H)-top+'px'});
 const k=SKY[sky()];document.body.style.setProperty('--sky',k[0]);document.body.style.setProperty('--on',k[5])}
function go(n){day=(n+7)%7;aim=rot+near(cam(day)-rot);me.to=mid(day)+11;me.rest=3;hideSay();render()}

// ── 地面上有什么：每样有角度 a、往里 dip、大小 s、怎么画 f、点了说什么 tip ─────────
const SLOT=[[-4,1],[5,1],[.5,0],[-9.5,0],[-13,1],[9,0],[-4.5,0],[12,1],[-15,0],[.5,1],[-8.5,1],[5,0]]; // 每棵站哪：往左右偏几度，前排 1 后排 0
const GROW=[.62,.82,1.15],hold=new Set,born=new Map;
function bed(n){
 const d=S.days[n-1],a=n?[...d.list,...d.note?[{note:1,t:d.note}]:[],...full(d)?[{gold:1}]:[]]:[...logOf(done(),S.notes),...S.cleared?[{gold:1}]:[]];
 return a.map((k,i)=>{const[x,front]=SLOT[i%12],key=k.gold?'gold'+n:k.note&&!n?k.note:k.id;
  return{a:mid(n)+(x+1.5)*(n?1.15:1)-4+(i>11?2:0),dip:front?15:3,s:k.gold?.86:k.note?.8:GROW[k.s],up:46,key,wait:hold.has(key),f:k.gold?c=>GOLD_PLANT(c,'happy'):k.note?NOTE_PLANT:c=>PLANT[k.c](c,'ok'),
   tip:k.gold?'那天全做完了，多长一棵星星草。':k.note?k.t:`${k.t}${k.at?'，'+k.at:''}`,undo:!n&&k.id}})}
const HOME=[-25.5,19,36.5,41.5,-79.5,-128.5,14,-177.5,-226.5]; // 第几个搬来的住哪（度），尽量占两天中间的空地
const roam=S.own.map(()=>0),me={a:8,to:8,off:4,step:0,look:0,mood:'ok',until:0,rest:2,wink:3};
let land=null,seen=new Set(S.tasks.map(k=>k.id)),spots=[],bits=[];
const pop3=(age)=>age<0?[0,0]:age<.16?[.6+age*3,age/.16*1.3]:age<.3?[1.12-(age-.16)*.9,1.3-(age-.16)*3]:age<.42?[1,.88+(age-.3)]:[1,1]; // 冒出来：先拉长，再压扁，再站直
const burst=(a,up,n,cols)=>{if(!calm)for(let i=0;i<n;i++)bits.push({a,up,va:(Math.random()-.5)*26,vu:60+Math.random()*90,l:.6+Math.random()*.4,c:cols[i%cols.length],r:2.5+Math.random()*3})};

function draw(t,dt){
 if(!W)return;const k=SKY[sky()],c=cx,gap=aim-rot,turning=drag?drag.far>8:Math.abs(gap)>.5;if(!drag)rot+=calm?gap:gap*(1-Math.exp(-5*dt));
 c.setTransform(D,0,0,D,0,0);c.lineJoin=c.lineCap='round';c.fillStyle=k[0];c.fillRect(0,0,W,H);
 for(const[r,i]of[[R+230*Z,1],[R+118*Z,2]])oval(c,X,Y,r,r,k[i]);
 spots=[];
 // 太阳或月亮
 const sx=V-52,sy=TOP+60,moon=k===SKY.night;at(c,sx,sy,0,round?1.1:.92,c=>{if(!moon)at(c,0,0,t*.12,1,c=>{const p=new Path2D;for(let i=0;i<=72;i++){const q=i/72*Math.PI*2,r=31+3.4*Math.sin(q*12);p.lineTo(Math.cos(q)*r,Math.sin(q)*r)}inked(c,p,'#ffb52e',3.4)});oval(c,0,0,25,25,moon?'#ffeeb0':'#ffd84a',3.4);face(c,0,-3,{g:9,e:.8,mood:moon?'shut':S.cleared?'happy':'ok'})});
 // 七天以前的日子：天上的星星，做得越多越大
 for(let n=7;n<28;n++){const d=S.days[n-1],a=(round?hash(n,41)*360:-38+((n*17)%21)*3.9)*RAD,r=R+(112+hash(n,43)*(round?90:125))*Z,x=X+Math.sin(a)*r,y=Y-Math.cos(a)*r,q=d.list.length?(4+dayXp(d)/22)*Z:2;
  if(y<6||y>H||x<4||x>V-4||Math.hypot(x-sx,y-sy)<44)continue;if(d.list.length){at(c,x,y,Math.sin(t+n)*.2,1+Math.sin(t*2+n)*.08,c=>star(c,0,0,q,k[3],0));spots.push({x,y,r:16,tip:`${md(dayAgo(n))}，${d.note||d.list.slice(0,3).map(k=>k.t).join('、')}`})}else oval(c,x,y,q,q,k[3])}
 for(let i=0;i<(round?5:3);i++){const a=(-30+i*(round?73:27)+t*.5)%360*RAD,r=R+(150+i%2*46)*Z;at(c,X+Math.sin(a)*r,Y-Math.cos(a)*r,0,(.7+i%3*.18)*Z,c=>path(c,'M-30 8C-44 8-44-10-30-11C-28-26-6-28 0-17C8-24 24-20 24-8C38-8 38 8 26 8Z',k[4],0))}
 // 星球本身
 jolt=Math.max(0,jolt-dt*3);const J=1+Math.sin(jolt*9)*jolt*.012;
 c.save();c.translate(X,Y);c.scale(J,J);oval(c,0,0,R,R,GRASS,4);c.save();c.rotate(rot*RAD);
 const p=new Path2D;for(let i=0;i<=240;i++){const q=i*1.5*RAD,r=R-(27+6*Math.sin(q*24)+3*Math.sin(q*9))*Z;p.lineTo(Math.cos(q)*r,Math.sin(q)*r)}inked(c,p,SOIL[0],3.4);oval(c,0,0,R*.8,R*.8,SOIL[1]);oval(c,0,0,R*.5,R*.5,SOIL[2]);
 for(let i=0;i<34;i++){const q=i*10.6+hash(i,2)*6;at(c,Math.sin(q*RAD)*(R-(45+hash(i,5)*10)*Z),-Math.cos(q*RAD)*(R-(45+hash(i,5)*10)*Z),q,Z*(.7+hash(i,7)*.6),c=>oval(c,0,0,5,3.4,i%3?SOIL[1]:'#b98068'))}
 for(let i=0;i<48;i++){const q=(i*7.5+hash(i,3)*4)*RAD;c.save();c.rotate(q);c.translate(0,-R+1);c.scale(Z,Z);path(c,'M-6 1L-4-6L-1 0L1-8L4 0L7-5L8 1Z','#6fc25c',0);c.restore()}
 c.restore();
 // 地面上的东西，里面的后画
 const lim=round?181:Math.min(60,Math.asin(Math.min(1,V/2/R+.2))/RAD+4),A=[];
 for(let n=0;n<7;n++){if(Math.abs(near(mid(n)+rot))>lim+26)continue;A.push(...bed(n));if(n)A.push({a:mid(n)-22,dip:6,s:.8,up:24,f:c=>{path(c,'M-2.6 1V-16H2.6V1Z','#b9763f',3);path(c,'M-15-39H15V-15H-15Z','#ffe9c4');c.fillStyle=LINE;c.font='18px mk,sans-serif';c.textAlign='center';c.fillText(week(dayAgo(n)),0,-20.5)},go:n})}
 const h=HOUSE.filter(h=>h.l<=S.claimed).at(-1);A.push({a:30,dip:4,s:1.02,up:60,f:c=>h.d(c,t),home:1,tip:h.n});
 S.own.forEach((n,i)=>{const alive=ALIVE.includes(n),a=HOME[i%HOME.length]+(alive&&!calm?Math.sin(t*.35+i*2)*2.6:0),b=alive?1+Math.sin(t*3+i)*.025:1,hop=(roam[i]||0)>t?Math.abs(Math.sin((roam[i]-t)*9))*16:0;if(land?.i==i&&t<land.t)return;
  const drop=land?.i==i?Math.max(0,1-(t-land.t)/.4)**2*190:0;A.push({a,dip:alive?17:5,s:alive?.72:.86,sx:2-b,sy:b,up:30,hop:hop+drop,f:c=>PAL[n](c,{t,mood:hop?'happy':t%4<.14&&i%2?'shut':'ok',look:Math.cos(t*.35+i*2)*2}),pal:i,tip:SAYS[n]})});
 // 主角：平时在今天这块地上溜达，翻日子的时候跟着走
 if(turning){me.a=me.off-rot;me.step+=dt*15;me.look=(drag?rot<drag.last:gap<0)?5:-5}else{me.off=near(me.a+rot);me.rest-=dt;if(me.rest<0&&!calm){me.rest=2.5+Math.random()*4;me.to=mid(day)+(Math.random()<.75?9+Math.random()*6:-14+Math.random()*22)}const q=near(me.to-me.a),go=Math.abs(q)>.4;if(go){me.a+=Math.sign(q)*Math.min(Math.abs(q),(Math.abs(q)>20?40:9)*dt);me.step+=dt*12}else me.step=0;me.look=go?Math.sign(q)*5:0}
 const joy=me.until>t;A.push({a:me.a,dip:20,s:.76,up:50,me:1,hop:joy?Math.abs(Math.sin((me.until-t)*8))*18:Math.abs(Math.sin(me.step))*2,sy:1+Math.sin(t*2.6)*.012,f:c=>kid(c,{t,step:me.step,look:me.look,mood:joy?'happy':t%3.7<.13?'shut':'ok',arms:joy?[2.1,2.1]:[.35+Math.sin(me.step)*.3,.35-Math.sin(me.step)*.3]})});
 for(const o of A.sort((p,q)=>p.dip-q.dip)){const q=near(o.a+rot);if(o.wait||Math.abs(q)>lim)continue;const b=born.get(o.key),[gx,gy]=b!=null&&!calm?pop3(t-b):[1,1];if(!gy)continue;
  c.save();c.rotate(q*RAD);c.translate(0,-R+o.dip*Z);c.fillStyle='rgba(50,90,40,.28)';c.beginPath();c.ellipse(0,0,20*o.s*Z,4.5*o.s*Z,0,0,7);c.fill();c.translate(0,-(o.hop||0)*Z);c.scale(o.s*Z*gx*(o.sx||1),o.s*Z*gy*(o.sy||1));o.f(c);c.restore();
  const r=R-o.dip*Z+o.up*o.s*Z;spots.push({x:X+Math.sin(q*RAD)*r,y:Y-Math.cos(q*RAD)*r,r:Math.max(20,24*o.s*Z*(o.home?1.8:1)),...o})}
 bits=bits.filter(b=>(b.l-=dt)>0);for(const b of bits){b.a+=b.va*dt;b.up+=b.vu*dt;b.vu-=260*dt;const q=near(b.a+rot)*RAD,r=R+b.up;c.globalAlpha=clamp(b.l*3);oval(c,Math.sin(q)*r,-Math.cos(q)*r,b.r,b.r,b.c);c.globalAlpha=1}
 c.restore();
 if(!say.hidden)place();
}

// ── 冒泡说话 ───────────────────────────────────────────────
let tag=null,hush=0;
function place(){const o=tag.me?{a:me.a,up:96*Z}:tag,q=near((o.a??0)+rot)*RAD,r=R+o.up,x=o.x??X+Math.sin(q)*r,y=Math.max(say.offsetHeight+TOP+4,(o.y??Y-Math.cos(q)*r)-12),w=say.offsetWidth/2,hi=V-w-10,lo=y-say.offsetHeight<112?$('#phud').offsetWidth+20+w:w+10,l=clamp(x,Math.min(lo,hi),hi);say.style.setProperty('--tail',clamp(x-l+w,24,w*2-24)+'px');say.style.transform=`translate(${l}px,${y}px) translate(-50%,-100%)`}
const hideSay=()=>{say.hidden=true;clearTimeout(hush)};
function tell(text,where={me:1},undoId){tag=where;say.innerHTML=`<span>${esc(text)}</span>${undoId?`<button type="button" data-undo="${undoId}">撤回</button>`:''}`;say.hidden=false;place();clearTimeout(hush);hush=setTimeout(hideSay,undoId?5000:3200)}
say.onclick=e=>{const b=e.target.closest('[data-undo]');if(b){hideSay();undo(+b.dataset.undo)}};

// ── 土里：今天是种子，前几天是那天的日记 ─────────────────────────────
const NAME=n=>['今天','昨天','前天'][n]||`${n} 天前`;
const plantPic=(k,s)=>k.note?pic('note',s):pic('plant:'+k.c,s);
function render(){
 const L=level(S.total),h=HOUSE.find(h=>h.l==L.l+1),d=S.days[day-1],a=todo(),had=list.contains(document.activeElement);
 $('#plv').textContent=L.l;setBar($('#pbar'),L);$('#pnext').textContent=`还差 ${L.n-L.x} 点升级${h?'，换'+h.n:''}`;
 $('#pday').innerHTML=`<b>${NAME(day)}</b><span>${md(dayAgo(day))} 周${week(dayAgo(day))}</span>`;$('#pnewer').disabled=!day;$('#polder').disabled=day>5;
 $('#pback').hidden=!day;$('#ptalk').hidden=!!day;
 fill(list,day?`<div class="past">${d.note?`<p class="note">${esc(d.note)}</p>`:''}<ul>${d.list.map(k=>`<li>${plantPic(k,40)}<span>${esc(k.t)}</span></li>`).join('')}</ul>${d.left?`<p>没做完的 ${d.left} 件，挪到了第二天。</p>`:''}</div>`
  :a.length?`<ul class="seeds">${a.map(k=>`<li class="${seen.has(k.id)?'':'new'}"><button type="button" class="seed" data-id="${k.id}" aria-label="做完：${esc(k.t)}，加 ${SIZE[k.s].x} 点">${pic('seed:'+k.c,[26,32,42][k.s])}<span>${esc(k.t)}</span><b>+${SIZE[k.s].x}</b></button></li>`).join('')}</ul>`
  :`<p class="none">${done().length?'种子都长出去了，今天歇着吧。':'土里还空着，说一句就埋下一颗。'}</p>`);
 a.forEach(k=>seen.add(k.id));if(had)list.querySelector('.seed')?.focus();if(V<W)fill(book,diary())}
list.onclick=e=>{const b=e.target.closest('[data-id]');if(b)finish(+b.dataset.id,b)};
$('#polder').onclick=()=>{SND.tap();go(day+1)};$('#pnewer').onclick=()=>{SND.tap();go(day-1)};$('#pback').onclick=()=>{SND.tap();go(0)};

// ── 日记：四周一眼看完，下面一天一段 ─────────────────────────────────
const pts=n=>n?dayXp(S.days[n-1]):sum(done())+S.notes.length*NOTE_XP+(S.cleared?CLEAR_XP:0);
function diary(){
 const all=[...Array(28)].map((_,j)=>27-j);
 return head('日记')+`<div class="cal">${all.slice(0,7).map(i=>`<b>${week(dayAgo(i))}</b>`).join('')}${all.map(i=>`<button type="button" data-go="${i}" class="${i==day?'on':''}" aria-label="${md(dayAgo(i))}，${pts(i)} 点">${pts(i)?pic('star',13+Math.min(pts(i),140)/140*21):'<i></i>'}</button>`).join('')}</div><p class="soft">星越大，那天做得越多。</p>
 ${[0,...all.slice(0,27).reverse()].map(n=>{const d=S.days[n-1],b=n?null:logOf(done(),S.notes);return`<article data-day="${n}"><h3>${n<3?NAME(n):md(dayAgo(n))} 周${week(dayAgo(n))}<b>${pts(n)?'+'+pts(n):''}</b></h3>${b?b.map(k=>`<p class="did">${plantPic(k,26)}<span>${esc(k.t)}</span>${k.id?`<button type="button" data-undo="${k.id}" aria-label="撤回：${esc(k.t)}">撤回</button>`:''}</p>`).join('')||'<p>还没长出东西。</p>':`${d.note?`<p class="note">${esc(d.note)}</p>`:''}<p>${d.list.length?esc(d.list.map(k=>k.t).join('、')):'歇了一天。'}</p>`}</article>`}).join('')}<p class="soft">示例内容，刷新会还原。</p>`}
function turnTo(box,e){const u=e.target.closest('[data-undo]'),b=e.target.closest('[data-go]');if(u){undo(+u.dataset.undo);if(box==pop)openPop(diary(),'wide book')}else if(b){SND.tap();const n=+b.dataset.go;if(n<7)go(n);if(box==pop)box.querySelectorAll('[data-go]').forEach(x=>x.classList.toggle('on',x==b));box.querySelector(`[data-day="${n}"]`).scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})}}
book.onclick=e=>turnTo(book,e);pop.addEventListener('click',e=>{if(pop.classList.contains('book'))turnTo(pop,e)});
$('#pbookb').onclick=()=>{SND.tap();openPop(diary(),'wide book')};

// ── 小家：房子一路怎么换，搬来了谁 ──────────────────────────────────
const cast=k=>`<li>${pic('pal:'+k,58)}<span>${k}</span></li>`;
function home(){const l=S.claimed,h=HOUSE.filter(h=>h.l<=l).at(-1);
 openPop(`${head(`${l} 级，住${h.n}`)}<ul class="road">${HOUSE.map((x,i)=>`<li class="${x.l>l?'dim':x==h?'on':''}">${pic('house:'+i,62)}<span>${x.l} 级</span></li>`).join('')}</ul><h3>搬来的，升一级挑一个</h3><ul class="cast">${S.own.map(cast).join('')}</ul><h3>怎么算</h3>${RULES}`,'wide')}
for(const i of['#phud','#phome'])$(i).onclick=()=>{SND.tap();home()};

// ── 摸一摸、拖着转 ──────────────────────────────────────────
const where=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const hit=e=>{const[x,y]=where(e);let m=null,b=1;for(const s of spots){const q=Math.hypot(x-s.x,y-s.y)/s.r;if(q<=b){b=q;m=s}}return m};
cv.onpointerdown=e=>{const[x]=where(e);drag={x,rot,far:0,last:rot};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!drag){cv.style.cursor=hit(e)?'pointer':'grab';return}const d=where(e)[0]-drag.x;drag.far=Math.max(drag.far,Math.abs(d));if(drag.far>8){drag.last=rot;rot=drag.rot+d/R/RAD;aim=rot;hideSay()}};
cv.onpointercancel=()=>{drag=null;go(day)};
cv.onpointerup=e=>{const d=drag;drag=null;if(!d)return;
 if(d.far>8){let n=0,b=999;for(let i=0;i<7;i++){const q=Math.abs(near(cam(i)-rot));if(q<b){b=q;n=i}}SND.tap();go(n);return}
 const s=hit(e);if(!s)return;SND.tap();const spot={a:s.a,up:s.a==null?0:(s.up*2+8)*s.s*Z,...s.a==null&&{x:s.x,y:s.y-10}};
 if(s.go!=null)go(s.go);else if(s.home)home();
 else if(s.me){const L=level(S.total),n=todo().length;me.until=now()+.8;tell(pick([n?`土里还有 ${n} 颗，先挑个小的。`:'都长出来了，歇着吧。',`再有 ${L.n-L.x} 点就到 ${L.l+1} 级。`,`今天长了 ${done().length} 棵。`]))}
 else{if(s.pal!=null){roam[s.pal]=now()+.9;SND.pop()}tell(s.tip,spot,s.undo)}};

// ── 做完一件 ────────────────────────────────────────────────
const spotOf=key=>{const o=bed(0).find(o=>o.key==key),q=near(o.a+rot)*RAD,r=R+22*Z,b=cv.getBoundingClientRect();return[b.left+X+Math.sin(q)*r,b.top+Y-Math.cos(q)*r,o.a]};
const cheer=(s=1.1)=>{me.until=now()+s;me.rest=3};
VIEWS.planet={talk:'说一句，埋进土里',render,size,draw,
 async done(k,from,clear,up,el){
  hold.add(k.id);if(clear)hold.add('gold0');SND.tap();if(day){day=0;aim=rot+near(cam(0)-rot);from=null}
  el?.closest('li')?.classList.add('gone');const[x,y,a]=spotOf(k.id);setTimeout(render,calm?0:230);me.to=a;me.rest=3;
  await fly(from,x,y,pic('seed:'+k.c,[30,38,50][k.s],'happy'));
  hold.delete(k.id);born.set(k.id,now());jolt=1;cheer();SND.pop();burst(a,14,14,['#ffe27a','#fff',HUE[k.c]]);floatText(x,y-34,'+'+SIZE[k.s].x);S.own.forEach((n,i)=>{if(ALIVE.includes(n)&&Math.abs(near(HOME[i]+rot))<50)roam[i]=now()+.7});
  if(clear)setTimeout(()=>{hold.delete('gold0');born.set('gold0',now());cheer(1.8);SND.open();const[x,y,a]=spotOf('gold0');burst(a,14,24,['#ffe27a','#fff','#ff8fa0']);floatText(x,y-34,'+'+CLEAR_XP);tell('今天全做完了，多长一棵星星草。')},1000);else tell(pick(LINES[k.c]));
  if(up)reward(clear?2900:1500)},
 undo(k){born.delete(k.id);born.delete('gold0');render();tell('撤回了，种子又睡回土里。')},
 added(list){if(day)go(0);const n=list.filter(o=>o.kind!=2).length,t=now();S.notes.slice(S.notes.length-(list.length-n)).forEach(o=>born.set(o,t));cheer();render();list.length&&tell(n?`埋下 ${n} 颗种子。`:'记下了，开了一朵小白花。')},
 reward(l){
  const i=HOUSE.findIndex(h=>h.l==l),h=HOUSE[i],free=Object.keys(PAL).filter(k=>!S.own.includes(k)).slice(0,3);render();
  if(h){burst(30,40,40,['#fff','#ffe27a','#ff8fa0']);jolt=1;cheer(1.6);tell(`换成${h.n}了！`)}
  setTimeout(()=>openPop(`<h2>升到 ${l} 级</h2>${h?`<div class="swap">${pic('house:'+(i-1),64)}${pic('house:'+i,120)}</div><p>${HOUSE[i-1].n}换成${h.n}了。</p>`:''}${free.length?`<h3>再挑一个搬来住</h3><div class="picks">${free.map(k=>`<button type="button" data-pick="${k}">${pic('pal:'+k,76)}<span>${k}</span></button>`).join('')}</div>`:'<button type="button" class="big x">好</button>'}`,free.length?'must':''),calm?0:h?1300:300)}};
pop.addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(!b)return;const k=b.dataset.pick;S.own.push(k);const i=S.own.length-1;pop.className='';pop.close();if(day)go(0);land={i,t:now()+.35};me.to=mid(0)+7;me.rest=4;render();setTimeout(()=>{SND.pop();jolt=1;roam[i]=now()+.9;burst(HOME[i%HOME.length],6,12,['#fff','#ffe27a']);tell(`${k}搬来了。${SAYS[k]}`,{a:HOME[i%HOME.length],up:74*Z})},calm?0:760)});
setTimeout(()=>tpl=='planet'&&!day&&!done().some(k=>k.ord)&&tell('做完哪件，就点哪颗。'),1200);
})();
