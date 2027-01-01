'use strict';
// 战场。一条路从左走到右：左边是你和伙伴，中间每件没做完的事站着一只小怪，路尽头是这个月的魔王。
// 平时会自己打着玩；真的做完一件事才放招式：小怪被打飞，砸在魔王身上，掉东西，队伍往前走。看一个目标的时候，路上只有守着它的大怪。
// 画布很小，一格像素就是一个点，放大了看才是像素画；字和数字放在上面一层网页里，才清楚。
// 场上的单位是二十个像素，主角大约三格高：x 从左往右，y 往下是正，0 是路中间那条线。

const Battle=(()=>{
const box=$('#yard'),cv=$('#yc'),cx=cv.getContext('2d'),fx=$('#fx'),say=$('#ysay'),U=20;
let W=0,H=0,FY=0,X0=0,S=1,cam=0,walk=0,shake=0,stop=0,hush=0,warm=0,duel=null,veil=0,mobs=[],acts=[],drops=[],bits=[],rings=[],shots=[],guest=null;
const me={soft:null,joy:0,ouch:0,lit:0},king={lit:0,ouch:0,push:0,down:0,atk:-9},crew={},next={me:2,pal:3,mob:3.5,king:6};
const X=u=>Math.round(X0+u*U),Y=v=>Math.round(FY+v*U),on=()=>W>0&&(page=='today'||page=='goal'),heat=(s=2)=>warm=Math.max(warm,now()+s),rnd=(a,b)=>a+Math.random()*(b-a);
const ease=a=>{a=clamp(a);return a*a*(3-2*a)},mixn=(a,b,p)=>a+(b-a)*p,beat=(t,n=12)=>Math.floor(t*n)/n; // beat：动作一秒只换十二张，像老游戏

// ── 站位。屏幕窄就挤一挤，宽就拉开一点 ──────────────────────────────────
const heroX=()=>4.1*S,kingX=()=>12.45*S,SLOT=[[7.35,.1],[9.45,.42],[8.4,-.32]],slotAt=i=>[SLOT[i][0]*S,SLOT[i][1]];
const PALS=[[1.95,.24],[.72,.4],[2.7,-.34],[1.3,-.36]],palAt=i=>[PALS[i][0]*S,PALS[i][1]];
function size(){setPx();const b=box.getBoundingClientRect();if(!b.width||!b.height){W=0;return}W=Math.ceil(b.width/PX);H=Math.round(b.height/PX);cv.width=W;cv.height=H;cv.style.width=W*PX+'px';cv.style.height=H*PX+'px';
 S=clamp(W/U/14.65,.78,1.3);X0=(W-14.65*S*U)/2;FY=H-22;for(const m of mobs)m.x=null;place()}
// 魔王头上的名字和血条、主角头上的话，跟着站位走
// 上面有宝箱和钱袋：手机上名牌排在它们底下；电脑上名牌往左让一点，和它们并排。还是放不下就先不写血量数字
function place(){const f=$('#foe'),n=bossN();if(!W)return;f.classList.remove('tight');const w=f.offsetWidth/2,hud=($('#jar').offsetWidth?$('#jar'):$('#purse')).getBoundingClientRect().left-$('#stage').getBoundingClientRect().left-8,mid=clamp(X(kingX()),0,W-34)*PX,
 x=innerWidth<900?mid:Math.min(mid,hud-w),low=x+w<=hud?4:Math.ceil(($('#purse').offsetHeight+11)/PX)+4,top=()=>Y(-.15)-tallOf(n)-Math.ceil(f.offsetHeight/PX)-3;if(top()<low)f.classList.add('tight');f.style.left=x+'px';f.style.top=clamp(top(),low,H-90)*PX+'px'}
const bossN=()=>{const g=duel&&goalOf(duel);return g?`guard_${g.c}${g.pal||0}_fight`:`king_${two(+key().slice(5,7)-1)}_fight`};

// 一只小怪还剩多少血：放得越久，被自动打掉越多，最后总留一成，就差你真的去做完
const mobHp=m=>{const born=m.q.o>1e12?m.q.o:dateOf(m.k).getTime()+7*36e5;return clamp(1-(Date.now()-born)/36e5/[4,8,14][m.s||0]*.9,.1)};
const foes=()=>[...openOf(key()).map(([i,q])=>[i,q,key()]),...leftover()];
const newMob=(i,q,k)=>({id:i,q,k,c:q.c??3,s:q.s||0,t:q.t,x:null,y:0,ph:Math.random()*6,lit:0,ouch:0,push:0,sway:0,aim:0,bar:0});
const palsOf=()=>habits().filter(([h])=>T.habit[h]).map(([h,o])=>({h,o,i:o.i,f:T.habit[h].f}));
// 把场上对上存档里的事：多了一件就来一只，少了一件就走一只
function sync(){
 duel=page=='goal'&&goalOf(goalId)?.t?goalId:null;const L=duel?[]:foes();mobs=mobs.filter(m=>m.aim||L.some(([i])=>i==m.id));
 for(const[i,q,k]of L){const m=mobs.find(m=>m.id==i);if(m){if(!m.aim)Object.assign(m,{q,k,c:q.c??3,s:q.s||0,t:q.t})}else mobs.push(newMob(i,q,k))}
 const at=Object.fromEntries(L.map(([i],n)=>[i,n]));mobs.sort((a,b)=>(at[a.id]??-1)-(at[b.id]??-1));
 const i=+key().slice(5,7)-1;want(`land${i+1}far`,`land${i+1}near`,'icons',duel?`guard${goalOf(duel).c}`:`king${two(i)}`,...kidFiles(worn()));back_();place()}
const live_=()=>mobs.filter(m=>!m.aim),front=()=>live_()[0];

// ── 画背景 ───────────────────────────────────────────────
let SKY=null;const dot=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
const fade=(c,col,n=16)=>{c.fillStyle=col;for(let r=0;r<n;r++)for(let x=0;x<W;x++)if(BAY[((H-n+r)&3)*4+(x&3)]<(r+1)/(n-2))c.fillRect(x,H-n+r,1,1)};
// 不动的画一次就够：天、月亮、星星；下面那条和页面底色掺着点接上
function still(i,dark){const k=[i,dark,W,H].join();if(SKY?.k==k)return SKY;const own=DARK.includes(i),L=LAND[i],h=Math.round(FY-34),a=sky(W,h,dark&&!own?'#171b4a':L.a,dark&&!own?'#7f78cf':L.b),c=a.getContext('2d');
 if(dark||own){for(let n=0;n<34;n++){const x=hash(n,3)*W|0,y=hash(n,4)*h*.62|0;dot(c,x,y,1,1,n%3?'#cfd0ff':'#fff6c4');if(n%9==0){dot(c,x-1,y,3,1,'#fff');dot(c,x,y-1,1,3,'#fff')}}const x=W*.44|0,y=24;for(let v=-9;v<=9;v++)for(let u=-9;u<=9;u++)if(u*u+v*v<84&&(u+5)**2+(v+3)**2>=64)dot(c,x+u,y+v,1,1,u*u+v*v>66?'#f6dd94':'#fff3c4')}
 const[b,d]=board(W,H);fade(d,getComputedStyle(document.documentElement).getPropertyValue('--ground').trim()||L.g);return SKY={k,sky:a,low:b}}
const CLOUD=[[9,[[-1.5,0,.8],[-.6,-.5,1.05],[.5,-.7,1.15],[1.5,-.05,.85],[0,.1,1]]],[6,[[-1.2,0,.8],[0,-.5,1.1],[1.2,0,.9]]],[4,[[-1,0,.9],[.3,-.3,1.1],[1.4,.1,.7]]]].map(([s,L])=>{const w=s*6,h=s*3,[e,c]=board(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x-w/2,v=y-h*.68,f=(k,d)=>L.some(([a,b,r])=>(u-a*s-d)**2+(v-b*s+d*s*.26)**2<(r*s*k)**2);if(v<s*.5&&f(1,0))dot(c,x,y,1,1,f(.9,1)?'#fff':'#d3e6fb')}return e});
function ground(c,i,t,dark){const Q=still(i,dark),near=FY-132;c.drawImage(Q.sky,0,0);if(!dark&&!DARK.includes(i))CLOUD.forEach((e,j)=>{const w=W+e.width,x=((hash(j,8)*w+(calm?0:t*(2.4-j*.6))-cam*.08)%w+w)%w-e.width;c.drawImage(e,Math.round(x),[20,7,38][j])});
 for(const[n,w,k,y]of[['far',460,.34,near-2],['near',400,1,near]]){const im=img(`land${i+1}${n}`);if(!im)continue;const o=Math.round(((cam*k)%w+w)%w);for(let x=-o;x<W;x+=w)c.drawImage(im,x,y)}
 if(dark){c.save();c.globalCompositeOperation='multiply';c.fillStyle=DARK.includes(i)?'#9a98dc':'#6c6fc4';c.fillRect(0,0,W,H);c.restore()}c.drawImage(Q.low,0,0)}
// 飘着的东西：雪、花瓣、灯火、泡泡。不用记，直接从时间算
function air_(c,L,t){if(calm||!L.fx)return;const n=Math.round(W/16);for(let i=0;i<n;i++){const a=hash(i,21),b=hash(i,22),s=hash(i,23),v=6+s*9;let x=(a*W*1.2-t*v*.6-cam*(.6+s*.5))%(W*1.2);if(x<0)x+=W*1.2;const up=L.fx=='lamp'||L.fx=='bubble',h=H-20,y=up?h-((b*h+t*v*.8)%h):(b*h+t*v*1.3)%h;x+=Math.sin(t*1.3+i*2)*4;
  if(L.fx=='mist'){if(i<7)dot(c,x,Y(-.4-s*3),16+s*22|0,2,'rgba(255,255,255,.3)')}
  else if(L.fx=='snow')dot(c,x,y,s>.72?2:1,s>.72?2:1,'#fff')
  else if(L.fx=='lamp'){const on=Math.sin(t*2+i)>-.3;dot(c,x-1,y,3,1,'rgba(255,200,90,.5)');dot(c,x,y-1,1,3,'rgba(255,200,90,.5)');if(on)dot(c,x,y,1,1,'#fff6c4')}
  else if(L.fx=='bubble'){const r=s>.6?2:1;dot(c,x-r,y-r+1,1,2*r-1,'#fff');dot(c,x+r,y-r+1,1,2*r-1,'#fff');dot(c,x-r+1,y-r,2*r-1,1,'#fff');dot(c,x-r+1,y+r,2*r-1,1,'#fff')}
  else{const k=(t*5+i|0)%4;dot(c,x,y,k%2?2:1,k>1?2:1,L.col);if(s>.5)dot(c,x+1,y+(k%2),1,1,L.col)}}}

// ── 花样：影子、刀光、爆开的星、圈、碎片。都是一格一格算出来的，算过的记着 ───────────────────
const BOX=new Map,memo=(k,w,h,f)=>{let e=BOX.get(k);if(e)return e;const[a,c]=board(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const col=f(x-(w>>1),y-(h>>1));if(col)dot(c,x,y,1,1,col)}BOX.set(k,a);if(BOX.size>160)BOX.delete(BOX.keys().next().value);return a};
const shade=(c,x,y,w)=>{x=X(x);y=Y(y);w=Math.round(w*U);const a=c.fillStyle='rgba(44,28,84,.3)';for(const[d,k]of[[-2,.62],[-1,.88],[0,1],[1,.88],[2,.62]]){const q=Math.round(w*k);c.fillRect(x-q,y+d,q*2,1)}};
const GLOW=['#8fe07a','#b49bf5','#6fcdf7','#86dd74','#ffcf3f','#ff9db4'],stamp=(c,e,x,y)=>c.drawImage(e,Math.round(x)-(e.width>>1),Math.round(y)-(e.height>>1)); // GLOW：六种招式的光
// 一弯刀光：r 多大，th 最厚几格，从 a0 到 a1
function moonlit(c,x,y,r,th,a0,a1,col='#ffcf3f'){r=Math.round(r);th=Math.max(2,Math.round(th));a0=Math.round(a0*5)/5;a1=Math.round(a1*5)/5;if(a1<=a0)return;const e=memo(['a',r,th,a0,a1,col].join(),r*2+3,r*2+3,(dx,dy)=>{const d=Math.hypot(dx,dy);if(d>r||d<r-th)return;let a=Math.atan2(dy,dx);while(a<a0)a+=Math.PI*2;if(a>a1)return;const w=th*Math.sin(Math.PI*((a-a0)/(a1-a0))**1.15),q=r-d;return q>w?0:q<w*.3?'#fff':q<w*.55?blend(col,'#ffffff',.6):q<w*.8?col:blend(col,'#e0662a',.3)});stamp(c,e,x,y)}
const burst=(r,col,s)=>memo(['b',r,col,s].join(),r*2+3,r*2+3,(dx,dy)=>{const d=Math.hypot(dx,dy),e=r*(.5+.5*Math.abs(Math.cos(Math.atan2(dy,dx)*4+s))**1.6);return d<e*.62?'#fff':d<e?col:0}),hoop=(r,flat,col,th)=>memo(['h',r,flat,col,th].join(),r*2+3,r*2+3,(dx,dy)=>{const d=Math.hypot(dx,dy*(flat?3.2:1));return d<=r&&d>r-th?col:0});
const spark=(x,y,n,col,v=1)=>{if(!calm)for(let i=0;i<n;i++)bits.push({x,y,vx:rnd(-3.6,3.6)*v,vy:rnd(-5.6,-1)*v,l:rnd(.4,.85),s:Math.random()<.35?3:2,c:Math.random()<.45?'#fff':col})};
const dust=(x,y,n=4)=>{if(!calm)for(let i=0;i<n;i++)bits.push({x:x+rnd(-.3,.3),y,vx:rnd(-1.6,.4),vy:rnd(-1.4,-.3),l:rnd(.25,.45),s:2,c:'rgba(255,255,255,.85)',g:2})};
const ring=(x,y,r,col='#fff',d=.32,flat=0)=>rings.push({x,y,r,col,d,a:0,flat}),boom=(x,y,r,col)=>rings.push({x,y,r,col,d:.22,a:0,star:1,s:Math.random()<.5?0:.8});
const jolt=(n,st=0)=>{if(calm)return;shake=Math.max(shake,n);stop=Math.max(stop,st)};
function drawFx(c,dt){
 rings=rings.filter(o=>{o.a+=dt/o.d;if(o.a>=1)return false;if(o.star){const r=Math.round(o.r*U*(o.a<.25?.55:o.a<.65?1:.8));stamp(c,burst(r,o.a>=.65?'#fff':o.col,o.s),X(o.x),Y(o.y))}else{const r=Math.round(o.r*U*(.3+.7*(1-(1-o.a)**2)));stamp(c,hoop(r,o.flat,o.col,Math.max(1,Math.round(4*(1-o.a)))),X(o.x),Y(o.y))}return true});
 bits=bits.filter(b=>(b.l-=dt)>0);for(const b of bits){b.vy+=(b.g??13)*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>.25&&b.g==null){b.y=.25;b.vy*=-.4;b.vx*=.6}const s=b.l<.14?1:b.s;dot(c,X(b.x),Y(b.y),s,s,b.c)}}

// ── 字：伤害、招式名、横幅，放在画布上面一层 ─────────────────────────────────
// 上面那排和左上角的按钮、右边魔王的名字，字都绕开。nook 是左上角那个按钮的右边和下边，tag 是魔王名字的左边和下边
const nook=()=>{const b=$('#ult').offsetWidth?$('#ult'):$('#up');return[b.offsetLeft+b.offsetWidth+6,b.offsetTop+b.offsetHeight]},tag=()=>{const f=$('#foe');return[f.offsetLeft-f.offsetWidth/2-6,f.offsetTop+f.offsetHeight+2]};
const word=(s,x,y,cls='',col='',sub='')=>{if(!W||!on())return;const e=document.createElement('b');e.className='num '+cls;e.innerHTML=(sub?`<small>${sub}</small>`:'')+esc(s);if(col)e.style.color=col;fx.append(e);
 const w=e.offsetWidth/2,h=e.offsetHeight*1.5,[nr,nb]=nook(),[tl,tb]=tag();let l=clamp(X(x)*PX,w+8,W*PX-w-8),t=Math.max(Y(y)*PX,$('#purse').offsetHeight+14+h);if(l-w<nr&&t-h<nb)l=nr+w;if(l+w>tl&&t-h<tb)t=tb+h;
 e.style.left=l+'px';e.style.top=t+'px';e.addEventListener('animationend',()=>e.remove());if(fx.children.length>14)fx.firstChild.remove();return e};
const number=(s,x,y,k=0,cr=0,col='')=>word(s,x+rnd(-.2,.2),y,cr?'crit':['tiny','mid','huge'][k],col,cr?'暴击':'');
const wipe=()=>fx.querySelectorAll('.mid').forEach(e=>e.remove()),combo=()=>{const o=T.day[key()],n=o?o.done+o.h:0;return n>1?`${n} 连击`:''};
let banT=0;const shout=(t,s='',d=1.5,col='')=>{const b=$('#ban');clearTimeout(banT);b.hidden=false;say.hidden=true;b.innerHTML=`<b${col?` style="color:${col}"`:''}>${esc(t)}</b>${s?`<span>${esc(s)}</span>`:''}`;b.getAnimations().forEach(a=>a.cancel());if(!calm)b.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:140,easing:'steps(4)'});banT=setTimeout(()=>b.hidden=true,d*1000);heat(d)};

// ── 掉的东西：蹦两下，再飞进上面的钱包 ────────────────────────────────────
const SPIN=['icon_spin0@s','icon_spin1@s','icon_spin2@s','icon_spin1@s'],DROP={coin:SPIN,gem:['icon_gem@s'],xp:['icon_star@s']},HUD={coin:'#coins',gem:'#gems',xp:'#lvn'};let gemT=0;
function loot(x,y,L,then){const all=[];for(const[k,n]of L)for(let i=0;i<Math.min(n,k=='coin'?6:5);i++)all.push(k);if(calm||!all.length){then?.();return}
 if(all.includes('gem')){$('#gemc').classList.add('on');clearTimeout(gemT);gemT=setTimeout(()=>$('#gemc').classList.remove('on'),3600)}
 all.forEach((k,i)=>drops.push({k,x,y,vx:rnd(-2.6,1.2),vy:rnd(-6.4,-3.6),g:rnd(0,.5),a:-i*.035,out:rnd(.72,.95),then:i==all.length-1?then:null}))}
function drawDrops(c,t,dt){const up=box.getBoundingClientRect();drops=drops.filter(d=>{d.a+=dt;if(d.a<0)return true;d.vy+=17*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.y>d.g){d.y=d.g;d.vy*=-.42;d.vx*=.6}
  if(d.a>d.out){const el=$(HUD[d.k]),r=el?.getBoundingClientRect();if(r?.width)fly({left:up.left+X(d.x)*PX,top:up.top+Y(d.y)*PX-8,width:1,height:1},r.left+r.width/2,r.top+r.height/2,pic('ic:'+(d.k=='xp'?'star':d.k),22)).then(()=>{bump(el);d.then?.()});else d.then?.();return false}
  const f=DROP[d.k];draw(c,f[Math.floor(t*12+d.g*9)%f.length],X(d.x),Y(d.y)-7);return true})}
let coinT=0;const bump=el=>{const b=el.closest('button')||el;b.getAnimations().forEach(a=>a.cancel());b.animate([{transform:'translateY(0)'},{transform:`translateY(${-2*PX}px)`},{transform:'translateY(0)'}],{duration:170,easing:'steps(3)'});if(now()-coinT>.07){coinT=now();SND.ding()}};

// ── 一招一式。a 是从出手算起过了几秒，o 是这一下：f 是几式，hits 每一下在第几秒 ──────────────
const SKILL=[
 // 旋风踢：冲过去转着踢
 {dash:1,draw(c,a,o){for(const h of o.hits){const p=(a-h+.1)/.26;if(p>0&&p<1)for(let j=0;j<2+(o.f>1);j++)moonlit(c,X(o.x-.3),Y(o.y-.7-j*.34),U*(1.1+j*.25+o.f*.12),9,p*7+j*2.1,p*7+j*2.1+2.4,GLOW[0])}}},
 // 书页连弹：一页接一页甩出去
 {draw(c,a,o){const n=o.hits.length*(2+Math.min(2,o.f));for(let i=0;i<n;i++){const h=o.hits[i%o.hits.length]+(i/n-.5)*.05,p=(a-h+.3)/.3;if(p<0||p>1)continue;draw(c,'icon_page@s',X(mixn(heroX()+.7,o.x,p)),Y(mixn(-1.5,o.y-.9,p)-Math.sin(p*Math.PI)*(.3+(i%3)*.45)),{r:Math.round(p*6+i)*.785})}}},
 // 千斤锤：天上砸下来一把大锤子
 {draw(c,a,o){for(const h of o.hits){const p=(a-h+.34)/.34,q=(a-h)/.14;if(p>0&&p<=1)draw(c,'icon_hammer@l',X(o.x+.4),Y(o.y-3.4+(1-(1-p)**2)*.3+(p>.62?ease((p-.62)/.38)*2.2:0)),{r:Math.round((-.9+ease((p-.5)/.5)*1.1)*5)/5,sx:1+.25*(o.f>2),sy:1+.25*(o.f>2)});else if(q>0&&q<1)draw(c,'icon_hammer@l',X(o.x+.4),Y(o.y-.9),{r:.2,a:1-q})}}},
 // 疯长藤：地里钻出来，把它抛起来
 {draw(c,a,o){o.hits.forEach((h,i)=>{const p=(a-h+.22)/.22,q=(a-h-.25)/.25;if(p<0||q>1)return;const s=clamp(p);draw(c,i%2?'icon_k3':'icon_k3@l',X(o.x+[0,-.8,.8,-.4,.4][i%5]),Y(o.y-.75*s),{sy:Math.max(.2,s),a:q>.4?1-q:1,flip:i%2})})}},
 // 金币雨：哗啦啦砸下来
 {draw(c,a,o){const n=o.hits.length*(4+o.f);for(let i=0;i<n;i++){const h=o.hits[i%o.hits.length]+(i%4)*.02,p=(a-h+.3)/.3;if(p<0||p>1.5)continue;draw(c,SPIN[Math.floor(a*16+i)%4],X(o.x+((i*.37)%1-.5)*2.4),Y(p<1?mixn(-7,o.y-.7,p*p):o.y-.7-Math.sin((p-1)*Math.PI*2)*.7))}}},
 // 爱心合击：大家一起上
 {dash:1,team:1,draw(c,a,o){if(a<o.hits[0])draw(c,a<.12?'icon_k5':'icon_k5@l',X(heroX()),Y(-3.9));for(const h of o.hits){const q=(a-h)/.45;if(q>0&&q<1)for(let j=0;j<5+o.f;j++){const an=j*1.05+h*9;draw(c,'icon_heart@s',X(o.x+Math.cos(an)*q*1.9),Y(o.y-.9+Math.sin(an)*q*1.3-q*.4),{a:q>.7?.5:1})}}}}];

// 排队演，一次演一段；后面等着的多了就快一点
const play=a=>{acts.push(a);heat(a.dur+1);return a},sure=(f,ms)=>{let d=0;const g=()=>{if(!d){d=1;f?.()}};setTimeout(g,ms);return g};
const wait_=()=>acts.reduce((s,a)=>s+a.dur-a.a,0)*1000;
function step(dt){const o=acts[0];if(!o)return;const k=acts.length>2?1.8:acts.length>1?1.35:1;const b=o.a;o.a+=dt*k;for(const[h,f]of o.ev)if(h>=b&&h<o.a)f();if(o.a>=o.dur){acts.shift();o.end?.()}}

// 做完一件：id 哪只小怪，c 哪类招，s 多大，w 多少伤害，cr 暴没暴击，gems 掉几颗石头，g 顺带打到哪个目标
function strike(o){
 if(!on()||calm||duel){mobs=mobs.filter(m=>m.id!=o.id);o.loot?.();o.hit?.();setTimeout(()=>o.done?.(),0);return}
 let m=mobs.find(m=>m.id==o.id);const shown=live_().slice(0,3).includes(m);if(!m){m=newMob(o.id,o.q,key());mobs.push(m)}m.aim=1;
 const n=[1,3,5][o.s],T1=.5,hits=[...Array(n)].map((_,i)=>T1+i*.13),last=hits.at(-1),f=form(T.area[o.c].l),K=SKILL[o.c],[sx,sy]=slotAt(0),extra=o.g?1:0,dur=last+.95+extra,done=sure(o.done,wait_()+dur*1000+900),bit=hits.map(()=>Math.round(o.w/n*rnd(.5,.85)));bit[n-1]=o.w-bit.slice(0,-1).reduce((a,b)=>a+b,0); // 每一下打得不一样重，加起来正好
 play({a:0,dur,k:'strike',c:o.c,s:o.s,f,hits,K,m,x:sx,y:sy,ev:[[.02,()=>{SND.cast(o.c);if(!shown)m.x=sx+1.8;word(CAT[o.c].k,heroX(),-3.9,'move',GLOW[o.c],combo())}],
  ...hits.map((h,i)=>[h,()=>{const end=i==n-1;m.ouch=now()+.5;m.lit=1;m.bar=0;m.push=end?0:.22;boom(m.x,m.y-.9,end?1.3+.2*o.s:.85,GLOW[o.c]);spark(m.x,m.y-.9,end?18:7,GLOW[o.c],end?1.25:.9);if(end)ring(m.x,m.y+.05,2,'#fff',.34,1);if(end)wipe();number(num(bit[i]),m.x+(end?0:[-.9,.9,-.4,.5][i]),m.y-2.3-(end?.2:(i>>1)*.9),end?2:1,end&&o.cr);jolt(end?3+o.s*1.5+(o.cr?2:0):1.2,end?.08+(o.cr?.05:0):.025);SND.hit(end?o.cr?2:1:0)}]),
  [last+.05,()=>{m.fly={a:0,x:m.x,y:m.y}}],
  [last+.33,()=>{hurtKing(o.w,o.cr);o.hit?.();m.off=1;loot(kingX()-2,-1.4,[['coin',2+o.s*2],['gem',o.gems],['xp',2+o.s]],o.loot)}],...o.g?[[last+.5,()=>{guest={g:o.g,a:0}}],[last+1.02,()=>hitGuest()]]:[],[last+.66+extra,done]],end(){mobs=mobs.filter(x=>x!=m);if(!duel)walk=Math.max(walk,.8)}})}
// 伙伴上场：打一次卡，它冲过去撞魔王一下
function feed(h,o){if(!on()||calm){o.hit?.();o.loot?.();setTimeout(()=>o.done?.(),0);return}const dur=1.15+(o.g?1:0),done=sure(o.done,wait_()+dur*1000+900);
 play({a:0,dur,k:'feed',h,ev:[[0,()=>{SND.pop()}],[.42,()=>{if(duel)hitDuel();else hurtKing(o.w,o.cr);o.hit?.();boom(kingX()-1.2,-1.5,1.2,'#ffcf3f');jolt(2.4,.06);loot(kingX()-2,-1.2,[['coin',2],['xp',2]],o.loot);const k=combo();if(o.up||k)word(o.up||k,heroX(),-3.9,'move',o.up?'#8fe07a':'#ffb93a',o.up?k:'')}],...o.g?[[.55,()=>{guest={g:o.g,a:0}}],[1.07,()=>hitGuest()]]:[],[dur-.2,done]]})}
// 大招：天黑下来，亮个相，再一通乱打。part(p) 让血条跟着一下一下掉
const SPOT=[[-2.5,-2.5],[1,-1.7],[-.8,-.9],[1,-2.5],[-2.5,-1.7],[-.8,-2.5],[1,-.9],[-2.5,-.9],[-.8,-1.7]];
function ult(o){if(!on()||calm){o.hit?.();setTimeout(()=>o.done?.(),0);return}const n=9,done=sure(o.done,wait_()+3600);
 play({a:0,dur:2.75,k:'ult',ev:[[0,()=>{SND.ult();veil=1;fx.innerHTML='';$('#ban').hidden=true;box.classList.add('cut')}],[.98,()=>box.classList.remove('cut')],...[...Array(n)].map((_,i)=>[1.05+i*.085,()=>{const x=kingX()+SPOT[i][0],y=SPOT[i][1];king.lit=1;king.ouch=now()+.5;king.push=.16;boom(x,y,rnd(.8,1.3),pick(GLOW));spark(x,y,6,'#ffcf3f');number(num(o.w/n*rnd(.6,.95)),x,y,1);jolt(2);SND.hit(0);o.part?.((i+1)/(n+2))}]),
  [1.95,()=>{boom(kingX()-.2,-2,2.4,'#ffcf3f');ring(kingX()-.2,-2,3.6,'#fff',.5);spark(kingX(),-2,34,'#ffcf3f',1.7);wipe();hurtKing(o.w,2);jolt(7,.16);SND.hit(2);o.hit?.()}],[2.1,()=>veil=0],[2.45,done]]})}
function hurtKing(w,cr){king.lit=1;king.ouch=now()+.6;king.push=cr?.5:.32;boom(kingX()-1,-1.7,1,'#ff9d8a');if(T.king?.out)ko(w);else number('-'+num(w),kingX()-(cr>1?.9:.4),cr>1?-2.7:-2.9,cr>1?2:1,0,cr>1?'':'#ff8f7d')}
// 打空一管血：定一下，它晕倒在地，等你去拿东西；拿完再爬起来
function ko(w){king.down=now()+2.6;jolt(8,.3);ring(kingX(),-1.8,4.6,'#ffcf3f',.6);spark(kingX(),-2.4,40,'#ffcf3f',2);shout('打倒了',`${KING[T.king.i].n} −${num(w)}`,1.7)}
function rise(){const K=T.king;king.down=0;king.atk=now();king.push=.4;shout(`${KING[K.i].n}又爬起来了`,`${K.lv} 级，血更厚了`,2,'#ff9d8a');SND.cast(2)}
function hitDuel(){const o=goalOf(duel);king.lit=1;king.ouch=now()+.6;king.push=.3;if(o&&(G(duel).over||o.won))king.down=1e9}
function hitGuest(){if(!guest)return;guest.hit=1;guest.lit=1;const over=G(guest.g).over,x=8.6*S;boom(x,-1.3,1.3,'#ffcf3f');spark(x,-1.2,14,'#ffcf3f');word(over?'打赢了':goalOf(guest.g)?.kind=='step'?'走了一步':'打中了',x,-3.2,'move','#ffe27a');jolt(2.4,.05);SND.hit(1)}
// 看目标的时候打它一下
function slap(c,o){if(!on()||calm||!duel){o.hit?.();setTimeout(()=>o.done?.(),0);return}const done=sure(o.done,wait_()+1900),x=kingX()-.8,hits=[.5,.63,.76];
 play({a:0,dur:1.5,k:'strike',c,s:1,f:form(T.area[c].l),hits,K:SKILL[c],x,y:0,ev:[[.02,()=>SND.cast(c)],...hits.map((h,i)=>[h,()=>{king.lit=1;king.ouch=now()+.5;boom(x,-1.2,i>1?1.4:.9,GLOW[c]);spark(x,-1.2,i>1?16:7,GLOW[c]);jolt(i>1?3:1.2,i>1?.08:0);SND.hit(i>1?1:0);if(i>1){hitDuel();o.hit?.()}}]),[1.25,done]]})}

// ── 主角的动作 ─────────────────────────────────────────────
// 抡一下武器，q 从 0 到 1：举起来、劈下去、收回来
const swing=q=>q<.38?{armN:mixn(.35,2.5,ease(q/.38)),wpn:mixn(-.75,-.45,ease(q/.38)),armF:-.5*ease(q/.38),r:-.1*ease(q/.38)}:q<.56?{armN:mixn(2.5,5.25,ease((q-.38)/.18)),wpn:mixn(-.45,1.95,ease((q-.38)/.18)),armF:.6,r:mixn(-.1,.16,ease((q-.38)/.18)),legN:.25,legF:-.3,cape:.25}:q<.74?{armN:5.25,wpn:1.95,armF:.6,r:.16,legN:.25,legF:-.3,cape:.25}:{armN:mixn(5.25,6.633,ease((q-.74)/.26)),wpn:mixn(1.95,-.75,ease((q-.74)/.26)),armF:mixn(.6,.1,ease((q-.74)/.26)),r:mixn(.16,0,ease((q-.74)/.26))};
const CHEER=t=>({armN:2.5+Math.sin(t*13)*.25,wpn:-.3,armF:-2.3-Math.sin(t*13)*.25});
// 刀光：q 从 0 到 1，先张开再变薄
const slash=(c,x,y,q,r=2.1,col)=>{const k=Math.min(4,Math.floor(q*5));moonlit(c,X(x)-4,Y(y),U*r,[9,15,13,8,4][k],[-1.7,-1.6,-1.2,-.6,0][k],[-.4,.8,1,1.1,1.1][k],col)};
function hero(c,t,dt){const b=calm?0:Math.floor(t*1.6)%2,o=acts[0],w=worn();let x=heroX(),y=0,m=t%4.3<.13&&!calm?'shut':live_().length||duel?'fight':'ok',p={...IDLE,sy:b?.98:1,armF:b?.2:.1},cut=null;t=beat(t);
 if(walk>0){const s=t*13;p={legN:Math.sin(s)*.6,legF:-Math.sin(s)*.6,armF:Math.sin(s)*.6,armN:.35-Math.sin(s)*.3,wpn:-.75,r:.06,cape:.2};y=-Math.abs(Math.sin(s))*.1;m='happy';if(!calm&&Math.random()<dt*9)dust(x-.5,.1,1)}
 if(o?.k=='strike'){const q=beat(o.a,15),l=o.hits.at(-1),pre=clamp(q/.3),go=ease((q-.28)/.2),home=ease((q-l-.2)/.3),tx=o.x-1.9;m='fight';
  if(o.K.dash){const k=go*(1-home);x=mixn(x,tx,k)-.25*Math.sin(pre*Math.PI)*(1-go);y=-Math.sin(clamp((q-.28)/.2)*Math.PI)*.5-Math.sin(home*Math.PI)*.35;if(q>.44&&q<l+.1&&o.c==0){p={armN:1.6,wpn:-.2,armF:-1.5,legN:-.9,r:.1,flip:Math.floor(o.a*16)%2};y=-.35}else if(q<.3)Object.assign(p,{r:-.12*pre,legN:.4*pre,armN:.35+1.6*pre});else if(q<l+.12)Object.assign(p,swing(.38+clamp((q-.44)/.2)*.3))}
  else if(q<l+.25)Object.assign(p,swing(q<.34?q/.34*.38:.38+clamp((q-.34)/.14)*.26));
  if(o.a<.42)stamp(c,hoop(Math.round(U*(1.9-clamp(o.a/.3)*.9)),0,GLOW[o.c],2),X(x),Y(y-1.3));if(!o.K.dash&&o.a>.36&&o.a<.56)cut=[(o.a-.36)/.2,GLOW[o.c]];if(q>l+.35)m='happy'}
 else if(o?.k=='ult'){const q=o.a;m='fight';if(q<1)Object.assign(p,{armN:mixn(.35,2.9,ease(q/.3)),wpn:-.25,armF:-.8});else if(q<2.1){const k=(q*6)%1;x=mixn(x,kingX()-2.6,ease((q-1)/.1)*(1-ease((q-1.9)/.2)));y=-.5*Math.abs(Math.sin(q*9));Object.assign(p,swing(.3+k*.4));cut=[k,pick(GLOW)]}else m='happy'}
 else if(me.soft){const q=(now()-me.soft.t)/.62;if(q>=1)me.soft=null;else{Object.assign(p,swing(beat(q,10)));x+=Math.sin(clamp(q)*Math.PI)*.5;if(q>.5&&!me.soft.hit){me.soft.hit=1;me.soft.f()}if(q>.4&&q<.74)cut=[(q-.4)/.34]}}
 if(me.joy>t&&!o){Object.assign(p,CHEER(t));m='happy';y=-Math.abs(Math.sin(t*9))*.42}if(me.ouch>t){m='hurt';p.r=-.12;x-=.12}
 me.lit*=Math.pow(.0006,dt);shade(c,x,0,.78);if(p.flip){c.save();c.translate(X(x)*2,0);c.scale(-1,1);drawKid(c,X(x),Y(y),w,m,p);c.restore()}else drawKid(c,X(x),Y(y),w,m,p,{lit:me.lit});if(cut)slash(c,x+1.1,y-1.35,cut[0],2.1,cut[1])}

// ── 伙伴 ─────────────────────────────────────────────────
function pal(c,p,i,t,dt){const o=crew[p.h]??={hop:0,ph:hash(i,31)*6},a=acts[0],nap=!awake(p.h)&&!(o.hop>t)&&!(a?.h==p.h);let[x,y]=i<4?palAt(i):[-1.4,.1],m=nap?'shut':'ok',up=air(p.i,p.f)*(nap?.3:1);const b=calm?0:Math.floor(t*1.5+o.ph)%2;if(!nap&&air(p.i,p.f))up+=(Math.sin(t*3+o.ph)+1)*.07;
 if(walk>0&&!nap)up+=Math.abs(Math.sin(t*11+o.ph))*.2;if(o.hop>t){up+=Math.abs(Math.sin((o.hop-t)*8))*.5;m='happy'}
 if(o.shot){const q=(t-o.shot)/.4;if(q>=1)o.shot=0;else up+=Math.sin(q*Math.PI)*.35}
 if(a?.k=='feed'&&a.h==p.h){const q=a.a,k=q<.42?ease((q-.08)/.34):1-ease((q-.5)/.4);if(i>3)x=-1.4+Math.min(1,q*4);x=mixn(x,kingX()-2.3,k);y=mixn(y,.1,k);up+=Math.sin(k*Math.PI)*1.7;m='happy'}
 else if(a?.k=='strike'&&a.K.team){const l=a.hits.at(-1),k=ease((a.a-.3)/.2)*(1-ease((a.a-l-.2)/.35));x=mixn(x,a.x-1.9+(i%2)*.5-i*.2,k);y=mixn(y,i%2?-.5:.35,k);up+=Math.sin(clamp((a.a-.3)/.2)*Math.PI)*.8;m='happy'}
 else if(i>3)return;const n=`pet_${p.i}${p.f}_${m}`;want('pet'+p.i);shade(c,x,y,.62);draw(c,n,X(x),Y(y-up),b?{sy:.97}:null);
 if(nap&&!calm)for(let j=0;j<2;j++){const q=(t*.4+j*.5+o.ph)%1,zx=X(x+.5+q*.4),zy=Y(y-q*.8)-tallOf(n),s=3+j;dot(c,zx,zy,s,1,'#fff');dot(c,zx,zy+s-1,s,1,'#fff');for(let k=1;k<s-1;k++)dot(c,zx+s-1-k,zy+k,1,1,'#fff')}}

// ── 小怪、魔王、大怪 ────────────────────────────────────────────
function mob(c,m,t,dt){const L=live_(),i=L.indexOf(m),n=`mob_${m.c}${m.s}_${m.ouch>t||m.fly?'hurt':'fight'}`;want('mob'+m.c);m.lit*=Math.pow(.0006,dt);m.push*=Math.pow(.01,dt);
 if(m.fly){if(m.off)return;const q=clamp((m.fly.a+=dt/.28));draw(c,n,X(mixn(m.fly.x,kingX()-1,q)),Y(mixn(m.fly.y,-.6,q)-Math.sin(q*Math.PI)*1.5),{r:Math.round(q*8)*.785});return}
 const[tx,ty]=m.aim?slotAt(0):i<3?slotAt(i):[15.6*S+i*.3,0];if(m.x==null){m.x=calm||i<0?tx:tx+6+i*.8;m.y=ty}const e=1-Math.pow(.0009,dt);m.x+=(tx-m.x)*(calm?1:e);m.y+=(ty-m.y)*(calm?1:e);if(!m.aim&&i>2)return;
 const far=Math.abs(tx-m.x)>.12,q=calm?0:far?Math.abs(Math.sin(t*10+m.ph)):Math.max(0,Math.sin(t*2.6+m.ph)),fl=m.c==4?.3+Math.sin(t*3.4+m.ph)*.12:0;let dx=m.push,up=(far?.26:.12)*q+fl;if(m.hit){const a=(t-m.hit)/.5;if(a>=1)m.hit=0;else{dx-=Math.sin(a*Math.PI)*.9;up+=Math.sin(a*Math.PI)*.4}}if(m.sway>t)dx+=Math.sin(t*40)>0?.05:-.05;
 shade(c,m.x+dx,m.y,.72);draw(c,n,X(m.x+dx),Y(m.y-up),{lit:m.lit,sy:!calm&&!far&&q<.1&&Math.floor(t*2+m.ph)%2?.97:1});m.top=m.y-up-tallOf(n)/U;
 if(m.bar>t){const x=X(m.x)-10,y=Y(m.top)-6;dot(c,x-1,y-1,22,5,'#2b1a33');dot(c,x,y,20,3,'#6b4a63');dot(c,x,y,Math.max(1,Math.round(20*mobHp(m))),3,'#ef4b5f')}}
function boss(c,t,dt){const i=+key().slice(5,7)-1,g=duel&&goalOf(duel),K=T.king,o=king;o.lit*=Math.pow(.0008,dt);o.push*=Math.pow(.02,dt);const down=g?g.won||G(duel).over:o.down>t||!busy&&K?.out,n=g?`guard_${g.c}${g.pal||0}_${down?'dizzy':o.ouch>t?'hurt':'fight'}`:`king_${two(i)}_${down?'dizzy':o.ouch>t?'hurt':t%5.1<.14?'ok':'fight'}`;
 const pw=g||!K?0:Math.min(3,K.r-(K.out?1:0)),x=kingX()-(g?.3:0),y=-.15,fear=(g?hp(duel):1-(K?.f||0))<.34&&!down&&!calm;let dx=o.push+(fear&&Math.floor(t*16)%2?.05:0),up=0,sy=!calm&&Math.floor(t*1.3)%2?.985:1;const a=(t-o.atk)/.8;if(a>0&&a<1&&!down&&!calm){const q=Math.sin(a*Math.PI);up=q*.6;dx-=q*.45;if(a>.82&&!o.land){o.land=1;jolt(1.6);ring(x,0,1.9,'#fff',.3,1)}}else if(a>=1)o.land=0;if(down)sy=.95;
 shade(c,x+dx,y+.05,1.55);const px=X(x+dx),py=Y(y-up);
 if(pw>0&&!down&&AT[n]&&img(AT[n][0])){const q=calm?1:1+Math.floor(t*6)%2,s=AT[n];for(const[col,d]of[['#ff8a3d',pw+q],['#ef4b5f',pw]])for(const[u,v]of[[-d,0],[d,0],[0,-d],[-d*.7|0,-d*.7|0],[d*.7|0,-d*.7|0]])c.drawImage(sil(n,col),px+s[5]+u,py+s[6]+v);if(!calm&&Math.random()<dt*(4+pw*3))bits.push({x:x+dx+rnd(-1.8,1.8),y:y-rnd(0,2),vx:rnd(-.3,.3),vy:-2.2,l:.7,s:2,c:pick(['#ffb03a','#ff5a46']),g:-1})}
 draw(c,n,px,py,{sy,lit:o.lit});if(down)for(let j=0;j<4;j++){const q=beat(t)*3+j*1.57;draw(c,'icon_star@s',X(x+Math.cos(q)*1.3),py-tallOf(n)+6+Math.round(Math.sin(q)*4))}
 if(fear)for(let j=0;j<2;j++){const q=(t*.9+j*.5)%1,sx=px+(j?-26:24),s=py-tallOf(n)+20+q*16;dot(c,sx,s,2,3,'#7fd3f7');dot(c,sx,s-1,1,1,'#fff')}}
// 做的事连着一个目标：守着它的大怪跳出来挨一下
function drawGuest(c,t,dt){const o=guest;if(!o)return;const g=goalOf(o.g);o.a+=dt;if(!g||o.a>1.5){guest=null;return}want('guard'+g.c);const q=clamp(o.a/.22),x=8.6*S,n=`guard_${g.c}${g.pal||0}_${o.hit?G(o.g).over?'dizzy':'hurt':'fight'}`;o.lit=(o.lit||0)*Math.pow(.0008,dt);shade(c,x,.4,1.2*q);draw(c,n,X(x),Y(.4-(1-ease(q))*7),{lit:o.lit,a:o.a>1.3?.5:1,sy:q<1?1.06:o.a<.34?.92:1})
 const w=44,l=X(x)-w/2,y=Y(.4)-tallOf(n)-8,p=o.hit?hp(o.g):Math.min(1,hp(o.g)+1/Math.max(4,G(o.g).max));if(q>=1){dot(c,l-1,y-1,w+2,6,'#2b1a33');dot(c,l,y,w,4,'#6b4a63');dot(c,l,y,Math.round(w*p),4,'#ef4b5f')}}

// ── 自己打着玩：不算数，只是热闹。真的打要靠你做完事 ──────────────────────────
function idle(t){if(calm||acts.length||walk>0||!W)return;const m=front();
 if(t>next.me){next.me=t+rnd(1.6,2.4);me.soft={t:now(),f(){if(m&&!m.aim){m.lit=.7;m.push=.16;m.ouch=t+.5;m.bar=now()+1.1;number(num(T.atk*rnd(.05,.09)),m.x,m.y-2.5);spark(m.x-.3,m.y-.9,4,'#fff')}else{king.lit=.35;spark(kingX()-1.5,-1.3,4,'#fff')}}}}
 if(t>next.pal){next.pal=t+rnd(1.9,3);const P=palsOf().slice(0,4).filter(p=>awake(p.h)&&crew[p.h]);if(P.length){const p=pick(P),i=palsOf().findIndex(q=>q.h==p.h),[x,y]=palAt(i);crew[p.h].shot=t;const to=m?[m.x,m.y-.9]:[kingX()-1.2,-1.5];shots.push({x,y:y-1.4,to,a:0,f(){if(m&&!m.aim){m.lit=.5;m.bar=now()+1.1;number(num(petAtk(p.h)*rnd(.1,.18)),to[0],to[1]-1.5)}spark(...to,3,'#ffcf3f')}})}}
 if(m&&t>next.mob){next.mob=t+rnd(3,5);m.hit=t;setTimeout(()=>{if(me.soft||acts.length)return;me.ouch=now()+.22;me.lit=.5},230)}
 if(t>next.king){next.king=t+rnd(5,9);king.atk=t}}
const drawShots=(c,t,dt)=>{shots=shots.filter(s=>{s.a+=dt/.34;if(s.a>=1){s.f();return false}draw(c,'icon_star@s',X(mixn(s.x,s.to[0],s.a)),Y(mixn(s.y,s.to[1],s.a)-Math.sin(s.a*Math.PI)*.9));return true})};

// ── 大招亮相：黑下来，一条斜着的亮带，主角的大头冲进来。字在网页那一层 ──────────────────────
function cutin(c,q){const k=q<.14?ease(q/.14):q>.86?1-ease((q-.86)/.14):1,y=H*.48|0,h=Math.round(H*.3*k);c.fillStyle='rgba(24,12,44,.72)';c.fillRect(0,0,W,H);if(h<2)return;
 for(let x=0;x<W;x++){const s=Math.round((x-W/2)*-.09),p=x/W;c.fillStyle=p<.34?'#ff7a3d':p<.7?'#ffb52e':'#ff5f8a';c.fillRect(x,y+s-h,1,h*2);c.fillStyle='#2b1a33';c.fillRect(x,y+s-h-2,1,2);c.fillRect(x,y+s+h,1,2)}
 for(let i=0;i<18;i++){const w=W*(.12+hash(i,43)*.24)|0,x=((hash(i,41)*2-q*(3+hash(i,42)*3))%1.4+1.4)%1.4*W-w|0;dot(c,x,y+(hash(i,44)-.5)*h*1.7-(x+w/2-W/2)*.09,w,hash(i,45)>.5?2:1,'rgba(255,255,255,.75)')}
 const o=kid(worn(),'fight',{armN:1.9,wpn:-2.25,armF:-.5,r:-.05},52);if(o){c.save();c.beginPath();c.rect(0,0,W,y+h+8);c.clip();c.drawImage(o[0],Math.round(mixn(-120,W*.27,ease(q/.16)))+o[1],y+h+o[2]+52);c.restore()}}

// ── 一帧 ─────────────────────────────────────────────────
function frame(t,dt){
 if(!on())return;const c=cx,i=+key().slice(5,7)-1,dark=document.body.classList.contains('night');if(stop>0){stop-=dt;dt*=.05}
 step(dt);idle(t);if(walk>0){walk-=dt;cam+=dt*52}
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.imageSmoothingEnabled=false;shake*=Math.pow(.0025,dt);ground(c,i,t,dark);if(shake>.5)c.translate(Math.round((Math.random()-.5)*shake*1.6),Math.round((Math.random()-.5)*shake));
 const A=[[-.3,()=>boss(c,t,dt)],[0,()=>hero(c,t,dt)]];if(guest)A.push([.44,()=>drawGuest(c,t,dt)]);if(!duel)for(const m of mobs)A.push([m.fly?9:m.y,()=>mob(c,m,t,dt)]);palsOf().forEach((p,j)=>A.push([j<4?palAt(j)[1]:.1,()=>pal(c,p,j,t,dt)]));
 A.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());
 const o=acts[0];if(o?.k=='strike')o.K.draw(c,o.a,o);drawShots(c,t,dt);air_(c,LAND[i],t);
 if(veil&&!(o?.k=='ult'&&o.a<1)){c.globalCompositeOperation='multiply';c.fillStyle='#8a78c8';c.fillRect(-9,-9,W+18,H+18);c.globalCompositeOperation='source-over'}drawFx(c,dt);if(o?.k=='ult'&&o.a<1)cutin(c,o.a);drawDrops(c,t,dt)}

// ── 说话的泡泡、罐子 ──────────────────────────────────────────
function tell(s,u,v,ms=2600){if(!W||!on()||!$('#ban').hidden)return;const[nr,nb]=nook(),[tl]=tag(),big=u>kingX()-2;say.textContent=s;say.style.maxWidth=Math.min(210,tl-nr)+'px';say.hidden=false;const w=say.offsetWidth/2,x=X(u)*PX,t=clamp(Y(v)*PX-say.offsetHeight-12,$('#purse').offsetHeight+16,H*PX-90);let l=clamp(x,w+8,(big?tl:W*PX-8)-w);if(l-w<nr&&t<nb-6)l=nr+w;say.style.left=Math.round(l-w)+'px';say.style.top=t+'px';say.style.setProperty('--tail',clamp(x-l+w,16,w*2-16)+'px');clearTimeout(hush);hush=setTimeout(()=>say.hidden=true,ms)}
const petSays=(h,s)=>{const i=palsOf().findIndex(p=>p.h==h);if(i<0||i>3)return;const p=palsOf()[i],[x,y]=palAt(i);crew[h]&&(crew[h].hop=now()+.8);tell(s||(awake(h)?PET[p.i].say[p.f]:`${p.o.t}，好几天没来了……`),x,y-2.1)};
const kingSays=s=>{const g=duel&&goalOf(duel);if(g)tell(s||(g.won?'……':pick([...GUARD[g.c].say,g.due?`${until(g.due)}哦。`:'慢慢来。'])),kingX()-1,-2.6);else tell(s||pick(KING[+key().slice(5,7)-1].say),kingX()-1.4,-2.9)};
const mobSays=m=>{m.sway=now()+.4;tell(pick(MOBSAY),m.x,m.y-2.4)};
const back_=()=>{const n=jarCoins(),b=$('#jar'),s=n>60?2:n>15?1:0;if(b.dataset.s!=s){b.dataset.s=s;$('#jarp').innerHTML=pic('chest:'+s,40)}$('#jarn').textContent=n?num(n):'';b.hidden=!n;b.classList.toggle('full',n>4);b.setAttribute('aria-label',n?`宝箱里有 ${n} 个金币，收下`:'宝箱还是空的')};
let turn=0;setInterval(()=>{back_();if(!on()||document.hidden||calm||pop.open||talk.open||acts.length||!say.hidden)return;turn++;const m=front(),h=habits();if(turn%3==0&&m)mobSays(m);else if(turn%3==1&&h.length)petSays(pick(h.slice(0,4))[0]);else kingSays()},9000);
// 点场上的谁，就看谁
const hitAt=(px,py)=>{const u=(px/PX-X0)/U,v=(py/PX-FY)/U,near_=(x,y,w,h)=>Math.abs(u-x)<w&&v<y+.4&&v>y-h;for(const m of live_().slice(0,3).sort((a,b)=>b.y-a.y))if(!duel&&!m.fly&&near_(m.x,m.y,1,2.4))return['mob',m];const P=palsOf().slice(0,4),i=[0,1,2,3].sort((a,b)=>PALS[b][1]-PALS[a][1]).find(i=>P[i]&&near_(...palAt(i),.75,1.8))??-1;if(i>=0)return['pal',P[i].h];if(near_(heroX(),0,1.2,3.3))return['me'];if(near_(kingX(),0,2,4.8))return['king']};
cv.addEventListener('click',e=>{if(mode=='wait')return;const b=cv.getBoundingClientRect(),h=hitAt(e.clientX-b.left,e.clientY-b.top);if(!h)return;SND.tap();const[k,x]=h;if(k=='mob')mobPop(x.id,x.k);else if(k=='pal')petPop(x);else if(k=='me')go('home');else if(duel){king.ouch=now()+.3;king.lit=.6;kingSays()}else kingPop()});
return{size,sync,hitAt,draw:frame,strike,feed,ult,slap,rise,shout,tell,petSays,kingSays,repaint(){SKY=null},box:()=>({U,FY,X0,W,H,PX,mobs,acts}),
 cheer(n=26){me.joy=now()+2;heat(2.4);if(!calm)for(let i=0;i<n;i++)setTimeout(()=>spark(rnd(1,14)*S,rnd(-4,-1.5),3,pick(GLOW),1.1),i*35);this.hopAll()},hopAll(){for(const k in crew)crew[k].hop=now()+1.2;me.joy=Math.max(me.joy,now()+.9);heat(1.6)},
 hot:()=>acts.length>0||warm>now()||drops.length>0||walk>0}})();
