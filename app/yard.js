'use strict';
// 院子。左边是你和伙伴，右边每件要做的事是一只小怪，后面站着守目标的大怪。
// 做完一件，主角扔东西过去，小怪飞掉；这件事连着目标，再补一下打在大怪身上。看一个目标的时候，院子里只剩那只大怪。

// ── 大怪：血越少越慌，倒了就压扁，头上转星星。st 记着它现在怎么了 ───────────────
const bossState=()=>({come:-9,hurt:0,push:0,dead:0,wob:0});
function drawBoss(c,i,pal,st,{x,y,z,p,fall,t,dt}){
 const age=t-st.come,drop=age<.45?(1-(age/.45)**2)*fall:0,land=age>.45&&age<.75?Math.sin((age-.45)/.3*Math.PI)*.22:0,hurt=st.hurt>t,q=hurt?Math.sin((st.hurt-t)*22)*.13:0,dead=st.dead&&t>st.dead,k=dead?Math.min(1,(t-st.dead)/.18):0;
 st.push*=Math.pow(.002,dt);oval(c,x,y,66*z*(1+k*.2),13*z*(1+k*.2),'rgba(40,20,60,.26)');const br=calm?0:Math.sin(t*2.4)*.018*(1-k),wob=st.wob>t?Math.sin(t*34)*.07:p<.4&&!dead&&!calm?Math.sin(t*22)*.012:0;
 at(c,x+st.push,y-drop,wob+st.push*.004,[z*(1-br+land+q+k*.3),z*(1+br-land-q-k*.5)],c=>guard(c,i,pal,dead?'dizzy':hurt?'hurt':t%4.1<.13?'shut':'ok',t));
 if(!dead&&!hurt&&p<=.62)for(let i=0;i<(p<.35?3:1);i++){const a=(t*.9+i*.37)%1;at(c,x+(i%2?-1:1)*(58+a*16)*z,y-(122-a*26)*z,0,z*.8*(1-a*.4),c=>path(c,'M0-9C5-2 7 1 7 5C7 10 4 12 0 12C-4 12-7 10-7 5C-7 1-5-2 0-9Z','#8fdcf2',2.8))}
 if(dead)for(let i=0;i<4;i++){const a=t*3+i*Math.PI/2;star(c,x+Math.cos(a)*48*z,y-(92+Math.sin(a)*10)*z,9*z,'#ffe27a',2.8)}}

// ── 扔出去的东西、砸中的白星、碎片 ────────────────────────────────
function makeFx(){let shots=[],bits=[],stars=[];return{
 busy:()=>shots.length>0,
 shoot(o){shots.push({a:0,...o})}, // x0 y0 到 x1 y1，拱多高 up，类别 c，大小 s，到了做什么 hit
 boom(x,y,s){stars.push({x,y,l:1,s})},
 toss(x,y,n,v=1){if(!calm)for(let i=0;i<n;i++)bits.push({x,y,vx:(Math.random()-.5)*420*v,vy:-Math.random()*320*v-120,l:.8+Math.random()*.7,r:5+Math.random()*6,c:pick(['#ffe27a','#ff8fa0','#fff','#8fe0c0'])})},
 draw(c,dt,z,floor){
  shots=shots.filter(o=>{o.a+=dt/.34;if(o.a>=1){o.hit();return false}at(c,o.x0+(o.x1-o.x0)*o.a,o.y0+(o.y1-o.y0)*o.a-Math.sin(o.a*Math.PI)*o.up,o.a*8,z*o.s,c=>{c.translate(0,22);TOOL[o.c](c)});return true});
  stars=stars.filter(o=>{o.l-=dt*3.2;if(o.l<=0)return false;const s=1.25-o.l*.5;c.globalAlpha=Math.min(1,o.l*2.4);const q=new Path2D;for(let i=0;i<18;i++){const a=i*Math.PI/9,r=(i%2?30:58)*s*o.s*z;q.lineTo(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r)}q.closePath();inked(c,q,'#fff',3.6);c.globalAlpha=1;return true});
  bits=bits.filter(b=>(b.l-=dt)>0);for(const b of bits){b.vy+=640*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>floor-4){b.y=floor-4;b.vy*=-.45;b.vx*=.6}c.globalAlpha=clamp(b.l*3);star(c,b.x,b.y,b.r,b.c,2.4);c.globalAlpha=1}}}}
const mix=(a,b,p)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-p)+parseInt(b.slice(i,i+2),16)*p).toString(16).padStart(2,'0')).join('');
const long=h=>h.length>4?h:'#'+[...h.slice(1)].map(x=>x+x).join('');
const nightOf=k=>k._n??=Object.assign({...k,...NIGHT},Object.fromEntries(['lawn','tree','mid','far','path'].map(n=>[n,mix(long(k[n]),'#2f2d72',n=='lawn'?.46:.52)])));

const Yard=(()=>{
const box=$('#yard'),cv=$('#yc'),cx=cv.getContext('2d'),say=$('#ysay'),back=$('#yback'),purse=$('#purse');
let W=0,H=0,D=1,Z=1,K=1,S=1,FY=0,BY=0,HX=0,EX=0,shake=0,mobs=[],coins=[],duel=null,guest=null,guestT=0,fid=null,hush=0,warm=0;const heat=(s=2.5)=>warm=Math.max(warm,now()+s);
const st=bossState(),me={cast:0,joy:0,act:null},fx=makeFx(),crew={};
const on=()=>W>0&&(page=='today'||page=='goal');
// 伙伴站哪：离主角多远、往后多少。矮的站前排，高的、会飞的站后排
const SPOT=[[62,4],[-56,-2],[108,-4],[-28,-40],[38,-40],[84,-38],[-76,-36],[128,-34]],petS=f=>[.4,.42,.5][f],AIR={0:[0,0,14],2:[18,22,26],4:[0,0,22]},air=(i,f)=>AIR[i]?.[f]||0;
const party=()=>habits().filter(([id])=>T.habit[id]).slice(0,W<600?6:8).map(([id,h])=>({id,h,i:h.i,...T.habit[id]}));
const tall=p=>(boxOf(`pet:${p.i}:${p.f}`)[3]*petS(p.f)+air(p.i,p.f)*3)*S;
const spots=ps=>{const o=ps.map((p,j)=>j).sort((a,b)=>tall(ps[a])-tall(ps[b])||a-b),r=[];o.forEach((j,n)=>{const[a,b]=SPOT[n%8];r[j]=[HX+a*Z*K*S,FY+b*Z*S]});return r};
// 小怪站哪：两排错开，最多站六只
const mobMax=()=>W<600?5:7,mobSpot=i=>{const x0=W*(W<600?.56:.57),dx=W<600?W*.36/4.3:54*Z;return[x0+i*dx,FY-(i%2?22:0)*Z]};
function size(){const b=box.getBoundingClientRect();if(!b.width){W=0;return}
 W=b.width;H=b.height;D=Math.min(devicePixelRatio||1,3);cv.width=W*D;cv.height=H*D;S=W<600?.84:1; // 手机上人画小一点，不挤
 Z=clamp(Math.min((H-14)/205,W/372),.55,1.75);FY=H-15*Z;BY=FY-50*Z;HX=W<600?W*.255:Math.max(150*Z,W*.2);EX=W-(W<600?66:130)*Z;K=clamp((W*.47-HX)/Z/S/118,1,1.5);for(const k in crew)crew[k].px=null;for(const m of mobs)m.x=null;place_()}
const hill=(c,pts,fill,lw=3.4)=>{const p=new Path2D;p.moveTo(-20,H+20);p.lineTo(-20,pts[0]);p.bezierCurveTo(W*.18,pts[1],W*.34,pts[2],W*.52,pts[3]);p.bezierCurveTo(W*.7,pts[4],W*.86,pts[5],W+20,pts[6]);p.lineTo(W+20,H+20);p.closePath();inked(c,p,fill,lw)};

const guestOf=()=>!duel&&guest&&goalOf(guest)?.t?[guest,goalOf(guest)]:null; // 平时院子里站的是一只，打到别的目标时，那只大怪过来客串一下
// 把院子对上现在的事：多了一件就来一只小怪，少了一件就走一只
function sync(){
 duel=page=='goal'?goalId:null;const f=duel?[duel,goalOf(duel)]:guestOf()||focus(),id=f?.[1]?f[0]:null;
 if(id!=fid){fid=id;st.dead=0;st.come=id&&!calm?now():-9}if(id&&st.dead&&G(id).left>0)st.dead=0;if(id&&!st.dead&&!busy&&(goalOf(id).won||G(id).over))st.dead=now()-1;
 const open=duel?[]:openOf(key());for(const m of mobs)if(!m.dead&&!m.aim&&!open.some(([i])=>i==m.id))m.gone=1;mobs=mobs.filter(m=>!m.gone);
 for(const[i,q]of open){const m=mobs.find(m=>m.id==i);if(m)Object.assign(m,{c:q.c,t:q.t});else mobs.push({id:i,c:q.c,t:q.t,k:hash(i.length*7+i.charCodeAt(i.length-1),i.charCodeAt(i.length-2))*3|0,x:calm?null:W+40*Z,y:FY,dead:0,ph:Math.random()*6})}
 place_()}

function draw(t,dt){
 if(!on())return;const c=cx,d=new Date,n=isNight(d),s=seasonOf(d),k=n?nightOf(s):s;
 c.setTransform(D,0,0,D,0,0);c.lineJoin=c.lineCap='round';c.fillStyle=k.sky;c.fillRect(0,0,W,H);shake*=Math.pow(.004,dt);if(!calm&&shake>.3)c.translate((Math.random()-.5)*shake*2,(Math.random()-.5)*shake*2);
 const sx=W*.52,sy=BY-94*Z;oval(c,sx,sy,82*Z,82*Z,k.ring);oval(c,sx,sy,34*Z,34*Z,k.sun);
 if(n)for(let i=0;i<18;i++)star(c,hash(i,3)*W,hash(i,4)*(BY-74*Z),(2+hash(i,5)*3)*Z,'#ffe9a8',0);
 for(let i=0;i<3;i++){const x=((i*.37+.1)*W+(calm?0:t)*5*(1+i*.3))%(W+120*Z)-60*Z;at(c,x,BY-(104+i*22)*Z,0,(.7+i*.15)*Z,c=>path(c,'M-30 8C-44 8-44-10-30-11C-28-26-6-28 0-17C8-24 24-20 24-8C38-8 38 8 26 8Z',k.cloud,0))}
 hill(c,[BY-40*Z,BY-84*Z,BY-62*Z,BY-36*Z,BY-12*Z,BY-74*Z,BY-52*Z],k.far);
 for(const[x,y,z,p]of[[.36,-42,.74],[.42,-37,.9,1],[.62,-30,.8],[.66,-26,.64,1],[.97,-52,.9]])at(c,W*x,BY+y*Z,0,z*Z*.9,c=>p?pine(c,k):roundTree(c,k));
 hill(c,[BY-6*Z,BY-20*Z,BY-12*Z,BY-8*Z,BY-2*Z,BY-18*Z,BY-8*Z],k.mid);
 const hz=HOUSE.findLastIndex(h=>h.l<=T.lv.l);at(c,(W<600?46:84)*Z,BY+5*Z,0,.8*Z,c=>HOUSE[hz].d(c,t));
 const g=fid&&goalOf(fid);if(g)drawBoss(c,g.c,g.pal||0,st,{x:duel?W*(W<600?.68:.64):EX,y:(duel?FY-12*Z:BY+6*Z),z:Z*(duel?1.06:.82),p:hp(fid),fall:H,t,dt});
 const p=new Path2D(`M${W+20} ${FY-36*Z}C${W*.7} ${FY-46*Z} ${W*.5} ${FY-26*Z} ${W*.3} ${FY-30*Z}S${20*Z} ${FY-18*Z} -20 ${FY-20*Z}V${H+20}H${W+20}Z`);
 if(!duel){inked(c,p,k.lawn,3.4);c.fillStyle=k.path;c.beginPath();c.moveTo(W+20,FY-20*Z);c.bezierCurveTo(W*.7,FY-28*Z,W*.46,FY-13*Z,58*Z,FY-11*Z);c.bezierCurveTo(W*.4,FY+11*Z,W*.7,FY+4*Z,W+20,FY+9*Z);c.fill()}
 // 主角、伙伴、小怪，近的后画
 const A=[],shade=(x,y,w)=>oval(c,x,y,w,w*.24,'rgba(40,40,70,.2)'),cast=me.cast>t?1-(me.cast-t)/.34:0,joy=me.joy>t,hop=joy&&!calm?Math.abs(Math.sin((me.joy-t)*8))*20:cast?Math.sin(cast*Math.PI)*12:0;
 A.push([FY,()=>{shade(HX,FY,28*Z*S);at(c,HX+(cast?Math.sin(cast*Math.PI)*14*Z:0),FY-hop*Z,cast?.12*Math.sin(cast*Math.PI):0,[.74*Z*S,.74*Z*S*(1+(calm?0:Math.sin(t*2.8)*.014))],c=>kid(c,{t:calm?0:t,look:joy?0:5,mood:joy?'happy':t%3.9<.13?'shut':'ok',arms:joy?[2.1,2.1]:[.4,cast?cast<.4?2.4+cast:2.6-(cast-.4)*3:.9+Math.sin(t*2.4)*.06],...wear()}))}]);
 const ps=party(),sp=spots(ps);ps.forEach((p,i)=>{const o=crew[p.id]??={hop:0,atk:null},[tx,ty]=sp[i],e=Math.min(1,dt*5);if(o.px==null||calm)[o.px,o.py]=[tx,ty];let x=o.px+=(tx-o.px)*e,y=o.py+=(ty-o.py)*e,up=0,tilt=0;const nap=!awake(p.id)&&!(o.hop>t),s=petS(p.f)*Z*S*(o.big>t?1+Math.sin((o.big-t)*10)*.14:1);
  if(o.atk){const a=(t-o.atk.t0)/.62,b=clamp(a<.45?a/.45:1-(a-.45)/.55);x+=(o.atk.x-x)*b;y+=(o.atk.y-y)*b;up=Math.sin(b*Math.PI*.9)*34*Z;tilt=a<.45?.24*b:-.12*b;if(a>=1)o.atk=null}
  else if(o.hop>t&&!calm)up=Math.abs(Math.sin((o.hop-t)*8))*18*Z;else if(!calm&&!nap&&(t*.5+i*1.7)%6<.5)up=Math.sin((t*.5+i*1.7)%6*2*Math.PI)*7*Z;
  const fl=nap?0:air(p.i,p.f),br=calm?0:Math.sin(t*(nap?1.4:2.6)+i)*.022;if(fl)up+=(fl+(calm?0:Math.sin(t*1.9+i)*3))*Z;const mood=nap?'shut':o.hop>t?'happy':o.atk?'fight':(t+i*1.3)%4.3<.13?'shut':'ok';
  A.push([y,()=>{shade(x,y,(fl?22:28)*s);at(c,x,y-up,tilt,[-s*(1-br),s*(1+br)],c=>FORM[p.i][p.f](c,mood,calm?0:t+i));
   if(nap){c.font=`${15*Z}px mk`;c.textAlign='center';for(let j=0;j<2;j++){const a=calm?.4+j*.3:(t*.35+j*.5)%1;c.globalAlpha=Math.sin(a*Math.PI);c.lineWidth=4*Z;c.strokeStyle='#fff';c.strokeText('z',x+(12+a*10)*Z,y-tall(p)*Z*.9-a*16*Z);c.fillStyle='#5a6fd6';c.fillText('z',x+(12+a*10)*Z,y-tall(p)*Z*.9-a*16*Z);c.globalAlpha=1}}}])});
 mobs.filter(m=>!m.dead).forEach((m,i)=>{const[tx,ty]=mobSpot(Math.min(i,mobMax()-1));m.hide=i>=mobMax();if(m.x==null||calm){m.x=tx;m.y=ty}const e=Math.min(1,dt*3.4);m.x+=(tx-m.x)*e;m.y+=(ty-m.y)*e});
 for(const m of mobs){if(m.hide&&!m.dead)continue;const hop=m.dead||calm?0:Math.abs(Math.sin(t*4+m.ph))*(Math.abs(m.x-mobSpot(0)[0])>W?0:5)*Z,a=m.dead?(t-m.dead)/.6:0,z=.94*Z*S,q=m.wob>t?Math.sin(t*34)*.1:0;
  A.push([m.y,()=>{if(!m.dead)shade(m.x,m.y,17*z);c.globalAlpha=1-clamp(a*1.4-.4);at(c,m.x+a*56*Z,m.y-hop-Math.sin(a*Math.PI*.6)*56*Z,a*5+q,z,c=>MOB[m.k](c,m.dead?'dizzy':(t+m.ph)%4.7<.13?'shut':'ok',calm?0:t+m.ph,MOBC[m.c]));c.globalAlpha=1}])}
 mobs=mobs.filter(m=>!m.dead||t-m.dead<.6);
 A.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());
 const more=mobs.filter(m=>m.hide&&!m.dead).length;if(more){const[x,y]=mobSpot(mobMax()-1);c.font=`${17*Z}px mk`;c.textAlign='center';c.lineWidth=5*Z;c.strokeStyle='#fff';c.strokeText('+'+more,x,y-56*Z);c.fillStyle=LINE;c.fillText('+'+more,x,y-56*Z)}
 if(!duel)at(c,27*Z,FY+3*Z,!calm&&jarCoins()?Math.sin(t*7)*.04*(Math.sin(t*1.4)>.4):0,.66*Z,c=>jar(c,jarCoins()?Math.max(.12,jarHours()/CAP):0));
 fx.draw(c,dt,Z,FY);
 coins=coins.filter(o=>{if((o.wait-=dt)>0)return true;o.a+=dt/.7;if(o.a>=1){purse.animate?.([{transform:'scale(1.1)'},{transform:'none'}],160);return false}const a=o.a*o.a,b=1-a,q=2*a*b;coin(c,o.x*b*b+(o.x+o.dx)*q+o.tx*a*a,o.y*b*b+(o.y-90*Z)*q-14*a*a,(10-a*2)*Math.max(.8,Z*.8));return true});
 falling(c,W,H,t,s,Z)}

// ── 冒泡说话 ───────────────────────────────────────────────
function tell(text,x,y,ms=2600){if(!W)return;say.textContent=text;say.hidden=false;const w=say.offsetWidth/2,l=clamp(x,w+8,W-w-8);say.style.left=l-w+'px';say.style.top=Math.max(W<600&&fid?64:8,y-say.offsetHeight-12)+'px';say.style.setProperty('--tail',clamp(x-l+w,22,w*2-22)+'px');clearTimeout(hush);hush=setTimeout(()=>say.hidden=true,ms)}
const bossX=()=>duel?W*(W<600?.68:.64):EX,bossSays=(a,ms)=>{const g=fid&&goalOf(fid);if(g)tell(a||(st.dead?'……':pick([...bossOf(g).say,g.due?`${until(g.due)}哦。`:'慢慢来。'])),bossX(),(duel?FY-150*Z:BY-116*Z),ms)};
const petSays=(id,text)=>{const ps=party(),i=ps.findIndex(p=>p.id==id);if(i<0)return;const p=ps[i],[x,y]=spots(ps)[i];tell(text||(awake(id)?PET[p.i].say[p.f]:`${p.h.t}，好几天没来了……`),x,y-(tall(p)+4)*Z)};
const mobSays=m=>{m.wob=now()+.4;tell(pick([`我是「${m.t}」，来呀。`,`「${m.t}」，先放着呗。`]),m.x,m.y-50*Z)};
// 不在的时候捡的，在罐子边上冒个泡
function place_(){const n=jarCoins();back.hidden=!(n>0&&jarHours()>=1&&page=='today');if(back.hidden)return;$('#ybackt').textContent=`收下 ${n}`;back.style.top=Math.max(8,FY-60*Z-back.offsetHeight)+'px'}
function rain(x,y,n){heat();if(calm||!W)return;const b=box.getBoundingClientRect(),r=purse.getBoundingClientRect(),tx=clamp(r.left+18-b.left,10,W-10);for(let i=0;i<n;i++)coins.push({x,y,tx,dx:(Math.random()-.4)*80*Z,a:0,wait:i*.05})}

// ── 打 ──────────────────────────────────────────────────
const world=(x,y)=>{const r=cv.getBoundingClientRect();return[r.left+x,r.top+y]};
const helper=c=>party().find(p=>p.h.c==c&&awake(p.id))||party().find(p=>awake(p.id));
const once=(f,ms)=>{let a=0;const g=()=>{if(!a){a=1;f?.()}};setTimeout(g,ms);return g}; // 演到一半换了页，过几秒也算演完
// 做完一件：q 是那件事；step 是它顺便走了一步的目标。演完了再调 done
function strike(taskId,q,step,done){heat();if(!on()||calm||duel){done();return}done=once(done,step?7000:3000);
 const x=SIZE[q.s].x,n=Math.min(mobs.filter(m=>!m.dead).length,mobMax()-1);let m=mobs.find(m=>m.id==taskId&&!m.dead);if(!m){const[x,y]=mobSpot(n);mobs.push(m={id:taskId,c:q.c,t:q.t,k:n%3,x,y,dead:0,ph:n})}
 m.aim=1;me.cast=now()+.34;const o=helper(q.c),tx=m.x??mobSpot(n)[0],ty=(m.x==null?FY:m.y)-22*Z;if(o&&crew[o.id])crew[o.id].atk={t0:now()+.08,x:tx-30*Z,y:FY-4*Z};
 setTimeout(()=>fx.shoot({x0:HX+24*Z,y0:FY-50*Z,x1:tx,y1:ty,up:60*Z,c:q.c,s:[.8,1.05,1.7][q.s],hit(){
  m.dead=now();m.aim=0;m.hide=0;fx.boom(tx,ty,[.5,.62,1][q.s]);fx.toss(tx,ty,[3,5,12][q.s]);shake=[1.5,3,9][q.s];SND.hit();const[a,b]=world(tx,ty-34*Z);floatText(a-20,b-26,BONK[q.c]+'！','bonk');setTimeout(()=>floatText(a+24,b+12,'+'+x),150);rain(tx,ty,[3,5,10][q.s]);
  if(step)setTimeout(()=>slap(step,q.c,done),340);else done()}}),110)}
// 打守着 id 这个目标的大怪一下。它不在院子里，就先叫过来
function slap(id,c,done,s=1.25){heat();const g=goalOf(id);if(!on()||calm||duel&&duel!=id||!g){done?.();return}done=once(done,5600);clearTimeout(guestT);const late=fid!=id;if(late){guest=id;sync();renderHead()}
 if(guest)guestT=setTimeout(()=>{guest=null;sync();renderHead()},G(id).over?7000:4200);const X=bossX(),Y=(duel?FY-70*Z:BY-56*Z);
 setTimeout(()=>{me.cast=now()+.34;setTimeout(()=>fx.shoot({x0:HX+24*Z,y0:FY-54*Z,x1:X-14*Z,y1:Y,up:70*Z,c,s,hit(){st.hurt=now()+.36;st.push=20;shake=6;fx.boom(X-14*Z,Y,1.1);fx.toss(X,Y,9);SND.hit();const[a,b]=world(X,Y-18*Z);floatText(a,b,g.kind=='step'?'少一颗心':'掉血了','hit');rain(X-20*Z,Y,8);
  if(G(id).over){st.dead=now()+.3;setTimeout(()=>{me.joy=now()+2.4;SND.open();fx.toss(X,Y,28,1.3)},480);setTimeout(done,1700)}else{setTimeout(()=>bossSays(pick(OUCH),1500),260);setTimeout(done,late?1500:0)}}}),110)},late?760:0)}
const BONK=['砰','啪','咚','啵','叮','噗'],OUCH=['哎哟！','别打别打。','我错了嘛。','算你狠。'];
const MOBC=['#a9dba4','#cbb8f7','#a9d4f5','#ffd09a','#ffe38a','#ffb9c5'];
// 打卡：吃一口，跳两下
function feed(id,el,up){heat();const o=crew[id]??={hop:0,atk:null},ps=party(),i=ps.findIndex(p=>p.id==id);const go=()=>{o.hop=now()+1.1;if(i>=0&&W){const[x,y]=spots(ps)[i],[a,b]=world(x,y-(tall(ps[i])+12)*Z);if(!pop.open)floatText(a,b,up||'+10',up?'hit':'');fx.toss(x,y-26*Z,up?14:5,.7);rain(x,y-20*Z,2);if(up)o.big=now()+.6}SND.pop()};
 if(on()&&i>=0&&!calm&&el){const[x,y]=world(spots(ps)[i][0],spots(ps)[i][1]-22*Z);fly(el.getBoundingClientRect(),x,y,pic('tool:'+(habits().find(h=>h[0]==id)?.[1].c||0),34)).then(go)}else go()}
const cheer=(n=26)=>{heat();me.joy=now()+2;for(const p of party())if(crew[p.id])crew[p.id].hop=now()+1.6;if(W)fx.toss(W*.42,FY-50*Z,n,1.2)};

cv.onclick=e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;SND.tap();
 if(!duel&&x<56*Z&&y>FY-56*Z){collect();return}
 const m=mobs.find(m=>!m.dead&&!m.hide&&Math.abs(x-m.x)<22*Z&&y>m.y-52*Z&&y<m.y+10*Z);if(m){mobSays(m);return}
 const ps=party(),sp=spots(ps);let b=34*Z,f=null;ps.forEach((p,i)=>{const d=Math.hypot(x-sp[i][0],y-(sp[i][1]-tall(p)*Z*.5));if(d<b){b=d;f=p}});
 if(f&&Math.hypot(x-HX,y-(FY-42*Z))>b){if(crew[f.id])crew[f.id].hop=now()+.6;petPop(f.id);return}
 if(Math.hypot(x-HX,y-(FY-42*Z))<44*Z){me.joy=now()+.8;tell(`再有 ${T.lv.of-T.lv.x} 点就到 ${T.lv.l+1} 级。`,HX,FY-88*Z);return}
 if(fid&&Math.abs(x-bossX())<72*Z&&y<(duel?FY:BY+8*Z)&&y>BY-130*Z){st.wob=now()+.35;bossSays()}};
let turn=0;setInterval(()=>{if(!on()||document.hidden||calm||pop.open||talk.open||!say.hidden)return;turn++;const a=mobs.filter(m=>!m.dead&&!m.hide),h=habits();if(turn%3==0&&a.length)mobSays(pick(a));else if(turn%3==1&&h.length)petSays(pick(h)[0]);else bossSays()},9000);
return{size,sync,draw,strike,slap,feed,cheer,tell,petSays,rain:(n=8)=>rain(30*Z,FY-30*Z,n),guestOf,hot:()=>warm>now()||fx.busy()||coins.length>0,hopAll(){for(const p of party())if(crew[p.id])crew[p.id].hop=now()+.9}}})();
