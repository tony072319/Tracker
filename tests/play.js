// 真点真打字，把整个玩法走一遍。node tests/play.js 全跑；node tests/play.js 商店,目标 只跑这几个
const { run, day, put, gears, NOW } = require('./lib')
const T0 = day(), [M, D] = [T0.slice(0, 7), T0.slice(8)], now = +new Date(NOW), MM = 'months/' + M
const base = more => ({
  'me/main': { start: day(-3), lv: 1, seen: now },
  'me/habits': { h1: { t: '运动', i: 4, c: 0, o: 1, made: day(-40) } },
  'goals/g1': { t: '去看极光', c: 3, kind: 'step', o: 1, made: day(-3), due: day(200), gift: '洗照片书', steps: { a: { t: '办签证', o: 0 }, b: { t: '订机票', o: 1 } } },
  'goals/g2': { t: '存钱', c: 4, kind: 'num', o: 2, made: day(-3), due: day(300), from: 0, to: 1000, unit: '元' },
  ...more,
})
const tasks = (...list) => Object.fromEntries(list.map(([t, c = 3, s = 0, more = {}], i) => ['k' + i, { t, c, s, o: i, ...more }]))
const at = (lv, n = lv - 1) => ({ 'me/main': { start: day(-3), lv, seen: now, gear: gears(n) } }) // 已经 lv 级，箱子都开过
const past = (c, n, s = 2) => Array.from({ length: n }, (_, i) => [`旧事 ${c}${i}`, c, s, { a: '09:00', w: 100 }])

run([
  ['从头玩', {}, async s => {
    const { p, ok, tap, $ } = s, today = () => p.evaluate(() => tasksOf(key()).map(([, q]) => q.t))
    ok('先看到示例，不写存档', [await p.evaluate(() => mode), Object.keys(await s.db()).length], ['demo', 0])
    await tap('#demo button')
    for (const t of ['早睡', '运动', '看书']) await tap(`.starters label:has-text("${t}")`)
    await p.fill('#pop [name=goal]', '去看一次极光')
    await tap('#pop .big')
    await p.waitForSelector('#talk[open]')
    await s.wait(500)
    ok('三只伙伴', Object.values((await s.db())['me/habits']).map(h => h.t), ['早睡', '运动', '看书'])
    await p.fill('#said', '写周报、跑步3公里、给妈妈打电话，后天约了牙医，买牛奶、鸡蛋')
    await tap('#got li:nth-child(5) .rm')
    await $('#got li:nth-child(4) input').fill('约牙医')
    await p.fill('#said', '写周报、跑步3公里、给妈妈打电话，后天约了牙医，买牛奶、鸡蛋，取快递')
    ok('改过的、划掉的，接着说也还在', await p.evaluate(() => got.map(o => o.t)), ['写周报', '跑步3公里', '给妈妈打电话', '约牙医', '取快递'])
    await tap('#got li:nth-child(5) .rm')
    await tap('#put')
    ok('放对了日子', [await today(), await p.evaluate(() => tasksOf(shift(key(), 2)).map(([, q]) => q.t))], [['写周报', '跑步3公里', '给妈妈打电话'], ['约牙医']])
    await tap('.tasks:not(.was) .hit')
    await p.waitForSelector('#pop[open] .ribbon:has-text("工坊盖好了")')
    ok('做完一件正事，岛上就盖起一栋，招式学会一式', await s.text('#pop .card4 b'), '千斤锤 一式')
    await s.clear()
    await tap('.tasks:not(.was) .hit')
    await s.idle()
    await s.clear()
    await tap('.tasks:not(.was) .hit')
    await p.waitForSelector('#pop[open] .ribbon:has-text("3-10 过关")')
    ok('过关，三颗星', await p.locator('.stars3 .on').count(), 3)
    await tap('#pop .x')
    await s.idle()
    ok('20+20+10，全做完再加 30', (await s.even('做完三件'))[0], 80)
    await s.clear()
    for (let i = 0; i < 2; i++) { await tap('.mate:not(.did,.add1,.new) button'); await s.idle(); if (!i) await s.clear() }
    await p.waitForSelector('#pop.must[open]')
    await p.keyboard.press('Escape')
    ok('箱子没开，关不掉', await p.locator('#pop[open]').count(), 1)
    await p.reload()
    await p.waitForSelector('.chest')
    await tap('.chest')
    await tap('#pop .two .big')
    await s.wait(500)
    const me = (await s.db())['me/main']
    ok('没开就刷新，箱子还在；开出一件穿上了', [Object.keys(me.gear).length, Object.values(me.wear)[0]], [1, Object.keys(me.gear)[0]])
    await s.clear()
    while (await p.locator('.mate:not(.did,.add1,.new) button').count()) { await tap('.mate:not(.did,.add1,.new) button'); await s.idle(); await s.clear() }
    ok('打三次卡，升到 2 级', [(await s.even('打完卡'))[0], await p.evaluate(() => T.lv.l)], [110, 2])
    await s.clear()
    await s.undo()
    ok('撤回一件，少 20 和 30', (await s.even('撤回'))[0], 60)
    await tap('.tasks:not(.was) .hit')
    await p.waitForSelector('#pop[open] .ribbon:has-text("过关")')
    await tap('#pop .x')
    await s.wait(1200)
    ok('重新做完，不重复升级', [(await s.even('重做'))[0], await p.locator('#pop[open]').count()], [110, 0])
    await p.fill('.quick input', '晚上看电影')
    await p.keyboard.press('Enter')
    ok('又加一件，那 30 不收回', (await s.even('加一件'))[0], 110)
    await p.fill('.quick input', '今天')
    await p.keyboard.press('Enter')
    ok('只写「今天」，不算一件事', [await s.text('#toast'), (await today()).length], ['要做什么？写具体一点。', 4])
    await tap('[data-do^=log]')
    await tap('.moods button >> nth=3')
    await p.fill('.note', '第一天，开张。')
    await s.wait(1100)
    await tap('#pop [data-do=shut]')
    ok('心情和日记，一天只给一次 10', (await s.even('记心情'))[0], 120)
    await p.reload()
    await p.waitForSelector('body.ready')
    await s.wait(500)
    ok('刷新以后一样，直接进自己的', [await s.xp(), await p.evaluate(() => mode)], [120, 'mine'])
  }],

  ['断网', { db: base() }, async s => {
    const { p, ok } = s
    await p.evaluate(() => { __fail = 'unavailable' })
    await p.fill('.quick input', '断网时加的')
    await p.keyboard.press('Enter')
    await s.wait(900)
    ok('说一声，先记在本机', [(await s.text('#toast')).includes('没连上'), (await p.evaluate(() => localStorage.getItem('dagui.unsaved') || '')).includes('断网时加的')], [true, true])
    await p.reload()
    await p.waitForSelector('body.ready')
    await s.wait(1200)
    ok('重开自动补存，本机那份清掉', [JSON.stringify(await s.db()).includes('断网时加的'), await p.evaluate(() => localStorage.getItem('dagui.unsaved'))], [true, null])
    await p.evaluate(() => { __fail = 'quota_exceeded' })
    await p.fill('.quick input', '满了')
    await p.keyboard.press('Enter')
    await s.wait(900)
    ok('满了就说满了', await s.text('#toast'), '存不进去：空间满了')
    await p.evaluate(() => { __fail = null })
    await p.fill('.quick input', '又一件')
    await p.keyboard.press('Enter')
    await s.wait(900)
    ok('腾出来以后一起补上', Object.values((await s.db())[MM].d[D].k).map(q => q.t), ['断网时加的', '满了', '又一件'])
  }],

  ['存档有回音', { db: base({ ...at(9), ...put(T0, { k: tasks(['事 0', 0], ['事 1', 1], ['事 2', 2], ['事 3', 3]) }) }) }, async s => {
    const { p, ok } = s, done = () => p.evaluate(() => tasksOf(key()).filter(([, q]) => q.a).length)
    const r = await p.locator('.tasks:not(.was) .hit').first().boundingBox(), c = await s.x.newCDPSession(p)
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] })
    await p.evaluate(([m, d]) => claude.use('db').then(db => db.doc(m).update({ d: { [d]: { k: { z: { t: '别处加的', c: 1, s: 0, o: 9 } } } } })), [MM, D])
    await s.wait(250)
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await s.wait(500)
    ok('手指按着时来了消息，松手还算数，别处加的也出现', [await done(), await p.locator('.task:has-text("别处加的")').count()], [1, 1])
    for (let i = 1; i < 4; i++) { await s.tap(`.tasks:not(.was) .task:has-text("事 ${i}") .hit`); await s.wait(300) }
    await s.wait(500)
    await p.evaluate(m => { const old = clone(__db[m]); for (const q of Object.values(old.d[key().slice(8)].k)) q.a = null; adopt(m, old); changed() }, MM)
    ok('旧回音盖不掉刚做完的', await done(), 4)
    await p.evaluate(m => { adopt(m, clone(__db[m])); changed() }, MM)
    await s.wait(4200)
    ok('几秒以后也没变回去', await done(), 4)
  }],

  ['目标', { db: base(put(T0, { k: tasks(['把签证办了', 3, 1, { g: 'g1', p: 'a' }], ['洗碗']) })) }, async s => {
    const { p, ok, tap } = s, step = async () => !!(await s.db())['goals/g1'].steps.a.d
    ok('场上是这个月的魔王', await s.text('#foe b'), '纸老虎')
    await tap('.task:has-text("把签证办了") .hit')
    await s.idle()
    ok('做完连着步骤的事，那一步也走了，20+50', [(await s.even('做完'))[0], await step()], [70, true])
    await s.clear()
    await s.undo()
    await s.even('撤回')
    ok('一起撤回', await step(), false)
    await tap('.gm')
    ok('目标页上，换成守着它的大怪', await s.text('#foe b'), '行李箱怪')
    await tap('.steps .hit')
    await s.idle()
    ok('在目标页走一步，清单里那件也勾上，也打了魔王', await p.evaluate(() => [!!dayOf(key()).k.k0.a, dayOf(key()).k.k0.w > 100, T.king.dmg > 100]), [true, true, true])
    await s.clear()
    await tap('.steps .task:not(.did) .hit')
    await p.waitForSelector('#pop[open] .ribbon:has-text("行李箱怪认输了")')
    await tap('#pop .big')
    await s.clear()
    await s.clear()
    await s.even('打赢')
    await tap('.facts .eat')
    ok('领奖励', await s.text('#pop h2:not(.ribbon)'), '洗照片书')
    await tap('#pop .big')
    await p.evaluate(() => go('show'))
    ok('奖杯在陈列馆', await s.text('.cups b'), '去看极光')
  }],

  ['数字目标', { db: base() }, async s => {
    const { p, ok, tap } = s
    await p.evaluate(() => openTalk())
    await p.fill('#said', '今天存了 500 元，运动了，昨天写了日报，今天没吃早饭')
    await tap('#put')
    await s.wait(2500)
    await s.idle()
    const db = await s.db(), y = day(-1)
    ok('存进目标', Object.values(db['goals/g2'].adds).map(a => a.n), [500])
    ok('昨天的记在昨天', Object.values(db['months/' + y.slice(0, 7)].d[y.slice(8)].k).map(q => [q.t, !!q.a]), [['写了日报', true]])
    ok('10+10+10+10', (await s.even('说一句放进去'))[0], 40)
    await p.evaluate(() => go('goal', 'g2'))
    await p.fill('[data-form=addnum] input', '600')
    await tap('[data-form=addnum] .big')
    await p.waitForSelector('#pop[open] .ribbon:has-text("漏钱袋认输了")')
    await tap('#pop .big')
    await s.even('同一天第二笔不重复给，打赢 +300')
  }],

  ['打倒魔王', { db: (() => { const db = base(put(day(-1), { k: tasks(['昨天的', 3, 1, { a: '10:00', w: 990 }]) }, put(T0, { k: tasks(['最后一下', 2], ['再来一下', 2]) }))); db[MM].b = { hp: 1000, lv: 3 }; return db })() }, async s => {
    const { p, ok, tap } = s, foe = () => p.evaluate(() => [...document.querySelectorAll('#foe em,#foe small')].map(e => e.textContent))
    ok('只剩一点血', await foe(), ['3 级', '10 / 1,000'])
    await tap('.task:has-text("最后一下") .hit')
    await p.waitForSelector('#pop.must[open] .ribbon:has-text("打倒了纸老虎")', { timeout: 12000 })
    ok('还没领东西，它先躺着，血是空的', await foe(), ['3 级', '0 / 1,000'])
    await p.keyboard.press('Escape')
    ok('没领，关不掉', await p.locator('#pop[open]').count(), 1)
    await tap('[data-do^=crown]')
    await s.wait(2600)
    const [lv, hp] = await foe()
    ok('爬起来了，更壮了', [lv, hp.endsWith(' / 1,400'), (await s.db())[MM].b.s], ['6 级', true, 1])
    await s.even('多了 100 个金币')
    await s.clear()
    await p.evaluate(() => go('home'))
    ok('它的武器进了背包', await p.locator('.gears button:has-text("大喇叭")').count(), 1)
    await p.evaluate(() => go('today'))
    await s.undo()
    ok('撤回，它又活了，金币也收回', [await foe(), (await s.even('撤回'))[1]], [['3 级', '10 / 1,000'], 20])
    await tap('.tasks:not(.was) .task:has-text("最后一下") .hit')
    await s.idle()
    await s.wait(1500)
    ok('再打倒一次，不重复庆祝', [await p.locator('#pop[open]').count(), (await foe())[0]], [0, '6 级'])
  }],

  ['上个月没领的', { db: (() => { const k = '2027-02-20', db = base(put(k, { k: tasks(['二月的事', 3, 1, { a: '10:00', w: 1200 }]) })); db['months/2027-02'].b = { hp: 1000, lv: 3 }; return db })() }, async s => {
    await s.p.waitForSelector('#pop.must[open] .ribbon:has-text("打倒了磨磨牛")')
    s.ok('说清楚是哪个月的', (await s.text('#pop .soft')), '2 月的魔王，倒了。')
    await s.tap('[data-do^=crown]')
    await s.wait(1500)
    s.ok('领完就不再弹，这个月的还是满血', [await s.p.locator('#pop[open]').count(), (await s.text('#foe b')), await s.p.evaluate(() => T.king.left === T.king.max)], [0, '纸老虎', true])
  }],

  ['大招', { db: base({ ...at(2), ...put(day(-1), { k: tasks(...past(2, 2)) }) }) }, async s => {
    const { p, ok, tap } = s
    ok('两场硬仗 120 点，能放一次', await p.evaluate(() => [T.en, T.ultN, document.querySelector('#ult').classList.contains('full')]), [120, 1, true])
    await tap('#ult')
    await s.idle()
    const u = Object.values((await s.db())[MM].d[D].u)
    ok('记在今天，伤害比平常一下重得多', [u.length, u[0] > 350, await p.evaluate(() => T.by[monOf(key())][6] === T.dmg[monOf(key())] - 200)], [1, true, true])
    await s.wait(600)
    await tap('#ult')
    ok('不够了，说还差多少', await s.text('#toast'), '还差 80 点能量。做完事情、打卡、记心情都会涨。')
    ok('大招不给经验', (await s.even('放完大招'))[0], 100)
  }],

  ['强化和穿戴', { db: base({ 'me/main': { start: day(-3), lv: 2, seen: now, gear: { 骑士剑: 1 } }, ...put(day(-1), { k: tasks(...past(2, 2)) }) }) }, async s => {
    const { p, ok, tap } = s, me = () => p.evaluate(() => [T.pow, T.gem, up('hold')])
    await tap('#me')
    const a = await me()
    await tap('[data-do="forge:hold"]')
    const b = await me()
    ok('花 4 颗，+1，战力涨', [a[1] - b[1], b[2], b[0] > a[0]], [4, 1, true])
    await tap('[data-do="forge:hold"]')
    ok('下一次要 6 颗', a[1] - (await me())[1], 10)
    await tap('[data-do="forge:hold"]')
    ok('不够就说不够', await s.text('#toast'), '还差 8 颗强化石。小怪会掉，大事掉得多。')
    const c = await me()
    await tap('.gears button:has-text("骑士剑")')
    const d = await me()
    ok('换上稀有武器，战力涨', [d[0] > c[0], await p.evaluate(() => worn().hold)], [true, '骑士剑'])
    await tap('.gears button:has-text("骑士剑")')
    ok('再点一下放回去', [(await me())[0], await p.evaluate(() => worn().hold)], [c[0], '木剑'])
    await s.wait(500)
    ok('存下来了', (await s.db())['me/main'].up, { hold: 2 })
  }],

  // 房子 20 点就盖，120 点 2 级，270 点 3 级。身体已经够了，学习 100 点，差一件正事
  ['小岛和羁绊', { db: base({ ...at(3), ...put(day(-1), { k: tasks(...past(0, 3), ...past(1, 2)) }, put(T0, { k: tasks(['看书 30 页', 1, 1], ['写作业', 1, 2], ['背单词', 1, 2], ['做题', 1, 2]) })) }) }, async s => {
    const { p, ok, tap } = s
    await p.evaluate(() => go('isle'))
    ok('路还没亮，说清楚差什么', [await p.locator('.isle .knot.on').count(), await p.locator('[data-do="tie:0"]').first().getAttribute('aria-label')], [0, '羁绊「文武双全」，还没亮，要图书馆到 2 级'])
    await tap('.isle [data-do="area:1"]')
    ok('没做完的事就在房子里', await p.locator('#pop .tasks .task').count(), 3)
    const crit = await p.evaluate(() => T.crit)
    await tap('#pop .task:has-text("看书") .hit')
    await s.idle()
    await tap('#pop .two .big')
    await s.wait(2600)
    await p.waitForSelector('#pop[open] .ribbon:has-text("路亮了")')
    ok('做完一件，图书馆 2 级，路亮了，暴击 +4%', [await s.text('#pop h2:not(.ribbon)'), +(await p.evaluate(() => T.crit) - crit).toFixed(3), await p.evaluate(() => page)], ['文武双全', .04, 'isle'])
    await tap('#pop [data-do^=go]')
    ok('岛上也亮了', [await p.locator('.isle .knot.on').count(), await p.locator('.roads .lit').count()], [1, 1])
    await tap('.isle [data-do="tie:0"]')
    ok('三档亮了一档', [await p.locator('.tiers li').count(), await p.locator('.tiers .on').count()], [3, 1])
    await tap('#pop .x')
    await p.evaluate(() => go('today'))
    await tap('.tasks:not(.was) .task:has-text("写作业") .hit')
    await s.idle()
    await s.wait(900)
    await tap('.tasks:not(.was) .task:has-text("背单词") .hit')
    await s.idle()
    await s.clear()
    await tap('.tasks:not(.was) .task:has-text("做题") .hit')
    await p.waitForSelector('#pop[open] .ribbon:has-text("过关")')
    await tap('#pop .x')
    await p.waitForSelector('#pop[open] .ribbon:has-text("图书馆盖大了")')
    ok('到 3 级，盖大了，招式升二式', await s.text('#pop .card4 b'), '书页连弹 二式')
    await tap('#pop [data-do=shut]')
    await s.clear()
    await s.undo()
    await s.wait(500)
    await tap('.tasks:not(.was) .hit')
    await p.waitForSelector('#pop[open] .ribbon:has-text("过关")')
    await tap('#pop .x')
    await s.wait(1500)
    ok('撤回又重做，不再说一遍', await p.locator('#pop[open]').count(), 0)
  }],

  ['点场上的小怪', { db: base(put(T0, { k: tasks(['写方案', 2, 2], ['拖地', 3, 0, { b: day(-2) }]) })) }, async s => {
    const { p, ok, tap } = s, hit = name => p.evaluate(name => { const r = document.querySelector('#yc').getBoundingClientRect(); for (let y = 6; y < r.height; y += 6) for (let x = 6; x < r.width; x += 6) { const h = Battle.hitAt(x, y); if (h?.[0] === 'mob' && dayOf(h[1].k).k[h[1].id]?.t === name) return [r.left + x, r.top + y] } return null }, name)
    const at1 = await hit('写方案')
    await p.touchscreen.tap(at1[0] + 6, at1[1] + 8)
    ok('看得出是哪件事', [await s.text('#pop h2'), await s.text('.ask0')], ['大角催催钟', '写方案'])
    await tap('#pop .x')
    const at2 = await hit('拖地')
    await p.touchscreen.tap(at2[0] + 6, at2[1] + 8)
    ok('拖了两天，多给两颗石头', (await p.locator('.tally').innerText()).includes('拖了 2 天'), true)
    await tap('#pop .go')
    await s.idle()
    await s.wait(500)
    ok('在这儿按也算做完', await p.evaluate(() => [T.tasks, T.gem]), [1, 3])
    await s.even('从小怪那儿做完')
  }],

  ['商店', { db: base({ 'me/main': { start: day(-3), lv: 9, seen: now - 5 * 36e5, gear: gears(8) }, 'goals/g9': { t: 'x', c: 0, kind: 'step', o: 9, made: T0, won: day(-2), steps: Object.fromEntries(Array.from({ length: 60 }, (_, i) => ['s' + i, { t: 'y', o: i, d: day(-2) }])) }, ...put(day(-1), { h: { h1: 1 } }) }) }, async s => {
    const { p, ok, tap } = s, coins = () => p.evaluate(() => T.coins), c0 = await coins()
    await tap('#jar')
    ok('说清楚捡了多少', /^这 \d+ 小时，伙伴替你捡了 \d+ 个金币。$/.test(await s.text('#toast')), true)
    const c1 = await coins()
    ok('金币多了，宝箱空了', [c1 > c0, await s.text('#jarn')], [true, ''])
    await tap('#purse')
    await tap('.ph .big')
    await p.fill('#pop [name=t]', '喝一杯奶茶')
    await p.fill('#pop [name=p]', '80')
    await tap('#pop .big')
    await tap('.goods .eat')
    ok('换一个，少 80', c1 - (await s.even('换奖励'))[1], 80)
    await tap('#pop .plain')
    ok('撤回，退回来', (await s.even('撤回'))[1], c1)
  }],

  ['问 Claude', { db: base() }, async s => {
    const { p, ok, tap } = s
    await p.evaluate(() => { window.__ai = () => [{ kind: 'todo', text: '交报告', cat: 2, size: 2, date: '2999-01-01', goal: '9.9' }, { kind: 'done', text: '<b>跑步</b>', cat: 0, size: 1, goal: '0.1' }, { kind: 'check', habit: 0 }, { kind: 'check', habit: 7 }, { kind: 'add', goal: 1, n: '300' }, { kind: 'add', goal: 0, n: 5 }, { kind: 'mood', text: '挺好', mood: 3 }, { kind: 'habit', text: '早睡', cat: 0 }, { kind: 'goal', text: '学会游泳', cat: 0 }, { kind: '__proto__', text: 'x' }, { kind: 'todo' }, null, 'x']; openTalk() })
    await p.fill('#said', '随便说点什么')
    await tap('#again')
    await s.wait(800)
    ok('只收认得的', await p.evaluate(() => got.map(o => [o.kind, o.t ?? o.n ?? o.h, o.d ?? null])), [['todo', '交报告', T0], ['done', '<b>跑步</b>', T0], ['check', 'h1', T0], ['add', 300, null], ['mood', '挺好', null], ['habit', '早睡', null], ['goal', '学会游泳', null]])
    ok('原话当内容给', await p.evaluate(() => ['<<<随便说点什么>>>', '0 运动', '步骤0.1 订机票'].every(x => __asked.includes(x))), true)
    await p.fill('#said', '随便说点什么，买牛奶')
    ok('后面再说的接着加', await p.evaluate(() => got.length + got.at(-1).t), '8买牛奶')
    await tap('#put')
    await s.idle()
    ok('尖括号只当字', (await tap('.sum'), await p.locator('.was .tt').first().innerText()).split('\n')[0], '<b>跑步</b>')
    await s.even('放进去')
    await s.clear()
    await p.evaluate(() => { window.__ai = () => ['查路线', '订住处', '收拾行李', 5, '']; go('goal', goals().find(([, g]) => g.t === '学会游泳')[0]) })
    await tap('[data-do^="split:"]')
    await s.wait(900)
    ok('帮目标分步', await p.evaluate(() => stepsOf(goalOf(goalId)).map(([, s]) => s.t)), ['查路线', '订住处', '收拾行李'])
  }],

  ['长大', { db: (() => { const db = base({ 'me/main': { start: day(-30), lv: 2, gear: gears(1), seen: now } }); for (let i = 1; i < 10; i++) put(day(-i), { h: { h1: 1 } }, db); return db })() }, async s => {
    const { p, ok, tap } = s
    await tap('.mate button')
    await p.waitForSelector('#pop[open] h2:has-text("懒虫长成快跑虫了")')
    await tap('#pop .big')
    await s.even('第十次变样子')
    await s.clear()
    await tap('.mate.did button')
    const a = await s.xp()
    await tap('.weeks button >> nth=3')
    await s.wait(400)
    ok('补打一天', await s.xp(), a + 10)
  }],

  ['改和删', { db: base({ 'goals/g2': undefined, 'me/shop': { rewards: { r1: { t: '奶茶', p: 80, o: 1 } } }, ...put(T0, { k: tasks(['甲'], ['乙']) }) }) }, async s => {
    const { p, ok, tap } = s, tomorrow = () => p.evaluate(() => tasksOf(shift(key(), 1)).map(([, q]) => [q.t, q.c, q.g ?? null, q.p ?? null]))
    await tap('.tasks:not(.was) .tb')
    await tap('#pop [data-do^="task:"]')
    await p.fill('#pop [name=t]', '甲改了')
    await p.locator('#pop [name=c][value="2"]').check({ force: true })
    await p.fill('#pop [name=d]', day(1))
    await p.selectOption('#pop [name=g]', 'g1/a')
    await tap('#pop .big')
    ok('改名、换类、挪到明天、连上一步', await tomorrow(), [['甲改了', 2, 'g1', 'a']])
    await tap('.tasks:not(.was) .tb')
    await tap('#pop [data-do^="task:"]')
    await tap('[data-do^=drop]')
    ok('删掉', await p.locator('.tasks .task').count(), 0)
    await tap('#toast button')
    ok('撤回', await p.locator('.tasks .tt').evaluateAll(a => a.map(e => e.firstElementChild.textContent)), ['乙'])
    await p.fill('.quick input', '明天交报告')
    await p.keyboard.press('Enter')
    ok('写着明天就放明天', (await tomorrow())[1], ['交报告', 2, null, null])
    await tap('[data-do=pets]')
    await tap('#pop .gm')
    await tap('#pop [data-do^=habit]')
    await p.fill('#pop [name=t]', '跑步')
    await tap('#pop .big')
    ok('习惯改名', await s.text('.mate b'), '跑步')
    await tap('[data-do=pets]')
    await tap('#pop .gm')
    await tap('#pop [data-do^=habit]')
    await tap('[data-do^=unhabit]')
    ok('删大东西先问一次', await s.text('[data-do^=unhabit]'), '再点一次就删')
    await tap('[data-do^=unhabit]')
    ok('送走了', await p.locator('.mate.new').count(), 1)
    await tap('#toast button')
    ok('又回来了', await s.text('.mate b'), '跑步')
    await p.evaluate(() => go('goal', 'g1'))
    await tap('.steps .tb')
    await p.selectOption('#pop [name=at]', '1')
    await tap('#pop .big')
    ok('步骤换顺序', await p.locator('.steps .tt').evaluateAll(a => a.map(e => e.firstElementChild.textContent)), ['订机票', '办签证'])
    for (const b of ['editgoal', 'goalmore', 'delgoal', 'delgoal']) await tap(`[data-do^=${b}]`)
    ok('删目标', await p.evaluate(() => goals().length), 0)
    await tap('#toast button')
    ok('撤回删目标', await p.evaluate(() => goals().length), 1)
    await p.evaluate(() => go('shop'))
    await tap('.goods .more')
    await tap('[data-do^=delreward]')
    await tap('#toast button')
    ok('下架再上架', await s.text('.goods li b'), '奶茶')
    await s.wait(700)
    await p.reload()
    await p.waitForSelector('body.ready')
    await s.wait(400)
    ok('刷新以后都还在', await p.evaluate(() => [habits()[0][1].t, goals().length, live(shopDoc().rewards).length, tasksOf(shift(key(), 1)).length]), ['跑步', 1, 1, 2])
  }],

  ['半夜换月', { clock: '2027-01-31T23:59:30', db: base(put('2027-01-31', { k: tasks(['没做完的'], ['做完的', 3, 0, { a: '10:00' }]) })) }, async s => {
    const { p, ok, tap } = s
    ok('一月是囤囤鼠', await s.text('#foe b'), '囤囤鼠')
    await p.clock.runFor(70000)
    await s.wait(200)
    ok('过了零点自己翻页，换了一只魔王', [await s.text('.dayh h2'), await s.text('.dayh .dt'), await s.text('#foe b')], ['今天', '2月1日 周一', '磨磨牛'])
    await tap('.sec:has-text("前几天剩下") .hit')
    await p.clock.runFor(8000)
    const db = await s.db()
    ok('昨天剩下的今天做，算今天的，昨天留个空位', [Object.values(db['months/2027-02'].d['01'].k).map(q => [q.t, !!q.a, q.b]), db['months/2027-01'].d['31'].k.k0.mv], [[['没做完的', true, '2027-01-31']], 1])
    ok('打的是二月的魔王', [!!db['months/2027-02'].b.hp, db['months/2027-01'].b ?? null], [true, null])
  }],

  // 第一版留下来的存档：没有伤害、没有魔王血量、没有强化，照样接得上
  ['第一版的存档', { clock: '2026-12-31T21:00:00', db: { 'me/main': { lv: 1, seen: +new Date('2026-12-31T19:25:00'), start: '2026-12-31' }, 'me/habits': { h1: { t: '少刷手机', c: 3, i: 1, o: 1, made: '2026-12-31' } }, 'months/2026-12': { d: { 31: { h: { h1: 1 }, k: { a: { t: '今天', c: 3, s: 0, o: 1 }, b: { t: '呃多吃饭', c: 3, s: 0, o: 2 } } } } } } }, async s => {
    const { p, ok, tap } = s
    ok('打开就是自己的，东西都在', [await p.evaluate(() => mode), await p.locator('.tasks .task').count(), await p.locator('.mate.did').count(), await s.text('#foe b')], ['mine', 2, 1, '懒懒猪'])
    ok('打开这一下什么也没写进去', await p.evaluate(() => [Object.keys(__db).length, __db['months/2026-12'].b ?? null]), [3, null])
    await tap('.tasks .task:has-text("多吃饭") .hit')
    await s.idle()
    ok('做完一件，魔王的血量定下来了', [(await s.even('接着玩'))[0], (await s.db())['months/2026-12'].b.hp >= 1000], [20, true])
    await p.waitForSelector('#pop[open] .ribbon:has-text("游乐园盖好了")')
    await s.clear()
    await tap('.tasks:not(.was) .tb')
    await tap('#pop [data-do^="task:"]')
    await tap('[data-do^=drop]')
    ok('不想要的删得掉', await p.evaluate(() => tasksOf(key()).length), 1)
    await p.clock.setSystemTime(new Date('2027-01-01T09:00:00'))
    await p.clock.runFor(31000)
    await s.wait(300)
    ok('过了年，换成囤囤鼠，从第一关开始', [await s.text('#foe b'), await s.text('.dayh .dt')], ['囤囤鼠', '1月1日 周五'])
  }],

  ['不要动画', { ctx: { reducedMotion: 'reduce' }, db: base(put(T0, { k: tasks(['一', 0, 1], ['二', 1, 1], ['三', 2, 1], ['四', 3, 1]) })) }, async s => {
    const { p, ok, tap } = s
    for (let i = 0; i < 4; i++) { await tap('.tasks:not(.was) .hit'); if (i < 3) await s.clear() }
    await p.waitForSelector('#pop[open] .ribbon:has-text("过关")')
    await s.clear()
    await tap('.mate button')
    await s.wait(300)
    ok('一样算账、过关、升级', await p.evaluate(() => [T.xp, busy, main().lv]), [120, 0, 2])
  }],

  ['东西很多', { db: (() => { const long = '一个名字特别特别长的东西，写了快四十个字，看看会不会把页面撑坏掉', db = base({ 'me/main': { start: day(-9), lv: 7, seen: now, gear: gears(6) } }); for (let i = 0; i < 10; i++) { db['me/habits']['x' + i] = { t: long.slice(0, 20), i: i % 8, c: i % 6, o: i + 2, made: day(-9) }; db['goals/z' + i] = { t: long + i, c: i % 6, kind: i % 2 ? 'num' : 'step', from: 0, to: 12345678, unit: '公里', o: i + 5, made: day(-9), due: day(30 + i), gift: long, steps: i % 2 ? {} : Object.fromEntries(Array.from({ length: 14 }, (_, j) => ['s' + j, { t: long, o: j }])) } } put(T0, { k: tasks(...Array.from({ length: 25 }, (_, i) => [i % 4 ? '事情' : `${long} <img src=x onerror=alert(1)>`, i % 6, i % 3, i % 4 ? {} : { g: 'z0' }])), n: long.repeat(9), m: 4 }, db); return db })() }, async s => {
    // 出了屏幕边，又没有被外面的框裁掉的
    const { p, ok } = s, wide = () => p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => { if (e.closest('[hidden],canvas,.isle,#yard')) return false; const r = e.getBoundingClientRect(); if (!r.width || !r.height || (r.right <= innerWidth + 2.5 && r.left >= -2.5)) return false; for (let q = e.parentElement; q !== document.body; q = q.parentElement) if (getComputedStyle(q).overflowX === 'hidden') return false; return true }).map(e => e.className || e.tagName))
    for (const h of ['today', 'goals', 'goal-z0', 'goal-z1', 'cal', 'isle', 'shop', 'show', 'home']) { await p.evaluate(h => { location.hash = h }, h); await s.wait(300); ok(h + ' 没撑破', await wide(), []) }
    for (const [n, f] of [['小怪', 'mobPop("k0",key())'], ['改一件事', 'taskPop(key(),"k0")'], ['魔王', 'kingPop()'], ['伙伴', 'petPop("x0")'], ['房子', 'areaPop(0)'], ['目标', 'goalPop("z0")'], ['全部伙伴', 'petsPop()'], ['心情', 'moodPop(key())'], ['羁绊', 'tiePop(0)'], ['习惯', 'habitPop("x0")'], ['奖励', 'rewardPop()'], ['设置', 'setPop()']]) { await p.evaluate(f); await s.wait(600); ok(`${n}的小窗没撑破`, await wide(), []); await p.evaluate(() => closePop()); await s.wait(350) }
    ok('名字里的标签只当字', await p.locator('img[src=x]').count(), 0)
  }],

  ['键盘', { ctx: { viewport: { width: 1280, height: 800 } }, db: base(put(T0, { k: tasks(['甲']) })) }, async s => {
    const { p, ok } = s
    await p.locator('.hit').first().focus()
    await p.keyboard.press('Enter')
    await s.idle()
    ok('回车能做完', await p.evaluate(() => T.tasks), 1)
    await p.locator('.quick input').fill('乙')
    await p.keyboard.press('Enter')
    await p.locator('.tasks:not(.was) .tb').first().focus()
    await p.keyboard.press('Enter')
    await p.waitForSelector('#pop[open]')
    await p.keyboard.press('Escape')
    ok('Esc 关掉，焦点回到原处', await p.evaluate(() => [pop.open, document.activeElement.className]), [false, 'tb'])
  }],

  ['连得慢', { q: '?slow=7000', own: false, db: base(put(T0, { k: tasks(['我自己的事']) })) }, async s => {
    s.ok('先看示例', await s.p.evaluate(() => mode), 'demo')
    await s.p.waitForFunction(() => mode === 'mine')
    await s.wait(300)
    s.ok('连上以后换成自己的', (await s.p.locator('.task .tt').first().innerText()).split('\n')[0], '我自己的事')
  }],

  ['别人打开', { q: '?deny=1' }, async s => {
    await s.tap('#demo button')
    s.ok('只看得到示例，开不了自己的', [await s.p.evaluate(() => mode), await s.text('#pop h2')], ['demo', '还存不了'])
  }],

  ['没有 Claude', { q: '?claude=0' }, async s => s.ok('也能看示例', await s.p.evaluate(() => mode), 'demo')],

  ['话筒', { q: '?mic=1', db: base() }, async s => {
    const { p, ok, tap } = s
    await s.wait(200)
    await tap('#dock .big')
    await p.evaluate(() => { __mic.partial({ text: '今天跑了' }); __mic.final({ text: '今天跑了三公里，' }); __mic.partial({ text: '明天交报告' }) })
    ok('边说边拆', await p.evaluate(() => [said.value, got.map(o => o.t), listening]), ['今天跑了三公里，明天交报告', ['跑了三公里', '交报告'], true])
  }],
])
