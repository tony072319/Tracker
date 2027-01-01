'use strict';
// 存取。存档在这个页面自带的数据库里，分成几份，每次只改动到的那几个格子：
//   me/main 等级领到哪、穿戴 wear、装备 gear、强化 up、上次收金币的时间 seen　me/habits 习惯　me/shop 奖励和换过的
//   goals/编号 一个目标一份　months/2027-01 一个月一份，b 是魔王：hp 血量、lv 等级、s 庆祝过几次；d 里面按天放
//   k 任务（t 什么事、c 哪类、s 多大、a 几点做完、w 打了多少、b 从哪天拖来的）、h 打卡（数字是伤害）、u 大招、m 心情、n 日记、i 捡到的金币、f 一天全做完
// 没开始自己的之前，看到的是示例，只在内存里，不会存。

let mode='wait',store=null,state='',fresh=false; // mode：wait 还没连上，demo 示例，mine 自己的
const clone=o=>JSON.parse(JSON.stringify(o)),isObj=o=>o&&typeof o=='object'&&!Array.isArray(o);
const merge=(a,b)=>{const r={...a};for(const k in b)r[k]=isObj(b[k])&&isObj(r[k])?merge(r[k],b[k]):b[k];return r}; // 和数据库的 update 一个合法
const same=(a,b)=>a===b||isObj(a)&&isObj(b)&&[...new Set([...Object.keys(a),...Object.keys(b)])].every(k=>same(a[k]??null,b[k]??null));
const queue={},sending={},recent={},recentT={},busyDoc={},server={};let retry=0; // queue 等着存的，sending 正在存的，recent 刚存好的
const KEEP='dagui.unsaved',MINE='dagui.mine',mem={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

let acted=0; // 上一次自己动手是什么时候
function put(path,patch){acted=Date.now();patch=clone(patch);docs[path]=merge(docs[path]||{},patch);if(mode!='mine')return;queue[path]=merge(queue[path]||{},patch);hold();setState('saving');clearTimeout(put.t);put.t=setTimeout(flushAll,250)}
const putDay=(k,patch)=>put('months/'+k.slice(0,7),{d:{[k.slice(8)]:patch}});
const hold=()=>{const a={};for(const p of new Set([...Object.keys(sending),...Object.keys(queue)]))a[p]=merge(sending[p]||{},queue[p]||{});mem.set(KEEP,Object.keys(a).length?JSON.stringify(a):null)}; // 没送出去的先记在这台设备上，断网也不丢
const flushAll=()=>{for(const p in queue)flush(p)};
async function flush(p){
 if(!store||!fresh||busyDoc[p]||!queue[p])return;busyDoc[p]=1;const patch=sending[p]=queue[p];delete queue[p];
 try{const ref=store.doc(p);
  try{await ref.update(patch)}catch(e){if(['unavailable','rate_limited','quota_exceeded','revoked','not_granted'].includes(e?.code))throw e;const s=await ref.get();if(s.metadata?.fromCache)throw{code:'unavailable'};if(s.exists)throw e;await ref.set(patch)} // 确定还没有这一份，才新建
  delete sending[p];retry=0;hold();recent[p]=merge(recent[p]||{},patch);clearTimeout(recentT[p]);recentT[p]=setTimeout(()=>{delete recent[p];if(adopt(p,server[p]))changed()},4000); // 晚到的旧回音不能把刚存的盖掉，等几秒再信它
  setState(Object.keys(queue).length?'saving':'saved')
 }catch(e){queue[p]=merge(patch,queue[p]||{});delete sending[p];const stop=['invalid_argument','quota_exceeded','revoked','not_granted'].includes(e?.code);setState(e?.code=='quota_exceeded'?'full':e?.code=='invalid_argument'?'odd':stop?'locked':'offline');if(!stop)setTimeout(flushAll,Math.min(60,4*2**retry++)*1000)}
 busyDoc[p]=0;if(queue[p]&&!['locked','full','odd'].includes(state)&&!retry)flush(p)}
const STATE={saving:'正在存…',saved:'都存好了',offline:'没连上，先记在这台设备上，连上就存',locked:'存不进去：你没有修改权限',full:'存不进去：空间满了',odd:'有一笔没存进去，刷新再试',wait:'正在打开…'};
function setState(s){if(state==s)return;state=s;const e=$('#saveline');if(mode!='mine')return;if(e)e.textContent=STATE[s]||'';if(['offline','locked','full','odd'].includes(s))note(STATE[s])}

// 存档那边来了消息。返回：和手里的比，真的变了没有
function adopt(p,data){server[p]=data;if(mode!='mine')return false;const was=docs[p];docs[p]=[recent[p],sending[p],queue[p]].reduce((o,x)=>x?merge(o,x):o,data?clone(data):{});return!same(was,docs[p])}
function startMine(){mode='mine';mem.set(MINE,'1');docs={};for(const p in server)if(server[p])adopt(p,server[p]);
 let old=null;try{old=JSON.parse(mem.get(KEEP))}catch{}for(const p in old||{}){queue[p]=merge(old[p],queue[p]||{});docs[p]=merge(docs[p]||{},old[p])}if(old)flushAll()}

async function connect(){
 const own=mem.get(MINE);let late=setTimeout(()=>{if(mode=='wait'&&!own)useDemo()},window.claude?.use?5000:0); // 没存过东西的人，连不上也先看示例
 setTimeout(()=>{if(mode=='wait'){setState('offline');$('#wait').textContent='还没连上，再等一会儿，或者刷新一下。'}},12000);
 store=await window.claude?.use?.('db')??null;if(!store){if(mode=='wait')useDemo();return}
 const ok={},cols=['me','goals','months'];
 for(const c of cols)store.collection(c).onSnapshot(s=>{
  const seen=new Set;let diff=false;for(const d of s.docs){seen.add(c+'/'+d.id);diff=adopt(c+'/'+d.id,d.data())||diff}
  for(const p in server)if(p.startsWith(c+'/')&&!seen.has(p)){delete server[p];if(mode=='mine'&&!queue[p]&&!sending[p]&&!recent[p]){delete docs[p];diff=true}}
  if(!s.metadata.fromCache)ok[c]=1;const had=server['me/main']?.start;fresh=cols.every(c=>ok[c]);
  if(had&&mode!='mine'&&(fresh||mem.get(MINE))){startMine();ready()}else if(mode=='mine'){if(fresh)flushAll();if(diff){changed();hush()}}else if(fresh&&!had&&mode=='wait')useDemo();
  if(fresh&&mode=='mine'&&!Object.keys(queue).length&&!Object.keys(sending).length)setState('saved')
 },e=>{const no=['revoked','not_granted'].includes(e?.code);setState(no?'locked':'offline');if(mode=='wait'&&(no||!own))useDemo()})} // 不是主人，读不到，就看示例
function useDemo(){mode='demo';docs=demo();ready()}
const canSave=()=>!!store&&fresh;

// ── 示例：一个人过了两个半月的样子 ──────────────────────────────────
function demo(){
 const t=key(),D={'me/main':{start:shift(t,-74),lv:0,gear:{},up:{},wear:{hat:'草帽',hold:'双刃斧',back:'红披风'},seen:Date.now()-7.5*36e5},
  'me/habits':{h1:{t:'早睡',i:2,c:0,o:1,made:shift(t,-60)},h2:{t:'运动',i:4,c:0,o:2,made:shift(t,-74)},h3:{t:'看书',i:5,c:1,o:3,made:shift(t,-74)},h4:{t:'记账',i:7,c:4,o:4,made:shift(t,-12)}},
  'me/shop':{rewards:{r1:{t:'喝一杯奶茶',p:80,o:1},r2:{t:'看一场电影',p:240,o:2},r3:{t:'周末睡到自然醒',p:150,o:3},r4:{t:'和朋友吃顿好的',p:600,o:4},r5:{t:'买一本想看的书',p:300,o:5},r6:{t:'出去玩两天',p:4000,o:6}},buys:Object.fromEntries([[3,'喝一杯奶茶',80],[9,'和朋友吃顿好的',600],[14,'喝一杯奶茶',80],[16,'看一场电影',240],[20,'换一双跑鞋',1200],[22,'买一本想看的书',300],[48,'周末去泡温泉',1500],[25,'周末睡到自然醒',150],[31,'喝一杯奶茶',80],[37,'和朋友吃顿好的',600],[44,'看一场电影',240],[46,'喝一杯奶茶',80],[52,'买一本想看的书',300],[60,'和朋友吃顿好的',600],[66,'周末睡到自然醒',150]].map(([n,a,p],i)=>['b'+i,{t:a,p,d:shift(t,-n)}]))},
  'goals/g1':{t:'去看一次极光',c:3,kind:'step',o:1,made:shift(t,-70),due:shift(t,276),gift:'洗一本照片书',steps:{s1:{t:'定下去哪、哪几天',o:1,d:shift(t,-52)},s2:{t:'办好签证',o:2,d:shift(t,-20)},s3:{t:'订机票',o:3},s4:{t:'订住的地方',o:4},s5:{t:'备好厚衣服',o:5},s6:{t:'出发',o:6}}},
  'goals/g2':{t:'存下两万块',c:4,kind:'num',o:2,made:shift(t,-74),due:shift(t,340),gift:'换一副新耳机',from:0,to:20000,unit:'元',adds:{a1:{n:3000,d:shift(t,-60),o:1},a2:{n:2500,d:shift(t,-31),o:2},a3:{n:2700,d:shift(t,-4),o:3}}},
  'goals/g3':{t:'考过日语二级',c:1,kind:'step',o:3,made:shift(t,-74),due:shift(t,186),gift:'去吃那家寿司',steps:{s1:{t:'背完一本单词书',o:1,d:shift(t,-28)},s2:{t:'语法过一遍',o:2,d:shift(t,-9)},s3:{t:'听力三十篇',o:3},s4:{t:'做十套真题',o:4},s5:{t:'去考试',o:5}}},
  'goals/g4':{t:'运动一百次',c:0,kind:'num',o:4,made:shift(t,-74),due:shift(t,220),from:0,to:100,unit:'次',habit:'h2'},
  'goals/g5':{t:'带爸妈拍一套全家福',c:5,kind:'step',o:5,made:shift(t,-66),due:shift(t,-14),gift:'把照片挂到客厅',won:shift(t,-15),steps:{s1:{t:'约好三个人的时间',o:1,d:shift(t,-40)},s2:{t:'选好照相馆',o:2,d:shift(t,-26)},s3:{t:'去拍',o:3,d:shift(t,-15)}}}};
 const POOL=[['跑步 3 公里',0,1],['拉伸 15 分钟',0,0],['散步半小时',0,0],['背 20 个单词',1,0],['看书 30 页',1,1],['听一节课',1,1],['回完邮件',2,0],['开周会',2,0],['写周报',2,1],['改完初稿',2,2],['整理报销单',2,1],['买菜做饭',3,1],['拖地',3,0],['给花浇水',3,0],['对一下账单',4,0],['交房租',4,0],['给家里打电话',5,0],['陪妈妈去医院',5,2],['和朋友吃饭',3,1]];
 const NOTES=['跑到第二公里就不想跑了，还是跑完了。','初稿终于交出去了。','今天很累，散了个步，也算数。','好久没见老朋友，聊到店里打烊。','第一次一口气看完三十页。','下雨，在家待着也挺好。','楼下的豆浆今天是热的，开心。'];
 const day=k=>(((D['months/'+monOf(k)]??={}).d??={})[k.slice(8)]??={});
 for(let n=74;n>0;n--){const k=shift(t,-n),r=i=>hash(n,i),d=day(k);if(r(0)>.12){d.k={};const used={};for(let i=0,m=2+(r(1)*3.4|0);i<m;i++){let p=r(i+5)*POOL.length|0;while(used[p])p=(p+5)%POOL.length;used[p]=1;const[a,c,s]=POOL[p];d.k[n+'t'+i]={t:a,c,s,o:i,a:i==m-1&&r(3)<.13?null:two(8+i*3)+':'+two(10+(r(i+30)*49|0))}}}
  d.h={};if(n<60&&r(11)<.5)d.h.h1=1;if(r(12)<.46)d.h.h2=1;if(r(13)<.74)d.h.h3=1;if(n<12&&r(14)<.6)d.h.h4=1;if(r(15)<.7)d.m=[3,3,4,2,3,1,4,2,3,0][r(16)*10|0];if(r(17)<.3)d.n=NOTES[r(18)*NOTES.length|0];
  if(n==1){d.h={h1:1,h2:1,h3:1,h4:1};d.k={y0:{t:'写周报',c:2,s:1,o:0,a:'17:20'},y1:{t:'跑步 3 公里',c:0,s:1,o:1,a:'19:05'},y2:{t:'把冬天的衣服拿出来',c:3,s:0,o:2}}}
  const L=live(d.k);if(L.length>2&&L.every(([,q])=>q.a))d.f=1}
 Object.assign(day(t),{k:{t1:{t:'早起，七点下床',c:0,s:0,o:1,a:'07:02'},t2:{t:'订机票',c:3,s:1,o:2,g:'g1',p:'s3'},t3:{t:'写完项目方案',c:2,s:2,o:3},t4:{t:'听力做两篇',c:1,s:1,o:4,g:'g3'},t5:{t:'给妈妈打电话',c:5,s:0,o:5}},h:{h3:1}});
 day(shift(t,1)).k={n1:{t:'取快递',c:3,s:0,o:1},n2:{t:'约牙医',c:0,s:0,o:2}};
 const M=D['me/main'],BOX=['小芽','平底锅','草帽','大铅笔','红披风','猫耳朵','双刃斧','雨伞','贝雷帽','小书包','花环','气球','睡帽','小灯笼'],ranks=()=>{M.lv=T.lv.l;M.gear=Object.fromEntries(BOX.slice(0,Math.max(7,T.lv.l-1)).map(n=>[n,1]))};
 docs=D;tally();for(let n=5;T.lv.of-T.lv.x>70&&n<70;n++){const d=day(shift(t,-n));(d.k??={})['z'+n]={t:'散步半小时',c:0,s:0,o:9,a:'18:20'};tally()} // 差一点就升级，点两下就能看到
 ranks();tally();
 // 每一下打了多少：越往后力气越大。能量满一格就放一次大招，留最后一格给你试
 let en=0;const A=T.atk;for(let n=74;n>=0;n--){const d=day(shift(t,-n)),z=(i,w)=>Math.round(A*(1-n/74*.5)*w*(1.1+hash(n,i+60)*.2)*(hash(n,i+80)<.14?2:1));live(d.k).forEach(([,q],i)=>{if(q.a){q.w=z(i,SIZE[q.s].d*1.2);en+=SIZE[q.s].e}});Object.keys(d.h||{}).forEach((h,i)=>{d.h[h]=z(i+20,1);en+=20});if(d.m!=null||d.n)en+=15;for(let i=0;en>=ULT.full&&n;i++){en-=ULT.full;(d.u??={})['u'+i]=z(i+40,5)}}
 tally();const ms=Object.keys(T.dmg).sort(),at=monOf(t); // 第一个月没赶上，后面的都打倒两次；这个月的只差一点
 for(const m of ms){const w=T.dmg[m];D['months/'+m].b=m==at?{hp:Math.round((w+A*17)/100)*100,lv:T.lv.l+2,s:0}:m==ms[0]&&ms.length>2?{hp:Math.round(w*1.3/100)*100,lv:3,s:0}:{hp:Math.round(w*.3/100)*100,lv:T.lv.l-3,s:2}}
 tally();for(let i=0;i<60&&T.gem>46;i++){const s=Object.keys(SLOT).sort((a,b)=>up(a)-up(b))[0];M.up[s]=up(s)+1;tally()}ranks();return D}
