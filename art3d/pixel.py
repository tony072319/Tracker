"""把 sheets/ 里渲染好的图变成像素画，写出 app/art/*.webp 和对照表 app/sprites.js。
做法：去掉旧描边，按格子取平均，收成少数几种颜色（一个角色的几张表情共用一组颜色），去掉孤零零的一格，再描一圈一格宽的深色边。
主角例外：他要现场换装备、摆姿势，所以只把零件缩小，留给 app/art.js 现场拼好再变像素。
pixel.py [只做名字里带这个的]"""
import json, sys, re
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent; SRC = HERE / 'sheets'; APP = HERE.parent / 'app'
SHEET = json.load(open(SRC / 'at.json')); AT = {f: (s, *v) for s, d in SHEET.items() for f, v in d.get('at', {}).items()}
INK = (.17, .10, .20); _c = {}


def sheet(s):
    if s not in _c: _c[s] = np.asarray(Image.open(SRC / f'{s}.webp').convert('RGBA')).astype(np.float32) / 255
    return _c[s]


def frame(n): s, x, y, w, h, ox, oy, U = AT[n]; return sheet(s)[y:y + h, x:x + w], ox, oy, U


# ── 颜色。在 OKLab 里比远近，和眼睛看到的差不多 ──────────────────────────────
M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
M2 = np.array([[.2104542553, .793617785, -.0040720468], [1.9779984951, -2.428592205, .4505937099], [.0259040371, .7827717662, -.808675766]])
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); gam = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - .055)
lab = lambda c: np.cbrt(np.clip(lin(c) @ M1.T, 0, None)) @ M2.T
rgb = lambda L: np.clip(gam(((L @ np.linalg.inv(M2).T) ** 3) @ np.linalg.inv(M1).T), 0, 1)
near = lambda L, C: ((L[..., None, :] - C) ** 2).sum(-1).argmin(-1)


def kmeans(X, k, it=14, seed=3):
    r = np.random.default_rng(seed); X = X[r.permutation(len(X))[:9000]]; C = [X[0]]
    for _ in range(min(k, len(np.unique(X.round(3), axis=0))) - 1):
        d = np.min([((X - c) ** 2).sum(1) for c in C], 0); C.append(X[np.argmax(d)] if len(C) < k // 2 else X[r.choice(len(X), p=d / d.sum())])
    C = np.array(C)
    for _ in range(it):
        q = near(X, C)
        for i in range(len(C)):
            if (q == i).any(): C[i] = X[q == i].mean(0)
    return C


# ── 缩小、上色、描边 ─────────────────────────────────────────────
def erode(a, r):
    k = int(np.ceil(r)); P = np.pad(a, k); o = a.copy()
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1):
            if dx * dx + dy * dy <= r * r: o = np.minimum(o, P[k + dy:k + dy + a.shape[0], k + dx:k + dx + a.shape[1]])
    return o


def shrink(im, f, ox, oy, strip):
    """缩小 f 倍，原点对准格子。返回颜色、盖住多少、左上角在第几格"""
    a = erode(im[..., 3], strip) if strip else im[..., 3]; h, w = a.shape; x0, y0 = int(np.floor(ox * f)) - 1, int(np.floor(oy * f)) - 1
    W, H = int(np.ceil((ox + w) * f)) + 1 - x0, int(np.ceil((oy + h) * f)) + 1 - y0
    i = (((np.arange(h) + .5 + oy) * f - y0).astype(int)[:, None] * W + ((np.arange(w) + .5 + ox) * f - x0).astype(int)[None]).ravel(); s = lambda v: np.bincount(i, v.ravel(), W * H).reshape(H, W)
    A = s(a); return gam(np.stack([s(lin(im[..., c]) * a) for c in range(3)], -1) / np.maximum(A, 1e-6)[..., None]), A / np.maximum(s(np.ones_like(a)), 1), x0, y0


def tone(c, on, con, sat):
    """对比拉开一点，暗处偏紫，亮处偏暖"""
    L = lab(c); m = L[on][:, 0].mean(); L[..., 0] = (L[..., 0] - m) * con + m; L[..., 1:] *= sat; d = np.clip((.62 - L[..., :1]) / .5, 0, 1); l = np.clip((L[..., :1] - .78) / .22, 0, 1)
    return L + d * np.array([0, .012, -.022]) + l * np.array([0, 0, .014])


def clean(q, on):
    """一格和四边都不一样，就跟着旁边走"""
    P = np.pad(np.where(on, q, -1), 1, constant_values=-1); S = np.stack([P[1 + dy:P.shape[0] - 1 + dy, 1 + dx:P.shape[1] - 1 + dx] for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0))]); q = q.copy()
    for y, x in zip(*np.where(on & ((S == q).sum(0) == 0))):
        v = S[:, y, x]; v = v[v >= 0]
        if len(v) >= 3 and np.bincount(v).max() >= 2: q[y, x] = np.bincount(v).argmax()
    return q


def group(L, k=18, con=1.14, sat=1.16, strip=3.2, line=1):
    """一组图共用一组颜色。L 里是 (写成什么名字, 原图名字, 一格几个像素)"""
    R = []
    for out, n, ppu in L:
        im, ox, oy, U = frame(n); c, A, x0, y0 = shrink(im, ppu / U, ox, oy, strip); on = A > .46; R.append((out, tone(c, on, con, sat), on, x0, y0, ppu))
    C = kmeans(np.concatenate([L_[on] for _, L_, on, *_ in R]), k); col = rgb(C); O = []
    for out, L_, on, x0, y0, ppu in R:
        o = np.zeros((*on.shape, 4)); o[..., :3] = col[clean(near(L_, C), on)]; o[..., 3] = on
        if line: P = np.pad(on, 1); e = (P[2:, 1:-1] | P[:-2, 1:-1] | P[1:-1, 2:] | P[1:-1, :-2]) & ~on; o[e, :3] = INK; o[e, 3] = 1
        O.append(trim(out, o, x0, y0, ppu))
    return O


def trim(n, o, x0, y0, U): a = o[..., 3] > 0; y, x = np.where(a.any(1))[0], np.where(a.any(0))[0]; o = o[y[0]:y[-1] + 1, x[0]:x[-1] + 1]; o[o[..., 3] == 0] = 0; return n, (o * 255 + .5).astype(np.uint8), int(x0 + x[0]), int(y0 + y[0]), U


def face(s, n=28):
    """清单里的小头像：28 格见方，头顶对齐，脚裁掉。墨点怪的眼睛长在下半截，从帽子下面取起"""
    name, im, ox, oy, U = s; im = im[12:] if name.startswith('mob_1') else im; T = np.zeros((n, n, 4), np.uint8); h, w = im.shape[:2]; X, Y = n // 2 + ox, max(0, n - h); a = max(0, -X); b = min(w, n - X); m = min(h, n - Y); T[Y:Y + m, X + a:X + b] = im[:m, a:b]
    return name.replace('@20', '') + '@f', T, 0, 0, U


# ── 拼成大图 ────────────────────────────────────────────────
def pack(S, pad=1):
    S = sorted(S, key=lambda s: -s[1].shape[0]); area = sum((s[1].shape[0] + pad) * (s[1].shape[1] + pad) for s in S); best = None; wide = max(s[1].shape[1] for s in S) + pad
    for W in sorted({max(wide, int(area ** .5 * k)) for k in np.linspace(.8, 2, 25)}):
        P, x, y, row = [], 0, 0, 0
        for s in S:
            h, w = s[1].shape[0] + pad, s[1].shape[1] + pad
            if x + w > W: x, y, row = 0, y + row, 0
            P.append((x, y)); x += w; row = max(row, h)
        if best is None or W * (y + row) < best[0]: best = (W * (y + row), W, y + row, P)
    _, W, H, P = best; im = np.zeros((H, W, 4), np.uint8)
    for (x, y), s in zip(P, S): h, w = s[1].shape[:2]; im[y:y + h, x:x + w] = s[1]
    return im, {s[0]: [x, y, s[1].shape[1], s[1].shape[0], *s[2:]] for (x, y), s in zip(P, S)}


def save(f, im): Image.fromarray(im, 'RGBA' if im.shape[2] == 4 else 'RGB').save(APP / f'art/{f}.webp', lossless=True, quality=100, method=6, exact=False)


# ── 五张心情脸：小，得一眼分得清，所以一格一格手画。海：一块能无限接下去的水面 ────────────────────
MOODS = [('7f9df0', '5a78d4', 'a9bff8'), ('a8bedb', '869fc2', 'cbdaec'), ('ffdc76', 'e5b64c', 'fff0b4'), ('ffb93a', 'e2902a', 'ffdc86'), ('ff8a6a', 'dd6450', 'ffb79c')]
LINES = [  # 每张脸：眼睛和嘴用深色，t 眼泪，r 张开的嘴，w 牙，p 腮红。写成 行:列
    dict(k='7:3 7:4 7:5 7:6 7:11 7:12 7:13 7:14 6:6 6:11 11:8 11:9 12:7 12:10 13:7 13:10', t='8:4 8:5 9:4 9:5 10:4 10:5 11:4 11:5 12:4 12:5 8:12 8:13 9:12 9:13 10:12 10:13 11:12 11:13 12:12 12:13', r='12:8 12:9 13:8 13:9'),
    dict(k='5:4 4:5 4:6 4:11 4:12 5:13 8:5 9:5 8:12 9:12 12:7 11:8 11:9 12:10 13:6 13:11', t='10:12 11:12 11:13'), dict(k='7:5 8:5 7:12 8:12 12:6 12:7 12:8 12:9 12:10 12:11'),
    dict(k='6:5 7:5 8:5 6:12 7:12 8:12 10:5 11:6 12:7 12:8 12:9 12:10 11:11 10:12', p='9:3 9:4 9:13 9:14'), dict(k='7:3 6:4 6:5 7:6 7:11 6:12 6:13 7:14 9:5 9:6 9:7 9:8 9:9 9:10 9:11 9:12 10:5 10:12 11:5 11:12 12:6 12:11 13:7 13:8 13:9 13:10', w='10:6 10:7 10:8 10:9 10:10 10:11', r='11:6 11:7 11:8 11:9 11:10 11:11 12:7 12:8 12:9 12:10', p='9:2 9:3 9:14 9:15')]
hx = lambda s: [int(s[i:i + 2], 16) for i in (0, 2, 4)] + [255]


def moods(n=18):
    y, x = np.mgrid[0:n, 0:n] - (n - 1) / 2; d = np.hypot(x, y); O = []
    for i, ((f, dk, lt), L) in enumerate(zip(MOODS, LINES)):
        o = np.zeros((n, n, 4), np.uint8); o[d < 9] = hx('2b1a33'); o[d < 7.9] = hx(f); o[(d < 7.9) & (np.hypot(x + 1, y + 1.6) > 7.9)] = hx(dk); o[(d < 6.9) & (d > 5.7) & (x < -1) & (y < -1.5)] = hx(lt)
        for k, c in dict(p='ff9d8f', t='d8f3ff', r='b53a4e', w='ffffff', k='2b1a33').items():
            for a in L.get(k, '').split(): o[tuple(map(int, a.split(':')))] = hx(c)
        O.append((f'icon_m{i}', o, -9, -9, 9))
    return O


def sea(n=96):
    o = np.zeros((n, n, 3), np.uint8); o[:] = (69, 179, 230); r = np.random.default_rng(5)
    for _ in range(34):
        x, y, l = r.integers(0, n), r.integers(0, n), r.integers(3, 9); c = (107, 204, 242) if r.random() < .7 else (56, 161, 219); k = (x + np.arange(l)) % n; o[y, k] = c
        if r.random() < .5: o[(y + 1) % n, (k[2:] + 1) % n] = c
    return o


# ── 十二片地方 ───────────────────────────────────────────────
BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16


def strip_(name, w, h, k):
    """远景、近景。左右接得上，缩小的时候两头多带一点"""
    im = sheet(name); H, W = im.shape[:2]; p = W // 8; a = np.concatenate([im[:, -p:], im, im[:, :p]], 1); f = w / W; c = lin(a[..., :3]) * a[..., 3:]; box = lambda v: np.asarray(Image.fromarray(v.astype(np.float32)).resize((round(a.shape[1] * f), h), Image.BOX))
    A = box(a[..., 3]); C = gam(np.stack([box(c[..., i]) for i in range(3)], -1) / np.maximum(A, 1e-6)[..., None]); q = round(p * f); A, C = A[:, q:q + w], C[:, q:q + w]; on = A > .5; L = lab(C); K = kmeans(L[on], k); o = np.zeros((h, w, 4)); o[on] = np.concatenate([rgb(K[near(L[on], K)]), np.ones((on.sum(), 1))], -1)
    return (o * 255 + .5).astype(np.uint8)


def job(j):
    f, kind, a = j
    if kind == 'sheet':
        S = [o for g, kw in a for o in group(g, **kw)]; S += [face(s) for s in S if s[0].startswith('mob') and '@' not in s[0]]; S += moods() if f == 'icons' else []; im, at = pack(S); save(f, im); return f, dict(s=[im.shape[1], im.shape[0]], at=at)
    if kind == 'sea': im = sea(); save(f, im); return f, dict(s=[im.shape[1], im.shape[0]])
    if kind == 'land': im = strip_(f, *a); save(f, im); return f, dict(s=[im.shape[1], im.shape[0]])
    if kind == 'part':  # 主角的零件：只缩小，不变像素
        S = []
        for n in a:
            im, ox, oy, U = frame(n); k = 96 / U; h, w = round(im.shape[0] * k), round(im.shape[1] * k); p = im.copy(); p[..., :3] *= im[..., 3:]; q = np.clip(np.stack([np.asarray(Image.fromarray(p[..., c]).resize((w, h), Image.LANCZOS)) for c in range(4)], -1), 0, 1); q[..., :3] /= np.maximum(q[..., 3:], 1e-4); q = (np.clip(q, 0, 1) * 255 + .5).astype(np.uint8); q[q[..., 3] == 0] = 0; S.append((n, q, round(ox * k, 1), round(oy * k, 1), 96))
        im, at = pack(S, 2); Image.fromarray(im, 'RGBA').save(APP / f'art/{f}.webp', quality=86, alpha_quality=92, method=6); return f, dict(s=[im.shape[1], im.shape[0]], at=at)


if __name__ == '__main__':
    only = sys.argv[1].split(',') if len(sys.argv) > 1 else ['']; N = sorted(AT); has = lambda p: [n for n in N if re.fullmatch(p, n)]; J = []; (APP / 'art').mkdir(exist_ok=True)
    two = lambda L, big, small, **k: [([(n, n, big) for n in L], k), ([(n + '@s', n, small) for n in L], k)]  # 一套大的打仗用，一套小的放岛上、放清单里
    for c in range(6):
        J.append((f'mob{c}', 'sheet', [g for s in range(3) for g in two(has(rf'mob_{c}{s}_.*'), 20, 14.5)])); J.append((f'guard{c}', 'sheet', [g for p in range(2) for g in two(has(rf'guard_{c}{p}_.*'), 18, 10, k=20)]))
    for i in range(12): J.append((f'king{i:02d}', 'sheet', two(has(rf'king_{i:02d}_.*'), 18, 10.5, k=22)))
    for i in range(8): J.append((f'pet{i}', 'sheet', [g for f in range(3) for g in two(has(rf'pet_{i}{f}_.*'), 17, 14, k=16)]))
    J.append(('town', 'sheet', [g for n in has('town_.*') for g in two([n], 16, 8.5, k=24, strip=2)])); J.append(('hero', 'part', has('hero_.*')))
    for p in ('arm', 'hat', 'back'): J += [(n, 'part', [n]) for n in has(p + r'_\d\d')]
    fit = lambda n, px: (px - 2) / max(AT[n][3:5]) * AT[n][7]  # 最长的一边正好占满这么多格
    icon = lambda L, sizes, **k: [([(n + t, n, fit(n, px))], k) for n in L for t, px in sizes]
    J.append(('icons', 'sheet', icon(has(r'icon_(?!chest|m\d).*'), (('', 22), ('@s', 16), ('@l', 36)), k=12, strip=3))); J.append(('gear', 'sheet', icon(has('gi_.*'), (('', 32),), k=14, strip=3))); J.append(('chest', 'sheet', icon(has('icon_chest.*'), (('', 30), ('@l', 62)), k=18)))
    J += [(f'isle{i}', 'sheet', [([(f'isle_{i}', f'isle_{i}', 18)], dict(k=40, strip=0, line=0))]) for i in range(4)]; J += [(f'land{m}far', 'land', (460, 172, 24)) for m in range(1, 13)] + [(f'land{m}near', 'land', (400, 190, 30)) for m in range(1, 13)]
    J.append(('sea', 'sea', 0)); J = [j for j in J if any(o in j[0] for o in only)]; out = APP / 'sprites.js'; old = {}
    if only != ['']: old = json.JSONDecoder().raw_decode(out.read_text().split('SHEET=')[1])[0]
    with Pool(4) as P:
        for f, d in P.imap_unordered(job, J): old[f] = d
    out.write_text("'use strict';\n// 图在哪：art3d/pixel.py 写出来的，别手改。每张大图 s 是尺寸，at 里是 名字:[x, y, 宽, 高, 左上角离原点 ox, oy, 一格几个像素]。@s 小一号，@l 大一号，@f 头像\nconst SHEET=" + json.dumps(dict(sorted(old.items())), ensure_ascii=False, separators=(',', ':')) + ';\n'); print(len(J), '张', sum((APP / f'art/{f}.webp').stat().st_size for f in old) // 1024, 'KB')
