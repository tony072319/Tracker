'use strict';
// 启动、换页、点了哪个按钮做什么、每一帧。

const sheet=$('#sheet');let stale=false,shown='',today=key();

// ── 上面那一条：头像、等级、金币。还在演的时候先不动，等东西掉进钱包再涨 ────────────────────
const tick_=(el,n)=>{const a=el.dataset.n==null?n:+el.dataset.n;el.dataset.n=n;cancelAnimationFrame(el._r);if(calm||a==n){el.textContent=num(n);return}const t0=performance.now(),f=t=>{const p=clamp((t-t0)/420);el.textContent=num(a+(n-a)*(1-(1-p)**2));if(p<1)el._r=requestAnimationFrame(f)};f(t0)};
function setBar(el,L){const w=L.x/L.of*100+'%',up=el.dataset.l&&+el.dataset.l<L.l;el.dataset.l=L.l;if(!up||calm){el.style.width=w;return} // 升级时先填满，再从头长
 el.style.width='100%';setTimeout(()=>{el.style.transition='none';el.style.width='0';el.offsetWidth;el.style.transition='';el.style.width=w},420)}
// 底色跟着月份和白天黑夜走；暗的底上，字换成亮的
const paint=()=>{const L=LAND[+key().slice(5,7)-1],n=isNight(),r=document.documentElement.style,g=hex(L.g).map((v,i)=>Math.round(n?v*[.34,.36,.62][i]:v)),s='#'+g.map(v=>v.toString(16).padStart(2,'0')).join('');if(r.getPropertyValue('--ground')==s)return;r.setProperty('--ground',s);document.body.classList.toggle('night',n);Battle.repaint()};
let who='',face0='',pow0=0,powT=0;
function renderHead(force){
 if(mode=='wait')return;const at={goal:'goals'}[page]||page,low=['shop','show','home'].includes(at)?'isle':at;$$('#dock [data-ic]').forEach(b=>{const on=b.dataset.do=='go:'+low;b.toggleAttribute('data-on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
 $('#demo').hidden=mode!='demo';renderUlt();if(busy&&!force)return;
 const L=T.lv,ids=['#coins','#gems'],e=$('#me b');if(who!=mode){who=mode;ids.forEach(s=>delete $(s).dataset.n)}else if(T.pow>pow0&&!document.hidden&&Date.now()-acted<9000){e.dataset.up='战力 +'+num(T.pow-pow0);clearTimeout(powT);powT=setTimeout(()=>delete e.dataset.up,2200)}pow0=T.pow;
 $('#lvn').textContent=L.l;setBar($('#lvbar'),L);tick_($('#coins'),T.coins);tick_($('#gems'),T.gem);
 $('#me').setAttribute('aria-label',`我家。${titleAt(L.l)}，${L.l} 级，战力 ${T.pow}，再有 ${L.of-L.x} 点升级`);$('#purse').setAttribute('aria-label',`商店。${T.coins} 个金币`);$('#gemc').setAttribute('aria-label',`${T.gem} 颗强化石`);$('#me').toggleAttribute('data-dot',Object.keys(SLOT).some(s=>T.gem>=upCost(up(s))));
 const w=JSON.stringify(worn());if(w!=face0){face0=w;$('#av').innerHTML=kidPic(50,'ok','face')}renderFoe()}

// 魔王头上的名字和血条。看目标的时候，换成守着它的大怪
let foe0='';
function renderFoe(){
 const foe=$('#foe'),g=page=='goal'&&goalOf(goalId)?.t?goalOf(goalId):null,K=T.king,id=g?'g'+goalId+g.c+(g.pal||0):'k'+K.m;if(foe0!=id){foe0=id;foe.innerHTML='<span class="lab box"><b></b><em></em></span><span class="bar hp"><u></u><i></i></span><small></small>'}
 const p=g?hp(goalId):0,q=s=>foe.querySelector(s);q('b').textContent=g?bossOf(g).n:KING[K.i].n;q('em').textContent=g?g.won?'认输了':'':`${K.lv-(K.out?3:0)} 级`;if(g){q('small').textContent=hpText(goalId,g);for(const s of['.bar u','.bar i'])q(s).style.width=p*100+'%'}else foeBar(K.out?0:K.left,K.out?K.old:K.max);
 foe.dataset.do=g?'':'king';foe.disabled=!!g;foe.setAttribute('aria-label',g?`「${g.t}」，${hpText(goalId,g)}`:`这个月的魔王，${KING[K.i].n}，${K.out?'打倒了':`还剩 ${num(K.left)} 点血`}`);if(!busy)Battle.sync()}
const foeBar=(left,max)=>{const f=$('#foe');f.querySelector('small').textContent=`${num(left)} / ${num(max)}`;for(const s of['.bar u','.bar i'])f.querySelector(s).style.width=left/max*100+'%'};
function renderUlt(){const b=$('#ult'),n=T.ultN;b.style.setProperty('--f0',T.enX/ULT.full*100+'%');b.classList.toggle('full',n>0);$('#ultn').textContent=n>1?n:'';$('#ultn').hidden=n<2;b.setAttribute('aria-label',n?`放大招，能放 ${n} 次`:`大招，能量 ${T.enX}，满 ${ULT.full} 能放`)}

// ── 画这一页。正在打字、手指正按着的时候先不动，完了再画，不然那一下就白点了 ──────────────
const typing=()=>{const e=document.activeElement;return sheet.contains(e)&&e.matches('input,textarea,select')};
let down=false;const lift=()=>setTimeout(()=>{down=false;if(stale&&!typing())render()},80),LIVE={pet:h=>petPop(h),area:i=>areaPop(+i),log:k=>moodPop(k)};
addEventListener('pointerdown',()=>down=true,true);addEventListener('click',()=>down=false,true);for(const e of['pointerup','pointercancel'])addEventListener(e,lift,true);
function render(force){
 if(mode=='wait')return;renderHead();if(!force&&(typing()||down)){stale=true;return}stale=false;
 const f=sheet.contains(document.activeElement)&&document.activeElement.dataset.do,y=[...sheet.querySelectorAll('section')].map(s=>s.scrollTop),Y=sheet.scrollTop;
 fill(sheet,PAGES[page]());sheet.scrollTop=Y;sheet.querySelectorAll('section').forEach((s,i)=>s.scrollTop=y[i]||0);
 if(f)sheet.querySelector(`[data-do="${CSS.escape(f)}"]`)?.focus({preventScroll:true});
 if(pop.open&&pop.dataset.live){const[k,a]=pop.dataset.live.split(':');LIVE[k](a)}}
function go(p,i,quiet){
 if(p=='goal'&&!goalOf(i)?.t)p='goals';if(!PAGES[p])p='today';const same=p==page&&(!i||i==goalId);if(i)goalId=i;page=p;document.body.dataset.page=p;if(!same)wasOpen=false;if(p=='today'&&!same)view=key();if(p=='isle'&&!same)lookIsle();
 if(!same){sheet.scrollTop=0;sheet.innerHTML='';$('#ysay').hidden=true}render(true);renderFoe();Battle.size();Battle.sync();if(!quiet)try{const h='#'+(p=='goal'?'goal-'+goalId:p);if(location.hash!=h)location.hash=h}catch{}}
const route=()=>{const[p,i]=location.hash.slice(1).split('-');return[PAGES[p]?p:'today',i]};
addEventListener('hashchange',()=>{const[p,i]=route();if(mode!='wait'&&(p!=page||p=='goal'&&i!=goalId))go(p,i,true)});

// ── 点了做什么 ─────────────────────────────────────────────
const ask1=el=>{if(el.dataset.sure)return true;el.dataset.sure=1;const t=el.textContent;el.textContent='再点一次就删';setTimeout(()=>{delete el.dataset.sure;if(el.isConnected)el.textContent=t},3000);return false}; // 删大东西要点两次
const ACT={
 go:([p])=>{if(pop.open)closePop();go(p)},goal:([i])=>{if(pop.open)closePop();go('goal',i)},talk:()=>openTalk(),set:()=>setPop(),shut:()=>closePop(),start:()=>startPop(),
 day:([n])=>{view=n=='0'?key():shift(view,+n);render(true)},fin:([k,n],el)=>finish(k,n,el),beatmob:([k,n],el)=>{closePop();finish(k,n,el,1)},task:([k,n])=>taskPop(k,n),drop:([k,n])=>{closePop();dropTask(k,n)},
 oldall:()=>{oldAll=true;render(true)},was:()=>{wasOpen=!wasOpen;render(true)},mob:([k,n])=>mobPop(n,k),log:([k])=>moodPop(k),pets:()=>petsPop(),tieall:()=>{tieAll=true;render(true)},
 try:([t])=>{addTask(key(),{t,c:catOf(t),s:sizeOf(t)});changed();render(true);SND.pop()},wish:([i])=>{const[t,p]=WISH[i];put('me/shop',{rewards:{['r'+id()]:{t,p,o:Date.now()}}});changed();SND.pop();note(`「${t}」放上架了。`)},ult:()=>useUlt(),king:([m])=>kingPop(m),crown:([m])=>{put('months/'+m,{b:{s:T.kings[m].r}});closePop();changed();Battle.cheer(30);if(m==T.king.m)Battle.rise()},
 allin:()=>{const a=leftover();for(const[n,q,k]of a.reverse()){away(k,n);addTask(key(),{...q,b:q.b||k})}changed();note(`挪过来 ${a.length} 件。`)},
 allout:()=>{const a=leftover();for(const[n,,k]of a)away(k,n);changed();note(`放下了 ${a.length} 件。`,()=>{for(const[n,q,k]of a)putDay(k,{k:{[n]:{...q,mv:null}}});changed()})},
 mood:([k,i],el)=>setMood(k,+i,el),check:([h,k],el)=>check(h,k,el),pet:([h])=>petPop(h),habit:([h])=>habitPop(h),
 idea:([t])=>{const e=pop.querySelector('[name=t]');e.value=t;e.dispatchEvent(new Event('input',{bubbles:true}));e.focus()},
 unhabit:([h],el)=>{if(!ask1(el))return;put('me/habits',{[h]:{off:1}});closePop();changed();note('送走了。以前打的卡都还算数。',()=>{put('me/habits',{[h]:{off:null}});changed()})},
 newgoal:()=>goalPop(),dream:([i])=>goalPop(null,DREAM[i]),editgoal:([i])=>goalPop(i),goalmore:([i])=>goalMore(i),gtab:([k])=>{goalTab=k;render(true)},beat:([i])=>winPop(i),win:([i])=>win(i),
 offgoal:([i])=>{const off=goalOf(i).off;put('goals/'+i,{off:off?null:1});closePop();changed();if(!off)go('goals')},delgoal:([i],el)=>{if(!ask1(el))return;const g=clone(goalOf(i));put('goals/'+i,{t:null});closePop();changed();go('goals');note(`删掉了「${g.t}」。`,()=>{put('goals/'+i,{t:g.t});changed()})},
 step:([g,s],el)=>doStep(g,s,el),stepmenu:([g,s])=>stepPop(g,s),delstep:([g,s])=>{const x=clone(goalOf(g).steps[s]);put('goals/'+g,{steps:{[s]:null}});closePop();changed();note(`删掉了「${x.t}」。`,()=>{put('goals/'+g,{steps:{[s]:x}});changed()})},
 plan:([g,s])=>{const o=goalOf(g),t=o.steps[s].t;addTask(key(),{t,c:o.c,s:Math.max(1,sizeOf(t)),g,p:s});changed();SND.pop();note('放进今天了。')},deladd:([g,a])=>{const x=clone(goalOf(g).adds[a]);put('goals/'+g,{adds:{[a]:null}});changed();note('撤回了这一笔。',()=>{put('goals/'+g,{adds:{[a]:x}});changed()})},
 gift:([i])=>{const g=goalOf(i);put('goals/'+i,{got:key()});changed();SND.open();openPop(`${ribbon('说好的奖励')}${shine(pic('chest:2o',84),'r3')}<h2 class="u">${esc(g.gift)}</h2><p>打赢「${esc(g.t)}」换来的，不用花金币。</p><div class="two">${btn('shut','去领','big')}</div>`,'win')},
 split:async([i],el)=>{const g=goalOf(i);el.disabled=true;el.textContent='Claude 在想，等几秒';try{const a=await splitGoal(g.t,g.due),n=stepsOf(goalOf(i)).length;if(!a.length)throw 0;put('goals/'+i,{steps:Object.fromEntries(a.map((t,j)=>['c'+id(),{t,o:n+j}]))});changed();render(true);SND.pop();note('分好了，不合适就改。')}catch(e){render(true);note(e?.code=='none'||e?.code=='not_granted'?'这里用不了 Claude，自己写几步吧。':'这次没分好，再点一次试试。')}},
 splitform:async(_,el)=>{const f=el.closest('form'),t=f.elements.t.value.trim(),box=f.elements.steps,was=el.textContent;if(!t){f.elements.t.focus();note('先写想做成什么。');return}el.disabled=true;el.textContent='Claude 在想，等几秒';try{const a=await splitGoal(t,f.elements.due.value);if(!a.length)throw 0;box.value=a.join('\n');box.rows=Math.max(4,a.length)}catch(e){note(e?.code=='none'||e?.code=='not_granted'?'这里用不了 Claude，自己写几步吧。':'这次没分好，再点一次试试。')}el.disabled=false;el.textContent=was},
 calm:([n])=>{const d=dateOf(calM+'-01');d.setMonth(d.getMonth()+ +n);calM=monOf(key(d));calD=calM==monOf(key())?key():calM+'-01';render(true)},year:([n])=>{calM=+calM.slice(0,4)+ +n+calM.slice(4);render(true)},calmode:()=>{calY=!calY;render(true);sheet.scrollTop=0},yearby:([k])=>{yearBy=k;render(true)},month:([m])=>{calM=m;calY=false;calD=m==monOf(key())?key():m+'-01';render(true);sheet.scrollTop=0},pickday:([k])=>{calD=k;render(true);if(innerWidth<900)sheet.querySelector('.pb')?.scrollIntoView({behavior:calm?'auto':'smooth',block:'nearest'})},
 area:([i])=>areaPop(+i),tie:([i])=>tiePop(+i),reward:([r])=>rewardPop(r),price:([n])=>{pop.querySelector('[name=p]').value=n},buy:([r])=>buy(r),unbuy:([b])=>{put('me/shop',{buys:{[b]:null}});changed();closePop();note('撤回了，金币还给你。')},delreward:([r])=>{const o=clone(shopDoc().rewards[r]);put('me/shop',{rewards:{[r]:null}});closePop();changed();note(`下架了「${o.t}」。`,()=>{put('me/shop',{rewards:{[r]:o}});changed()})},
 collect:()=>collect(),forge:([s],el)=>forge(s,el),bag:([s],el)=>{bagTab=s;if(page!='home')go('home');else render(true);if(!el.closest('.tabs'))sheet.querySelector('.gears')?.scrollIntoView({behavior:calm?'auto':'smooth',block:'center'})},
 wear:([j])=>{const g=GEAR[j],on=g&&worn()[g[1]]==g[0];putOn(g?g[1]:'hold',g&&!on?g[0]:null);render(true)},chest:(_,el)=>unbox(el),bonus:()=>{put('me/main',{bonus:(main().bonus||0)+100});SND.open();changed();closePop()},puton:([j])=>{const g=GEAR[j];putOn(g[1],g[0]);closePop();Battle.cheer(12);SND.up()},
 mute:(_,el)=>{mute=!mute;mem.set('dagui.mute',mute?'1':null);el.textContent=mute?'关着':'开着';el.setAttribute('aria-pressed',!mute)},unsay:([i])=>unsay(+i)};
const LOUD=['fin','beatmob','check','step','mood','beat','win','crown','chest','collect','buy','puton','bonus','start','ult','forge']; // 自己会出声的
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(!b||b.disabled||!b.dataset.do)return;const[n,...a]=b.dataset.do.split(':');if(!LOUD.includes(n))SND.tap();ACT[n]?.(a.map(x=>x||undefined),b)});

// ── 页面里直接写的：加一件、加一步、记一笔、日记 ────────────────────────────
const SUBMIT={quick(f,e){const raw=f.t.trim();let k=e.dataset.day;if(!raw)return;let t=plain(raw);if(!t){note('要做什么？写具体一点。');return}const d=saidDay(raw);if(k==key()&&d!=k){k=d;note(`放到${near(d)||md(d)}了。`)}if(d!=key()||/^今天/.test(t))t=trim(t)||t;addTask(k,{t,c:catOf(t),s:sizeOf(t)});SND.pop()},addstep(f,e){const t=f.t.trim(),g=e.dataset.goal;if(!t)return;put('goals/'+g,{steps:{['s'+id()]:{t,o:stepsOf(goalOf(g)).length}}});SND.pop()},
 addnum(f,e){const n=parseFloat(f.n.replace(/[,，\s]/g,''));if(!n){note('这次多少？填一个数。');return}document.activeElement?.blur?.();added(e.dataset.goal,n)(e)}};
sheet.addEventListener('submit',e=>{e.preventDefault();const k=e.target.dataset.form;SUBMIT[k]?.(Object.fromEntries(new FormData(e.target)),e.target);if(k=='addnum')return;changed();render(true);sheet.querySelector(`[data-form=${k}] input`)?.focus({preventScroll:true})});
let noteT=0;pop.addEventListener('input',e=>{const k=e.target.dataset.note;if(!k)return;clearTimeout(noteT);const v=e.target.value;noteT=setTimeout(()=>setNote(k,v),900)});
pop.addEventListener('change',e=>{const k=e.target.dataset.note;if(k){clearTimeout(noteT);setNote(k,e.target.value)}});
sheet.addEventListener('focusout',()=>setTimeout(()=>{if(stale&&!typing())render()},0));
// 小窗里：名字写到一半，先替你猜好类别和伙伴，自己点过就不猜了
pop.addEventListener('input',e=>{const f=e.target.form;if(!f?.dataset.new)return;if(['c','i'].includes(e.target.name)&&e.isTrusted){f.dataset[e.target.name]=1;return}if(e.target.name!='t')return;const v=e.target.value,set=(n,x)=>{const r=!f.dataset[n]&&f.querySelector(`[name=${n}][value="${x}"]`);if(r)r.checked=true};set('c',catOf(v));set('i',petFor(v))});

// ── 每一帧。没什么事的时候画慢一点，省电 ─────────────────────────────────
let last=0,odd=0;const loop=t=>{requestAnimationFrame(loop);if(mode=='wait'||(odd^=1)&&!Battle.hot())return;const dt=clamp((t-last)/1000,0,.05);last=t;Battle.draw(t/1000,dt)};
const tickDay=()=>{if(mode=='wait'||document.hidden)return;const k=key();if(k!=today){if(view==today)view=k;if(calD==today)calD=k;today=k;paint();changed()}else{paint();Battle.sync()}};
setInterval(tickDay,30000);document.addEventListener('visibilitychange',tickDay);
let wide0=0;new ResizeObserver(()=>{Battle.size();const w=$('#stage').clientWidth;if(page=='isle'&&mode!='wait'&&w!=wide0)render(true);wide0=w}).observe($('#stage'));

const font=async(name,file)=>{try{const f=new FontFace(name,await(await fetch(file)).arrayBuffer());document.fonts.add(await f.load())}catch{}}; // 像素字：px 是数字和字母，px2 是页面上用到的汉字
let fontOk;
async function ready(){tally();told=null;hush();paint();const i=+key().slice(5,7)-1;want('hero','icons','chest',`land${i+1}far`,`land${i+1}near`,`king${two(i)}`);await fontOk;const first=!shown;if(shown&&shown!=mode&&pop.open)closePop();shown=mode;document.body.classList.add('ready');if(first){const[p,i]=route();go(p,i,true)}changed();Battle.size();Battle.sync();levelUp(1500)}
function boot(saved){$$('[data-pic]').forEach(e=>e.innerHTML=pic(e.dataset.pic,+e.dataset.size||30));$('#talk .x').innerHTML=CROSS;$('#up').innerHTML=LEFT+'所有目标';fontOk=Promise.race([Promise.all([font('px','assets/px.woff2'),font('px2','assets/px2.woff2')]),wait(3500)]);if(saved?.hash)try{location.hash=saved.hash}catch{}connect();micReady();requestAnimationFrame(loop)}
addEventListener('DOMContentLoaded',()=>{const h=window.claude?.hot;h?.snapshot?.(()=>({hash:location.hash}));h?.ready?h.ready(boot):boot(h?.data)});
