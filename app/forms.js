'use strict';
// 弹出来的小窗：一件事、一个习惯、一个目标、一步、一个奖励、换角色、开始自己的、抄一份走。改东西的小窗，关掉就算存。

const foot=(ok,more='')=>`<div class="two">${more}<button class="big">${ok}</button></div>`,del=(act,t='删掉')=>btn(act,t,'plain red');
const when=(e,w,d)=>e=='w'?{w}:e=='m'?{d}:{};
const changedBy=(old,patch)=>!same(merge(old||{},patch),old||{}); // 真的改了才存

// ── 一件事 ────────────────────────────────────────────────
const stepLi=(s,x)=>`<li data-s="${s}"><button type="button" class="ck" data-do="stick" aria-pressed="${!!x.d}" aria-label="这一步做完了">${gl('check',18)}</button><input value="${esc(x.t)}" maxlength="60" aria-label="步骤" autocomplete="off"><button type="button" class="ib sm" data-do="srm" aria-label="去掉这一步">${gl('x',20)}</button></li>`;
function goalSel(g,p){const L=[['','不算']],on=g?g+(p?'/'+p:''):'';for(const[n,o]of going()){L.push([n,o.t]);for(const[s,x]of stepsOf(o))if(!x.d||n==g&&s==p)L.push([n+'/'+s,'　'+x.t])}if(on&&!L.some(([v])=>v==on)&&goalOf(g)?.t)L.push([on,goalOf(g).t]);return pickSel('g',L,on)}
function taskPop(k,n,pre={}){
 const q=n?taskOf(k,n):{s:0,...pre};if(!q)return;const R=q.r?ruleOf(n):null,dow=String(dateOf(k).getDay()),e=R?R.e:'';
 openPop(`${head(n?'这件事':'加一件事')}<form ${n?'':'data-new="1"'}>
 ${field('做什么',input('t',q.t,'maxlength="80" placeholder="比如：交报告"'))}
 <div class="duo">${R?'':field('哪天',input('day',k,'type="date"'))}${field('几点',input('tm',q.tm,'type="time"'))}</div>
 ${field('重复',chips('e',[...R?[]:[['','不重复']],['d','每天'],['w','每周'],['m','每月']],e)+`<div class="if-w">${wdChips(R?.w||dow)}</div><p class="soft if-m">每月 ${R?.d||+k.slice(8)} 号，那个月没有这天就放在月底。</p>`)}
 ${field('分类',catChips(q.c))}${field('多大',sizeChips(q.s||0))}
 ${field('步骤',`<ul class="stp">${stepsOf(q).map(([s,x])=>stepLi(s,x)).join('')}</ul><div class="add"><input name="more" placeholder="加一步" maxlength="60" aria-label="加一步" autocomplete="off" enterkeyhint="done"><button type="button" class="ab" data-do="sadd" aria-label="加上">${gl('plus',22)}</button></div>`)}
 ${field('备注',`<textarea name="n" rows="2" maxlength="1000" placeholder="地址、电话、要带什么">${esc(q.n||'')}</textarea>`)}
 ${going().length||q.g?field('算在哪个目标里',goalSel(q.g,q.p)):''}
 <label class="tick"><input type="checkbox" name="im" ${q.im?'checked':''}><span>${gl('check',18)}</span>重要，排在最前面</label>
 ${n?R?foot('好了',del(`drop:${k}:${n}`,'这次跳过')+del(`endrule:${k}:${n}`,'以后都不做')):foot('好了',del(`drop:${k}:${n}`)):foot('加上')}</form>`,'form',n?()=>saveTask(k,n,q,R):null);
 const f=form();if(!n){f._ok=()=>{const v=readTask(k);if(!v.o.t){f.elements.t.focus();note('要做什么？写几个字。');return true}addTask(v.day,{...v.o,steps:v.steps,e:v.e,w:v.w,d:v.d});dropPop();changed();SND.done();note(v.day==view?'加好了。':`放到${near(v.day)||md(v.day)}了。`)};f.elements.t.focus()}}
function readTask(k){const f=form(),v=vals(),[g,p]=(v.g||'').split('/'),steps={},day=isDay(v.day||'')?v.day:k;
 f.querySelectorAll('.stp li').forEach((li,i)=>{const t=li.querySelector('input').value.trim();if(t)steps[li.dataset.s]={t,o:i,...li.querySelector('.ck').getAttribute('aria-pressed')=='true'?{d:1}:{}}});if(v.more.trim())steps['s'+id()]={t:v.more.trim(),o:f.querySelectorAll('.stp li').length};
 const t=v.t.trim();return{day,e:v.e||'',w:v.w||String(dateOf(day).getDay()),d:+day.slice(8),steps,o:{t,n:v.n.trim()||null,tm:v.tm||null,c:+(v.c??catOf(t)),s:+v.s,im:v.im?1:null,g:g||null,p:p||null}}}
function saveTask(k,n,q,R){
 const v=readTask(k),o=v.o,gone=Object.fromEntries(live(q.steps).filter(([s])=>!v.steps[s]).map(([s])=>[s,null])),tick=Object.fromEntries(Object.entries(v.steps).filter(([s,x])=>!!x.d!=!!q.steps?.[s]?.d).map(([s,x])=>[s,{d:x.d||null}]));o.t||=q.t;
 const bare={...Object.fromEntries(Object.entries(v.steps).map(([s,x])=>[s,{t:x.t,o:x.o}])),...gone};
 if(R){ // 重复的：改规则。改了哪几天做，就从今天起换一份新的，以前的不动
  if(Object.keys(tick).length)putDay(k,{k:{[n]:{r:1,steps:tick}}});
  const d=R.d||v.d,moved=v.e!=R.e||v.e=='w'&&v.w!=R.w,cut=k<key()?key():q.a?shift(k,1):k;
  if(moved&&R.from<cut)put('me/repeats',{[n]:{till:shift(cut,-1)},[id()]:{...filled({...o}),o:R.o,steps:filled(bare),e:v.e,...when(v.e,v.w,d),from:cut}});
  else{const r={...o,steps:bare,e:v.e,...when(v.e,v.w,d)};if(changedBy(R,r))put('me/repeats',{[n]:r})}
  changed();return}
 if(v.e){put('me/repeats',{[n]:{...filled(o),o:q.o||order(),steps:filled(bare),e:v.e,...when(v.e,v.w,v.d),from:v.day}});putDay(k,{k:{[n]:q.a?{r:1,t:o.t}:null}});if(Object.keys(v.steps).length&&!q.a)putDay(v.day,{k:{[n]:{r:1,steps:Object.fromEntries(live(v.steps).map(([s,x])=>[s,{d:x.d||null}]))}}});changed();note('改成重复的了。');return}
 const was=dayOf(k).k?.[n],x={...o,steps:{...Object.fromEntries(Object.entries(v.steps).map(([s,y])=>[s,{t:y.t,o:y.o,d:y.d||null}])),...gone}};if(was&&changedBy(was,x))putDay(k,{k:{[n]:x}});
 if(v.day!=k&&was){moveTask(k,n,v.day);note(`挪到${near(v.day)||md(v.day)}了。`)}changed()}

// ── 一个习惯 ───────────────────────────────────────────────
const ICN=['boots','potion','c1','feather','lamp','bread','tea','watch','heart','c4','c2','key','sword','helm','gem','dice'];
function habitPop(n){
 const h=n?docs['me/habits'][n]:{e:'d',n:1},x=n&&T.habit[n],k=view<key()?view:key(),s=n&&hitOf(n,k);
 openPop(`${head(n?'这个习惯':'加一个习惯')}<form ${n?'':'data-new="1"'}>
 ${n?`<div class="hinfo"><p>打了 <b>${x.n}</b> 次，连续 <b>${x.run}</b> ${x.unit}，最长 <b>${x.best}</b> ${x.unit}</p>${h.n>1?`<div class="pm"><span>${near(k)||md(k)}</span>${icon(`hadd:${n}:${k}:-1`,'minus','减一下')}<b>${s.c}/${s.n}</b>${icon(`hadd:${n}:${k}:1`,'plus','加一下')}</div>`:''}<i class="cells five" role="img" aria-label="最近五周">${range(shift(monday(key()),-28),shift(monday(key()),6)).map(d=>`<i class="${x.days.has(d)?'on':d>key()||d<(h.made||'')||!due(h,d)?'off':''}"></i>`).join('')}</i></div>`:''}
 ${field('叫什么',input('t',h.t,'maxlength="20" placeholder="比如：看书"'))}
 ${field('多久一次',chips('e',[['d','每天'],['w','每周几'],['n','一周几次']],h.e||'d')+`<div class="if-w">${wdChips(h.w||'12345')}</div><div class="if-n">${chips('x',[1,2,3,4,5,6].map(i=>[i,i+' 次']),h.x||3)}</div>`)}
 ${field('一天几下算做到',`<div class="n3">${input('n',h.n||1,'inputmode="numeric" maxlength="2" aria-label="一天几下"')}${input('u',h.u,'maxlength="4" placeholder="次、杯、组" aria-label="单位"')}</div>`)}
 ${field('分类',catChips(h.c))}${field('图标',chips('ic',ICN.map(i=>[i,ic(i,30)]),h.ic||habitIc({t:h.t||'',c:h.c??0}),'icons'))}
 ${n?foot('好了',btn('unhabit:'+n,'不做了','plain red')):foot('加上')}</form>`,'form',n?()=>{const v=readHabit();v.t||=h.t;if(changedBy(h,v)){put('me/habits',{[n]:v});changed()}}:null);
 const f=form();if(!n){f._ok=()=>{const{t,c,...o}=readHabit();if(!t){f.elements.t.focus();note('起个名字。');return true}addHabit(t,c,filled(o));dropPop();changed();SND.done();note(`「${t}」加好了。`)};f.elements.t.focus()}}
function readHabit(){const v=vals(),t=v.t.trim(),c=+(v.c??catOf(t)),i=v.ic;return{t,c,e:v.e=='d'?null:v.e,w:v.e=='w'?v.w||'12345':null,x:v.e=='n'?+v.x:null,n:clamp(Math.round(+v.n)||1,1,99)>1?clamp(Math.round(+v.n),1,99):null,u:v.u.trim()||null,ic:i&&i!=habitIc({t,c})?i:null}}
function addHit(h,k,by){const s=hitOf(h,k),c=clamp(s.c+by,0,99),was=s.on,on=c>=s.n;putDay(k,{hc:{[h]:c||null},h:{[h]:on?1:null}});changed();const b=pop.querySelector('.pm b');if(b)b.textContent=`${c}/${s.n}`;if(on&&!was)SND.done();else SND.tap()}

// ── 一个目标，和里面的一步 ────────────────────────────────────────
function goalPop(n){
 const g=n?goalOf(n):{kind:'step',due:dueDefault()},H=habits(),kind=g.habit?'habit':g.kind||'step';
 openPop(`${head(n?'改目标':'新目标')}<form ${n?'':'data-new="1"'}>
 ${field('想做成什么',input('t',g.t,'maxlength="40" placeholder="比如：读完二十本书"'))}
 ${field('分类',catChips(g.c))}${field('什么时候之前',input('due',g.due,'type="date"'))}
 ${field('怎么知道走到哪了',chips('kind',[['step','分成几步'],['num','记数字'],...H.length?[['habit','数打卡']]:[]],kind))}
 ${n?'':`<div class="if-step">${field('先写几步，一行一步',`<textarea name="steps" rows="3" maxlength="600" placeholder="可以先空着，以后再加"></textarea>${btn('splitform','让 Claude 帮我分几步','mini')}`)}</div>`}
 <div class="if-num">${field('从多少，到多少',`<div class="n3">${input('from',g.habit?0:g.from||0,'inputmode="decimal" aria-label="从多少"')}<span>到</span>${input('to',g.habit?'':g.to,'inputmode="decimal" placeholder="20" aria-label="到多少"')}${input('unit',g.habit?'':g.unit,'maxlength="4" placeholder="本、元" aria-label="单位"')}</div>`)}</div>
 <div class="if-habit">${field('数哪个习惯，打几次算做到',`<div class="n3">${pickSel('habit',H.map(([i,h])=>[i,h.t]),g.habit)}${input('times',g.habit?g.to:100,'inputmode="numeric" aria-label="几次"')}<span>次</span></div>`)}</div>
 ${field('做到了，奖励自己什么',input('gift',g.gift,'maxlength="30" placeholder="可以先空着"'))}
 ${n?foot('好了',(g.off?'':btn('offgoal:'+n,'收起来'))+del('delgoal:'+n)):foot('加上')}</form>`,'form',n?()=>{const v=readGoal(g);v.t||=g.t;if(changedBy(g,v)){put('goals/'+n,v);changed()}}:null);
 const f=form();if(!n){f._ok=()=>{const v=readGoal({}),steps=(f.elements.steps.value||'').split('\n').map(s=>s.trim()).filter(Boolean).slice(0,20);if(!v.t){f.elements.t.focus();note('想做成什么？写几个字。');return true}if(v.kind=='num'&&!v.to){f.elements[v.habit?'times':'to'].focus();note('做到多少算完？填一个数。');return true}const i=addGoal({...filled(v),steps});dropPop();SND.done();go('goal',i);changed()};f.elements.t.focus()}}
const toNum=s=>parseFloat(String(s??'').replace(/[,，\s]/g,''));
function readGoal(g){const v=vals(),t=v.t.trim(),o={t,c:+(v.c??catOf(t)),due:isDay(v.due||'')?v.due:g.due||null,gift:v.gift.trim()||null};
 if(v.kind=='habit')return{...o,kind:'num',habit:v.habit,from:0,to:toNum(v.times)||g.to||100,unit:'次'};if(v.kind=='num')return{...o,kind:'num',habit:null,from:toNum(v.from)||0,to:toNum(v.to)||(g.habit?0:g.to)||0,unit:v.unit.trim()};return{...o,kind:'step',habit:null}}
function stepPop(g,s){const x=goalOf(g).steps[s],t=key(),has=tasksOf(t).some(([,q])=>q.g==g&&q.p==s);openPop(`${head('这一步')}<form>${field('做什么',input('t',x.t,'maxlength="60"'))}${foot('好了',del(`delstep:${g}:${s}`)+(x.d||has?'':btn(`plan:${g}:${s}`,'放进今天')))}</form>`,'form',()=>{const v=vals().t.trim();if(v&&v!=x.t&&goalOf(g).steps[s]){put('goals/'+g,{steps:{[s]:{t:v}}});changed()}})}

// ── 奖励、角色、开始、抄一份 ───────────────────────────────────────
function rewardPop(r){const o=r?shopDoc().rewards[r]:{p:200};openPop(`${head(r?'改奖励':'加一个奖励')}<form>${field('奖励自己什么',input('t',o.t,'maxlength="30" placeholder="比如：一杯奶茶"'))}${field('多少金币',`${input('p',o.p,'inputmode="numeric"')}<div class="chips">${[100,200,500,1000,3000].map(p=>`<button type="button" data-do="price:${p}">${p}</button>`).join('')}</div><p class="soft">做完一件正事得 20，攒 200 差不多要两三天。</p>`)}${foot(r?'好了':'加上',r?del('delreward:'+r):'')}</form>`,'form',r?()=>{const v=readReward();if(v.t&&v.p&&changedBy(o,v)){put('me/shop',{rewards:{[r]:v}});changed()}}:null);
 const f=form();if(!r){f._ok=()=>{const v=readReward();if(!v.t||!v.p){f.elements[v.t?'p':'t'].focus();note(v.t?'定个价，填一个数。':'写几个字。');return true}put('me/shop',{rewards:{['r'+id()]:{...v,o:order()}}});dropPop();changed();SND.done()};f.elements.t.focus()}}
const readReward=()=>{const v=vals();return{t:v.t.trim(),p:Math.max(0,Math.round(toNum(v.p))||0)}};
const heroes=(on,act)=>`<div class="heroes" role="group">${Object.keys(HERO).map(h=>`<button type="button" data-do="${act}:${h}" aria-pressed="${h==on}"><i class="stage">${heroSpr(h)}</i><span>${HERO[h]}</span></button>`).join('')}</div>`;
const heroPop=()=>openPop(`${head('换角色')}${heroes(heroId(),'pickhero')}`,'form');
const STARTERS=['喝水','看书','运动','早睡','记账','写日记','少刷手机','给家人打电话'];
let newHero='egg';
function startPop(){
 if(!canSave()){openPop(`${head('还存不了')}<p>${store?'还在连，等几秒再点一次。':'在 Claude 里登录以后打开这一页，才能记你自己的。现在可以先随便看看。'}</p><div class="two">${btn('shut','知道了','big')}</div>`);return}
 openPop(`${head('开始我自己的')}<form>${field('选一个角色',heroes(newHero,'newhero'))}${field('挑一两个想坚持的',`<div class="chips">${STARTERS.map((t,i)=>`<label><input type="checkbox" name="h${i}"><span>${t}</span></label>`).join('')}</div>`)}${foot('开始')}</form>`,'form');
 form()._ok=()=>{const v=vals();mode='mine';mem.set(MINE,'1');docs={};for(const p in server)if(server[p])docs[p]=clone(server[p]);put('me/main',{start:key(),lv:1,hero:newHero});STARTERS.forEach((t,i)=>{if(v['h'+i])addHabit(t,catOf(t))});dropPop();view=key();tally();go('today');changed();SND.win();note('开始了。写下今天要做的第一件事。')}}
function allText(){const L=[`打怪日记，${key()} 抄的`],line=(...a)=>L.push(a.filter(Boolean).join('　'));
 if(goals().length){L.push('','【目标】');for(const[n,g]of goals()){line(g.won?'✓':'·',g.t,goalNum(g,G(n)),g.due&&g.due+' 前',g.won&&g.won+' 做到');for(const[,s]of stepsOf(g))line('　',s.d?'✓':'·',s.t,s.d)}}
 if(habits().length){L.push('','【习惯】');for(const[n,h]of habits())line('·',h.t,often(h),`打了 ${T.habit[n].n} 次，最长连续 ${T.habit[n].best} ${T.habit[n].unit}`)}
 L.push('','【每天】');for(const p of Object.keys(docs).filter(p=>p.startsWith('months/')).sort().reverse())for(const d of Object.keys(docs[p].d||{}).sort().reverse()){const k=p.slice(7)+'-'+d,v=docs[p].d[d]||{},K=tasksOf(k),h=live(v.h).map(([n])=>docs['me/habits']?.[n]?.t).filter(Boolean);if(!K.length&&!h.length&&v.m==null&&!v.n)continue;
  L.push('',`${k} ${week(k)}${v.m!=null?'　心情：'+MOOD[v.m]:''}`);for(const[,q]of K)line(q.a?'✓':'·',q.t,q.n&&`（${q.n}）`);if(h.length)L.push('打卡：'+h.join('、'));if(v.n)L.push(v.n)}
 return L.join('\n')}
function copyPop(){openPop(`${head('全部记录')}<p class="soft">点「复制」，再贴到备忘录里。点了没反应，就长按下面的字，全选，拷贝。</p><textarea id="alltext" readonly rows="10" aria-label="全部记录">${esc(allText())}</textarea><div class="two">${btn('copynow','复制','big')}</div>`,'form')}
