'use strict';
// 小岛：六类事各盖一栋房子，做得越多盖得越大；中间是我家，还有商店和陈列馆。季节跟着日期走。

// ── 四季。院子和小岛都用 ─────────────────────────────────────────
const SEASON=[
 {n:'冬天',sky:'#cfe6f7',ring:'#e1f0fb',sun:'#fff6d8',cloud:'#fff',far:'#e6f0f6',mid:'#d5e6ef',lawn:'#f4f9fc',path:'#e6d3b4',tree:'#eef6fa',trunk:'#a9784f',grass:'#eaf4f8',sea:'#8fc9ea',fall:'snow'},
 {n:'春天',sky:'#ffd6e0',ring:'#ffe4ea',sun:'#ffeeb8',cloud:'#fff',far:'#bfe8c4',mid:'#a4dea6',lawn:'#8fd694',path:'#f5dfae',tree:'#ffb7c9',trunk:'#b9763f',grass:'#a4dea6',sea:'#86d8e6',fall:'petal'},
 {n:'夏天',sky:'#a9e4f5',ring:'#c3edf8',sun:'#fff0a8',cloud:'#fff',far:'#a5dfae',mid:'#7fd08f',lawn:'#6cc47f',path:'#f5dfae',tree:'#58b978',trunk:'#b9763f',grass:'#7fd08f',sea:'#5fcfe3',fall:''},
 {n:'秋天',sky:'#ffe2bd',ring:'#ffecd0',sun:'#fff3c0',cloud:'#fff',far:'#f3cf8c',mid:'#e8b96c',lawn:'#d9c06a',path:'#f8e8c4',tree:'#f2994a',trunk:'#9c6238',grass:'#dcc774',sea:'#7fc8d6',fall:'leaf'}];
const NIGHT={sky:'#333a70',ring:'#3e4680',sun:'#ffeeb0',cloud:'#565fa3',far:'#40578f',mid:'#3d6a83',path:'#a9a08c'};
const seasonOf=d=>SEASON[Math.floor(((d.getMonth()+1)%12)/3)],isNight=d=>d.getHours()<6||d.getHours()>=19;
const bush=(c,k)=>path(c,'M-20 0C-28-10-18-20-10-17C-6-27 10-27 12-17C22-20 28-8 20 0Z',k,3);
const roundTree=(c,k)=>{path(c,'M-4 2V-20H4V2Z',k.trunk,3);path(c,'M0-66C22-66 28-40 20-26C12-14-12-14-20-26C-28-40-22-66 0-66Z',k.tree,3.2)};
const pine=(c,k)=>{path(c,'M-4 2V-12H4V2Z',k.trunk,3);path(c,'M0-70L20-42H12L26-12H-26L-12-42H-20Z',k.n=='冬天'?'#7fbfa8':k.n=='秋天'?'#6fa877':'#4fae83',3.2);if(k.n=='冬天')path(c,'M0-70L14-50C8-46 4-52 0-47C-4-52-8-46-14-50Z','#fff',2.6)};

// ── 房子 ─────────────────────────────────────────────────
const flagp=(c,x,y,k)=>{path(c,`M${x} ${y}V${y-24}`,0,3.6);path(c,`M${x} ${y-24}L${x+18} ${y-18}L${x} ${y-11}Z`,k,3)};
const door=(c,x,k,h=26)=>{path(c,`M${x-10} 0V-${h-8}C${x-10}-${h+3} ${x+10}-${h+3} ${x+10}-${h-8}V0Z`,k,3.2);oval(c,x+5,-h/2.4,1.7,1.7,'#ffe27a')};
const sign=(c,x,y,k)=>at(c,x,y,0,1,c=>{path(c,'M-19-17H19V17H-19Z','#fff8e6',3);at(c,0,13,0,.62,TOOL[k])});
const awning=(c,y,w,a)=>{for(let i=0;i<6;i++){const x=-w+i*w/3;path(c,`M${x} ${y}H${x+w/3}V${y+13}C${x+w/3} ${y+21} ${x} ${y+21} ${x} ${y+13}Z`,i%2?'#fff':a,3)}};
const wheel=(c,y,r,t)=>{path(c,`M0 ${y}L-${r*.5} 0M0 ${y}L${r*.5} 0`,0,5);at(c,0,y,t*.3,1,c=>{oval(c,0,0,r,r,0,8);oval(c,0,0,r,r,0,3,0,'#ffcf3f');for(let i=0;i<8;i++){const a=i*Math.PI/4;c.lineWidth=2.6;c.strokeStyle=LINE;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*r,Math.sin(a)*r);c.stroke()}});for(let i=0;i<8;i++){const a=i*Math.PI/4+t*.3;at(c,Math.cos(a)*r,y+Math.sin(a)*r,0,r/46,c=>path(c,'M-8-3H8C8 9 5 12 0 12C-5 12-8 9-8-3Z',['#ff8fa0','#6cbcf2','#8fd65c','#ffb25c'][i%4],3))}oval(c,0,y,6,6,'#fff',3)};
const BUILD=[
 // 身体：篮球架 → 体育馆 → 体育场
 [c=>{path(c,'M-44 0C-44-10 44-10 44 0C30 7-30 7-44 0Z','#c9efa8',3);path(c,'M-4-2V-80H4V-2Z','#dfe5f5');path(c,'M-32-106H32V-66H-32Z','#fff');path(c,'M-13-94H13V-76H-13Z',0,3,'#ff6b5e');path(c,'M-13-70L-9-52M13-70L9-52M-4-70L-3-54M4-70L3-54',0,2.4);oval(c,0,-70,14,4.4,0,4.4,0,'#ff6b5e');oval(c,30,-9,10,10,'#ff9f45',3);path(c,'M20-9H40M30-19V1',0,2.2)},
  c=>{path(c,'M-54 0V-46H54V0Z','#fff8e6');path(c,'M-64-42C-58-88 58-88 64-42Z','#79cf74');path(c,'M-34-72C-38-62-39-52-39-44M34-72C38-62 39-52 39-44',0,3,'#5fb25c');sign(c,0,-64,0);door(c,0,'#5fb25c',30);for(const s of[-1,1]){path(c,`M${s*34-10}-34H${s*34+10}V-18H${s*34-10}Z`,'#ffe88a',3)}},
  (c,t)=>{for(const s of[-1,1]){path(c,`M${s*62-3}-20V-104H${s*62+3}V-20Z`,'#dfe5f5',3);path(c,`M${s*62-13}-118H${s*62+13}V-102H${s*62-13}Z`,'#ffe88a',3)}path(c,'M-74-14C-78-58-50-78 0-78C50-78 78-58 74-14C50 4-50 4-74-14Z','#79cf74');path(c,'M-58-30C-54-62 54-62 58-30C40-14-40-14-58-30Z','#fff8e6',3);path(c,'M-42-32C-38-52 38-52 42-32C28-22-28-22-42-32Z','#8fd65c',3);path(c,'M0-47V-25',0,2.6,'#fff');oval(c,0,-36,8,5,0,2.6,0,'#fff');door(c,0,'#5fb25c',22);for(const x of[-40,0,40])flagp(c,x,-76+Math.abs(x)*.14,x?'#ffcf3f':'#ff6b5e')}],
 // 学习：书帐篷 → 图书馆 → 带天文台的图书馆
 [c=>{path(c,'M-40 0L0-58L40 0Z','#fff8e6');path(c,'M-15 0L0-34L15 0Z','#6b3f57',3);path(c,'M0-84L62-10L48-2L0-58L-48-2L-62-10Z','#a98bf0');path(c,'M0-84V-58',0,3);for(const[i,k]of['#ff8fa0','#6cbcf2','#ffcf3f'].entries())path(c,`M24-${i*8+1}H${54-i*3}V-${i*8+9}H${24+i*2}Z`,k,2.8)},
  c=>{path(c,'M-50 0V-54H50V0Z','#fff8e6');for(const[x,k]of[[-46,'#ff8fa0'],[-35,'#6cbcf2'],[-24,'#ffcf3f'],[14,'#8fd65c'],[25,'#ffb25c'],[36,'#a98bf0']])path(c,`M${x}-46H${x+10}V-14H${x}Z`,k,2.6);door(c,0,'#8a6bd8',32);path(c,'M-66-46C-46-64-16-62 0-50C16-62 46-64 66-46L58-92C40-106 14-104 0-92C-14-104-40-106-58-92Z','#a98bf0');path(c,'M-54-58C-38-70-14-68 0-58C14-68 38-70 54-58L49-88C34-98 12-96 0-86C-12-96-34-98-49-88Z','#fff',3);path(c,'M0-86V-58M-38-82C-28-85-20-84-12-80M-38-73C-28-76-20-75-12-71M38-82C28-85 20-84 12-80M38-73C28-76 20-75 12-71',0,2.4,'#b8a3d8')},
  (c,t)=>{path(c,'M34 0V-86H74V0Z','#efe6ff');path(c,'M28-84C28-122 80-122 80-84Z','#6b78d8');at(c,58,-104,-.6+Math.sin(t*.6)*.12,1,c=>path(c,'M-6-7H28V7H-6Z','#ffe066',3));glass(c,54,-52,8);at(c,-14,0,0,1.02,c=>BUILD[1][1](c));star(c,-14,-112,10,'#ffe27a',3)}],
 // 工作：小摊 → 工坊 → 带火箭的工厂
 [c=>{path(c,'M-40 0V-30H40V0Z','#e0a060');path(c,'M-40-18H40',0,2.6,'#a8643c');at(c,-12,-30,0,.8,TOOL[2]);path(c,'M12-30V-42H30V-30Z','#ffe27a',3);for(const s of[-1,1])path(c,`M${s*44-3} 0V-74H${s*44+3}V0Z`,'#b9763f',3);path(c,'M-46-90H46L54-70H-54Z','#6cbcf2');awning(c,-70,54,'#6cbcf2')},
  (c,t)=>{path(c,'M28-60V-108H46V-46Z','#ffb0a0');path(c,'M25-108H49V-116H25Z','#fff2de',3);smoke(c,37,-120,t);path(c,'M-54 0V-50H54V0Z','#e8f4ff');path(c,'M-62-46L-50-84L-22-60V-84L8-60V-84L38-60L62-46Z','#6cbcf2');sign(c,-30,-28,2);door(c,14,'#4a9fdc',34);path(c,'M32-36H46V-20H32Z','#ffe88a',3)},
  (c,t)=>{at(c,54,0,0,1,c=>{path(c,'M-15-20L-26 0H-12M15-20L26 0H12','#ff6b5e');path(c,'M-15-6C-20-62-10-104 0-124C10-104 20-62 15-6Z','#fff');path(c,'M-9-98C-6-108-3-117 0-124C3-117 6-108 9-98Z','#ff6b5e');oval(c,0,-72,7.4,7.4,'#8fdcf2',3);path(c,'M-15-28H15',0,3)});at(c,-16,0,0,1,c=>BUILD[2][1](c,t));flagp(c,-66,-80,'#ffcf3f')}],
 // 生活：帐篷 → 摩天轮 → 大乐园
 [c=>{path(c,'M-46 0V-38H46V0Z','#fff8e6');for(const x of[-46,-15,16])path(c,`M${x} 0V-38H${x+15}V0Z`,'#ffb25c',0);path(c,'M-46 0V-38H46V0Z');path(c,'M-12 0C-12-18-4-28 0-32C4-28 12-18 12 0Z','#6b3f57',3);path(c,'M0-92C-8-68-34-50-56-40C-48-28-38-28-32-38C-26-28-14-28-10-38C-6-28 6-28 10-38C14-28 26-28 32-38C38-28 48-28 56-40C34-50 8-68 0-92Z','#ff9f45');path(c,'M0-92C-3-70-8-52-10-38M0-92C3-70 8-52 10-38',0,3);flagp(c,0,-90,'#ff6b5e')},
  (c,t)=>{at(c,22,0,0,1,c=>wheel(c,-62,44,t));at(c,-34,0,0,.72,c=>BUILD[3][0](c))},
  (c,t)=>{wheel(c,-84,62,t);at(c,-54,2,0,.62,c=>BUILD[3][0](c));at(c,54,2,0,1,c=>{path(c,'M0-8L-10-44M0-8L4-54M0-8L16-40',0,2.6);oval(c,-12,-54,10,12,'#ff8fa0',3);oval(c,4,-66,10,12,'#6cbcf2',3);oval(c,19,-50,10,12,'#ffe27a',3);path(c,'M-9 0V-10H9V0Z','#e0a060',3)})}],
 // 钱：存钱罐 → 小猪金库 → 金猪金库
 [c=>{path(c,'M-30 0V-16H30V0Z','#e0a060');at(c,0,-16,0,1.05,c=>jar(c,.45));coin(c,40,-10,10);coin(c,-40,-9,9)},
  (c,t,g)=>{const a=g?'#ffcf3f':'#ffb9c4',b=g?'#ffb52e':'#f59bab';for(const x of[-32,32])path(c,`M${x-10}-14V0H${x+10}V-14Z`,b);wire(c,'M52-54C66-60 64-74 56-70',3,a);path(c,'M-56-46C-56-78-30-92 0-92C30-92 56-78 56-46C56-20 34-6 0-6C-34-6-56-20-56-46Z',a);for(const s of[-1,1])path(c,`M${s*20}-84L${s*34}-104L${s*42}-74Z`,b);path(c,'M-14-90H14V-83H-14Z',LINE,0);door(c,0,g?'#d98a1c':'#e07a90',30);oval(c,0,-46,14,9,b,3);oval(c,-5,-46,2,3,EYE);oval(c,5,-46,2,3,EYE);for(const s of[-1,1])glass(c,s*32,-50,8)},
  (c,t)=>{BUILD[4][1](c,t,1);at(c,0,-4,0,.62,HAT.皇冠);for(const[x,n]of[[-68,3],[68,4]])for(let i=0;i<n;i++)at(c,x,-5-i*8,0,1,c=>path(c,'M-13-4C-13-9 13-9 13-4V2C13 7-13 7-13 2Z','#ffe066',3))}],
 // 家人：小屋 → 有烟囱的家 → 挂着彩灯的大房子
 [c=>{path(c,'M-36 0V-38H36V0Z','#fff8e6');door(c,-10,'#e07a90',30);glass(c,18,-20,8);path(c,'M-50-32C-34-46-20-72 0-76C20-72 34-46 50-32C46-26 40-26 36-28H-36C-40-26-46-26-50-32Z','#ff8fa0');heart(c,0,-50,.5,'#fff',3)},
  (c,t)=>{path(c,'M22-70V-100H38V-52Z','#e8735f');path(c,'M19-100H41V-108H19Z','#fff2de',3);smoke(c,30,-112,t);path(c,'M-48 0V-50H48V0Z','#fff8e6');door(c,0,'#e07a90',34);for(const s of[-1,1]){path(c,`M${s*30-10}-38H${s*30+10}V-18H${s*30-10}Z`,'#ffe88a',3);path(c,`M${s*30}-38V-18`,0,2.4);path(c,`M${s*30-12}-16H${s*30+12}V-10H${s*30-12}Z`,'#8fd65c',2.6)}path(c,'M-64-42C-46-58-26-88 0-94C26-88 46-58 64-42C58-34 52-36 48-38H-48C-52-36-58-34-64-42Z','#ff8fa0');heart(c,0,-62,.66,'#fff',3)},
  (c,t)=>{for(const s of[-1,1]){path(c,`M${s*54-20} 0V-40H${s*54+20}V0Z`,'#fff2e0');path(c,`M${s*54-26}-36L${s*54}-62L${s*54+26}-36Z`,'#ffb0bd');glass(c,s*54,-20,7)}at(c,0,0,0,1.08,c=>BUILD[5][1](c,t));path(c,'M-80-58Q-40-34 0-44Q40-34 80-58',0,2.6);for(let i=0;i<7;i++){const x=-72+i*24,y=-54+Math.sin((i/6)*Math.PI)*12-(i==3?4:0);oval(c,x,y+6,4.4,5.4,['#ffe27a','#6cbcf2','#8fd65c','#ff6b5e'][(i+Math.floor(t*2))%4],2.6)}}]];
const SHOP=(c,t)=>{path(c,'M-48 0V-60H48V0Z','#fff8e6');path(c,'M-38-34H10V-8H-38Z','#bfe9ff',3);at(c,-25,-17,0,.5,ICON.gift);at(c,-3,-17,0,.5,ICON.tea);door(c,28,'#3a9f90',32);path(c,'M-46-86H46L56-60H-56Z','#5cc3b2');awning(c,-60,56,'#5cc3b2');at(c,0,-92,0,1,c=>{path(c,'M-24-12H24V10H-24Z','#ffe066',3);coin(c,0,-1,8)})};
const MUSEUM=(c,t)=>{path(c,'M-58 0V-10H58V0Z','#e6dcf5');path(c,'M-48-10V-58H48V-10Z','#fff');for(const x of[-36,-13,13,36])path(c,`M${x-5}-10V-56H${x+5}V-10Z`,'#efe6ff',3);path(c,'M-60-56H60V-66H-60Z','#e6dcf5');path(c,'M-60-66L0-100L60-66Z','#ffb25c');at(c,0,-78,0,.44,ICON.cup);flagp(c,0,-98,'#ff6b5e')};
const LOT=(c,k)=>{path(c,'M-46 0C-46-14 46-14 46 0C32 9-32 9-46 0Z','#e6c79a',3);path(c,'M-3 2V-26H3V2Z','#b9763f',3);path(c,'M-28-62H28V-26H-28Z','#fff8e6');c.globalAlpha=.5;at(c,0,-28,0,.7,TOOL[k]);c.globalAlpha=1}; // 还没动工的空地
const PLACE=['运动场','图书馆','工坊','游乐园','金库','暖屋'];
const stage=l=>l<1?0:l<3?1:l<6?2:3; // 房子的级数对应第几个样子
const place=(c,k,l,t)=>{const s=stage(l);s?at(c,0,0,0,[0,.92,1,1.04][s],c=>BUILD[k][s-1](c,t)):LOT(c,k)};
Object.assign(DRAW,{place:(c,k)=>{const[a,l]=k.split(':');place(c,+a,+l,.6)},shop:c=>SHOP(c,.4),museum:c=>MUSEUM(c,.4)});
Object.assign(BOX,{place:[-92,-172,184,180],shop:[-62,-112,124,118],museum:[-66,-128,132,134]});

// ── 岛 ──────────────────────────────────────────────────
// 每个地方在哪：横、纵都是比例。宽的放三排，手机上三三排开
const MAP={wide:{身体:[.17,.42],学习:[.355,.36],工作:[.645,.36],生活:[.83,.42],钱:[.2,.77],家人:[.8,.77],我家:[.5,.66],商店:[.345,.9],陈列馆:[.655,.9]},
 tall:{身体:[.19,.31],学习:[.5,.265],工作:[.81,.31],生活:[.19,.585],我家:[.5,.585],钱:[.81,.585],家人:[.2,.86],商店:[.5,.89],陈列馆:[.8,.86]}};
const WOOD={wide:[[.09,.5],[.06,.62],[.26,.24],[.45,.2],[.55,.19],[.74,.24],[.92,.52],[.945,.64],[.5,.94],[.1,.88],[.9,.9],[.27,.56],[.73,.56]],tall:[[.09,.445],[.09,.715],[.335,.13],[.665,.13],[.92,.445],[.92,.715],[.35,.955],[.65,.955]]};
const ISLE={cv:null,W:0,H:0,Z:1,kind:'wide',walk:[]};
function shore(k,j=0){const{W,H}=ISLE,p=new Path2D,P=[];for(let i=0;i<22;i++){const a=i/22*Math.PI*2,n=1+(Math.sin(i*2.3)*.03+Math.sin(i*4.1+1)*.022)+j*Math.sin(i*1.7+j*40)*.4,q=Math.abs(Math.cos(a))**3*.04;P.push([W/2+Math.cos(a)*W*(.462+q)*k*n,H*.525+Math.sin(a)*H*.452*k*n])}
 for(let i=0;i<22;i++){const[a,b]=P[i],[x,y]=P[(i+1)%22],m=[(a+x)/2,(b+y)/2];i?p.quadraticCurveTo(a,b,...m):p.moveTo(...m)}p.quadraticCurveTo(...P[0],(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2);p.closePath();return p}
function sizeIsle(cv){const b=cv.getBoundingClientRect();if(!b.width)return;const D=Math.min(devicePixelRatio||1,2.5);Object.assign(ISLE,{cv,W:b.width,H:b.height,kind:b.width/b.height>1.15?'wide':'tall'});cv.width=b.width*D;cv.height=b.height*D;cv.getContext('2d').setTransform(D,0,0,D,0,0);ISLE.Z=ISLE.kind=='wide'?Math.min(b.width/980,b.height/520):Math.min(b.width/440,b.height/560);ISLE.D=D;ISLE.p=[1.07,1.0,.955].map(k=>shore(k))}
function drawIsle(t,o){ // o：level(k) 每类几级，home 我家第几个样子，pets 要散步的伙伴，wear 穿戴，date 日期
 const{cv,W,H,Z,kind}=ISLE;if(!cv?.isConnected||!W)return;const c=cv.getContext('2d'),k=seasonOf(o.date),P=MAP[kind],at_=n=>[P[n][0]*W,P[n][1]*H];
 c.lineJoin=c.lineCap='round';c.fillStyle=k.sea;c.fillRect(0,0,W,H);c.strokeStyle='#fff';c.lineWidth=3*Z;c.globalAlpha=.55;
 for(let i=0;i<14;i++){const x=(hash(i,2)*W+Math.sin(t*.6+i)*10)%W,y=hash(i,9)*H;c.beginPath();c.arc(x,y,9*Z,.25,Math.PI-.25);c.stroke()}
 c.globalAlpha=.45+Math.sin(t*1.4)*.12;c.fillStyle='#fff';c.fill(ISLE.p[0]);c.globalAlpha=1;c.save();c.translate(0,12*Z);inked(c,ISLE.p[1],'#d9b27c',3.4);c.restore();inked(c,ISLE.p[1],'#f8e6bd',3.4);c.save();c.translate(0,-2*Z);inked(c,ISLE.p[2],k.grass,0);c.restore();
 // 路：从我家通到每一栋
 const[hx,hy]=at_('我家');for(const n in P)if(n!='我家'){const[x,y]=at_(n),q=new Path2D;q.moveTo(hx,hy+6*Z);q.quadraticCurveTo((hx+x)/2,(hy+y)/2+(y<hy?26:-6)*Z,x,y+7*Z);c.strokeStyle=k.path;c.lineWidth=17*Z;c.stroke(q)}
 for(let i=0;i<26;i++){const x=(.1+hash(i,21)*.8)*W,y=(.2+hash(i,22)*.72)*H;c.globalAlpha=.8;oval(c,x,y,3.2*Z,3.2*Z,k.n=='冬天'?'#fff':['#fff','#ffcf3f','#ff8fa0'][i%3]);c.globalAlpha=1}
 // 近的后画
 const A=WOOD[kind].map(([x,y],i)=>[y*H,()=>at(c,x*W,y*H,0,(.8+hash(i,7)*.34)*Z,c=>i%3==1?pine(c,k):i%5==3?bush(c,k.tree):roundTree(c,k))]);
 CAT.forEach((q,i)=>{const[x,y]=at_(q.n);A.push([y,()=>{oval(c,x,y+1,62*Z,13*Z,'rgba(40,30,50,.13)');at(c,x,y,0,.86*Z,c=>place(c,i,o.level(i),t+i))}])});
 A.push([hy,()=>{oval(c,hx,hy+1,66*Z,14*Z,'rgba(40,30,50,.13)');at(c,hx,hy,0,1.02*Z,c=>HOUSE[o.home].d(c,t))}]);for(const[n,f]of[['商店',SHOP],['陈列馆',MUSEUM]]){const[x,y]=at_(n);A.push([y,()=>{oval(c,x,y+1,58*Z,12*Z,'rgba(40,30,50,.13)');at(c,x,y,0,.82*Z,c=>f(c,t))}])}
 A.push([hy+20*Z,()=>{const x=hx+44*Z,y=hy+20*Z;oval(c,x,y,20*Z,5*Z,'rgba(40,30,50,.2)');at(c,x,y,0,.5*Z,c=>kid(c,{t,mood:t%3.9<.13?'shut':'ok',arms:[.35,1.7+Math.sin(t*5)*.25],...o.wear}))}]);
 // 伙伴沿着路散步
 const names=Object.keys(P).filter(n=>n!='我家');o.pets.forEach((p,i)=>{const w=ISLE.walk[i]??={a:hash(i,5)*names.length|0,b:(hash(i,6)*names.length|0),s:hash(i,8)},q=(t*.035*(.7+hash(i,3)*.6)+w.s)%2,u=q<1?q:2-q,n=names[(w.a+Math.floor((t*.0175*(.7+hash(i,3)*.6)+w.s/2)))%names.length],[x,y]=at_(n),X=hx+(x-hx)*(.18+u*.58)+(i%2?9:-9)*Z,Y=hy+(y-hy)*(.18+u*.58)+22*Z*(y<hy?u*.6:.4),dir=(q<1?1:-1)*(x<hx?-1:1),s=[.24,.26,.3][p.f]*Z;
  A.push([Y,()=>{oval(c,X,Y,30*s*1.2,7*s*1.2,'rgba(40,30,50,.2)');at(c,X,Y-(p.nap?0:Math.abs(Math.sin(t*5+i))*5*Z),0,[-dir*s,s],c=>FORM[p.i][p.f](c,p.nap?'shut':'ok',t+i))}])});
 A.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());
 // 小船
 const bx=W*(kind=='wide'?.965:.1),by=H*(kind=='wide'?.15:.1)+Math.sin(t*1.6)*3*Z;at(c,bx,by,Math.sin(t*1.3)*.05,.6*Z,c=>{path(c,'M0-8V-62',0,4.4);path(c,'M3-60C24-46 30-28 30-14H3Z','#fff');path(c,'M-3-52C-18-40-22-28-22-14H-3Z','#ff8fa0');path(c,'M-36-8H38C34 8 24 12 0 12C-22 12-32 8-36-8Z','#d98a4f')});
 falling(c,W,H,t,k,Z)}
// 飘下来的雪、花瓣、叶子
function falling(c,W,H,t,k,Z){if(!k.fall||calm)return;const n=Math.min(34,W*H/9000|0);for(let i=0;i<n;i++){const v=k.fall=='snow'?22+hash(i,41)*22:26+hash(i,41)*20,y=(hash(i,42)*H+t*v)%(H+20)-10,x=(hash(i,43)*W+Math.sin(t*.9+i)*22+W)%W,r=(2.2+hash(i,44)*2.4)*Math.max(.8,Z*.9);
 if(k.fall=='snow'){c.globalAlpha=.9;oval(c,x,y,r,r,'#fff',.8,0,'#b9d3e6');c.globalAlpha=1}else oval(c,x,y,r*1.9,r,k.fall=='petal'?'#ff9fb8':['#f2994a','#e8735f','#ffcf3f'][i%3],0,t*1.4+i)}}
