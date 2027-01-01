'use strict';
// 存取。存档在这个页面自带的数据库里，分成几份，每次只改动到的那几个格子：
//   me/main start 哪天开始、lv 庆祝到几级、hero 选的角色　me/habits 习惯　me/repeats 重复的事　me/shop 奖励和换过的
//   goals/编号 一个目标一份　months/2027-01 一个月一份，d 里面按天放
//   k 任务（t 什么事、c 哪类、s 多大、a 几点做完、tm 几点、n 备注、im 重要、steps 步骤、g 哪个目标、p 哪一步、r 是重复的、x 这次跳过）、h 打卡、hc 打了几下、m 心情、n 日记
// 没开始自己的之前，看到的是示例，只在内存里，不会存。

let mode='wait',store=null,state='',fresh=false; // mode：wait 还没连上，demo 示例，mine 自己的
const clone=o=>JSON.parse(JSON.stringify(o)),isObj=o=>o&&typeof o=='object'&&!Array.isArray(o);
const merge=(a,b)=>{const r={...a};for(const k in b)r[k]=isObj(b[k])&&isObj(r[k])?merge(r[k],b[k]):b[k];return r}; // 和数据库的 update 一个合法
const same=(a,b)=>a===b||Array.isArray(a)&&JSON.stringify(a)==JSON.stringify(b)||isObj(a)&&isObj(b)&&[...new Set([...Object.keys(a),...Object.keys(b)])].every(k=>same(a[k]??null,b[k]??null));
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
  if(had&&mode!='mine'&&(fresh||mem.get(MINE))){startMine();ready()}else if(mode=='mine'){if(fresh)flushAll();if(diff)changed()}else if(fresh&&!had&&mode=='wait')useDemo();
  if(fresh&&mode=='mine'&&!Object.keys(queue).length&&!Object.keys(sending).length)setState('saved')
 },e=>{const no=['revoked','not_granted'].includes(e?.code);setState(no?'locked':'offline');if(mode=='wait'&&(no||!own))useDemo()})} // 不是主人，读不到，就看示例
function useDemo(){mode='demo';docs=demo();ready()}
const canSave=()=>!!store&&fresh;
