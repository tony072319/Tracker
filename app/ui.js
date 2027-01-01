'use strict';
// 小零件：声音、飘字、弹窗、底部提示、表单。

const fill=(el,html)=>{el.innerHTML=html};
const MIC='<svg class="mic" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="2" width="8" height="13" rx="4"/><path d="M4.500 11.500a7.500 7.500 0 0 0 15 0M12 19v3"/></svg>';

// ── 声音，全是现合成的 ──────────────────────────────────────────
let AC=null,mute=mem.get('dagui.mute')=='1',NB=null;
const aud=()=>{if(mute)return null;try{AC??=new AudioContext;if(AC.state=='suspended')AC.resume();return AC}catch{return null}};
const beep=(seq,type='triangle',vol=.09)=>{const A=aud();if(!A)return;const t0=A.currentTime;for(const[f,at,d,to]of seq){const o=A.createOscillator(),v=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t0+at);if(to)o.frequency.exponentialRampToValueAtTime(to,t0+at+d);v.gain.setValueAtTime(vol,t0+at);v.gain.exponentialRampToValueAtTime(.0001,t0+at+d);o.connect(v).connect(A.destination);o.start(t0+at);o.stop(t0+at+d)}};
// 一阵风声、一下闷响：白噪声过一个会滑动的滤波
const hiss=(at,d,f,to,vol=.16,q=1.2)=>{const A=aud();if(!A)return;if(!NB){NB=A.createBuffer(1,A.sampleRate*.5,A.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const t=A.currentTime+at,s=A.createBufferSource(),b=A.createBiquadFilter(),v=A.createGain();s.buffer=NB;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+d);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(v).connect(A.destination);s.start(t);s.stop(t+d)};
const SND={tap:()=>beep([[520,0,.06]]),pop:()=>beep([[300,0,.13,880],[1040,.11,.12]]),
 cast:c=>{hiss(.16,.22,[500,1400,300,700,2200,900][c],[2600,4200,900,1800,5200,2600][c],.13);beep([[[330,440,196,294,660,523][c],0,.2,[660,988,392,587,1319,1047][c]]],'triangle',.06)},
 hit:k=>{hiss(0,k>1?.24:.12,k>1?1500:1100,120,k>1?.5:k?.36:.2,.7);beep([[k>1?150:210,0,k>1?.3:.15,46]],'sine',k>1?.34:k?.24:.12);if(k>1)beep([[1568,.02,.1],[2093,.07,.2]],'triangle',.06)},
 ding:()=>beep([[1319+Math.random()*120,0,.05],[1760,.045,.13]],'triangle',.045),up:()=>beep([[523,0,.12],[659,.1,.12],[784,.2,.12],[1047,.3,.4]]),open:()=>beep([[392,0,.1],[523,.09,.1],[784,.18,.1],[1175,.27,.45]]),
 shake:()=>{for(let i=0;i<5;i++)hiss(i*.11,.06,900,500,.16,2)},forge:()=>{beep([[1900,0,.18,1700],[2850,0,.12]],'triangle',.07);hiss(0,.07,4200,2400,.2);beep([[784,.14,.1],[1175,.22,.26]])},
 win:()=>beep([[523,0,.13],[523,.14,.07],[523,.22,.07],[698,.3,.16],[784,.46,.16],[1047,.62,.55],[659,.62,.55],[1319,.64,.5]],'triangle',.075),ult:()=>{beep([[110,0,.9,520]],'sawtooth',.05);hiss(0,.9,300,3600,.22);beep([[784,.9,.1],[1175,.95,.3]])}};

const layer=()=>[talk,pop].find(d=>d.open)||document.body; // 弹窗开着的时候，飘字画在弹窗里才看得见
function floatText(x,y,text,cls=''){const e=document.createElement('b');e.className='float '+cls;e.textContent=text;const w=16+[...text].length*10;e.style.left=clamp(x,w,innerWidth-w)+'px';e.style.top=y+'px';e.setAttribute('aria-hidden','true');layer().append(e);e.animate(calm?[{opacity:1},{opacity:0}]:[{transform:'translate(-50%,0) scale(.4)'},{transform:'translate(-50%,-24px) scale(1.25)',offset:.2},{transform:'translate(-50%,-30px) scale(1)',offset:.35},{transform:'translate(-50%,-38px) scale(1)',offset:.75,opacity:1},{transform:'translate(-50%,-52px) scale(1)',opacity:0}],{duration:1200,easing:'ease-out'}).onfinish=()=>e.remove()}
const floatAt=(el,text,cls)=>{const r=el?.getBoundingClientRect?.();if(r?.width)floatText(r.left+r.width/2,r.top+4,text,cls)};
function fly(from,x,y,html){if(calm||!from?.width)return Promise.resolve();const e=document.createElement('div');e.className='fly';fill(e,html);layer().append(e);const x0=from.left+from.width/2,y0=from.top+from.height/2,to=(X,Y,s,r)=>`translate(${X}px,${Y}px) translate(-50%,-50%) rotate(${r}deg) scale(${s})`;
 return e.animate([{transform:to(x0,y0,1,0),easing:'ease-in'},{transform:to((x0*2+x)/3,(y0*2+y)/3-16,1.15,60),offset:.45,easing:'ease-in'},{transform:to(x,y,.7,200)}],{duration:430+Math.random()*120}).finished.then(()=>e.remove(),()=>e.remove())}

// ── 底部提示，能带一个撤回 ───────────────────────────────────────
const toast=$('#toast');let toastT=0;
function note(text,undo){toast.innerHTML=`<span>${esc(text)}</span>${undo?'<button type="button">撤回</button>':''}`;toast.classList.add('on');layer().append(toast);if(undo)toast.querySelector('button').onclick=()=>{toast.classList.remove('on');SND.tap();undo()};clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove('on'),undo?6000:2800)}

// ── 弹窗。must：得做完才能关；关掉以后看看有没有该升的级 ─────────────────────
const pop=$('#pop'),talk=$('#talk');let onForm=null;
function openPop(html,cls='',submit=null){onForm=submit;delete pop.dataset.live;pop.className=cls;fill(pop,html);if(!pop.open)pop.showModal();pop.scrollTop=0;pop.onclick=null}
const closePop=()=>{pop.classList.remove('must');pop.close()},soon=[],thenPop=fn=>pop.open||talk.open?soon.push(fn):fn(); // 几个小窗赶在一起，一个一个来
pop.addEventListener('mousedown',e=>pop._down=e.target);
pop.addEventListener('click',e=>{if(e.target===pop&&pop._down===pop&&!pop.classList.contains('must')&&!pop.querySelector('form')||e.target.closest('.x')){SND.tap();closePop()}});
pop.addEventListener('cancel',e=>{if(pop.classList.contains('must'))e.preventDefault()});
pop.addEventListener('close',()=>{if(toast.parentNode==pop)document.body.append(toast);if(pop.classList.contains('must'))pop.showModal();else if(soon.length)setTimeout(()=>soon.shift()?.(),250);else levelUp(300)});
pop.addEventListener('submit',e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));onForm?.(f,e.target)});
const head=t=>`<div class="dh"><h2>${t}</h2><button type="button" class="x" aria-label="关掉">×</button></div>`;
// 表单里的一排选项、一个格子
const chips=(name,list,on,cls='')=>`<div class="chips ${cls}" role="radiogroup">${list.map(([v,html,cls=''])=>`<label class="${cls}"><input type="radio" name="${name}" value="${esc(v)}" ${String(v)==String(on)?'checked':''}><span>${html}</span></label>`).join('')}</div>`;
const field=(label,html,cls='')=>`<div class="fd ${cls}"><b>${label}</b>${html.replace(/<(input|textarea|select)(?![^>]*(?:aria-label|type="(?:radio|checkbox)"))/g,`<$1 aria-label="${label.replace(/<[^>]*>/g,'')}"`)}</div>`;
const catChips=on=>chips('c',CAT.map((c,i)=>[i,pic('tool:'+i,30)+c.n,'c'+i]),on),sizeChips=on=>chips('s',SIZE.map((s,i)=>[i,`<b>${s.n}</b><small>+${s.x} 经验</small>`]),on,'tall');
const bar=(p,cls='')=>`<span class="bar ${cls}"><i style="width:${(clamp(p)*100).toFixed(1)}%"></i></span>`;
const hearts=(left,max)=>max>10?bar(left/max,'hp'):`<span class="hearts" role="img" aria-label="还剩 ${left} 颗心，一共 ${max} 颗">${Array.from({length:max},(_,i)=>`<svg viewBox="0 0 24 22" class="${i<left?'':'gone'}"><path d="M12 20C-1 11 0 2 6.500 2C9.500 2 11.300 4 12 6C12.700 4 14.500 2 17.500 2C24 2 25 11 12 20Z"/></svg>`).join('')}</span>`;
const hpBar=(id,g)=>g.kind=='step'&&!G(id).empty?hearts(G(id).left,G(id).max):bar(hp(id),'hp');
const starRow=n=>`<i class="st" style="--w:${[0,33.4,66.7,100][n]}%"></i>`; // 三颗小星
