'use strict';
// 小岛。六类事各一栋房子，围成一圈：做哪类事，哪栋长高，那一类的招式就变强。
// 挨着的两栋都够高，中间的路就亮起来，叫羁绊，多给一样好处。没做完的事、伙伴、守目标的大怪，都待在自己那一类的房子旁边。

// 摆在哪：从岛中间往右、往上数几格，和 art3d/isle.py 里一样。一格十八个像素。房子一圈的顺序就是羁绊的顺序
const SPOT={p0:[-4.75,3.9],p1:[4.75,3.9],p2:[4.95,-.15],p4:[4.55,-4.3],p3:[-4.55,-4.3],p5:[-4.95,-.15],home:[0,-.35],show:[0,5.5],shop:[0,-5],lair:[0,10.1]};
const KNOT=[[0,3.25],[2.75,1.9],[2.95,-2.55],[0,-7.2],[-2.95,-2.55],[-2.75,1.9]]; // 六条路的牌子
const ROAD=[[-4.4,3.1],[0,4.2],[4.4,3.1],[4.75,-.9],[3.9,-4.9],[0,-5.95],[-3.9,-4.9],[-4.75,-.9]];
const ISLE_T=14.4,ISLE_H=23.2,IU=18,toP=v=>`calc(${v}*var(--p))`; // ISLE_T：岛中间离最上面几格，最上面是魔王的老巢
const spot=(x,y,ox=0,oy=0)=>`left:calc(50% + ${toP(Math.round(x*IU)+ox)});top:${toP(Math.round((ISLE_T-y)*IU)+oy)}`;
// 一张图摆在岛上：原点踩在 x y
function stand(n,x,y,tag='i',cls='',more=''){const s=AT[n];return s?`<${tag} class="sp ${cls}" style="${spot(x,y,s[5],s[6])};width:${toP(s[3])};height:${toP(s[4])};background:${cut(s,1)}" ${more}></${tag}>`:''}
const pin=(x,y,html,cls='',tag='span',more='')=>`<${tag} class="pin ${cls}" style="${spot(x,y)}" ${more}>${html}</${tag}>`;
// 上次看过岛以后，每一类又多了多少点
const ISEEN='dagui.isle';let grew=[0,0,0,0,0,0],tieAll=false;const lookIsle=()=>{let a=null;try{a=JSON.parse(mem.get(ISEEN))}catch{}grew=T.cat.map((x,i)=>a&&mode=='mine'?Math.max(0,x-(a[i]||0)):0);if(mode=='mine')mem.set(ISEEN,JSON.stringify(T.cat));tieAll=false};
// 羁绊差什么：下一档要几级，是谁拖后腿
const tieGap=i=>{const{a,b}=TIE[i],l=tieLv(i),n=TIES[l];if(!n)return'';const L=[a,b].filter(c=>T.area[c].l<n);return`${L.length>1?'两栋都':CAT[L[0]].p}到 ${n} 级`};
const tieNear=i=>Math.min(T.area[TIE[i].a].l,T.area[TIE[i].b].l)>0; // 两头都盖了房子，才把牌子摆出来

// 亮起来的路：沿着岛上那圈路，隔几格放一块发光的石头
function roads(){const P=ROAD,n=P.length,S=[[0,1],[2],[3],[4,5],[6],[7]],at=(i,t)=>{const[p,a,b,d]=[-1,0,1,2].map(k=>P[(i+k+n)%n]),f=k=>{const c1=a[k]+(b[k]-p[k])/6,c2=b[k]-(d[k]-a[k])/6,u=1-t;return u*u*u*a[k]+3*u*u*t*c1+3*u*t*t*c2+t*t*t*b[k]};return[f(0),f(1)]};
 return`<span class="roads" aria-hidden="true">${S.map((L,i)=>{const l=tieLv(i);if(!l)return'';const Q=L.flatMap(s=>Array.from({length:40},(_,j)=>at(s,j/40))),O=[];let d=5;Q.forEach((q,j)=>{if(j)d+=Math.hypot(q[0]-Q[j-1][0],q[1]-Q[j-1][1])*IU;if(d>=9){d=0;O.push(q)}});return`<span class="lit l${l}">${O.map(([x,y],j)=>`<i class="${j%2?'odd':''}" style="${spot(x,y,-3,-2)}"></i>`).join('')}</span>`}).join('')}</span>`}
const foes_=()=>[...openOf(key()),...leftover()];
function pIsle(){
 const A=[],K=T.king,i0=K.i,open=foes_(),put_=(y,html)=>A.push([y,html]),hot=c=>!T.area[c].l;
 want('town','isle'+seasonOf(),'sea',`king${two(i0)}`);
 CAT.forEach((c,i)=>{const[x,y]=SPOT['p'+i],l=T.area[i].l,s=x<0?1:-1;put_(y,stand(form(l)?`town_p${i}${form(l)}`:'town_p00',x,y,'button','bld',`type="button" data-do="area:${i}" aria-label="${c.p}，${l?l+' 级':'还没动工'}"`));
  put_(-50,pin(x,y-1.15,l?`${c.p} ${l}${grew[i]?`<u>+${grew[i]}</u>`:''}`:c.p,l?'tag':'tag lot')); // 还没盖的，写着以后盖什么
  const F=open.filter(([,q])=>(q.c??3)==i).slice(0,2);if(F.length)want('mob'+i);F.forEach(([id,q,k],j)=>put_(y-.9-j*.01,stand(`mob_${i}${q.s||0}_fight@s`,x+s*(1.5+j*1.1),y-.8-j*.75,'button','hopper',`type="button" data-n="${j}" data-do="mob:${k||key()}:${id}" aria-label="${esc(q.t)}"`)));
  habits().filter(([,o])=>o.c==i).slice(0,2).forEach(([h,o],j)=>{want('pet'+o.i);put_(y-.8-j*.01,stand(`pet_${o.i}${T.habit[h].f}_${awake(h)?'ok':'shut'}@s`,x-s*(1.35+j*.2),y-1+j*.95,'button',awake(h)?'hopper slow':'',`type="button" data-do="pet:${h}" aria-label="${esc(o.t)}"`))});
  fighting().filter(([,g])=>g.c==i).slice(0,1).forEach(([id,g])=>{want('guard'+g.c);put_(y-.2,stand(`guard_${g.c}${g.pal||0}_fight@s`,x+s*2.1,y+.75,'button','bld',`type="button" data-do="goal:${id}" aria-label="目标「${esc(g.t)}」，${bossOf(g).n}"`))})});
 const[hx,hy]=SPOT.home,[sx,sy]=SPOT.show,[qx,qy]=SPOT.shop,[lx,ly]=SPOT.lair;
 put_(hy,stand('town_h'+houseAt(T.lv.l),hx,hy,'button','bld','type="button" data-do="go:home" aria-label="我家"'));put_(-50,pin(hx,hy-1.15,`我家 ${T.lv.l}`,'tag'));
 put_(hy-1.5,`<span class="sp me0 hopper slow" style="${spot(hx-1.75,hy-1.45)}">${kidPic(60,'ok')}</span>`); // 你自己站在家门口
 put_(sy,stand('town_show',sx,sy,'button','bld','type="button" data-do="go:show" aria-label="陈列馆"'));put_(-50,pin(sx,sy-1,'陈列馆','tag'));put_(qy,stand('town_shop',qx,qy,'button','bld','type="button" data-do="go:shop" aria-label="商店"'));put_(-50,pin(qx,qy-1.05,'商店','tag'));
 put_(ly,stand('town_lair',lx,ly));put_(ly-.01,stand(`king_${two(i0)}_${K.out?'dizzy':'fight'}@s`,lx,ly-.35,'button','bld',`type="button" data-do="king" aria-label="${KING[i0].n}的老巢"`));put_(-60,pin(lx,ly-1.5,`${KING[i0].n}的老巢${bar(K.out?0:K.left/K.max,'hp')}`,'tag lair'));
 TIE.forEach((t,i)=>{const l=tieLv(i),[x,y]=KNOT[i];if(l||tieNear(i))put_(-40,pin(x,y,pic('ic:'+(l?t.ic:'lock'),22),'knot'+(l?' on':''),'button',`type="button" data-do="tie:${i}" aria-label="羁绊「${t.n}」，${l?'亮着，'+t.t(t.v[l-1]):'还没亮，要'+tieGap(i)}"`))});
 // 下面那张单子：亮着的、快亮的排前面
 const on=TIE.filter((_,i)=>tieLv(i)).length,far=i=>{const n=TIES[tieLv(i)];return n?sum([TIE[i].a,TIE[i].b].map(c=>Math.max(0,AREA(n)-T.cat[c]))):1e9},O=TIE.map((_,i)=>i).sort((a,b)=>far(a)-far(b)),lots=CAT.map((_,i)=>i).filter(hot);
 return`<section class="isle"><div class="sea" style="background-image:url(${src('sea')});background-size:${toP(96)}"></div>${stand('isle_'+seasonOf(),0,0,'i','base')}<i class="dusk"></i>${roads()}${A.sort((a,b)=>b[0]-a[0]).map(a=>a[1]).join('')}</section>
 <section class="pb ties0">${lots.length==6?`<p class="none">做哪类事，岛上就盖起哪栋房子。做完一件正事，第一栋就动工。</p>`:''}${sec(`羁绊 ${on}/6`,`<p class="soft">挨着的两栋房子都到 ${TIES.slice(0,2).join('、')}、${TIES[2]} 级，中间的路就亮一档。</p><ul class="ties">${O.slice(0,tieAll?6:3).map(i=>tieCard(i)).join('')}</ul>${tieAll?'':btn('tieall','再看 3 条','mini')}`)}</section>`}
const tieCard=(i,tap=1)=>{const t=TIE[i],l=tieLv(i),g=tieGap(i);return`<li>${btn(tap?'tie:'+i:'',`<span class="pair">${pic(`place:${t.a}:${T.area[t.a].l}`,46)}<i class="knot ${l?'on':''}">${pic('ic:'+(l?t.ic:'lock'),22)}</i>${pic(`place:${t.b}:${T.area[t.b].l}`,46)}</span><span class="tt"><b>${t.n}${l?` ${'一二三'[l-1]}档`:''}</b><span>${t.t(t.v[Math.max(0,l-1)])}</span><small>${g?(l?'下一档要':'点亮它要')+g:'已经最高了'}</small></span>`,'tie'+(l?' on':''))}</li>`};
