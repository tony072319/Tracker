// 测试的底子：起服务器，开一页，点一点，对账。每个场景自己一个浏览器窗口，五个一起跑
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright')
const APP = path.join(__dirname, '../app'), TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', woff2: 'font/woff2', webp: 'image/webp', jpg: 'image/jpeg' }
const NOW = '2027-03-10T10:30:00' // 周三。每个场景都当成这一刻打开，省得月底、半夜跑出来不一样
const serve = () => new Promise(done => {
  const s = http.createServer((q, a) => {
    const f = path.join(APP, decodeURIComponent(new URL(q.url, 'http://x').pathname))
    if (!f.startsWith(APP + path.sep) || !fs.existsSync(f)) return a.writeHead(404).end()
    a.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' })
    fs.createReadStream(f).pipe(a)
  }).listen(0, '127.0.0.1', () => done(s))
})

// 哪天，比如 day(-1) 是昨天。put(哪天, 那天记的, 存档) 往存档里放一天
const day = (n = 0) => { const d = new Date(NOW); d.setDate(d.getDate() + n); return d.toLocaleDateString('sv') }
const put = (k, v, db = {}) => { const p = 'months/' + k.slice(0, 7); (db[p] ??= { d: {} }).d[k.slice(8)] = v; return db }

// 照规则另算一遍经验、等级、金币，和页面自己算的对
function count(db) {
  let xp = 0, spent = 0, l = 1
  for (const p in db) {
    const o = db[p]
    if (p.startsWith('months/')) for (const v of Object.values(o.d || {})) {
      for (const q of Object.values(v.k || {})) if (q?.a && !q.x) xp += [10, 20, 50][q.s]
      for (const w of Object.values(v.h || {})) if (w) xp += 10
      if (v.m != null || v.n) xp += 10
    }
    if (p.startsWith('goals/') && o.t) xp += 50 * Object.values(o.steps || {}).filter(s => s?.d).length + 10 * new Set(Object.values(o.adds || {}).filter(Boolean).map(a => a.d)).size + (o.won ? 300 : 0)
    if (p === 'me/shop') for (const b of Object.values(o.buys || {})) if (b) spent += b.p
  }
  for (let x = xp; x >= Math.min(100 * l, 700); l++) x -= Math.min(100 * l, 700)
  return [xp, l, Math.max(0, xp + 50 * (l - 1) - spent)]
}

async function run(rooms) {
  const only = process.argv[2], server = await serve(), browser = await chromium.launch(), URL0 = `http://127.0.0.1:${server.address().port}/index.html`
  let bad = 0, good = 0
  const ok = (name, got, want) => { const g = JSON.stringify(got), w = JSON.stringify(want); if (g !== w) { bad++; console.log(`✗ ${name}\n    得到 ${g}\n    应该 ${w}`) } else { good++; if (only) console.log('✓ ' + name) } }
  const one = async ([name, { db = {}, q = '', ctx = {}, clock = NOW, own = true }, play]) => {
    const x = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: !ctx.viewport, ...ctx })
    await x.addInitScript(([d, own]) => { if (!localStorage.getItem('fake.db')) { localStorage.setItem('fake.db', d); if (own) localStorage.setItem('dagui.mine', '1') } }, [JSON.stringify(db), own && !!db['me/main']])
    await x.addInitScript({ path: path.join(__dirname, 'fake-claude.js') })
    await x.clock.install({ time: new Date(clock) })
    const p = await x.newPage()
    p.setDefaultTimeout(5000)
    p.on('pageerror', e => { bad++; console.log(`✗ ${name}：页面报错 ${e.message}\n    ${(e.stack || '').split('\n').slice(1, 3).join(' ')}`) })
    p.on('response', r => { if (r.status() === 404 && !r.url().endsWith('favicon.ico')) { bad++; console.log(`✗ ${name}：少了文件 ${r.url()}`) } })
    const $ = s => p.locator(s).first()
    const s = {
      p, $, x, ok: (n, a, b) => ok(`${name}：${n}`, a, b), tap: q => $(q).click(), act: a => $(`[data-do="${a}"]`).click(), text: async q => (await $(q).innerText()).replace(/\s+/g, ' ').trim(), has: q => p.locator(q).count(), wait: ms => p.waitForTimeout(ms),
      db: async () => { await p.waitForTimeout(450); return p.evaluate(() => JSON.parse(JSON.stringify(__db))) },
      day: async (k = day()) => (await s.db())['months/' + k.slice(0, 7)]?.d?.[k.slice(8)] || {},
      open: async (h = '') => { await p.goto(URL0 + q + h); await p.waitForSelector('body.ready'); await p.waitForTimeout(250) },
      again: async () => { await p.waitForTimeout(450); await p.reload(); await p.waitForSelector('body.ready'); await p.waitForTimeout(250) },
      even: async n => { const d = await s.db(); ok(`${name}：${n}，对得上账`, await p.evaluate(() => [T.xp, T.lv.l, T.coins]), count(d)) },
    }
    try { await s.open(); await play(s) } catch (e) { bad++; console.log(`✗ ${name}：走不下去了\n    ${e.message.split('\n').slice(0, 7).join('\n    ')}\n    ${(e.stack || '').split('\n').find(l => l.includes('tests/')) || ''}`) }
    await x.close()
  }
  const todo = rooms.filter(([n]) => !only || only.split(',').includes(n))
  await Promise.all(Array.from({ length: 5 }, async () => { while (todo.length) await one(todo.shift()) }))
  console.log(bad ? `有 ${bad} 处不对，${good} 处对` : `全对，${good} 处`)
  await browser.close()
  server.close()
  process.exitCode = bad ? 1 : 0
}
module.exports = { run, day, put, NOW }
