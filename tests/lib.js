// 测试的底子：起服务器，开一页，点一点，对账。每个场景自己一个浏览器窗口，一起跑
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright')
const APP = path.join(__dirname, '../app'), TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', woff2: 'font/woff2', webp: 'image/webp', jpg: 'image/jpeg' }
const NOW = '2027-03-10T10:30:00' // 每个场景都当成这一刻打开，省得月底、半夜跑出来不一样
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
const gears = n => Object.fromEntries(Array.from({ length: n }, (_, i) => ['g' + i, 1]))

// 照规则另算一遍经验、金币、强化石，和页面自己算的对。打倒一次魔王 100 个金币、15 颗石头，它每爬起来一次血多四成，每掉三分之一血 5 颗石头
function count(db) {
  let xp = 0, coin = 0, gem = 0, big = 0
  const cat = [0, 0, 0, 0, 0, 0], habit = db['me/habits'] || {}, days = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5), lv = x => { let l = 0; while (x >= 25 * (l + 1) * (l + 2) - 30) l++; return l }
  for (const p in db) {
    const o = db[p]
    if (p.startsWith('months/') && o.b) {
      let hit = 0, max = o.b.hp
      for (const v of Object.values(o.d)) {
        for (const q of Object.values(v.k || {})) if (q?.a) hit += q.w ?? [100, 200, 500][q.s]
        for (const w of Object.values(v.h || {})) if (w) hit += w > 1 ? w : 100
        for (const w of Object.values(v.u || {})) if (w) hit += w
      }
      for (let r = 1; hit >= max; r++) { hit -= max; coin += 100; gem += 30; max = Math.round(o.b.hp * (1 + .4 * r) / 100) * 100 }
      gem += hit >= max * 2 / 3 ? 10 : hit >= max / 3 ? 5 : 0
    }
    if (p.startsWith('months/')) for (const [d, v] of Object.entries(o.d)) {
      for (const q of Object.values(v.k || {})) if (q?.a) { const x = [10, 20, 50][q.s]; xp += x; cat[q.c] += x; gem += [1, 2, 5][q.s] + (q.b ? Math.max(0, Math.min(3, days(q.b, p.slice(7) + '-' + d))) : 0); if (q.s === 2) big++ }
      if (v.f) { xp += 30; gem += 3 }
      for (const [h, w] of Object.entries(v.h || {})) if (w) { xp += 10; if (habit[h]) cat[habit[h].c] += 10 }
      if (v.m != null || v.n) xp += 10
      coin += v.i || 0
    }
    if (p.startsWith('goals/') && o.t) {
      const x = 50 * Object.values(o.steps || {}).filter(s => s?.d).length + 10 * new Set(Object.values(o.adds || {}).filter(Boolean).map(a => a.d)).size + (o.won ? 300 : 0)
      xp += x
      cat[o.c] += x
      if (o.won) gem += 20
    }
    if (p === 'me/shop') for (const b of Object.values(o.buys || {})) if (b) coin -= b.p
    if (p === 'me/main') { coin += o.bonus || 0; for (const n of Object.values(o.up || {})) for (let i = 0; i < n; i++) gem -= 4 + 2 * i }
  }
  const tie = [2, 5, 9].filter(n => Math.min(lv(cat[2]), lv(cat[4])) >= n).length // 「多劳多得」：工坊和金库
  return [xp, Math.max(0, xp + coin), Math.max(0, gem + big * tie)]
}

async function run(rooms) {
  const only = process.argv[2], server = await serve(), browser = await chromium.launch(), URL0 = `http://127.0.0.1:${server.address().port}/index.html`
  let bad = 0
  const ok = (name, got, want) => { const g = JSON.stringify(got), w = JSON.stringify(want); if (g !== w) { bad++; console.log(`✗ ${name}\n    得到 ${g}\n    应该 ${w}`) } else console.log('✓ ' + name) }
  const one = async ([name, { db = {}, q = '', ctx = {}, clock = NOW, own = true }, play]) => {
    const x = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: !ctx.viewport, ...ctx })
    await x.addInitScript(([d, own]) => { if (!localStorage.getItem('fake.db')) { localStorage.setItem('fake.db', d); if (own) localStorage.setItem('dagui.mine', '1') } }, [JSON.stringify(db), own && !!db['me/main']])
    await x.addInitScript({ path: path.join(__dirname, 'fake-claude.js') })
    const p = await x.newPage()
    p.setDefaultTimeout(6000)
    p.on('pageerror', e => { bad++; console.log(`✗ ${name}：页面报错 ${e.message}\n    ${(e.stack || '').split('\n').slice(1, 3).join(' ')}`) })
    await p.clock.install({ time: new Date(clock) })
    const $ = s => p.locator(s).first()
    const s = {
      p, $, x, ok: (n, a, b) => ok(`${name}：${n}`, a, b), tap: q => $(q).click(), text: q => $(q).textContent(), db: () => p.evaluate(() => __db), wait: ms => p.waitForTimeout(ms),
      open: async () => { await p.goto(URL0 + q); await p.waitForSelector('body.ready'); await p.waitForTimeout(400) },
      idle: () => p.waitForFunction(() => busy === 0 && !Battle.hot(), null, { timeout: 15000 }),
      xp: () => p.evaluate(() => T.xp),
      // 撤回最近打跑的一只：做完的收成一行，没点开就先点开
      undo: async () => { if (!(await p.locator('.was').count())) await $('.sum').click(); await $('.was .hit').click() },
      even: async n => { await p.waitForTimeout(700); const got = await p.evaluate(() => [T.xp, T.coins, T.gem]); ok(`${name}：${n}，对得上账`, got, count(await p.evaluate(() => __db))); return got },
      // 把跳出来的都收下：过关、升级开箱、打倒魔王、伙伴变样
      clear: async () => { for (let i = 0; i < 12; i++) { await p.waitForTimeout(700); if (!(await p.locator('#pop[open]').count())) { if (await p.evaluate(() => busy === 0 && !soon.length)) return; continue } for (const q of ['.chest:not([disabled])', '[data-do^=crown]', '.two .x', '[data-do=bonus]', '.two [data-do=shut]']) if (await p.locator('#pop ' + q).count()) { await $('#pop ' + q).click(); if (q[0] === '.' && q[1] === 'c') await p.waitForSelector('#pop .two .x'); break } } },
    }
    try { await s.open(); await play(s) } catch (e) { bad++; console.log(`✗ ${name}：走不下去了\n    ${e.message.split('\n').slice(0, 6).join('\n    ')}`) }
    await x.close()
  }
  // 一次最多开五间，多了电脑忙不过来，动画会拖慢
  const todo = rooms.filter(([n]) => !only || only.split(',').includes(n))
  await Promise.all(Array.from({ length: 5 }, async () => { while (todo.length) await one(todo.shift()) }))
  console.log(bad ? `有 ${bad} 处不对` : '全对')
  await browser.close()
  server.close()
  process.exitCode = bad ? 1 : 0
}
module.exports = { run, day, put, gears, NOW }
