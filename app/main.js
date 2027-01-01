'use strict';
// 启动、换页、点了哪个按钮做什么。

const sheet=$('#sheet');let today=key(),shown='';
// 换了哪天、哪页，滚回最上面；别的时候只把变了的地方换掉
function render(){
 if(mode=='wait')return;put_(sheet,PAGES[page]());const at=page=='goal'?'goals':page;
 $$('#dock [data-p]').forEach(b=>b.dataset.p==at?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));$('#demo').hidden=mode!='demo';drawScene()}
function go(p,a='',quiet){
 if(!PAGES[p])p='today';if(p=='goal'&&!goalOf(a)?.t){p='goals';a=''}const same_=p==page&&a==arg;page=p;arg=a;document.body.dataset.page=p;
 if(!same_)sheet.replaceChildren();render();if(!same_)sheet.scrollTop=0;if(!quiet)try{const h='#'+[p,a].filter(Boolean).join('-');if(location.hash!=h)location.hash=h}catch{}}
const route=()=>{const[p,...a]=location.hash.slice(1).split('-');return[PAGES[p]?p:'today',a.join('-')]};
addEventListener('hashchange',()=>{const[p,a]=route();if(mode!='wait'&&(p!=page||a!=arg))go(p,a,true)});

// ── 点了做什么 ─────────────────────────────────────────────
const sure=el=>{if(el.dataset.sure)return true;el.dataset.sure=1;const t=el.textContent;el.textContent='再点一次就删';setTimeout(()=>{delete el.dataset.sure;if(el.isConnected)el.textContent=t},3000);return false}; // 删大东西要点两次
const back=(text,path,patch,undo)=>{put(path,patch);changed();note(text,()=>{put(path,undo);changed()})};
const noAI=e=>note(['none','not_granted'].includes(e?.code)?'这里用不了 Claude，自己写几步吧。':'这次没分好，再点一次试试。');
const ACT={
 go:([p,a])=>{closePop();if(p=='today')view=key();go(p,a)},talk:()=>openTalk(),shut:()=>closePop(),start:()=>startPop(),
 day:([k])=>{view=k;render()},see:([k])=>{view=k;go('today')},cat:([c])=>{catF=c==null||+c==catF?null:+c;render()},fin:([k,n],el)=>finish(k,n,el),task:([k,n])=>taskPop(k,n),drop:([k,n])=>{dropPop();dropTask(k,n)},endrule:([k,n])=>{dropPop();endRule(k,n)},
 oldopen:()=>{oldOpen=!(oldOpen??leftover().length<4);render()},pullall:()=>pullAll(),pull:([k,n])=>{moveTask(k,n,key());changed()},
 check:([h,k],el)=>check(h,k,el),habit:([h])=>habitPop(h),hadd:([h,k,by])=>addHit(h,k,+by),unhabit:([h])=>{dropPop();back('不再提醒这个习惯。以前打的卡都还在。','me/habits',{[h]:{off:1}},{[h]:{off:null}})},
 mood:([k,m],el)=>setMood(k,+m,el),
 calm:([n])=>{calM=+n?addMon(calM,+n):monOf(key());calD=calM==monOf(key())?key():calM+'-01';render()},pick:([k])=>{calD=k;render();if(innerWidth<900)sheet.querySelector('.daycard')?.scrollIntoView({behavior:calm?'auto':'smooth',block:'nearest'})},
 stby:([w])=>{stBy=w;stD='';render()},stm:([n])=>{stK=+n?stBy=='week'?shift(stK,7*n):addMon(monOf(stK),+n)+'-01':key();stD='';render()},bar:([k])=>{stD=stD==k?'':k;render()},diarymore:()=>{diaryN+=60;render()},
 gtab:([t])=>{goalTab=t;render()},newgoal:()=>goalPop(),editgoal:([n])=>goalPop(n),step:([g,s],el)=>doStep(g,s,el),stepop:([g,s])=>stepPop(g,s),winpop:([n])=>winPop(n),win:([n])=>win(n),
 delstep:([g,s])=>{dropPop();const x=clone(goalOf(g).steps[s]);back(`删掉了「${x.t}」。`,'goals/'+g,{steps:{[s]:null}},{steps:{[s]:x}})},
 plan:([g,s])=>{closePop();const o=goalOf(g),t=o.steps[s].t;addTask(key(),{t,c:o.c,s:Math.max(1,sizeOf(t)),g,p:s});changed();SND.done();note('放进今天了。')},
 deladd:([g,a])=>back('删掉了这一笔。','goals/'+g,{adds:{[a]:null}},{adds:{[a]:clone(goalOf(g).adds[a])}}),
 offgoal:([n])=>{dropPop();back('收起来了。在「目标」最右边那一栏。','goals/'+n,{off:1},{off:null});go('goals')},ungoal:([n])=>{put('goals/'+n,{off:null});changed()},
 delgoal:([n],el)=>{if(!sure(el))return;const t=goalOf(n).t;dropPop();back(`删掉了「${t}」。`,'goals/'+n,{t:null},{t});go('goals')},
 split:async([n],el)=>{const g=goalOf(n);el.disabled=true;el.textContent='Claude 在想，等几秒';try{const a=await splitGoal(g.t,g.due);if(!a.length)throw 0;put('goals/'+n,{steps:Object.fromEntries(a.map(t=>['c'+id(),{t,o:order()}]))});SND.done();note('分好了，不合适就改。')}catch(e){noAI(e)}el.disabled=false;el.textContent='';changed()},
 splitform:async(_,el)=>{const f=form(),t=f.elements.t.value.trim(),was=el.textContent;if(!t){f.elements.t.focus();note('先写想做成什么。');return}el.disabled=true;el.textContent='Claude 在想，等几秒';try{const a=await splitGoal(t,f.elements.due.value);if(!a.length)throw 0;f.elements.steps.value=a.join('\n');f.elements.steps.rows=Math.max(3,a.length)}catch(e){noAI(e)}el.disabled=false;el.textContent=was},
 stick:(_,el)=>el.setAttribute('aria-pressed',el.getAttribute('aria-pressed')!='true'),srm:(_,el)=>el.closest('li').remove(),sadd:()=>moreStep(),
 reward:([r])=>rewardPop(r),price:([n])=>{form().elements.p.value=n},buy:([r])=>buy(r),unbuy:([b])=>back('撤回了，金币还给你。','me/shop',{buys:{[b]:null}},{buys:{[b]:clone(shopDoc().buys[b])}}),delreward:([r])=>{dropPop();const o=clone(shopDoc().rewards[r]);back(`删掉了「${o.t}」。`,'me/shop',{rewards:{[r]:null}},{rewards:{[r]:o}})},
 hero:()=>heroPop(),pickhero:([h])=>{put('me/main',{hero:h});closePop();changed();cheer()},newhero:([h],el)=>{newHero=h;el.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b==el))},
 mute:()=>{mute=!mute;mem.set('dagui.mute',mute?'1':null);render()},plain:()=>{noPic=!noPic;mem.set('dagui.nopic',noPic?'1':null);render()},copyall:()=>copyPop(),copynow:async()=>{const e=$('#alltext');e.focus();e.select();let ok=false;try{await navigator.clipboard.writeText(e.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}note(ok?'复制好了，去贴吧。':'没复制成。长按上面的字，全选，拷贝。')},
 unsay:([i])=>unsay(+i)};
const LOUD=['fin','check','mood','step','win','buy','hadd','newhero']; // 自己会出声的
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(!b||b.disabled||!b.dataset.do)return;const[n,...a]=b.dataset.do.split(':');if(!LOUD.includes(n))SND.tap();ACT[n]?.(a.map(x=>x||undefined),b)});

// 一件事里加一步：加号和回车都行
function moreStep(){const e=form().elements.more,t=e.value.trim();if(t){pop.querySelector('.stp').insertAdjacentHTML('beforeend',stepLi('s'+id(),{t}));e.value=''}e.focus()}
pop.addEventListener('keydown',e=>{if(e.key=='Enter'&&!e.isComposing&&e.target.name=='more'){e.preventDefault();moreStep()}});

// ── 页面里直接写的：加一件事、加一步、记一笔、为目标做一件 ─────────────────────────
const SUBMIT={
 quick(f,e){const k=e.dataset.day,o=f.t.trim()?oneLine(f.t,k):null;if(!o){if(f.t.trim())note('要做什么？写具体一点。');else taskPop(k);return}const n=addTask(o.day,o);if(o.day!=k)note(`放到${near(o.day)||md(o.day)}了。`,()=>{o.e?put('me/repeats',{[n]:null}):putDay(o.day,{k:{[n]:null}});changed()});else if(o.e)note(`${howOften(ruleOf(n))}都会出现。`);SND.done();return true},
 addstep(f,e){const t=f.t.trim(),g=e.dataset.goal;if(!t)return;put('goals/'+g,{steps:{['s'+id()]:{t,o:order()}}});SND.done();return true},
 gtask(f,e){const g=e.dataset.goal,o=f.t.trim()&&oneLine(f.t,key());if(!o)return;addTask(o.day,{...o,c:goalOf(g).c,g});if(o.day!=key())note(`放到${near(o.day)||md(o.day)}了。`);SND.done();return true},
 addnum(f,e){const n=toNum(f.n);if(!n){note('这次多少？填一个数。');return}document.activeElement?.blur?.();addNum(e.dataset.goal,n);return true}};
sheet.addEventListener('submit',e=>{e.preventDefault();const f=e.target;if(SUBMIT[f.dataset.form]?.(Object.fromEntries(new FormData(f)),f)){f.reset();changed()}});
let noteT=0;
sheet.addEventListener('input',e=>{const t=e.target,k=t.dataset.note;if(k){t.style.height='auto';t.style.height=t.scrollHeight+4+'px';clearTimeout(noteT);noteT=setTimeout(()=>setNote(k,t.value),900)}else if(t.dataset.find!=null&&!e.isComposing){find=t.value;diaryN=40;render()}});
sheet.addEventListener('compositionend',e=>{if(e.target.dataset.find!=null){find=e.target.value;render()}});
sheet.addEventListener('change',e=>{const k=e.target.dataset.note;if(k){clearTimeout(noteT);setNote(k,e.target.value);render()}});
// 新加的时候，名字写到一半先替你猜好分类，自己点过就不猜了
pop.addEventListener('input',e=>{const f=e.target.form;if(!f?.dataset.new)return;if(['c','ic'].includes(e.target.name)){f.dataset[e.target.name]=1;return}if(e.target.name!='t')return;const t=e.target.value,set=(n,v)=>{const r=!f.dataset[n]&&f.querySelector(`[name=${n}][value="${v}"]`);if(r)r.checked=true};set('c',catOf(t));set('ic',habitIc({t,c:catOf(t)}))});

// 过了半夜：还看着「今天」的，跟着换到新的一天
const tickDay=()=>{if(mode=='wait'||document.hidden)return;const k=key();if(k!=today){if(view==today)view=k;if(calD==today)calD=k;if(stK==today)stK=k;today=k;changed()}else if(!pop.open&&!talk.open)render()};
setInterval(tickDay,60000);document.addEventListener('visibilitychange',tickDay);

function ready(){tally();if(mode=='demo')docs['me/main'].lv=T.lv.l;const first=!shown;if(shown&&shown!=mode&&pop.open)dropPop();shown=mode;document.body.classList.add('ready');if(first){const[p,a]=route();go(p,a,true)}changed();levelUp(1500)}
function boot(saved){$$('[data-gl]').forEach(e=>e.innerHTML=gl(e.dataset.gl,+e.dataset.size||26)+e.innerHTML);if(saved?.hash)try{location.hash=saved.hash}catch{}connect();micReady()}
addEventListener('DOMContentLoaded',()=>{const h=window.claude?.hot;h?.snapshot?.(()=>({hash:location.hash}));h?.ready?h.ready(boot):boot(h?.data)});
