// 封面图 app/thumb.jpg，1200 × 630。用的就是页面里的字、颜色、角色，页面改了样子就重跑一遍：node tools/cover.js
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright')
const APP = path.join(__dirname, '../app'), TYPE = { css: 'text/css', js: 'text/javascript', woff2: 'font/woff2', webp: 'image/webp', html: 'text/html; charset=utf-8' }
const server = http.createServer((q, a) => {
  const f = path.join(APP, new URL(q.url, 'http://x').pathname)
  if (q.url !== '/' && (!f.startsWith(APP + path.sep) || !fs.existsSync(f))) return a.writeHead(404).end()
  a.writeHead(200, { 'content-type': q.url === '/' ? TYPE.html : TYPE[f.split('.').pop()] || '' })
  a.end(q.url === '/' ? PAGE : fs.readFileSync(f))
}).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } })
  await p.goto(`http://127.0.0.1:${server.address().port}/`)
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(400)
  await p.screenshot({ path: path.join(APP, 'thumb.jpg'), type: 'jpeg', quality: 88 })
  await b.close()
  server.close()
})

const PAGE = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="fonts.css"><link rel="stylesheet" href="style.css"><script src="sprites.js"></script><style>
html,body{width:1200px;height:630px;overflow:hidden;margin:0}body{display:block;position:relative;background-size:36px 36px}*{animation:none!important}
.box{position:absolute;border:5px solid var(--line);border-bottom-width:12px;border-radius:32px;overflow:hidden;background:#fffdf7}
h1{position:absolute;left:64px;top:52px;font:118px/1.1 var(--head);letter-spacing:.02em}.sub{position:absolute;left:70px;top:196px;font-size:34px;color:var(--soft)}
.pic{left:60px;top:274px;width:560px;height:290px;background:url(art/scene-01.webp) -40px 100%/auto 100% no-repeat;image-rendering:pixelated}
.pic i{position:absolute;bottom:26px;background-repeat:no-repeat;transform-origin:0 100%;transform:scale(2)}.pic b{position:absolute;font:44px var(--head);color:#fff;-webkit-text-stroke:9px var(--line);paint-order:stroke fill;right:112px;top:50px}
.lst{right:60px;top:56px;width:452px;padding:26px 30px 10px}.lst h2{font:34px var(--head);margin:0 0 8px;display:flex;align-items:center;gap:14px}.lst h2 em{font-size:25px;font-style:normal;background:#ffe9ad;border-radius:99px;padding:2px 16px}
.r{display:flex;align-items:center;gap:18px;height:84px;border-top:3px solid #efe3c8;font:30px var(--head)}.r u{flex:none;box-sizing:border-box;width:46px;height:46px;border:4px solid var(--line);border-radius:13px;background:#fff;display:grid;place-items:center}.r.ok{color:var(--soft)}.r.ok u{background:#62ad3e}.r.ok span{text-decoration:line-through;text-decoration-thickness:3px}.r s{margin-left:auto;text-decoration:none;font-size:25px;color:#3d7a22}
.r svg{width:34px;height:34px;fill:#fff}.m{display:flex;justify-content:space-between;padding:16px 0 18px;border-top:3px solid #efe3c8}.m i{width:64px;height:64px;background:url(art/mood.webp) 0 0/auto 100%}.m i:not(:last-child){opacity:.45}
</style><h1>打怪日记</h1><p class="sub">每天的事、习惯、日记，都记在这</p><div class="box pic"></div>
<div class="box lst"><h2>今天 <em>3/4</em></h2><div id="l"></div><div class="m"></div></div>
<script>
const at=(f,[w,h],n,css)=>'<i style="width:'+w+'px;height:'+h+'px;background-image:url(art/'+f+'.webp);background-position:-'+n*w+'px 0;'+css+'"></i>',foe=MONS[0];
document.querySelector('.pic').innerHTML=at('hero-egg',HEROES.egg,9,'left:176px')+at('mon-slime1',[foe[1],foe[2]],5,'left:344px')+'<b>-20</b>';
document.querySelector('#l').innerHTML=[['交季度总结',50,1],['跑步三公里',20,1],['喝八杯水',10,1],['给妈妈打电话',10,0]].map(([t,x,d])=>'<div class="r '+(d?'ok':'')+'"><u>'+(d?'<svg viewBox="0 0 24 24"><path d="'+GLYPH.check+'"/></svg>':'')+'</u><span>'+t+'</span><s>+'+x+'</s></div>').join('');
document.querySelector('.m').innerHTML=[0,1,2,3,4].map(n=>'<i style="background-position:-'+n*64+'px 0"></i>').join('');
</script>`
