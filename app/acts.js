'use strict';
// 你能做的事：勾掉、撤回、改、挪、打卡、记心情、走一步、换奖励、升级。都是先存好，再动画面。

let page='today',arg='',view=key(),catF=null; // view：「今天」这一页正看着哪天；catF：只看哪一类
function changed(){tally();render()}
let lastO=0;const order=()=>lastO=Math.max(Date.now(),lastO+1); // 一口气加好几件，也分得出先后
const gain=(el,x)=>{floatAt(el,'+'+x);strike(x);levelUp(1300)};

// ── 一件事 ────────────────────────────────────────────────
const TASK=['a','n','tm','g','p','im','steps'];
function addTask(k,o){const n=id(),q={t:o.t,c:+(o.c??3),s:+(o.s??0),o:order()};for(const f of TASK)if(o[f])q[f]=o[f];
 if(!o.e){putDay(k,{k:{[n]:q}});return n}
 const{a,...r}=q;if(r.steps)r.steps=fresh_(r.steps);put('me/repeats',{[n]:{...r,e:o.e,...o.e=='w'?{w:o.w}:o.e=='m'?{d:o.d}:{},from:k}});return n}
const fresh_=s=>Object.fromEntries(live(s).map(([i,x])=>[i,{t:x.t,o:x.o}])); // 步骤只留内容，不留做没做
const stepIn=(q,on)=>{const g=goalOf(q.g),s=g?.steps?.[q.p];if(s&&!g.won&&!s.d==on)put('goals/'+q.g,{steps:{[q.p]:{d:on?key():null}}})}; // 它算目标里的一步，就一起勾
const mark=(k,n,q,a)=>putDay(k,{k:{[n]:q.r?{r:1,a,...a?{t:q.t,c:q.c??3,s:q.s??0}:{t:null,c:null,s:null}}:{a}}});
function finish(k,n,el){const q=taskOf(k,n);if(!q)return;const on=!q.a;mark(k,n,q,on?k==key()?clock():'补':null);if(q.p)stepIn(q,on);
 if(!on){SND.tap();changed();note(`「${q.t}」改回没做完。`);return}
 changed();SND.done();gain(el,SIZE[q.s||0].x);const L=tasksOf(k);if(k==key()&&L.length>2&&doneOf(L)==L.length)setTimeout(()=>{cheer();note('今天的事全做完了。')},1000)}
function dropTask(k,n){const q=taskOf(k,n),old=clone(dayOf(k).k?.[n]??null);putDay(k,{k:{[n]:q.r?{r:1,x:1,a:null,t:null,c:null,s:null}:null}});changed();note(q.r?`「${q.t}」这次跳过。`:`删掉了「${q.t}」。`,()=>{putDay(k,{k:{[n]:q.r?{x:null,...old}:old}});changed()})}
// 以后都不做了：规则停在前一天，做过的还留着
function endRule(k,n){const r=clone(ruleOf(n));put('me/repeats',{[n]:k<=r.from?null:{till:shift(k,-1)}});const had=dayOf(k).k?.[n];changed();note(`「${r.t}」以后不再出现。`,()=>{put('me/repeats',{[n]:{...r,till:r.till??null}});changed()})}
function moveTask(k,n,to){const q=clone(dayOf(k).k?.[n]);if(!q||to==k)return;putDay(k,{k:{[n]:null}});putDay(to,{k:{[n]:{...q,o:order()}}})}
const pullAll=()=>{const L=leftover(),t=key();L.forEach(([n,,k])=>moveTask(k,n,t));changed();SND.tap();note(`${L.length} 件都挪到今天了。`,()=>{L.forEach(([n,,k])=>moveTask(t,n,k));changed()})};

// ── 习惯、心情、日记 ──────────────────────────────────────────
function check(h,k,el){const o=docs['me/habits'][h],s=hitOf(h,k);SND.tap();
 if(s.on){const old=clone({h:dayOf(k).h?.[h]??null,c:dayOf(k).hc?.[h]??null});putDay(k,{h:{[h]:null},hc:{[h]:null}});changed();note(`撤回了「${o.t}」的打卡。`,()=>{putDay(k,{h:{[h]:old.h},hc:{[h]:old.c}});changed()});return}
 const c=s.c+1,full=c>=s.n;putDay(k,{...s.n>1?{hc:{[h]:c}}:{},...full?{h:{[h]:1}}:{}});changed();if(full){SND.done();gain(el,XP.habit)}else floatAt(el,`${c}/${s.n}`)}
const addHabit=(t,c,more={})=>{const n='h'+id();put('me/habits',{[n]:{t,c:+c,o:order(),made:key(),...more}});return n};
const wrote=k=>dayOf(k).m!=null||!!dayOf(k).n;
function setMood(k,m,el){const had=wrote(k),off=dayOf(k).m===m;putDay(k,{m:off?null:m});changed();SND.tap();if(!had&&!off)gain(el,XP.diary)}
function setNote(k,n){n=n.trim();const had=wrote(k);if((dayOf(k).n||'')==n)return;putDay(k,{n:n||null});tally();if(!had&&n){drawScene();strike(XP.diary);levelUp(1300)}}

// ── 目标 ─────────────────────────────────────────────────
const dueDefault=()=>{const d=new Date;return`${d.getFullYear()+(d.getMonth()>8?1:0)}-12-31`};
function addGoal(o){const g=id(),steps={};(o.steps||[]).forEach((t,i)=>steps['s'+i]={t,o:i});
 put('goals/'+g,{t:o.t,c:+o.c,kind:o.kind||(o.to?'num':'step'),o:order(),made:key(),due:o.due||dueDefault(),...o.gift?{gift:o.gift}:{},...o.to?{from:+o.from||0,to:+o.to,unit:o.unit||''}:{},...o.habit?{habit:o.habit}:{},steps});return g}
const overNow=(g,was)=>{if(!was&&G(g).over&&!goalOf(g).won)setTimeout(()=>winPop(g),calm?0:900)};
function doStep(g,s,el){const on=!goalOf(g).steps[s].d,was=G(g).over;put('goals/'+g,{steps:{[s]:{d:on?key():null}}});
 for(const p in docs)if(p.startsWith('months/'))for(const[d,v]of live(docs[p].d))for(const[n,q]of live(v.k))if(q.g==g&&q.p==s&&q.t&&!q.a==on&&!q.r)putDay(p.slice(7)+'-'+d,{k:{[n]:{a:on?clock():null}}}); // 清单里写着同一步的，也一起
 changed();if(!on){SND.tap();return}SND.done();floatAt(el,'+'+XP.step);levelUp(1300);overNow(g,was)}
function addNum(g,n){const o=goalOf(g),t=key(),was=G(g).over,first=!addsOf(o).some(([,a])=>a.d==t),a=id();put('goals/'+g,{adds:{[a]:{n,d:t,o:order()}}});changed();SND.done();
 note(`「${o.t}」${n>0?'加了':'减了'} ${num(Math.abs(n))} ${unit(o)}`+(first?`，+${XP.add}`:'')+'。',()=>{put('goals/'+g,{adds:{[a]:null}});changed()});levelUp(1300);overNow(g,was)}
function win(g){put('goals/'+g,{won:key()});closePop();changed();SND.win();levelUp(600)}

// ── 奖励 ─────────────────────────────────────────────────
function buy(r){const o=shopDoc().rewards?.[r];if(!o||T.coins<o.p){note(`还差 ${num(o.p-T.coins)} 个金币。`);return}const b=id();put('me/shop',{buys:{[b]:{t:o.t,p:o.p,d:key()}}});changed();SND.win();note(`换了「${o.t}」，去享受吧。`,()=>{put('me/shop',{buys:{[b]:null}});changed()})}

// ── 升级：打倒一只，换下一只 ──────────────────────────────────────
let lvT=0;
function levelUp(ms=0){clearTimeout(lvT);lvT=setTimeout(()=>{if(mode=='wait'||pop.open||talk.open||T.lv.l<=(main().lv||1))return;const was=main().lv||1,f=foeOf(was),l=T.lv.l,x=foeOf(l);put('me/main',{lv:l});SND.win();
 openPop(`<div class="ko"><div class="scene still" style="background-image:url(art/scene-${two((was-1)%SCENES+1)}.webp)">${heroSpr(heroId(),'me yay')}${foeSpr(f,'foe down')}</div><h2>打倒了${f.name}</h2><p class="big0">升到 ${l} 级</p><p>${ic('coin',22)} 金币 +${KO*(l-was)}</p><p class="soft">下一只是${x.name}，${need(l)} 血。</p><div class="two"><button type="button" class="big x">接着打</button></div></div>`,'win',()=>render())},calm?0:ms)}
function winPop(g){const o=goalOf(g);if(!o?.t||o.won)return;SND.win();openPop(`<div class="ko">${ic('cup',88)}<h2>目标做到了</h2><p class="big0 u">${esc(o.t)}</p>${o.gift?`<p>说好的奖励：<b>${esc(o.gift)}</b></p>`:''}<p class="soft">经验和金币各 +${XP.win}</p><div class="two">${btn('win:'+g,'收下','big')}</div></div>`,'win')}
