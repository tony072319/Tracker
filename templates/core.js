'use strict';
// 三个模板共用：规则、示例内容、日记、说一句、弹窗、声音、换模板。
// 角色在 art.js 和 pets.js，画面各在 planet.js（小星球）、battle.js（打怪）、camp.js（养成）。

const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,wait=ms=>new Promise(r=>setTimeout(r,ms)),pick=a=>a[Math.random()*a.length|0],now=()=>performance.now()/1000;
const hash=(a,b=0)=>{let h=Math.imul(a+11,374761393)+Math.imul(b+7,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const fill=(el,html)=>{el.innerHTML=html;inkAll(el)};

// ── 规则：想改经验和升级节奏，改这里 ─────────────────────────
const CAT=[{n:'身体',a:'力量'},{n:'学习',a:'智慧'},{n:'工作',a:'毅力'},{n:'生活',a:'人缘'}];
const SIZE=[{n:'小事',x:10},{n:'正事',x:20},{n:'硬仗',x:50}];
const NOTE_XP=10,CLEAR_XP=30;
const need=l=>100*l; // 几级升下一级，就要几百点
const level=x=>{let l=1;while(x>=need(l))x-=need(l++);return{l,x,n:need(l)}};
const sum=a=>a.reduce((s,k)=>s+SIZE[k.s].x,0),full=d=>!d.left&&d.list.length>2;
const dayXp=d=>sum(d.list)+(d.note?NOTE_XP:0)+(full(d)?CLEAR_XP:0);
const RULES=`<ul class="rules"><li>小事 +10，正事 +20，硬仗 +50，记一笔 +10。当天全做完再 +30。</li><li>几级升下一级，就要几百点：1 级要 100，7 级要 700。</li><li>没做完不扣分，也不掉级，挪到明天接着来。</li><li>照一天 90 点算：一周到 4 级，一个月到 7 级，一年到 26 级。</li></ul>`;

// ── 日期 ─────────────────────────────────────────────────
const dayAgo=n=>{const d=new Date;d.setDate(d.getDate()-n);return d};
const week=d=>'日一二三四五六'[d.getDay()],md=d=>d.getMonth()+1+'月'+d.getDate()+'日';
const clock=()=>{const d=new Date;return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};

// ── 示例内容（正式版从存档读） ───────────────────────────────
const POOL=[['跑步 3 公里',0,1],['拉伸 15 分钟',0,0],['健身 45 分钟',0,1],['十一点前睡',0,0],['散步半小时',0,1],['背 20 个单词',1,0],['看书 30 页',1,1],['听一节课',1,1],['练字一页',1,0],['回完邮件',2,0],['开周会',2,0],['写周报',2,1],['改完初稿',2,2],['整理报销单',2,1],['买菜做饭',3,1],['拖地',3,0],['洗衣服',3,0],['给家里打电话',3,0],['收拾房间',3,1],['和朋友吃饭',3,1]];
const RECENT=[
 [['07:40','跑步 3 公里',0,1],['09:10','回完邮件',2,0],['12:50','看书 15 页',1,1],['18:30','买菜做饭',3,1],['21:00','拖地',3,0]],
 [['10:00','开周会',2,0],['16:20','改完初稿',2,2],['20:40','给家里打电话',3,0],['22:50','十一点前睡',0,0]],
 [['08:05','背 20 个单词',1,0],['13:30','听一节课',1,1],['19:15','看书 30 页',1,1],['21:30','洗衣服',3,0]],
 [['20:10','散步半小时',0,1]],
 [['07:30','健身 45 分钟',0,1],['08:30','拉伸 15 分钟',0,0],['11:00','写周报',2,1],['15:10','寄快递',3,0],['19:00','给花浇水',3,0],['21:20','看书 20 页',1,1]],
 [['10:20','收拾房间',3,1],['12:30','和朋友吃饭',3,1],['17:00','理发',3,0],['20:30','跑步 2 公里',0,1]]];
const NOTES={1:'跑到第二公里就不想跑了，还是跑完了。',2:'初稿终于交出去了。',4:'今天很累，散了个步，也算数。',6:'好久没见老朋友，聊到店里打烊。',11:'第一次一口气看完三十页。',17:'下雨，在家待着也挺好。'};
const item=([at,t,c,s])=>({at,t,c,s});
const past=n=>{ // 第 n 天前
 if(n<=6)return{list:RECENT[n-1].map(item),note:NOTES[n],left:n==4?3:n==3?1:0};
 if(n==13||n==20)return{list:[],left:0};
 const list=[],used={};for(let i=0,m=3+(hash(n,1)*4|0);i<m;i++){let p=hash(n,i+5)*POOL.length|0;while(used[p])p=(p+7)%POOL.length;used[p]=1;list.push(item([String(8+i*2).padStart(2,'0')+':'+(10+(hash(n,i)*49|0)),...POOL[p]]))}
 return{list,note:NOTES[n],left:hash(n,3)<.3?1:0}};
let busy=false; // 一次放进好几件做完的，等都演完再发奖
let S={total:2760,claimed:7,cleared:false,id:20,
 tasks:[{id:1,t:'早起，七点下床',c:0,s:0,at:'07:02',gain:960},{id:2,t:'背 20 个单词',c:1,s:0,at:'08:15',gain:960},{id:3,t:'跑步 30 分钟',c:0,s:1},{id:4,t:'看书 20 页',c:1,s:1},{id:5,t:'写完项目方案',c:2,s:2},{id:6,t:'洗衣服',c:3,s:0},{id:7,t:'给家里打电话',c:3,s:0}],
 notes:[{at:'08:40',t:'楼下的豆浆今天是热的，开心。'}],
 own:['小鸡','信箱','小猫','路灯','小熊','小猪'], // 小星球：每升一级挑一个
 gear:['小芽','草帽','平底锅','贝雷帽','猫耳朵','大铅笔'],wear:{hat:'小芽',hold:'木剑'}, // 打怪、养成：每升一级开一个箱子
 pets:[{i:0,l:7,f:1,day:24},{i:2,l:4,f:0,day:17},{i:1,l:5,f:0,day:11}],cookie:17000,away:8,caught:[], // 养成：收服了谁（第几只、几级、第几个样子、几天前）、饼干、出门几小时了、收服过第几波大怪
 days:Array.from({length:27},(_,i)=>past(i+1))};
const todo=()=>S.tasks.filter(t=>!t.at),done=()=>S.tasks.filter(t=>t.at);
const logOf=(list,notes=[])=>[...list,...notes.map(n=>({...n,note:n}))].sort((a,b)=>a.at==b.at?(a.ord||0)-(b.ord||0):a.at<b.at?-1:1);

// ── 做完、撤回、升级 ─────────────────────────────────────────
const VIEWS={};let tpl='camp';const view=()=>VIEWS[tpl];
function finish(id,el){
 const k=S.tasks.find(t=>t.id===id);if(!k||k.at)return;
 const from=el?.getBoundingClientRect(),lv=level(S.total).l;k.at=clock();k.ord=Date.now()+Math.random();S.total+=SIZE[k.s].x;
 const clear=!S.cleared&&S.tasks.length>2&&!todo().length;if(clear){S.cleared=true;S.total+=CLEAR_XP}
 view().done(k,from,clear,level(S.total).l>lv,el);
}
function undo(id){
 const k=S.tasks.find(t=>t.id===id);if(!k?.at)return;k.at=null;S.total-=SIZE[k.s].x;if(S.cleared){S.cleared=false;S.total-=CLEAR_XP}SND.tap();view().undo(k);
}
// 奖励等画面演完再弹，一级一级给；撤回再做完，不会重复给
async function reward(ms){await wait(calm?0:ms);if(busy||pend.size||pop.open||talk.open||level(S.total).l<=S.claimed)return;S.claimed++;SND.up();view().reward(S.claimed)}
// 经验条：升级时先填满，再从头长
function setBar(el,L){const w=L.x/L.n*100+'%',up=el.dataset.l&&+el.dataset.l<L.l;el.dataset.l=L.l;if(!up||calm){el.style.width=w;return}
 el.style.width='100%';setTimeout(()=>{el.style.transition='none';el.style.width='0';el.offsetWidth;el.style.transition='';el.style.width=w},420)}

// ── 一句话拆成几条。正式版交给 Claude 拆，这里先用几条简单规则 ────────
const RULE=[/跑|走|步|健身|运动|游泳|瑜伽|拉伸|睡|早起|起床|喝水|吃药|球|骑|公里|俯卧撑|深蹲|体检/,/书|读|学|背|单词|英语|课|练|琴|考|题|复习|笔记/,/方案|报告|周报|邮件|会议|开会|周会|客户|项目|简历|面试|代码|表格|合同|稿|报销|加班/];
const catOf=t=>{const i=RULE.findIndex(r=>r.test(t));return i<0?3:i};
const sizeOf=t=>/方案|报告|项目|考试|面试|大扫除|初稿|[两二三四五六七八九十\d]\s*个?(半)?小时/.test(t)?2:/分钟|公里|页|半小时|小时|节课|健身|练|做饭/.test(t)?1:0;
const parse=text=>text.split(/[，,。.;；！!？?\n、]+|然后|还有|接着|另外|顺便|以及/).map(s=>s.trim()).filter(s=>s.length>1).map(raw=>{
 const plan=/要|记得|准备|打算|别忘|明天|晚上|待会|等会|等下|下午/.test(raw),feel=/觉得|感觉|心情|开心|难过|好累|有点累|真好|烦/.test(raw);
 const kind=feel?2:!plan&&/了|过$/.test(raw)?1:0; // 0 要做 1 做完了 2 记一笔
 const t=kind==2?raw:raw.replace(/^(嗯|呃|啊|那个|就是|我|今天|刚才|刚刚|已经|帮我|加一个|加个|还)+/,'').replace(/^(早上|上午|中午|下午|晚上|明天)?(我)?(还)?(记得|别忘了|准备|打算|要|得|想)+(去)?/,'$1')||raw;
 return{kind,t,c:catOf(t),s:sizeOf(t)}});

// ── 日记：四周一眼看完，下面一天一段。小星球和养成共用 ─────────────────────
const NAME=n=>['今天','昨天','前天'][n]||`${n} 天前`,plantPic=(k,s)=>k.note?pic('note',s):pic('plant:'+k.c,s);
const pts=n=>n?dayXp(S.days[n-1]):sum(done())+S.notes.length*NOTE_XP+(S.cleared?CLEAR_XP:0);
function diaryHtml(on,mark=()=>null){ // on：正在看第几天前；mark(n)：那天有什么大事，给 {pic,t}
 const all=[...Array(28)].map((_,j)=>27-j);
 return`<div class="bcal"><div class="cal">${all.slice(0,7).map(i=>`<b>${week(dayAgo(i))}</b>`).join('')}${all.map(i=>{const m=mark(i);return`<button type="button" data-go="${i}" class="${i==on?'on':''}" aria-label="${md(dayAgo(i))}，${pts(i)} 点${m?'，'+m.t:''}">${m?pic(m.pic,36):pts(i)?pic('star',13+Math.min(pts(i),140)/140*21):'<i></i>'}</button>`}).join('')}</div><p class="soft">星越大，那天做得越多。</p></div>
 <div class="bdays">${[0,...all.slice(0,27).reverse()].map(n=>{const d=S.days[n-1],b=n?null:logOf(done(),S.notes),m=mark(n);return`<article data-day="${n}"><h3>${n<3?NAME(n):md(dayAgo(n))} 周${week(dayAgo(n))}<b>${pts(n)?'+'+pts(n):''}</b></h3>${m?`<p class="did">${pic(m.pic,38)}<span>${m.t}</span></p>`:''}${b?b.map(k=>`<p class="did">${plantPic(k,26)}<span>${esc(k.t)}</span>${k.id?`<button type="button" data-undo="${k.id}" aria-label="撤回：${esc(k.t)}">撤回</button>`:''}</p>`).join('')||'<p>还没做完什么。</p>':`${d.note?`<p class="note">${esc(d.note)}</p>`:''}<p>${d.list.length?esc(d.list.map(k=>k.t).join('、')):'歇了一天。'}</p>`}</article>`}).join('')}<p class="soft">示例内容，刷新会还原。</p></div>`}

// ── 声音 ─────────────────────────────────────────────────
let AC=null,mute=false;
const beep=(seq,type='triangle',vol=.09)=>{if(mute)return;try{AC??=new AudioContext;const t0=AC.currentTime;for(const[f,at,d,to]of seq){const o=AC.createOscillator(),v=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t0+at);if(to)o.frequency.exponentialRampToValueAtTime(to,t0+at+d);v.gain.setValueAtTime(vol,t0+at);v.gain.exponentialRampToValueAtTime(.0001,t0+at+d);o.connect(v).connect(AC.destination);o.start(t0+at);o.stop(t0+at+d)}}catch{}};
const SND={tap:()=>beep([[520,0,.06]]),pop:()=>beep([[300,0,.13,880],[1040,.11,.12]]),hit:()=>beep([[240,0,.16,70]],'square',.05),up:()=>beep([[523,0,.12],[659,.1,.12],[784,.2,.12],[1047,.3,.4]]),open:()=>beep([[392,0,.1],[523,.09,.1],[784,.18,.1],[1175,.27,.45]])};

// ── 飘字、飞过去的小图 ─────────────────────────────────────────
function floatText(x,y,text,cls=''){const e=document.createElement('b');e.className='float '+cls;e.textContent=text;e.style.left=x+'px';e.style.top=y+'px';document.body.append(e);e.animate(calm?[{opacity:1},{opacity:0}]:[{transform:'translate(-50%,0) scale(.4)'},{transform:'translate(-50%,-24px) scale(1.25)',offset:.2},{transform:'translate(-50%,-30px) scale(1)',offset:.35},{transform:'translate(-50%,-38px) scale(1)',offset:.75,opacity:1},{transform:'translate(-50%,-52px) scale(1)',opacity:0}],{duration:1200,easing:'ease-out'}).onfinish=()=>e.remove()}
function fly(from,x,y,html){if(calm||!from)return Promise.resolve();const e=document.createElement('div');e.className='fly';fill(e,html);document.body.append(e);const x0=from.left+30,y0=from.top+from.height/2,to=(X,Y,s,r)=>`translate(${X}px,${Y}px) translate(-50%,-50%) rotate(${r}deg) scale(${s})`;
 return e.animate([{transform:to(x0,y0,1,0),easing:'ease-out'},{transform:to((x0+x)/2,Math.min(y0,y)-60,1.5,180),offset:.55,easing:'ease-in'},{transform:to(x,y,.7,360)}],{duration:620}).finished.then(()=>e.remove())}

// ── 弹窗 ─────────────────────────────────────────────────
const pop=$('#pop');
function openPop(html,cls=''){pop.className=cls;fill(pop,html);pop.scrollTop=0;if(!pop.open)pop.showModal()}
pop.addEventListener('click',e=>{if(e.target===pop&&!pop.classList.contains('must')||e.target.closest('.x')){SND.tap();pop.close()}});
pop.addEventListener('close',()=>pop.classList.contains('must')?pop.showModal():reward(500)); // must：得挑完才能关
pop.addEventListener('cancel',e=>{if(pop.classList.contains('must'))e.preventDefault()});
const head=t=>`<div class="dh"><h2>${t}</h2><button type="button" class="x" aria-label="关掉">×</button></div>`;

// ── 说一句 ────────────────────────────────────────────────
const talk=$('#talk'),said=$('#said'),mic=$('#mic'),hint=$('#hint');
let dict,listening=false,heard='',got=[];
const KIND=['要做','做完了','记一笔'],EXAMPLE='今天跑了三公里，晚上要看书二十页，记得洗衣服，今天心情真好';
const rowOf=(o,i,where)=>`<li data-i="${i}" data-w="${where}"><input value="${esc(o.t)}" aria-label="内容" autocomplete="off"><span>${where=='got'?`<button type="button" class="k${o.kind}" data-f="kind" aria-label="${KIND[o.kind]}，点一下换">${KIND[o.kind]}</button>`:''}${o.kind==2?`<em>+${NOTE_XP}</em>`:`<button type="button" class="c${o.c}" data-f="c" aria-label="类别：${CAT[o.c].n}，点一下换">${CAT[o.c].n}</button><button type="button" data-f="s" aria-label="大小：${SIZE[o.s].n}，点一下换">${SIZE[o.s].n} +${SIZE[o.s].x}</button>`}<button type="button" class="rm" data-f="rm" aria-label="去掉这条">×</button></span></li>`;
function drawTalk(){
 $('#got').innerHTML=got.map((o,i)=>rowOf(o,i,'got')).join('');
 const a=todo();$('#nowh').hidden=!a.length||got.length>0;$('#now').innerHTML=got.length?'':a.map((o,i)=>rowOf(o,i,'now')).join('');
 $('#put').textContent=got.length?`放进今天，${got.length} 条`:'放进今天';$('#put').disabled=!got.length;$('#demo').hidden=got.length>0;
}
const hearing=()=>{got=parse(said.value);drawTalk()};
function micState(on){listening=on;mic.classList.toggle('on',on);mic.setAttribute('aria-pressed',on);$('#mict').textContent=on?'说完了':'开始说';if(on)hint.textContent='在听，一口气说几件都行。'}
function listen(){ // 必须直接在点击里调用
 if(!dict){said.focus();hint.textContent=dict===null?'这里的网页用不了麦克风。点输入框，用键盘上的话筒说，效果一样。':'麦克风还在准备，先打字也行。';return}
 if(listening){dict.stop();return}
 heard=said.value;hint.textContent='';dict.start().catch(e=>{micState(false);hint.textContent=e?.code==='not_granted'?'没有麦克风权限，打字也行。':'没听到，再点一次试试。'})}
function openTalk(){said.value='';got=[];hint.textContent='一口气说几件都行，说完自动拆开。';$('#talkh').textContent=view().talk;drawTalk();talk.showModal();listen()}
talk.addEventListener('click',e=>{if(e.target===talk||e.target.closest('.x')){talk.close();return}
 const b=e.target.closest('[data-f]');if(!b)return;const li=b.closest('li'),w=li.dataset.w,i=li.dataset.i,o=(w=='got'?got:todo())[+i],f=b.dataset.f;SND.tap();
 if(f=='rm'){if(w=='got')got.splice(+i,1);else S.tasks=S.tasks.filter(t=>t!==o)}else o[f]=(o[f]+1)%(f=='c'?4:3);
 drawTalk();talk.querySelector(`[data-w=${w}][data-i="${i}"] [data-f=${f}]`)?.focus()});
talk.addEventListener('input',e=>{if(e.target===said){hearing();return}const li=e.target.closest('li');if(li)(li.dataset.w=='got'?got:todo())[+li.dataset.i].t=e.target.value});
talk.addEventListener('close',()=>{if(listening)dict.stop();view().render();reward(900)});
mic.onclick=listen;$('#demo').onclick=()=>{said.value=EXAMPLE;hearing()};
$('#talkf').onsubmit=async e=>{e.preventDefault();const list=got.filter(o=>o.t.trim()),did=[];got=[];
 for(const o of list){const t=o.t.trim();if(o.kind==2){S.notes.push({at:clock(),t,ord:Date.now()});S.total+=NOTE_XP}else{const k={id:++S.id,t,c:o.c,s:o.s};S.tasks.push(k);if(o.kind==1)did.push(k.id)}}
 busy=did.length>0;talk.close();view().added(list);for(const id of did){await wait(calm?0:900);finish(id)}
 busy=false;if(did.length)reward(2600)};

// ── 换模板、启动 ─────────────────────────────────────────────
function setTpl(t){view().leave?.();tpl=VIEWS[t]?t:'camp';document.body.dataset.t=tpl;document.querySelectorAll('[data-tpl]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tpl==tpl));view().size();view().render();reward(700);try{history.replaceState(null,'','#'+tpl)}catch{}}
document.querySelectorAll('[data-tpl]').forEach(b=>b.onclick=()=>{SND.tap();setTpl(b.dataset.tpl)});
addEventListener('hashchange',()=>{const t=location.hash.slice(1);if(VIEWS[t]&&t!=tpl)setTpl(t)});
document.querySelectorAll('[data-talk]').forEach(b=>b.onclick=openTalk);
$('#snd').onclick=e=>{mute=!mute;e.currentTarget.setAttribute('aria-pressed',!mute);e.currentTarget.textContent=mute?'静音':'有声';SND.tap()};
const font=async()=>{try{const f=new FontFace('mk',await(await fetch('assets/yuanti.woff2')).arrayBuffer());document.fonts.add(await f.load())}catch{}};
async function boot(saved){
 if(saved?.S){S=saved.S;tpl=saved.tpl}else if(VIEWS[location.hash.slice(1)])tpl=location.hash.slice(1);
 await Promise.race([font(),wait(4000)]);document.body.classList.add('ready');setTpl(tpl);
 new ResizeObserver(()=>view().size()).observe($('#app'));
 let last=0;const loop=t=>{const dt=clamp((t-last)/1000,0,.05);last=t;view().draw(t/1000,dt);requestAnimationFrame(loop)};requestAnimationFrame(loop);
 dict=await window.claude?.use?.('dictation')??null;
 if(talk.open)hint.textContent=dict?'麦克风好了，点「开始说」。':hint.textContent.replace('麦克风还在准备，','');
 if(dict){dict.onPartial(({text})=>{said.value=heard+text;hearing()});dict.onFinal(({text})=>{heard+=text;said.value=heard;hearing()});dict.onState(({state})=>micState(state=='listening'))}
}
addEventListener('DOMContentLoaded',()=>{const h=window.claude?.hot;h?.snapshot?.(()=>({S,tpl}));h?.ready?h.ready(boot):boot(h?.data)});
