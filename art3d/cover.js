// 画封面图，也是像素画。用法：先在 app/ 里开一个网页服务，再 node cover.js http://127.0.0.1:8765/index.html 出图.jpg [几月]
// 只用页面里的美术，不用任何人的存档。画在 300×158 格的小画布上，最后放大四倍。
const { chromium } = require('playwright'), fs = require('fs')
;(async () => {
  const [, , url, out, m = '4'] = process.argv, b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 600 } })
  await p.goto(url); await p.waitForSelector('body.ready'); await p.evaluate(() => document.fonts.ready)
  const jpg = await p.evaluate(async m => {
    const W = 300, H = 158, FY = 141, Z = 4, i = m - 1, [cv, c] = board(W, H), L = LAND[i], who = { hat: '草帽', hold: '屠龙剑', back: '红披风' }
    const files = [`land${m}far`, `land${m}near`, 'icons', 'king' + two(i), 'mob0', 'mob1', 'mob2', 'mob3', 'pet0', 'pet2', ...kidFiles(who)]
    for (let n = 0; n < 80 && !files.every(f => img(f)); n++) await wait(100)
    c.imageSmoothingEnabled = false
    c.drawImage(sky(W, FY - 34, L.a, L.b), 0, 0)
    for (const [n, w, k, y] of [['far', 460, 150, FY - 134], ['near', 400, 96, FY - 132]]) for (let x = -k; x < W; x += w) c.drawImage(img(`land${m}${n}`), x, y)
    const shade = (x, y, w) => { c.fillStyle = 'rgba(44,28,84,.3)'; for (const [d, k] of [[-2, .62], [-1, .88], [0, 1], [1, .88], [2, .62]]) { const q = Math.round(w * k); c.fillRect(x - q, y + d, q * 2, 1) } }
    const burst = (x, y, r, col) => { for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) { const d = Math.hypot(u, v), e = r * (.5 + .5 * Math.abs(Math.cos(Math.atan2(v, u) * 4)) ** 1.6); if (d < e) { c.fillStyle = d < e * .62 ? '#fff' : col; c.fillRect(x + u, y + v, 1, 1) } } }
    const at = (n, x, y, w, o) => { if (w) shade(x, y, w); draw(c, n, x, y, o) }
    at(`king_${two(i)}_fight`, 259, FY - 2, 30)
    at('pet_02_happy', 36, FY - 1, 17)
    at('pet_21_happy', 66, FY + 7, 17)
    at('mob_22_fight', 196, FY - 4, 15)
    at('mob_30_fight', 221, FY + 6, 15)
    shade(112, FY + 2, 24)
    drawKid(c, 112, FY + 2, who, 'fight', { armN: 1.9, wpn: -2.25, armF: -.9, legN: .55, legF: -.5, r: .04 })
    burst(176, 97, 31, '#ffb52c')
    at('mob_11_hurt', 177, 112, 0, { r: -.42 })
    for (const [n, x, y] of [['gem', 206, 84], ['coin', 148, 76], ['star', 218, 104], ['coin', 244, 26], ['star', 270, 42], ['coin', 226, 42], ['star', 24, 84], ['gem', 58, 92]]) draw(c, `icon_${n}@s`, x, y)

    // 名字：四倍大的像素字，上黄下橙，底下垫一层厚边
    const T = '打怪日记', F = 48, w = F * T.length + 12, h = F + 16, [, t] = board(w, h, { willReadFrequently: true })
    t.font = `${F}px px2`; t.textBaseline = 'alphabetic'; t.fillText(T, 6, F - 2)
    const A = t.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && A[(y * w + x) * 4 + 3] > 127, deep = (x, y) => [0, 1, 2, 3, 4].some(d => on(x, y - d))
    const near = (x, y) => { for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (u * u + v * v < 13 && deep(x + u, y + v)) return true; return false }
    const X0 = 8, Y0 = 9, BAND = ['#fff2a0', '#ffe04a', '#ffc933', '#ffa62b']
    for (let y = -4; y < h + 4; y++) for (let x = -4; x < w + 4; x++) { const col = on(x, y) ? BAND[Math.min(3, Math.max(0, Math.floor((y - 6) / 11)))] : deep(x, y) ? '#c2561c' : near(x, y) ? '#2b1a33' : ''; if (col) { c.fillStyle = col; c.fillRect(X0 + x, Y0 + y, 1, 1) } }

    const [big, g] = board(1200, 630); g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0, W * Z, H * Z)
    return big.toDataURL('image/jpeg', .93).split(',')[1]
  }, +m)
  fs.writeFileSync(out, Buffer.from(jpg, 'base64')); await b.close(); console.log(out, fs.statSync(out).size)
})()
