'use strict';
// 小零件：声音、飘字、弹窗、底部提示、表单。

const fill=(el,html)=>{el.querySelectorAll('canvas').forEach(c=>c.width=c.height=0);el.innerHTML=html;inkAll(el)}; // 旧的小画布先清空，手机上才不会越攒越多
const MIC='<svg class="mic" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="2" width="8" height="13" rx="4"/><path d="M4.5 11.5a7.5 7.5 0 0 0 15 0M12 19v3"/></svg>';
let AC=null,mute=mem.get('dagui.mute')=='1';
const beep=(seq,type='triangle',vol=.09)=>{if(mute)return;try{AC??=new AudioContext;const t0=AC.currentTime;for(const[f,at,d,to]of seq){const o=AC.createOscillator(),v=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t0+at);if(to)o.frequency.exponentialRampToValueAtTime(to,t0+at+d);v.gain.setValueAtTime(vol,t0+at);v.gain.exponentialRampToValueAtTime(.0001,t0+at+d);o.connect(v).connect(AC.destination);o.start(t0+at);o.stop(t0+at+d)}}catch{}};
const SND={tap:()=>beep([[520,0,.06]]),pop:()=>beep([[300,0,.13,880],[1040,.11,.12]]),hit:()=>beep([[240,0,.16,70]],'square',.05),coin:()=>beep([[988,0,.07],[1319,.07,.22]]),up:()=>beep([[523,0,.12],[659,.1,.12],[784,.2,.12],[1047,.3,.4]]),open:()=>beep([[392,0,.1],[523,.09,.1],[784,.18,.1],[1175,.27,.45]])};

const layer=()=>[talk,pop].find(d=>d.open)||document.body; // 弹窗开着的时候，飘字画在弹窗里才看得见
function floatText(x,y,text,cls=''){const e=document.createElement('b');e.className='float '+cls;e.textContent=text;const w=16+[...text].length*10;e.style.left=clamp(x,w,innerWidth-w)+'px';e.style.top=y+'px';e.setAttribute('aria-hidden','true');layer().append(e);e.animate(calm?[{opacity:1},{opacity:0}]:[{transform:'translate(-50%,0) scale(.4)'},{transform:'translate(-50%,-24px) scale(1.25)',offset:.2},{transform:'translate(-50%,-30px) scale(1)',offset:.35},{transform:'translate(-50%,-38px) scale(1)',offset:.75,opacity:1},{transform:'translate(-50%,-52px) scale(1)',opacity:0}],{duration:1200,easing:'ease-out'}).onfinish=()=>e.remove()}
const floatAt=(el,text,cls)=>{const r=el?.getBoundingClientRect?.();if(r?.width)floatText(r.left+r.width/2,r.top+4,text,cls)};
function fly(from,x,y,html){if(calm||!from?.width)return Promise.resolve();const e=document.createElement('div');e.className='fly';fill(e,html);document.body.append(e);const x0=from.left+from.width/2,y0=from.top+from.height/2,to=(X,Y,s,r)=>`translate(${X}px,${Y}px) translate(-50%,-50%) rotate(${r}deg) scale(${s})`;
 return e.animate([{transform:to(x0,y0,1,0),easing:'ease-out'},{transform:to((x0+x)/2,Math.min(y0,y)-60,1.5,180),offset:.55,easing:'ease-in'},{transform:to(x,y,.7,360)}],{duration:620}).finished.then(()=>e.remove())}

// ── 底部提示，能带一个撤回 ───────────────────────────────────────
const toast=$('#toast');let toastT=0;
function note(text,undo){toast.innerHTML=`<span>${esc(text)}</span>${undo?'<button type="button">撤回</button>':''}`;toast.classList.add('on');layer().append(toast);if(undo)toast.querySelector('button').onclick=()=>{toast.classList.remove('on');SND.tap();undo()};clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove('on'),undo?6000:2800)}

// ── 弹窗。must：得做完才能关；关掉以后看看有没有该升的级 ─────────────────────
const pop=$('#pop'),talk=$('#talk');let onForm=null;
function openPop(html,cls='',submit=null){onForm=submit;delete pop.dataset.pet;pop.className=cls;fill(pop,html);if(!pop.open)pop.showModal();pop.scrollTop=0;pop.onclick=null}
const closePop=()=>{pop.classList.remove('must');pop.close()},soon=[],thenPop=fn=>pop.open||talk.open?soon.push(fn):fn(); // 几个小窗赶在一起，一个一个来
pop.addEventListener('mousedown',e=>pop._down=e.target);
pop.addEventListener('click',e=>{if(e.target===pop&&pop._down===pop&&!pop.classList.contains('must')&&!pop.querySelector('form')||e.target.closest('.x')){SND.tap();closePop()}});
pop.addEventListener('cancel',e=>{if(pop.classList.contains('must'))e.preventDefault()});
pop.addEventListener('close',()=>{if(toast.parentNode==pop)document.body.append(toast);if(pop.classList.contains('must'))pop.showModal();else if(soon.length)setTimeout(()=>soon.shift()?.(),250);else levelUp(300)});
pop.addEventListener('submit',e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));onForm?.(f,e.target)});
const head=t=>`<div class="dh"><h2>${t}</h2><button type="button" class="x" aria-label="关掉">×</button></div>`;
// 表单里的一排选项、一个格子
const chips=(name,list,on,cls='')=>`<div class="chips ${cls}" role="radiogroup">${list.map(([v,html,cls=''])=>`<label class="${cls}"><input type="radio" name="${name}" value="${esc(v)}" ${String(v)==String(on)?'checked':''}><span>${html}</span></label>`).join('')}</div>`;
const field=(label,html,cls='')=>`<div class="fd ${cls}"><b>${label}</b>${html}</div>`;
const catChips=on=>chips('c',CAT.map((c,i)=>[i,pic('tool:'+i,22)+c.n,'c'+i]),on),sizeChips=on=>chips('s',SIZE.map((s,i)=>[i,`${s.n} +${s.x}`]),on);
const bar=(p,cls='')=>`<span class="bar ${cls}"><i style="width:${(clamp(p)*100).toFixed(1)}%"></i></span>`;
const hearts=(left,max)=>max>10?bar(left/max,'hp'):`<span class="hearts" role="img" aria-label="还剩 ${left} 颗心，一共 ${max} 颗">${Array.from({length:max},(_,i)=>`<svg viewBox="0 0 24 22" class="${i<left?'':'gone'}"><path d="M12 20C-1 11 0 2 6.500 2C9.500 2 11.300 4 12 6C12.700 4 14.500 2 17.500 2C24 2 25 11 12 20Z"/></svg>`).join('')}</span>`;
const hpBar=(id,g)=>g.kind=='step'&&!G(id).empty?hearts(G(id).left,G(id).max):bar(hp(id),'hp');
