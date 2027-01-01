"""拼图。把 build.py 出的图调色、描边、裁边、拼成大图，写成 app/art/*.webp，再写一份对照表 app/sprites.js。
pack.py 原图目录 地图目录 app目录 [只拼名字里带这个的]
对照表里每张图是 [哪个文件, x, y, 宽, 高, 左上角离原点多远 ox, oy, 一格几个像素]。"""
import sys, os, re, json, glob
from multiprocessing import Pool
from post import *

R = M = A = ''
# 一格最后几个像素、边多粗、颜色加多少、对比加多少
LOOK = dict(hero=(165, 3.1), hat=(165, 3.1), arm=(165, 3.1), back=(165, 3.1), gi=(84, 2.6), mob=(140, 3.), king=(115, 3.), guard=(110, 3.), pet=(140, 3.), town=(96, 2.2), icon=(92, 2.8), chest=(165, 3.))
SAT = dict(gi=(1.18, 1.08), icon=(1.2, 1.09), chest=(1.16, 1.07), town=(1.12, 1.05))


def fit(im, k):
    """缩小。先乘上透明度再缩，边上才不会发黑"""
    if k > .995: return im, 1., 1.
    h, w = round(im.shape[0] * k), round(im.shape[1] * k); p = im.copy(); p[..., :3] *= im[..., 3:]
    q = np.clip(np.stack([np.asarray(Image.fromarray(p[..., c]).resize((w, h), Image.LANCZOS)) for c in range(4)], -1), 0, 1); q[..., :3] /= np.maximum(q[..., 3:], 1e-4)
    return np.clip(q, 0, 1), w / im.shape[1], h / im.shape[0]


def one(job):
    name, kind, px = job; f = name[3:] if name.startswith('gi_back') else name; J = json.load(open(f'{R}/{f}.json')); im = load(f'{R}/{f}.png'); o = J['o']
    x0, y0, x1, y1 = bbox(im); im = im[y0:y1, x0:x1]; o = [o[0] - x0, o[1] - y0]
    if f != name: px = J['px'] * 150 / max(im.shape[:2])  # 背饰的图标没有另外拍，就把穿在身上那张缩小
    im, kx, ky = fit(im, px / J['px']); o = [o[0] * kx, o[1] * ky]; r = LOOK[kind][1]; n = int(r + 3)
    im = np.pad(im, ((n, n), (n, n), (0, 0))); im = outline(pop(im, *SAT.get(kind, (1.1, 1.05))), r); a = (np.clip(im, 0, 1) * 255 + .5).astype('uint8')
    a[a[..., 3] == 0] = 0
    return name, a, -(o[0] + n), -(o[1] + n), px if px < J['px'] else J['px']


def pack(S, pad=3):
    """一排一排往里放，挑一个最省地方的宽度"""
    S = sorted(S, key=lambda s: -s[1].shape[0]); area = sum((s[1].shape[0] + pad) * (s[1].shape[1] + pad) for s in S); best = None; wide = max(s[1].shape[1] for s in S) + pad
    for W in {max(wide, int(area ** .5 * k)) for k in np.linspace(.8, 1.8, 41)}:
        P, sky = [], [(0, 0, W)]  # 天际线：每一段的 x、高度、宽
        for s in S:
            h, w = s[1].shape[0] + pad, s[1].shape[1] + pad; c = None
            for i, (x, _, _) in enumerate(sky):
                if x + w > W: break
                y = max(b for a, b, d in sky if a < x + w and a + d > x)
                if c is None or y < c[1]: c = (x, y)
            x, y = c; P.append((x, y)); N = []
            for a, b, d in sky:
                if a + d <= x or a >= x + w: N.append((a, b, d)); continue
                if a < x: N.append((a, b, x - a))
                if a + d > x + w: N.append((x + w, b, a + d - x - w))
            N.append((x, y + h, w)); sky = sorted(N)
        H = max(b for _, b, _ in sky)
        if W <= 2600 and H <= 2600 and (best is None or W * H < best[0]): best = (W * H, W, H, P)
    _, W, H, P = best; im = np.zeros((H, W, 4), 'uint8')
    for (x, y), s in zip(P, S): h, w = s[1].shape[:2]; im[y:y + h, x:x + w] = s[1]
    return im, {s[0]: [x, y, s[1].shape[1], s[1].shape[0], round(s[2], 1), round(s[3], 1), s[4]] for (x, y), s in zip(P, S)}


def sheet(job):
    """一张大图：名字、里面有哪些"""
    f, L, q = job; im, at = pack([one(j) for j in L]); Image.fromarray(im, 'RGBA').save(f'{A}/art/{f}.webp', quality=q, alpha_quality=92, method=6)
    return f, at, [im.shape[1], im.shape[0]], os.path.getsize(f'{A}/art/{f}.webp')


def land(job):
    f, src = job; im = pop(load(src), 1.1, 1.04); im[im[..., 3] == 0] = 0; im = (np.clip(im, 0, 1) * 255 + .5).astype('uint8')
    Image.fromarray(im, 'RGBA').save(f'{A}/art/{f}.webp', quality=82, alpha_quality=88, method=6); return f, None, [im.shape[1], im.shape[0]], os.path.getsize(f'{A}/art/{f}.webp')


def isle(job):
    f, n = job; J = json.load(open(f'{R}/{n}.json')); k = 84 / J['px']; im, kx, ky = fit(load(f'{R}/{n}.png'), k); im = (np.clip(pop(im, 1.1, 1.04), 0, 1) * 255 + .5).astype('uint8'); im[im[..., 3] == 0] = 0
    Image.fromarray(im, 'RGBA').save(f'{A}/art/{f}.webp', quality=82, alpha_quality=88, method=6)
    return f, {n: [0, 0, im.shape[1], im.shape[0], round(-J['o'][0] * kx, 1), round(-J['o'][1] * ky, 1), 84]}, [im.shape[1], im.shape[0]], os.path.getsize(f'{A}/art/{f}.webp')


def go(j): return dict(sheet=sheet, land=land, isle=isle)[j[0]](j[1])


if __name__ == '__main__':
    R, M, A = sys.argv[1:4]; only = sys.argv[4].split(',') if len(sys.argv) > 4 else ['']
    os.makedirs(f'{A}/art', exist_ok=True); N = sorted(os.path.basename(p)[:-4] for p in glob.glob(f'{R}/*.png')); J = []
    def put(f, names, kind, px=0, q=84): names and J.append(('sheet', (f, [(n, kind, px or LOOK[kind][0]) for n in names], q)))
    has = lambda p: [n for n in N if re.fullmatch(p, n)]
    put('hero', has('hero_.*'), 'hero', q=86)
    for p in ('hat', 'arm', 'back'):
        for n in has(p + r'_\d\d'): put(n, [n], p)
    put('gear', has(r'gi_.*') + ['gi_' + n for n in has(r'back_\d\d')], 'gi')
    for c in range(6): put(f'mob{c}', has(rf'mob_{c}\d_.*'), 'mob'); put(f'guard{c}', has(rf'guard_{c}\d_.*'), 'guard')
    for i in range(12): put(f'king{i:02d}', has(rf'king_{i:02d}_.*'), 'king')
    for i in range(8): put(f'pet{i}', has(rf'pet_{i}\d_.*'), 'pet')
    for n in has('town_.*'): put(n, [n], 'town')
    put('icons', has(r'icon_(?!chest).*'), 'icon', q=86); put('chest', has('icon_chest.*'), 'chest')
    J += [('isle', (n.replace('_', ''), n)) for n in has(r'isle_\d')]; J += [('land', (f'land{i}{k}', p)) for i in range(1, 13) for k in ('far', 'near') for p in [f'{M}/land{i}{k}.png'] if os.path.exists(p)]
    J = [j for j in J if any(o in j[1][0] for o in only)]; out = f'{A}/sprites.js'; old = json.loads(re.search(r'SHEET=(\{.*\});', open(out).read()).group(1)) if os.path.exists(out) else {}
    with Pool(4) as P: res = P.map(go, J, 1)
    for f, at, size, b in res: old[f] = dict(s=size, **({'at': at} if at else {})); print(f'{f:10} {size[0]}x{size[1]} {b // 1024} KB')
    open(out, 'w').write("'use strict';\n// 图在哪：art3d/pack.py 写出来的，别手改。每张大图 s 是尺寸，at 里是 名字:[x, y, 宽, 高, 左上角离原点 ox, oy, 一格几个像素]\nconst SHEET=" + json.dumps(old, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('一共', sum(r[3] for r in res) // 1024, 'KB')
