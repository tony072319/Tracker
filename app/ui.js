'use strict';
// 小零件：图标、声音、飘字、底部提示、弹窗、表单里的格子，还有把新画面合进旧画面的 morph。

// ── 图标。ic：彩色的小图；gl：按钮上的小符号，颜色跟着字走 ─────────────────────
const ROWS=Math.ceil(ICONS.length/8);
const ic=(n,s=24,c='')=>{const i=Math.max(0,ICONS.indexOf(n));return`<i class="ic ${c}" style="--s:${s}px;background-position:${i%8/7*100}% ${(i>>3)/(ROWS-1)*100}%" aria-hidden="true"></i>`};
const gl=(n,s=20,c='')=>`<svg class="gl ${c}" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="${GLYPH[n]}"/></svg>`;
const MOOD=['很糟','低落','还行','开心','超棒'],face=(m,s=28)=>`<i class="face" style="--s:${s}px;background-position:${m*25}% 0" aria-hidden="true"></i>`;
const tag=(c,t=CAT[c].n)=>`<i class="tag c${c}">${t}</i>`,bar=(p,cls='')=>`<span class="bar ${cls}"><i style="width:${(clamp(p)*100).toFixed(1)}%"></i></span>`;
const btn=(act,label,cls='plain')=>`<button type="button" class="${cls}" data-do="${act}">${label}</button>`;
// 习惯的图标：自己挑过就用挑的，没有就按名字猜
const GUESS=[[/水|茶/,'potion'],[/跑|运动|健身|走|操|球|骑|游/,'boots'],[/书|读|课/,'c1'],[/睡|起床|早起/,'lamp'],[/记账|存|钱/,'c4'],[/吃|饭|早餐|水果|菜/,'bread'],[/手机|游戏|刷/,'watch'],[/写|日记|背|单词|学/,'feather'],[/家|妈|爸|爱/,'heart']];
const habitIc=h=>h.ic||GUESS.find(([r])=>r.test(h.t))?.[1]||'c'+(h.c??3);

// ── 声音，很轻的几下，能关 ───────────────────────────────────────
let AC=null,mute=mem.get('dagui.mute')=='1';
const beep=(seq,type='triangle',vol=.07)=>{if(mute)return;try{AC??=new AudioContext;if(AC.state=='suspended')AC.resume()}catch{return}const t0=AC.currentTime;for(const[f,at,d,to]of seq){const o=AC.createOscillator(),v=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t0+at);if(to)o.frequency.exponentialRampToValueAtTime(to,t0+at+d);v.gain.setValueAtTime(vol,t0+at);v.gain.exponentialRampToValueAtTime(.0001,t0+at+d);o.connect(v).connect(AC.destination);o.start(t0+at);o.stop(t0+at+d)}};
const SND={tap:()=>beep([[520,0,.05]],'triangle',.05),done:()=>beep([[659,0,.08],[988,.07,.16]]),hit:()=>beep([[190,0,.12,60]],'sine',.2),win:()=>beep([[523,0,.12],[659,.1,.12],[784,.2,.12],[1047,.3,.4]])};

// ── 飘上去的小字 ─────────────────────────────────────────────
const pop=$('#pop'),talk=$('#talk'),layer=()=>[talk,pop].find(d=>d.open)||document.body; // 弹窗开着的时候，画在弹窗里才看得见
function floatAt(el,text){const r=el?.getBoundingClientRect?.();if(!r?.width)return;const e=document.createElement('b');e.className='float';e.textContent=text;e.style.left=clamp(r.left+r.width/2,30,innerWidth-40)+'px';e.style.top=r.top+4+'px';e.setAttribute('aria-hidden','true');layer().append(e);
 const at=(d,o,t)=>({transform:`translate(-50%,${d}px)`,opacity:o,offset:t});e.animate(calm?[{opacity:1},{opacity:0}]:[at(0,0,0),at(-20,1,.2),at(-26,1,.75),at(-34,0,1)],{duration:1000}).onfinish=()=>e.remove()}

// ── 底部提示，能带一个撤回 ───────────────────────────────────────
const toast=$('#toast');let toastT=0;
function note(text,undo){toast.innerHTML=`<span>${esc(text)}</span>${undo?'<button type="button">撤回</button>':''}`;toast.classList.add('on');layer().append(toast);if(undo)toast.querySelector('button').onclick=()=>{toast.classList.remove('on');SND.tap();undo()};clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove('on'),undo?6000:2800)}

// ── 弹窗。onShut：关掉的时候做什么（改一件事，关掉就算存） ──────────────────────
let onShut=null;
function openPop(html,cls='',shut=null){const f=onShut;onShut=null;f?.();pop.className=cls;pop.innerHTML=html;onShut=shut;if(!pop.open)pop.showModal();pop.focus({preventScroll:true});pop.scrollTop=0}
const closePop=()=>{if(!pop.open)return;const f=onShut;onShut=null;pop.close();f?.()},dropPop=()=>{onShut=null;closePop()}; // dropPop：不存了，直接关
const form=()=>pop.querySelector('form'),vals=()=>{const f=form();return f?{...Object.fromEntries(new FormData(f)),w:new FormData(f).getAll('w').sort().join('')}:{}};
pop.addEventListener('mousedown',e=>pop._down=e.target);
pop.addEventListener('click',e=>{if(e.target===pop&&pop._down===pop||e.target.closest('.x')){SND.tap();closePop()}});
pop.addEventListener('close',()=>{if(pop.open)return;if(toast.parentNode==pop)document.body.append(toast);const f=onShut;onShut=null;f?.();levelUp(300)}); // 按返回键关的也要存
pop.addEventListener('submit',e=>{e.preventDefault();form()?._ok?.()||closePop()});
const head=(t,cls='')=>`<div class="dh"><h2 class="${cls}">${t}</h2><button type="button" class="x" aria-label="关掉">${gl('x',24)}</button></div>`; // cls 写 u：你自己写的字

// ── 表单里的格子 ─────────────────────────────────────────────
const input=(name,v,more='')=>`<input name="${name}" value="${esc(v)}" autocomplete="off" ${more}>`;
const field=(label,html,cls='')=>`<div class="fd ${cls}"><b>${label}</b><div>${html.replace(/<(input|textarea|select)(?![^>]*(?:aria-label|type="(?:radio|checkbox)"))/g,`<$1 aria-label="${label}"`)}</div></div>`;
const chips=(name,list,on,cls='')=>`<div class="chips ${cls}" role="radiogroup">${list.map(([v,html,c=''])=>`<label class="${c}"><input type="radio" name="${name}" value="${esc(v)}" ${String(v)==String(on)?'checked':''}><span>${html}</span></label>`).join('')}</div>`;
const catChips=on=>chips('c',CAT.map((c,i)=>[i,ic('c'+i,22)+c.n,'c'+i]),on),sizeChips=on=>chips('s',SIZE.map((s,i)=>[i,`${s.n}<small>+${s.x}</small>`]),on);
const wdChips=on=>`<div class="chips wd">${[1,2,3,4,5,6,0].map(d=>`<label><input type="checkbox" name="w" value="${d}" ${String(on??'').includes(d)?'checked':''} aria-label="周${WEEK[d]}"><span>${WEEK[d]}</span></label>`).join('')}</div>`;
const pickSel=(name,list,on)=>`<select name="${name}">${list.map(([v,t])=>`<option value="${esc(v)}" ${String(v)==String(on)?'selected':''}>${esc(t)}</option>`).join('')}</select>`;

// ── 把新画面合进旧画面：一样的留着，不一样的才换。这样正在打的字、滚到的地方、动到一半的动画都不会断 ────────
const alike=(a,b)=>a.nodeName==b.nodeName&&(a.nodeType!=1||(a.dataset.k||'')==(b.dataset.k||''));
function morph(a,b){
 if(a.nodeType!=1){if(a.nodeValue!=b.nodeValue)a.nodeValue=b.nodeValue;return}
 if(a.dataset.keep!=null&&b.dataset.keep!=null)return;
 for(const{name}of[...a.attributes])if(!b.hasAttribute(name))a.removeAttribute(name);
 for(const{name,value}of b.attributes)if(a.getAttribute(name)!=value)a.setAttribute(name,value);
 if(/^(INPUT|TEXTAREA)$/.test(a.nodeName)){if(a!==document.activeElement&&a.value!=b.value)a.value=b.value;return}
 let x=a.firstChild;
 for(const n of[...b.childNodes]){
  if(x&&alike(x,n)){const y=x.nextSibling;morph(x,n);x=y;continue}
  const y=n.dataset?.k?[...a.children].find(m=>alike(m,n)):null;if(y){a.insertBefore(y,x);morph(y,n)}else a.insertBefore(n,x)}
 while(x){const y=x.nextSibling;x.remove();x=y}}
const put_=(el,html)=>{const t=el.cloneNode(false);t.innerHTML=html;morph(el,t)};
