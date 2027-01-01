'use strict';
// 上面那一小块画：你，和这一级的怪。做完一件事就上去打一下，怪的血就是升级还差的经验。

let noPic=mem.get('dagui.nopic')=='1'; // 不想看画的，关掉就只剩清单
const isNight=()=>{const h=new Date().getHours();return h>=19||h<6};
const spr=(file,w,h,n,cls='')=>`<i class="spr ${cls}" style="--w:${w}px;--h:${h}px;--n:${n};background-image:url(art/${file}.webp)" aria-hidden="true"></i>`;
const heroId=()=>HEROES[main().hero]?main().hero:'egg',heroSpr=(h=heroId(),cls='me')=>spr('hero-'+h,...HEROES[h].slice(0,3),cls).replace('--w',`--c:${HEROES[h][5]}px;--y:${HEROES[h][2]+HEROES[h][3]};--w`); // --c：身子的中线，摆正的时候用；--y：举手欢呼从第几格开始
const foeSpr=(f,cls='foe')=>spr('mon-'+f.id,f.w,f.h,f.n,cls);
const seenLv=()=>Math.min(T.lv.l,main().lv||1); // 升级了还没说过，先停在原来那只
const sceneHtml=()=>`<div class="scene" data-keep></div>`;

// 该是哪一级的怪就画哪一级。同一只就只改血条，正在动的不打断
function drawScene(){
 const s=$('.scene');if(!s)return;const l=seenLv(),f=foeOf(l),won=T.lv.l>l,left=won?0:T.lv.of-T.lv.x,sig=[l,heroId(),isNight(),mode].join();
 if(s._sig!=sig){s._sig=sig;s.style.backgroundImage=`url(art/scene-${two((l-1)%SCENES+1)}${isNight()?'n':''}.webp)`;s.style.setProperty('--r',Math.min(26,150-f.w*.72)+'px');
  s.innerHTML=`${heroSpr()}${foeSpr(f)}<p class="hp" role="img"><b>${f.name}</b><span class="bar"><i></i></span></p>`}
 s.querySelector('.hp').setAttribute('aria-label',`${f.name}，还剩 ${left} 血`);s.querySelector('.hp i').style.width=(won?0:left/T.lv.of*100)+'%';s.classList.toggle('won',won)}

// 打一下：跑过去，挥一拳，怪缩一下，飘一个数字
function strike(x){
 const s=$('.scene');if(!s||calm)return;const b=s.getBoundingClientRect();if(b.bottom<60||document.hidden)return;
 const me=s.querySelector('.me'),foe=s.querySelector('.foe'),f=foeOf(seenLv()),[w,,n,a]=HEROES[heroId()],d=Math.max(0,foe.offsetLeft-me.offsetLeft-w+34),go=`translateX(${d}px)`;
 me.animate([{transform:'none',easing:'ease-in'},{transform:go,offset:.3},{transform:go,offset:.62,easing:'ease-in-out'},{transform:'none'}],{duration:820});
 me.animate([{backgroundPositionX:-n*w+'px'},{backgroundPositionX:-(n+a)*w+'px'}],{duration:340,delay:230,easing:`steps(${a})`});
 setTimeout(()=>{if(!foe.isConnected)return;SND.hit();foe.animate([{transform:'none',filter:'brightness(2.2)'},{transform:'translateX(9px)'},{transform:'translateX(-3px)',filter:'none'},{transform:'none'}],{duration:320});
  if(f.ow)foe.animate([{backgroundPositionX:-f.n*f.w+'px'},{backgroundPositionX:-(f.n+f.ow)*f.w+'px'}],{duration:420,easing:`steps(${f.ow})`});
  const e=document.createElement('b');e.className='dmg';e.textContent='-'+x;e.style.left=foe.offsetLeft+foe.offsetWidth/2+'px';e.style.bottom=Math.min(112,foe.offsetHeight+10)+'px';s.append(e);e.animate([{transform:'translate(-50%,6px)',opacity:0},{transform:'translate(-50%,-6px)',opacity:1,offset:.2},{transform:'translate(-50%,-10px)',opacity:1,offset:.7},{transform:'translate(-50%,-20px)',opacity:0}],{duration:900}).onfinish=()=>e.remove()},400)}
// 高兴一下：举手跳两下
function cheer(){const me=$('.scene .me');if(!me||calm)return;const[w,,n,a,c]=HEROES[heroId()];me.animate([{backgroundPositionX:-(n+a)*w+'px'},{backgroundPositionX:-(n+a+c)*w+'px'}],{duration:260,easing:`steps(${c})`,iterations:5});me.animate([{transform:'none'},{transform:'translateY(-12px)'},{transform:'none'}],{duration:430,iterations:3,easing:'ease-out'})}
