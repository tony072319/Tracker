// 假的 Claude：存档放在 localStorage 里，规矩照真的来（update 只往里合并，没有这一份就拒绝；读出来的不能改）。
// 网址后面可以带：claude=0 没有 Claude，db=0 没有存储，ai=0 不能问 Claude，mic=1 有话筒，deny=1 不是主人，slow=毫秒 连得慢，lag=毫秒 存得慢
// 测试里能用：__db 现在的存档，__fail='unavailable' 让存取失败，__ai=问题=>回答，__asked 上一次问了什么，__mic 假装说话
(() => {
  const Q = new URLSearchParams(location.search)
  if (Q.get('claude') === '0') return
  const KEY = 'fake.db', D = JSON.parse(localStorage.getItem(KEY) || '{}'), subs = [], lag = +(Q.get('lag') || 60)
  const wait = ms => new Promise(r => setTimeout(r, ms)), clone = o => JSON.parse(JSON.stringify(o)), isObj = o => o && typeof o === 'object' && !Array.isArray(o)
  const freeze = o => { if (o && typeof o === 'object') { Object.values(o).forEach(freeze); Object.freeze(o) } return o }
  const broken = o => o === undefined || (typeof o === 'number' && !isFinite(o)) || (o && typeof o === 'object' && Object.values(o).some(broken))
  const merge = (a, b) => { for (const k in b) a[k] = isObj(b[k]) && isObj(a[k]) ? merge(a[k], b[k]) : clone(b[k]); return a }
  const metadata = { fromCache: false, hasPendingWrites: false }
  const snap = p => ({ id: p.split('/').pop(), exists: p in D, data: () => (p in D ? freeze(clone(D[p])) : undefined), metadata })
  const all = c => ({ docs: Object.keys(D).filter(p => p.startsWith(c + '/')).map(snap), metadata })
  const wrote = p => { localStorage.setItem(KEY, JSON.stringify(D)); for (const [c, f] of subs) if (p.startsWith(c + '/')) setTimeout(() => f(all(c)), 10) }
  const gate = async o => { await wait(lag); if (window.__fail) throw { code: window.__fail, message: 'x' }; if (broken(o)) throw { code: 'invalid_argument', message: 'x' } }
  window.__db = D
  window.__fail = null
  const db = {
    doc(p) {
      if (p.split('/').length % 2) throw Error('不是一份：' + p)
      return {
        get: async () => { await gate(null); return snap(p) },
        set: async o => { await gate(o); D[p] = clone(o); wrote(p) },
        update: async o => { await gate(o); if (!(p in D)) throw { code: 'invalid_argument', message: 'missing' }; merge(D[p], o); wrote(p) },
        delete: async () => { await gate(null); delete D[p]; wrote(p) },
      }
    },
    collection(c) {
      if (c.split('/').length % 2 === 0) throw Error('不是一组：' + c)
      return {
        onSnapshot(f, fail) {
          if (Q.get('deny')) setTimeout(() => fail?.({ code: 'not_granted', message: 'x' }), lag)
          else { subs.push([c, f]); setTimeout(() => f(all(c)), lag) }
          return () => {}
        },
      }
    },
  }
  const sample = async () => ({ text: '', truncated: false })
  sample.json = async t => { window.__asked = t; await wait(400); if (window.__ai) return window.__ai(t); throw { code: 'model_error', message: 'x' } }
  const on = (window.__mic = {})
  const dictation = { start: async () => on.state?.({ state: 'listening' }), stop: async () => on.state?.({ state: 'idle', reason: 'stopped' }), onPartial: f => (on.partial = f), onFinal: f => (on.final = f), onState: f => (on.state = f) }
  const has = { db: Q.get('db') === '0' ? null : db, sample: Q.get('ai') === '0' ? null : sample, dictation: Q.get('mic') === '1' ? dictation : null }
  window.claude = { use: async n => { await wait(+(Q.get('slow') || 30)); return has[n] ?? null } }
})()
