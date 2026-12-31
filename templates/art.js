'use strict';
// 所有角色都在这里现画，没有图片。原点在脚底正中，往上是负数，主角大约 100 高。
const LINE='#4a2b3f',EYE='#3b2233';
const P2={};
const inked=(c,p,fill,lw=3.4,line=LINE)=>{if(fill){c.fillStyle=fill;c.fill(p)}if(lw){c.lineWidth=lw;c.strokeStyle=line;c.stroke(p)}};
const path=(c,d,fill,lw,line)=>inked(c,P2[d]??=new Path2D(d),fill,lw,line);
const oval=(c,x,y,rx,ry,fill,lw=0,rot=0,line)=>{const p=new Path2D;p.ellipse(x,y,rx,ry,rot,0,Math.PI*2);inked(c,p,fill,lw,line)};
const at=(c,x,y,rot,s,f)=>{c.save();c.translate(x,y);if(rot)c.rotate(rot);if(s!==1)Array.isArray(s)?c.scale(...s):c.scale(s,s);f(c);c.restore()}; // 挪、转、缩放之后再画
const wire=(c,d,w,col)=>{const p=P2[d]??=new Path2D(d);c.lineWidth=w+6.4;c.strokeStyle=LINE;c.stroke(p);c.lineWidth=w;c.strokeStyle=col;c.stroke(p)}; // 带描边的粗线：茎、手臂

// ── 表情：全家共用一张脸 ───────────────────────────────────────
function face(c,x,y,{g=15,e=1,mood='ok',look=0,blush='#ff9a93',mouth=1}={}){
 c.save();c.translate(x+look,y);c.lineCap='round';c.strokeStyle=EYE;c.fillStyle=EYE;
 if(blush){c.globalAlpha=.75;oval(c,-g-9*e,8.5*e,5.6*e,3.4*e,blush);oval(c,g+9*e,8.5*e,5.6*e,3.4*e,blush);c.globalAlpha=1}
 for(const s of[-1,1])at(c,s*g,0,0,e,c=>{c.lineWidth=3;c.strokeStyle=EYE;
  if(mood=='happy')path(c,'M-5.5 2Q0-7 5.5 2',0,3.2,EYE);
  else if(mood=='shut')path(c,'M-5 0Q0 3.6 5 0',0,3,EYE);
  else if(mood=='hurt')at(c,0,0,0,[s,1],c=>path(c,'M4.5-5L-4 0L4.5 5',0,3.2,EYE));
  else if(mood=='dizzy')path(c,'M-4.5-4.5L4.5 4.5M4.5-4.5L-4.5 4.5',0,3.2,EYE);
  else if(mood=='lazy'){path(c,'M-6-1H6C6 5 3 7 0 7C-3 7-6 5-6-1Z',EYE,0);oval(c,-1.6,2.2,1.7,1.7,'#fff');path(c,'M-7.5-1.4H7.5',0,3,EYE)}
  else{oval(c,0,0,4.7,6.6,EYE);oval(c,-1.6,-2.4,2,2.1,'#fff');oval(c,1.6,2.9,1,1,'#fff');if(mood=='fight')path(c,s<0?'M-7-11L4-7.5':'M7-11L-4-7.5',0,3.2,EYE)}});
 if(mouth){const m={ok:'M-4 7Q0 11 4 7',fight:'M-4 9.5Q0 6.5 4 9.5',shut:'M-3 8.5Q0 10 3 8.5',lazy:'M-4 11Q0 8.5 4 11',hurt:'M-5 12Q-2.5 8 0 11Q2.5 14 5 10',dizzy:'M-5 11Q-2.5 8 0 11Q2.5 14 5 11'}[mood];
  c.scale(e,e);if(mood=='happy'){path(c,'M-6 6H6C6 13 3 15.5 0 15.5C-3 15.5-6 13-6 6Z','#a8324a',2.6,EYE);oval(c,0,13.4,3,1.8,'#ff8f8f')}else path(c,m,0,2.7,EYE)}
 c.restore()}

// ── 主角。look 往哪边看，step 走路，arms 两只手抬多高（弧度），hat 和 hold 是背包里的 ──
function kid(c,{mood='ok',look=0,step=0,arms=[.35,.35],hat='',hold='',t=0}={}){
 c.lineJoin=c.lineCap='round';
 const arm=s=>{const a=arms[s<0?0:1],up=a>1.5;at(c,s*(up?20:15),up?-34:-31,-s*a,up?1.35:1,c=>{path(c,'M-4.6-1C-5.6 7-5.6 11-4.6 15C-2 19 2 19 4.6 15C5.6 11 5.6 7 4.6-1Z','#ffc93c');if(s>0&&hold)at(c,0,20,2.5,1,c=>HOLD[hold](c,t));oval(c,0,17,5,5,'#ffe3cd',3.4)})},raised=s=>arms[s<0?0:1]>1.5;
 const f=Math.sin(t*4)*2.5;
 path(c,`M-6-33C-22-32-34-${28-f}-45-${21-f}C-40-${16-f}-37-${15-f}-33-${12-f}C-24-20-14-23-4-24Z`,'#f2574c');
 for(const s of[-1,1])if(!raised(s)&&s<0)arm(s);
 for(const s of[-1,1])oval(c,s*9+look*.3,-5-Math.max(0,Math.sin(step+(s>0?Math.PI:0)))*7,9,6,'#3aa6a0',3.4);
 path(c,'M-15-36C-20-24-21-15-19-9C-9-4 9-4 19-9C21-15 20-24 15-36Z','#ffc93c');
 if(!raised(1))arm(1);
 path(c,'M-20-37C-10-30 10-30 20-37C24-32 22-27 17-25C6-20-6-20-17-25C-22-27-24-32-20-37Z','#ff6b5e');
 oval(c,-40+look*.4,-55,6.5,7.5,'#ffe3cd',3.4);oval(c,40+look*.4,-55,6.5,7.5,'#ffe3cd',3.4);
 path(c,'M0-98C29-98 42-81 42-61C42-41 25-31 0-31C-25-31-42-41-42-61C-42-81-29-98 0-98Z','#ffe3cd');
 face(c,0,-53,{g:16.5,e:1.12,mood,look:look*1.6});
 path(c,'M-44-55C-51-84-33-106-1-107C32-107 51-85 44-55C41-60 38-66 36-71C31-68 27-69 23-73C17-67 8-68 3-74C-4-67-16-66-24-73C-28-68-33-68-37-70C-40-66-42-61-44-55Z','#6b3f57');
 path(c,'M-28-92C-20-98-10-101 0-101',0,4,'#94607c');
 if(!hat||hat=='猫耳朵')path(c,'M-3-105C-9-116 2-122 9-117C4-115 3-110 7-106','#6b3f57');
 if(hat)HAT[hat](c,t);
 for(const s of[-1,1])if(raised(s))arm(s)}

// ── 背包里的东西 ─────────────────────────────────────────────
const HAT={
 小芽:(c,t)=>at(c,0,-104,Math.sin(t*3)*.1,1.15,c=>sprout(c)),
 草帽(c){oval(c,0,-86,56,13,'#f6cf6b',3.4);path(c,'M-30-88C-30-114-16-122 0-122C16-122 30-114 30-88C18-82-18-82-30-88Z','#f6cf6b');path(c,'M-30.5-94C-18-87 18-87 30.5-94L30-87C18-81-18-81-30-87Z','#ff6b5e')},
 贝雷帽(c){path(c,'M-46-82C-52-104-24-122 8-119C40-116 54-100 46-86C26-94-22-92-46-82Z','#e8584f');path(c,'M8-119C8-125 12-128 16-128',0,5)},
 猫耳朵(c){for(const s of[-1,1])at(c,s*27,-93,s*.35,1,c=>{path(c,'M-13 4C-12-12-5-23 0-27C5-23 12-12 13 4Z','#6b3f57');path(c,'M-6 1C-5-8-2-14 0-17C2-14 5-8 6 1Z','#ffb0b8',0)})},
 厨师帽(c){path(c,'M-28-88C-32-98-46-100-44-114C-42-126-28-128-22-122C-16-136 16-136 22-122C28-128 42-126 44-114C46-100 32-98 28-88C16-82-16-82-28-88Z','#fff');path(c,'M-28-97C-14-91 14-91 28-97',0,3)},
 蘑菇帽(c){path(c,'M-54-76C-60-112-28-134 0-134C28-134 60-112 54-76C36-86-36-86-54-76Z','#ff6b5e');oval(c,-24,-107,9,11,'#fff',0,.4);oval(c,10,-119,10,8,'#fff');oval(c,33,-98,8,10,'#fff',0,-.4);path(c,'M-54-76C-60-112-28-134 0-134C28-134 60-112 54-76C36-86-36-86-54-76Z')},
 巫师帽(c){path(c,'M-32-90C-26-118-8-140 26-150C20-138 24-126 33-90C16-82-16-82-32-90Z','#5a6fd6');oval(c,0,-86,56,12,'#5a6fd6',3.4);path(c,'M-32-94C-16-86 16-86 32-94L33-88C16-80-16-80-33-88Z','#ffc93c');star(c,3,-112,8,'#ffe27a')},
 皇冠(c){path(c,'M-31-90L-38-120L-18-108L0-130L18-108L38-120L31-90C16-84-16-84-31-90Z','#ffcf3f');oval(c,0,-99,5,6,'#ff6b5e',2.6);oval(c,-19,-98,3.4,4,'#5ac8e8',2.2);oval(c,19,-98,3.4,4,'#5ac8e8',2.2)}};
const HOLD={ // 握把在原点，往上伸
 木剑(c){path(c,'M-5 2V-34L0-42L5-34V2Z','#e9b878');path(c,'M-11 0H11V7H-11Z','#b9763f');path(c,'M-3.5 7H3.5V17H-3.5Z','#8b5236')},
 平底锅(c){path(c,'M-3 14V-12H3V14Z','#8b5236');oval(c,0,-29,18,18,'#5b5f78',3.4);oval(c,0,-29,11.5,11.5,'#7d829d');oval(c,1,-29,7,6,'#fff');oval(c,2,-29,3,3,'#ffc93c')},
 大铅笔(c){path(c,'M-7 12V-28H7V12Z','#ffc93c');path(c,'M-7-28L0-43L7-28Z','#ffe3cd');path(c,'M-2.6-37L0-43L2.6-37Z',LINE,0);path(c,'M-7 5H7V12Q0 17-7 12Z','#ff9aa5')},
 星星棒(c,t){path(c,'M-3 15V-18H3V15Z','#fff');at(c,0,-30,Math.sin(t*4)*.2,1,c=>star(c,0,0,17,'#ffe27a',3.4))}};

function star(c,x,y,r,fill,lw=2.6,k=.56){const p=new Path2D;for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*k:r;p.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}p.closePath();c.lineJoin='round';inked(c,p,fill,lw)}
const heart=(c,x,y,s,fill,lw)=>at(c,x,y,0,s,c=>path(c,'M0 14C-20 2-19-14-9-14C-4-14-1-11 0-7C1-11 4-14 9-14C19-14 20 2 0 14Z',fill,lw));

// ── 植物：一件事长一棵 ────────────────────────────────────────
function sprout(c){path(c,'M0 1C-1-5 0-8 0-12',0,4.6);path(c,'M0-11C-13-9-17-17-16-23C-6-24 0-20 0-11Z','#8fd65c');path(c,'M0-11C0-21 7-26 17-24C17-14 11-9 0-11Z','#a7e36f')}
const HUE=['#79cf74','#ffcf3f','#6cbcf2','#ff8fa0']; // 身体 学习 工作 生活
const seed=(c,k,m)=>{path(c,'M0-36C6-28 16-22 16-12C16-4 9 1 0 1C-9 1-16-4-16-12C-16-22-6-28 0-36Z',HUE[k],3);path(c,'M-9-17C-8-20-6-22-4-24',0,2.6,'#fff');face(c,0,-11,{g:5.8,e:.62,mood:m||'shut'})};
const leaves=c=>{path(c,'M0-4C-14-2-19-10-19-16C-8-17-1-13 0-4Z','#6cc65a');path(c,'M0-4C1-14 9-18 19-16C18-7 12-2 0-4Z','#6cc65a')};
const PLANT=[
 (c,m)=>{wire(c,'M-12-19H-17Q-23-19-23-26V-31',7,'#5fc073');wire(c,'M12-24H17Q23-24 23-31V-37',7,'#5fc073');path(c,'M-14 0V-36C-14-47-8-53 0-53C8-53 14-47 14-36V0C6 3-6 3-14 0Z','#5fc073');path(c,'M-8-40V-46M8-8V-4M-9-6V-3',0,2.4,'#3f9a58');for(let i=0;i<5;i++)at(c,0,-54,i*1.257,1,c=>oval(c,0,-5,3.6,4.6,'#ff9ab0',2.2));oval(c,0,-54,3,3,'#ffe27a');face(c,0,-28,{g:6.6,e:.62,mood:m})},
 (c,m)=>{path(c,'M0 0C-2-10 1-16 0-26',0,7.4);path(c,'M0 0C-2-10 1-16 0-26',0,3.4,'#6cc65a');leaves(c);for(let i=0;i<11;i++)at(c,0,-40,i*.571,1,c=>oval(c,0,-16,5.4,8,'#ffcf3f',2.8));oval(c,0,-40,13.5,13.5,'#c97b45',3);face(c,0,-41,{g:5.4,e:.62,mood:m,blush:'#ff8d6a'})},
 (c,m)=>{path(c,'M-11 0C-14-8-11-18-10-24H10C11-18 14-8 11 0C5 3-5 3-11 0Z','#fff2de');path(c,'M-26-20C-28-42-12-52 0-52C12-52 28-42 26-20C16-15-16-15-26-20Z','#58b4ee');oval(c,-12,-36,4.6,5.4,'#fff',0,.4);oval(c,5,-43,5,4,'#fff');oval(c,15,-29,3.6,4.6,'#fff',0,-.4);face(c,0,-9,{g:5.2,e:.55,mood:m})},
 (c,m)=>{path(c,'M0 0C2-8-1-14 0-24',0,7.4);path(c,'M0 0C2-8-1-14 0-24',0,3.4,'#6cc65a');leaves(c);heart(c,0,-39,1.42,'#ff7f93',2.5);face(c,0,-42,{g:7,e:.62,mood:m,blush:'#ffc2c2'})}];
const NOTE_PLANT=c=>{path(c,'M0 0V-20',0,6.6);path(c,'M0 0V-20',0,2.8,'#6cc65a');for(let i=0;i<6;i++)at(c,0,-27,i*1.047,1,c=>oval(c,0,-8.5,4.6,6.4,'#fff',2.6));oval(c,0,-27,5.4,5.4,'#ffcf3f',2.6)};
const GOLD_PLANT=(c,m)=>{path(c,'M0 0V-24',0,7);path(c,'M0 0V-24',0,3.2,'#6cc65a');leaves(c);star(c,0,-40,21,'#ffd84a',3.2,.6);face(c,0,-39,{g:5.6,e:.6,mood:m})};

// ── 邻居和摆设 ──────────────────────────────────────────────
const BODY='M0-52C19-52 30-38 30-21C30-6 19 0 0 0C-19 0-30-6-30-21C-30-38-19-52 0-52Z';
const feet=(c,col,step=0)=>{for(const s of[-1,1])oval(c,s*11,-1-Math.max(0,Math.sin(step+(s>0?3.14:0)))*5,8,5,col,3.2)};
const pals={
 小鸡:(c,o)=>{feet(c,'#ff9f45',o.step);path(c,'M-4-50C-9-60-1-63 1-57C4-65 11-60 6-50','#ffd84a');path(c,BODY,'#ffd84a');for(const s of[-1,1])at(c,s*27,-24,s*-.35,1,c=>path(c,'M-6-7C-11 2-7 12 0 12C7 12 11 2 6-7Z','#ffc02e',3));face(c,0,-31,{...o,g:12,e:.85,mouth:0});path(c,'M-6-26Q0-31 6-26Q0-18-6-26Z','#ff9f45',2.8)},
 小猫:(c,o)=>{wire(c,'M24-12C40-10 40-26 36-34',5,'#ffb765');feet(c,'#fff2de',o.step);for(const s of[-1,1])at(c,s*17,-44,s*.3,1,c=>path(c,'M-10 5C-9-6-4-14 0-17C4-14 9-6 10 5Z','#ffb765'));path(c,BODY,'#ffb765');path(c,'M0-51V-44M-8-50V-45M8-50V-45',0,3,'#d9843a');face(c,0,-28,{...o,g:12,e:.85,mouth:0});path(c,'M-6-19Q-3-15 0-19Q3-15 6-19',0,2.6,EYE);path(c,'M-27-22H-36M-27-17L-35-14M27-22H36M27-17L35-14',0,2.4)},
 小熊:(c,o)=>{feet(c,'#8a5a3c',o.step);for(const s of[-1,1]){oval(c,s*19,-46,9.5,9.5,'#a8703f',3.4);oval(c,s*19,-45,4.4,4.4,'#e9b98a')}path(c,BODY,'#a8703f');oval(c,0,-20,12,9,'#f0d0a8');face(c,0,-30,{...o,g:13,e:.85,mouth:0});oval(c,0,-24,4,2.8,EYE);path(c,'M-4-18Q0-14 4-18',0,2.6,EYE)},
 小猪:(c,o)=>{wire(c,'M27-16C36-20 38-12 33-11',2,'#ffacb8');feet(c,'#f08a9c',o.step);for(const s of[-1,1])at(c,s*18,-45,s*.4,1,c=>path(c,'M-8 6C-9-3-5-11 0-13C5-11 9-3 8 6Z','#f08a9c'));path(c,BODY,'#ffb9c4');face(c,0,-30,{...o,g:14,e:.85,mouth:0,blush:'#ff8d9d'});oval(c,0,-23,9,6.4,'#f59bab',2.8);oval(c,-3,-23,1.4,2,EYE);oval(c,3,-23,1.4,2,EYE)},
 兔子:(c,o)=>{for(const s of[-1,1])at(c,s*11,-46,s*.14,1,c=>{path(c,'M-7 4C-12-14-9-34 0-34C9-34 12-14 7 4Z','#fff');path(c,'M-3 0C-5-12-4-25 0-25C4-25 5-12 3 0Z','#ffc2cb',0)});feet(c,'#fff',o.step);path(c,BODY,'#fff');face(c,0,-28,{...o,g:12,e:.85,mouth:0});path(c,'M-5-19Q-2.5-15.5 0-19Q2.5-15.5 5-19',0,2.6,EYE);oval(c,0,-21,2.4,1.7,'#ff8d9d')},
 青蛙:(c,o)=>{feet(c,'#5fae48',o.step);for(const s of[-1,1])oval(c,s*15,-49,11,11,'#8ed05e',3.4);path(c,BODY,'#8ed05e');for(const s of[-1,1])oval(c,s*15,-47,8.6,8.6,'#8ed05e');oval(c,0,-11,17,9,'#d9f2b4');face(c,0,-48,{...o,g:15,e:.85,mouth:0,blush:''});oval(c,-22,-27,5,3,'#ff9a93');oval(c,22,-27,5,3,'#ff9a93');path(c,'M-13-28Q0-17 13-28',0,3,EYE)}};
const props={
 路灯:(c,o)=>{path(c,'M-3 0V-62H3V0Z','#6f7a9c');path(c,'M-11 2Q0-9 11 2Z','#6f7a9c');c.globalAlpha=.35;oval(c,0,-74,27+Math.sin(o.t*2)*2,27,'#fff1a8');c.globalAlpha=1;path(c,'M-12-64L-15-84H15L12-64Z','#ffe88a');path(c,'M-18-84C-12-96 12-96 18-84Z','#6f7a9c')},
 信箱:c=>{path(c,'M-3.5 0V-30H3.5V0Z','#b9763f');path(c,'M-24-30V-46C-24-57-17-62-9-62H13C21-62 26-56 26-47V-30Z','#ff6b5e');path(c,'M-24-30V-46C-24-57-17-62-9-62C-1-62 5-56 5-46V-30Z','#ff8a7a');path(c,'M-17-44H-2',0,3.4);path(c,'M17-48V-68H29V-60H20','#ffcf3f')},
 风车:(c,o)=>{path(c,'M-3 0V-52H3V0Z','#fff');at(c,0,-54,o.t*1.6,1,c=>{['#ff7f93','#ffcf3f','#58b4ee','#8ed05e'].forEach((k,i)=>at(c,0,0,i*Math.PI/2,1,c=>path(c,'M0 0C-3-15 4-26 18-27C19-14 12-3 0 0Z',k)))});oval(c,0,-54,4,4,'#fff',3)}};
const PAL={...pals,...props},ALIVE=Object.keys(pals);
const SAYS={小鸡:'叽叽。',小猫:'喵，摸一下。',小熊:'今天有蜂蜜吗。',小猪:'哼哼，我也想吃饭。',兔子:'跳一下给你看。',青蛙:'呱，要下雨了。',路灯:'天黑了就亮。',信箱:'今天没有信。',风车:'呼噜呼噜转。'};

// ── 房子：一路升上去 ─────────────────────────────────────────
const glass=(c,x,y,r=9)=>{oval(c,x,y,r,r,'#ffe88a',3);path(c,`M${x-r} ${y}H${x+r}M${x} ${y-r}V${y+r}`,0,2.6)};
const smoke=(c,x,y,t)=>{for(let i=0;i<3;i++){const a=(t*.35+i/3)%1;c.globalAlpha=.85*(1-a);oval(c,x+Math.sin(a*6+i)*5,y-a*34,4+a*7,4+a*7,'#fff');c.globalAlpha=1}};
const HOUSE=[
 {l:1,n:'帐篷',d(c){path(c,'M0-66L46 0H-46Z','#ffb25c');path(c,'M0-66L20 0H-20Z','#fff2de',0);path(c,'M0-66L46 0H-46Z');path(c,'M0-44L15 0H-15Z','#6b3f57');path(c,'M0-66V-80L15-74L0-68','#ff6b5e')}},
 {l:3,n:'草屋',d(c){path(c,'M-38 0C-41-14-40-28-37-40H37C40-28 41-14 38 0Z','#fff0d2');path(c,'M-13 0V-18C-13-28-6-32 0-32C6-32 13-28 13-18V0Z','#a8643c');oval(c,7,-13,1.8,1.8,LINE);path(c,'M-58-32C-52-70-28-92 0-92C28-92 52-70 58-32C50-24 46-36 38-28C30-22 26-35 18-28C10-22 4-35-4-28C-12-22-18-35-26-28C-34-22-40-35-46-28C-50-24-54-26-58-32Z','#f7c653');path(c,'M-30-62L-34-48M-10-76L-12-60M14-74L17-58M34-58L38-46M2-52L2-42',0,3.4,'#cf9430')}},
 {l:8,n:'木屋',d(c,t){path(c,'M24-70V-96H38V-58Z','#d97b5c');path(c,'M21-96H41V-104H21Z','#fff2de');smoke(c,31,-108,t);path(c,'M-42 0V-46H42V0Z','#e0a060');path(c,'M-42-15H42M-42-31H42',0,2.8,'#a8643c');path(c,'M-24 0V-20C-24-32-4-32-4-20V0Z','#7d4a35');oval(c,-9,-13,1.8,1.8,'#ffe27a');glass(c,20,-24,10);path(c,'M-60-42C-44-56-26-84-6-94C-2-96 2-96 6-94C26-84 44-56 60-42C58-34 50-34 42-38H-42C-50-34-58-34-60-42Z','#46b3a3');path(c,'M-34-52Q-28-46-22-52M-10-52Q-4-46 2-52M14-52Q20-46 26-52M-20-68Q-14-62-8-68M4-68Q10-62 16-68',0,3,'#2f8a7f')}},
 {l:14,n:'砖屋',d(c,t){path(c,'M22-72V-102H38V-58Z','#e8735f');path(c,'M19-102H41V-110H19Z','#fff2de');smoke(c,30,-114,t);path(c,'M-44 0V-50H44V0Z','#f08a72');path(c,'M-40-12H-30M-20-24H-12M26-10H38M30-40H40M-38-38H-28M2-8H10',0,3,'#c95f4d');path(c,'M-14 0V-24C-14-36 14-36 14-24V0Z','#5a6fd6');oval(c,8,-15,1.8,1.8,'#ffe27a');glass(c,-28,-26,8);glass(c,28,-26,8);path(c,'M-62-46C-46-60-28-90-6-98C-2-100 2-100 6-98C28-90 46-60 62-46C58-38 50-40 44-42H-44C-50-40-58-38-62-46Z','#5a6fd6');heart(c,0,-66,.72,'#ffe27a',3.4)}},
 {l:22,n:'城堡',d(c,t){for(const s of[-1,1]){path(c,`M${s*40-15} 0V-64H${s*40+15}V0Z`,'#fdf3ff');at(c,s*40,-64,0,1,c=>{path(c,'M-21 2C-14-12-6-32 0-42C6-32 14-12 21 2Z','#ff8fa6');path(c,'M0-42V-56L12-50L0-45','#ffe27a')});glass(c,s*40,-42,6)}path(c,'M-28 0V-58H-18V-66H-7V-58H7V-66H18V-58H28V0Z','#fdf3ff');path(c,'M-12 0V-20C-12-34 12-34 12-20V0Z','#8a5a72');heart(c,0,-44,.6,'#ff8fa6',3.4)}}];

// ── 怪：都是拖住人的东西 ───────────────────────────────────────
const FOE=[
 {n:'咕咕鸽',col:'#a9bce6',say:['咕咕，明天再做嘛。','咕，我先鸽一下。','说好了的，咕咕咕。'],
  d(c,m,t,[col,neck,belly,wing,tail]=['#a9bce6','#7fd0b0','#e6edff','#8ea4dc','#7f93c9']){for(const s of[-1,1])path(c,`M${s*17} 0L${s*17-10} 3M${s*17} 0V6M${s*17} 0L${s*17+10} 3M${s*17} 0V-10`,0,5.4,'#ff8f6a');if(tail)path(c,'M44-34C64-40 76-28 80-16C64-10 50-12 40-18Z',tail);
   path(c,'M0-134C36-134 50-110 49-88C62-74 68-54 62-34C54-10 28-4 0-4C-28-4-54-10-62-34C-68-54-62-74-49-88C-50-110-36-134 0-134Z',col);path(c,'M-50-87C-26-70 26-70 50-87C54-82 58-76 60-69C30-50-30-50-60-69C-58-76-54-82-50-87Z',neck);
   oval(c,0,-27,33,19,belly);for(const s of[-1,1])at(c,s*58,-42,s*(-.22+Math.sin(t*3)*.05),1,c=>path(c,'M-7-20C-17 0-13 22-1 29C11 22 16 0 7-20Z',wing));
   face(c,0,-108,{g:21,e:1.45,mood:m,mouth:0});path(c,'M-11-98C-6-104 6-104 11-98C7-86 3-81 0-81C-3-81-7-86-11-98Z','#ffb25c');path(c,'M-7-133C-7-144 3-146 6-140M3-134C5-141 12-141 13-136',0,4)}},
 {n:'摸鱼怪',col:'#6cbcf2',say:['先摸一会儿鱼。','再刷一条就走。','摸一下，就一下。'],
  d(c,m,t,[col,fin,belly,scale,spots]=['#6cbcf2','#ffcf3f','#e3f4ff','#3f93cf']){at(c,58,-60,Math.sin(t*4)*.12,1,c=>path(c,'M-6-10C10-22 24-40 38-38C44-28 34-12 30 0C34 12 44 28 38 38C24 40 10 22-6 10Z',fin));for(const s of[-1,1])oval(c,s*17-6,-4,13,7,fin,3.4);path(c,'M-24-100C-18-122 10-130 26-122C22-114 24-106 28-98Z',fin);
   path(c,'M-4-108C40-108 66-84 66-58C66-30 38-8-4-8C-46-8-68-30-68-56C-68-84-46-108-4-108Z',col);path(c,'M-62-34C-40-18 30-14 58-38C48-18 24-8-4-8C-32-8-52-18-62-34Z',belly,0);if(spots)path(c,'M-14-107C14-110 40-98 48-84C36-72 8-76-4-86C-12-92-20-100-14-107ZM36-60C48-66 63-62 65-52C62-38 46-32 34-38C24-46 26-54 36-60Z',spots,0);path(c,'M-4-108C40-108 66-84 66-58C66-30 38-8-4-8C-46-8-68-30-68-56C-68-84-46-108-4-108Z');
   path(c,'M22-84Q30-76 22-68M36-74Q44-66 36-58M22-58Q30-50 22-42',0,3.4,scale);at(c,20,-34,.5+Math.sin(t*4)*.15,1,c=>path(c,'M-6-8C8-14 24-4 26 6C14 12-2 10-8 4Z',fin));
   face(c,-24,-66,{g:20,e:1.4,mood:m,mouth:0});oval(c,-27,-43,12,7,'#ff8f8f',3.4);path(c,'M-36-43H-18',0,2.8)}},
 {n:'赖床云',col:'#c9c2f2',say:['再睡五分钟。','被子不让我走。','呼……呼……'],
  d(c,m,t,col){path(c,'M-46-14C-66-14-70-44-50-50C-54-78-24-92-8-76C4-98 42-92 42-66C64-68 72-30 48-16C44-4 20-2 12-8C2 0-18 0-24-8C-32-2-44-4-46-14Z',col||'#dcd6fb');oval(c,-24,-66,10,7,'#fff',0,-.5);face(c,0,-42,{g:19,e:1.3,mood:m});if(!col)at(c,28,-82,.3,1,c=>{path(c,'M-24 6C-20-14 4-26 30-14C22-10 20 0 22 8C8 2-10 2-24 6Z','#7f8ff0');oval(c,31,-13,7,7,'#ffe27a',3)})}},
 {n:'拖延菇',col:'#ff7a70',say:['不急，还早呢。','等状态来了再说。','先把桌子擦一下。'],
  d(c,m,t){for(const s of[-1,1])oval(c,s*14,-3,10,6,'#f3d9b8',3.4);path(c,'M-32-6C-40-24-34-46-30-58H30C34-46 40-24 32-6C18 0-18 0-32-6Z','#fff2de');path(c,'M-64-50C-68-96-36-122 0-122C36-122 68-96 64-50C40-38-40-38-64-50Z','#ff7a70');oval(c,-32,-84,12,14,'#fff',0,.4);oval(c,8,-102,14,10,'#fff');oval(c,40,-76,10,13,'#fff',0,-.4);path(c,'M-64-50C-68-96-36-122 0-122C36-122 68-96 64-50C40-38-40-38-64-50Z');face(c,0,-28,{g:15,e:1.1,mood:m})}}];

// ── 打怪时扔出去的：身体哑铃，学习书，工作锤子，生活爱心；还有宝箱 ──────────
const TOOL=[
 c=>{path(c,'M-12-25H12V-17H-12Z','#dfe5f5');for(const s of[-1,1]){path(c,`M${s*11}-36H${s*18}V-6H${s*11}Z`,'#79cf74');path(c,`M${s*18}-31H${s*24}V-11H${s*18}Z`,'#5fb25c')}},
 c=>{path(c,'M-20-36H14C18-36 20-34 20-30V-4H-16C-20-4-22-7-22-11V-32C-22-35-22-36-20-36Z','#ffb52e');path(c,'M-21-11C-21-14-19-15-16-15H20V-4H-16C-20-4-21-8-21-11Z','#fff');star(c,0,-26,6.5,'#fff',0)},
 c=>{path(c,'M-4 2V-24H4V2Z','#b9763f');path(c,'M-20-42H14C19-42 22-38 22-32C22-26 19-22 14-22H-20Z','#6cbcf2');path(c,'M-20-42H-12V-22H-20Z','#4a9fdc')},
 c=>heart(c,0,-20,1.2,'#ff8fa0',2.9)];
const chest=(c,open)=>{if(open){path(c,'M-46-44C-50-80-34-92 0-92C34-92 50-80 46-44Z','#c97b45');path(c,'M-34-46C-36-70-26-80 0-80C26-80 36-70 34-46Z','#6b3f57')}else path(c,'M-46-40C-50-68-34-82 0-82C34-82 50-68 46-40Z','#e0a060');
 path(c,'M-46-42H46V0H-46Z','#e0a060');path(c,'M-46-42H46V-33H-46Z','#ffcf3f');for(const s of[-1,1])path(c,`M${s*34-5}-33H${s*34+5}V0H${s*34-5}Z`,'#ffcf3f');if(!open)path(c,'M-39-41C-42-60-36-72-28-76M39-41C42-60 36-72 28-76',0,3.4);path(c,'M-9-46H9V-26C9-20-9-20-9-26Z','#ffe88a');oval(c,0,-35,2.6,3.6,LINE)};

// ── 放进按钮和列表的小图：pic('plant:0',44) 给出一块画布，inkAll 把它们画上 ─────
const DRAW={plant:(c,k,m)=>PLANT[k](c,m||'ok'),note:NOTE_PLANT,gold:c=>GOLD_PLANT(c,'happy'),sprout,seed:(c,k,m)=>seed(c,k,m),pal:(c,k)=>PAL[k](c,{mood:'ok',t:.4}),house:(c,k)=>HOUSE[k].d(c,.3),foe:(c,k,m)=>FOE[k].d(c,m||'dizzy',0),
 hat:(c,k)=>HAT[k](c,0),hold:(c,k)=>HOLD[k](c,0),tool:(c,k)=>TOOL[k](c),chest:(c,k)=>chest(c,k=='open'),star:c=>star(c,0,0,17,'#ffd84a',3),kid:(c,k,m)=>{const[hat,hold]=k.split('+');kid(c,{hat,hold,mood:m||'ok',arms:m=='happy'?[2.1,2.1]:[.35,hold?1.1:.35]})}};
const BOX={plant:[-36,-68,72,72],note:[-22,-46,44,50],gold:[-30,-66,60,70],sprout:[-20,-28,40,32],seed:[-19,-39,38,43],pal:[-48,-101,96,107],house:[-66,-136,132,142],foe:[-94,-148,188,158],hat:[-60,-154,120,88],hold:[-22,-50,44,70],tool:[-28,-46,56,52],chest:[-54,-98,108,102],star:[-20,-20,40,40],kid:[-62,-158,148,164]};
const boxOf=n=>BOX[n]??BOX[n.split(':')[0]],pic=(name,size,mood='')=>{const[,,w,h]=boxOf(name),k=size/Math.max(w,h);return`<canvas class="pic" data-art="${name}" data-m="${mood}" style="width:${w*k}px;height:${h*k}px"></canvas>`};
function inkAll(root){const D=Math.min(devicePixelRatio||1,3);root.querySelectorAll('canvas[data-art]').forEach(e=>{const[n,...r]=e.dataset.art.split(':'),[x,y,w]=boxOf(e.dataset.art),W=parseFloat(e.style.width),H=parseFloat(e.style.height),c=e.getContext('2d');e.width=Math.ceil(W*D);e.height=Math.ceil(H*D);
 c.scale(W*D/w,W*D/w);c.translate(-x,-y);c.lineJoin=c.lineCap='round';DRAW[n](c,r.join(':'),e.dataset.m)})}
