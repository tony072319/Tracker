// 真点真打字，把正式版玩一遍。node tests/play.js 全跑；node tests/play.js 商店,目标 只跑这几个
const { run, day, put, gears } = require('./lib')
const T0 = day(), [M, D] = [T0.slice(0, 7), T0.slice(8)]
const base = more => ({
  'me/main': { start: day(-3), lv: 1, seen: Date.now() },
  'me/habits': { h1: { t: '运动', i: 4, c: 0, o: 1, made: day(-40) } },
  'goals/g1': { t: '去看极光', c: 3, kind: 'step', o: 1, made: day(-3), due: day(200), gift: '洗照片书', steps: { a: { t: '办签证', o: 0 }, b: { t: '订机票', o: 1 } } },
  'goals/g2': { t: '存钱', c: 4, kind: 'num', o: 2, made: day(-3), due: day(300), from: 0, to: 1000, unit: '元' },
  ...more,
})
const tasks = (...list) => Object.fromEntries(list.map(([t, c = 3, s = 0, more = {}], i) => ['k' + i, { t, c, s, o: i, ...more }]))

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
    for (let i = 0; i < 3; i++) { await tap('.tasks:not(.was) .row'); await s.wait(1300) }
    await s.idle()
    ok('20+20+10，全做完再加 30', (await s.even('做完三件'))[0], 80)
    for (let i = 0; i < 3 && !(await p.locator('#pop[open]').count()); i++) { await tap('.mate:not(.did) .eat'); await s.wait(1700) }
    await p.waitForSelector('#pop.must[open]')
    await p.keyboard.press('Escape')
    ok('箱子没开，关不掉', await p.locator('#pop[open]').count(), 1)
    await p.reload()
    await p.waitForSelector('.chest')
    await tap('.chest')
    await tap('#pop .big')
    await s.wait(500)
    const me = (await s.db())['me/main']
    ok('没开就刷新，箱子还在；开出一件穿上了', [Object.keys(me.gear).length, Object.values(me.wear)[0]], [1, Object.keys(me.gear)[0]])
    while (await p.locator('.mate:not(.did) .eat').count()) { await tap('.mate:not(.did) .eat'); await s.wait(1400) }
    await s.idle()
    ok('打三次卡，升到 2 级', [(await s.even('打完卡'))[0], await p.evaluate(() => T.lv.l)], [110, 2])
    await tap('.was .row')
    ok('撤回一件，少 20 和 30', (await s.even('撤回'))[0], 60)
    await tap('.tasks:not(.was) .row')
    await s.idle()
    ok('重新做完，不重复升级', [(await s.even('重做'))[0], await p.locator('#pop[open]').count()], [110, 0])
    await p.fill('.quick input', '晚上看电影')
    await p.keyboard.press('Enter')
    ok('又加一件，那 30 不收回', (await s.even('加一件'))[0], 110)
    await tap('.moods button >> nth=3')
    await p.fill('.note', '第一天，开张。')
    await s.wait(1100)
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
    ok('腾出来以后一起补上', Object.values((await s.db())['months/' + M].d[D].k).map(q => q.t), ['断网时加的', '满了', '又一件'])
  }],

  ['存档有回音', { db: base({ 'me/main': { start: T0, lv: 9, seen: Date.now(), gear: gears(8) }, ...put(T0, { k: tasks(['事 0', 0], ['事 1', 1], ['事 2', 2], ['事 3', 3]) }) }) }, async s => {
    const { p, ok } = s, done = () => p.evaluate(() => tasksOf(key()).filter(([, q]) => q.a).length), m = 'months/' + M
    const r = await p.locator('.tasks:not(.was) .row').first().boundingBox(), c = await s.x.newCDPSession(p)
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + 90, y: r.y + 20 }] })
    await p.evaluate(([m, d]) => claude.use('db').then(db => db.doc(m).update({ d: { [d]: { k: { z: { t: '别处加的', c: 1, s: 0, o: 9 } } } } })), [m, D])
    await s.wait(250)
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await s.wait(500)
    ok('手指按着时来了消息，松手还算数，别处加的也出现', [await done(), await p.locator('.row:has-text("别处加的")').count()], [1, 1])
    for (let i = 1; i < 4; i++) { await s.tap(`.tasks:not(.was) .row:has-text("事 ${i}")`); await s.wait(300) }
    await s.wait(500)
    await p.evaluate(m => { const old = clone(__db[m]); for (const q of Object.values(old.d[key().slice(8)].k)) q.a = null; adopt(m, old); changed() }, m)
    ok('旧回音盖不掉刚做完的', await done(), 4)
    await p.evaluate(m => { adopt(m, clone(__db[m])); changed() }, m)
    await s.wait(4200)
    ok('几秒以后也没变回去', await done(), 4)
  }],

  ['目标', { db: base(put(T0, { k: tasks(['把签证办了', 3, 1, { g: 'g1', p: 'a' }], ['洗碗']) })) }, async s => {
    const { p, ok, tap } = s, step = async () => !!(await s.db())['goals/g1'].steps.a.d
    ok('院子里站着最近到期的', await s.text('#foe b'), '去看极光')
    await tap('.row:has-text("把签证办了")')
    await s.idle()
    ok('做完连着步骤的事，那一步也走了，20+50', [(await s.even('做完'))[0], await step()], [70, true])
    await tap('.was .row')
    await s.even('撤回')
    ok('一起撤回', await step(), false)
    await tap('.gm')
    await tap('.steps .row')
    await s.idle()
    ok('在目标页走一步，清单里那件也勾上', !!(await p.evaluate(() => dayOf(key()).k.k0.a)), true)
    await s.chests()
    await tap('.steps .task:not(.did) .row')
    await p.waitForSelector('#pop[open] h2:has-text("行李箱怪认输了")')
    await tap('#pop .big')
    await s.chests()
    await s.chests()
    await s.even('打赢')
    await tap('.facts .eat')
    ok('领奖励', await s.text('#pop h2'), '洗照片书')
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
    await p.waitForSelector('#pop[open] h2:has-text("漏钱袋认输了")')
    await tap('#pop .big')
    await s.even('同一天第二笔不重复给，打赢 +300')
  }],

  ['商店', { db: base({ 'me/main': { start: day(-3), lv: 9, seen: Date.now() - 5 * 36e5, gear: gears(8) }, 'goals/g9': { t: 'x', c: 0, kind: 'step', o: 9, made: T0, won: day(-2), steps: Object.fromEntries(Array.from({ length: 60 }, (_, i) => ['s' + i, { t: 'y', o: i, d: day(-2) }])) }, ...put(day(-1), { h: { h1: 1 } }) }) }, async s => {
    const { p, ok, tap } = s, coins = () => p.evaluate(() => T.coins), c0 = await coins()
    await tap('#yback')
    ok('说清楚捡了多少', /^这 \d+ 小时，伙伴替你捡了 \d+ 个金币。$/.test(await s.text('#toast')), true)
    const c1 = await coins()
    ok('金币多了，罐子空了', [c1 > c0, await p.locator('#yback').isVisible()], [true, false])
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
    ok('尖括号只当字', (await p.locator('.was .tt').first().innerText()).split('\n')[0], '<b>跑步</b>')
    await s.even('放进去')
    await s.chests()
    await p.evaluate(() => { window.__ai = () => ['查路线', '订住处', '收拾行李', 5, '']; go('goal', goals().find(([, g]) => g.t === '学会游泳')[0]) })
    await tap('[data-do^="split:"]')
    await s.wait(900)
    ok('帮目标分步', await p.evaluate(() => stepsOf(goalOf(goalId)).map(([, s]) => s.t)), ['查路线', '订住处', '收拾行李'])
  }],

  ['长大', { db: (() => { const db = base({ 'me/main': { start: day(-30), lv: 2, gear: gears(1), seen: Date.now() } }); for (let i = 1; i < 10; i++) put(day(-i), { h: { h1: 1 } }, db); return db })() }, async s => {
    const { p, ok, tap } = s
    await tap('.mate .eat')
    await p.waitForSelector('#pop[open] h2:has-text("懒虫长成快跑虫了")')
    await tap('#pop .big')
    await s.even('第十次变样子')
    await tap('.mate .who')
    const a = await s.xp()
    await tap('.weeks button >> nth=3')
    await s.wait(400)
    ok('补打一天', await s.xp(), a + 10)
  }],

  ['改和删', { db: base({ 'goals/g2': undefined, 'me/shop': { rewards: { r1: { t: '奶茶', p: 80, o: 1 } } }, ...put(T0, { k: tasks(['甲'], ['乙']) }) }) }, async s => {
    const { p, ok, tap } = s, tomorrow = () => p.evaluate(() => tasksOf(shift(key(), 1)).map(([, q]) => [q.t, q.c, q.g ?? null, q.p ?? null]))
    await tap('.more')
    await p.fill('#pop [name=t]', '甲改了')
    await p.locator('#pop [name=c][value="2"]').check({ force: true })
    await p.fill('#pop [name=d]', day(1))
    await p.selectOption('#pop [name=g]', 'g1/a')
    await tap('#pop .big')
    ok('改名、换类、挪到明天、连上一步', await tomorrow(), [['甲改了', 2, 'g1', 'a']])
    await tap('.more')
    await tap('[data-do^=drop]')
    ok('删掉', await p.locator('.tasks .row').count(), 0)
    await tap('#toast button')
    ok('撤回', await p.locator('.tasks .tt').allTextContents(), ['乙'])
    await p.fill('.quick input', '明天交报告')
    await p.keyboard.press('Enter')
    ok('写着明天就放明天', (await tomorrow())[1], ['交报告', 2, null, null])
    await tap('.mate .who')
    await tap('#pop [data-do^=habit]')
    await p.fill('#pop [name=t]', '跑步')
    await tap('#pop .big')
    ok('习惯改名', await s.text('.mate b'), '跑步')
    await tap('.mate .who')
    await tap('#pop [data-do^=habit]')
    await tap('[data-do^=unhabit]')
    ok('删大东西先问一次', await s.text('[data-do^=unhabit]'), '再点一次就删')
    await tap('[data-do^=unhabit]')
    ok('送走了', await p.locator('.mate.new').count(), 1)
    await tap('#toast button')
    ok('又回来了', await s.text('.mate b'), '跑步')
    await p.evaluate(() => go('goal', 'g1'))
    await tap('.steps .more')
    await p.selectOption('#pop [name=at]', '1')
    await tap('#pop .big')
    ok('步骤换顺序', await p.locator('.steps .tt').allTextContents(), ['订机票', '办签证'])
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

  ['半夜', { clock: '2027-01-31T23:59:30', db: base(put('2027-01-31', { k: tasks(['没做完的'], ['做完的', 3, 0, { a: '10:00' }]) })) }, async s => {
    const { p, ok, tap } = s
    await p.clock.runFor(70000)
    await s.wait(200)
    ok('过了零点自己翻页', await s.text('.dayh h2'), '今天2月1日 周一')
    await tap('.sec:has-text("之前没做完的") .row')
    await p.clock.runFor(6000)
    const db = await s.db()
    ok('昨天剩下的今天做，算今天的，昨天留个空位', [Object.values(db['months/2027-02'].d['01'].k).map(q => [q.t, !!q.a]), db['months/2027-01'].d['31'].k.k0.mv], [[['没做完的', true]], 1])
  }],

  ['不要动画', { ctx: { reducedMotion: 'reduce' }, db: base(put(T0, { k: tasks(['一', 0, 1], ['二', 1, 1], ['三', 2, 1], ['四', 3, 1]) })) }, async s => {
    const { p, ok, tap } = s
    for (let i = 0; i < 4; i++) { await tap('.tasks:not(.was) .row'); await s.wait(120) }
    await tap('.chest')
    await tap('#pop .big')
    await tap('.mate .eat')
    await s.wait(300)
    ok('一样算账、升级', await p.evaluate(() => [T.xp, busy, main().lv]), [120, 0, 2])
  }],

  ['东西很多', { db: (() => { const long = '一个名字特别特别长的东西，写了快四十个字，看看会不会把页面撑坏掉', db = base({ 'me/main': { start: day(-9), lv: 7, seen: Date.now(), gear: gears(6) } }); for (let i = 0; i < 10; i++) { db['me/habits']['x' + i] = { t: long.slice(0, 20), i: i % 8, c: i % 6, o: i + 2, made: day(-9) }; db['goals/z' + i] = { t: long + i, c: i % 6, kind: i % 2 ? 'num' : 'step', from: 0, to: 12345678, unit: '公里', o: i + 5, made: day(-9), due: day(30 + i), gift: long, steps: i % 2 ? {} : Object.fromEntries(Array.from({ length: 14 }, (_, j) => ['s' + j, { t: long, o: j }])) } } put(T0, { k: tasks(...Array.from({ length: 25 }, (_, i) => [i % 4 ? '事情' : `${long} <img src=x onerror=alert(1)>`, i % 6, i % 3, i % 4 ? {} : { g: 'z0' }])), n: long.repeat(9), m: 4 }, db); return db })() }, async s => {
    const { p, ok } = s, wide = () => p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => { if (e.closest('[hidden],canvas,.land,.isle,#yard')) return false; const r = e.getBoundingClientRect(); return r.width && r.height && (r.right > innerWidth + 1.5 || r.left < -1.5) }).map(e => e.className || e.tagName))
    for (const h of ['today', 'goals', 'goal-z0', 'goal-z1', 'cal', 'shop', 'show', 'home']) { await p.evaluate(h => { location.hash = h }, h); await s.wait(250); ok(h + ' 没撑破', await wide(), []) }
    ok('名字里的标签只当字', await p.locator('img[src=x]').count(), 0)
  }],

  ['键盘', { ctx: { viewport: { width: 1280, height: 800 } }, db: base(put(T0, { k: tasks(['甲']) })) }, async s => {
    const { p, ok } = s
    await p.locator('.row').first().focus()
    await p.keyboard.press('Enter')
    await s.idle()
    ok('回车能做完', await p.evaluate(() => T.tasks), 1)
    await p.locator('.more').first().focus()
    await p.keyboard.press('Enter')
    await p.waitForSelector('#pop[open]')
    await p.keyboard.press('Escape')
    ok('Esc 关掉，焦点回到原处', await p.evaluate(() => [pop.open, document.activeElement.className]), [false, 'more'])
  }],

  ['连得慢', { q: '?slow=7000', own: false, db: base(put(T0, { k: tasks(['我自己的事']) })) }, async s => {
    s.ok('先看示例', await s.p.evaluate(() => mode), 'demo')
    await s.p.waitForFunction(() => mode === 'mine')
    await s.wait(300)
    s.ok('连上以后换成自己的', await s.text('.row .tt'), '我自己的事')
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
