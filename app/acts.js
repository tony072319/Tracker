'use strict';
// 你能做的事：做完、撤回、打卡、记心情、打目标、放大招、强化、换奖励、升级。
// 每件事分两截：先改存档，再把画面演出来。演到一半关掉页面，记的东西也不会丢。

let page='today',goalId=null,view=key(),busy=0; // view：「今天」这一页正看着哪天；busy：几段画面还在演
function changed(){tally();render();Battle.sync()}
const after=fn=>setTimeout(()=>{busy=Math.max(0,busy-1);fn?.();render();renderHead(true);levelUp(500)},0);
// 这个月第一次打魔王之前，把它的血量定下来
const seal=k=>{const m=monOf(k);if(!docs['months/'+m]?.b?.hp)put('months/'+m,{b:{hp:kingHp(m),lv:T.lv.l+2}})};
// 打完看看魔王：掉了三分之一血，急一下
const rage=was=>{const k=T.king;if(k.r==was.r&&k.p>was.p){Battle.shout('魔王急了',`又掉了三分之一血，强化石 +${PRIZE.gems}`,1.7,'#ffb0a0');Battle.kingSays(KING[k.i].ow)}};

// ── 一件事 ────────────────────────────────────────────────
const addTask=(k,o)=>{const n=id();putDay(k,{k:{[n]:{t:o.t,c:o.c??3,s:o.s??0,o:Date.now()+(addTask.n=(addTask.n||0)+1)/1000,...Object.fromEntries(['a','w','b','g','p'].filter(f=>o[f]).map(f=>[f,o[f]]))}}});return n};
// 从一天里拿走。过去的日子留个空位，日历上还数得出那天一共几件
const away=(k,n)=>putDay(k,{k:{[n]:k<key()?{t:null,mv:1}:null}});
// 一天的事（三件起）都做完，记一个 f，多给一份。后来又加了新的，也不收回
const clearDay=k=>{const L=live(dayOf(k).k);if(dayOf(k).f||L.length<3||!L.every(([,q])=>q.a))return false;putDay(k,{f:1});return true};
// 做完一件：先存，返回怎么演。stay：就记在那天，不挪到今天；fresh：一定算今天做的。w 是打出来的伤害，b 是哪天开始拖的
function did(k,n,stay,fresh){
 const q=dayOf(k).k[n],t=key(),moved=k>t||!stay&&k!=t&&(fresh||page=='isle'||page=='today'&&view==t),d=moved?t:k,K=T.king,s=q.s||0,c=q.c??3;seal(d);const{w,cr}=blow(c,s,d),b=q.b||(k<t&&moved?k:null),gems=SIZE[s].g+(b?clamp(gap(b,d),0,3):0)+(s==2?tie(2):0); // 前几天剩下的、提前做的，都算今天做的
 if(moved){away(k,n);addTask(t,{...q,a:clock(),w,b})}else putDay(k,{k:{[n]:{a:k==t?clock():'补',w}}});
 const g=goalOf(q.g),step=g?.steps?.[q.p]&&!g.steps[q.p].d&&!g.won?q.g:null;if(step)put('goals/'+step,{steps:{[q.p]:{d:t}}});
 const all=clearDay(d);tally();
 return el=>{busy++;if(calm||page!='today')floatAt(el,'+'+SIZE[s].x);Battle.comboUp();
  Battle.strike({id:n,q,c,s,w,cr,gems,g:step,hit:renderFoe,loot:()=>renderHead(true),done:()=>after(()=>{rage(K);if(step&&G(step).over)thenPop(()=>winPop(step));if(all)thenPop(()=>clearPop(d))})});render();Battle.sync()}}
function finish(k,n,el,fresh){
 const q=dayOf(k).k?.[n];if(!q?.t)return;SND.tap();if(!q.a){did(k,n,0,fresh)(el);return}
 const g=goalOf(q.g);putDay(k,{k:{[n]:{a:null,w:null}},...dayOf(k).f?{f:null}:{}});if(g?.steps?.[q.p]?.d&&!g.won)put('goals/'+q.g,{steps:{[q.p]:{d:null}}});changed();note(`「${q.t}」又没做完了。`)}
const dropTask=(k,n)=>{const q=clone(dayOf(k).k[n]);away(k,n);const all=k==key()&&!q.a&&clearDay(k);changed();note(`删掉了「${q.t}」。${all?`剩下的都做完了，再加 ${XP.clear}。`:''}`,()=>{putDay(k,{k:{[n]:{...q,mv:null}},...all?{f:null}:{}});changed()})};

// ── 打卡：伙伴升经验，也冲上去撞魔王一下 ──────────────────────────────────
function fed(h,k){
 const c=docs['me/habits'][h].c,b=T.habit[h],K=T.king,g=k==key()&&fighting().find(([,g])=>g.habit==h)?.[0],was=g&&G(g).over;seal(k);const{w,cr}=peck(h,k);putDay(k,{h:{[h]:w}});tally();const a=T.habit[h],up=a.l>b.l?`升到 ${a.l} 级`:'';
 return el=>{busy++;if(page!='today'||pop.open||calm)floatAt(el,up||'+'+XP.habit,up?'hit':'');Battle.comboUp();
  const done=()=>after(()=>{rage(K);if(g&&G(g).over&&!was)thenPop(()=>winPop(g));if(a.f>b.f)thenPop(()=>growPop(h))});if(pop.open)setTimeout(done,300);else Battle.feed(h,{w,cr,up,g:page=='goal'?null:g,hit:renderFoe,loot:()=>renderHead(true),done});render();Battle.sync()}}
function check(h,k,el){SND.tap();if(!dayOf(k).h?.[h]){fed(h,k)(el);return}putDay(k,{h:{[h]:null}});changed();note(`撤回了「${docs['me/habits'][h].t}」的打卡。`)}
const setMood=(k,m,el)=>{const had=dayOf(k).m!=null||dayOf(k).n,off=dayOf(k).m===m;putDay(k,{m:off?null:m});changed();SND.pop();if(!had&&!off){floatAt(el?.isConnected?el:$(`[data-do="mood:${k}:${m}"]`),'+'+XP.mood);levelUp(700)}};
const setNote=(k,n)=>{n=n.trim();const had=dayOf(k).m!=null||dayOf(k).n;if((dayOf(k).n||'')==n)return;putDay(k,{n:n||null});changed();if(!had&&n){floatAt($(`[data-note="${k}"]`),'+'+XP.mood);levelUp(700)}};

// ── 大招、强化、穿戴 ──────────────────────────────────────────
function useUlt(){if(busy)return;if(!T.ultN){SND.tap();note(`还差 ${ULT.full-T.enX} 点能量。做完事情、打卡、记心情都会涨。`);return}const t=key(),K=T.king;seal(t);const{w}=smash();putDay(t,{u:{[id()]:w}});tally();busy++;renderUlt();Battle.ult({w,part:p=>foeBar(Math.max(0,Math.round(K.left-w*p)),K.max),hit:renderFoe,done:()=>after(()=>{rage(K);note(`大招打了 ${num(w)}。`)})})}
function forge(s,el){const c=upCost(up(s));if(T.gem<c){note(`还差 ${c-T.gem} 颗强化石。小怪会掉，大事掉得多。`);return}const was=T.pow;put('me/main',{up:{[s]:up(s)+1}});SND.forge();changed();render(true);const e=$(`[data-do="forge:${s}"]`);floatAt(e,`战力 +${num(T.pow-was)}`,'up');e?.closest('li')?.animate?.([{filter:'brightness(1.5)'},{filter:'none'}],{duration:calm?0:420})}
const putOn=(s,n)=>{put('me/main',{wear:{[s]:n}});changed()};

// ── 目标 ─────────────────────────────────────────────────
const hitGoal=(g,was,el,x)=>{busy++;floatAt(el,x);render();Battle.sync();const done=()=>after(()=>{if(G(g).over&&!was)thenPop(()=>winPop(g))});page=='goal'?Battle.slap(goalOf(g).c,{hit:renderFoe,done}):setTimeout(done,calm?0:400)};
function doStep(g,s,el){const on=goalOf(g).steps[s].d,was=G(g).over;put('goals/'+g,{steps:{[s]:{d:on?null:key()}}});
 if(on){SND.tap();changed();note('这一步又没走了。');return}
 for(const p in docs)if(p.startsWith('months/'))for(const[d,v]of live(docs[p].d))for(const[n,q]of live(v.k))if(q.g==g&&q.p==s&&!q.a&&q.t){const k=p.slice(7)+'-'+d;seal(k);putDay(k,{k:{[n]:{a:clock(),w:blow(q.c??3,q.s||0,k).w}}})} // 清单里写着同一步的，也一起勾上
 clearDay(key());tally();hitGoal(g,was,el,'+'+XP.step)}
function added(g,n){const o=goalOf(g),t=key(),was=G(g).over,first=!addsOf(o).some(([,a])=>a.d==t),a=id();put('goals/'+g,{adds:{[a]:{n,d:t,o:Date.now()}}});tally();
 return el=>{hitGoal(g,was,el,first?'+'+XP.add:'记上了');note(`「${o.t}」${n>0?'记上了':'减了'} ${num(Math.abs(n))} ${unit(o)}。`,()=>{put('goals/'+g,{adds:{[a]:null}});changed()})}}
function win(g){put('goals/'+g,{won:key()});closePop();changed();Battle.cheer(40);SND.up();note(`奖杯摆进陈列馆了，再加 ${XP.win} 经验、20 颗强化石。`);levelUp(1600)}
const dueDefault=()=>{const d=new Date;return`${d.getFullYear()+(d.getMonth()>8?1:0)}-12-31`};
function addGoal(o){const g=id(),steps={};(o.steps||[]).forEach((t,i)=>steps['s'+i]={t,o:i});const same=goals().filter(([,x])=>x.c==o.c).length;
 put('goals/'+g,{t:o.t,c:+o.c,pal:same%2,kind:o.kind||(o.to?'num':'step'),o:Date.now(),made:key(),due:o.due||dueDefault(),...o.gift?{gift:o.gift}:{},...o.to?{from:+o.from||0,to:+o.to,unit:o.unit||''}:{},...o.habit?{habit:o.habit}:{},steps});return g}

// ── 习惯：按名字认领一只伙伴，认不出就挑还没用过的 ──────────────────────────
function petFor(t){const used=habits().map(([,h])=>h.i),i=PET.findIndex((p,i)=>p.re.test(t)&&!used.includes(i));return i>=0?i:[0,1,2,3,4,5,6,7].find(i=>!used.includes(i))??hash(t.length,t.charCodeAt(0)||0)*8|0}
const addHabit=(t,c,i)=>{const n='h'+id();put('me/habits',{[n]:{t,c:+c,i:i??petFor(t),o:Date.now()+(addTask.n=(addTask.n||0)+1)/1000,made:key()}});return n};

// ── 金币：收宝箱、换奖励 ─────────────────────────────────────────
function collect(){const n=jarCoins(),from=$('#jar').getBoundingClientRect(),to=$('#coins').getBoundingClientRect();SND.tap();if(!n){note(habits().length?'宝箱还是空的。伙伴醒着才捡金币，先去打个卡。':'宝箱还是空的。有了伙伴，它们会替你捡金币。');return}
 const h=Math.floor(jarHours());putDay(key(),{i:(dayOf(key()).i||0)+n});put('me/main',{seen:Date.now()});SND.open();Battle.hopAll();if(from.width&&!calm){$('#jarp').innerHTML=pic('chest:'+($('#jar').dataset.s||0)+'o',40);for(let i=0;i<Math.min(12,3+n/4);i++)setTimeout(()=>fly(from,to.left+to.width/2,to.top+to.height/2,pic('ic:coin',22)).then(()=>SND.ding()),i*45);setTimeout(()=>{delete $('#jar').dataset.s;Battle.sync()},1100)}changed();note(h?`这 ${h} 小时，伙伴替你捡了 ${n} 个金币。`:`收下 ${n} 个金币。`)}
function buy(r){const o=shopDoc().rewards[r];if(T.coins<o.p)return;const b=id();put('me/shop',{buys:{[b]:{t:o.t,p:o.p,d:key()}}});changed();SND.open();
 openPop(`${ribbon('换到了')}${shine(pic('ic:'+iconOf(o.t),96))}<h2 class="u">${esc(o.t)}</h2><p>花了 ${num(o.p)} 个金币，是你自己挣的。去吧。</p><div class="two"><button type="button" class="plain" data-do="unbuy:${b}">撤回</button><button type="button" class="big x">这就去</button></div>`,'win')}
const ICONS=[[/茶|咖啡|奶茶|喝|饮/,'tea'],[/电影|剧|演出|票|展/,'film'],[/吃|餐|饭|火锅|烧烤|蛋糕/,'bowl'],[/书/,'c1'],[/旅|玩|出去|走走|逛|酒店/,'trip'],[/睡|觉|躺|休息|泡澡|按摩/,'rest']],iconOf=t=>ICONS.find(([r])=>r.test(t))?.[1]||'gift';

// ── 升级、过关、打倒魔王、变样、打赢目标 ────────────────────────────────
const ribbon=t=>`<h2 class="ribbon"><span>${t}</span></h2>`,RAY={};
// 背后转的光：一格一格画两张，来回换。颜色跟着稀有度
const rays=col=>RAY[col]||=(()=>{const n=168,[e,c]=board(n*2,n);c.fillStyle=col;for(let f=0;f<2;f++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x-n/2+.5,v=y-n/2+.5,r=Math.hypot(u,v)/(n/2);if(r<1&&(Math.atan2(v,u)/Math.PI*9+f+18)%2<1&&BAY[(y&3)*4+(x&3)]>(r-.5)/.5)c.fillRect(x+f*n,y,1,1)}return`url(${e.toDataURL()})`})();
const shine=(html,cls='r3')=>`<div class="shine ${cls}"><i style="background-image:${rays({r0:'#ddd3e7',r1:'#b5dcfb',r2:'#dcc2fb'}[cls]||'#ffe08a')}"></i><div>${html}</div></div>`;
let lvT=0;
function levelUp(ms=0){clearTimeout(lvT);lvT=setTimeout(()=>{if(busy||pop.open||talk.open){if(busy)levelUp(400);return}
 const K=Object.values(T.kings||{}).find(k=>k.r>(docs['months/'+k.m]?.b?.s||0));if(K&&mode!='wait'){crownPop(K);return} // 打倒了魔王，还没领东西
 if(isleUp())return;const m=main(),l=m.lv||1,owe=l-1-live(m.gear).length-(m.bonus||0)/100; // 上次箱子没开就关了页面，接着开
 if(owe<=0){if(T.lv.l<=l)return;put('me/main',{lv:l+1})}SND.up();levelPop(main().lv)},calm?0:ms)}
const stars3=n=>`<div class="stars3" role="img" aria-label="${n} 颗星">${[0,1,2].map(i=>`<span class="${i<n?'on':''}" style="--i:${i}">${pic('ic:star',i==1?96:60)}</span>`).join('')}</div>`;
// 一天的事都做完：过关
function clearPop(k){const o=T.day[k],L=tasksOf(k),H=live(dayOf(k).h).length,w=sum(L.map(([,q])=>q.w||0))+sum(live(dayOf(k).h).map(([,w])=>w>1?w:0))+sum(live(dayOf(k).u).map(([,w])=>w));SND.win();Battle.cheer(20);
 openPop(`${ribbon(`${+k.slice(5,7)}-${+k.slice(8)} 过关`)}${stars3(starsOf(k))}<ul class="foes">${L.slice(0,8).map(([,q])=>`<li>${faceOf(q.c??3,q.s,'hurt')}</li>`).join('')}</ul><dl class="tally"><div><dt>打倒小怪</dt><dd>${L.length} 只</dd></div>${H?`<div><dt>伙伴出手</dt><dd>${H} 次</dd></div>`:''}<div><dt>一共打了</dt><dd>${num(w)}</dd></div><div><dt>得了</dt><dd>${pic('ic:star',22)}${o.x} ${pic('ic:gem',22)}${sum(L.map(([,q])=>SIZE[q.s].g))+3}</dd></div></dl><p class="soft">全做完，多给了 ${XP.clear} 经验、3 颗强化石。</p><div class="two"><button type="button" class="big x">收下</button></div>`,'win')}
// 打倒了这个月的魔王
function crownPop(K){const Q=KING[K.i],s=docs['months/'+K.m]?.b?.s||0,n=K.r-s,g=SPOIL[K.i],first=!s;SND.win();want('king'+two(K.i),`arm_${LOOK[g]}`);
 openPop(`${ribbon(`打倒了${Q.n}`)}<div class="arena" style="${landCss(K.i)}">${pic('king:'+K.i,112,'dizzy')}</div><p class="quote">${Q.end}</p>${first?`<div class="card4 r3"><span class="frame">${pic('gear:'+g,48)}</span><span><small>抢到它的武器</small><b>${g}</b><em>传说，攻击 +${SLOT.hold.base[3]}%</em></span></div>`:''}<p class="gain">${pic('ic:coin',30)}+${PRIZE.coins*n} ${pic('ic:gem',30)}+${(PRIZE.win+PRIZE.gems)*n}</p><p class="soft">${K.m==monOf(key())?'它换了更厚的盔甲，又爬起来了。再打倒，再给一份。':`${+K.m.slice(5)} 月的魔王，倒了。`}</p><div class="two"><button type="button" class="big" data-do="crown:${K.m}">收下</button></div>`,'must win')}
function levelPop(l){const t=TITLE.find(x=>x[0]==l),i=HOUSE.findIndex(h=>h.l==l),left=GEAR.filter(g=>!g[3]&&!main().gear?.[g[0]]).length;
 openPop(`${ribbon(`升到 ${l} 级`)}${i>0?`<div class="swap">${pic('home:'+(i-1),54)}${RIGHT}${pic('home:'+i,136)}</div><p>${HOUSE[i-1].n}换成${HOUSE[i].n}了。</p>`:shine(pic('kid',160,'happy'))}${t?`<p>从今天起，你是<b class="em">${t[1]}</b>。</p>`:''}<p class="gain">${pic('ic:sword',30)}战力 ${num(T.pow)}</p>${left?`<button type="button" class="chest" data-do="chest" aria-label="打开宝箱">${pic('chest:1',84)}</button><p>点一下箱子，里面有一件装备。</p>`:`<p>箱子都开完了，这次给 100 个金币。</p><div class="two"><button type="button" class="big" data-do="bonus">收下</button></div>`}`,'must win')}
const gearSay=g=>`${SLOT[g[1]].a} +${SLOT[g[1]].base[g[2]]}%`;
async function unbox(el){const free=GEAR.filter(g=>!g[3]&&!main().gear?.[g[0]]),has=[0,1,2,3].filter(r=>free.some(g=>g[2]==r));if(!has.length){closePop();return}el.disabled=true;let q=Math.random()*sum(has.map(r=>ODDS[r]));const r=has.find(r=>(q-=ODDS[r])<0)??has[0],g=pick(free.filter(g=>g[2]==r)),j=GEAR.indexOf(g);put('me/main',{gear:{[g[0]]:1}});tally();want('gear',sheetOf(nameOf('gear:'+g[0])));
 if(!calm){el.classList.add('go');SND.shake();await wait(620)}el.innerHTML=pic('chest:1o',84);SND.open();await wait(calm?0:380);const d=powIf(g[1],g[0]),on=worn()[g[1]];
 openPop(`${ribbon(RARE[r]+SLOT[g[1]].n)}${shine(pic('gear:'+g[0],96),'r'+r)}<h2>${g[0]}</h2><p>${gearSay(g)}</p><p class="soft">收着也有用：每多一件，攻击多 0.5%。</p>${d?`<p class="gain ${d>0?'plus':'less'}">换上以后，战力 ${d>0?'+':'−'}${num(Math.abs(d))}</p>`:''}<div class="two"><button type="button" class="${d<0?'big':'plain'} x">先收着</button><button type="button" class="${d<0?'plain':'big'}" data-do="puton:${j}">${{hat:'戴上',hold:'拿着',back:'背上'}[g[1]]}</button></div>`,'win');renderHead(true);render()}
function growPop(h){const o=docs['me/habits'][h],a=T.habit[h],P=PET[o.i];if(!a.f)return;SND.win();openPop(`${ribbon('伙伴变样了')}<div class="swap">${pic(`pet:${o.i}:${a.f-1}`,62)}${RIGHT}${pic(`pet:${o.i}:${a.f}`,172,'happy')}</div><h2>${P.f[a.f-1]}长成${P.f[a.f]}了</h2><p>${P.up[a.f-1]}</p><p class="soft">「${esc(o.t)}」打了 ${a.n} 次卡。</p><div class="two"><button type="button" class="big x">真好</button></div>`,'win')}
// 小岛：做完事情以后，看看哪栋房子长高了、哪条路亮了。told 是已经说过的，撤回又重做不再说一遍
let told=null;
const isleNow=()=>({m:mode,l:T.area.map(a=>a.l),t:TIE.map((_,i)=>tieLv(i))}),hush=()=>{const n=isleNow(),o=told?.m==mode?told:n;told={m:mode,l:n.l.map((l,i)=>Math.max(l,o.l[i])),t:n.t.map((l,i)=>Math.max(l,o.t[i]))}};
function isleUp(){
 if(told?.m!=mode){hush();return false}const n=isleNow(),up_=n.l.flatMap((l,i)=>l>told.l[i]?[[i,told.l[i]]]:[]),big=up_.filter(([i,was])=>form(n.l[i])>form(was)),j=n.t.findIndex((l,i)=>l>told.t[i]);
 if(up_.length){for(const[i]of up_)told.l[i]=n.l[i];if(big.length){builtPop(big);return true} // 只长一级，场上说一声；盖好了、盖大了，弹出来看
  const[i]=up_.at(-1),c=CAT[i],t=`${c.p}升到 ${n.l[i]} 级`,s=`${c.k}的伤害 +${pct(skill(i)-1)}`;SND.up();if(page=='today')Battle.shout(t,s,1.7,'#ffe27a');else note(`${t}，${s}。`);levelUp(1800);return true}
 if(j>=0){told.t[j]=n.t[j];litPop(j);return true}return false}
const toIsle=()=>`<div class="two">${btn('shut','好')}${btn('go:isle','去岛上看看','big')}</div>`;
// 房子盖好了、盖大了：招式跟着升一式，再说说旁边那条路还差什么。几栋赶在一起，并成一个窗。L 里是 [哪栋, 原来几级]
function builtPop(L){SND.win();Battle.cheer(16);const l=i=>T.area[i].l,sk=i=>`${CAT[i].k} ${FORMN[form(l(i))]}`;
 if(L.length>1){openPop(`${ribbon(`盖起 ${L.length} 栋房子`)}<ul class="builts">${L.map(([i])=>`<li>${pic(`place:${i}:${l(i)}`,112)}<b>${CAT[i].p}</b><small>${sk(i)}</small></li>`).join('')}</ul><p>做哪类事，就长哪栋，招式也跟着变强。</p>${toIsle()}`,'win');return}
 const[[i,was]]=L,c=CAT[i],r=TIE.map((t,j)=>[t,j]).filter(([t,j])=>(t.a==i||t.b==i)&&tieLv(j)<TIES.length).sort((a,b)=>tieLv(a[1])-tieLv(b[1]))[0];
 openPop(`${ribbon(`${c.p}${form(l(i))>1?'盖大了':'盖好了'}`)}<div class="swap">${pic(`place:${i}:${was}`,54)}${RIGHT}${pic(`place:${i}:${l(i)}`,112)}</div><p>${form(l(i))>1?`「${c.n}」的事一件一件做，它长到 ${l(i)} 级了。`:`做了「${c.n}」的事，岛上就盖起了它。接着做，它还会长高。`}</p><div class="card4 r2"><span class="frame">${pic('skill:'+i,48)}</span><span><small>招式跟着升</small><b>${sk(i)}</b><em>伤害 +${pct(skill(i)-1)}</em></span></div>${r?`<p class="soft">旁边那条路「${r[0].n}」，${tieLv(r[1])?'下一档要':'点亮要'}${tieGap(r[1])}。</p>`:''}${toIsle()}`,'win')}
// 挨着的两栋都够高，中间的路亮了
function litPop(j){const t=TIE[j],l=tieLv(j);SND.win();Battle.cheer(24);
 openPop(`${ribbon(l>1?`羁绊升到 ${l} 档`:'路亮了')}<div class="pair big0 lit0">${pic(`place:${t.a}:${T.area[t.a].l}`,112)}<i class="knot on">${pic('ic:'+t.ic,48)}</i>${pic(`place:${t.b}:${T.area[t.b].l}`,112)}</div><h2>${t.n}</h2><p>${CAT[t.a].p}和${CAT[t.b].p}都到 ${TIES[l-1]} 级，${l>1?'中间的路更亮了':'中间的路亮起来了'}。</p><p class="gain">${t.t(t.v[l-1])}</p>${toIsle()}`,'win')}
function winPop(g){const o=goalOf(g);if(!o?.t||o.won)return;const b=bossOf(o);SND.win();openPop(`${ribbon(`${b.n}认输了`)}${shine(pic(`boss:${o.c}:${o.pal||0}`,214,'dizzy'),'r3')}<h2 class="u">${esc(o.t)}</h2><p>你做到了。</p>${o.gift?`<p>说好的奖励：<b class="em">${esc(o.gift)}</b></p>`:''}<p class="gain">${pic('ic:star',30)}+${XP.win} ${pic('ic:gem',30)}+20</p><div class="two"><button type="button" class="big" data-do="win:${g}">收下奖杯</button></div>`,'win')}
