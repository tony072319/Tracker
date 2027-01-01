'use strict';
// 示例：第一次打开时看到的样子，往回编四十天，只在内存里，不会存。

const POOL=[['回客户邮件',2,0],['改方案第二稿',2,2],['整理桌面',3,0],['洗衣服',3,0],['背二十个单词',1,0],['去超市买菜',3,1],['和爸爸视频',5,0],['拉伸十分钟',0,0],['做数据表',2,1],['读两章书',1,1],['修自行车',3,1],['交水电费',4,0],['准备周会',2,1],['约老同学吃饭',5,1],['换床单',3,0],['写读书笔记',1,1],['看牙医',0,1],['做一顿晚饭',3,1]];
const SAID=['早上跑了三公里，路上的桂花开了。','方案过了，松一口气。','下雨，在家看了一下午书。','有点累，早点睡。','和老同学吃了火锅，聊到很晚。','今天什么都顺。','开会开了一天，脑袋嗡嗡的。','学会了一道新菜，番茄牛腩。','拖了很久的柜子终于收好了。','走了很多路，脚酸，心情很好。','什么也没干成，明天再来。','给妈妈打了电话，她种的花开了。'];
function demo(){
 const t=key(),a=shift(t,-39),y=t.slice(0,4),D={},on=k=>((D['months/'+monOf(k)]??={d:{}}).d[k.slice(8)]??={}),ago=n=>shift(t,-n);
 D['me/main']={start:a,hero:'girl'};
 D['me/habits']={h1:{t:'喝水',c:0,o:1,made:a,n:8,u:'杯'},h2:{t:'看书二十分钟',c:1,o:2,made:a},h3:{t:'跑步',c:0,o:3,made:a,e:'n',x:3},h4:{t:'十二点前睡',c:0,o:4,made:a},h5:{t:'记账',c:4,o:5,made:a}};
 D['me/repeats']={r1:{t:'写周报',c:2,s:1,e:'w',w:'5',tm:'17:00',from:a,o:1},r2:{t:'倒垃圾',c:3,s:0,e:'w',w:'0246',from:a,o:2},r3:{t:'给妈妈打电话',c:5,s:0,e:'w',w:'0',tm:'20:00',from:a,o:3},r4:{t:'还信用卡',c:4,s:0,e:'m',d:15,from:a,o:4}};
 D['me/shop']={rewards:{a:{t:'一杯奶茶',p:150,o:1},b:{t:'看场电影',p:400,o:2},c:{t:'新耳机',p:6000,o:3}},buys:{x:{t:'一杯奶茶',p:150,d:ago(6)},y:{t:'看场电影',p:400,d:ago(15)}}};
 const due=`${+y+(+t.slice(5,7)>9?1:0)}-12-31`,step=(...L)=>Object.fromEntries(L.map(([x,d],i)=>['s'+i,{t:x,o:i,...d?{d:ago(d)}:{}}])),adds=(...L)=>Object.fromEntries(L.map(([n,d],i)=>['a'+i,{n,d:ago(d),o:i}]));
 D['goals/g1']={t:'读完二十四本书',c:1,kind:'num',from:0,to:24,unit:'本',o:1,made:a,due,adds:adds([1,36],[1,29],[1,21],[1,14],[1,5])};
 D['goals/g2']={t:'去冰岛看极光',c:3,kind:'step',o:2,made:a,due,gift:'洗一组照片挂起来',steps:step(['定好预算',30],['攒够年假',12],['买机票'],['订酒店'],['买厚衣服'])};
 D['goals/g3']={t:'跑完半程马拉松',c:0,kind:'step',o:3,made:a,due:shift(t,120),gift:'一双新跑鞋',steps:step(['能跑五公里',26],['能跑十公里',4],['报名'],['跑完全程'])};
 D['goals/g4']={t:'存两万块',c:4,kind:'num',from:0,to:20000,unit:'元',o:4,made:a,due,adds:adds([2000,33],[2500,18],[2200,3])};
 D['goals/g5']={t:'学会做五道菜',c:3,kind:'step',o:5,made:a,due:ago(8),won:ago(9),steps:step(['番茄牛腩',34],['蒸鱼',28],['麻婆豆腐',20],['可乐鸡翅',13],['红烧肉',9])};
 range(a,ago(1)).forEach((k,i)=>{const v=on(k),r=j=>hash(i,j),wd=dateOf(k).getDay();v.k={};v.h={};
  const n=1+Math.floor(r(1)*3.2);for(let j=0;j<n;j++){const[x,c,s]=POOL[Math.floor(r(20+j)*POOL.length)];if(r(40+j)<.9)v.k['t'+j]={t:x,c,s,o:j,a:`${two(9+Math.floor(r(60+j)*11))}:${two(Math.floor(r(80+j)*60))}`}}
  for(const[q,R]of Object.entries(D['me/repeats']))if(lands(R,k)&&r(q.charCodeAt(1))<.85)v.k[q]={r:1,t:R.t,c:R.c,s:R.s,a:'18:00'};
  for(const[h,p]of[['h1',.8],['h2',.75],['h4',.55],['h5',.9]])if(r(h.charCodeAt(1)+200)<p||i>34&&h!='h4')v.h[h]=1;if([1,3,6].includes(wd)&&r(7)<.9)v.h.h3=1;
  if(r(9)<.8){v.m=[1,2,2,3,3,3,4,4][Math.floor(r(10)*8)];if(r(11)<.62)v.n=SAID[Math.floor(r(12)*SAID.length)]}});
 Object.assign(on(t),{k:{d1:{t:'交季度总结',c:2,s:2,o:1,tm:'15:00',im:1,n:'发给小周，抄送王姐',steps:{a:{t:'补上三月的数',o:0,d:1},b:{t:'写结论',o:1},c:{t:'检查错别字',o:2}}},d2:{t:'去超市：牛奶、鸡蛋',c:3,s:0,o:2},d3:{t:'预约牙医',c:0,s:0,o:3,a:'09:20'},d4:{t:'买机票',c:3,s:1,o:4,g:'g2',p:'s2'},d5:{t:'看书第三章',c:1,s:1,o:5,a:'08:10'}},h:{h5:1,h2:1},hc:{h1:5}});
 on(ago(1)).k.z={t:'把外套送去干洗',c:3,s:0,o:9};on(shift(t,1)).k={e1:{t:'面试',c:2,s:2,o:1,tm:'10:30',im:1},e2:{t:'取快递',c:3,s:0,o:2}};on(shift(t,3)).k={e3:{t:'小雨生日',c:5,s:1,o:1}};
 return D}
