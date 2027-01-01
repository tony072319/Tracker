"""小岛的底座，四季各一张。房子另外画，摆在 SPOT 这些位置上。魔王的老巢在岛的上方，海里。"""
from town import *
from props import *

W, Ht, CX, CY = 16., 19., 8., 8.9  # 原点（自己的家旁边）在画里的位置：从左、从上
K = math.sin(math.radians(TILT))
# 画面上的位置（右、上），单位和房子一样。顺序：六类事绕一圈
SPOT = {'p0': (-4.75, 3.9), 'p1': (4.75, 3.9), 'p2': (4.95, -.15), 'p4': (4.55, -4.3), 'p3': (-4.55, -4.3), 'p5': (-4.95, -.15), 'home': (0, -.35), 'show': (0, 5.5), 'shop': (0, -5.0), 'lair': (0, 10.3)}
ON = lambda x, y: (x, y / K)


RX, RY = 7.05, 6.9


def inside(x, y, m=1.): return abs(x / RX) ** 3.5 + abs(y / RY) ** 3.5 < m


def shape(k=1., dx=0., seed=0., n=56, rx=RX, ry=(RY, RY)):
    """岛的轮廓，四角圆圆的，边上有点起伏"""
    P = []
    for i in range(n):
        a = i * 2 * PI / n; c, s = math.cos(a), math.sin(a); e = .56
        x, y = math.copysign(abs(c) ** e, c) * rx, math.copysign(abs(s) ** e, s) * (ry[0] if s > 0 else ry[1])
        w = 1 + .022 * math.sin(a * 5 + seed) + .016 * math.cos(a * 8 - seed)
        P.append(((x * w) * k + math.copysign(dx, x) * abs(c), ((y * w) * k + math.copysign(dx * .6, y) * abs(s)) / K))
    return P


def ribbon(P, w, z, mat, closed=False, wob=.05):
    Q = [Vector((*p, 0)) for p in spline(P, 10, closed)]; n = len(Q); v = []
    for i, q in enumerate(Q):
        t = (Q[(i + 1) % n] - Q[i - 1]) if closed else Q[min(i + 1, n - 1)] - Q[max(i - 1, 0)]; t.normalize(); s = Vector((-t.y, t.x, 0)); k = w * (1 + wob * math.sin(i * 1.7))
        k *= math.hypot(s.x, s.y); v += [q + s * k + Vector((0, 0, z)), q - s * k + Vector((0, 0, z))]
    return mesh(v, [(2 * i, 2 * i + 1, (2 * i + 3) % (2 * n), (2 * i + 2) % (2 * n)) for i in range(n if closed else n - 1)], mat)


SE = [  # 春 夏 秋 冬：草、草的深处、路、岸、树的颜色、花
    dict(g='#8fd06a', g2='#6cb655', road='#f0d9a8', edge='#c9a877', cliff='#b98a66', tree=('#ffb3cb', '#ffc9d8', '#7fce6a'), fl=('#ff8fb0', '#ffffff', '#ffd24a'), sun='#fff2d8', power=3.1),
    dict(g='#74c25a', g2='#55a548', road='#f2dba6', edge='#c8a36c', cliff='#b5825c', tree=('#4fae5c', '#62bf5a', '#3f9f6a'), fl=('#ffd24a', '#ff6f61', '#ffffff'), sun='#fff2cc', power=3.3),
    dict(g='#d9a95a', g2='#bf8646', road='#f2dcae', edge='#b98a5c', cliff='#a8704f', tree=('#ff7f3f', '#ffb03f', '#e2543c'), fl=('#ff9f4a', '#fff0c0', '#e0605a'), sun='#ffe2b0', power=3.1),
    dict(g='#e6effb', g2='#c4d5f0', road='#d8c8b8', edge='#a8a0b8', cliff='#8f86a8', tree=('#5aa896', '#4a97a0', '#69b3a2'), fl=('#ffffff', '#cfe2ff', '#ffffff'), sun='#fff0e0', power=2.5)]


def isle(se):
    o = SE[se]; cold = se == 3; G_ = M(o['g'], rough=.9, coat=0, grad=0, bump=.25, scale=.7)
    plate(shape(1., .62), M('#8ce8ee', rough=.5, coat=0, grad=0, emit=.25), .06, .01, (0, 0, -1.62), (0, 0, 0), soft=True)
    plate(shape(1., .3, 1.), M('#ffffff', rough=.6, coat=0, grad=0, emit=.4), .08, .02, (0, 0, -1.58), (0, 0, 0), soft=True)
    plate(shape(1., .12), M('#f6dca8' if not cold else '#eaf1fb', rough=.95, coat=0, grad=0, bump=.3, scale=2), .5, .18, (0, 0, -1.45), (0, 0, 0), soft=True)
    plate(shape(.965, 0), M(o['cliff'], rough=.9, coat=0, bump=.5, scale=1.6, lo=deep(o['cliff'], .5), hi=glow(o['cliff'], .2)), 1.25, .2, (0, 0, -.78), (0, 0, 0), soft=True)
    plate(shape(.985, 0), M(o['g2'], rough=.9, coat=0, grad=0, bump=.3, scale=1.2), .5, .22, (0, 0, -.3), (0, 0, 0), soft=True)
    plate(shape(.955, -.05), G_, .32, .12, (0, 0, -.13), (0, 0, 0), soft=True)
    R = random.Random(8)  # 草地深深浅浅
    for i in range(60):
        x, y, q = R.uniform(-6, 6), R.uniform(-6, 6), R.uniform(.5, 1.6)
        if not inside(abs(x) + q, abs(y) + q * .8, .9): continue
        a0 = R.uniform(0, 6); mesh([(x + math.cos(a) * q * (1 + .1 * math.sin(a * 3 + a0)), y / K + math.sin(a) * q * 1.45 * (1 + .1 * math.sin(a * 2 + a0)), .034 + i * .00012) for a in np.linspace(0, 2 * PI, 41)[:-1]], [tuple(range(40))], M(mix(o['g'], '#fffbe0' if i % 2 else o['g2'], .16 if i % 2 else .3), rough=.9, coat=0, grad=0), smooth=False)
    E, D = M(o['edge'], rough=.95, coat=0, grad=0), M(o['road'], rough=.95, coat=0, grad=0, bump=.25, scale=2.5)
    ringP = [ON(*q) for q in ((0, 4.2), (4.2, 3.2), (4.75, -.5), (3.7, -4.7), (0, -5.9), (-3.7, -4.7), (-4.75, -.5), (-4.2, 3.2))]
    spokes = [[ON(0, -.6), ON(0, 2.), ON(0, 4.4)], [ON(0, -.6), ON(0, -3.4), ON(0, -5.8)], [ON(0, -.7), ON(2.4, -1.1), ON(4.8, -.9)], [ON(0, -.7), ON(-2.4, -1.1), ON(-4.8, -.9)]]
    for w, z, m in ((.58, .045, E), (.44, .062, D)):
        ribbon(ringP, w, z, m, True); [ribbon(P, w * .92, z + .003 + .002 * i, m) for i, P in enumerate(spokes)]
    for q, z, m in ((2.3, .056, E), (2.14, .078, D)): plate([(math.cos(a) * q, -.35 / K + math.sin(a) * q * 1.1) for a in np.linspace(0, 2 * PI, 65)[:-1]], m, .01, .004, (0, 0, z), (0, 0, 0))
    for i in range(26):  # 家门口的石板铺成一圈
        a = i * 2 * PI / 26; ball((math.cos(a) * 1.93, -.35 / K + math.sin(a) * 2.12, .085), (.17, .15, .02), M(mix(o['road'], o['edge'], .35 + .2 * (i % 2)), rough=.9, coat=0, grad=0), (0, 0, a), seg=14)
    for i in range(70):  # 路上的石板
        P = spline(ringP, 10, True); q = P[(i * 7 + R.randrange(4)) % len(P)]; ball((q[0] + R.uniform(-.28, .28), q[1] + R.uniform(-.3, .3), .07), (R.uniform(.1, .2), R.uniform(.12, .22), .02), M(mix(o['road'], o['edge'], R.uniform(.25, .6)), rough=.9, coat=0, grad=0), seg=14)
    tr = lambda i, x, y, s: at(pine, *ON(x, y), s, 0, o['tree'][i % 3], 1) if cold else at(tree, *ON(x, y), s, R.uniform(-3, 3), o['tree'][i % 3], 1.0)
    for i, (x, y, s) in enumerate(((-2.5, 5.0, .8), (2.45, 5.1, .84), (-5.5, 4.95, .7), (5.5, 5.0, .72), (-2.35, 2.35, .72), (1.75, 2.75, .62), (-6.35, 2.0, .66), (6.4, 1.95, .66), (-2.55, -2.75, .72), (2.5, -2.7, .76), (-6.45, -2.35, .68), (6.45, -2.4, .68), (-2.3, -6.05, .62), (2.35, -6.1, .64), (-3.5, 5.75, .62), (3.4, 5.8, .6), (-1.75, 6.25, .5), (1.7, 6.3, .52))): tr(i, x, y, s)
    for i in range(90):  # 花花草草
        x, y = R.uniform(-6.4, 6.4), R.uniform(-6.3, 6.1)
        if min(math.hypot(x - a, (y - b) * 1.5) for a, b in SPOT.values()) < 2.3 or not inside(x, y, .8) or min(math.hypot(x - q[0], (y - q[1] * K) * 1.5) for P in (spline(ringP, 10, True), *[spline(P, 10) for P in spokes]) for q in P) < .8: continue
        at(*((tuft, *ON(x, y), R.uniform(.7, 1.1), 0, o['g2'], 6, .36) if i % 3 == 0 else (flower, *ON(x, y), R.uniform(.9, 1.35), 0, o['fl'][i % 3]) if not cold or i % 2 else (rock, *ON(x, y), .55, 0, '#9aa6c8', (1, .8, .6), 1)))
    # 小池塘，旁边一座木桥
    px, py = ON(2.55, 1.55); ball((px, py, .02), (.98, 1.2, .06), M(o['edge'], rough=.9, coat=0, grad=0), seg=40); ball((px, py, .05), (.84, 1.05, .05), M('#62cfe8' if not cold else '#cfeaff', rough=.06, coat=1, grad=0), seg=40)
    if not cold: at(pad_, px - .3, py - .3, .55); at(lotus, px + .25, py + .3, .8)
    else: at(snowman, px - 1.35, py + .6, .7)
    for x, y, s in ((-2.9, 4.0, .5), (6.05, -5.35, .75), (-6.0, -5.45, .8), (-2.75, 1.35, .7)): at(rock, *ON(x, y), s, 0, '#b4aec0', (1.2, .9, .8), cold)
    for x, y in ((-1.55, 3.15), (1.55, 3.15), (-1.5, -3.2), (1.5, -3.2)):  # 路灯
        q = ON(x, y); tube([(*q, 0), (*q, 1.15)], .05, IRON(), soft=False); ball((*q, 1.28), .17, M('#ffe9a0', emit=1.1, lo='#ffc24a')); cap((*q, 1.34), (.2, .2, .12), IRON(), cut=0)
    if se == 1: [at(palm, *ON(x, y), .72, R.uniform(-1, 1)) for x, y in ((-6.5, 3.2), (6.55, -3.6))]
    if se == 2: [at(pumpkin, *ON(x, y), .8) for x, y in ((-2.75, -1.95), (2.9, -2.0), (-1.9, 3.5))]; [at(leafs_, *ON(x, y), 1.3) for x, y in ((-3, 3), (3.2, 2.9), (-1.2, -4.6), (5.9, .9), (-5.8, 1.0))]
    # 岸边：码头、礁石、救生圈
    for i in range(7): box((1.4, (-6.95 - i * .2) / K + .2, -.82), (1.0, .3, .1), WOOD('#c98a55' if i % 2 else '#d99a62'), .02)
    for i in (1, 6): [cyl((1.4 + q * .5, (-6.95 - i * .2) / K + .1, -1.6), .07, 1.0, WOOD('#a5633a')) for q in (-1, 1)]
    group(boat, loc=(2.75, -7.95 / K, -1.5), rot=(0, 0, -.5), s=.9)
    for x, y, s in ((-7.35, -3.6, .8), (7.35, 2.4, .7), (4.6, -7.75, .9), (-3.6, -7.9, .6), (-7.3, 3.7, .6)): group(rock, '#9a92a8', (1.3, 1, .9), cold, loc=(*ON(x, y), -1.5), s=s)


def boat():
    w = WOOD('#c9703f'); v = []
    for k, z in ((.55, 0), (1, .5)):
        v += [(math.sin(a) * .42 * k * (1 - .35 * max(0, -math.cos(a))), -math.cos(a) * 1.0 * k, z) for a in np.linspace(0, 2 * PI, 33)[:-1]]
    mesh(v, [(i, (i + 1) % 32, 32 + (i + 1) % 32, 32 + i) for i in range(32)] + [tuple(range(32))[::-1]], w).modifiers.new('s', 'SOLIDIFY').thickness = .08
    tube([v[32 + i] for i in range(32)], .05, WOOD('#8a4a35'), soft=False, closed=True); box((0, .1, .36), (.72, .22, .06), WOOD('#e0a868'), .02); tube([(0, -.2, .2), (0, -.2, 1.9)], .045, WOOD('#8a4a35'), soft=False)
    plate([(.06, .55), (.95, .6), (.06, 1.85)], M('#fffaf0', rough=.8, coat=0), .05, .01, (0, -.2, 0), (PI / 2, 0, .6)); plate([(-.06, .6), (-.6, .62), (-.06, 1.6)], M('#ff8a6a', rough=.8, coat=0), .05, .01, (0, -.2, 0), (PI / 2, 0, .6))


def leafs_():
    from lands import leafs
    leafs()


def render(se, path, samples=12, px=96):
    studio(samples); o = SE[se]; sunlit(o['sun'], o['power'], '#d6e6ff', '#ffe6c8', .78)
    with part('i'): isle(se)
    shot(path, px, (int(W * px), int(Ht * px)), (CX / W, CY / Ht), TILT)


if __name__ == '__main__':
    import sys, time
    for se in map(int, sys.argv[2].split(',')): t = time.time(); render(se, f'{sys.argv[1]}/isle{se}.png', int(sys.argv[3]), int(sys.argv[4])); print(se, round(time.time() - t, 1), flush=True)
