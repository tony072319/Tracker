'use strict';
// 规则和算账。经验、金币、等级、连续几天都不单独存，每次从「做过什么」现算，所以撤回不会算错。

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,wait=ms=>new Promise(r=>setTimeout(r,ms)),sum=a=>a.reduce((s,x)=>s+x,0);
const hash=(a,b=0)=>{let h=Math.imul(a+11,374761393)+Math.imul(b+7,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const live=o=>Object.entries(o||{}).filter(([,v])=>v),byO=(a,b)=>(a[1].o||0)-(b[1].o||0); // 删掉的在存档里是 null
const num=n=>Math.round(n).toLocaleString('en-US');

// ── 规则：想改多少，改这里 ───────────────────────────────────────
const CAT=[{n:'身体'},{n:'学习'},{n:'工作'},{n:'生活'},{n:'钱'},{n:'家人'}];
const SIZE=[{n:'小事',x:10},{n:'正事',x:20},{n:'大事',x:50}];   // x 给多少经验，金币一样多
const XP={habit:10,diary:10,step:50,add:10,win:300};           // 打卡、写日记、目标走一步、目标记一笔、目标做到了
const KO=50;                                                    // 打倒一只怪（升一级）多给多少金币
const need=l=>Math.min(100*l,700);                              // 几级的怪就有几百点血，打完升一级。最多七百，差不多一周一只
const level=(x,of=need)=>{let l=1;while(x>=of(l))x-=of(l++);return{l,x,of:of(l)}};
const needC=l=>50*l,RANK=[[1,'新人'],[3,'冒险者'],[8,'老手'],[14,'高手'],[22,'宗师']],rankAt=l=>RANK.filter(r=>r[0]<=l).at(-1)[1];

// 怪叫什么。一种有两个颜色，第一个名字配 1，第二个配 2。先后在 sprites.js 的 MONS 里
const FOE={slime:['蓝软糖','绿软糖'],turtle:['慢吞龟','薄荷龟'],bat:['毛球蝠','蓝球蝠'],shroom:['红伞菇','蓝伞菇'],rexy:['小暴龙','蓝暴龙'],snake:['红绸蛇','青竹蛇'],hopper:['跳跳虫','蓝跳虫'],lizard:['甜椒蜥','辣椒蜥'],plant:['咬咬花','蓝咬花'],boar:['草背猪','夜行猪'],
 imp:['笑面蝠','金笑蝠'],drake:['胖飞龙','绿飞龙'],newt:['火舌鲵','金舌鲵'],ghost:['独眼灵','红眼灵'],ptero:['长翅龙','绿翅龙'],knight:['鳄武士','赤鳄王'],mimic:['咬人箱','旧咬箱'],giant:['铁巨人','金巨人'],rex:['大暴龙','灰暴龙'],wyrm:['金肚龙','火肚龙']};
const foeOf=l=>{const m=MONS[(l-1)%MONS.length],v=+m[0].slice(-1)-1;return{i:(l-1)%MONS.length,id:m[0],w:m[1],h:m[2],n:m[3],ow:m[4],name:FOE[m[0].slice(0,-1)][v]}};
const HERO={egg:'蛋壳',girl:'小草',cave:'石头',lion:'小狮',egg2:'栗子',girl2:'山莓',cave2:'可可',lion2:'橘子'};

// ── 日期。一天写成 2027-01-03 这样，一周从周一开始 ────────────────────────
const two=n=>String(n).padStart(2,'0'),key=(d=new Date)=>`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`;
const dateOf=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)},shift=(k,n)=>{const d=dateOf(k);d.setDate(d.getDate()+n);return key(d)};
const gap=(a,b)=>Math.round((dateOf(b)-dateOf(a))/864e5),clock=()=>{const d=new Date;return two(d.getHours())+':'+two(d.getMinutes())};
const WEEK='日一二三四五六',near=k=>['前天','昨天','今天','明天','后天'][gap(key(),k)+2]||'',md=k=>`${+k.slice(5,7)}月${+k.slice(8)}日`,week=k=>'周'+WEEK[dateOf(k).getDay()];
const until=k=>{const n=gap(key(),k);return n>0?`还有 ${n} 天`:n?`过了 ${-n} 天`:'就是今天'};
const isDay=k=>/^\d{4}-\d\d-\d\d$/.test(k)&&key(dateOf(k))==k,monOf=k=>k.slice(0,7),daysIn=m=>new Date(+m.slice(0,4),+m.slice(5),0).getDate();
const monday=k=>shift(k,-(dateOf(k).getDay()+6)%7),addMon=(m,n)=>{const d=new Date(+m.slice(0,4),+m.slice(5)-1+n,1);return`${d.getFullYear()}-${two(d.getMonth()+1)}`};
const range=(a,b)=>{const L=[];for(let k=a;k<=b;k=shift(k,1))L.push(k);return L};
const say12=t=>{const[h,m]=t.split(':').map(Number),p=h<5?'凌晨':h<9?'早上':h<12?'上午':h<13?'中午':h<18?'下午':'晚上';return`${p} ${h>12?h-12:h}:${two(m)}`};

// ── 存档里的东西怎么取 ─────────────────────────────────────────
let docs={}; // me/main、me/habits、me/repeats、me/shop、goals/编号、months/2027-01
const main=()=>docs['me/main']||{},habits=()=>live(docs['me/habits']).filter(([,h])=>h.t&&!h.off).sort(byO),shopDoc=()=>docs['me/shop']||{},ruleOf=id=>docs['me/repeats']?.[id];
const goals=()=>Object.keys(docs).filter(k=>k.startsWith('goals/')&&docs[k]?.t).map(k=>[k.slice(6),docs[k]]).sort(byO),goalOf=id=>docs['goals/'+id];
const going=()=>goals().filter(([,g])=>!g.won&&!g.off).sort((a,b)=>(a[1].due||'9')<(b[1].due||'9')?-1:1);
const dayOf=k=>docs['months/'+monOf(k)]?.d?.[k.slice(8)]||{};
const stepsOf=g=>live(g?.steps).sort(byO),addsOf=g=>live(g?.adds).sort(byO);
// 重复的事存一份规则，这一天动过（勾了、跳过了）才在那天留一条。e：d 每天、w 每周几（w 写成 '135' 就是一三五，0 是周日）、m 每月几号（d）
const lands=(r,k)=>{if(k<r.from||r.till&&k>r.till)return false;const d=dateOf(k);return r.e=='w'?(r.w||'').includes(d.getDay()):r.e=='m'?d.getDate()==Math.min(r.d,daysIn(monOf(k))):true};
const howOften=r=>r.e=='w'?(r.w||'').length==7?'每天':[...r.w||''].sort().join('')=='12345'?'工作日':'每周'+[...r.w||''].map(Number).sort((a,b)=>(a+6)%7-(b+6)%7).map(d=>WEEK[d]).join('、'):r.e=='m'?`每月 ${r.d} 号`:'每天';
const filled=o=>Object.fromEntries(Object.entries(o||{}).filter(([,v])=>v!=null));
const inOrder=(a,b)=>!!b[1].im-!!a[1].im||((a[1].tm||'99')<(b[1].tm||'99')?-1:(a[1].tm||'99')>(b[1].tm||'99')?1:byO(a,b)); // 重要的在前，有钟点的按钟点，别的按先后
const tasksOf=k=>{const own=dayOf(k).k||{},L=live(own).filter(([n,q])=>q.t&&(!q.r||!ruleOf(n)));
 for(const[id,r]of live(docs['me/repeats'])){const q=own[id];if(r.t&&!q?.x&&(q?.a||lands(r,k)))L.push([id,{...merge(r,filled(q)),r:1}])}
 return L.sort(inOrder)};
const taskOf=(k,id)=>tasksOf(k).find(([n])=>n==id)?.[1],doneOf=L=>L.filter(([,q])=>q.a).length;
// 前些天没做完的，最多往回找两周。重复的不算，过了就过了
const leftover=()=>{const a=[];for(let i=1;i<=14;i++){const k=shift(key(),-i);for(const[id,q]of live(dayOf(k).k))if(q.t&&!q.a&&!q.r)a.push([id,q,k])}return a};

// ── 算账 ─────────────────────────────────────────────────
let T={};
function tally(){
 T={xp:0,cat:CAT.map(()=>0),day:{},tasks:0,big:0,notes:0,checks:0,moods:{},habit:{},spent:0,buys:0,wins:0};
 const all=live(docs['me/habits']),cat=Object.fromEntries(all.map(([id,h])=>[id,h.c]));for(const[id]of all)T.habit[id]={n:0,days:new Set};
 const give=(k,x,c)=>{T.xp+=x;(T.day[k]??={x:0}).x+=x;if(c!=null)T.cat[c]+=x};
 for(const p in docs)if(p.startsWith('months/'))for(const[d,v]of live(docs[p].d)){const k=p.slice(7)+'-'+d;
  for(const[,q]of live(v.k))if(q.a&&!q.x){T.tasks++;if(q.s==2)T.big++;give(k,(SIZE[q.s]||SIZE[0]).x,q.c??3)}
  for(const[h]of live(v.h)){T.checks++;give(k,XP.habit,cat[h]);const t=T.habit[h];if(t){t.n++;t.days.add(k)}}
  if(v.m!=null||v.n){give(k,XP.diary);if(v.m!=null)T.moods[v.m]=(T.moods[v.m]||0)+1;if(v.n)T.notes++}}
 for(const[id,h]of all)Object.assign(T.habit[id],streakOf(h,T.habit[id].days));
 for(const[id,g]of goals()){for(const[,s]of stepsOf(g))if(s.d)give(s.d,XP.step,g.c);for(const d of new Set(addsOf(g).map(([,a])=>a.d)))give(d,XP.add,g.c);if(g.won){T.wins++;give(g.won,XP.win,g.c)}T['g:'+id]=measure(g)}
 for(const[,b]of live(shopDoc().buys)){T.spent+=b.p;T.buys++}
 T.lv=level(T.xp);T.coins=Math.max(0,T.xp+KO*(T.lv.l-1)-T.spent);
 const run=k=>{let n=0;while(T.day[k]?.x){n++;k=shift(k,-1)}return n},t=key();T.run=run(T.day[t]?.x?t:shift(t,-1));let b=0,c=0,was='';for(const k of Object.keys(T.day).filter(k=>T.day[k].x).sort()){c=was&&gap(was,k)==1?c+1:1;was=k;b=Math.max(b,c)}T.best=b}

// ── 习惯。e：d 每天、w 每周几、n 一周几次（x 次）；n 是一天要几下，满了才算打了卡 ─────────────
const due=(h,k)=>h.e!='w'||(h.w||'').includes(dateOf(k).getDay());
const often=h=>h.e=='n'?`一周 ${h.x} 次`:h.e=='w'?howOften(h):'每天';
const inWeekN=(h,days,k)=>{const m=monday(k);let n=0;for(let i=0;i<7;i++)n+=days.has(shift(m,i));return n};
// 连续几天（一周几次的，连续几周）。今天还没打不算断
function streakOf(h,days){const t=key();let n=0,best=0,c=0;if(!days.size)return{run:0,best:0,unit:h.e=='n'?'周':'天'};
 const first=[...days].sort()[0];
 if(h.e=='n'){const ok=m=>inWeekN(h,days,m)>=(h.x||1);for(let m=monday(first);m<=t;m=shift(m,7)){c=ok(m)?c+1:m==monday(t)?c:0;best=Math.max(best,c)}return{run:c,best,unit:'周'}}
 for(let k=first;k<=t;k=shift(k,1)){if(days.has(k))c++;else if(due(h,k)&&k!=t)c=0;best=Math.max(best,c)}n=c;return{run:n,best,unit:'天'}}
const hitOf=(id,k)=>{const h=docs['me/habits']?.[id],v=dayOf(k),n=h?.n||1;return{on:!!v.h?.[id],c:v.h?.[id]?Math.max(n,v.hc?.[id]||0):v.hc?.[id]||0,n}};

// ── 目标走到哪了：now 现在，max 一共，p 几成 ─────────────────────────────
function measure(g){if(g.kind!='num'){const s=stepsOf(g),n=s.filter(([,x])=>x.d).length;return{now:n,max:s.length,p:s.length?n/s.length:0,over:s.length>0&&n==s.length}}
 const from=+g.from||0,to=+g.to||1,h=g.habit&&T.habit[g.habit],at=from+(h?[...h.days].filter(k=>k>=(g.made||'')).length:sum(addsOf(g).map(([,a])=>+a.n||0))),p=clamp((at-from)/((to-from)||1));return{now:at,max:to,p,over:p>=1}}
const G=id=>T['g:'+id]||{now:0,max:0,p:0},unit=g=>g.unit||'',pct=p=>Math.floor(p*100+1e-9)+'%';

// ── 一段日子里做得怎么样，统计那一页用 ────────────────────────────────
function review(a,b){const t=key(),R={days:range(a,b),done:0,all:0,hit:0,ask:0,x:0,cat:CAT.map(()=>0),mood:[0,0,0,0,0],per:{},notes:0};
 for(const k of R.days){const L=tasksOf(k),d=doneOf(L),v=dayOf(k);R.per[k]=d;R.done+=d;if(k<=t)R.all+=L.length;R.x+=T.day[k]?.x||0;for(const[,q]of L)if(q.a)R.cat[q.c??3]++;if(v.m!=null)R.mood[v.m]++;if(v.n)R.notes++;
  if(k<=t)for(const[id,h]of habits())if(k>=(h.made||''))if(hitOf(id,k).on){R.hit++;R.ask++}else if(h.e!='n'&&due(h,k)&&k!=t)R.ask++}
 return R}

// ── 成就：全从做过的事里算 ───────────────────────────────────────
const FEATS=[['第一步','做完第一件事','sword',()=>[T.tasks,1]],['十件了','做完十件事','scroll',()=>[T.tasks,10]],['一百件','做完一百件事','cup',()=>[T.tasks,100]],['硬骨头','做完十件大事','shield',()=>[T.big,10]],
 ['记了一周','连着七天都有记','lamp',()=>[T.best,7]],['记了一个月','连着三十天都有记','gem',()=>[T.best,30]],['成习惯了','一个习惯打了二十一次卡','tea',()=>[Math.max(0,...Object.values(T.habit).map(h=>h.n)),21]],['写日记的人','写了三十天日记','diary',()=>[T.notes,30]],
 ['五味俱全','五种心情都记过','cards',()=>[Object.keys(T.moods).length,5]],['打怪能手','打倒十只怪','helm',()=>[T.lv.l-1,10]],['说到做到','做到第一个目标','ring',()=>[T.wins,1]],['犒劳自己','换过一次奖励','burger',()=>[T.buys,1]]];
const featsDone=()=>FEATS.filter(f=>{const[a,b]=f[3]();return a>=b}).length;
