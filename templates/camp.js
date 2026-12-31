'use strict';
// 模板三：养成。
// 伙伴守着家，自己赶小怪、捡饼干，你不在也捡。大怪的血是今天要做的事，得你自己打。
// 打服了它就住进来；饼干喂大了、对口的事也做够了，坏毛病就变成好习惯。
(()=>{
const root=$('#camp'),box=$('#cs'),cv=$('#cc'),cx=cv.getContext('2d'),msg=$('#cmsg'),today=$('#ctoday'),panel=$('#cpanel'),say=$('#csay'),back=$('#cback'),cook=$('#ccook');

// ── 规则：想改养成的快慢，改这里 ─────────────────────────────────
const COST=l=>1500*l*l;      // 伙伴从 l 级升一级，要几块饼干
const HOURS=[1,2,5];         // 你做一件小事、正事、硬仗，顶伙伴捡几小时
const FULL=12;               // 你不在的时候，罐子最多装几小时的
const GROW=[[5,10],[10,50]]; // 变样：到几级，再做够几件对口的事
const BOSS=[3,4,5,6,7];      // 大怪按这个顺序来（PET 里的第几只）
const rate=()=>S.pets.reduce((s,p)=>s+p.l,0),worth=h=>Math.round(h*60*rate()); // 每分钟捡几块，就是伙伴的级数加起来
const HOW=`<ul class="rules"><li>大怪的血就是今天要做的事，做一件掉一截。全做完它就服了，住进来。</li><li>小怪归伙伴赶，赶跑了捡饼干。你不在也捡，罐子最多装 ${FULL} 小时的。</li><li>你做一件小事，顶它们捡 ${HOURS[0]} 小时，正事 ${HOURS[1]} 小时，硬仗 ${HOURS[2]} 小时。</li><li>饼干喂伙伴，伙伴升级，最高跟你一样。</li><li>到 ${GROW[0][0]} 级、${GROW[1][0]} 级，再做够 ${GROW[0][1]} 件、${GROW[1][1]} 件对口的事，就变样。</li></ul>`;

const num=n=>n<1e5?Math.round(n).toLocaleString('en-US'):(n/1e4).toFixed(1).replace('.0','')+' 万';
const span=h=>h<1?`${Math.max(1,Math.round(h*60))} 分钟`:`${Math.floor(h)} 小时${h%1>=1/60?` ${Math.round(h%1*60)} 分钟`:''}`;
const nameOf=p=>PET[p.i].f[p.f],art=(p,f=p.f)=>`pet:${p.i}:${f}`,kind=p=>CAT[PET[p.i].c].n;
const mate=c=>S.pets.filter(p=>PET[p.i].c==c).sort((a,b)=>b.l-a.l)[0]; // 这类事归谁管
const deeds=p=>[...S.days.slice(0,p.day).flatMap(d=>d.list),...done().filter(k=>!pend.has(k.id))].filter(k=>k.c==PET[p.i].c).length; // 收服以后，你做了几件它管的事
const ripe=p=>{const g=GROW[p.f];return g&&FORM[p.i][p.f+1]&&p.l>=g[0]&&deeds(p)>=g[1]};
const can=p=>p.l>=S.claimed?'cap':S.cookie<COST(p.l)?'lack':'ok';
const feedText=p=>({cap:`等你到 ${p.l+1} 级`,lack:`还差 ${num(COST(p.l)-S.cookie)} 块`,ok:`喂 ${num(COST(p.l))} 块`})[can(p)];
function goal(p,br='，'){const g=GROW[p.f],n=PET[p.i].f[p.f+1];if(!g)return'养成了。';if(n=='？')return`${g[0]} 级变样`;if(ripe(p))return`就要变${n}了`;const d=g[1]-deeds(p),a=p.l<g[0]?`到 ${g[0]} 级，`:'',b=d>0?`再做 ${d} 件${kind(p)}的事`:'';return(a+(b?(a&&br!='，'?br:'')+b+br:'')+`变${n}`).replace(/ /g,'\u00a0')}

// ── 今天的大怪 ─────────────────────────────────────────────
const bossI=()=>BOSS[(S.wave||0)%BOSS.length],foe=()=>mine().length&&!S.caught.includes(S.wave)?FOE[bossI()]:null;
const st=foeState(),me={cast:0,joy:0},fx=makeFx(),crew=[],growing=new Set;let catching=false;
const catchUp=()=>{const next=sync();if(next){st.dead=0;st.come=now()}return next};
// 排队弹窗：等画面演完、别的窗关了再弹
const later=async(ms,fn)=>{await wait(calm?0:ms);while(pop.open||talk.open||busy||tpl!='camp')await wait(200);fn()};
function settle(){
 for(const p of S.pets)if(ripe(p)&&!growing.has(p)){growing.add(p);later(900,()=>grow(p))}
 if(foe()&&!left()&&!catching){catching=true;st.dead||=now();later(1900,capture)}}

// ── 院子 ─────────────────────────────────────────────────
const DAY={sky:'#ffcfd9',ring:'#ffdde3',sun:'#ffe9b0',cloud:'#fff',far:'#b5e4c4',mid:'#8bd3a2',lawn:'#76c791',path:'#f5dfae',tree:'#6cc08d',on:'#3b2233'};
const NIGHT={sky:'#333a70',ring:'#3e4680',sun:'#ffeeb0',cloud:'#565fa3',far:'#3d6a83',mid:'#39827f',lawn:'#2f7672',path:'#a9b48c',tree:'#2f7672',on:'#fff'};
const dark=()=>{const h=new Date().getHours();return h<5||h>=20};
let W=0,H=0,D=1,Z=1,K=1,Q=1,FY=0,BY=0,HX=0,EX=0,PX=0,PY=0,shake=0,mobs=[],nextMob=.6,acc=0,coins=[],flying=0,shown=0;
const SPOT=[[74,2],[134,-5],[106,-42],[46,-46],[166,-40],[138,-72],[20,-72],[84,-78]]; // 伙伴站哪：离主角多远、往后多少
const petS=p=>[.43,.47,.55][p.f],AIR={0:[0,0,14],2:[20,24,28]},air=p=>AIR[p.i]?.[p.f]||0; // 画多大；会飞的离地多高
const top_=i=>BOX[art(S.pets[i])][3]*petS(S.pets[i])+air(S.pets[i])*3; // 矮的站前排，高的、会飞的站后排，谁都不挡谁的脸
const spot=i=>{const[a,b]=SPOT[S.pets.map((_,j)=>j).sort((a,b)=>top_(a)-top_(b)||a-b).indexOf(i)%8];return[HX+a*Z*K,FY+b*Z*Q]};
function size(){
 const b=box.getBoundingClientRect();if(!b.width||tpl!='camp')return;
 W=b.width;H=b.height;D=Math.min(devicePixelRatio||1,3);cv.width=W*D;cv.height=H*D;cv.style.width=W+'px';cv.style.height=H+'px';
 Z=clamp(Math.min((H-98)/228,W/424),.55,2.2);Q=clamp((H-98)/228/Z,1,1.35);FY=H-20*Z;BY=FY-54*Z*Q;HX=Math.max(112*Z,W*.26);EX=W-Math.max(74*Z,W*.17);K=clamp((EX-HX)/Z/225,1,1.55);crew.forEach(o=>o.px=null); // K、Q：地方宽、地方高，就站开一点

 const r=cook.getBoundingClientRect();PX=r.left-b.left+24;PY=r.top-b.top+r.height/2;
 putBack();
 const k=dark()?NIGHT:DAY;document.body.style.setProperty('--sky',k.sky);document.body.style.setProperty('--on',k.on)}
const hill=(c,pts,fill,lw=3.4)=>{const p=new Path2D;p.moveTo(-20,H+20);p.lineTo(-20,pts[0]);p.bezierCurveTo(W*.18,pts[1],W*.34,pts[2],W*.52,pts[3]);p.bezierCurveTo(W*.7,pts[4],W*.86,pts[5],W+20,pts[6]);p.lineTo(W+20,H+20);p.closePath();inked(c,p,fill,lw)};

function draw(t,dt){
 if(!W)return;const c=cx,k=dark()?NIGHT:DAY,f=foe(),max=sum(mine());
 c.setTransform(D,0,0,D,0,0);c.lineJoin=c.lineCap='round';c.fillStyle=k.sky;c.fillRect(0,0,W,H);shake*=Math.pow(.004,dt);if(!calm&&shake>.3)c.translate((Math.random()-.5)*shake*2,(Math.random()-.5)*shake*2);
 const sx=W*.52,sy=BY-96*Z;oval(c,sx,sy,96*Z,96*Z,k.ring);oval(c,sx,sy,40*Z,40*Z,k.sun);
 if(k==NIGHT)for(let i=0;i<16;i++)star(c,hash(i,3)*W,hash(i,4)*(BY-90*Z),(2+hash(i,5)*3)*Z,'#ffe9a8',0);
 for(let i=0;i<3;i++){const x=((i*.37+.1)*W+t*5*(1+i*.3))%(W+120*Z)-60*Z;at(c,x,BY-(118+i*22)*Z,0,(.8+i*.15)*Z,c=>path(c,'M-30 8C-44 8-44-10-30-11C-28-26-6-28 0-17C8-24 24-20 24-8C38-8 38 8 26 8Z',k.cloud,0))}
 hill(c,[BY-44*Z,BY-92*Z,BY-70*Z,BY-40*Z,BY-14*Z,BY-86*Z,BY-60*Z],k.far);
 for(const[x,y,s]of[[.34,-50,.8],[.4,-44,1],[.62,-38,.9],[.97,-66,1]])at(c,W*x,BY+y*Z,0,s*Z,c=>{path(c,'M-3 6V-16H3V6Z','#b9763f',3);path(c,'M0-58C20-58 24-34 18-22C12-12-12-12-18-22C-24-34-20-58 0-58Z',k.tree,3)});
 hill(c,[BY-6*Z,BY-20*Z,BY-12*Z,BY-8*Z,BY-2*Z,BY-18*Z,BY-8*Z],k.mid);
 // 房子跟着你的级数换；今天做完的事在屋后长成一排
 const h=HOUSE.filter(h=>h.l<=S.claimed).at(-1);at(c,56*Z,BY+4*Z,0,.9*Z,c=>h.d(c,t));
 logOf(done().filter(k=>!pend.has(k.id)),S.notes).slice(-9).forEach((q,i)=>at(c,(122+i*25)*Z,BY-(2+i%2*7)*Z,0,.5*Z*(q.note?.9:[.8,1,1.25][q.s]),q.note?NOTE_PLANT:c=>PLANT[q.c](c,'ok')));
 if(f&&max)drawFoe(c,f,st,{x:EX,y:BY+10*Z,z:Z*.98,p:left()/max,fall:H,t,dt});
 // 门前的路
 const p=new Path2D(`M${W+20} ${FY-40*Z}C${W*.7} ${FY-50*Z} ${W*.5} ${FY-28*Z} ${W*.3} ${FY-32*Z}S${20*Z} ${FY-20*Z} -20 ${FY-22*Z}V${H+20}H${W+20}Z`);inked(c,p,k.lawn,3.4);
 c.fillStyle=k.path;c.beginPath();c.moveTo(W+20,FY-22*Z);c.bezierCurveTo(W*.7,FY-30*Z,W*.46,FY-14*Z,58*Z,FY-12*Z);c.bezierCurveTo(W*.4,FY+12*Z,W*.7,FY+4*Z,W+20,FY+10*Z);c.fill();
 if(!calm)idle(t,dt);else if((acc+=rate()/60*dt)>=1){S.cookie+=Math.floor(acc);acc%=1}
 // 主角、伙伴、小怪，近的后画
 const A=[],shade=(x,y,w)=>oval(c,x,y,w,w*.24,'rgba(30,60,50,.24)');
 const cast=me.cast>t?1-(me.cast-t)/.34:0,joy=me.joy>t,hop=joy?Math.abs(Math.sin((me.joy-t)*8))*20:cast?Math.sin(cast*Math.PI)*12:0;
 A.push([FY,()=>{shade(HX,FY,30*Z);at(c,HX+(cast?Math.sin(cast*Math.PI)*14*Z:0),FY-hop*Z,cast?.12*Math.sin(cast*Math.PI):0,[.8*Z,.8*Z*(1+Math.sin(t*2.8)*.014)],c=>kid(c,{t,look:joy?0:5,mood:joy?'happy':t%3.9<.13?'shut':'ok',arms:joy?[2.1,2.1]:[.4,cast?cast<.4?2.4+cast:2.6-(cast-.4)*3:.9+Math.sin(t*2.4)*.06],...S.wear}))}]);
 S.pets.forEach((p,i)=>{const o=crew[i]??={rest:t+Math.random()*2,hop:0,born:-9},[tx,ty]=spot(i),e=Math.min(1,dt*5);if(o.px==null||calm)[o.px,o.py]=[tx,ty];const hx=o.px+=(tx-o.px)*e,hy=o.py+=(ty-o.py)*e;let x=hx,y=hy,up=0,s=petS(p)*Z,tilt=0;
  const nb=clamp((t-o.born)/.9);if(nb<1){const e=nb*nb*(3-2*nb);x=EX+(hx-EX)*e;y=BY+(hy-BY)*e;up=Math.sin(nb*Math.PI)*60*Z;s*=1+(1-e)*.9} // 刚收服，从大怪那边蹦过来
  if(o.atk){const a=(t-o.atk.t0)/.66,q=o.atk,b=clamp(a<.45?a/.45:1-(a-.45)/.55),gx=q.boss?EX-66*Z:q.m.x-24*Z,gy=q.boss?BY+14*Z:q.m.y;x=hx+(gx-hx)*b;y=hy+(gy-hy)*b;up=Math.sin(b*Math.PI*.9)*(q.boss?46:26)*Z;tilt=a<.45?.24*b:-.12*b;if(a>=.45&&!q.hit){q.hit=1;if(!q.boss)bump(q.m,t)}if(a>=1){o.atk=null;o.rest=t+1.2+Math.random()*2}}
  else if(o.hop>t)up=Math.abs(Math.sin((o.hop-t)*8))*18*Z;else if(!calm&&(t*.5+i*1.7)%6<.5)up=Math.sin((t*.5+i*1.7)%6*2*Math.PI)*7*Z;
  const fly=air(p),br=Math.sin(t*2.6+i)*.022;if(fly)up+=(fly+(calm?0:Math.sin(t*1.9+i)*3))*Z;const mood=o.hop>t?'happy':o.atk?'fight':(t+i*1.3)%4.3<.13?'shut':'ok';
  A.push([y,()=>{shade(x,y,(fly?26:32)*s);at(c,x,y-up,tilt,[-s*(1-br),s*(1+br)],c=>FORM[p.i][p.f](c,mood,t+i));
   if(!o.atk&&nb>=1&&can(p)=='ok'){const a=y-up-BOX[art(p)][3]*s*.98-(10+Math.sin(t*5)*3)*Z;at(c,x,a,0,Z,c=>{oval(c,0,0,11,11,'#ffcf3f',3);path(c,'M0 5V-5M-4.5-1L0-5.5L4.5-1',0,3.2)})}}])});
 for(const m of mobs){const q=m.hurt>t?Math.sin((m.hurt-t)*22)*.2:0,hop=m.dead?0:Math.abs(Math.sin(t*5+m.ph))*5*Z,a=m.dead?(t-m.dead)/.55:0;A.push([m.y,()=>{if(!m.dead)shade(m.x,m.y,17*Z);c.globalAlpha=1-clamp(a*1.4-.4);at(c,m.x+a*46*Z,m.y-hop-Math.sin(a*Math.PI*.6)*50*Z,a*5,[Z*(1+q),Z*(1-q)],c=>MOB[m.k](c,m.dead?'dizzy':m.hurt>t?'hurt':'ok',t+m.ph));c.globalAlpha=1}])}
 mobs=mobs.filter(m=>!m.dead||t-m.dead<.55);
 A.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());
 at(c,34*Z,FY+4*Z,S.away&&!calm?Math.sin(t*7)*.03*(Math.sin(t*1.4)>.4):0,.86*Z,c=>jar(c,S.away/FULL));
 fx.draw(c,dt,Z,FY);
 coins=coins.filter(o=>{if((o.wait-=dt)>0)return true;o.a+=dt/.75;if(o.a>=1){flying-=o.v;cook.animate?.([{transform:'scale(1.07)'},{transform:'none'}],160);return false}const a=o.a*o.a,b=1-a,q=2*a*b;cookie(c,o.x*b*b+(o.x+o.dx)*q+PX*a*a,o.y*b*b+(o.y-90*Z)*q+PY*a*a,(11-a*2)*Math.max(.8,Z*.8),o.a*7);return true});
 // 饼干数一点点跳上去
 const to=S.cookie-flying;shown=Math.abs(to-shown)<1||calm?to:shown+(to-shown)*Math.min(1,dt*9);const s=num(shown);if(s!=cook.dataset.n){cook.dataset.n=s;$('#ccookn').textContent=s;feeds()}
}
// 闲着也在打：小怪一只只来，得空的伙伴去赶
function idle(t,dt){
 acc+=rate()/60*dt;if((nextMob-=dt)<0&&mobs.length<4){nextMob=2.4+Math.random()*2.4;mobs.push({k:Math.random()*3|0,x:W+26*Z,y:FY+pick([2,-9,-20])*Z,hp:2,v:26+Math.random()*16,hurt:0,dead:0,ph:Math.random()*6})}
 for(const m of mobs)if(!m.dead){const stop=HX+186*Z*K;m.push=(m.push||0)*Math.pow(.01,dt);if(m.x>stop)m.x-=m.v*Z*dt;m.x+=m.push*dt}
 S.pets.forEach((p,i)=>{const o=crew[i];if(!o||o.atk||o.rest>t||o.born>t-1)return;const m=mobs.filter(m=>!m.dead&&m.x<W-20*Z&&!crew.some(q=>q.atk?.m==m)).sort((a,b)=>a.x-b.x)[0];if(m)o.atk={t0:t,m}})}
function bump(m,t){if(m.dead)return;m.hp--;m.hurt=t+.3;m.push=90*Z;fx.boom(m.x-6*Z,m.y-20*Z,.42);if(m.hp>0)return;m.dead=t;const n=Math.floor(acc);acc-=n;if(n){S.cookie+=n;drop(m.x,m.y-20*Z,Math.min(n,4),n)}}
function drop(x,y,n,v){if(calm||tpl!='camp')return;flying+=v;for(let i=0;i<n;i++)coins.push({x,y,dx:(Math.random()-.3)*70*Z,a:0,wait:i*.06,v:i?Math.floor(v/n):v-Math.floor(v/n)*(n-1)})}

// ── 冒泡说话 ───────────────────────────────────────────────
let hush=0;
function tell(text,x,y,ms=2600){say.textContent=text;say.hidden=false;back.classList.toggle('off',x<W*.6);const w=say.offsetWidth/2,l=clamp(x,w+8,W-w-8);say.style.left=l-w+'px';say.style.top=Math.max(112,y-say.offsetHeight-12)+'px';say.style.setProperty('--tail',clamp(x-l+w,22,w*2-22)+'px');clearTimeout(hush);hush=setTimeout(()=>{say.hidden=true;back.classList.remove('off')},ms)}
const bossSays=(a=foe()?.say,ms)=>a&&tell(pick(a),EX,BY-128*Z,ms),petSays=(i,text)=>{const[x,y]=spot(i);tell(text,x,y-(BOX[art(S.pets[i])][3]*petS(S.pets[i])+air(S.pets[i]))*Z-4)};

// ── 不在的时候捡的：罐子里，点一下收 ───────────────────────────────
function welcome(){S.jar??=worth(S.away);back.hidden=!S.jar;if(S.jar)$('#cbackt').innerHTML=`你不在的 ${span(S.away)}，<br>捡了 ${num(S.jar)} 块饼干`;putBack()}
function putBack(){if(back.hidden)return;const top=cook.offsetTop+cook.offsetHeight+6;back.style.left=Math.max(12,34*Z-26)+'px';back.style.top=(W<600?top:Math.max(top,FY-80*Z-back.offsetHeight))+'px'} // 窄屏贴着饼干数，不挡脸
function collect(){const n=S.jar;if(n){S.jar=S.away=0;back.hidden=true;S.cookie+=n;drop(34*Z,FY-40*Z,14,n)}return n}
$('#ctake').onclick=()=>{const n=collect();SND.open();S.pets.forEach((p,i)=>crew[i]&&(crew[i].hop=now()+.9));render();const p=S.pets.find(p=>can(p)=='ok');msg.textContent=p?`饼干够了，去喂${nameOf(p)}吧。`:`收下 ${num(n)} 块饼干。`};
let left_=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){left_=Date.now();return}const h=(Date.now()-left_)/36e5;if(left_&&h>1/60){const a=Math.min(FULL-S.away,h);S.away+=a;S.jar=(S.jar||0)+worth(a);welcome()}left_=0});

// ── 做完一件：主角扔，对口的伙伴一起扑上去 ─────────────────────────────
function strike(k,clear){
 const f=foe(),i=S.pets.indexOf(mate(k.c)),s=[.8,1.15,2][k.s];me.cast=now()+.34;if(i>=0&&crew[i]&&!calm)f?crew[i].atk={t0:now()+.12,boss:1}:crew[i].hop=now()+.9;
 const hit=()=>{pend.delete(k.id);const x=SIZE[k.s].x,had=S.cookie;render();const got=S.cookie-had,n=left(),r=cv.getBoundingClientRect(),X=r.left+EX,Y=r.top+BY-84*Z;
  if(f){st.hurt=now()+.34;st.push=[9,15,30][k.s];shake=[2,4,10][k.s];fx.boom(EX-18*Z,BY-62*Z,[.8,1,1.6][k.s]);fx.toss(EX,BY-60*Z,[3,5,12][k.s]);SND.hit();floatText(X-30*Z,Y-2,BONK[k.c]+'！','bonk');setTimeout(()=>floatText(X+26*Z,Y+6,'-'+x,'hit'),120);if(n&&Math.random()<.6)setTimeout(()=>bossSays(OUCH,1500),260)}else{SND.pop();me.joy=now()+1}
  floatText(r.left+HX,r.top+FY-92*Z,'+'+x);drop(f?EX-30*Z:HX,FY-60*Z,[3,6,12][k.s],got);
  msg.textContent=collect()?`捡到 ${num(got)} 块，罐子里的也收了。`:`${f?`打掉 ${x} 血，`:''}捡到 ${num(got)} 块饼干。`;
  if(f&&!n){say.hidden=true;st.dead=now()+.3;setTimeout(()=>{me.joy=now()+2;SND.open();fx.toss(EX,BY-60*Z,26,1.3);msg.textContent=`${f.n}服了。${clear?`今天全做完，再加 ${CLEAR_XP} 点。`:''}`},calm?0:480)}
  reward(n?1400:2300)};
 calm||!f?hit():setTimeout(()=>pend.has(k.id)&&fx.shoot({x0:HX+26*Z,y0:FY-54*Z,x1:EX-16*Z,y1:BY-62*Z,up:70*Z,c:k.c,s,hit}),120)}

// ── 收服、喂、变样 ───────────────────────────────────────────
function capture(){const i=bossI();catching=false;if(left()||!foe())return;
 if(S.pets.some(p=>p.i==i)){S.caught.push(S.wave);const n=worth(2);S.cookie+=n;drop(EX,BY-40*Z,12,n);render();msg.textContent=`${FOE[i].n}又跑了，掉下 ${num(n)} 块饼干。`;return}
 openPop(`<h2>${FOE[i].n}服了</h2><div class="loot">${pic(`pet:${i}:0`,150,'happy')}</div><p>它想住进来。${FORM[i][1]?`养大了，会变成${PET[i].f[1]}。`:''}</p><div class="two"><button type="button" class="big" data-take>收下它</button></div>`,'must')}
function take(){const i=bossI(),n=S.pets.length;S.caught.push(S.wave);S.pets.push({i,l:1,f:0,day:0});crew[n]={rest:now()+2.4,hop:now()+1.9,born:now()+.1,atk:null};pop.className='';pop.close();render();SND.up();msg.textContent=`${FOE[i].n}住进来了，以后帮你管${CAT[PET[i].c].n}。`;setTimeout(()=>petSays(n,'以后多关照。'),calm?0:1100)}
function feed(i){const p=S.pets[i];if(can(p)!='ok')return;S.cookie-=COST(p.l);p.l++;SND.pop();const[x,y]=spot(i);crew[i]&&(crew[i].hop=now()+1);fx.toss(x,y-30*Z,9,.8);msg.textContent=`${nameOf(p)}升到 ${p.l} 级，每分钟多捡一块。`;
 if(ripe(p)&&pop.open){growing.add(p);render();grow(p);return}render();if(pop.open){look(i);const b=pop.querySelector('[data-feed]');(b.disabled?pop.querySelector('.x'):b).focus()}else petSays(i,pick(['好吃！','还要。','长个儿了。']))}
function grow(p){const a=nameOf(p),i=S.pets.indexOf(p),[x,y]=spot(i);p.f++;growing.delete(p);crew[i]&&(crew[i].hop=now()+1.8);fx.toss(x,y-30*Z,24,1.1);SND.up();render();msg.textContent=`${a}长成${nameOf(p)}了。`;
 openPop(`<h2>${a}长成${nameOf(p)}了</h2><div class="swap">${pic(art(p,p.f-1),76)}${pic(art(p),170,'happy')}</div><p>${PET[p.i].up[p.f-1]}</p><div class="two"><button type="button" class="big x">真好</button></div>`)}
// 点开一个伙伴：三个样子、还差什么
function look(i){const p=S.pets[i],P=PET[p.i],g=GROW[p.f],n=deeds(p),bar=(t,a,b)=>`<li><b>${t}</b><span class="bar"><i style="width:${clamp(a/b)*100}%"></i></span><em>${Math.min(a,b)}/${b}</em></li>`;
 openPop(`${head(`${nameOf(p)}，${p.l} 级`)}<ul class="forms">${P.f.map((n,f)=>`<li class="${f==p.f?'on':''}">${FORM[p.i][f]?pic(art(p,f),88,f==p.f?'happy':''):'<i>？</i>'}<b>${n}</b><span>${f?`${GROW[f-1][0]} 级`:'刚来'}</span></li>`).join('')}</ul>
 <p>${p.day?md(dayAgo(p.day)):'今天'}收服的，管${kind(p)}。那以后你做了 ${n} 件${kind(p)}的事。</p>${g?`<h3>${goal(p)}</h3><ul class="stat grow">${bar('级数',p.l,g[0])}${bar(kind(p)+'的事',n,g[1])}</ul>`:'<h3>养成了。</h3>'}<div class="two"><button type="button" class="big" data-feed="${i}" ${can(p)=='ok'?'':'disabled'}>${feedText(p)}</button></div>`,'wide')}

// ── 下面几页：今天、伙伴、自己、日记 ───────────────────────────────
let tab='today';const wide=()=>getComputedStyle($('#ctabs [data-tab=today]')).display=='none'; // 宽屏上「今天」一直在右边
const page=()=>tab=='today'?'team':tab;
const helper=k=>{const m=mate(k.c),n=[34,41,48][k.s];return m?pic(art(m),n):`<span class="dim">${pic(`pet:${PET.findIndex(p=>p.c==k.c)}:0`,n)}</span>`}; // 这件事谁跟你去；还没收服的是个影子
const PAGE={
 team:()=>{const f=foe(),unmet=PET.map((p,i)=>i).filter(i=>!S.pets.some(p=>p.i==i)&&!(f&&i==bossI()));
  return`<p class="soft">每分钟捡 ${rate()} 块饼干。伙伴最高养到 ${S.claimed} 级，跟你一样。</p><ul class="team">${S.pets.map((p,i)=>`<li><button type="button" class="pet" data-pet="${i}" aria-label="看看${nameOf(p)}">${pic(art(p),78)}<b>${nameOf(p)}</b><em>${p.l} 级，管${kind(p)}</em></button><p>${goal(p,'<br>')}</p><button type="button" class="feed" data-feed="${i}"></button></li>`).join('')}${f?`<li class="next"><span class="pet dim">${pic(`pet:${bossI()}:0`,78)}<b>${f.n}</b><em>今天的大怪</em></span><p>${left()?'今天的事全做完，它就住进来。':'服了，正要搬进来。'}</p></li>`:''}</ul><h3>还没碰到的，${unmet.length} 只</h3><ul class="unmet dim">${unmet.map(i=>`<li>${pic(`pet:${i}:0`,54)}</li>`).join('')}</ul>`},
 self:()=>`<div class="cols"><section>${stats()}</section><section>${closet()}</section><section><h3>你怎么升级</h3>${RULES}<h3>伙伴怎么养</h3>${HOW}</section></div>`,
 diary:()=>diaryHtml(-1,n=>{const p=S.pets.find(p=>p.day==n);return p&&{pic:`pet:${p.i}:0`,t:`收服了${PET[p.i].f[0]}`}})};
function feeds(){let any=false;document.querySelectorAll('[data-feed]').forEach(b=>{const p=S.pets[b.dataset.feed],s=can(p),x=feedText(p);b.disabled=s!='ok';if(b.textContent!=x)b.textContent=x});any=S.pets.some(p=>can(p)=='ok');$('#ctabs [data-tab=team]').classList.toggle('dot',any)}
function show(t){tab=t;root.dataset.tab=t;document.querySelectorAll('#ctabs [data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab==t||t=='today'&&b.dataset.tab=='team'&&wide()));turn();panel.scrollTop=0}
function turn(){const y=panel.scrollTop,a=panel.contains(document.activeElement)&&document.activeElement.dataset;panel.dataset.page=page();fill(panel,PAGE[page()]());panel.scrollTop=y;feeds();
 if(a)for(const k of['feed','pet','wear','go','undo'])if(a[k]!=null){let b=panel.querySelector(`[data-${k}="${a[k]}"]`);if(b?.disabled)b=panel.querySelector(`[data-pet="${a[k]}"]`);b?.focus();break}}
function render(){
 if(catchUp())msg.textContent=`又来了一只${foe().n}。`;
 for(const k of S.tasks)if(k.at&&k.gain==null&&!pend.has(k.id)){k.gain=worth(HOURS[k.s]);S.cookie+=k.gain}else if(!k.at&&k.gain!=null){S.cookie=Math.max(0,S.cookie-k.gain);k.gain=null} // 做完的顶几小时饼干，撤回就还回去
 const L=level(S.total),f=foe(),max=sum(mine()),n=left(),a=todo(),b=logOf(done(),S.notes),had=today.contains(document.activeElement);
 if(n&&st.dead){st.dead=0;st.come=now()}
 $('#clv').textContent=L.l+' 级';$('#ctitle').textContent=titleAt(L.l);setBar($('#cbar'),L);$('#cnext').textContent=`还差 ${L.n-L.x} 点升级`;
 $('#cfname').textContent=f?f.n:'今天没有大怪';$('#cfhp').textContent=f?n?`还剩 ${n}`:'服了':'';for(const e of['#cfbar','#cfghost'])$(e).style.width=f?n/max*100+'%':'0';
 $('#crate').textContent=`每分钟 +${rate()}`;$('#cday').textContent=a.length?`今天还有 ${a.length} 件`:b.length?'今天都做完了':'今天还没安排';
 fill(today,(a.length?`<ul class="quests">${a.map(k=>`<li><button type="button" class="quest m${k.c}" data-id="${k.id}" aria-label="做完：${esc(k.t)}，加 ${SIZE[k.s].x} 点">${helper(k)}<span>${esc(k.t)}</span><b>+${SIZE[k.s].x}</b></button></li>`).join('')}</ul>`:`<p class="none">${b.length?'大怪不来了，小怪它们会赶。想到别的，再说一句。':'今天还没有事。说一句，大怪就来了。'}</p>`)
  +(b.length?`<h3>做过的</h3>${b.map(k=>`<p class="did">${plantPic(k,26)}<span>${esc(k.t)}</span>${k.id?`<button type="button" data-undo="${k.id}" aria-label="撤回：${esc(k.t)}">撤回</button>`:''}</p>`).join('')}`:'')+'<p class="soft">示例内容，刷新会还原。</p>');
 if(had)today.querySelector('.quest')?.focus();turn();welcome();settle()}

// ── 点来点去 ───────────────────────────────────────────────
document.querySelectorAll('#ctabs [data-ic]').forEach(b=>b.insertAdjacentHTML('afterbegin',pic(b.dataset.ic,30)));inkAll(root);
document.querySelectorAll('#ctabs [data-tab]').forEach(b=>b.onclick=()=>{SND.tap();show(b.dataset.tab)});
cook.onclick=()=>{SND.tap();show('team')};
root.addEventListener('click',e=>{const q=s=>e.target.closest(s),a=q('[data-id]'),u=q('[data-undo]'),p=q('[data-pet]'),g=q('[data-go]');
 if(a)finish(+a.dataset.id,a);else if(u)undo(+u.dataset.undo);else if(p){SND.tap();look(+p.dataset.pet)}
 else if(g){SND.tap();panel.querySelectorAll('[data-go]').forEach(x=>x.classList.toggle('on',x==g));panel.querySelector(`article[data-day="${g.dataset.go}"]`).scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})}});
document.addEventListener('click',e=>{if(tpl!='camp')return;const f=e.target.closest('[data-feed]');if(f)feed(+f.dataset.feed);else if(e.target.closest('[data-take]'))take()});
cv.onclick=e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,L=level(S.total);let m=null,b=40*Math.max(1,Z);S.pets.forEach((p,i)=>{const[a,q]=spot(i),d=Math.hypot(x-a,y-(q-(34+air(p))*Z));if(d<b){b=d;m=i}});SND.tap();
 if(x<74*Z&&y>FY-66*Z&&S.away)$('#ctake').click();
 else if(Math.hypot(x-HX,y-(FY-40*Z))<b){me.joy=now()+.8;tell(`再有 ${L.n-L.x} 点就到 ${L.l+1} 级。`,HX,FY-92*Z)}
 else if(m!=null)look(m);
 else if(foe()&&Math.abs(x-EX)<70*Z&&y>BY-130*Z){if(st.dead)bossSays(['……']);else{st.wob=now()+.35;bossSays()}}};

VIEWS.camp={talk:'说一句，今天要做什么',render(){render();if(!root.dataset.tab)show('today')},size,draw,
 done(k,from,clear){pend.add(k.id);SND.tap();render();strike(k,clear)},leave(){pend.clear();fx.clear()},
 undo(k){pend.delete(k.id);render();msg.textContent=`撤回了${k.t}。`},
 added(list){const a=list.filter(o=>o.kind!=2),next=catchUp();render();if(list.length)msg.textContent=!a.length?'记下了，经验 +10。':next?`又来了一只${foe().n}，${left()} 血。`:`今天多了 ${a.length} 件${foe()?`，${foe().n}长了 ${sum(a)} 血`:''}。`;if(next)setTimeout(()=>bossSays(),700)},
 wore(){me.joy=now()+1.6},
 reward(l){const t=TITLE.find(x=>x[0]==l),i=HOUSE.findIndex(h=>h.l==l),h=HOUSE[i];render();
  openPop(`<h2>升到 ${l} 级</h2><p>${t?`称号换成「${t[1]}」。`:''}伙伴也能养到 ${l} 级了。</p>${h?`<div class="swap">${pic('house:'+(i-1),56)}${pic('house:'+i,104)}</div><p>${HOUSE[i-1].n}换成${h.n}。</p>`:''}${chestHtml()}`,S.gear.length>=GEAR.length?'':'must')}};
msg.textContent='做完哪件点哪件。大怪得你打，小怪它们赶。';
shown=S.cookie;
setInterval(()=>{if(tpl=='camp'&&!document.hidden&&!pop.open&&!talk.open&&say.hidden&&left()&&!st.dead&&foe())bossSays()},11000);
})();
