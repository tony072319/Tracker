'use strict';
// 启动、换页、点了哪个按钮做什么、每一帧。

const sheet=$('#sheet');let stale=false,shown='',today=key();

// ── 上面那一条：等级、金币、大怪的血 ──────────────────────────────────
function setBar(el,L){const w=L.x/L.of*100+'%',up=el.dataset.l&&+el.dataset.l<L.l;el.dataset.l=L.l;if(!up||calm){el.style.width=w;return} // 升级时先填满，再从头长
 el.style.width='100%';setTimeout(()=>{el.style.transition='none';el.style.width='0';el.offsetWidth;el.style.transition='';el.style.width=w},420)}
function renderHead(){
 const L=T.lv,f=page=='goal'&&goalOf(goalId)?.t?[goalId,goalOf(goalId)]:Yard.guestOf()||focus(),foe=$('#foe');
 $('#lvn').textContent=L.l;$('#lvt').textContent=titleAt(L.l);$('#lvx').textContent=`还差 ${num(L.of-L.x)}`;setBar($('#lvbar'),L);$('#me').setAttribute('aria-label',`我家。${L.l} 级，再有 ${L.of-L.x} 点升级`);
 $('#coins').textContent=num(T.coins);$('#demo').hidden=mode!='demo';
 foe.hidden=!f;if(f){const[id,g]=f;foe.dataset.do='goal:'+id;foe.disabled=page=='goal';foe.innerHTML=`<span><b>${esc(g.t)}</b><em>${g.won?'认输了':g.due?until(g.due):''}</em></span>${hpBar(id,g)}<small>${bossOf(g).n}守着它</small>`}
 const at={goal:'goals'}[page]||page;$$('#nav button').forEach(b=>b.toggleAttribute('data-on',b.dataset.do=='go:'+at));const low=['shop','show','home'].includes(at)?'isle':at;$$('#dock [data-ic]').forEach(b=>b.toggleAttribute('data-on',b.dataset.do=='go:'+low));$$('[data-on]').forEach(b=>b.setAttribute('aria-current','page'));$$('nav button:not([data-on])').forEach(b=>b.removeAttribute('aria-current'))}

// ── 画这一页。正在打字、手指正按着的时候先不动，完了再画，不然那一下就白点了 ──────────────
const typing=()=>{const e=document.activeElement;return sheet.contains(e)&&e.matches('input,textarea,select')};
let down=false;const lift=()=>setTimeout(()=>{down=false;if(stale&&!typing())render()},80);
addEventListener('pointerdown',()=>down=true,true);addEventListener('click',()=>down=false,true);for(const e of['pointerup','pointercancel'])addEventListener(e,lift,true);
function render(force){
 if(mode=='wait')return;renderHead();if(!force&&(typing()||down)){stale=true;return}stale=false;
 const f=sheet.contains(document.activeElement)&&document.activeElement.dataset.do,y=[...sheet.querySelectorAll('section')].map(s=>s.scrollTop),Y=sheet.scrollTop;
 fill(sheet,PAGES[page]());sheet.scrollTop=Y;sheet.querySelectorAll('section').forEach((s,i)=>s.scrollTop=y[i]||0);
 if(page=='isle'){layIsle();drawIsle(now(),isleView())}if(f)sheet.querySelector(`[data-do="${CSS.escape(f)}"]`)?.focus({preventScroll:true});
 if(pop.open&&pop.dataset.pet)petPop(pop.dataset.pet)}
function go(p,i,quiet){
 if(p=='goal'&&!goalOf(i)?.t)p='goals';if(!PAGES[p])p='today';const same=p==page&&(!i||i==goalId);if(i)goalId=i;page=p;document.body.dataset.page=p;if(p=='today'&&!same)view=key();
 if(!same){sheet.scrollTop=0;sheet.innerHTML=''}render(true);Yard.size();Yard.sync();if(!quiet)try{const h='#'+(p=='goal'?'goal-'+goalId:p);if(location.hash!=h)location.hash=h}catch{}}
const route=()=>{const[p,i]=location.hash.slice(1).split('-');return[PAGES[p]?p:'today',i]};
addEventListener('hashchange',()=>{const[p,i]=route();if(mode!='wait'&&(p!=page||p=='goal'&&i!=goalId))go(p,i,true)});

// ── 点了做什么 ─────────────────────────────────────────────
const ask1=el=>{if(el.dataset.sure)return true;el.dataset.sure=1;const t=el.textContent;el.textContent='再点一次就删';setTimeout(()=>{delete el.dataset.sure;if(el.isConnected)el.textContent=t},3000);return false}; // 删大东西要点两次
const ACT={
 go:([p])=>go(p),goal:([i])=>{if(pop.open)closePop();go('goal',i)},talk:()=>openTalk(),set:()=>setPop(),shut:()=>closePop(),start:()=>startPop(),
 day:([n])=>{view=n=='0'?key():shift(view,+n);render(true)},fin:([k,n],el)=>finish(k,n,el),task:([k,n])=>taskPop(k,n),drop:([k,n])=>{closePop();dropTask(k,n)},
 oldall:()=>{oldAll=true;render(true)},
 allin:()=>{const a=leftover();for(const[n,q,k]of a.reverse()){away(k,n);addTask(key(),q)}changed();note(`挪过来 ${a.length} 件。`)},
 allout:()=>{const a=leftover();for(const[n,,k]of a)away(k,n);changed();note(`放下了 ${a.length} 件。`,()=>{for(const[n,q,k]of a)putDay(k,{k:{[n]:{...q,mv:null}}});changed()})},
 mood:([k,i],el)=>setMood(k,+i,el),check:([h,k],el)=>check(h,k,el),pet:([h])=>petPop(h),habit:([h])=>habitPop(h),
 idea:([t])=>{const e=pop.querySelector('[name=t]');e.value=t;e.dispatchEvent(new Event('input',{bubbles:true}));e.focus()},
 unhabit:([h],el)=>{if(!ask1(el))return;put('me/habits',{[h]:{off:1}});closePop();changed();note('送走了。以前打的卡都还算数。',()=>{put('me/habits',{[h]:{off:null}});changed()})},
 newgoal:()=>goalPop(),editgoal:([i])=>goalPop(i),goalmore:([i])=>goalMore(i),gtab:([k])=>{goalTab=k;render(true)},beat:([i])=>winPop(i),win:([i])=>win(i),
 offgoal:([i])=>{const off=goalOf(i).off;put('goals/'+i,{off:off?null:1});closePop();changed();if(!off)go('goals')},delgoal:([i],el)=>{if(!ask1(el))return;const g=clone(goalOf(i));put('goals/'+i,{t:null});closePop();changed();go('goals');note(`删掉了「${g.t}」。`,()=>{put('goals/'+i,{t:g.t});changed()})},
 step:([g,s],el)=>doStep(g,s,el),stepmenu:([g,s])=>stepPop(g,s),delstep:([g,s])=>{const x=clone(goalOf(g).steps[s]);put('goals/'+g,{steps:{[s]:null}});closePop();changed();note(`删掉了「${x.t}」。`,()=>{put('goals/'+g,{steps:{[s]:x}});changed()})},
 plan:([g,s])=>{const o=goalOf(g),t=o.steps[s].t;addTask(key(),{t,c:o.c,s:Math.max(1,sizeOf(t)),g,p:s});changed();SND.pop();note('放进今天了。')},deladd:([g,a])=>{const x=clone(goalOf(g).adds[a]);put('goals/'+g,{adds:{[a]:null}});changed();note('撤回了这一笔。',()=>{put('goals/'+g,{adds:{[a]:x}});changed()})},
 gift:([i])=>{const g=goalOf(i);put('goals/'+i,{got:key()});changed();SND.open();openPop(`<h2>${esc(g.gift)}</h2><div class="loot r2">${pic('chest:open',140)}</div><p>打赢「${esc(g.t)}」换来的，不用花金币。</p><div class="two">${btn('shut','去领','big')}</div>`)},
 focus:([i])=>{put('me/main',{focus:i});changed();note('现在院子里站着它。')},
 split:async([i],el)=>{const g=goalOf(i);el.disabled=true;el.textContent='Claude 在想，等几秒';try{const a=await splitGoal(g.t,g.due),n=stepsOf(goalOf(i)).length;if(!a.length)throw 0;put('goals/'+i,{steps:Object.fromEntries(a.map((t,j)=>['c'+id(),{t,o:n+j}]))});changed();render(true);SND.pop();note('分好了，不合适就改。')}catch(e){render(true);note(e?.code=='none'||e?.code=='not_granted'?'这里用不了 Claude，自己写几步吧。':'这次没分好，再点一次试试。')}},
 splitform:async(_,el)=>{const f=el.closest('form'),t=f.elements.t.value.trim(),box=f.elements.steps,was=el.textContent;if(!t){f.elements.t.focus();note('先写想做成什么。');return}el.disabled=true;el.textContent='Claude 在想，等几秒';try{const a=await splitGoal(t,f.elements.due.value);if(!a.length)throw 0;box.value=a.join('\n');box.rows=Math.max(4,a.length)}catch(e){note(e?.code=='none'||e?.code=='not_granted'?'这里用不了 Claude，自己写几步吧。':'这次没分好，再点一次试试。')}el.disabled=false;el.textContent=was},
 calm:([n])=>{const d=dateOf(calM+'-01');d.setMonth(d.getMonth()+ +n);calM=key(d).slice(0,7);calD=calM==key().slice(0,7)?key():calM+'-01';render(true)},year:([n])=>{calM=+calM.slice(0,4)+ +n+calM.slice(4);render(true)},calmode:()=>{calY=!calY;render(true);sheet.scrollTop=0},yearby:([k])=>{yearBy=k;render(true)},month:([m])=>{calM=m;calY=false;calD=m==key().slice(0,7)?key():m+'-01';render(true)},pickday:([k])=>{calD=k;render(true);if(innerWidth<900)sheet.querySelector('.pb')?.scrollIntoView({behavior:calm?'auto':'smooth',block:'nearest'})},
 area:([i])=>areaPop(+i),reward:([r])=>rewardPop(r),price:([n])=>{pop.querySelector('[name=p]').value=n},buy:([r])=>buy(r),unbuy:([b])=>{put('me/shop',{buys:{[b]:null}});changed();closePop();note('撤回了，金币还给你。')},delreward:([r])=>{const o=clone(shopDoc().rewards[r]);put('me/shop',{rewards:{[r]:null}});closePop();changed();note(`下架了「${o.t}」。`,()=>{put('me/shop',{rewards:{[r]:o}});changed()})},
 collect:()=>collect(),wear:([j])=>{const g=GEAR[j],has=wear()[g[1]]==g[0];put('me/main',{wear:{[g[1]]:has?null:g[0]}});changed()},chest:()=>unbox(),bonus:()=>{put('me/main',{bonus:(main().bonus||0)+100});SND.coin();changed();closePop()},puton:([j])=>{const g=GEAR[j];put('me/main',{wear:{[g[1]]:g[0]}});changed();closePop();Yard.cheer(10)},
 mute:(_,el)=>{mute=!mute;mem.set('dagui.mute',mute?'1':null);el.textContent=mute?'关着':'开着';el.setAttribute('aria-pressed',!mute)},unsay:([i])=>unsay(+i)};
const LOUD=['fin','check','step','mood','beat','win','chest','collect','buy','puton','bonus','start']; // 自己会出声的
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(!b||b.disabled)return;const[n,...a]=b.dataset.do.split(':');if(!LOUD.includes(n))SND.tap();ACT[n]?.(a,b)});

// ── 页面里直接写的：加一件、加一步、记一笔、日记 ────────────────────────────
const SUBMIT={quick(f,e){let t=f.t.trim(),k=e.dataset.day;if(!t)return;const d=saidDay(t);if(k==key()&&d!=k){t=trim(t)||t;k=d;note(`放到${near(d)||md(d)}了。`)}addTask(k,{t,c:catOf(t),s:sizeOf(t)});SND.pop()},addstep(f,e){const t=f.t.trim(),g=e.dataset.goal;if(!t)return;put('goals/'+g,{steps:{['s'+id()]:{t,o:stepsOf(goalOf(g)).length}}});SND.pop()},
 addnum(f,e){const n=parseFloat(f.n.replace(/[,，\s]/g,''));if(!n){note('这次多少？填一个数。');return}document.activeElement?.blur?.();added(e.dataset.goal,n)(e)}};
sheet.addEventListener('submit',e=>{e.preventDefault();const k=e.target.dataset.form;SUBMIT[k]?.(Object.fromEntries(new FormData(e.target)),e.target);if(k=='addnum')return;changed();render(true);sheet.querySelector(`[data-form=${k}] input`)?.focus({preventScroll:true})});
let noteT=0;sheet.addEventListener('input',e=>{const k=e.target.dataset.note;if(!k)return;clearTimeout(noteT);const v=e.target.value;noteT=setTimeout(()=>setNote(k,v),900)});
sheet.addEventListener('change',e=>{const k=e.target.dataset.note;if(k){clearTimeout(noteT);setNote(k,e.target.value)}});
sheet.addEventListener('focusout',()=>setTimeout(()=>{if(stale&&!typing())render()},0));
// 小窗里：名字写到一半，先替你猜好类别和伙伴，自己点过就不猜了
pop.addEventListener('input',e=>{const f=e.target.form;if(!f?.dataset.new)return;if(['c','i'].includes(e.target.name)&&e.isTrusted){f.dataset[e.target.name]=1;return}if(e.target.name!='t')return;const v=e.target.value,set=(n,x)=>{const r=!f.dataset[n]&&f.querySelector(`[name=${n}][value="${x}"]`);if(r)r.checked=true};set('c',catOf(v));set('i',petFor(v))});

// ── 每一帧。没什么事的时候画慢一点，省电 ─────────────────────────────────
let last=0,odd=0;const loop=t=>{requestAnimationFrame(loop);if(mode=='wait'||(odd^=1)&&!Yard.hot())return;const dt=clamp((t-last)/1000,0,.05);last=t;if(page=='isle'){if(!calm)drawIsle(t/1000,isleView())}else Yard.draw(t/1000,dt)};
const tickDay=()=>{if(mode=='wait'||document.hidden)return;const k=key();if(k!=today){if(view==today)view=k;if(calD==today)calD=k;today=k;changed()}else Yard.sync()};
setInterval(tickDay,30000);document.addEventListener('visibilitychange',tickDay);
new ResizeObserver(()=>{Yard.size();if(page=='isle'&&mode!='wait'){layIsle();drawIsle(now(),isleView())}}).observe($('#stage'));

const font=async(name,file)=>{try{const f=new FontFace(name,await(await fetch(file)).arrayBuffer());document.fonts.add(await f.load())}catch{}}; // mk 是常用字，mk2 是不常用的字，页面开了再补
let fontOk;
async function ready(){await fontOk;tally();const first=!shown;if(shown&&shown!=mode&&pop.open)closePop();shown=mode;document.body.classList.add('ready');if(first){const[p,i]=route();go(p,i,true)}changed();Yard.size();Yard.sync();levelUp(1500)}
function boot(saved){inkAll(document.body);fontOk=Promise.race([font('mk','assets/yuanti.woff2').then(()=>{font('mk2','assets/yuanti2.woff2')}),wait(3500)]);if(saved?.hash)try{location.hash=saved.hash}catch{}connect();micReady();requestAnimationFrame(loop)}
addEventListener('DOMContentLoaded',()=>{const h=window.claude?.hot;h?.snapshot?.(()=>({hash:location.hash}));h?.ready?h.ready(boot):boot(h?.data)});
