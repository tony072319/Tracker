// 画封面图。用法：先在 app/ 里开一个网页服务，再 node cover.js http://127.0.0.1:8765/ 出图.jpg [几月] [大小倍数]
// 只用页面里的美术，不用任何人的存档。
const{chromium}=require('playwright'),fs=require('fs');
(async()=>{const[,,url,out,m='4',z='1']=process.argv,b=await chromium.launch(),p=await b.newPage({viewport:{width:900,height:600}});
await p.goto(url);await p.waitForSelector('body.ready');
const png=await p.evaluate(async([m,z,P])=>{
 const W=1200,H=630,i=m-1,cv=document.createElement('canvas');cv.width=W*z;cv.height=H*z;const c=cv.getContext('2d');c.scale(z,z);
 const files=['hero','icons',`land${m}far`,`land${m}near`,'king'+two(i),'mob0','mob1','mob2','mob3','pet2','pet4','pet0',...['草帽','屠龙剑','红披风'].map(n=>sheetOf({hat:'hat',hold:'arm',back:'back'}[gearAt(n)[1]]+'_'+two(LOOK[n])))];
 for(let n=0;n<80&&!files.every(f=>img(f));n++)await wait(100);
 const L=LAND[i],g=c.createLinearGradient(0,0,0,430);g.addColorStop(0,L.a);g.addColorStop(1,L.b);c.fillStyle=g;c.fillRect(0,0,W,H);
 const U=112,FY=470;for(const[n,top,h,o]of[['far',7.02,6,3.1],['near',5.4,7.6,10.2]]){const w=16*U,im=img(`land${m}${n}`);for(let x=-o*U;x<W;x+=w)c.drawImage(im,x,FY-top*U,w+.6,h*U)}
 // 身后一团光，把人衬出来
 const glow=(x,y,r,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,246,200,${a})`);g.addColorStop(1,'rgba(255,246,200,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};glow(620,250,520,.6);
 const star=(x,y,r,k,n,t)=>{c.beginPath();for(let i=0;i<n*2;i++){const a=t+i*Math.PI/n,q=i%2?r*k:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath()};
 const at=(n,x,y,u,o,w)=>{if(w){c.fillStyle='rgba(48,26,72,.28)';c.beginPath();c.ellipse(x,y+(o?.up||0),w,w*.25,0,0,7);c.fill()}draw(c,n,x,y,u,o)};
 at(`king_${two(i)}_fight`,928,520,U*1.1,{r:.03},190);
 at('pet_02_happy',112,508,U*1.06,0,64);
 c.fillStyle='rgba(48,26,72,.28)';c.beginPath();c.ellipse(528,512,100,24,0,0,7);c.fill();
 drawKid(c,528,500,U*1.2,{hat:'草帽',hold:'屠龙剑',back:'红披风'},'fight',P); // 主角举着刀往前冲
 at('pet_21_happy',190,604,U*1.1,0,70);
 // 一只被打飞的
 c.save();star(742,318,104,.5,9,.3);c.fillStyle='#ffb52c';c.fill();star(742,318,72,.5,9,.6);c.fillStyle='#fff';c.fill();c.restore();
 at('mob_11_hurt',748,372,U*.86,{r:-.42});
 at('mob_22_fight',990,600,U*.92,{r:-.04},58);at('mob_30_fight',1120,566,U*.98,{r:.08},60);
 for(const[n,x,y,s,r]of[['gem',742,66,56,.2],['coin',676,164,46,0],['coin',828,196,40,0],['star',1150,232,50,-.2],['gem',56,196,48,-.3],['coin',262,262,46,0],['star',214,92,46,-.2]])draw(c,'icon_'+n,x,y+s*.45,s*1.04,{r});
 // 名字
 c.save();c.translate(612,538);c.rotate(-.03);c.font='150px mk';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const t='打怪日记';
 c.strokeStyle='#3b2142';c.lineWidth=46;c.strokeText(t,0,9);c.strokeText(t,0,0);c.strokeStyle='#fff';c.lineWidth=20;c.strokeText(t,0,0);const q=c.createLinearGradient(0,-72,0,72);q.addColorStop(0,'#ffe96a');q.addColorStop(.52,'#ffb52c');q.addColorStop(1,'#f2792a');c.fillStyle=q;c.fillText(t,0,0);c.restore();
 return cv.toDataURL('image/jpeg',.9).split(',')[1]},[+m,+z,JSON.parse(process.env.POSE||'{"armN":1.9,"wpn":-2.25,"armF":-0.9,"legN":0.55,"legF":-0.5,"r":0.04}')]);
fs.writeFileSync(out,Buffer.from(png,'base64'));await b.close();console.log(out,fs.statSync(out).size)})();
