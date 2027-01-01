'use strict';
// 小窗：一只小怪、这个月的魔王、伙伴、习惯、目标、一步、奖励、房子、羁绊、设置、开始自己的。

const input=(name,v,more='')=>`<input name="${name}" value="${esc(v)}" autocomplete="off" ${more}>`;
const foot=(ok,bad='')=>`<div class="two">${bad}<button class="big">${ok}</button></div>`;
const dayIn=(name,v,more='')=>`<input type="date" name="${name}" value="${v||''}" ${more}>`;

// ── 一件事 ────────────────────────────────────────────────
function linkSel(g,p){const on=g?g+(p?'/'+p:''):'',F=fighting();if(!F.length)return'';
 return field('为了哪个目标',`<select name="g"><option value="">哪个都不为</option>${F.map(([id,o])=>`<optgroup label="${esc(o.t)}"><option value="${id}" ${on==id?'selected':''}>为了「${esc(o.t)}」</option>${stepsOf(o).filter(([,s])=>!s.d).map(([s,x])=>`<option value="${id}/${s}" ${on==id+'/'+s?'selected':''}>做完算走一步：${esc(x.t)}</option>`).join('')}</optgroup>`).join('')}</select>`)}
function taskPop(k,n){const q=dayOf(k).k?.[n];if(!q?.t)return;
 openPop(`${head('改一改')}<form>${field('做什么',input('t',q.t,'required maxlength="80"'))}${field('哪一类',catChips(q.c))}${field('多大的事',sizeChips(q.s))}${field('哪天做',dayIn('d',k,'required'))}${linkSel(q.g,q.p)}${foot('改好了',btn(`drop:${k}:${n}`,'删掉'))}</form>`,'form',f=>{
  const[g,p]=(f.g||'').split('/'),o={t:f.t.trim()||q.t,c:+f.c,s:+f.s,g:g||null,p:p||null},d=isDay(f.d)?f.d:k;
  if(d==k)putDay(k,{k:{[n]:o}});else{away(k,n);addTask(d,{...q,...o,b:q.b||(d>k&&d<=key()?k:null)})}
  closePop();changed();if(d!=k)note(`挪到${near(d)||md(d)}了。`)})}
// 点场上的小怪：看它是哪件事，做完了就在这儿按
function mobPop(n,k){const q=dayOf(k).k?.[n];if(!q?.t||q.a)return;const s=q.s||0,a=ageOf(q,k),g=goalOf(q.g),w=T.atk*SIZE[s].d*skill(q.c)*(s==2?1+tie(1)/100:1)*combo();
 openPop(`${head(mobName(q.c,s))}<div class="arena low" style="${landCss(+key().slice(5,7)-1)}">${pic(`mob:${q.c??3}:${s}`,72)}</div><p class="ask0">${esc(q.t)}</p>${g?.t?`<p class="soft">为了「${esc(g.t)}」</p>`:''}<dl class="tally"><div><dt>${CAT[q.c].n}，${SIZE[s].n}</dt><dd>${prize(q,k)}</dd></div><div><dt>「${CAT[q.c].k}」大概打</dt><dd>${num(w)}</dd></div>${a?`<div><dt>拖了 ${a} 天，长大了一点</dt><dd>${pic('ic:gem',22)}+${Math.min(3,a)}</dd></div>`:''}</dl><div class="two">${btn(`task:${k}:${n}`,'改')}${btn(`beatmob:${k}:${n}`,'做完了','big go')}</div>`)}

// ── 魔王 ─────────────────────────────────────────────────
function kingPop(m=monOf(key())){const i=+m.slice(5)-1,q=KING[i],F=fate(m),K=F.K,g=SPOIL[i],on=F.s=='on',by=T.by[m]||[],top=Math.max(1,...by);
 openPop(`${head(`${i+1} 月的魔王`)}<div class="arena" style="${landCss(i)}">${pic('king:'+i,120,F.s=='won'?'dizzy':on?'fight':'ok')}</div><h2>${q.n}${K&&on?` ${K.lv-(K.out?3:0)} 级`:''}</h2><p class="soft">占着${LAND[i].n}。${q.d}。</p>
 ${on?`<div class="kinghp">${bar(K.out?0:K.left/K.max,'hp')}<b>${num(K.out?0:K.left)} / ${num(K.out?K.old:K.max)}</b></div>${K.r?`<p class="soft">这个月已经打倒 ${K.r} 次，它越爬起来越壮。</p>`:''}`:`<p class="fate ${F.s}">${F.t}</p>`}
 ${K?.dmg?field(on?'这个月谁打得多':'那个月谁打得多',`<ul class="by">${[...CAT.map((c,j)=>[c.k,'skill:'+j,by[j],'c'+j]),['大招','ic:ult',by[6],'']].filter(r=>r[2]).sort((a,b)=>b[2]-a[2]).map(([n,p,w,c])=>`<li class="${c}">${pic(p,30)}<span>${n}</span>${bar(w/top)}<b>${num(w)}</b></li>`).join('')}</ul>`):''}
 <div class="card4 r3"><span class="frame">${pic('gear:'+g,48)}</span><span><small>${has(g)?'已经抢到它的武器':'打倒它，拿走它的武器'}</small><b>${g}</b><em>传说，攻击 +${SLOT.hold.base[3]}%</em></span></div><p class="soft">${on?'做完一件事就打它一下。月底没打倒也没关系，它溜走，换下一只来。':''}</p><div class="two">${btn('shut','好','big')}</div>`,'kingp')}

// ── 心情和日记 ─────────────────────────────────────────────
function moodPop(k){const re=pop.open&&pop.dataset.live=='log:'+k,v=re?pop.querySelector('.note')?.value:null;openPop(`${head(k==key()?'今天怎么样':`${near(k)||md(k)}怎么样`)}${moodBox(k)}<div class="two">${btn('shut','写好了','big')}</div>`,'form');pop.dataset.live='log:'+k;if(v!=null)pop.querySelector('.note').value=v}

// ── 伙伴、习惯 ─────────────────────────────────────────────
function petPop(h){const o=docs['me/habits']?.[h];if(!o)return;const a=T.habit[h],P=PET[o.i],t=key(),D=[...Array(28)].map((_,i)=>shift(t,i-27)),next=GROW[a.f],y=pop.open&&pop.dataset.live=='pet:'+h?pop.scrollTop:0;
 openPop(`${head(P.f[a.f])}<ul class="forms">${P.f.map((n,f)=>`<li class="${f==a.f?'on':f>a.f?'dim':''}">${pic(`pet:${o.i}:${f}`,f==a.f?152:62,f==a.f?awake(h)?'happy':'shut':'')}<span>${f>a.f?`${GROW[f-1]} 级`:n}</span></li>`).join('')}</ul>
 <p class="mid">「${esc(o.t)}」打了 ${a.n} 次卡，${a.l} 级，攻击 ${num(petAtk(h))}。再打 ${a.of-a.x} 次升到 ${a.l+1} 级${next?`，${next} 级变样子`:''}。</p>${bar(a.x/a.of)}
 ${field('最近四周，点一天可以补打或者撤回',`<div class="weeks">${D.map(k=>{const on=dayOf(k).h?.[h];return btn(`check:${h}:${k}`,on?TICK:'',on?'on':'',`aria-pressed="${!!on}" aria-label="${md(k)}"`)}).join('')}</div>`)}<div class="two">${btn('habit:'+h,'改')}${btn('shut','好','big')}</div>`,'form');pop.dataset.live='pet:'+h;pop.scrollTop=y}
const petLine=([h,o])=>{const a=T.habit[h],P=PET[o.i];return`<li>${btn('pet:'+h,`${pic(`pet:${o.i}:${a.f}`,64,awake(h)?'ok':'shut')}<span class="tt"><b>${esc(o.t)}</b>${bar(a.x/a.of)}<small>${P.f[a.f]}，${a.l} 级，再打 ${a.of-a.x} 次升级</small></span>`,'gm')}</li>`};
// 全部伙伴
const petsPop=()=>openPop(`${head('伙伴')}<ul class="minis">${habits().map(petLine).join('')}</ul><div class="two">${btn('habit:','再养一只','big')}</div>`,'form');
const IDEAS=['早睡','运动','喝水','看书','记账','不刷手机','早起','今天的事今天做'];
function habitPop(h){const o=h?docs['me/habits'][h]:{t:'',c:0,i:0},used=habits().map(([,x])=>x.i);
 openPop(`${head(h?'改一改':'养一只新伙伴')}<form data-new="${h?'':1}">${field('想坚持什么',input('t',o.t,'required maxlength="20" placeholder="每天能做一点的事"')+(h?'':`<div class="ideas">${IDEAS.filter(t=>!habits().some(([,x])=>x.t==t)).slice(0,6).map(t=>btn('idea:'+t,t,'mini')).join('')}</div>`))}${field('哪一类',catChips(o.c))}
 ${field('谁来陪你',`<div class="petpick" role="radiogroup">${PET.map((p,i)=>`<label><input type="radio" name="i" value="${i}" ${(h?o.i==i:i==(used.length<8?[0,1,2,3,4,5,6,7].find(i=>!used.includes(i)):0))?'checked':''}><span>${pic(`pet:${i}:${h&&i==o.i?T.habit[h].f:0}`,54)}<small>${p.f[0]}</small></span></label>`).join('')}</div>`)}${foot(h?'改好了':'就它了',h?btn('unhabit:'+h,'不养了'):'')}</form>`,'form',f=>{const t=f.t.trim();if(!t)return;
  if(h)put('me/habits',{[h]:{t,c:+f.c,i:+f.i}});else addHabit(t,f.c,+f.i);closePop();changed();if(!h){SND.open();note(`${PET[+f.i].f[0]}来了。打一次卡，它就帮你打一下。`);Battle.hopAll()}})}

// ── 目标、一步 ─────────────────────────────────────────────
function goalPop(id,say){const g=id?goalOf(id):{t:say?.[0]||'',c:say?.[1]??3,kind:'step',due:dueDefault(),...say?.[2]},H=habits();
 openPop(`${head(id?'改目标':'定一个目标')}<form class="gf" data-new="${id?'':1}">${field('想做成什么',input('t',g.t,'required maxlength="40" placeholder="年底回头看，会高兴的那种"'))}${field('哪一类，来哪只大怪',`<div class="chips bossy" role="radiogroup">${CAT.map((c,i)=>`<label class="c${i}"><input type="radio" name="c" value="${i}" ${i==g.c?'checked':''}><span>${pic('boss:'+i,62)}${c.n}</span></label>`).join('')}</div>`)}
 ${id?'':field('怎么算打赢',chips('kind',[['step','一步一步走完'],['num','攒到一个数']],g.kind,'duo'))}
 ${id?'':`<div class="fd on-step"><b>分几步，一行一步，也可以先空着</b><textarea name="steps" rows="4" placeholder="定下去哪，哪几天&#10;办好签证&#10;订机票"></textarea>${btn('splitform','让 Claude 帮我分步','plain')}</div>`}
 ${id&&g.kind!='num'?'':`<div class="fd on-num"><b>从多少到多少</b><div class="row3">${input('from',g.from??0,'inputmode="decimal" aria-label="从"')}<span>到</span>${input('to',g.to??'','inputmode="decimal" aria-label="到" placeholder="20000"')}${input('unit',g.unit||'','maxlength="6" aria-label="单位" placeholder="单位"')}</div>${H.length?`<select name="habit" aria-label="怎么记"><option value="">自己一笔一笔记</option>${H.map(([h,o])=>`<option value="${h}" ${g.habit==h?'selected':''}>「${esc(o.t)}」打一次卡算 1</option>`).join('')}</select>`:''}</div>`}
 ${field('什么时候到期',dayIn('due',g.due))}${field('打赢了奖自己什么',input('gift',g.gift||'','maxlength="40" placeholder="可以先空着"'))}
 ${foot(id?'改好了':'放大怪出来',id?btn('goalmore:'+id,'先放着或删掉'):'')}</form>`,'form',f=>{
  const t=f.t.trim(),n=v=>parseFloat(String(v??'').replace(/[,，\s]/g,'')),due=isDay(f.due||'')?f.due:null,kind=id?g.kind:f.kind;if(!t)return;
  if(kind=='num'&&!(Math.abs(n(f.to)-(n(f.from)||0))>0)){const e=pop.querySelector('[name=to]');e.focus();note('要攒到多少？填一个数。');return}
  const nums=kind=='num'?{from:n(f.from)||0,to:n(f.to),unit:(f.unit||'').trim(),habit:f.habit||null}:{};
  if(id){put('goals/'+id,{t,c:+f.c,due,gift:f.gift.trim()||null,...nums});closePop();changed();return}
  const nid=addGoal({t,c:+f.c,kind,due,gift:f.gift.trim(),...nums,steps:kind=='step'?(f.steps||'').split('\n').map(s=>s.trim()).filter(Boolean).slice(0,30):[]});closePop();goalTab='on';changed();SND.open();go('goal',nid)})}
const goalMore=id=>{const g=goalOf(id);openPop(`${head(esc(g.t),'u')}<p>先放着，进度都留着，哪天想打了再拿出来。删掉，就连记录一起没了。</p><div class="two">${btn('delgoal:'+id,'删掉')}${g.won?'':btn('offgoal:'+id,g.off?'拿出来接着打':'先放着','big')}</div>`)};
function stepPop(id,s){const g=goalOf(id),x=g.steps[s];openPop(`${head('改这一步')}<form>${field('走哪一步',input('t',x.t,'required maxlength="60"'))}${field('排在第几',`<select name="at">${stepsOf(g).map(([k],i)=>`<option value="${i}" ${k==s?'selected':''}>第 ${i+1} 步</option>`).join('')}</select>`)}${foot('改好了',btn(`delstep:${id}:${s}`,'删掉'))}</form>`,'form',f=>{
 const L=stepsOf(g).map(([k])=>k).filter(k=>k!=s);L.splice(+f.at,0,s);put('goals/'+id,{steps:Object.fromEntries(L.map((k,i)=>[k,k==s?{t:f.t.trim()||x.t,o:i}:{o:i}]))});closePop();changed()})}

// ── 奖励 ─────────────────────────────────────────────────
function rewardPop(r){const o=r?shopDoc().rewards[r]:{t:'',p:''},a=daily();
 openPop(`${head(r?'改一改':'加一个奖励')}<form>${field('奖自己什么',input('t',o.t,'required maxlength="24" placeholder="喝的、买的、玩的都行"'))}${field('要多少金币',input('p',o.p,'required inputmode="numeric" maxlength="6"')+`<div class="ideas">${(a?[[a,'一天'],[a*3,'三天'],[a*7,'一周'],[a*30,'一个月']]:[[50,'小的'],[200,'中的'],[1000,'大的']]).map(([n,t])=>btn('price:'+n,`${num(n)}，${t}`,'mini')).join('')}</div>`)}${foot(r?'改好了':'放上架',r?btn('delreward:'+r,'下架'):'')}</form>`,'form',f=>{const p=Math.round(+String(f.p).replace(/[,，\s]/g,''));if(!f.t.trim()||!(p>0)){note('金币要填一个大于 0 的数。');return}
  put('me/shop',{rewards:{[r||'r'+id()]:{t:f.t.trim(),p,o:o.o||Date.now()}}});closePop();changed();if(!r)SND.open()})}

// ── 小岛上的一栋房子：什么让它长高，它让什么变强，旁边连着谁 ─────────────────────
function areaPop(i){const a=T.area[i],c=CAT[i],s=form(a.l),next=FORM[s],rec=[];for(let d=0;d<60&&rec.length<4;d++){const k=shift(key(),-d);for(const[,q]of tasksOf(k))if(q.a&&q.c==i&&rec.length<4)rec.push([k,q])}
 const todo=foes_().filter(([,q])=>(q.c??3)==i).slice(0,3),mates=habits().filter(([,o])=>o.c==i),F=fighting().filter(([,g])=>g.c==i),ties=TIE.map((t,j)=>[t,j]).filter(([t])=>t.a==i||t.b==i),small=Math.max(1,Math.ceil((a.of-a.x)/SIZE[1].x)),y=pop.open&&pop.dataset.live=='area:'+i?pop.scrollTop:0;
 openPop(`${head(s?c.p:c.n+'的空地')}<div class="plot">${pic(`place:${i}:${a.l}`,s?112:74)}</div>${s?`<p class="mid"><b>${a.l} 级</b></p>`:''}${bar(a.x/a.of)}<p class="mid">再做 ${small} 件「${c.n}」的正事，升到 ${a.l+1} 级${next?`；${next} 级${s?'盖得更大，招式也升一式':'动工'}`:''}。</p>
 <div class="gain2"><span class="from">${pic('tool:'+i,48)}<small>做${c.n}的事</small></span>${RIGHT}<span>${pic(`place:${i}:${Math.max(1,a.l)}`,48)}<small>${c.p}长高</small></span>${RIGHT}<span>${pic('skill:'+i,48)}<small>${c.k} +${pct(skill(i)-1)}</small></span></div>
 ${field('和旁边连着',`<ul class="ties">${ties.map(([,j])=>tieCard(j)).join('')}</ul>`)}
 ${todo.length?field('没做完的，做了它就长',`<ul class="tasks">${todo.map(([n,q,k])=>taskRow(k||key(),[n,q])).join('')}</ul>`):''}
 ${mates.length?field('住在这儿的伙伴',`<ul class="minis">${mates.map(petLine).join('')}</ul>`):''}
 ${F.length?field('守在这儿的大怪',`<ul class="minis">${F.map(goalMini).join('')}</ul>`):''}
 ${rec.length?field('最近添的砖',`<ul class="log box">${rec.map(([k,q])=>`<li><span>${near(k)||md(k)}</span><b>${esc(q.t)}</b><em>+${SIZE[q.s].x}</em></li>`).join('')}</ul>`):''}<div class="two">${btn('shut','好','big')}</div>`,'form area');pop.dataset.live='area:'+i;pop.scrollTop=y}
// 一条羁绊：连着哪两栋，三档各给什么，差多少
function tiePop(i){const t=TIE[i],l=tieLv(i),g=tieGap(i);
 openPop(`${head(`羁绊：${t.n}`)}<div class="pair big0">${btn('area:'+t.a,`${pic(`place:${t.a}:${T.area[t.a].l}`,112)}<span>${CAT[t.a].p}<small>${T.area[t.a].l} 级</small></span>`,'')}<i class="knot ${l?'on':''}">${pic('ic:'+(l?t.ic:'lock'),48)}</i>${btn('area:'+t.b,`${pic(`place:${t.b}:${T.area[t.b].l}`,112)}<span>${CAT[t.b].p}<small>${T.area[t.b].l} 级</small></span>`,'')}</div>
 <ol class="tiers">${TIES.map((n,j)=>`<li class="${j<l?'on':''}"><b>${t.t(t.v[j])}</b><small>${j<l?'亮着':`两栋都到 ${n} 级`}</small></li>`).join('')}</ol>
 <p class="soft">${g?`${l?'下一档要':'点亮它要'}${g}。多做${[t.a,t.b].filter(c=>T.area[c].l<TIES[l]).map(c=>`<span class="nb">「${CAT[c].n}」</span>`).join('和')}的事就行。`:'三档都亮了。'}</p><div class="two">${btn('shut','好','big')}</div>`)}

// ── 设置、开始自己的 ─────────────────────────────────────────────
function setPop(){openPop(`${head('设置')}<ul class="facts box"><li><span><b>声音</b></span>${btn('mute',mute?'关着':'开着','eat',`aria-pressed="${!mute}"`)}</li><li><span><b>存档</b><small id="saveline">${mode=='mine'?STATE[state]||'都存好了':'这是示例，不会存'}</small></span>${mode=='mine'?'':btn('start','开始我的','eat')}</li><li><span><b>给别人看</b><small>别人打开只看得到示例，看不到你记的。</small></span><claude-share></claude-share></li></ul>${field('怎么玩',RULES())}`,'form')}
const yearName=()=>{const d=new Date;return d.getFullYear()+(d.getMonth()==11?1:0)};
const STARTERS=[['早睡',2,0],['运动',4,0],['看书',5,1],['记账',7,4],['少刷手机',1,3],['今日事今日毕',3,2],['给家人打电话',0,5],['说到的先做到',6,2]];
function startPop(){
 if(!canSave()){openPop(`${head('还存不了')}<p>${store?'还在连，等几秒再点一次。':'在 Claude 里登录以后打开这一页，才能记你自己的。现在可以先随便玩示例。'}</p><div class="two">${btn('shut','知道了','big')}</div>`);return}
 openPop(`${head(`开始我的 ${yearName()}`)}<form>${field('挑两三个想坚持的，一个配一只伙伴',`<div class="petpick starters">${STARTERS.map(([t,i],n)=>`<label><input type="checkbox" name="h${n}"><span>${pic(`pet:${i}:0`,54)}<small>${t}</small></span></label>`).join('')}</div>`)}${field(`${yearName()} 年最想做成的事，会有大怪守着`,input('goal','','maxlength="40" placeholder="可以先空着"'))}${foot('出发')}</form>`,'form',f=>{
  mode='mine';mem.set(MINE,'1');docs={};for(const p in server)if(server[p])docs[p]=clone(server[p]);
  put('me/main',{start:key(),lv:1,seen:Date.now()});STARTERS.forEach(([t,i,c],n)=>{if(f['h'+n])addHabit(t,c,i)});const g=f.goal.trim();if(g)addGoal({t:g,c:catOf(g),kind:'step',steps:[]});
  tally();closePop();view=key();go('today');changed();SND.up();Battle.cheer(20);setTimeout(()=>openTalk('今天要做什么？'),calm?0:900)})}
