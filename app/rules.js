'use strict';
// 规则和算账。经验、金币、等级都不单独存，每次从「做过什么」现算，所以撤回不会算错。

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,wait=ms=>new Promise(r=>setTimeout(r,ms)),pick=a=>a[Math.random()*a.length|0],now=()=>performance.now()/1000;
const hash=(a,b=0)=>{let h=Math.imul(a+11,374761393)+Math.imul(b+7,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const live=o=>Object.entries(o||{}).filter(([,v])=>v),byO=(a,b)=>(a[1].o||0)-(b[1].o||0); // 删掉的在存档里是 null
const num=n=>Math.round(n).toLocaleString('en-US');

// ── 规则：想改快慢，改这里 ───────────────────────────────────────
const CAT=[{n:'身体',a:'体力'},{n:'学习',a:'智慧'},{n:'工作',a:'干劲'},{n:'生活',a:'快乐'},{n:'钱',a:'财运'},{n:'家人',a:'人缘'}];
const SIZE=[{n:'小事',x:10},{n:'正事',x:20},{n:'硬仗',x:50}];
const XP={habit:10,mood:10,clear:30,step:50,add:10,win:300}; // 打卡、记心情、一天全做完、目标走一步、目标记一笔、打赢大怪
const need=l=>100*l;        // 自己：几级升下一级，就要几百点
const GROW=[5,10];          // 伙伴：几级升下一级，就要打卡几次；到 5 级、10 级变样子
const AREA=l=>25*l*(l+1);   // 小岛：一类事一共要多少点，房子才到 l 级
const CAP=12;               // 不在的时候，伙伴最多替你捡 12 小时
const level=x=>{let l=1;while(x>=need(l))x-=need(l++);return{l,x,of:need(l)}};
const petLv=n=>{let l=1;while(n>=l)n-=l++;return{l,x:n,of:l,f:l>=GROW[1]?2:l>=GROW[0]?1:0}};
const areaLv=x=>{let l=0;while(x>=AREA(l+1))l++;return{l,x:x-AREA(l),of:AREA(l+1)-AREA(l)}};
const TITLE=[[1,'新人'],[3,'冒险者'],[8,'老手'],[14,'高手'],[22,'宗师']],titleAt=l=>TITLE.filter(t=>t[0]<=l).at(-1)[1];
const RULES=`<ul class="rules"><li>小事 +10，正事 +20，硬仗 +50。打卡一次 +10，记心情 +10。</li><li>一天的事全做完（三件起）再 +30。目标走一步 +50，打赢一只大怪 +300。</li><li>得多少经验，就得多少金币。经验只涨不掉，金币拿去商店换东西。</li><li>几级升下一级，就要几百点。伙伴几级升下一级，就要打卡几次。</li><li>没做完不扣分。漏打一天，伙伴只是打个盹，不会清零。</li></ul>`;

// 升级开箱子能开出什么：名字、戴头上还是拿手里、稀有度
const RARE=['普通','稀有','传说'],ODDS=[65,28,7];
const GEAR=[...['小芽','草帽','贝雷帽','厨师帽','睡帽'].map(n=>[n,'hat',0]),...['平底锅','大铅笔','冰淇淋','雨伞'].map(n=>[n,'hold',0]),...['猫耳朵','兔耳朵','蘑菇帽','巫师帽','圣诞帽','海盗帽','耳机','花环'].map(n=>[n,'hat',1]),['气球','hold',1],['小灯笼','hold',1],...['皇冠','鲨鱼帽','宇航帽','小黄鸭'].map(n=>[n,'hat',2]),['星星棒','hold',2]];

// ── 日期。一天写成 2027-01-03 这样 ────────────────────────────────
const two=n=>String(n).padStart(2,'0'),key=(d=new Date)=>`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`;
const dateOf=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)},shift=(k,n)=>{const d=dateOf(k);d.setDate(d.getDate()+n);return key(d)};
const gap=(a,b)=>Math.round((dateOf(b)-dateOf(a))/864e5),clock=()=>{const d=new Date;return two(d.getHours())+':'+two(d.getMinutes())};
const near=k=>['前天','昨天','今天','明天','后天'][gap(key(),k)+2]||'',md=k=>`${+k.slice(5,7)}月${+k.slice(8)}日`,week=k=>'周'+'日一二三四五六'[dateOf(k).getDay()];
const until=k=>{const n=gap(key(),k);return n>0?`还有 ${n} 天`:n?`过了 ${-n} 天`:'就是今天'};
const isDay=k=>/^\d{4}-\d\d-\d\d$/.test(k)&&key(dateOf(k))==k;

// ── 存档里的东西怎么取 ─────────────────────────────────────────
let docs={}; // me/main、me/habits、me/shop、goals/编号、months/2027-01
const main=()=>docs['me/main']||{},habits=()=>live(docs['me/habits']).filter(([,h])=>!h.off).sort(byO),shopDoc=()=>docs['me/shop']||{};
const goals=()=>Object.keys(docs).filter(k=>k.startsWith('goals/')&&docs[k]?.t).map(k=>[k.slice(6),docs[k]]).sort(byO),goalOf=id=>docs['goals/'+id];
const dayOf=k=>docs['months/'+k.slice(0,7)]?.d?.[k.slice(8)]||{};
const tasksOf=k=>live(dayOf(k).k).filter(([,q])=>q.t).sort(byO),openOf=k=>tasksOf(k).filter(([,q])=>!q.a);
const stepsOf=g=>live(g.steps).sort(byO),addsOf=g=>live(g.adds).sort(byO);
// 前些天没做完的，最多往回找两周
const leftover=()=>{const a=[];for(let i=1;i<=14;i++){const k=shift(key(),-i);for(const[id,q]of openOf(k))a.push([id,q,k])}return a};

// ── 算账 ─────────────────────────────────────────────────
let T={};
function tally(){
 T={xp:0,cat:CAT.map(()=>0),idle:0,spent:0,habit:{},day:{},tasks:0,big:0,clear:0,moods:{},notes:0,wins:0,buys:0};
 const all=live(docs['me/habits']),cat=Object.fromEntries(all.map(([id,h])=>[id,h.c]));for(const[id]of all)T.habit[id]={n:0,last:'',days:[]};
 const D=k=>T.day[k]??={x:0,done:0,all:0},give=(k,x,c)=>{T.xp+=x;D(k).x+=x;if(c!=null)T.cat[c]+=x};
 for(const p in docs)if(p.startsWith('months/'))for(const[d,v]of live(docs[p].d)){const k=p.slice(7)+'-'+d,o=D(k);
  for(const[,q]of live(v.k)){o.all++;if(!q.a)continue;o.done++;T.tasks++;if(q.s==2)T.big++;give(k,SIZE[q.s]?.x||10,q.c)}
  if(v.f){T.clear++;give(k,XP.clear)}
  for(const[h]of live(v.h)){give(k,XP.habit,cat[h]);const t=T.habit[h];if(t){t.n++;t.days.push(k);if(k>t.last)t.last=k}}
  if(v.m!=null||v.n){give(k,XP.mood);if(v.m!=null)T.moods[v.m]=1;if(v.n)T.notes++}
  T.idle+=v.i||0}
 for(const id in T.habit)Object.assign(T.habit[id],petLv(T.habit[id].n));
 for(const[id,g]of goals()){const o=T['g:'+id]=measure(g);for(const[,s]of stepsOf(g))if(s.d)give(s.d,XP.step,g.c);for(const d of new Set(addsOf(g).map(([,a])=>a.d)))give(d,XP.add,g.c);if(g.won){T.wins++;give(g.won,XP.win,g.c)}o.id=id}
 for(const[,b]of live(shopDoc().buys)){T.spent+=b.p;T.buys++}
 T.coins=Math.max(0,T.xp+T.idle+(main().bonus||0)-T.spent);T.lv=level(T.xp);T.area=T.cat.map(areaLv)}
// 一个目标打到哪了：max 一共多少血，left 还剩多少
function measure(g){if(g.kind=='step'){const s=stepsOf(g),n=s.filter(([,x])=>x.d).length;if(!s.length)return{max:1,left:1,now:0,empty:true};return{max:s.length,left:s.length-n,now:n,over:s.length>0&&n==s.length}}
 const from=+g.from||0,to=+g.to||1,h=g.habit&&T.habit[g.habit],at=from+(h?h.days.filter(k=>k>=(g.made||'')).length:addsOf(g).reduce((s,[,a])=>s+(+a.n||0),0)),max=Math.abs(to-from)||1,left=Math.max(0,to>=from?to-at:at-to);
 return{max,left,now:at,over:left<=0}}
const G=id=>T['g:'+id]||{max:1,left:1,now:0};
const hp=id=>{const o=G(id);return clamp(o.left/(o.max||1))};
const fighting=()=>goals().filter(([,g])=>!g.won&&!g.off).sort((a,b)=>(a[1].due||'9')<(b[1].due||'9')?-1:1);
const focus=()=>{const a=fighting(),f=main().focus;return a.find(([id])=>id==f)||a[0]}; // 院子里正在打的那只
const bossOf=g=>BOSS[g.c]||BOSS[3],unit=g=>g.unit||'';
const hpText=(id,g)=>g.kind=='step'?`走了 ${G(id).now} 步，一共 ${G(id).max} 步`:`${num(G(id).now)} / ${num(g.to)} ${unit(g)}`;
// 伙伴今天或昨天打过卡，就醒着干活。刚领来的也醒着
const awake=id=>[T.habit[id]?.last,docs['me/habits']?.[id]?.made].some(l=>l&&gap(l,key())<2);
const rate=()=>habits().reduce((s,[id])=>s+(awake(id)?T.habit[id].l:0),0)/10; // 一小时捡几个
const jarHours=()=>main().seen?clamp((Date.now()-main().seen)/36e5,0,CAP):0,jarCoins=()=>Math.floor(jarHours()*rate());

// ── 成就：全从做过的事里算 ───────────────────────────────────────
const FEATS=[
 ['第一拳','做完第一件事','tool:0',()=>[T.tasks,1]],['清场','一天的事全做完','ic:sword',()=>[T.clear,1]],['百件斩','一共做完一百件','ic:star',()=>[T.tasks,100]],['硬骨头','啃下十场硬仗','hold:平底锅',()=>[T.big,10]],
 ['长大了','有伙伴变了样子','pet:4:1',()=>[Math.max(0,...habits().map(([id])=>T.habit[id].l)),GROW[0]]],['养成了','有伙伴长到最后的样子','pet:5:2',()=>[Math.max(0,...habits().map(([id])=>T.habit[id].l)),GROW[1]]],['六边形','六栋房子都到 3 级','ic:home',()=>[T.area.filter(a=>a.l>2).length,6]],['五味俱全','五种心情都记过','mood:3',()=>[Object.keys(T.moods).length,5]],
 ['写日记的人','写了三十天日记','hold:大铅笔',()=>[T.notes,30]],['说到做到','打赢第一只大怪','ic:cup',()=>[T.wins,1]],['犒劳自己','换过一次奖励','ic:gift',()=>[T.buys,1]],['搬新家','住进木屋','house:2',()=>[T.lv.l,HOUSE[2].l]]];
const featsDone=()=>FEATS.map((f,i)=>f[3]()).map(([a,b])=>a>=b);
