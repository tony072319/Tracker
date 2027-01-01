// 「说一句」听不听得懂。今天当成 2027-01-06 周三。每句后面是该拆出来的卡，| 隔开的都算对
// 写法：todo 内容 几天后，done 内容 几天前，check 习惯 几天前，add 目标 多少，mood 内容 心情(0 到 4)，habit 内容，goal 内容
const { run } = require('./lib')
const db = {
  'me/main': { start: '2027-01-01', lv: 1, seen: 0 },
  'me/habits': { 运动: { t: '运动', i: 4, c: 0, o: 1, made: '2027-01-01' }, 看书: { t: '看书', i: 5, c: 1, o: 2, made: '2027-01-01' }, 早睡: { t: '早睡', i: 2, c: 0, o: 3, made: '2027-01-01' } },
  'goals/极光': { t: '去看极光', c: 3, kind: 'step', o: 1, due: '2027-12-31', steps: { a: { t: '办签证', o: 0 } } },
  'goals/存钱': { t: '存两万', c: 4, kind: 'num', o: 2, due: '2027-12-31', from: 0, to: 20000, unit: '元' },
  'goals/跑步': { t: '跑五百公里', c: 0, kind: 'num', o: 3, due: '2027-12-31', from: 0, to: 500, unit: '公里' },
}
const LINES = `
今天跑了三公里，心情不错。明天要交报告，周五约了牙医。 → add 跑步 3 / mood 心情不错 3 / todo 交报告 1 / todo 约了牙医 2
今天跑了三公里心情不错明天要交报告周五约了牙医 → add 跑步 3 / todo 交报告 1 / todo 约了牙医 2
存了五百块 → add 存钱 500
今天存了 1,200 元 → add 存钱 1200
存了一万两千 → add 存钱 12000
存了1.5万 → add 存钱 15000
存了一笔钱 → done 存了一笔钱 0
看了会儿书 → check 看书 0
昨天运动了 → check 运动 -1
昨晚早睡了 → check 早睡 -1
今天没运动 → mood 今天没运动 2
下周三交房租 → todo 交房租 7
周末去爬山 → todo 去爬山 3|todo 爬山 3
1月15号体检 → todo 体检 9
十五号体检 → todo 体检 9
一月二十号回家 → todo 回家 14
下个月5号还信用卡 → todo 还信用卡 30|todo 5号还信用卡 30
下周交报告 → todo 交报告 5
月底交房租 → todo 月底交房租 25
1月5日交报告 → todo 交报告 364
买五号电池 → todo 买五号电池 0
和朋友约了周六吃饭 → todo 和朋友约了周六吃饭 3
会议改到明天 → todo 会议改到明天 1
每天喝八杯水 → habit 喝八杯水
想养成早起的习惯 → habit 早起
想坚持每天写日记 → habit 写日记
今年想学会游泳 → goal 学会游泳
2027年要去一次冰岛 → goal 去一次冰岛
年底前读完二十本书 → goal 读完二十本书
了解一下租房 → todo 了解一下租房 0
为了考试背单词 → todo 为了考试背单词 0
重要的会开完了 → done 重要的会开完了 0
好累啊 → mood 好累啊 1
累死了 → mood 累死了 1
下雨了 → mood 下雨了 2
被老板夸了 → mood 被老板夸了 3
感冒了 → mood 感冒了 1
睡得不好 → mood 睡得不好 1
跑完步很舒服 → mood 跑完步很舒服 3
想哭 → mood 想哭 0
看了一部很好看的电影 → done 看了一部很好看的电影 0
买了一件舒服的衣服 → done 买了一件舒服的衣服 0
上周五去了医院 → done 去了医院 -5
前天洗了车 → done 洗了车 -2
帮我加一个明天下午三点开会 → todo 下午三点开会 1
提醒我明天买牛奶 → todo 买牛奶 1
跑步、看书 → todo 跑步 0 / check 看书 0
买牛奶、鸡蛋 → todo 买牛奶、鸡蛋 0
大后天交房租 → todo 交房租 3
明早七点起床 → todo 早上七点起床 1
给妈妈打电话还有交水费 → todo 给妈妈打电话 0 / todo 交水费 0
要把客厅收拾一下 → todo 把客厅收拾一下 0
复习日语 → todo 复习日语 0
终于把论文写完了 → done 终于把论文写完了 0
不想上班 → mood 不想上班 2
写周报，就这些 → todo 写周报 0
今天 → 什么也没有
呃，那个，今天 → 什么也没有
呃多吃饭 → todo 多吃饭 0
嗯，明天要交报告 → todo 交报告 1
明天。交报告，约牙医 → todo 交报告 1 / todo 约牙医 1
明天，交报告，后天，约牙医 → todo 交报告 1 / todo 约牙医 2
`.trim().split('\n').map(l => l.split(' → '))

run([['句子', { clock: '2027-01-06T10:00:00', db }, async ({ p, ok }) => {
  const got = await p.evaluate(list => list.map(t => parse(t).map(o => [o.kind, ...({ add: () => [o.g, o.n], check: () => [o.h, gap(key(), o.d)], mood: () => [o.t, o.m], habit: () => [o.t], goal: () => [o.t] }[o.kind] || (() => [o.t, gap(key(), o.d)]))()].join(' ').replace(' -0', ' 0'))), LINES.map(l => l[0]))
  LINES.forEach(([t, want], i) => { const w = want === '什么也没有' ? [] : want.split(' / '), g = got[i]; ok(t, g.length === w.length && w.every((x, j) => x.split('|').includes(g[j])) ? want : g.join(' / ') || '什么也没有', want) })
}]])
