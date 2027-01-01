'use strict';
// 小岛。六类事各一栋房子，围成一圈：做哪类事，哪栋长高，那一类的招式就变强。
// 挨着的两栋都够高，中间的路就亮起来，叫羁绊，多给一样好处。没做完的事、伙伴、守目标的大怪，都待在自己那一类的房子旁边。

// 摆在哪：从岛中间往右、往上数几格，和 art3d/isle.py 里一样。房子一圈的顺序就是羁绊的顺序
const SPOT={p0:[-4.75,3.9],p1:[4.75,3.9],p2:[4.95,-.15],p4:[4.55,-4.3],p3:[-4.55,-4.3],p5:[-4.95,-.15],home:[0,-.35],show:[0,5.5],shop:[0,-5],lair:[0,10.1]};
const KNOT=[[0,3.75],[2.95,2.15],[2.95,-2.35],[0,-6.95],[-2.95,-2.35],[-2.95,2.15]]; // 六条路的牌子
const ROAD=[[-4.4,3.1],[0,4.2],[4.4,3.1],[4.75,-.9],[3.9,-4.9],[0,-5.95],[-3.9,-4.9],[-4.75,-.9]];
const ISLE_T=14.3,ISLE_H=23.4; // 整张图多高：最上面是魔王的老巢
let isleU=25;const sizeIsle=()=>{const b=$('#stage').getBoundingClientRect(),big=b.width>=900;isleU=clamp(Math.min((big?b.width*.62:b.width*1.05)/16,big?b.height/ISLE_H:99),20,40);return isleU};
// 一张图按岛上的比例摆好：原点踩在 x y。z 再放大多少
function stand(n,x,y,z=1,tag='i',cls='',more='',inner=''){const s=AT[n];if(!s)return'';const[W,H]=SHEET[s[0]].s,k=isleU/s[7]*z,r=v=>+v.toFixed(1);
 return`<${tag} class="sp ${cls}" style="left:calc(50% + ${r(x*isleU+s[5]*k)}px);top:${r((ISLE_T-y)*isleU+s[6]*k)}px;width:${r(s[3]*k)}px;height:${r(s[4]*k)}px;background:url(${src(s[0])}) ${r(-s[1]*k)}px ${r(-s[2]*k)}px/${r(W*k)}px ${r(H*k)}px no-repeat" ${more}>${inner}</${tag}>`}
const pin=(x,y,html,cls='',tag='span',more='')=>`<${tag} class="pin ${cls}" style="left:calc(50% + ${(x*isleU).toFixed(1)}px);top:${((ISLE_T-y)*isleU).toFixed(1)}px" ${more}>${html}</${tag}>`;
// 上次看过岛以后，每一类又多了多少点
const ISEEN='dagui.isle';let grew=[0,0,0,0,0,0];const lookIsle=()=>{let a=null;try{a=JSON.parse(mem.get(ISEEN))}catch{}grew=T.cat.map((x,i)=>a&&mode=='mine'?Math.max(0,x-(a[i]||0)):0);if(mode=='mine')mem.set(ISEEN,JSON.stringify(T.cat))};
// 羁绊差什么：下一档要几级，是谁拖后腿
const tieGap=i=>{const{a,b}=TIE[i],l=tieLv(i),n=TIES[l];if(!n)return'';const L=[a,b].filter(c=>T.area[c].l<n);return`${L.length>1?'两栋都':CAT[L[0]].p}到 ${n} 级`};

function roads(){const u=isleU,W=16*u,P=ROAD.map(([x,y])=>[W/2+x*u,(ISLE_T-y)*u]),c=(a,b,q)=>`C${q[0].map(v=>v.toFixed(1)).join(' ')} ${q[1].map(v=>v.toFixed(1)).join(' ')} ${b.map(v=>v.toFixed(1)).join(' ')}`,n=P.length;
 const seg=i=>{const p=P[(i+n-1)%n],a=P[i%n],b=P[(i+1)%n],d=P[(i+2)%n];return c(a,b,[[a[0]+(b[0]-p[0])/6,a[1]+(b[1]-p[1])/6],[b[0]-(d[0]-a[0])/6,b[1]-(d[1]-a[1])/6]])},from=i=>`M${P[i%n].map(v=>v.toFixed(1)).join(' ')}`;
 const S=[[0,1],[2],[3],[4,5],[6],[7]];return`<svg class="roads" width="${W}" height="${ISLE_H*u}" aria-hidden="true">${S.map((L,i)=>tieLv(i)?`<path class="lit l${tieLv(i)}" style="stroke-width:${(u*.62).toFixed(1)}" d="${from(L[0])}${L.map(seg).join('')}"/><path class="run" style="stroke-width:${(u*.2).toFixed(1)}" d="${from(L[0])}${L.map(seg).join('')}"/>`:'').join('')}</svg>`}
function pIsle(){
 sizeIsle();const u=isleU,A=[],K=T.king,i0=K.i,open=foes_(),near_=(c)=>{const[x,y]=SPOT['p'+c],s=x<0?1:-1;return{x,y,s}};
 const put_=(y,html)=>A.push([y,html]);
 CAT.forEach((c,i)=>{const[x,y]=SPOT['p'+i],l=T.area[i].l;put_(y,stand(form(l)?`town_p${i}${form(l)}`:'town_p00',x,y,1,'button','bld c'+i,`type="button" data-do="area:${i}" aria-label="${c.p}，${l?l+' 级':'还没动工'}"`));
  const a=T.area[i];put_(-50,pin(x,y-1.02,`<b>${c.p}</b><em>${l||'空地'}</em><s><i style="width:${(a.x/a.of*100).toFixed(0)}%"></i></s>${grew[i]?`<u>+${grew[i]}</u>`:''}`,'tag c'+i));
  const{s}=near_(i);open.filter(([,q])=>(q.c??3)==i).slice(0,2).forEach(([id,q],j)=>put_(y-.9-j*.01,stand(`mob_${i}${q.s||0}_fight`,x+s*(1.35+j*.85),y-.75-j*.5,.58,'i','hopper',`data-n="${j}"`)));
  habits().filter(([,o])=>o.c==i).slice(0,2).forEach(([h,o],j)=>put_(y-.8-j*.01,stand(`pet_${o.i}${T.habit[h].f}_${awake(h)?'ok':'shut'}`,x-s*(1.55+j*.2),y-.85+j*.75,.56,'i',awake(h)?'hopper slow':'')));
  fighting().filter(([,g])=>g.c==i).slice(0,1).forEach(([id,g])=>{put_(y-.2,stand(`guard_${g.c}${g.pal||0}_fight`,x+s*1.95,y+.5,.5,'button','bld gd',`type="button" data-do="goal:${id}" aria-label="目标「${esc(g.t)}」，${bossOf(g).n}"`))})});
 const[hx,hy]=SPOT.home,[sx,sy]=SPOT.show,[px,py]=SPOT.shop,[lx,ly]=SPOT.lair;
 put_(hy,stand('town_h'+houseAt(T.lv.l),hx,hy,1,'button','bld','type="button" data-do="go:home" aria-label="我家"'));put_(-50,pin(hx,hy-1.05,`<b>我家</b><em>${T.lv.l}</em>`,'tag'));
 const kh=u*2.35,[kx,ky]=[hx-1.95,hy-1.45];put_(ky,`<span class="sp hopper slow me0" style="left:calc(50% + ${(kx*u-kh/2).toFixed(1)}px);top:${((ISLE_T-ky)*u-kh).toFixed(1)}px">${kidPic(kh,'ok')}</span>`); // 你自己站在家门口
 put_(sy,stand('town_show',sx,sy,.92,'button','bld','type="button" data-do="go:show" aria-label="陈列馆"'));put_(-50,pin(sx+1.9,sy-.05,'<b>陈列馆</b>','tag'));put_(py,stand('town_shop',px,py,.95,'button','bld','type="button" data-do="go:shop" aria-label="商店"'));put_(-50,pin(px,py-.95,'<b>商店</b>','tag'));
 put_(ly,stand('town_lair',lx,ly,1,'i'));put_(ly-.01,stand(`king_${two(i0)}_${K.out?'dizzy':'fight'}`,lx+.05,ly-.05,.68,'button','bld king',`type="button" data-do="king" aria-label="${KING[i0].n}的老巢"`));put_(-60,pin(lx,ly-1.35,`<b>${KING[i0].n}的老巢</b>${bar(K.out?0:K.left/K.max,'hp')}`,'tag lair'));
 TIE.forEach((t,i)=>{const l=tieLv(i),[x,y]=KNOT[i];put_(-40,pin(x,y,`${pic('ic:'+(l?t.ic:'lock'),Math.round(u*(l?.92:.66)))}${l?`<em>${'一二三'[l-1]}</em>`:''}`,'knot'+(l?' on':''),'button',`type="button" data-do="tie:${i}" aria-label="羁绊「${t.n}」，${l?'亮着，'+t.t(t.v[l-1]):'还没亮，要'+tieGap(i)}"`))});
 const on=TIE.filter((_,i)=>tieLv(i)).length;
 return`<section class="isle" style="height:${(ISLE_H*u).toFixed(0)}px">${stand('isle_'+seasonOf(),0,0,1,'i','base')}${`<div class="rd">${roads()}</div>`}${A.sort((a,b)=>b[0]-a[0]).map(a=>a[1]).join('')}</section>
 <section class="pb ties0">${sec(`羁绊，亮了 ${on} 条`,`<p class="soft gap">挨着的两栋房子都长到 ${TIES[0]} 级，中间的路就亮。到 ${TIES[1]} 级、${TIES[2]} 级再加一档。</p><ul class="ties">${TIE.map((t,i)=>tieCard(i)).join('')}</ul>`)}</section>`}
const foes_=()=>[...openOf(key()),...leftover()];
const tieCard=(i,tap=1)=>{const t=TIE[i],l=tieLv(i),g=tieGap(i);return`<li>${btn(tap?'tie:'+i:'',`<span class="pair">${pic(`place:${t.a}:${T.area[t.a].l}`,58)}<i class="knot ${l?'on':''}">${pic('ic:'+(l?t.ic:'lock'),l?30:22)}</i>${pic(`place:${t.b}:${T.area[t.b].l}`,58)}</span><span class="tt"><b>${t.n}<small class="lvs">${TIES.map((_,j)=>`<i class="${j<l?'on':''}"></i>`).join('')}</small></b><span>${t.t(t.v[Math.max(0,l-1)])}</span><small>${g?(l?'下一档要':'点亮它要')+g:'已经最高了'}</small></span>`,'tie'+(l?' on':''))}</li>`};
