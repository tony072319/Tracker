'use strict';
// 你能做的事：做完、撤回、打卡、记心情、打目标、换奖励、升级。
// 每件事分两截：先改存档，再把画面演出来。演到一半关掉页面，记的东西也不会丢。

let page='today',goalId=null,view=key(),busy=0; // view：「今天」这一页正看着哪天；busy：几段画面还在演
const wear=()=>({hat:'',hold:'木剑',...Object.fromEntries(live(main().wear))});
function changed(){tally();render();Yard.sync()}
const after=fn=>setTimeout(()=>{busy=Math.max(0,busy-1);fn?.();render();levelUp(500)},0);

// ── 一件事 ────────────────────────────────────────────────
const addTask=(k,o)=>{const n=id();putDay(k,{k:{[n]:{t:o.t,c:o.c??3,s:o.s??0,o:Date.now()+(addTask.n=(addTask.n||0)+1)/1000,...o.a?{a:o.a}:{},...o.g?{g:o.g}:{},...o.p?{p:o.p}:{}}}});return n};
// 从一天里拿走。过去的日子留个空位，日历上还数得出那天一共几件
const away=(k,n)=>putDay(k,{k:{[n]:k<key()?{t:null,mv:1}:null}});
// 一天的事（三件起）都做完，记一个 f，多给一份。后来又加了新的，也不收回
const clearDay=k=>{const L=live(dayOf(k).k);if(dayOf(k).f||L.length<3||!L.every(([,q])=>q.a))return false;putDay(k,{f:1});return true};
// 做完一件：先存，返回怎么演。stay：就记在那天，不挪到今天
function did(k,n,stay){
 const q=dayOf(k).k[n],t=key(),moved=!stay&&page=='today'&&view==t&&k!=t||k>t,d=moved?t:k;let m=n; // 前几天剩下的、提前做的，都算今天做的
 if(moved){away(k,n);m=addTask(t,{...q,a:clock()})}else putDay(k,{k:{[n]:{a:k==t?clock():'补'}}});
 const g=goalOf(q.g),step=g?.steps?.[q.p]&&!g.steps[q.p].d&&!g.won?q.g:null;if(step)put('goals/'+step,{steps:{[q.p]:{d:t}}});
 const all=clearDay(d);tally();
 return el=>{busy++;if(calm||page!='today')floatAt(el,'+'+SIZE[q.s].x);
  Yard.strike(m,q,step,()=>after(()=>{if(all){Yard.cheer();SND.open();note(`${d==t?'今天':'那天'}的都做完了，再加 ${XP.clear}。`)}if(step&&G(step).over)thenPop(()=>winPop(step))}));render();Yard.sync()}}
function finish(k,n,el){
 const q=dayOf(k).k?.[n];if(!q?.t)return;SND.tap();if(!q.a){did(k,n)(el);return}
 const g=goalOf(q.g);putDay(k,{k:{[n]:{a:null}},...dayOf(k).f?{f:null}:{}});if(g?.steps?.[q.p]?.d&&!g.won)put('goals/'+q.g,{steps:{[q.p]:{d:null}}});changed();note(`「${q.t}」又没做完了。`)}
const dropTask=(k,n)=>{const q=clone(dayOf(k).k[n]);away(k,n);const all=k==key()&&!q.a&&clearDay(k);changed();note(`删掉了「${q.t}」。${all?`剩下的都做完了，再加 ${XP.clear}。`:''}`,()=>{putDay(k,{k:{[n]:{...q,mv:null}},...all?{f:null}:{}});changed()})};

// ── 打卡 ─────────────────────────────────────────────────
function fed(h,k){
 const c=docs['me/habits'][h].c,b=T.habit[h],g=k==key()&&fighting().find(([,g])=>g.habit==h)?.[0],was=g&&G(g).over;putDay(k,{h:{[h]:1}});tally();const a=T.habit[h],up=a.l>b.l?`升到 ${a.l} 级`:'';
 return el=>{const quiet=page!='today'||calm||pop.open;if(page!='today'||pop.open)floatAt(el,up||'+'+XP.habit,up?'hit':'');busy++;render();Yard.sync();Yard.feed(h,quiet?null:el,up);
  setTimeout(()=>{const next=()=>after(()=>{if(g&&G(g).over&&!was)thenPop(()=>winPop(g));if(a.f>b.f)thenPop(()=>growPop(h))});if(g&&!pop.open)Yard.slap(g,c,next,.9);else next()},calm?0:a.f>b.f?1500:900)}}
function check(h,k,el){SND.tap();if(!dayOf(k).h?.[h]){fed(h,k)(el);return}putDay(k,{h:{[h]:null}});changed();note(`撤回了「${docs['me/habits'][h].t}」的打卡。`)}
const setMood=(k,m,el)=>{const had=dayOf(k).m!=null||dayOf(k).n,off=dayOf(k).m===m;putDay(k,{m:off?null:m});changed();SND.pop();if(!had&&!off){floatAt(el?.isConnected?el:$(`[data-do="mood:${k}:${m}"]`),'+'+XP.mood);levelUp(700)}};
const setNote=(k,n)=>{n=n.trim();const had=dayOf(k).m!=null||dayOf(k).n;if((dayOf(k).n||'')==n)return;putDay(k,{n:n||null});changed();if(!had&&n){floatAt($(`[data-note="${k}"]`),'+'+XP.mood);levelUp(700)}};

// ── 目标 ─────────────────────────────────────────────────
const hitGoal=(g,was,el,x)=>{busy++;floatAt(el,x);render();Yard.sync();Yard.slap(g,goalOf(g).c,()=>after(()=>{if(G(g).over&&!was)thenPop(()=>winPop(g))}))};
function doStep(g,s,el){const on=goalOf(g).steps[s].d,was=G(g).over;put('goals/'+g,{steps:{[s]:{d:on?null:key()}}});
 if(on){SND.tap();changed();note('这一步又没走了。');return}
 for(const p in docs)if(p.startsWith('months/'))for(const[d,v]of live(docs[p].d))for(const[n,q]of live(v.k))if(q.g==g&&q.p==s&&!q.a&&q.t)putDay(p.slice(7)+'-'+d,{k:{[n]:{a:clock()}}}); // 清单里写着同一步的，也一起勾上
 clearDay(key());tally();hitGoal(g,was,el,'+'+XP.step)}
function added(g,n){const o=goalOf(g),t=key(),was=G(g).over,first=!addsOf(o).some(([,a])=>a.d==t),a=id();put('goals/'+g,{adds:{[a]:{n,d:t,o:Date.now()}}});tally();
 return el=>{hitGoal(g,was,el,first?'+'+XP.add:'记上了');note(`「${o.t}」${n>0?'记上了':'减了'} ${num(Math.abs(n))} ${unit(o)}。`,()=>{put('goals/'+g,{adds:{[a]:null}});changed()})}}
function win(g){put('goals/'+g,{won:key()});closePop();changed();Yard.cheer(40);SND.up();note(`奖杯摆进陈列馆了，再加 ${XP.win}。`);levelUp(1600)}
const dueDefault=()=>{const d=new Date;return`${d.getFullYear()+(d.getMonth()>8?1:0)}-12-31`};
function addGoal(o){const g=id(),steps={};(o.steps||[]).forEach((t,i)=>steps['s'+i]={t,o:i});const same=goals().filter(([,x])=>x.c==o.c).length;
 put('goals/'+g,{t:o.t,c:+o.c,pal:same%2,kind:o.kind||(o.to?'num':'step'),o:Date.now(),made:key(),due:o.due||dueDefault(),...o.gift?{gift:o.gift}:{},...o.to?{from:+o.from||0,to:+o.to,unit:o.unit||''}:{},...o.habit?{habit:o.habit}:{},steps});return g}

// ── 习惯：按名字认领一只伙伴，认不出就挑还没用过的 ──────────────────────────
function petFor(t){const used=habits().map(([,h])=>h.i),i=PET.findIndex((p,i)=>p.re.test(t)&&!used.includes(i));return i>=0?i:[0,1,2,3,4,5,6,7].find(i=>!used.includes(i))??hash(t.length,t.charCodeAt(0)||0)*8|0}
const addHabit=(t,c,i)=>{const n='h'+id();put('me/habits',{[n]:{t,c:+c,i:i??petFor(t),o:Date.now()+(addTask.n=(addTask.n||0)+1)/1000,made:key()}});return n};

// ── 金币：收罐子、换奖励 ─────────────────────────────────────────
function collect(){const n=jarCoins();SND.tap();if(!n){note(habits().length?'罐子是空的。伙伴醒着才捡，先去打个卡。':'罐子是空的。有了伙伴，它们会替你捡金币。');return}
 const h=Math.floor(jarHours());putDay(key(),{i:(dayOf(key()).i||0)+n});put('me/main',{seen:Date.now()});SND.coin();Yard.rain(Math.min(14,4+n/3));Yard.hopAll();changed();note(h?`这 ${h} 小时，伙伴替你捡了 ${n} 个金币。`:`收下 ${n} 个金币。`)}
function buy(r){const o=shopDoc().rewards[r];if(T.coins<o.p)return;const b=id();put('me/shop',{buys:{[b]:{t:o.t,p:o.p,d:key()}}});changed();SND.open();
 openPop(`<h2>${esc(o.t)}</h2><div class="loot r2">${pic('ic:'+iconOf(o.t),120)}</div><p>花了 ${num(o.p)} 个金币，是你自己挣的。去吧。</p><div class="two"><button type="button" class="plain" data-do="unbuy:${b}">撤回</button><button type="button" class="big x">这就去</button></div>`)}
const ICONS=[[/茶|咖啡|奶茶|喝|饮/,'tea'],[/电影|剧|演出|票|展/,'film'],[/吃|餐|饭|火锅|烧烤|蛋糕/,'bowl'],[/书/,'book'],[/旅|玩|出去|走走|逛|酒店/,'trip'],[/睡|觉|躺|休息|泡澡|按摩/,'rest']],iconOf=t=>ICONS.find(([r])=>r.test(t))?.[1]||'gift';

// ── 升级、变样、打赢 ──────────────────────────────────────────
let lvT=0;
function levelUp(ms=0){clearTimeout(lvT);lvT=setTimeout(()=>{if(busy||pop.open||talk.open){if(busy)levelUp(400);return}
 const m=main(),l=m.lv||1,owe=l-1-live(m.gear).length-(m.bonus||0)/100; // 上次箱子没开就关了页面，接着开
 if(owe<=0){if(T.lv.l<=l)return;put('me/main',{lv:l+1})}SND.up();levelPop(main().lv)},calm?0:ms)}
function levelPop(l){const t=TITLE.find(x=>x[0]==l),i=HOUSE.findIndex(h=>h.l==l),left=GEAR.filter(g=>!main().gear?.[g[0]]).length;
 openPop(`<h2>升到 ${l} 级</h2>${t?`<p>称号换成「${t[1]}」。</p>`:''}${i>0?`<div class="swap">${pic('house:'+(i-1),56)}${pic('house:'+i,110)}</div><p>${HOUSE[i-1].n}换成${HOUSE[i].n}了。</p>`:''}${left?`<button type="button" class="chest" data-do="chest" aria-label="打开宝箱">${pic('chest:shut',150)}</button><p>点一下箱子。</p>`:`<div class="loot">${pic('kid:'+suit(),150,'happy')}</div><p>箱子都开完了，这次给 100 个金币。</p><div class="two"><button type="button" class="big" data-do="bonus">收下</button></div>`}`,'must')}
function unbox(){const free=GEAR.map((g,i)=>i).filter(i=>!main().gear?.[GEAR[i][0]]),has=[0,1,2].filter(r=>free.some(i=>GEAR[i][2]==r));if(!has.length){closePop();return}let q=Math.random()*has.reduce((s,r)=>s+ODDS[r],0);const r=has.find(r=>(q-=ODDS[r])<0)??has[0],i=pick(free.filter(i=>GEAR[i][2]==r)),g=GEAR[i];put('me/main',{gear:{[g[0]]:1}});SND.open();const w={...wear(),[g[1]]:g[0]};
 openPop(`<h2>${g[0]}</h2><p>${RARE[r]}的，放进衣柜了。</p><div class="loot r${r}">${pic(`kid:${w.hat||''}+${w.hold||''}`,190,'happy')}</div><div class="two"><button type="button" class="plain x">先收着</button><button type="button" class="big" data-do="puton:${i}">${g[1]=='hat'?'戴上':'拿着'}</button></div>`)}
const suit=()=>`${wear().hat||''}+${wear().hold||''}`;
function growPop(h){const o=docs['me/habits'][h],a=T.habit[h],P=PET[o.i];if(!a.f)return;SND.up();openPop(`<h2>${P.f[a.f-1]}长成${P.f[a.f]}了</h2><div class="swap">${pic(`pet:${o.i}:${a.f-1}`,76)}${pic(`pet:${o.i}:${a.f}`,176,'happy')}</div><p>${P.up[a.f-1]}</p><p class="soft">「${esc(o.t)}」打了 ${a.n} 次卡。</p><div class="two"><button type="button" class="big x">真好</button></div>`)}
function winPop(g){const o=goalOf(g);if(!o?.t||o.won)return;const b=bossOf(o);openPop(`<h2>${b.n}认输了</h2><div class="loot r2">${pic(`boss:${o.c}:${o.pal||0}`,190,'dizzy')}</div><p><b class="em">${esc(o.t)}</b>，你做到了。</p>${o.gift?`<p>说好的奖励：${esc(o.gift)}。</p>`:''}<div class="two"><button type="button" class="big" data-do="win:${g}">收下奖杯</button></div>`)}
