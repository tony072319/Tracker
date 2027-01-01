// 拍四张手机图，再拼成两张对比图
const { chromium } = require('playwright'), U = 'http://127.0.0.1:8765/drafts/pixel/'
;(async () => { const b = await chromium.launch()
  await Promise.all(['a1', 'a2', 'b1', 'b2'].map(async k => { const p = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 3 }); await p.goto(`${U}mock.html?d=${k[0]}&s=${k[1]}`); await p.waitForSelector('body.ok'); await p.waitForTimeout(200); await p.screenshot({ path: `${__dirname}/out_${k}.png` }) }))
  await Promise.all([['a', '方向A-一路打怪'], ['b', '方向B-守着小岛']].map(async ([d, n]) => { const p = await b.newPage({ viewport: { width: 900, height: 1000 }, deviceScaleFactor: 2 }); await p.goto(`${U}board.html?d=${d}`); await p.waitForSelector('body.ok'); await p.screenshot({ path: `${__dirname}/${n}.png`, fullPage: true }) }))
  await b.close() })()
