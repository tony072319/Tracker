'use strict';
// 战场。左边是你和伙伴，中间每件没做完的事站着一只小怪，右边是这个月的魔王。
// 平时会自己打着玩；真的做完一件事才放招式：小怪被打飞，砸在魔王身上，掉东西，队伍往前走。看一个目标的时候，场上只有守着它的大怪。
// 场上的单位是「格」，主角大约三格高：x 从左往右，y 往下是正，0 是地面那条线。

const Battle=(()=>{
const box=$('#yard'),cv=$('#yc'),cx=cv.getContext('2d'),say=$('#ysay');
let W=0,H=0,D=1,U=44,FY=0,X0=0,wide=0,cam=0,walk=0,shake=0,stop=0,punch=0,hush=0,warm=0,duel=null,veil=0;
let mobs=[],acts=[],drops=[],pops=[],bits=[],rings=[],arcs=[],banner=null,guest=null;
const me={soft:null,joy:0,ouch:0,lit:0},king={lit:0,ouch:0,push:0,down:0,come:-9,atk:-9},crew={},next={me:2,pal:3,mob:3.5,king:6};
const X=u=>X0+u*U,Y=v=>FY+v*U,on=()=>W>0&&(page=='today'||page=='goal'),heat=(s=2)=>warm=Math.max(warm,now()+s),rnd=(a,b)=>a+Math.random()*(b-a);
const ease=a=>{a=clamp(a);return a*a*(3-2*a)},backOut=a=>{a=clamp(a)-1;return 1+2.6*a*a*a+1.6*a*a},mixn=(a,b,p)=>a+(b-a)*p;
const INK='#3a1f3d';

// ── 站位。屏幕宽，就把两边拉开一点 ────────────────────────────────────
const heroX=()=>2.62-wide*.25,kingX=()=>7.12+wide*.7,SLOT=[[4.86,.14],[5.62,-.34],[6.24,.3]],slotAt=i=>[SLOT[i][0]+wide*.3,SLOT[i][1]];
const PALS=[[.92,.06],[1.22,-.56],[.1,-.2],[.24,-.8]],palAt=i=>[PALS[i][0]-wide*.35,PALS[i][1]];
function size(){const b=box.getBoundingClientRect();if(!b.width||!b.height){W=0;return}W=b.width;H=b.height;D=Math.min(devicePixelRatio||1,3);cv.width=Math.round(W*D);cv.height=Math.round(H*D);
 U=Math.min(W/8.9,H/5.75,80);FY=H-1.1*U;wide=clamp((W/U-9)*.5,0,3);X0=(W-(9+wide*.5)*U)/2+wide*.1*U;for(const m of mobs)m.x=null}

// 一只小怪还剩多少血：放得越久，被自动打掉越多，最后总留一成，就差你真的去做完
const mobHp=m=>{const born=m.q.o>1e12?m.q.o:dateOf(m.k).getTime()+7*36e5;return clamp(1-(Date.now()-born)/36e5/[4,8,14][m.s||0]*.9,.1)};
const foes=()=>[...openOf(key()).map(([i,q])=>[i,q,key()]),...leftover()];
const newMob=(i,q,k)=>({id:i,q,k,c:q.c??3,s:q.s||0,t:q.t,age:ageOf(q,k),x:null,y:0,ph:Math.random()*6,lit:0,ouch:0,push:0,sway:0,aim:0});
const palsOf=()=>habits().filter(([h])=>T.habit[h]).map(([h,o])=>({h,o,i:o.i,f:T.habit[h].f}));
// 把场上对上存档里的事：多了一件就来一只，少了一件就走一只
function sync(){
 duel=page=='goal'&&goalOf(goalId)?.t?goalId:null;const L=duel?[]:foes();mobs=mobs.filter(m=>m.aim||L.some(([i])=>i==m.id));
 for(const[i,q,k]of L){const m=mobs.find(m=>m.id==i);if(m){if(!m.aim)Object.assign(m,{q,k,c:q.c??3,s:q.s||0,t:q.t,age:ageOf(q,k)})}else mobs.push(newMob(i,q,k))}
 const at=Object.fromEntries(L.map(([i],n)=>[i,n]));mobs.sort((a,b)=>(at[a.id]??-1)-(at[b.id]??-1));
 const i=+key().slice(5,7)-1;want(`land${i+1}far`,`land${i+1}near`,'hero','icons',duel?`guard${goalOf(duel).c}`:`king${two(i)}`);const w=kidParts(worn());want(w.hat,w.arm,w.back);back_()}
const live_=()=>mobs.filter(m=>!m.aim),front=()=>live_()[0];

// ── 画背景 ───────────────────────────────────────────────
const moon=(c,t)=>{const x=W*.3,y=H*.17,r=U*.42;let g=c.createRadialGradient(x,y,r*.6,x,y,r*3.4);g.addColorStop(0,'rgba(255,244,200,.5)');g.addColorStop(1,'rgba(255,244,200,0)');c.fillStyle=g;c.fillRect(x-r*4,y-r*4,r*8,r*8);c.fillStyle='#fff3c4';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='rgba(222,196,130,.4)';for(const[a,b,q]of[[-.3,-.2,.2],[.25,.2,.26],[.1,-.45,.12]]){c.beginPath();c.arc(x+a*r,y+b*r,q*r,0,7);c.fill()}
 for(let i=0;i<22;i++){const a=.45+.45*Math.sin(t*1.4+i*2);c.fillStyle=`rgba(255,250,220,${a.toFixed(2)})`;c.beginPath();c.arc(hash(i,3)*W,hash(i,4)*H*.42,.6+hash(i,5)*1.5,0,7);c.fill()}};
function ground(c,i,t,dark){const L=LAND[i],g=c.createLinearGradient(0,0,0,FY-.6*U);if(dark&&!DARK.includes(i)){g.addColorStop(0,'#1f2660');g.addColorStop(1,'#8a86d6')}else{g.addColorStop(0,L.a);g.addColorStop(1,L.b)}c.fillStyle=g;c.fillRect(0,0,W,H);if(dark||DARK.includes(i))moon(c,t);
 for(const[n,top,h,k]of[['far',7.02,6,.34],['near',5.4,7.6,1]]){const im=img(`land${i+1}${n}`);if(!im)continue;const w=16*U,o=((cam*k*U)%w+w)%w;for(let x=-o;x<W;x+=w)c.drawImage(im,x,FY-top*U,w+.6,h*U)}}
// 夜里：景压暗，人不压，像有一束光打在场上
function night(c){c.save();c.globalCompositeOperation='multiply';c.fillStyle='#8588d8';c.fillRect(-20,-20,W+40,H+40);c.globalCompositeOperation='lighter';const x=X(4.6),y=Y(0);c.translate(x,y);c.scale(1,.3);const g=c.createRadialGradient(0,0,0,0,0,U*5.4);g.addColorStop(0,'rgba(255,214,150,.34)');g.addColorStop(1,'rgba(255,214,150,0)');c.fillStyle=g;c.fillRect(-W*1.5,-W*1.5,W*3,W*3);c.restore()}
// 飘着的东西：雪、花瓣、灯火、泡泡。不用记，直接从时间算
function air_(c,L,t){if(calm||!L.fx)return;const n=W<600?14:24;for(let i=0;i<n;i++){const a=hash(i,21),b=hash(i,22),s=hash(i,23),v=.25+s*.4;let x=(a*W*1.2-(t*v*.5+cam*(.6+s*.5))*U)%(W*1.2);if(x<0)x+=W*1.2;
  if(L.fx=='mist'){c.fillStyle='rgba(255,255,255,.13)';c.beginPath();c.ellipse(x,Y(.2-s*1.3),U*(1+s),U*.18,0,0,7);c.fill();continue}
  const up=L.fx=='lamp'||L.fx=='bubble',y=up?H-((b*H+t*v*U*.7)%H):(b*H+t*v*U*1.1)%H,x1=x+Math.sin(t*1.3+i*2)*U*.25;
  if(L.fx=='snow'){c.fillStyle=`rgba(255,255,255,${.55+s*.4})`;c.beginPath();c.arc(x1,y,1.2+s*2.2,0,7);c.fill()}
  else if(L.fx=='lamp'){c.globalAlpha=.5+.4*Math.sin(t*2+i);c.fillStyle='rgba(255,210,110,.35)';c.beginPath();c.arc(x1,y,4+s*3,0,7);c.fill();c.fillStyle='#fff2b8';c.beginPath();c.arc(x1,y,1.4+s,0,7);c.fill();c.globalAlpha=1}
  else if(L.fx=='bubble'){c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1.4;c.beginPath();c.arc(x1,y,2+s*4,0,7);c.stroke()}
  else{c.save();c.translate(x1,y);c.rotate(t*(1+s)+i);c.fillStyle=L.col;c.globalAlpha=.85;c.beginPath();c.ellipse(0,0,3+s*2.4,1.7+s,0,0,7);c.fill();c.restore()}}}

// ── 字、血条、影子 ────────────────────────────────────────────
function text(c,s,x,y,px,fill='#fff',w=.3,align='center',ink=INK){c.font=`${px}px mk,mk2,sans-serif`;c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';if(w){c.lineWidth=px*w;c.strokeStyle=ink;c.strokeText(s,x,y)}c.fillStyle=fill;c.fillText(s,x,y)}
const clip_=(c,s,px,max)=>{c.font=`${px}px mk,mk2,sans-serif`;if(c.measureText(s).width<=max)return s;const a=[...s];while(a.length>1&&c.measureText(a.join('')+'…').width>max)a.pop();return a.join('')+'…'};
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2))};
function meter(c,x,y,w,h,p,col='#ff5b4e'){rr(c,x-w/2,y,w,h,h/2);c.fillStyle=INK;c.fill();rr(c,x-w/2+2,y+2,w-4,h-4,h/2);c.fillStyle='#6b4a63';c.fill();if(p>0){rr(c,x-w/2+2,y+2,Math.max(h-4,(w-4)*p),h-4,h/2);c.fillStyle=col;c.fill();c.fillStyle='rgba(255,255,255,.38)';rr(c,x-w/2+4,y+2.6,Math.max(1,(w-4)*p-4),(h-4)*.36,2);c.fill()}}
const shade=(c,x,y,w,a=.28)=>{c.fillStyle=`rgba(48,26,72,${a})`;c.beginPath();c.ellipse(X(x),Y(y)+U*.02,w*U,w*U*.27,0,0,7);c.fill()};
const disc=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()};

// ── 花样：爆开的星、圈、刀光、碎片、跳出来的数字 ─────────────────────────────
const GLOW=['#9df08a','#c9b3ff','#8fdcff','#a6f0a0','#ffe27a','#ffb3c4']; // 六种招式的光
const spark=(x,y,n,col,v=1)=>{if(!calm)for(let i=0;i<n;i++)bits.push({x,y,vx:rnd(-3.4,3.4)*v,vy:rnd(-5.4,-1)*v,l:rnd(.5,.95),r:rnd(.05,.12),c:Math.random()<.45?'#fff':col,s:Math.random()*6})};
const ring=(x,y,r,col='#fff',d=.32)=>rings.push({x,y,r,col,d,a:0}),boom=(x,y,r,col)=>rings.push({x,y,r,col,d:.2,a:0,star:1,s:Math.random()*3});
const number=(s,x,y,big=0,cr=0,col,d)=>{if(pops.length>12)pops.shift();pops.push({s:String(s),x,y,a:0,big,cr,col,d,dx:d?0:rnd(-.25,.25)})};
const jolt=(n,st=0,p=0)=>{if(calm)return;shake=Math.max(shake,n);stop=Math.max(stop,st);punch=Math.max(punch,p)};
const starPath=(c,x,y,r,k,n,rot)=>{c.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,q=i%2?r*k:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath()};
function swoosh(c,x,y,r,a0,a1,w,col,al){if(a1<=a0||al<=0)return;c.save();c.globalAlpha*=al;c.beginPath();c.arc(x,y,r,a0,a1);c.arc(x+Math.cos(a1)*w*.1,y,r-w,a1,a0,true);c.closePath();const g=c.createRadialGradient(x,y,r-w,x,y,r);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.55,col);g.addColorStop(1,'#fff');c.fillStyle=g;c.fill();c.restore()}
function drawFx(c,dt){
 rings=rings.filter(o=>{o.a+=dt/o.d;if(o.a>=1)return false;const e=1-(1-o.a)**2,r=o.r*U*(.35+.65*e),x=X(o.x),y=Y(o.y);c.save();c.globalAlpha=1-o.a*o.a;if(o.star){starPath(c,x,y,r,.5,9,o.s);c.fillStyle=o.col;c.fill();starPath(c,x,y,r*.66,.5,9,o.s+.3);c.fillStyle='#fff';c.fill()}else{c.lineWidth=U*.16*(1-o.a);c.strokeStyle=o.col;c.beginPath();c.ellipse(x,y,r,r*(o.flat?.3:1),0,0,7);c.stroke()}c.restore();return true});
 bits=bits.filter(b=>(b.l-=dt)>0);for(const b of bits){b.vy+=13*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>.25){b.y=.25;b.vy*=-.4;b.vx*=.6}c.globalAlpha=clamp(b.l*3);starPath(c,X(b.x),Y(b.y),b.r*U,.5,5,b.s+b.l*5);c.fillStyle=b.c;c.fill()}c.globalAlpha=1}
function drawPops(c,dt){pops=pops.filter(p=>{p.a+=dt;const d=p.d||(p.cr?1.15:p.big?1:.7);if(p.a>d)return false;const k=p.a<.12?backOut(p.a/.12)*1.25:mixn(1.25,1,clamp((p.a-.12)/.1)),x=clamp(X(p.x+p.dx),30,W-30),y=Math.max(20,Y(p.y)-p.a*U*(p.big?.55:.8)),px=(p.big>1?.95:p.cr?.68:p.big?.56:.34)*U;c.save();c.globalAlpha=clamp((d-p.a)*5);c.translate(x,y);c.scale(k,k);
  if(p.cr){draw(c,'icon_crit',0,0,U*.62);text(c,'暴击',0,-px*.95,px*.5,'#fff')}text(c,p.s,0,0,px,p.col||(p.cr?'#ffe14a':p.big?'#fff6c8':'#fff'),.32);c.restore();return true})}

// ── 掉的东西：蹦两下，再飞进上面的钱包 ────────────────────────────────────
const DROP={coin:['icon_spin0','icon_spin1','icon_spin2','icon_spin1'],gem:['icon_gem'],xp:['icon_star']},HUD={coin:'#coins',gem:'#gems',xp:'#lvn'};
function loot(x,y,L,then){const all=[];for(const[k,n]of L)for(let i=0;i<Math.min(n,k=='coin'?6:5);i++)all.push(k);if(calm||!all.length){then?.();return}
 all.forEach((k,i)=>drops.push({k,x,y,vx:rnd(-1.9,1.3),vy:rnd(-6,-3.6),g:rnd(-.1,.45),a:-i*.035,out:rnd(.72,.95),then:i==all.length-1?then:null}))}
function drawDrops(c,t,dt){const up=box.getBoundingClientRect();drops=drops.filter(d=>{d.a+=dt;if(d.a<0)return true;d.vy+=17*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.y>d.g){d.y=d.g;d.vy*=-.42;d.vx*=.6}
  if(d.a>d.out){const el=$(HUD[d.k]),r=el?.getBoundingClientRect();const s=pic('ic:'+(d.k=='xp'?'star':d.k),Math.round(U*.6));if(r?.width)fly({left:up.left+X(d.x),top:up.top+Y(d.y)-U*.3,width:1,height:1},r.left+r.width/2,r.top+r.height/2,s).then(()=>{bump(el);d.then?.()});else d.then?.();return false}
  const f=DROP[d.k];draw(c,f[Math.floor(t*12+d.g*9)%f.length],X(d.x),Y(d.y)-U*.28,U*(d.k=='coin'?.5:.46),{r:d.k=='coin'?0:Math.sin(t*9+d.g*9)*.3});return true})}
let coinT=0;const bump=el=>{const b=el.closest('button,.lv')||el;b.getAnimations().forEach(a=>a.cancel());b.animate([{transform:'scale(1)'},{transform:'scale(1.13)'},{transform:'scale(1)'}],{duration:190});if(now()-coinT>.07){coinT=now();SND.ding()}};

// ── 一招一式。a 是从出手算起过了几秒，o 是这一下：n 打几下，hits 每一下在第几秒 ──────────────
const pulse=(a,h,d)=>clamp(1-Math.abs(a-h)/d);
const SKILL=[
 // 旋风踢：冲过去转着踢
 {dash:1,draw(c,a,o){for(const h of o.hits){const p=(a-h+.1)/.26;if(p>0&&p<1)for(let j=0;j<2+(o.f>1);j++)swoosh(c,X(o.x-.35),Y(o.y-.75-j*.28),U*(1.15+j*.2+o.f*.1),p*7+j*2.1,p*7+j*2.1+2.2,U*.42,GLOW[0],.95*(1-p))}}},
 // 书页连弹：一页接一页甩出去
 {draw(c,a,o){const n=o.hits.length*(2+Math.min(2,o.f));for(let i=0;i<n;i++){const h=o.hits[i%o.hits.length]+(i/n-.5)*.05,p=(a-h+.3)/.3;if(p<0||p>1)continue;const x=mixn(heroX()+.7,o.x,p),y=mixn(-1.5,o.y-.9,p)-Math.sin(p*Math.PI)*(.3+(i%3)*.45);draw(c,'icon_page',X(x),Y(y),U*(.42+.05*o.f),{r:p*9+i})}}},
 // 千斤锤：天上砸下来一把大锤子
 {draw(c,a,o){const z=U*(1.25+.22*o.f);for(const h of o.hits){const p=(a-h+.34)/.34,q=(a-h)/.14;if(p>0&&p<=1)draw(c,'icon_hammer',X(o.x+.5),Y(o.y-3.1+(1-(1-p)**2)*.3+(p>.62?ease((p-.62)/.38)*1.9:0)),z,{r:-.9+ease((p-.5)/.5)*1.15,a:p*5});else if(q>0&&q<1)draw(c,'icon_hammer',X(o.x+.5),Y(o.y-.95),z,{r:.25,a:1-q})}}},
 // 疯长藤：地里钻出来，把它抛起来
 {draw(c,a,o){o.hits.forEach((h,i)=>{const p=(a-h+.22)/.22,q=(a-h-.25)/.25;if(p<0||q>1)return;const s=p<1?backOut(p):1;draw(c,'icon_k3',X(o.x+[0,-.6,.55,-.3,.3][i%5]),Y(o.y-.55*s),U*(.72+.1*o.f),{sy:s,sx:.7+.3*s,r:[0,-.3,.3,-.15,.15][i%5],a:1-clamp(q)})})}},
 // 金币雨：哗啦啦砸下来
 {draw(c,a,o){const n=o.hits.length*(4+o.f);for(let i=0;i<n;i++){const h=o.hits[i%o.hits.length]+(i%4)*.02,p=(a-h+.3)/.3;if(p<0||p>1.5)continue;const x=o.x+((i*.37)%1-.5)*1.9,y=p<1?mixn(-6,o.y-.7,p*p):o.y-.7-Math.sin((p-1)*Math.PI*2)*.7;draw(c,DROP.coin[Math.floor(a*16+i)%4],X(x),Y(y),U*(.52+.05*o.f),{a:p>1?1.5-p:1})}}},
 // 爱心合击：大家一起上
 {dash:1,team:1,draw(c,a,o){const p=clamp(a/.3);if(a<o.hits[0])draw(c,'icon_k5',X(heroX()-.3),Y(-3.1),U*(.55+.5*backOut(p)+.06*o.f),{a:p*3});for(const h of o.hits){const q=(a-h)/.45;if(q>0&&q<1)for(let j=0;j<5+o.f;j++){const an=j*1.05+h*9;draw(c,'icon_heart',X(o.x+Math.cos(an)*q*1.6),Y(o.y-.9+Math.sin(an)*q*1.1-q*.4),U*.34*(1-q*.4),{a:1.4*(1-q)})}}}}];

// 排队演，一次演一段；后面等着的多了就快一点
const play=a=>{acts.push(a);heat(a.dur+1);return a},sure=(f,ms)=>{let d=0;const g=()=>{if(!d){d=1;f?.()}};setTimeout(g,ms);return g};
const wait_=()=>acts.reduce((s,a)=>s+a.dur-a.a,0)*1000;
function step(dt){const o=acts[0];if(!o)return;const k=acts.length>2?1.8:acts.length>1?1.35:1;if(!o.a)o.start?.();const b=o.a;o.a+=dt*k;for(const[h,f]of o.ev)if(h>=b&&h<o.a)f();if(o.a>=o.dur){acts.shift();o.end?.()}}

// 做完一件：id 哪只小怪，c 哪类招，s 多大，w 多少伤害，cr 暴没暴击，L 掉什么，g 顺带打到哪个目标
function strike(o){
 if(!on()||calm||duel){mobs=mobs.filter(m=>m.id!=o.id);o.loot?.();o.hit?.();setTimeout(()=>o.done?.(),0);return}
 let m=mobs.find(m=>m.id==o.id);const shown=live_().slice(0,3).includes(m);if(!m){m=newMob(o.id,o.q,key());mobs.push(m)}m.aim=1;
 const n=[1,3,5][o.s],T1=.5,hits=[...Array(n)].map((_,i)=>T1+i*.13),last=hits.at(-1),f=form(T.area[o.c].l),K=SKILL[o.c],[sx,sy]=slotAt(0),extra=o.g?1:0,dur=last+.95+extra,done=sure(o.done,wait_()/1+dur*1000+900);
 const a=play({a:0,dur,k:'strike',c:o.c,s:o.s,f,hits,K,m,x:sx,y:sy,ev:[[.02,()=>{SND.cast(o.c);if(!shown)m.x=sx+1.4}],[.06,()=>{banner=null;pops.push({s:CAT[o.c].k,x:heroX()+.2,y:-3.3,a:0,big:0,col:GLOW[o.c],dx:0,cr:0})}],
  ...hits.map((h,i)=>[h,()=>{const end=i==n-1,part=end?o.w-Math.round(o.w/n*.7)*(n-1):Math.round(o.w/n*.7);m.ouch=now()+.5;m.lit=1;m.push=end?0:.18;boom(m.x,m.y-.9,end?1.5+.25*o.s:.95,GLOW[o.c]);spark(m.x,m.y-.9,end?16:7,GLOW[o.c],end?1.25:.9);if(end)rings.push({x:m.x,y:m.y+.05,r:2.1,col:'#fff',d:.36,a:0,flat:1});number(num(part),m.x,m.y-1.9-(i%2)*.35,1,end&&o.cr);jolt(end?7+o.s*4+(o.cr?4:0):3,end?.08+(o.cr?.05:0):.025,end?.05:0);SND.hit(end?o.cr?2:1:0)}]),
  [last+.05,()=>{m.fly={a:0,x:m.x,y:m.y}}],
  [last+.33,()=>{hurtKing(o.w,o.cr);o.hit?.();m.off=1;loot(kingX()-1.2,-1.4,[['coin',2+o.s*2],['gem',o.gems],['xp',2+o.s]],o.loot)}],...o.g?[[last+.5,()=>{guest={g:o.g,a:0}}],[last+1.02,()=>hitGuest()]]:[],[last+.66+extra,done]],end(){mobs=mobs.filter(x=>x!=m);if(!duel){walk=Math.max(walk,.75)}}});
 return a}
// 伙伴上场：打一次卡，它冲过去撞魔王一下
function feed(h,o){const i=palsOf().findIndex(p=>p.h==h);if(!on()||calm){o.hit?.();o.loot?.();setTimeout(()=>o.done?.(),0);return}const dur=1.15+(o.g?1:0),done=sure(o.done,wait_()+dur*1000+900);
 play({a:0,dur,k:'feed',h,i,ev:[[0,()=>{SND.pop()}],[.42,()=>{if(duel)hitDuel(o.w);else hurtKing(o.w,o.cr);o.hit?.();boom(kingX()-.9,-1.5,1.3,'#ffe27a');jolt(6,.06);loot(kingX()-1.4,-1.2,[['coin',2],['xp',2]],o.loot);if(o.up)pops.push({s:o.up,x:heroX()-1,y:-2.6,a:-.25,big:1,col:'#9dff8a',dx:0})}],...o.g?[[.55,()=>{guest={g:o.g,a:0}}],[1.07,()=>hitGuest()]]:[],[dur-.2,done]]})}
// 大招：天黑下来，亮个相，再一通乱打。part(p) 让血条跟着一下一下掉
const SPOT=[[-1.5,-3.5],[1.1,-2.5],[-.3,-1.5],[1.2,-3.6],[-1.6,-2.3],[.2,-4],[1.1,-1.4],[-1.5,-1.2],[-.1,-2.8]];
function ult(o){if(!on()||calm){o.hit?.();setTimeout(()=>o.done?.(),0);return}const n=9,done=sure(o.done,wait_()+3600);
 play({a:0,dur:2.75,k:'ult',ev:[[0,()=>{SND.ult();veil=1;pops=[];banner=null}],...[...Array(n)].map((_,i)=>[1.05+i*.085,()=>{const x=kingX()+SPOT[i][0]*.8,y=SPOT[i][1];king.lit=1;king.ouch=now()+.5;king.push=.16;boom(x,y,rnd(.9,1.5),pick(GLOW));spark(x,y,6,'#ffe27a');number(num(o.w/n*rnd(.6,.95)),x,y,1,0,0,.62);jolt(6,0);SND.hit(0);o.part?.((i+1)/(n+2))}]),
  [1.95,()=>{boom(kingX()-.2,-2,3.4,'#ffd34a');ring(kingX()-.2,-2,4,'#fff',.5);spark(kingX(),-2,34,'#ffe27a',1.7);hurtKing(o.w,2);jolt(18,.16,.1);SND.hit(2);o.hit?.()}],[2.1,()=>veil=0],[2.45,done]]})}
function hurtKing(w,cr){king.lit=1;king.ouch=now()+.6;king.push=cr?.5:.32;boom(kingX()-.9,-1.7,1.1,'#ffb3a0');if(T.king?.out)ko(w);else number('−'+num(w),kingX()-(cr>1?.9:.1),cr>1?-2.7:-3.3,cr>1?2:1,0,cr>1?'#ffe14a':'#ff9d8a')}
// 打空一管血：定一下，它晕倒在地，等你去拿东西；拿完再爬起来
function ko(w){pops=[];king.down=now()+2.6;jolt(20,.3,.14);ring(kingX(),-1.8,5,'#ffe27a',.6);spark(kingX(),-2.4,40,'#ffe27a',2);banner={t:'打倒了',s:`${KING[T.king.i].n} −${num(w)}`,d:1.7,a:0}}
function rise(){const K=T.king;king.down=0;king.atk=now();king.push=.4;shout(`${KING[K.i].n}又爬起来了`,`Lv.${K.lv}，血更厚了`,2,'#ffb0a0');SND.cast(2)}
function hitDuel(){const o=goalOf(duel);king.lit=1;king.ouch=now()+.6;king.push=.3;if(o&&(G(duel).over||o.won))king.down=1e9}
function hitGuest(){if(!guest)return;guest.hit=1;guest.lit=1;const over=G(guest.g).over;boom(5.9,-1.3,1.4,'#ffe27a');spark(5.9,-1.2,14,'#ffe27a');number(over?'打赢了':goalOf(guest.g)?.kind=='step'?'走了一步':'打中了',5.9,-2.9,1);jolt(6,.05);SND.hit(1)}
// 看目标的时候打它一下
function slap(c,o){if(!on()||calm||!duel){o.hit?.();setTimeout(()=>o.done?.(),0);return}const done=sure(o.done,wait_()+1900),x=kingX()-.6,hits=[.5,.63,.76];
 play({a:0,dur:1.5,k:'strike',c,s:1,f:form(T.area[c].l),hits,K:SKILL[c],x,y:0,ev:[[.02,()=>SND.cast(c)],...hits.map((h,i)=>[h,()=>{king.lit=1;king.ouch=now()+.5;boom(x,-1.2,i>1?1.6:1,GLOW[c]);spark(x,-1.2,i>1?16:7,GLOW[c]);jolt(i>1?9:3,i>1?.08:0);SND.hit(i>1?1:0);if(i>1){hitDuel();o.hit?.();if(o.say)number(o.say,x,-3.1,1)}}]),[1.25,done]]})}

// ── 主角的动作 ─────────────────────────────────────────────
// 抡一下武器，q 从 0 到 1：举起来、劈下去、收回来
const swing=q=>q<.38?{armN:mixn(.35,2.5,ease(q/.38)),wpn:mixn(-.75,-.45,ease(q/.38)),armF:-.5*ease(q/.38),r:-.1*ease(q/.38)}:q<.56?{armN:mixn(2.5,5.25,ease((q-.38)/.18)),wpn:mixn(-.45,1.95,ease((q-.38)/.18)),armF:.6,r:mixn(-.1,.16,ease((q-.38)/.18))}:q<.74?{armN:5.25,wpn:1.95,armF:.6,r:.16}:{armN:mixn(5.25,6.633,ease((q-.74)/.26)),wpn:mixn(1.95,-.75,ease((q-.74)/.26)),armF:mixn(.6,.1,ease((q-.74)/.26)),r:mixn(.16,0,ease((q-.74)/.26))};
const CHEER=t=>({armN:2.5+Math.sin(t*13)*.25,wpn:-.3,armF:-2.3-Math.sin(t*13)*.25});
function hero(c,t,dt){const b=calm?0:Math.sin(t*2.6),o=acts[0],w=worn();let x=heroX(),y=0,m=t%4.3<.13&&!calm?'shut':live_().length||duel?'fight':'ok',p={armN:.35+b*.03,wpn:-.75+b*.03,armF:.1-b*.05,sy:1+b*.012,sx:1-b*.008,cape:b*.05,back:b*.05,head:b*.012};
 if(walk>0){const s=t*13;Object.assign(p,{legN:Math.sin(s)*.55,legF:-Math.sin(s)*.55,armF:Math.sin(s)*.6,armN:.35-Math.sin(s)*.3,r:.06,cape:.12+Math.sin(s*.5)*.08});y=-Math.abs(Math.sin(s))*.09;m='happy'}
 if(o?.k=='strike'){const q=o.a,l=o.hits.at(-1),pre=clamp(q/.3),go=ease((q-.28)/.2),home=ease((q-l-.2)/.3),tx=o.x-1.25;m='fight';
  if(o.K.dash){const k=go*(1-home);x=mixn(x,tx,k)-.25*Math.sin(pre*Math.PI)*(1-go);y=-Math.sin(clamp((q-.28)/.2)*Math.PI)*.5-Math.sin(home*Math.PI)*.35;if(q>.44&&q<l+.1&&o.c==0){const s=Math.cos(q*34);p={...p,armN:1.6,wpn:-.2,armF:-1.5,sx:Math.abs(s)<.25?.25*Math.sign(s||1):s,legN:-.9,r:.1};y=-.35}else if(q<.3)Object.assign(p,{r:-.12*pre,legN:.4*pre,armN:.35+1.6*pre});else if(q<l+.12)Object.assign(p,swing(.38+clamp((q-.44)/.2)*.3))}
  else if(q<l+.25)Object.assign(p,swing(q<.34?q/.34*.38:.38+clamp((q-.34)/.14)*.26),{sy:1+.05*Math.sin(pre*Math.PI)});
  if(q<.42){const g=clamp(q/.3);c.save();c.globalAlpha=.75*g;swoosh(c,X(x-.3),Y(y-1.2),U*(1.9-g*.5),q*9,q*9+3.6,U*.35,GLOW[o.c],.8);c.restore()}
  if(q>l+.35)m='happy'}
 else if(o?.k=='ult'){const q=o.a;m='fight';if(q<1)Object.assign(p,{armN:mixn(.35,2.9,ease(q/.3)),wpn:-.25,armF:-.8,sy:1+.03*Math.sin(t*40)});else if(q<2.1){const k=(q*6)%1;x=mixn(x,kingX()-2,ease((q-1)/.1)*(1-ease((q-1.9)/.2)));y=-.5*Math.abs(Math.sin(q*9));Object.assign(p,swing(.3+k*.4))}else m='happy'}
 else if(me.soft){const q=(t-me.soft.t)/.62;if(q>=1)me.soft=null;else{Object.assign(p,swing(q));x+=Math.sin(clamp(q)*Math.PI)*.38;if(q>.5&&!me.soft.hit){me.soft.hit=1;me.soft.f()}if(q>.36&&q<.72)arcs.push([x,y,(q-.36)/.36])}}
 if(me.joy>t&&!o){Object.assign(p,CHEER(t));m='happy';y=-Math.abs(Math.sin(t*9))*.42}if(me.ouch>t){m='hurt';p.r=-.12;x-=.12}
 me.lit*=Math.pow(.0006,dt);p.lit=me.lit*.8;shade(c,x,0,.74);drawKid(c,X(x),Y(y),U,w,m,p);for(const[ax,ay,q]of arcs)swoosh(c,X(ax+.1),Y(ay-1.25),U*1.75,-2.2+q*1.1,-1.1+q*2.4,U*.5,'rgba(255,244,190,.9)',1-q);arcs=[]}

// ── 伙伴 ─────────────────────────────────────────────────
function pal(c,p,i,t,dt){const o=crew[p.h]??={lit:0,hop:0,ph:hash(i,31)*6},a=acts[0],nap=!awake(p.h)&&!(o.hop>t)&&!(a?.h==p.h);let[x,y]=i<4?palAt(i):[-1.2,.1],m=nap?'shut':'ok',r=0,z=1,up=air(p.i,p.f)*(nap?.3:1);const b=calm?0:Math.sin(t*3+o.ph);let sy=1+b*(nap?.03:.015),sx=2-sy;if(!nap)up+=air(p.i,p.f)?(b+1)*.07:0;
 if(walk>0&&!nap){up+=Math.abs(Math.sin(t*11+o.ph))*.16;r=Math.sin(t*11+o.ph)*.05}
 if(o.hop>t){up+=Math.abs(Math.sin((o.hop-t)*8))*.5;m='happy'}
 if(o.shot){const q=(t-o.shot)/.4;if(q>=1)o.shot=0;else{up+=Math.sin(q*Math.PI)*.35;r=.16*Math.sin(q*Math.PI)}}
 if(a?.k=='feed'&&a.h==p.h){const q=a.a,k=q<.42?ease((q-.08)/.34):1-ease((q-.5)/.4);if(i>3)x=-1+Math.min(1,q*4);x=mixn(x,kingX()-1.7,k);y=mixn(y,.1,k);up+=Math.sin(k*Math.PI)*1.5+(q<.1?-.1:0);z=1+.3*Math.sin(clamp(q/.9)*Math.PI);r=k*.3-(q>.5?.2*k:0);m='happy'}
 else if(a?.k=='strike'&&a.K.team){const l=a.hits.at(-1),k=ease((a.a-.3)/.2)*(1-ease((a.a-l-.2)/.35));x=mixn(x,a.x-1.5+(i%2)*.4-i*.18,k);y=mixn(y,i%2?-.5:.35,k);up+=Math.sin(clamp((a.a-.3)/.2)*Math.PI)*.8;m='happy'}
 else if(i>3)return;const n=`pet_${p.i}${p.f}_${m}`;want('pet'+p.i);shade(c,x,y,.5*z*(1-clamp(up)*.35),.24);draw(c,n,X(x),Y(y-up),U*z*.92,{r,sx,sy});
 if(nap&&!calm)for(let j=0;j<2;j++){const q=(t*.4+j*.5+o.ph)%1;text(c,'z',X(x+.35+q*.35),Y(y-tallOf(n)*.9-q*.7),U*(.2+.12*q),`rgba(255,255,255,${(1-q).toFixed(2)})`,.3)}}

// ── 小怪、魔王、大怪 ────────────────────────────────────────────
function mob(c,m,t,dt){const S=live_(),i=S.indexOf(m),n=m=>`mob_${m.c}${m.s}_${m.ouch>t||m.fly?'hurt':'fight'}`,z=1+Math.min(.24,m.age*.06);want('mob'+m.c);m.lit*=Math.pow(.0006,dt);m.push*=Math.pow(.01,dt);
 if(m.fly){if(m.off)return;const q=clamp((m.fly.a+=dt/.28)),x=mixn(m.fly.x,kingX()-.8,q),y=mixn(m.fly.y,-1.2,q)-Math.sin(q*Math.PI)*1.1;draw(c,n(m),X(x),Y(y-.9),U*z*(1-q*.25),{r:q*9,lit:.35});return}
 const[tx,ty]=m.aim?slotAt(0):i<3?slotAt(i):[10.5+wide+i*.2,0];if(m.x==null){m.x=calm||i<0?tx:tx+5+i*.6;m.y=ty}const e=1-Math.pow(.0009,dt);m.x+=(tx-m.x)*(calm?1:e);m.y+=(ty-m.y)*(calm?1:e);if(!m.aim&&i>2)return;
 const far=Math.abs(tx-m.x)>.12,q=calm?0:far?Math.abs(Math.sin(t*10+m.ph)):Math.max(0,Math.sin(t*2.2+m.ph)),fl=m.c==4?.28+Math.sin(t*3.4+m.ph)*.12:0;let dx=m.push,up=(far?.22:.09)*q+fl,r=Math.sin(t*2+m.ph)*.03;if(m.hit){const a=(t-m.hit)/.5;if(a>=1)m.hit=0;else{dx-=Math.sin(a*Math.PI)*.75;up+=Math.sin(a*Math.PI)*.4;r=-.2*Math.sin(a*Math.PI)}}if(m.sway>t)r=Math.sin(t*34)*.1;
 const sq=calm?0:Math.sin(t*4.4+m.ph)*.02;shade(c,m.x+dx,m.y,.66*z*(1-fl));draw(c,n(m),X(m.x+dx),Y(m.y-up),U*z,{r,lit:m.lit*.85,sx:1+sq,sy:1-sq});m.top=m.y-up-tallOf(n(m))*z}
function plates(c,t){if(duel)return;const S=live_().filter(m=>m.top!=null&&!m.fly).slice(0,3),busy_=['strike','ult'].includes(acts[0]?.k);for(let i=S.length-1;i>=0;i--){const m=S[i],x=X(m.x)+(i?0:U*.3),y=Y(m.top);if(i){meter(c,x,y-9,U*.95,8,mobHp(m));continue}if(busy_)continue;
  const px=clamp(U*.34,14,19),w=Math.max(U*2.1,90),s=clip_(c,m.t,px,w*1.12);text(c,s,x,y-27,px,'#fff',.32);meter(c,x,y-14,w,11,mobHp(m));text(c,`Lv.${T.lv.l+m.s*3+m.age}`,x-w/2-3,y-9,Math.max(13,px*.82),'#ffe27a',.34,'right')}
 const more=live_().length-3;if(more>0){const px=clamp(U*.34,13,18);text(c,`后面还有 ${more} 只`,X(6.05+wide*.3),Y(.82),px,'#fff',.3)}}
function boss(c,t,dt){const i=+key().slice(5,7)-1,g=duel&&goalOf(duel),K=T.king,o=king;o.lit*=Math.pow(.0008,dt);o.push*=Math.pow(.02,dt);const down=g?g.won||G(duel).over:o.down>t||!busy&&K?.out,n=g?`guard_${g.c}${g.pal||0}_${down?'dizzy':o.ouch>t?'hurt':'fight'}`:`king_${two(i)}_${down?'dizzy':o.ouch>t?'hurt':t%5.1<.14?'ok':'fight'}`;
 const pw=g||!K?0:Math.min(3,K.r-(K.out?1:0)),Z=1+.06*pw,x=kingX()-(g?.35:0),y=g?-.05:-.28,br=calm?0:Math.sin(t*1.9),fear=(g?hp(duel):1-(K?.f||0))<.34&&!down&&!calm?Math.sin(t*24)*.012:0;let dx=o.push,up=0,r=fear,sx=Z*(1-br*.008),sy=Z*(1+br*.013);const a=(t-o.atk)/.8;if(a>0&&a<1&&!down&&!calm){const q=Math.sin(a*Math.PI);up=q*.45;dx-=q*.35;r-=q*.08;if(a>.82&&!o.land){o.land=1;jolt(3);ring(x,y,1.6,'rgba(255,255,255,.7)',.3)}}else if(a>=1)o.land=0;if(down){sy*=.93;sx*=1.05;r=.08+Math.sin(t*3)*.02}
 if(pw>0&&!down){const q=calm?.5:.5+.5*Math.sin(t*2.6),cx=X(x+dx),cy=Y(y-2),R=U*(3.3+.25*pw+.2*q),gr=c.createRadialGradient(cx,cy,U*.7,cx,cy,R);gr.addColorStop(0,`rgba(255,70,50,${.6+.1*pw})`);gr.addColorStop(.62,`rgba(240,44,90,${.3+.08*pw+.08*q})`);gr.addColorStop(1,'rgba(150,40,190,0)');c.fillStyle=gr;c.fillRect(cx-R,cy-R,R*2,R*2);if(!calm)for(let j=0;j<4+pw*2;j++){const k=(t*.55+hash(j,3))%1,px=x+dx+(hash(j,5)-.5)*(4.2+.3*pw)+Math.sin(t*2+j)*.12;c.globalAlpha=(1-k)*Math.min(1,k*6);c.fillStyle=j%2?'#ffb03a':'#ff5a46';c.beginPath();c.arc(X(px),Y(y-k*4.2),U*(.11-.05*k),0,7);c.fill()}c.globalAlpha=1}
 shade(c,x+dx,y,1.5*Z,.32);draw(c,n,X(x+dx),Y(y-up),U,{r,sx,sy,lit:o.lit*.75});const top=y-tallOf(n)*Z;if(down)for(let j=0;j<4;j++){const q=t*3+j*1.57;draw(c,'icon_star',X(x+Math.cos(q)*1.1),Y(top+.35+Math.sin(q)*.22),U*.3)}
 if(fear)for(let j=0;j<2;j++){const q=(t*.9+j*.5)%1;c.save();c.globalAlpha=1-q;c.translate(X(x+(j?-1.3:1.2)-q*.2*(j?1:-1)),Y(top+1+q*.9));c.fillStyle='#8fdcf2';c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(0,-U*.13);c.quadraticCurveTo(U*.12,U*.06,0,U*.1);c.quadraticCurveTo(-U*.12,U*.06,0,-U*.13);c.fill();c.stroke();c.restore()}o.top=top}
// 做的事连着一个目标：守着它的大怪跳出来挨一下
function drawGuest(c,t,dt){const o=guest;if(!o)return;const g=goalOf(o.g);o.a+=dt;if(!g||o.a>1.5){guest=null;return}want('guard'+g.c);const q=clamp(o.a/.22),out=clamp((o.a-1.2)/.3),n=`guard_${g.c}${g.pal||0}_${o.hit?G(o.g).over?'dizzy':'hurt':'fight'}`,y=.3-(1-ease(q))*5-out*.0;o.lit=(o.lit||0)*Math.pow(.0008,dt);c.save();c.globalAlpha=1-out;shade(c,5.9,.3,1.1*q);draw(c,n,X(5.9),Y(y),U*.8,{lit:o.lit,sy:q<1?1.08:1+Math.sin(clamp((o.a-.22)/.2)*Math.PI)*-.12});const top=Y(y-tallOf(n)*.8);text(c,clip_(c,g.t,U*.34,U*4),clamp(X(5.9),U*2.1,W-U*2.1),top-22,U*.34,'#ffe27a',.32);meter(c,X(5.9),top-10,U*2.2,11,o.hit?hp(o.g):Math.min(1,hp(o.g)+1/Math.max(4,G(o.g).max)));c.restore()}

// ── 自己打着玩：不算数，只是热闹。真的打要靠你做完事 ──────────────────────────
function idle(t){if(calm||acts.length||walk>0||!W)return;const m=front();
 if(t>next.me){next.me=t+rnd(1.5,2.1);me.soft={t,f(){if(m&&!m.aim){m.lit=.6;m.push=.14;m.ouch=t+.28;number(num(T.atk*rnd(.05,.09)),m.x,m.y-1.5,0);spark(m.x-.3,m.y-.9,4,'#fff')}else{king.lit=.35;spark(kingX()-1.1,-1.3,4,'#fff')}}}}
 if(t>next.pal){next.pal=t+rnd(1.7,2.6);const P=palsOf().slice(0,4).filter(p=>awake(p.h)&&crew[p.h]);if(P.length){const p=pick(P),i=palsOf().findIndex(q=>q.h==p.h),[x,y]=palAt(i);crew[p.h].shot=t;const to=m?[m.x,m.y-.9]:[kingX()-.9,-1.5];shots.push({x,y:y-.9,to,a:0,f(){if(m&&!m.aim){m.lit=.4;number(num(petAtk(p.h)*rnd(.1,.18)),to[0],to[1]-.5,0)}spark(...to,3,'#ffe27a')}})}}
 if(m&&t>next.mob){next.mob=t+rnd(3,5);m.hit=t;setTimeout(()=>{if(me.soft||acts.length)return;me.ouch=now()+.22;me.lit=.5},230)}
 if(t>next.king){next.king=t+rnd(5,9);king.atk=t}}
let shots=[];const drawShots=(c,t,dt)=>{shots=shots.filter(s=>{s.a+=dt/.34;if(s.a>=1){s.f();return false}draw(c,'icon_star',X(mixn(s.x,s.to[0],s.a)),Y(mixn(s.y,s.to[1],s.a)-Math.sin(s.a*Math.PI)*.9),U*.3,{r:s.a*9});return true})};

// ── 大招亮相：斜着一条，主角的大头冲进来 ──────────────────────────────────
function cutin(c,q){const k=q<.14?ease(q/.14):q>.86?1-ease((q-.86)/.14):1,y=H*.46,h=H*.56*k;if(h<2)return;c.save();c.translate(W/2,y);c.rotate(-.09);c.beginPath();c.rect(-W,-h/2,W*2,h);c.clip();const g=c.createLinearGradient(-W/2,0,W/2,0);g.addColorStop(0,'#ff7a3d');g.addColorStop(.5,'#ffcf3f');g.addColorStop(1,'#ff5f8a');c.fillStyle=g;c.fillRect(-W,-H,W*2,H*2);
 c.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<16;i++){const x=((hash(i,41)*2-q*(3+hash(i,42)*3))%2+2)%2*W-W,w=W*(.2+hash(i,43)*.3);c.fillRect(x,(hash(i,44)-.5)*h,w,1.5+hash(i,45)*3)}
 const z=H*.34,w=worn(),x=mixn(-W,-W*.2,backOut(q/.2));drawKid(c,x,z*1.94,z,w,'fight',{armN:1.9,wpn:-2.25,armF:-.5,r:-.05});c.restore();c.save();c.translate(mixn(W*1.4,W*.68,backOut((q-.08)/.2)),y);c.rotate(-.09);text(c,'大招',0,0,Math.min(H*.3,W*.17),'#fff',.24);c.restore();c.fillStyle=INK;for(const s of[-1,1]){c.save();c.translate(W/2,y);c.rotate(-.09);c.fillRect(-W,s*h/2-2.5,W*2,5);c.restore()}}
function drawBanner(c,dt){const b=banner;if(!b)return;b.a+=dt;if(b.a>b.d){banner=null;return}const q=clamp(b.a/.25),o=clamp((b.d-b.a)/.3),px=Math.min(U*.95,W/(b.t.length+1.5));c.save();c.globalAlpha=o;c.fillStyle='rgba(44,22,66,.55)';const h=px*2*ease(q);c.fillRect(0,H*.46-h/2,W,h);c.translate(W/2,H*.46-(b.s?px*.22:0));const z=calm?1:mixn(2,1,ease(q));c.scale(z,z);text(c,b.t,0,0,px,b.col||'#ffe27a',.26);if(b.s)text(c,b.s,0,px*.78,px*.4,'#fff',.3);c.restore()}
const shout=(t,s,d=1.5,col)=>{banner={t,s,d,a:0,col};heat(d)};

// ── 一帧 ─────────────────────────────────────────────────
function frame(t,dt){
 if(!on())return;const c=cx,i=+key().slice(5,7)-1,dark=isNight();if(stop>0){stop-=dt;dt*=.05}
 step(dt);idle(t);if(walk>0){walk-=dt;cam+=dt*2.6}
 c.setTransform(D,0,0,D,0,0);c.globalAlpha=1;shake*=Math.pow(.0025,dt);punch*=Math.pow(.004,dt);if(shake>.3)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);if(punch>.002){const z=1+punch;c.translate(X(5.4)*(1-z),Y(-1.2)*(1-z));c.scale(z,z)}
 ground(c,i,t,dark);if(dark&&!DARK.includes(i))night(c);
 const A=[[king.down>t?-.2:-.3,()=>boss(c,t,dt)],[0,()=>hero(c,t,dt)]];if(guest)A.push([.34,()=>drawGuest(c,t,dt)]);for(const m of mobs)A.push([m.fly?9:m.y,()=>mob(c,m,t,dt)]);palsOf().forEach((p,j)=>A.push([j<4?palAt(j)[1]:.1,()=>pal(c,p,j,t,dt)]));if(duel)A.splice(2,mobs.length);
 A.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());
 air_(c,LAND[i],t);plates(c,t);const o=acts[0];if(o?.k=='strike')o.K.draw(c,o.a,o);drawShots(c,t,dt);drawFx(c,dt);
 if(veil||o?.k=='ult'){const a=veil?.55:clamp(.55-(o.a-2.1)*1.6);c.fillStyle=`rgba(30,12,52,${Math.max(0,a).toFixed(2)})`;if(o?.k=='ult'&&o.a<1)c.fillRect(-20,-20,W+40,H+40)}if(o?.k=='ult'&&o.a<1)cutin(c,o.a);
 drawDrops(c,t,dt);drawPops(c,dt);drawBanner(c,dt);const n=combo_();if(n>1&&comboT>t&&!banner){const px=U*.5,a=clamp((comboT-t)*3);c.save();c.globalAlpha=a;text(c,`连击 ×${n}`,X(heroX()+.2),Math.max(px*2.6,Y(-4.35)),px,'#ffd34a',.28);c.restore()}}
let comboT=0;const combo_=()=>{const o=T.day[key()];return o?o.done+o.h:0},comboUp=()=>comboT=now()+2.6;

// ── 说话的泡泡、罐子 ──────────────────────────────────────────
function tell(s,u,v,ms=2600){if(!W||!on())return;say.textContent=s;say.hidden=false;const w=say.offsetWidth/2,x=X(u),l=clamp(x,w+6,W-w-6);say.style.left=l-w+'px';say.style.top=clamp(Y(v)-say.offsetHeight-10,54,H-70)+'px';say.style.setProperty('--tail',clamp(x-l+w,20,w*2-20)+'px');clearTimeout(hush);hush=setTimeout(()=>say.hidden=true,ms)}
const petSays=(h,s)=>{const i=palsOf().findIndex(p=>p.h==h);if(i<0||i>3)return;const p=palsOf()[i],[x,y]=palAt(i);crew[h]&&(crew[h].hop=now()+.8);tell(s||(awake(h)?PET[p.i].say[p.f]:`${p.o.t}，好几天没来了……`),x,y-2)};
const kingSays=s=>{const g=duel&&goalOf(duel);if(g)tell(s||(g.won?'……':pick([...GUARD[g.c].say,g.due?`${until(g.due)}哦。`:'慢慢来。'])),kingX(),-3.1);else tell(s||pick(KING[+key().slice(5,7)-1].say),kingX(),-3.7)};
const mobSays=m=>{m.sway=now()+.4;tell(pick(MOBSAY),m.x,m.y-2.1)};
const back_=()=>{const n=jarCoins(),b=$('#jar'),s=n>60?2:n>15?1:0;if(b.dataset.s!=s){b.dataset.s=s;$('#jarp').innerHTML=pic('chest:'+s,54)}$('#jarn').textContent=n?num(n):'';b.classList.toggle('full',n>4);b.setAttribute('aria-label',n?`宝箱里有 ${n} 个金币，收下`:'宝箱还是空的')};
let turn=0;setInterval(()=>{back_();if(!on()||document.hidden||calm||pop.open||talk.open||acts.length||!say.hidden)return;turn++;const m=front(),h=habits();if(turn%3==0&&m)mobSays(m);else if(turn%3==1&&h.length)petSays(pick(h.slice(0,4))[0]);else kingSays()},8000);
// 点场上的谁，就看谁
const hitAt=(px,py)=>{const u=(px-X0)/U,v=(py-FY)/U,near_=(x,y,w,h)=>Math.abs(u-x)<w&&v<y+.35&&v>y-h;for(const m of live_().slice(0,3).sort((a,b)=>b.y-a.y))if(!m.fly&&near_(m.x,m.y,.8,2.6))return['mob',m];const P=palsOf().slice(0,4),i=P.findIndex((p,i)=>near_(...palAt(i),.55,1.7));if(i>=0)return['pal',P[i].h];if(near_(heroX(),0,.9,3.2))return['me'];if(near_(kingX(),0,1.7,4.4))return['king']};
cv.addEventListener('click',e=>{if(mode=='wait')return;const b=cv.getBoundingClientRect(),h=hitAt(e.clientX-b.left,e.clientY-b.top);if(!h)return;SND.tap();const[k,x]=h;if(k=='mob')mobPop(x.id,x.k);else if(k=='pal')petPop(x);else if(k=='me')go('home');else if(duel){king.ouch=now()+.3;king.lit=.6;kingSays()}else kingPop()});
return{size,sync,hitAt,draw:frame,strike,feed,ult,slap,rise,shout,tell,petSays,kingSays,comboUp,box:()=>({U,FY,X0,W,H,mobs,acts}),
 cheer(n=26){me.joy=now()+2;heat(2.4);if(!calm)for(let i=0;i<n;i++)setTimeout(()=>spark(rnd(.5,8),rnd(-4,-1.5),3,pick(GLOW),1.1),i*35);this.hopAll()},hopAll(){for(const k in crew)crew[k].hop=now()+1.2;me.joy=Math.max(me.joy,now()+.9);heat(1.6)},
 hot:()=>acts.length>0||warm>now()||drops.length>0||walk>0}})();
