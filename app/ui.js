'use strict';
// 小零件：声音、飘字、弹窗、底部提示、表单。

const fill=(el,html)=>{el.innerHTML=html};
// 小符号，一格一格画的，颜色跟着字走
const px=(w,h,d,c='')=>`<svg class="px ${c}" viewBox="0 0 ${w} ${h}" style="--w:${w};--t:${h}" aria-hidden="true"><path d="${d}"/></svg>`;
const TICK=px(14,10,'M0 4h3v1h1v1h1v1h1V6h1V5h1V4h1V3h1V2h1V1h1V0h2v3h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v1H4V9H3V8H2V7H1V6H0z'),CROSS=px(9,9,'M0 0h2v1h1v1h1v1h1V2h1V1h1V0h2v2H8v1H7v1H6v1h1v1h1v1h1v2H7V8H6V7H5V6H4v1H3v1H2v1H0V7h1V6h1V5h1V4H2V3H1V2H0z'),PLUS=px(10,10,'M4 0h2v4h4v2H6v4H4V6H0V4h4z'),DOTS=px(11,3,'M0 0h3v3H0zM4 0h3v3H4zM8 0h3v3H8z');
const CHEV='M4 0h2v2H5v1H4v1H3v1H2v1h1v1h1v1h1v1h1v2H4v-1H3V9H2V8H1V7H0V4h1V3h1V2h1V1h1z',LEFT=px(6,11,CHEV),RIGHT=px(6,11,CHEV,'r'),DOWN=px(6,11,CHEV,'d'),STAR=px(7,7,'M3 0h1v2h3v1H6v1H5v1h1v2H4V6H3v1H1V5h1V4H1V3H0V2h3z'),HEART='M1 0h3v1h1V0h3v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z';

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
function floatText(x,y,text,cls=''){const e=document.createElement('b');e.className='float '+cls;e.textContent=text;const w=16+[...text].length*11;e.style.left=clamp(x,w,innerWidth-w)+'px';e.style.top=y+'px';e.setAttribute('aria-hidden','true');layer().append(e);const at=(d,o,t)=>({transform:`translate(-50%,${d}px)`,opacity:o,offset:t});e.animate(calm?[{opacity:1},{opacity:0}]:[at(0,1,0),at(-30,1,.16),at(-26,1,.24),at(-30,1,.8),at(-38,0,1)],{duration:1200}).onfinish=()=>e.remove()}
const floatAt=(el,text,cls)=>{const r=el?.getBoundingClientRect?.();if(r?.width)floatText(r.left+r.width/2,r.top+4,text,cls)};
function fly(from,x,y,html){if(calm||!from?.width)return Promise.resolve();const e=document.createElement('div');e.className='fly';fill(e,html);layer().append(e);const x0=from.left+from.width/2,y0=from.top+from.height/2,to=(X,Y)=>`translate(${X}px,${Y}px) translate(-50%,-50%)`;
 return e.animate([{transform:to(x0,y0),easing:'ease-in'},{transform:to((x0*2+x)/3,(y0*2+y)/3-16),offset:.45,easing:'ease-in'},{transform:to(x,y)}],{duration:430+Math.random()*120}).finished.then(()=>e.remove(),()=>e.remove())}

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
const head=(t,cls='')=>`<div class="dh"><h2 class="${cls}">${t}</h2><button type="button" class="x" aria-label="关掉">${CROSS}</button></div>`; // cls 写 u：你自己写的字，用平常的字体
// 表单里的一排选项、一个格子
const chips=(name,list,on,cls='')=>`<div class="chips ${cls}" role="radiogroup">${list.map(([v,html,cls=''])=>`<label class="${cls}"><input type="radio" name="${name}" value="${esc(v)}" ${String(v)==String(on)?'checked':''}><span>${html}</span></label>`).join('')}</div>`;
const field=(label,html,cls='')=>`<div class="fd ${cls}"><b>${label}</b>${html.replace(/<(input|textarea|select)(?![^>]*(?:aria-label|type="(?:radio|checkbox)"))/g,`<$1 aria-label="${label.replace(/<[^>]*>/g,'')}"`)}</div>`;
const catChips=on=>chips('c',CAT.map((c,i)=>[i,pic('tool:'+i,30)+c.n,'c'+i]),on),sizeChips=on=>chips('s',SIZE.map((s,i)=>[i,`<b>${s.n}</b><small>+${s.x} 经验</small>`]),on,'tall');
const bar=(p,cls='')=>`<span class="bar ${cls}"><i style="width:${(clamp(p)*100).toFixed(1)}%"></i></span>`;
const hearts=(left,max)=>max>10?bar(left/max,'hp'):`<span class="hearts" role="img" aria-label="还剩 ${left} 颗心，一共 ${max} 颗">${Array.from({length:max},(_,i)=>px(9,8,HEART,i<left?'':'gone')).join('')}</span>`;
const hpBar=(id,g)=>g.kind=='step'&&!G(id).empty?hearts(G(id).left,G(id).max):bar(hp(id),'hp');
const starRow=(n,all)=>`<i class="st">${[0,1,2].map(i=>i<n?STAR:all?STAR.replace('px ','px dim'):'').join('')}</i>`; // 小星星。all：没拿到的也画出来，暗着
