'use strict';
// 规则和算账。经验、金币、强化石、战力、魔王的血都不单独存，每次从「做过什么」现算，所以撤回不会算错。

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,wait=ms=>new Promise(r=>setTimeout(r,ms)),pick=a=>a[Math.random()*a.length|0],now=()=>performance.now()/1000,sum=a=>a.reduce((s,x)=>s+x,0);
const hash=(a,b=0)=>{let h=Math.imul(a+11,374761393)+Math.imul(b+7,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const live=o=>Object.entries(o||{}).filter(([,v])=>v),byO=(a,b)=>(a[1].o||0)-(b[1].o||0); // 删掉的在存档里是 null
const num=n=>Math.round(n).toLocaleString('en-US');

// ── 规则：想改快慢，改这里 ───────────────────────────────────────
// 六类事：a 练哪样本事，k 用哪个招式，p 岛上盖什么
const CAT=[{n:'身体',a:'体力',k:'旋风踢',p:'运动场'},{n:'学习',a:'智慧',k:'书页连弹',p:'图书馆'},{n:'工作',a:'干劲',k:'千斤锤',p:'工坊'},{n:'生活',a:'快乐',k:'疯长藤',p:'游乐园'},{n:'钱',a:'财运',k:'金币雨',p:'金库'},{n:'家人',a:'人缘',k:'爱心合击',p:'暖屋'}];
// 三种大小：x 经验（金币一样多），d 打出几份力气，e 攒多少能量，g 掉几颗强化石
const SIZE=[{n:'小事',x:10,d:1,e:20,g:1},{n:'正事',x:20,d:2,e:35,g:2},{n:'硬仗',x:50,d:5,e:60,g:5}];
const XP={habit:10,mood:10,clear:30,step:50,add:10,win:300}; // 打卡、记心情、一天全做完、目标走一步、目标记一笔、打赢守目标的大怪
const need=l=>100*l;        // 自己：几级升下一级，就要几百点
const GROW=[5,10];          // 伙伴：几级升下一级，就要打卡几次；到 5 级、10 级变样子
const AREA=l=>l?25*l*(l+1)-30:0; // 小岛：一类事一共要多少点，房子才到 l 级。第一栋 20 点就盖，做完一件正事就有
const FORM=[1,3,6];         // 房子到这几级，盖得更大，招式也变样
const CAP=12;               // 不在的时候，伙伴最多替你捡 12 小时
const ULT={full:100,d:4};   // 大招：攒多少能量放一次，打出几份力气
const PRIZE={gems:5,win:15,coins:100,more:.4}; // 魔王：每掉三分之一血给几颗石头，打倒再给多少石头和金币，每倒一次血多几成
const upCost=n=>4+2*n;      // 强化：从 +n 到 +(n+1) 要几颗石头
const level=x=>{let l=1;while(x>=need(l))x-=need(l++);return{l,x,of:need(l)}};
const petLv=n=>{let l=1;while(n>=l)n-=l++;return{l,x:n,of:l,f:l>=GROW[1]?2:l>=GROW[0]?1:0}};
const areaLv=x=>{let l=0;while(x>=AREA(l+1))l++;return{l,x:x-AREA(l),of:AREA(l+1)-AREA(l)}},form=l=>FORM.filter(n=>l>=n).length; // form：0 还是空地，1 到 3 三个样子
const TITLE=[[1,'新人'],[3,'冒险者'],[8,'老手'],[14,'高手'],[22,'宗师']],titleAt=l=>TITLE.filter(t=>t[0]<=l).at(-1)[1];
const HOUSE=[{n:'帐篷',l:1},{n:'草屋',l:3},{n:'木屋',l:8},{n:'砖屋',l:14},{n:'城堡',l:22}],houseAt=l=>HOUSE.findLastIndex(h=>h.l<=l);

// 羁绊：岛上挨着的两栋房子都到 2、5、9 级，中间的路就亮起来。ic 图标，v 三档各多少，t 怎么说
const TIES=[2,5,9],TIE=[
 {a:0,b:1,n:'文武双全',ic:'crit',v:[4,8,12],t:v=>`暴击率 +${v}%`},{a:1,b:2,n:'学以致用',ic:'sword',v:[15,30,45],t:v=>`硬仗的伤害 +${v}%`},{a:2,b:4,n:'多劳多得',ic:'gem',v:[1,2,3],t:v=>`打完一场硬仗，多掉 ${v} 颗强化石`},
 {a:4,b:3,n:'会挣会玩',ic:'clock',v:[4,8,12],t:v=>`挂机宝箱多装 ${v} 小时`},{a:3,b:5,n:'其乐融融',ic:'paw',v:[20,40,60],t:v=>`伙伴的伤害 +${v}%`},{a:5,b:0,n:'有人等你',ic:'ult',v:[20,40,60],t:v=>`大招的伤害 +${v}%`}];
const tieLv=i=>TIES.filter(n=>Math.min(T.area[TIE[i].a].l,T.area[TIE[i].b].l)>=n).length,tie=i=>{const l=tieLv(i);return l?TIE[i].v[l-1]:0};

// 装备：名字、哪个部位、稀有度。武器加攻击，帽子加暴击，背饰加大招；每收一件，攻击再加一点
const RARE=['普通','稀有','史诗','传说'],ODDS=[52,30,14,4];
const SLOT={hold:{n:'武器',a:'攻击',base:[6,12,20,32],step:3},hat:{n:'帽子',a:'暴击率',base:[2,4,6,9],step:.5},back:{n:'背饰',a:'大招伤害',base:[8,16,28,45],step:4}};
const SPOIL=['奶酪锤','石磨锤','大喇叭','胡萝卜枪','大饼拍','蛇信杖','烈马枪','铃铛拐','如意棍','冲锋号','大骨棒','瞌睡枕']; // 十二个月的魔王各掉一件，不进箱子
const kit=(s,...L)=>L.flatMap((a,r)=>a?a.split(' ').map(n=>[n,s,r]):[]);
const GEAR=[...kit('hold','平底锅 大铅笔 冰淇淋 雨伞','气球 小灯笼 骑士剑 大木槌','双刃斧 三叉戟 法杖 冰晶剑','星星棒 火焰刀 屠龙剑'),...kit('hat','小芽 草帽 贝雷帽 厨师帽 睡帽','猫耳朵 兔耳朵 蘑菇帽 圣诞帽 耳机 花环','巫师帽 海盗帽 小黄鸭 鲨鱼帽','皇冠 宇航帽'),...kit('back','小书包 叶子披风 红披风','蝙蝠翅膀','天使翅膀 喷气背包','凤凰翅膀 星空披风'),...SPOIL.map((n,i)=>[n,'hold',3,i+1])];
const gearAt=n=>GEAR.find(g=>g[0]==n),has=n=>{const g=gearAt(n);return!!(g?.[3]?T.beat[g[3]]:main().gear?.[n])};
const gives=(s,r)=>r<0?0:SLOT[s].base[r]; // 这个部位、这个稀有度加多少
const RULES=()=>`<ul class="rules"><li>小事 +10 经验，正事 +20，硬仗 +50。打卡、记心情各 +10。一天的事全做完（三件起）再 +30。</li><li>得多少经验，就得多少金币。经验只涨不掉，金币拿去商店换东西。</li><li>做完一件就放一个招式，打飞那只小怪，也打在这个月的魔王身上。大事力气大。</li><li>做事攒能量，攒满 ${ULT.full} 能放一次大招。放着不用也不会过期。</li><li>小怪掉强化石，拿去强化武器、帽子、背饰，战力就往上涨。</li><li>魔王一个月换一只。打倒了拿走它的武器，它会更壮地爬起来；没打倒，它就溜了，不扣东西。</li><li>几级升下一级，就要几百点。伙伴几级升下一级，就要打卡几次。</li><li>没做完不扣分。漏打一天，伙伴只是打个盹，不会清零。</li></ul>`;

// ── 日期。一天写成 2027-01-03 这样 ────────────────────────────────
const two=n=>String(n).padStart(2,'0'),key=(d=new Date)=>`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`;
const dateOf=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)},shift=(k,n)=>{const d=dateOf(k);d.setDate(d.getDate()+n);return key(d)};
const gap=(a,b)=>Math.round((dateOf(b)-dateOf(a))/864e5),clock=()=>{const d=new Date;return two(d.getHours())+':'+two(d.getMinutes())};
const near=k=>['前天','昨天','今天','明天','后天'][gap(key(),k)+2]||'',md=k=>`${+k.slice(5,7)}月${+k.slice(8)}日`,week=k=>'周'+'日一二三四五六'[dateOf(k).getDay()];
const until=k=>{const n=gap(key(),k);return n>0?`还有 ${n} 天`:n?`过了 ${-n} 天`:'就是今天'};
const isDay=k=>/^\d{4}-\d\d-\d\d$/.test(k)&&key(dateOf(k))==k,monOf=k=>k.slice(0,7),daysIn=m=>new Date(+m.slice(0,4),+m.slice(5),0).getDate();

// ── 存档里的东西怎么取 ─────────────────────────────────────────
let docs={}; // me/main、me/habits、me/shop、goals/编号、months/2027-01
const main=()=>docs['me/main']||{},habits=()=>live(docs['me/habits']).filter(([,h])=>!h.off).sort(byO),shopDoc=()=>docs['me/shop']||{};
const goals=()=>Object.keys(docs).filter(k=>k.startsWith('goals/')&&docs[k]?.t).map(k=>[k.slice(6),docs[k]]).sort(byO),goalOf=id=>docs['goals/'+id];
const dayOf=k=>docs['months/'+monOf(k)]?.d?.[k.slice(8)]||{};
const tasksOf=k=>live(dayOf(k).k).filter(([,q])=>q.t).sort(byO),openOf=k=>tasksOf(k).filter(([,q])=>!q.a);
const stepsOf=g=>live(g.steps).sort(byO),addsOf=g=>live(g.adds).sort(byO);
// 前些天没做完的，最多往回找两周
const leftover=()=>{const a=[];for(let i=1;i<=14;i++){const k=shift(key(),-i);for(const[id,q]of openOf(k))a.push([id,q,k])}return a};
const ageOf=(q,k)=>clamp(gap(q.b||k,key()),0,99); // 一只小怪拖了几天

// ── 算账 ─────────────────────────────────────────────────
let T={};
function tally(){
 T={xp:0,cat:CAT.map(()=>0),idle:0,spent:0,habit:{},day:{},tasks:0,big:0,clear:0,moods:{},notes:0,wins:0,buys:0,dmg:{},by:{},kill:CAT.map(()=>[0,0,0]),gem:0,en:0,ults:0,beat:{},kings:{}};
 const all=live(docs['me/habits']),cat=Object.fromEntries(all.map(([id,h])=>[id,h.c]));for(const[id]of all)T.habit[id]={n:0,last:'',days:[]};
 const D=k=>T.day[k]??={x:0,done:0,all:0,d:0,h:0},give=(k,x,c)=>{T.xp+=x;D(k).x+=x;if(c!=null)T.cat[c]+=x},hit=(k,c,w)=>{const m=monOf(k);T.dmg[m]=(T.dmg[m]||0)+w;(T.by[m]??=[0,0,0,0,0,0,0])[c]+=w}; // by 最后一格是大招
 for(const p in docs)if(p.startsWith('months/'))for(const[d,v]of live(docs[p].d)){const k=p.slice(7)+'-'+d,o=D(k);
  for(const[,q]of live(v.k)){o.all++;if(!q.a)continue;const s=SIZE[q.s]||SIZE[0];o.done++;o.d+=s.d;T.tasks++;if(q.s==2)T.big++;give(k,s.x,q.c);hit(k,q.c,q.w??100*s.d);T.kill[q.c][q.s||0]++;T.gem+=s.g+(q.b?clamp(gap(q.b,k),0,3):0);T.en+=s.e}
  if(v.f){T.clear++;T.gem+=3;give(k,XP.clear)}
  for(const[h,w]of live(v.h)){give(k,XP.habit,cat[h]);hit(k,cat[h]??3,w>1?w:100);o.d++;o.h++;T.en+=20;const t=T.habit[h];if(t){t.n++;t.days.push(k);if(k>t.last)t.last=k}}
  if(v.m!=null||v.n){give(k,XP.mood);T.en+=15;if(v.m!=null)T.moods[v.m]=1;if(v.n)T.notes++}
  for(const[,w]of live(v.u)){hit(k,6,w);T.ults++}
  T.idle+=v.i||0}
 for(const id in T.habit)Object.assign(T.habit[id],petLv(T.habit[id].n));
 for(const[id,g]of goals()){const o=T['g:'+id]=measure(g);for(const[,s]of stepsOf(g))if(s.d)give(s.d,XP.step,g.c);for(const d of new Set(addsOf(g).map(([,a])=>a.d)))give(d,XP.add,g.c);if(g.won){T.wins++;T.gem+=20;give(g.won,XP.win,g.c)}o.id=id}
 for(const[,b]of live(shopDoc().buys)){T.spent+=b.p;T.buys++}
 T.lv=level(T.xp);T.area=T.cat.map(areaLv);T.gem+=T.big*tie(2);let coins=0;
 for(const m in T.dmg){const k=kingOf(m);T.kings[m]=k;if(k.r)T.beat[k.i+1]=(T.beat[k.i+1]||0)+1;T.gem+=PRIZE.gems*(3*k.r+k.p)+PRIZE.win*k.r;coins+=PRIZE.coins*k.r}
 T.coins=Math.max(0,T.xp+T.idle+coins+(main().bonus||0)-T.spent);
 T.gem=Math.max(0,T.gem-sum(Object.keys(SLOT).map(s=>{let n=up(s),c=0;while(n)c+=upCost(--n);return c})));
 T.ultN=Math.max(0,Math.floor(T.en/ULT.full)-T.ults);T.enX=T.ultN?ULT.full:Math.max(0,T.en-T.ults*ULT.full); // 能放几次大招；这一格攒到多少
 stats();T.king=T.kings[monOf(key())]=kingOf(monOf(key()))}

// ── 战力 ─────────────────────────────────────────────────
const up=s=>main().up?.[s]||0,worn=()=>({hat:'',hold:'木剑',back:'',...Object.fromEntries(live(main().wear))});
const slotAdd=(s,w=worn())=>gives(s,gearAt(w[s])?.[2]??-1)+SLOT[s].step*up(s);
const petAtk=h=>20*(T.habit[h]?.l||1)*(1+tie(4)/100);
function stats(){const part=o=>o.l+o.x/o.of,own=GEAR.filter(g=>has(g[0])).length; // 半级也算，所以每做一件战力都会动
 T.own=own;T.atk=(100+12*(part(T.lv)-1))*(1+(slotAdd('hold')+own*.5+sum(T.area.map(part)))/100);
 T.crit=.1+(slotAdd('hat')+tie(0))/100;T.ult=1+(slotAdd('back')+tie(5))/100;T.pal=sum(habits().map(([h])=>petAtk(h)));T.pow=Math.round(T.atk*(1+T.crit)*(.7+.3*T.ult)*10+T.pal*5)}
// 换上一件以后战力差多少
const powIf=(s,n)=>{const m=docs['me/main'],was=T.pow;docs['me/main']={...m,wear:{...m?.wear,[s]:n}};stats();const d=T.pow-was;docs['me/main']=m;stats();return d};

// 一下打多重：c 哪类事，s 多大。同一天做得越多，连击越高。返回 w 伤害、cr 暴没暴击
const roll=w=>{const cr=Math.random()<T.crit;return{w:Math.max(1,Math.round(w*(.95+Math.random()*.1)*(cr?2:1))),cr}};
const skill=c=>1+.08*T.area[c].l,combo=(k=key())=>1+Math.min(.5,.05*((T.day[k]?.done||0)+(T.day[k]?.h||0)));
const blow=(c,s,k)=>roll(T.atk*SIZE[s].d*skill(c)*(s==2?1+tie(1)/100:1)*combo(k));
const peck=(h,k)=>roll((T.atk*.8+petAtk(h))*combo(k)),smash=()=>roll(T.atk*ULT.d*T.ult*combo());

// ── 魔王：一个月一只，血量在这个月第一次挨打的时候定下来，存在 months 里的 b ──────────────
// 照你最近两周做多少来定：照常做，大约一周打倒第一次，一个月能打倒两三次
function kingHp(m){const t=key(),from=m==monOf(t)?+t.slice(8):1,S=main().start||t;let s=0,n=0;for(let i=1;i<15&&shift(t,-i)>=S;i++){s+=T.day[shift(t,-i)]?.d||0;n++}
 const per=clamp(n>2?s/n:3,n>6?1.5:3,60),k=(per*(1+.08*sum(T.area.map(a=>a.l))/6)*1.1+(per*18+15)/ULT.full*ULT.d*T.ult)*(1+T.crit);let x=T.xp,hp=0;
 for(let d=from;d<=daysIn(m);d++){hp+=k*T.atk*(88+12*level(x).l)/(88+12*T.lv.l);x+=per*12+30}return Math.max(1000,Math.round(hp*.24/100)*100)}
// r 倒过几次，out 倒了还没去拿东西（这时候它躺着，血是 0），old 刚打空的那一管有多少
function kingOf(m){const i=+m.slice(5)-1,b=docs['months/'+m]?.b,d=T.dmg[m]||0;let max=b?.hp||(T.atk?kingHp(m):1e9),left=d,r=0,old=max;
 if(!b?.hp)left=Math.min(left,max*.9);else while(left>=max){left-=max;old=max;r++;max=Math.round(b.hp*(1+PRIZE.more*r)/100)*100}
 const f=1-left/max;return{m,i,max,left:max-left,f,r,old,out:r>(b?.s||0),p:f<=1/3?2:f<=2/3?1:0,lv:(b?.lv||T.lv.l+2)+r*3,dmg:d}}
// 一天几颗星：做了一件、清单做完一半、全做完（三件起）
const starsOf=k=>{const o=T.day[k];return!o||!o.done&&!o.h?0:dayOf(k).f||o.all>2&&o.done==o.all?3:o.all?o.done*2>=o.all?2:1:o.h>1?2:1};

// 一个目标打到哪了：max 一共多少血，left 还剩多少
function measure(g){if(g.kind=='step'){const s=stepsOf(g),n=s.filter(([,x])=>x.d).length;if(!s.length)return{max:1,left:1,now:0,empty:true};return{max:s.length,left:s.length-n,now:n,over:s.length>0&&n==s.length}}
 const from=+g.from||0,to=+g.to||1,h=g.habit&&T.habit[g.habit],at=from+(h?h.days.filter(k=>k>=(g.made||'')).length:addsOf(g).reduce((s,[,a])=>s+(+a.n||0),0)),max=Math.abs(to-from)||1,left=Math.max(0,to>=from?to-at:at-to);
 return{max,left,now:at,over:left<=0}}
const G=id=>T['g:'+id]||{max:1,left:1,now:0};
const hp=id=>{const o=G(id);return clamp(o.left/(o.max||1))};
const fighting=()=>goals().filter(([,g])=>!g.won&&!g.off).sort((a,b)=>(a[1].due||'9')<(b[1].due||'9')?-1:1);
const bossOf=g=>GUARD[g.c]||GUARD[3],unit=g=>g.unit||'';
const hpText=(id,g)=>g.kind=='step'?`走了 ${G(id).now} 步，一共 ${G(id).max} 步`:`${num(G(id).now)} / ${num(g.to)} ${unit(g)}`;
// 伙伴今天或昨天打过卡，就醒着干活。刚领来的也醒着
const awake=id=>[T.habit[id]?.last,docs['me/habits']?.[id]?.made].some(l=>l&&gap(l,key())<2);
const rate=()=>habits().reduce((s,[id])=>s+(awake(id)?T.habit[id].l:0),0)/10; // 一小时捡几个
const capH=()=>CAP+tie(3),jarHours=()=>main().seen?clamp((Date.now()-main().seen)/36e5,0,capH()):0,jarCoins=()=>Math.floor(jarHours()*rate());

// ── 成就：全从做过的事里算 ───────────────────────────────────────
const best=f=>Math.max(0,...habits().map(([id])=>f(T.habit[id])));
const FEATS=[
 ['第一拳','做完第一件事','ic:k0',()=>[T.tasks,1]],['清场','一天的事全做完','ic:star',()=>[T.clear,1]],['百件斩','一共做完一百件','ic:sword',()=>[T.tasks,100]],['硬骨头','啃下十场硬仗','gear:平底锅',()=>[T.big,10]],
 ['第一章','打倒第一只魔王','ic:crown',()=>[sum(Object.values(T.beat)),1]],['魔王克星','打倒六只不一样的魔王','gear:屠龙剑',()=>[Object.keys(T.beat).length,6]],['全力以赴','放十次大招','ic:ult',()=>[T.ults,10]],['一身宝贝','收齐二十件装备','chest:3',()=>[T.own,20]],
 ['长大了','有伙伴变了样子','pet:4:1',()=>[best(a=>a.l),GROW[0]]],['养成了','有伙伴长到最后的样子','pet:5:2',()=>[best(a=>a.l),GROW[1]]],['手拉手','岛上亮起第一条路','ic:heart',()=>[TIE.filter((_,i)=>tieLv(i)).length,1]],['六边形','六栋房子都到 3 级','ic:isle',()=>[T.area.filter(a=>a.l>2).length,6]],
 ['五味俱全','五种心情都记过','mood:4',()=>[Object.keys(T.moods).length,5]],['写日记的人','写了三十天日记','ic:note',()=>[T.notes,30]],['说到做到','打赢第一只守目标的大怪','ic:cup',()=>[T.wins,1]],['犒劳自己','换过一次奖励','ic:gift',()=>[T.buys,1]]];
const featsDone=()=>FEATS.map(f=>f[3]()).map(([a,b])=>a>=b);
