"""十二片地图，一个月一片。每片两层：远处的山和近处的地面，左右都接得上，可以一直往前走。"""
from props import *

L = 16.  # 一块有多宽
PX = 100
FT = 14.  # 镜头往下看几度


def spread(items):
    """items: (函数, x, y, 大小, 转多少, 参数…)。靠边的在另一头再放一份，接缝处才对得上"""
    for fn, x, y, s, r, *a in items:
        k = a[-1] if a and isinstance(a[-1], dict) else {}; a = a[:-1] if k or (a and a[-1] == {}) else a
        x %= L; s *= .84 if y > 3 else 1; n = len(PARTS.setdefault(_cur_name(), [])); at(fn, x, y, s, r, *a, **k)
        obs = PARTS[_cur_name()][n:]
        for d in ([L] if x < 3 else []) + ([-L] if x > L - 3 else []):
            for o in obs:
                q = o.copy(); q.matrix_world = Matrix.Translation((d, 0, 0)) @ o.matrix_world
                for m in q.modifiers:
                    pass
                S_().collection.objects.link(q); PARTS[_cur_name()].append(q)


def _cur_name():
    import kit; return kit._cur[-1]
def S_():
    import kit; return kit.S


def row(fns, n, y, s=(.8, 1.2), seed=1, jit=.35, dy=.4, off=0.):
    """一排景物，间隔差不多，有大有小"""
    R = random.Random(seed); out = []
    for i in range(n):
        f = fns[i % len(fns)] if not callable(fns) else (fns,)
        out.append((f[0], (i + .5 + R.uniform(-jit, jit)) * L / n + off, y + R.uniform(-dy, dy), R.uniform(*s) * (f[2] if len(f) > 2 else 1), R.uniform(-.3, .3), *(f[1] if len(f) > 1 else ())))
    return out


def wavy(y0, y1, a0, a1, z, mat, seed=0, n=160):
    f = lambda x, y, a, k: y + a * (math.sin(x / L * 2 * PI * 2 + k) + .6 * math.sin(x / L * 2 * PI * 5 + k * 2.3))
    v = [(x, f(x, y, a, seed + j * 1.7), z) for j, (y, a) in enumerate(((y0, a0), (y1, a1))) for x in np.linspace(-1, L + 1, n)]
    return mesh(v, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], mat)


def ground(top, path, edge, bump=.25, y1=5.4, water=None):
    g = M(top, rough=.9, coat=0, grad=0, bump=bump, scale=.9)
    mesh([(-1, -14, 0), (L + 1, -14, 0), (L + 1, y1, 0), (-1, y1, 0)], [(0, 1, 2, 3)], g)
    wavy(-1.15, 1.05, .08, .09, .012, M(edge, rough=.9, coat=0, grad=0, bump=bump, scale=1.2), 1); wavy(-.95, .86, .08, .09, .02, M(path, rough=.9, coat=0, grad=0, bump=.2, scale=1.6), 1)
    R = random.Random(4)  # 地上深深浅浅的几块
    for i in range(16): x, y = R.uniform(0, L), R.choice((R.uniform(-4.6, -1.6), R.uniform(1.6, 4.6))); r = R.uniform(.4, 1.1); [ball((x + d, y, .0), (r, r * .8, .02), M(mix(top, '#ffffff' if i % 2 else '#30405a', .1), rough=.9, coat=0, grad=0), seg=24) for d in (0, L, -L) if -2 < x + d < L + 2]


def hills(cols, seed=1, base=0.):
    """远处两排圆山坡"""
    for j, c in enumerate(cols):
        R = random.Random(seed + j); n = 5 + j * 2
        for i in range(n):
            x, r = (i + R.uniform(-.2, .2)) * L / n, R.uniform(1.5, 2.3) * (1.15 - j * .25)
            for d in (0, L, -L):
                if -3 < x + d < L + 3: ball((x + d, 6 - j * 3, base - .5 - j * .25), (r * 1.35, 1.2, r * (1.0 - j * .12)), M(c, rough=1, coat=0, lo=glow(c, .55), hi=c), seg=36)


def peaks(P, c): return [(peak, x, 7, s, 0, min(h, 3.75 / s), c) for x, s, h in P]


G = {}
def land(f): G[f.__name__] = f; return f


# 每片地图：天上（上、下两个颜色）、近处、远处、光
@land
def m1():  # 雪原
    near = lambda: (ground('#cfdcf2', '#b7c6e6', '#a4b6dc', .3), spread(row([(pine, ('#5aa896', 1), 1.35), (tree, ('#bfe0ea', 1.0, None, 1), 1.05), (pine, ('#4a97a0', 1), 1.6)], 9, 3.6, seed=3) + row([(rock, ('#9aa6c8', (1.2, .9, .8), 1)), (snowman, (), 1.), (pine, ('#69b3a2', 1), .8), (barrel, (), .8), (rock, ('#aab4d2', (1, .8, .6), 1))], 7, 1.9, (.75, 1.05), 5, dy=.25) + row([(rock, ('#9aa6c8', (1, .8, .5), 1)), (tuft, ('#9fc3c9',)), (tuft, ('#b7d3d6',))], 9, -4.5, (.7, 1.1), 9, dy=.7)))
    far = lambda: (hills(('#a9c6ee', '#c3daf6'), 4), spread(peaks(((1.5, 1.3, 2.9), (5.2, 1.6, 2.7), (8.2, 1.1, 2.6), (12.2, 1.7, 3.0), (14.9, 1.1, 2.4)), '#8fb0e6')))
    return ('#7db6f2', '#dff0ff'), near, far, dict(sun='#fff0dc', power=2.7, sky='#d6e6ff', ground='#dbe6ff', amb=.75)


@land
def m2():  # 花灯镇
    near = lambda: (ground('#b8788a', '#e2b48f', '#8a5270', .25), spread([(gate, 4.2, 3.2, 1.15, 0), (gate, 12.2, 3.3, 1.15, 0), (garland, 0, 2.7, 1, 0, 5.8, 10.6, 3.5), (garland, 0, 2.8, 1, 0, 13.8, 18.6, 3.5)] + row([(house_, ('#d8574a',), 1.1), (house_, ('#e8a04a',), 1.), (house_, ('#4f8fae',), 1.15)], 7, 4.6, (.95, 1.15), 2, dy=.2) + row([(lamp, (), 1.1), (barrel, (), .8), (crate, (), .8), (lamp, (), 1.1)], 7, 1.75, (.85, 1.), 5, .3, .15) + row([(rock, ('#9c7a98', (1, .8, .5)), .8), (tuft, ('#a86a86',))], 8, -4.5, (.7, 1.), 3, dy=.7)))
    far = lambda: (hills(('#7a5fae', '#a874b4'), 8), spread([(house_, x, 3.4, s, 0, c) for x, s, c in ((2, 1.1, '#9a6ab8'), (5.8, .9, '#8a62b2'), (10, 1.2, '#a070b8'), (13.6, .95, '#8f66b4'))]))
    return ('#463a8c', '#ff9f8a'), near, far, dict(sun='#ffc48f', power=2.6, sky='#a59cff', ground='#ff9f7a', amb=.7)


def house_(c='#d8574a', w=1.):  # 街边的小房子
    box((0, 0, .8), (1.7, 1.1, 1.6), M('#ffeed2', rough=.8, coat=0), .05); [box((x, -.56, .8), (.1, .06, 1.6), WOOD('#8a4f35'), .01) for x in (-.8, 0, .8)]; box((0, -.56, 1.5), (1.7, .06, .1), WOOD('#8a4f35'), .01)
    plate([(-1.35, 0), (-1.05, .3), (-.62, .74), (.62, .74), (1.05, .3), (1.35, 0), (1.0, .02), (-1.0, .02)], M(c, rough=.5, coat=.2, lo=deep(c, .4)), 1.5, .06, (0, 0, 1.55)); tube([(-.64, -.0, 2.3), (.64, 0, 2.3)], .08, M(deep(c, .3)))
    box((-.42, -.58, .95), (.5, .05, .55), M('#ffd46a', emit=.9, grad=0), .03); box((.42, -.58, .55), (.5, .06, 1.05), M('#a5573c'), .04)


@land
def m3():  # 竹林
    near = lambda: (ground('#74b56a', '#d8c894', '#5a9a55'), spread(row([(bamboo, (3.9, 3), 1.05), (bamboo, (3.4, 4, '#93cf5c'), 1.05), (bamboo, (3.7, 3, '#69b85a'), 1.)], 15, 3.9, (.9, 1.15), 2, dy=.7) + row([(rock, ('#96a79a', (1.3, 1, .9), 0, '#7cc45e')), (shroom, ('#ffb35c',), 1.1), (tuft, ('#5fb055', 7, .5), 1.2), (rock, ('#a3b0a3', (1, .8, .7), 0, '#8fd06a'))], 8, 1.8, (.8, 1.1), 7, dy=.2) + row([(tuft, ('#58ad52', 7, .42), 1.2), (rock, ('#96a79a', (1, .8, .5))), (tuft, ('#74c25e', 6, .36), 1.1)], 11, -4.5, (.8, 1.2), 4, dy=.7)))
    far = lambda: (hills(('#8fd0b2', '#a9dfb4'), 5), spread([(bamboo, x, 5, 1.05, 0, 4.1, 2, '#a5dba8') for x in (1, 3.4, 4.8, 7.6, 9.1, 11.8, 13.2, 15.1)]))
    return ('#8fdcc8', '#f0fbd8'), near, far, dict(sun='#fff6c8', power=3.1, sky='#d6ffe8', ground='#d8f0a8', amb=.75)


@land
def m4():  # 花田
    near = lambda: (ground('#86c476', '#e8d2a2', '#69ab5e'), spread(row([(tree, ('#ffb3cb', 1.15), 1.25), (tree, ('#ffc9d8', 1.0), 1.1), (tree, ('#8fd87c', .9), 1.)], 8, 3.7, (.95, 1.25), 6) + row([(flower, (c, .5, 6), 1.5) for c in ('#ff7fa6', '#ffd24a', '#ffffff', '#c79bff', '#ff9f5c')], 26, 1.9, (.8, 1.2), 7, .5, .5) + row([(fence, (4,), 1.0), (rock, ('#c0b6c8', (1, .8, .6)))], 5, 2.3, (.8, 1.), 5, dy=.1) + row([(flower, (c, .4, 5), 1.5) for c in ('#ff9fbd', '#ffffff', '#ffd24a')] + [(tuft, ('#6cc45c', 7, .4), 1.1)], 22, -4.5, (.8, 1.2), 3, .5, .7)))
    far = lambda: (hills(('#a5dfc0', '#c2ebaa'), 7), spread([(tree, x, 4, s, 0, c) for x, s, c in ((1.2, .8, '#ffc3d6'), (4.4, .9, '#ffd2df'), (7.5, .75, '#ffc3d6'), (10.6, .95, '#ffd2df'), (13.8, .8, '#ffc3d6'))]))
    return ('#8ed0ff', '#ffe9f2'), near, far, dict(sun='#fff2d6', power=3.2, sky='#d8ecff', ground='#ffe0d0', amb=.8)


@land
def m5():  # 云海石林
    near = lambda: (ground('#92bd98', '#dccfae', '#769f80'), spread(row([(spire, (3.8, '#a08fb4'), 1.), (spire, (2.8, '#b09cba'), 1.), (tree, ('#4fae8c', 1.2), 1.1), (spire, (4.4, '#94869f'), 1.)], 9, 3.9, (.9, 1.15), 2) + row([(rock, ('#a89cb8', (1.4, 1, 1), 0, '#7fc59a')), (tuft, ('#6fb88c', 7, .4)), (puff, (.8,), .8), (rock, ('#a89cb8', (1, .8, .7)))], 8, 1.9, (.8, 1.1), 5, dy=.2) + row([(puff, (.7,), .9), (rock, ('#a89cb8', (1, .8, .5))), (tuft, ('#7cc296', 6, .35))], 8, -4.5, (.8, 1.1), 8, dy=.7)))
    far = lambda: (hills(('#a7b4e6', '#c6cdf2'), 9), spread([(spire, x, 8, s, 0, h, '#a8a4dc') for x, s, h in ((1.4, 1.1, 3.2), (4, .9, 2.9), (6.6, 1.2, 2.8), (9.4, .9, 4.0), (12.4, 1.2, 2.6), (14.6, .9, 3.7))] + [(puff, x, 2, 1.5, 0) for x in (0, 3, 5.6, 8.4, 11, 13.6)]))
    return ('#8fa8f2', '#ffe8d6'), near, far, dict(sun='#ffe9c8', power=3., sky='#dcdcff', ground='#ffe2c8', amb=.8)


def spire(h=3.6, c='#a08fb4'):  # 石柱山
    lathe([(.75, -.1), (.62, h * .2), (.66, h * .45), (.5, h * .72), (.42, h * .92), (.001, h)], STONE(c), wave=lambda a, v: 1 + .1 * math.sin(a * 3 + v * 9) + .06 * math.cos(a * 6 - v * 5)); blend([ball((math.cos(a) * .24, math.sin(a) * .2, h * .97), (.36, .32, .22), LEAF('#5fb98a'), seg=16) for a in (0, 2.1, 4.2)], LEAF('#5fb98a'), .06, 3)
    ball((.45, -.3, h * .52), (.32, .26, .16), LEAF('#6fc496'), seg=16)


@land
def m6():  # 荷塘
    def near():
        ground('#8fd0a0', '#f0ddb0', '#74b488'); wavy(1.7, 4.4, .16, .1, .03, M('#4fb6d8', rough=.08, coat=1, grad=0), 2); wavy(-8, -1.75, .1, .14, .03, M('#4fb6d8', rough=.08, coat=1, grad=0), 5)
        spread(row([(pad_, (.55, a), 1.) for a in (0, 1.5, 3.2)], 14, 2.9, (.8, 1.3), 3, .5, .7) + row([(lotus, ('#ff9fc0',), 1.7), (lotus, ('#ffd0e2',), 1.4)], 8, 2.8, (.9, 1.2), 5, .4, .6) + row([(willow, (), 1.1), (reed, (), 1.1), (reed, (), 1.2), (tree, ('#62c07e', 1.1), 1.)], 9, 4.7, (.9, 1.15), 6, dy=.15) + row([(reed, (), .9), (rock, ('#9fb0b4', (1.2, .9, .6), 0, '#86cc7a'))], 7, 1.55, (.7, .9), 9, dy=.05) + row([(pad_, (.6, a), 1.1) for a in (.6, 2.2)] + [(lotus, ('#ff9fc0',), 1.6)], 10, -4.6, (.9, 1.2), 8, .4, .8))
    far = lambda: (hills(('#8fcfd6', '#a6dfc2'), 3), spread([(willow, x, 4, s, 0, '#a2dcae') for x, s in ((2, 1), (6.5, .85), (11, 1.05), (14.6, .8))]))
    return ('#6fc6ee', '#e2fbef'), near, far, dict(sun='#fff6d2', power=3.3, sky='#cdeeff', ground='#c8ffe0', amb=.8)


def willow(c='#86cf6a'):
    trunk(1.7, .18, '#8a6a4a', .16); m = LEAF(c); blend([ball((x, y, z), r, m, seg=20) for x, y, z, r in ((0, 0, 2.1, .7), (-.55, 0, 1.95, .48), (.6, 0, 1.95, .5))], m, .06, 3)
    for i in range(13): a = -PI + i * PI / 12 * 1.0; x, y = math.cos(a) * .98, math.sin(a) * .7; tube([(x * .8, y * .8, 2.1), (x * 1.12, y * 1.1, 1.6), (x * 1.1, y * 1.1, .75 + (i * 5 % 4) * .14)], [.12, .11, .02], M(c, rough=.7, lo='#4f9a55'), flat=.5)


@land
def m7():  # 海边
    def near():
        ground('#f2cf8f', '#ffe3b0', '#dfb573', .3); wavy(2.7, 5.4, .12, .0, .03, M('#38c0dc', rough=.08, coat=1, grad=0), 2); wavy(2.52, 2.86, .12, .12, .036, M('#ffffff', rough=.8, coat=0, grad=0), 2)
        spread(row([(palm, (), 1.2), (parasol, ('#ff6b5e',), 1.2), (palm, ('#6cc45c',), 1.05), (parasol, ('#4fb0ea',), 1.15)], 8, 2.1, (.9, 1.15), 4, dy=.25) + row([(rock, ('#d8b48c', (1.2, .9, .8))), (shell, ('#ffb0a0',), 1.2), (crate, (), .8), (shell, ('#c9b5ff',), 1.1)], 8, 1.6, (.8, 1.), 5, dy=.1) + row([(shell, ('#ff9fb0',), 1.5), (rock, ('#e0bd94', (1, .8, .5))), (tuft, ('#a9c96a', 6, .4)), (shell, ('#fff',), 1.3) if 0 else (shell, ('#ffe0a0',), 1.3)], 10, -4.5, (.9, 1.2), 8, dy=.7))
    far = lambda: (box((L / 2, 6, -1.0), (L + 2, .5, 2.6), M('#2f9fd8', rough=.5, coat=0, grad=1, lo='#58c8e6', hi='#2a86cc'), 0), spread([(isle_, 3, 5, 1., 0), (isle_, 11.5, 5, .75, 0), (puff, 6.4, 6, 1.5, 0), (puff, 14, 6, 1.2, 0)]), noshade())
    return ('#3fa9f2', '#d6f6ff'), near, far, dict(sun='#fff3cf', power=3.7, sky='#bfe6ff', ground='#ffe8b0', amb=.85)


def noshade(): [setattr(o, 'visible_shadow', False) for o in PARTS[_cur_name()][1:]]
def isle_(): ball((0, 0, .3), (1.5, .8, .62), M('#7fcaa6', rough=.9, coat=0, lo='#b9e6cf')); at(palm, .2, -.2, .7)


@land
def m8():  # 高山牧场
    near = lambda: (ground('#74b761', '#dfc992', '#5a9a4e'), spread(row([(pine, ('#4aa06c',), 1.5), (tree, ('#6cc25e', 1.1), 1.2), (pine, ('#3f9374',), 1.7), (yurt, (), 1.15)], 8, 3.8, (.9, 1.1), 3) + row([(fence, (4,), 1.1), (hay, (), .95), (flower, ('#ffffff', .4), 1.4), (fence, (4,), 1.1), (rock, ('#b4b8c4', (1.2, .9, .8)))], 9, 1.95, (.85, 1.), 4, .2, .15) + row([(flower, ('#ffd24a', .36), 1.4), (tuft, ('#5fb84e', 7, .4), 1.1), (flower, ('#ffffff', .34), 1.3), (rock, ('#b4b8c4', (1, .8, .5)))], 14, -4.5, (.8, 1.2), 9, .4, .7)))
    far = lambda: (hills(('#8fcf9a', '#a8dc88'), 6), spread(peaks(((2, 1.5, 3.2), (6, 1.2, 2.6), (10.4, 1.7, 3.1), (14, 1.2, 2.7)), '#86a4d8')))
    return ('#5fb4f5', '#e6f7ff'), near, far, dict(sun='#fff4d2', power=3.5, sky='#cfe6ff', ground='#e0f5b0', amb=.8)


@land
def m9():  # 果园
    near = lambda: (ground('#80b968', '#e0c088', '#699e54'), spread(row([(tree, ('#5db85e', 1.1, '#ff8a6a'), 1.3), (tree, ('#74c45a', 1.0, '#ffb04a'), 1.2), (tree, ('#4fae62', 1.2, '#ff6f61'), 1.35)], 8, 3.5, (.95, 1.15), 5, .2, .3) + row([(crate, (), .85), (basket, (), 1.1), (fence, (3,), 1.0), (barrel, (), .8)], 7, 1.85, (.85, 1.), 8, dy=.12) + row([(peach, (), 1.1), (tuft, ('#62b856', 7, .4), 1.1), (flower, ('#ffd24a', .32), 1.3), (rock, ('#bcae9c', (1, .8, .5)))], 12, -4.5, (.8, 1.2), 2, .4, .7)))
    far = lambda: (hills(('#9fd6a8', '#b9e08c'), 2), spread([(tree, x, 4, s, 0, '#8fd08a') for x, s in ((1, .9), (4.2, .75), (7.2, .95), (10.4, .8), (13.4, .9))]))
    return ('#79c4f2', '#fff3cf'), near, far, dict(sun='#ffeec2', power=3.4, sky='#d2ecff', ground='#fbe6a8', amb=.78)


def peach(): ball((0, 0, .2), (.22, .2, .21), M('#ff9f8a', rough=.6, lo='#ffd07a', hi='#ff6f7f')); feather((0, 0, .38), .24, .07, M('#5fb84e'), Matrix.Rotation(1., 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix())
def basket(): lathe([(.001, 0), (.3, 0), (.42, .42), (.38, .44), (.001, .4)], WOOD('#c98a4a')); [ball((math.cos(a) * r, math.sin(a) * r, .5 + z), .15, M('#ff8a6a', lo='#ffc06a')) for a, r, z in ((0, .2, 0), (2, .2, 0), (4, .2, 0), (1, .02, .14))]


@land
def m10():  # 稻田
    near = lambda: (ground('#e6c25c', '#f7e2b0', '#c99a45', .4), spread(row([(tree, ('#ffb04a', 1.1), 1.25), (hay, (), 1.25), (tree, ('#ff8f4a', 1.0), 1.15), (mill, (), 1.35)], 7, 4.1, (.95, 1.1), 3) + row([(wheat, (11,), 1.35), (wheat, (9, '#ffd968'), 1.25)], 26, 2.3, (.9, 1.2), 5, .5, .45) + [(scarecrow, 6.6, 1.95, 1.25, .1), (scarecrow, 14.2, 2.0, 1.2, -.1)] + row([(pumpkin, (), 1.2), (wheat, (7,), 1.0), (pumpkin, ('#ffa63f',), .95), (tuft, ('#d9b04a', 6, .4), 1.1)], 14, -4.5, (.8, 1.2), 6, .4, .7)))
    far = lambda: (hills(('#f0c87c', '#f7d98a'), 5), spread([(mill, x, 4, s, 0, '#ffe6c2') for x, s in ((3, .8), (9.4, .95), (14, .7))]))
    return ('#6fb8ee', '#ffe6b8'), near, far, dict(sun='#ffe2a8', power=3.4, sky='#d6e6ff', ground='#ffd890', amb=.75)


@land
def m11():  # 枫林
    near = lambda: (ground('#d08a5a', '#efcf9c', '#a8603f', .4), spread(row([(tree, ('#ff6f3f', 1.3), 1.35), (tree, ('#ffa23a', 1.2), 1.25), (tree, ('#e84c3a', 1.35), 1.4), (tree, ('#ffc04a', 1.1), 1.15)], 9, 3.6, (.95, 1.15), 7) + row([(shroom, ('#ff6f61',), 1.5), (rock, ('#a08a96', (1.3, 1, .9), 0, '#c98a45')), (shroom, ('#ffb35c',), 1.2), (stump, (), 1.1)], 9, 1.85, (.8, 1.1), 4, dy=.2) + row([(shroom, ('#ffd98a',), 1.), (tuft, ('#d9824a', 6, .36), 1.1), (rock, ('#a08a96', (1, .8, .5))), (leafs, (), 1.1)], 12, -4.5, (.8, 1.2), 5, .4, .7)))
    far = lambda: (hills(('#e8a884', '#f4bd80'), 9), spread([(tree, x, 4, s, 0, c) for x, s, c in ((1.5, .9, '#ff9f6a'), (5, 1., '#ffc27a'), (8.6, .85, '#ff8f6a'), (12, 1., '#ffb36a'), (14.6, .8, '#ff9f6a'))]))
    return ('#8fb8ea', '#ffdcb8'), near, far, dict(sun='#ffdba0', power=3.3, sky='#dcdcff', ground='#ffc890', amb=.75)


def stump(): lathe([(.44, 0), (.34, .16), (.32, .42), (.001, .43)], WOOD('#9a6240'), wave=lambda a, v: 1 + .06 * math.cos(a * 5)); cyl((0, 0, .4), .29, .04, M('#f0cf9a', rough=.8, coat=0)); [ring((0, 0, .445), r, .008, M('#c99a62')) for r in (.1, .19)]
def leafs(): [ball((math.cos(i * 2.4) * .12 * i ** .6, math.sin(i * 2.4) * .1 * i ** .6, .03 + (i % 3) * .01), (.1, .06, .02), M(('#ff7a3f', '#ffb03a', '#e04c3a')[i % 3]), (0, 0, i * 1.3), seg=10) for i in range(9)]


@land
def m12():  # 星夜谷
    near = lambda: (ground('#6f74b8', '#a9a2dc', '#565aa0', .35), spread(row([(pine, ('#5a86c0', 1), 1.45), (crystal, ('#9fd8ff',), 1.9), (pine, ('#6a78c8', 1), 1.65), (crystal, ('#d7a5ff',), 1.6)], 9, 3.7, (.9, 1.15), 4) + row([(shroom, ('#7fe0ff', 1, 1), 1.5), (rock, ('#7f83c0', (1.2, .9, .8), 1)), (crystal, ('#ffb8e6', 3), .9), (shroom, ('#ffc0f0', 1, 1), 1.2)], 9, 1.85, (.8, 1.05), 5, dy=.2) + row([(shroom, ('#a8f0ff', 1, 1), .9), (tuft, ('#7f8ad6', 6, .36), 1.1), (rock, ('#7f83c0', (1, .8, .5), 1)), (crystal, ('#9fd8ff', 3), .5)], 12, -4.5, (.8, 1.2), 8, .4, .7)))
    far = lambda: (hills(('#5a5cae', '#6f70c4'), 3), spread(peaks(((2.4, 1.4, 3.1), (6.8, 1.1, 2.6), (10.8, 1.6, 3.2), (14.6, 1.1, 2.5)), '#5a62b8')))
    return ('#232456', '#7a62b8'), near, far, dict(sun='#b9c8ff', power=2.4, sky='#8f9cff', ground='#b48cff', amb=.85)


LN = ['雪原', '花灯镇', '竹林', '花田', '云海', '荷塘', '海边', '高山牧场', '果园', '稻田', '枫林', '星夜谷']


def render(i, O, which=('near', 'far'), samples=32):
    sky, near, far, lit = G[f'm{i}']()
    for k in which:
        studio(samples); sunlit(**lit)
        with part('land'): (near if k == 'near' else far)()
        # 近处：脚下那条线在图的 540 像素处；远处：山脚在 572 像素处
        W, H = int(L * PX), 760 if k == 'near' else 600
        shot(f'{O}/land{i}{k}.png', PX, (W, H), (0, 540 / 760 if k == 'near' else 572 / 600), FT)


if __name__ == '__main__':
    import sys, time
    for i in map(int, sys.argv[2].split(',')):
        t = time.time(); render(i, sys.argv[1], samples=int(sys.argv[3]) if len(sys.argv) > 3 else 12); print(i, round(time.time() - t, 1))
