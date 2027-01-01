"""八只伙伴，每只三个样子：坏毛病 → 好习惯 → 神兽。"""
from bits import *
from kings import crown, BONE

FM = lambda c, lo=None, hi=None: M(c, rough=.58, sss=.12, coat=.1, lo=lo or deep(c, .36), hi=hi or glow(c, .34))
SETS = ('ok', 'shut', 'happy')


def feet(x, m, r=(.17, .22, .1), y=-.05):
    for s in (-1, 1): ball((s * x, y, r[2]), r, m)


def cheeks(sf, g, v, r=.1, c='#ff8a90'): blush(sf, g, v, r, c)


# ── 0 鸽子 ──────────────────────────────
def bird(c, neck, belly, wingc, beak='#ffb03c'):
    m = FM(c)
    lathe([(.001, .16), (.46, .2), (.66, .5), (.6, .9), (.47, 1.16), (.46, 1.42), (.34, 1.72), (.001, 1.84)], m, squash=(1, .94))
    if neck: lathe([(.5, 1.0), (.55, 1.05), (.5, 1.15), (.47, 1.19), (.44, 1.18)], M(neck, rough=.3, coat=.6), squash=(1, .95))
    ball((0, -.24, .62), (.42, .42, .4), FM(belly))
    for s in (-1, 1):
        for i in range(3): feather((s * (.6 - i * .03), .02 + i * .05, 1.02 - i * .06), .74 - i * .1, .17, FM(wingc if i % 2 == 0 else mix(wingc, '#ffffff', .25)), Matrix.Rotation(s * (PI - .28 - i * .26), 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix())
        tube([(s * .2, 0, .24), (s * .22, -.02, .05)], .045, M('#ff8f5a'), soft=False)
        for a in (-.5, 0, .5): tube([(s * .22, -.02, .045), (s * .22 + math.sin(a) * .2, -.02 - math.cos(a) * .2, .035)], [.045, .03], M('#ff8f5a'), soft=False)
    sf = Round((0, 0, 1.4), (.5, .47, .5))
    lathe([(.13, 0), (.1, .12), (.003, .26)], M(beak, rough=.3, coat=.5), sf.at(0, -.1)[0] + Vector((0, .04, 0)), (PI / 2 + .15, 0, 0), 20, squash=(1, .7))
    eyes(sf, .25, .04, .15, sets=SETS); cheeks(sf, .38, -.13)
    return m, sf


def p00():
    with part('body'):
        m, _ = bird('#a9bce8', '#6fcfae', '#eef3ff', '#8499d8')
        for a in (-.35, .1, .5): feather((0, .05, 1.76), .34, .07, m, Matrix.Rotation(a, 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix())
        for a in (-.3, 0, .3): feather((a * .4, .42, .5), .7, .14, FM('#7f93cc'), Matrix.Rotation(a, 3, 'Y') @ Euler((-.25, 0, 0)).to_matrix())


def p01():
    with part('body'):
        bird('#ffffff', None, '#ffffff', '#d6e6ff')
        for a in (-.3, 0, .3): feather((a * .4, .42, .5), .7, .14, FM('#e6efff'), Matrix.Rotation(a, 3, 'Y') @ Euler((-.25, 0, 0)).to_matrix())
        t = M('#2fa39a', rough=.6, coat=.1); lathe([(.46, 0), (.52, .12), (.56, .26), (.3, .36), (.001, .37)], t, (0, .02, 1.68), (-.1, 0, 0)); ring((0, .02, 1.7), .47, .05, M('#1f7a78'), (-.1, 0, 0)); ball((0, -.42, 1.66), (.34, .22, .05), M('#1f7a78', coat=.7), (.15, 0, 0)); star((0, -.49, 1.86), .12, GOLD())
        box((.06, -.62, .78), (.66, .08, .44), M('#fff8e6', rough=.8, coat=0), .03, (-.12, 0, .05)); tube([(-.26, -.68, .97), (.06, -.7, .77), (.38, -.65, .97)], .014, M('#d9b98a'), soft=False); heart((.06, -.7, .77), .1, M('#ff5b52'))


def p02():
    with part('body'):
        R1, O, Y = FM('#ff5b3f', '#b81f3a', '#ff9a4a'), FM('#ff9a35', '#e0522a', '#ffd05c'), FM('#ffd24a', '#f0922c', '#fff0a0')
        for i in range(9):
            a = (i - 4) * .3; L = 2.3 - abs(i - 4) * .12; R = Matrix.Rotation(a, 3, 'Y') @ Euler((PI / 2 - .18, 0, 0)).to_matrix(); feather((0, .5, .55), L, .24, (O, R1)[i % 2], R)
            q = Vector((0, .43, .55)) + R @ Vector((0, L * .84, .02)); ball(q, (.15, .06, .19), M('#2fb3a3', coat=.7), R @ Euler((-PI / 2, 0, 0)).to_matrix()); ball(q + Vector((0, -.05, 0)), (.07, .05, .09), M('#ffe27a', emit=.4), R @ Euler((-PI / 2, 0, 0)).to_matrix())
        bird('#ff7448', '#ffcf3f', '#fff0c0', '#ff9a35', '#ffcf3f'); [wing((s * .5, .12, 1.1), s, 1.15, [R1, O, Y], 5, w=.2, up=.1) for s in (-1, 1)]
        for a in (-.55, 0, .55): feather((a * .1, .02, 1.74), .62 - abs(a) * .2, .1, Y if a else R1, Matrix.Rotation(a, 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix())


# ── 1 鱼 ──────────────────────────────
def fishy(c, fin, belly, spots=None):
    m, f = FM(c), M(fin, rough=.4, coat=.4, sss=.2)
    ball((0, .05, .82), (.62, .7, .58), m); ball((0, -.12, .66), (.5, .58, .42), FM(belly))
    for s, a in ((-1, .55), (1, .55), (0, 0)): feather((0, .62, .86), .85, .24, f, Matrix.Rotation(s * a, 3, 'Y') @ Euler((.75, 0, 0)).to_matrix())
    for i, (y, h) in enumerate(((-.1, .42), (.18, .5), (.44, .36))): feather((0, y, 1.28 - i * .06), h, .13, f, Matrix.Rotation(PI / 2, 3, 'Z') @ Euler((PI / 2, 0, .35)).to_matrix())
    for s in (-1, 1): feather((s * .52, -.1, .72), .5, .15, f, Matrix.Rotation(s * 2.0, 3, 'Y') @ Euler((PI / 2 - .3, 0, 0)).to_matrix())
    feet(.24, f, (.16, .24, .09), -.08); [tube([(s * .22, 0, .4), (s * .24, -.03, .1)], .085, f, soft=False) for s in (-1, 1)]
    sf = Round((0, .05, .82), (.63, .71, .59))
    if spots:
        for u, v, r in spots: disc(sf, u, v, r, FM('#ff8a35', '#e8571f'), up=-.03, thick=.2)
    ring(sf.at(0, -.2)[0] + Vector((0, .02, 0)), .1, .05, M('#ff8f98', rough=.3, coat=.5), (PI / 2 + .25, 0, 0), (1.35, 1)); eyes(sf, .3, .06, .165, sets=SETS); cheeks(sf, .46, -.14)
    return sf


def p10():
    with part('body'):
        fishy('#63b6f2', '#ffd24a', '#e6f6ff')
        for s in (-1, 1): [tube([(s * .58, y, z + .08), (s * .615, y - .06, z), (s * .58, y, z - .08)], .018, M('#3a8fd0')) for y, z in ((.2, .95), (.38, .82), (.2, .7))]


def p11():
    with part('body'):
        fishy('#fffaf2', '#ff9a4a', '#ffffff', ((.1, .42, (.3, .2)), (-.75, .12, (.26, .2)), (.78, .02, (.2, .26)), (-.05, .85, (.24, .2)), (1.1, .3, .2)))
        for s in (-1, 1): tube([(s * .2, -.6, .62), (s * .5, -.72, .6), (s * .66, -.66, .74)], [.03, .026, .006], M('#ff9a4a'))


def p12():
    with part('body'):
        m, y, g = FM('#35c2a2', '#127a80', '#9af5cf'), FM('#ffeeb8', '#f0b95e'), M('#ffb23f', rough=.5, sss=.2, lo='#ef6a2f')
        tube([(0, .3, .5), (.5, .75, .35), (1.0, .7, .6), (1.15, .5, 1.1)], [.34, .28, .18, .08], m); [feather((1.15, .5, 1.1), .42, .12, g, Matrix.Rotation(a, 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix()) for a in (-.5, .1, .7)]
        lathe([(.001, .1), (.42, .14), (.52, .42), (.42, .8), (.3, 1.0), (.001, 1.05)], m); ball((0, -.2, .5), (.34, .36, .38), y); [line(Round((0, -.2, .5), (.345, .365, .385)), [(-.2, z), (0, z - .03), (.2, z)], .014, '#e0a04a') for z in (.14, 0, -.14)]
        feet(.27, m, (.18, .26, .12), -.1)
        for s in (-1, 1): tube([(s * .4, -.05, .8), (s * .6, -.25, .66), (s * .5, -.48, .72)], [.12, .11, .1], m); ball((s * .48, -.5, .73), .12, m)
        H = Vector((0, -.03, 1.42)); ball(H, (.58, .54, .5), m); blend([ball(H + Vector((0, -.4, -.14)), (.4, .34, .24), m), ball(H + Vector((-.14, -.68, -.02)), (.1, .09, .08), m), ball(H + Vector((.14, -.68, -.02)), (.1, .09, .08), m)], m, .025, 4)
        for s in (-1, 1):
            horn([H + Vector(q) for q in ((s * .24, .08, .4), (s * .4, .16, .72), (s * .42, .2, 1.05))], .09, GOLD()); horn([H + Vector(q) for q in ((s * .38, .15, .68), (s * .58, .12, .82), (s * .66, .1, .98))], .06, GOLD())
            tube([H + Vector((s * .28, -.66, -.1)), H + Vector((s * .62, -.66, .02)), H + Vector((s * .84, -.55, -.16)), H + Vector((s * 1.02, -.52, 0))], [.032, .03, .024, .006], M('#ffcf3f'))
            for i in range(3): feather(H + Vector((s * .5, .16, .16 - i * .24)), .4, .12, g, Matrix.Rotation(s * (1. + i * .45), 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix())
        ball((0, -.62, .74), .2, M('#d8fff6', rough=.05, coat=1, emit=.35, lo='#6fd8e6'))
        sf = Round(H, (.59, .55, .51)); eyes(sf, .27, .1, .14, sets=SETS); cheeks(sf, .42, -.08); mouth(Flat(H + Vector((0, -.74, -.2)), (0, -1, -.1)), 0, 0, .15, sets=SETS)


# ── 2 云 ──────────────────────────────
def cloud(c, lo, z=.0):
    m = M(c, rough=.7, sss=.3, coat=.05, lo=lo, hi='#ffffff' if c != '#ffd45c' else '#fff2a8')
    P = [(0, 0, .55, .56), (-.55, .05, .42, .4), (.58, .05, .44, .42), (-.28, .1, .9, .4), (.26, .12, .92, .42), (.0, -.2, .4, .42), (-.85, .1, .3, .24), (.9, .1, .3, .24)]
    blend([ball((x, y, w + z), r, m, seg=22) for x, y, w, r in P], m, .035, 5); return m


def curl(x, z, r, c, s=1, y=-.5):
    tube([(x + s * math.cos(a) * r * (1 - a / 9), y, z + math.sin(a) * r * (1 - a / 9)) for a in np.linspace(0, 7.4, 24)], [.05, .05, .02], M(c, rough=.5), soft=False)


def p20():
    with part('body'):
        cloud('#ddd6ff', '#a08fe0'); n = M('#6f7ee6', rough=.75, coat=0, lo='#3a3f9c'); lathe([(.42, 0), (.38, .2), (.24, .44), (.14, .6)], n, (.22, .05, 1.12), (0, .3, 0)); tube([(.4, .05, 1.62), (.62, .03, 1.8), (.92, 0, 1.66), (1.04, 0, 1.36)], [.16, .13, .09, .05], n); ball((1.05, 0, 1.28), .11, M('#fffbe8', rough=.8)); ring((.2, .05, 1.12), .42, .075, M('#fffbe8', rough=.8), (0, .3, 0)); star((.2, -.3, 1.34), .08, GOLD())
        sf = Round((0, -.05, .58), (.66, .56, .6), .03); eyes(sf, .24, .02, .14, sets=SETS); cheeks(sf, .42, -.14); mouth(Round((0, -.05, .58), (.66, .56, .6), .055), 0, -.17, .13, sets=SETS)


def p21():
    with part('body'):
        ball((.42, .42, 1.12), .5, M('#ffd23f', rough=.4, emit=.35, lo='#ff9a2f')); [lathe([(.1, 0), (.003, .28)], M('#ffc02f', emit=.35), (.42 + math.cos(a) * .56, .42, 1.12 + math.sin(a) * .56), (0, PI / 2 - a, 0), 14, soft=False) for a in np.linspace(-.5, 3.3, 9)]
        cloud('#ffffff', '#ffc2d2'); curl(-.55, .34, .2, '#ff9fb6', 1, -.4); curl(.62, .36, .2, '#ff9fb6', -1, -.42); curl(.2, 1.06, .16, '#ff9fb6', 1, -.32)
        sf = Round((0, -.05, .58), (.66, .56, .6)); eyes(sf, .22, .06, .14, sets=SETS); cheeks(sf, .4, -.1); mouth(Round((0, -.05, .58), (.66, .56, .6), .05), 0, -.13, .14, sets=SETS)


def p22():
    with part('body'):
        cloud('#ffd45c', '#ef8f2c', .25); [curl(x, z + .25, r, '#e07a22', s, y) for x, z, r, s, y in ((-.6, .32, .22, 1, -.38), (.66, .34, .22, -1, -.4), (.3, 1.05, .18, 1, -.3))]
        for i, (x, z, L, w) in enumerate(((-1.35, .5, .7, .1), (-1.2, .82, .5, .08), (-1.25, .24, .55, .08))): tube([(x + L, .2, z), (x, .3, z + .02), (x - L * .5, .3, z + .1)], [w, w * .9, .005], M('#ffe9a0', emit=.2))
        ring((0, .02, 1.08), .54, .06, M('#ff4f43', rough=.6), (.16, 0, 0), (1, .82)); [tube([(-.45, .3, 1.08), (-.8, .36, 1.2 + k), (-1.15, .36, 1.02 + k), (-1.45, .36, 1.16 + k)], [.05, .09, .1, .09], M('#ff4f43', rough=.6), flat=.3, up=(0, 0, 1)) for k in (0, -.2)]
        lathe([(.001, 0), (.12, 0), (.13, .03), (.001, .05)], GOLD(), (0, -.5, 1.02), (PI / 2 - .1, 0, 0), soft=False)
        sf = Round((0, -.05, .83), (.66, .56, .6)); eyes(sf, .24, .03, .15, sets=SETS, brow='#a8531f'); cheeks(sf, .42, -.14); mouth(Round((0, -.05, .83), (.66, .56, .6), .055), 0, -.16, .15, sets=SETS)


# ── 3 蘑菇 ──────────────────────────────
def stemface(z=0., s=1., y=0.):
    sf = Round((0, y, z + .42 * s), (.42 * s, .4 * s, .46 * s)); eyes(sf, .17 * s, .0, .11 * s, sets=SETS); cheeks(sf, .29 * s, -.1 * s, .075 * s); mouth(Round((0, y, z + .42 * s), (.42 * s, .4 * s, .46 * s), .035 * s), 0, -.13 * s, .12 * s, sets=SETS); return sf


def mcap(c='#ff6457', z=0., s=1., y=0., lo='#c0284a'):
    lathe([(.3 * s, .62 * s), (.74 * s, .56 * s), (.86 * s, .68 * s), (.78 * s, .98 * s), (.5 * s, 1.26 * s), (.001, 1.38 * s)], M(c, rough=.28, coat=.7, sss=.15, lo=lo), (0, y, z)); lathe([(.001, .56 * s), (.6 * s, .58 * s), (.74 * s, .585 * s)], M('#ffe6cc', rough=.8), (0, y, z), wave=lambda a, v: 1)
    sf = Round((0, y, z + .72 * s), (.82 * s, .82 * s, .62 * s))
    for u, v, r in ((-.3, .2, .14), (.32, .32, .17), (.0, .62, .13), (-.75, .32, .12), (.85, .16, .12), (-.35, .85, .1), (.6, .75, .11)): disc(sf, u * s, v * s, r * s, M('#fff8ec', rough=.4, coat=.4), up=.0, thick=.35)


def p30():
    with part('body'):
        lathe([(.001, .08), (.36, .1), (.42, .3), (.36, .6), (.3, .72)], FM('#fff0d8', '#eebf95')); feet(.2, FM('#f0cda4')); mcap(); stemface()
        for s in (-1, 1): tube([(s * .36, 0, .45), (s * .52, -.08, .36), (s * .5, -.18, .28)], [.08, .08, .085], FM('#fff0d8', '#eebf95'))


def p31():
    with part('body'):
        b, k = FM('#d8965a', '#8d4a34'), M('#6b3a30', rough=.6)  # 马上菇：骑着小马
        lathe([(.001, -.62), (.3, -.56), (.4, -.2), (.4, .3), (.3, .6), (.001, .66)], b, (0, .1, .72), (PI / 2, 0, 0)); [tube([(x, y, .55), (x * 1.05, y - .02, .1)], [.13, .11], b, soft=False) for x in (-.24, .24) for y in (-.28, .5)]; [cyl((x * 1.05, y - .02, 0), .13, .14, k, bev=.03) for x in (-.24, .24) for y in (-.28, .5)]
        tube([(0, -.16, .74), (.13, -.56, .98), (.27, -.74, 1.12)], [.27, .22, .2], b); H = Vector((.3, -.84, 1.17)); blend([ball(H, (.27, .3, .27), b), ball(H + Vector((0, -.26, -.12)), (.2, .22, .18), b)], b, .025, 4); ball(H + Vector((0, -.38, -.15)), (.18, .13, .14), FM('#ffe2c0')); [feather(H + Vector((0, .1 + i * .13, .22 - i * .2)), .34, .11, k, Matrix.Rotation(PI / 2, 3, 'Z') @ Euler((PI / 2, 0, -.9)).to_matrix()) for i in range(4)]; [lathe([(.07, 0), (.003, .2)], b, H + Vector((s * .14, .05, .22)), (0, s * .2, 0), 14, soft=False) for s in (-1, 1)]; [ball(H + Vector((s * .2, -.17, .05)), (.035, .035, .05), EYE()) for s in (-1, 1)]
        for a in (-.3, .1, .5): feather((0, .7, .9), .62, .13, k, Matrix.Rotation(a, 3, 'Y') @ Euler((-PI / 2 - .6, 0, 0)).to_matrix())
        lathe([(.001, .0), (.44, .02), (.46, .1), (.3, .14)], M('#ff5b52', rough=.7), (0, .12, 1.02)); lathe([(.001, .0), (.27, .02), (.33, .24), (.28, .5), (.24, .6)], FM('#fff0d8', '#eebf95'), (0, .12, 1.08)); mcap(z=1.0, s=.84, y=.12); stemface(1.02, .84, .12)
        [tube([(s * .28, .02, 1.42), (s * .38, -.25, 1.3), (s * .2, -.52, 1.3)], [.065, .06, .07], FM('#fff0d8', '#eebf95')) for s in (-1, 1)]; tube([(-.2, -.52, 1.3), (.1, -.7, 1.1), (.2, -.52, 1.3)], .02, k)


def p32():
    with part('body'):
        lathe([(.001, .08), (.38, .1), (.46, .34), (.4, .7), (.3, .92)], FM('#fff0d8', '#e8b98a')); feet(.2, FM('#e8c08f'))
        for k, (R, c, z) in enumerate(((1.02, '#c2453a', .92), (.8, '#dd6a3f', 1.06), (.56, '#f09a4a', 1.19), (.3, '#ffcf6a', 1.3))): lathe([(.001, .02), (R * .82, -.06), (R, .02), (R * .9, .15), (R * .5, .22), (.001, .24)], M(c, rough=.22, coat=.9, lo=deep(c, .45)), (0, .03 * k, z), (-.12, 0, 0), wave=lambda a, v, k=k: 1 + .05 * math.sin(a * 5 + k))
        sf = Round((0, 0, .55), (.45, .43, .46)); eyes(sf, .18, .08, .11, sets=SETS); cheeks(sf, .31, -.04, .075)
        W = M('#ffffff', rough=.8, sss=.2, lo='#cfd8f0'); blend([tube([sf.at(x, -.1)[0], sf.at(x * .8, -.35, .1)[0], Vector((x * .4, -.55, -.02 + abs(x)))], [.12, .13, .03], W) for x in (-.2, -.08, .08, .2)], W, .025, 3); [tube([sf.at(s * .02, -.05, .04)[0], sf.at(s * .2, -.09, .06)[0], sf.at(s * .34, -.2, .05)[0]], [.05, .06, .01], W) for s in (-1, 1)]; [tube([sf.at(s * .08, .22, .03)[0], sf.at(s * .28, .24, .04)[0], sf.at(s * .44, .06, .06)[0]], [.04, .045, .008], W) for s in (-1, 1)]
        tube([(.62, -.3, 0), (.6, -.3, 1.2), (.68, -.3, 1.5), (.9, -.3, 1.48), (.86, -.3, 1.28)], [.05, .05, .055, .05, .04], WOOD('#8d5a38')); tube([(.4, 0, .58), (.56, -.2, .62), (.6, -.3, .66)], [.09, .09, .1], FM('#fff0d8', '#e8b98a')); lathe([(.001, 0), (.1, .03), (.05, .16), (.075, .24), (.03, .32)], M('#7fd06a', rough=.3, coat=.6), (.86, -.31, 1.0)); ring((.86, -.31, 1.16), .055, .015, M('#ff5b52'))


# ── 4 虫 ──────────────────────────────
def grub(up=0., shoes=0):
    a, b = FM('#b6e86a', '#5fae3f'), FM('#8fd04f', '#3f8f3a')
    P = [(.0, .98, .3, .27), (.02, .62, .38, .34), (.0, .22, .46 + up * .1, .4)]
    for i, (x, y, z, r) in enumerate(P[::-1]): ball((x, y, z), (r, r * .9, r), (a, b)[i % 2 == 0]); [((ball((s * r * .62, y, .1), (.11, .15, .1), M('#ff9f45', coat=.4))) if not shoes else (ball((s * r * .66, y - .05, .12), (.13, .2, .12), M('#ff5b52', coat=.5)), ball((s * r * .66, y - .05, .035), (.14, .21, .035), WHITE()))) for s in (-1, 1)]
    sf = Round((0, -.18, .92 + up * .12), (.56, .52, .5)); ball(sf.c, sf.r, a)
    for s in (-1, 1): tube([sf.c + Vector((s * .2, 0, .42)), sf.c + Vector((s * .28, -.02, .66)), sf.c + Vector((s * .42, -.06, .76))], .03, b); ball(sf.c + Vector((s * .43, -.07, .78)), .08, M('#ff8fa0', coat=.5))
    eyes(sf, .24, .03, .15, sets=SETS); cheeks(sf, .39, -.13); mouth(sf, 0, -.17, .13, sets=SETS); return sf


def p40():
    with part('body'):
        grub(); feather((0, .02, 1.0), 1.36, .5, M('#4fae74', rough=.5, coat=.2, lo='#2a7a58', hi='#8fdc8f'), (-.42, 0, 0)); tube([(0, .1, .99), (0, .7, .76), (0, 1.3, .48)], .025, M('#b9ec9a'))


def p41():
    with part('body'):
        sf = grub(1., 1); ring(sf.c + Vector((0, 0, .2)), .5, .065, M('#ff5b52', rough=.7), (.12, 0, 0), (1, .94)); [tube([sf.c + Vector((-.1, .48, .2)), sf.c + Vector((-.4, .7, .24 + k)), sf.c + Vector((-.62, .85, .1 + k))], [.05, .09, .08], M('#ff5b52', rough=.7), flat=.3, up=(0, 0, 1)) for k in (0, -.14)]
        drop(sf.c + Vector((.5, -.3, .42)), .08, M('#9fe2ff', rough=.05, coat=1))


def p42():
    with part('body'):
        W1, W2, Y = M('#ff9a4a', rough=.45, sss=.2, coat=.3, lo='#f0567a'), M('#ff7f9f', rough=.45, sss=.2, coat=.3, lo='#c24fa8'), M('#ffe27a', rough=.4, emit=.15)
        for s in (-1, 1):
            up = [(0, 0), (.25, .75), (.85, 1.2), (1.35, 1.0), (1.3, .45), (.7, .05)]; lo = [(0, 0), (.7, .02), (1.1, -.3), (.95, -.8), (.5, -.85), (.15, -.4)]
            R = Euler((PI / 2, 0, s * -.32)).to_matrix(); sh = lambda P, k=1., o=(0, 0): [((o[0] + (x - o[0]) * k) * s, o[1] + (y - o[1]) * k) for x, y in P]
            plate(sh(lo), W2, .08, .03, (s * .1, .26, .98), R, soft=True); plate(sh(up), W1, .08, .03, (s * .1, .2, 1.0), R, soft=True); plate(sh(up, .56, (.8, .66)), Y, .05, .02, (s * .1, .15, 1.0), R, soft=True); [ball(Vector((s * .1, .1, 1.0)) + R @ Vector((s * x, y, .1)), (r, .04, r), M('#fffdf0')) for x, y, r in ((1.08, .9, .1), (1.18, .62, .07), (.82, -.55, .09), (.6, -.62, .06))]
        g = FM('#a8dc62', '#4f9a3f'); [ball((0, y, z), r, (g, FM('#7cc24f', '#3f8f3a'))[i % 2], seg=26) for i, (y, z, r) in enumerate(((.0, .86, .22), (.02, .62, .2), (.03, .42, .17), (.04, .26, .13)))]
        sf = Round((0, -.04, 1.3), (.42, .4, .38)); ball(sf.c, sf.r, FM('#c6f07f', '#6fb84a'))
        for s in (-1, 1): tube([sf.c + Vector((s * .12, 0, .33)), sf.c + Vector((s * .2, -.02, .58)), sf.c + Vector((s * .4, -.04, .66))], .024, M('#5a3a50')); ball(sf.c + Vector((s * .42, -.04, .66)), .06, M('#ff8fa0', coat=.5))
        eyes(sf, .18, .02, .12, sets=SETS); cheeks(sf, .3, -.1, .075); mouth(sf, 0, -.14, .11, sets=SETS)


# ── 5 猴 ──────────────────────────────
def chimp(suit=None):
    m, f = FM('#b9763f', '#6d3a2c'), M('#ffdcb2', rough=.5, sss=.2, coat=.05, lo='#f2ab84')
    tube([(.1, .3, .4), (.6, .6, .35), (.88, .55, .75), (.7, .5, 1.05), (.55, .5, .88)], [.08, .08, .075, .06, .04], m)
    lathe([(.001, .1), (.36, .14), (.44, .4), (.36, .72), (.24, .86), (.001, .9)], suit or m); 
    if not suit: ball((0, -.17, .46), (.28, .3, .3), f)
    feet(.24, f, (.17, .25, .1), -.1); H = Vector((0, 0, 1.32)); ball(H, (.6, .55, .54), m)
    for s in (-1, 1): ball(H + Vector((s * .62, .04, -.02)), (.19, .1, .2), m); ball(H + Vector((s * .64, -.03, -.02)), (.12, .07, .13), f)
    blend([ball(H + Vector((s * .18, -.3, .06)), (.26, .28, .27), f) for s in (-1, 1)] + [ball(H + Vector((0, -.36, -.2)), (.34, .26, .22), f)], f, .025, 5)
    sf = Round(H + Vector((0, -.03, 0)), (.6, .57, .55)); ball(sf.at(0, -.08, .0)[0], (.04, .03, .03), M('#c47a5a')); return m, f, H, sf


def limbs(m, f, L, R): [(tube([(s * .36, 0, .74), P[0], P[1]], [.1, .095, .09], m), ball(P[1], .12, f)) for s, P in ((-1, L), (1, R))]


def p50():
    with part('body'):
        m, f, H, sf = chimp(); limbs(m, f, ((-.62, -.2, .66), (-.5, -.46, .84)), ((.64, -.16, .7), (.66, -.32, .98))); b = M('#58a9f0', rough=.3, coat=.7)
        tube([H + Vector((math.cos(a) * .66, .02, math.sin(a) * .64)) for a in np.linspace(.1, PI - .1, 18)], .06, b, soft=False); [ball(H + Vector((s * .66, 0, -.02)), (.13, .2, .23), b) for s in (-1, 1)]
        box((-.5, -.6, .96), (.3, .06, .5), M('#3d4468', rough=.2, coat=.8), .05, (-.35, 0, .3)); box((-.5, -.635, .97), (.24, .02, .42), M('#9fe6ff', emit=.6, grad=.3), .02, (-.35, 0, .3)); tube([(.62, -.36, .94), (.74, -.42, 1.12), (.96, -.42, 1.26), (1.16, -.4, 1.24)], [.05, .1, .1, .03], M('#ffe04a', rough=.4))
        eyes(sf, .2, .08, .13, sets=SETS); cheeks(sf, .36, -.06, .08); mouth(sf, 0, -.24, .15, sets=SETS)


def p51():
    with part('body'):
        m, f, H, sf = chimp(FM('#6cbf9c', '#2f7a72')); limbs(m, f, ((-.56, -.24, .54), (-.4, -.56, .6)), ((.56, -.24, .54), (.4, -.56, .6)))
        for s in (-1, 1): box((s * .24, -.62, .72), (.5, .06, .56), M('#8f74e8', coat=.4), .03, (-.5, s * -.1, s * -.28)); box((s * .23, -.66, .75), (.44, .05, .5), M('#fffaf0', rough=.8), .02, (-.5, s * -.1, s * -.28)); ring(sf.at(s * .21, .09, .05)[0], .17, .024, GOLD(), facing(sf.at(s * .21, .09)[1]) @ Euler((PI / 2, 0, 0)).to_matrix())
        tube([sf.at(-.05, .11, .06)[0], sf.at(.05, .11, .06)[0]], .02, GOLD(), soft=False); tube([H + Vector((.5, -.1, .16)), H + Vector((.76, .16, .4))], .045, M('#ffcf3f'), soft=False); lathe([(.045, 0), (.003, .1)], M('#ffe3cd'), H + Vector((.5, -.1, .16)), Matrix(((1, 0, 0), (0, 1, 0), (0, 0, 1))) @ Euler((2.2, 0, .8)).to_matrix(), 10, soft=False)
        eyes(sf, .21, .09, .12, sets=SETS); cheeks(sf, .38, -.08, .08); mouth(sf, 0, -.24, .13, sets=SETS)


def p52():
    with part('body'):
        m, f, H, sf = chimp(M('#ffc53a', rough=.3, metal=.5, coat=.5, lo='#c8741a')); limbs(M('#e8453f', rough=.6), f, ((-.64, -.18, .6), (-.46, -.3, .42)), ((.66, -.16, .74), (.72, -.4, .92))); cape(.92, .42, .85, M('#ff4f43', rough=.7, lo='#a01f3a'), .34, 1.5)
        for z in (.34, .52): ring((0, 0, z), .44, .03, M('#b9562a'), squash=(1, 1)); lathe([(.44, .36), (.54, .2), (.5, .16), (.4, .2)], M('#e8453f', rough=.7)); ring((0, 0, .3), .45, .05, M('#e8453f')); ring((0, 0, .84), .28, .085, M('#ff4f43', rough=.7))
        lathe([(.61, 0), (.63, .1), (.6, .2), (.57, .2)], GOLD(), H + Vector((0, 0, .12)), (.1, 0, 0), soft=False); star(H + Vector((0, -.6, .24)), .17, GOLD(), .35); ball(H + Vector((0, -.68, .24)), .055, M('#ff4f4a', coat=1))
        for s in (-1, 1): tube([H + Vector((s * .22, -.1, .46)), H + Vector((s * .34, .0, 1.05)), H + Vector((s * .8, .1, 1.45)), H + Vector((s * 1.35, .1, 1.3))], [.045, .05, .06, .01], M('#ff7a4a' if s < 0 else '#ffb52e', rough=.5)); 
        tube([(.98, -.5, .1), (.62, -.42, 1.12), (.32, -.36, 2.0)], .06, M('#e23f3a', coat=.6), soft=False); [tube([Vector((.98, -.5, .1)).lerp(Vector((.32, -.36, 2.0)), a), Vector((.98, -.5, .1)).lerp(Vector((.32, -.36, 2.0)), b)], .085, GOLD(), soft=False) for a, b in ((0, .1), (.92, 1.02))]
        eyes(sf, .2, .05, .13, sets=SETS, brow='#6d3a2c'); cheeks(sf, .36, -.08, .08); mouth(sf, 0, -.24, .15, sets=SETS)


# ── 6 龟 ──────────────────────────────
def tort(c, shell, rim, lo=None):
    m = FM(c, lo); [ (tube([(s * .4, y, .4), (s * .5, y - .04, .1)], [.18, .17], m, soft=False), ball((s * .51, y - .1, .09), (.2, .24, .1), m)) for s in (-1, 1) for y in (-.2, .56)]; tube([(0, .8, .32), (0, 1.12, .3)], [.12, .02], m, soft=False)
    lathe([(.78, 0), (.82, .16), (.74, .5), (.5, .78), (.001, .9)], shell, (0, .22, .34), squash=(1, 1.02)); lathe([(.001, -.08), (.76, -.06), (.88, .04), (.8, .14), (.7, .15)], rim, (0, .22, .34), squash=(1, 1.02))
    tube([(0, -.42, .5), (0, -.62, .7)], [.26, .26], m, soft=False); sf = Round((0, -.72, .9), (.5, .46, .46)); ball(sf.c, sf.r, m); eyes(sf, .22, .04, .135, sets=SETS); cheeks(sf, .36, -.11, .08); mouth(sf, 0, -.17, .14, sets=SETS); return m, sf


def p60():
    with part('body'):
        k = M('#565c80', rough=.25, metal=.6, coat=.5, lo='#2c3050', hi='#a9b2d8'); m, sf = tort('#9adb68', k, IRON(), '#4a9a4a'); box((-1.08, .1, .62), (.66, .17, .13), WOOD(), .05, (0, .42, .25)); ring((-1.36, .04, .75), .07, .025, STEEL(), (PI / 2, 0, 0)); ball((0, .22, 1.24), (.1, .1, .06), k); tube([sf.c + Vector((-.06, 0, .43)), sf.c + Vector((-.1, -.02, .56))], .03, m); tube([sf.c + Vector((.06, 0, .43)), sf.c + Vector((.12, -.02, .54))], .03, m)


def hexes(col, r=.2):
    sf = Round((0, .22, .42), (.8, .82, .82))
    for a, b in ((0, 1.25), (0, .62), (1.05, .62), (2.1, .62), (3.14, .62), (4.2, .62), (5.25, .62)):
        d = Vector((math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b))); lathe([(.001, 0), (r * .8, 0), (r, -.03), (r, -.07)], M(col, rough=.45, coat=.3), Vector((0, .22, .42)) + Vector((d.x * .86, d.y * .87, d.z * .86)), d.to_track_quat('Z', 'Y').to_matrix(), 6, soft=False)


def p61():
    with part('body'):
        m, sf = tort('#9adb68', FM('#e0a060', '#9a5a3a'), FM('#fff0c8'), '#4a9a4a'); hexes('#c07f45'); b = M('#efc083', rough=.8, coat=0, lo='#c98a50'); box((0, .24, 1.52), (.92, .7, .56), b, .03); box((0, -.12, 1.52), (.2, .03, .57), M('#fff2dc'), .005); box((.06, .24, 2.0), (.56, .5, .42), M('#74bdf5', rough=.6), .03, (0, 0, .15)); box((.06, .24, 2.0), (.1, .52, .44), M('#ffffff'), .01, (0, 0, .15)); [tube([(s * .4, -.16, 1.24), (s * .48, -.1, .9), (s * .5, .0, .6)], .03, M('#b9603f')) for s in (-1, 1)]
        ring(sf.c + Vector((0, 0, .16)), .48, .06, M('#ffffff', rough=.8), (.1, 0, 0), (1, .92)); ball(sf.c + Vector((0, -.47, .2)), (.09, .04, .09), M('#ff5a4d'))


def p62():
    with part('body'):
        m, sf = tort('#5fcfb8', M('#3f51b0', rough=.25, coat=.8, lo='#1f2566', hi='#7f95f0'), GOLD(), '#1f7f8a')
        P = [(.5, .85), (-.2, .8), (.25, .5), (-.45, .42), (0, 1.15), (.75, .4), (1.4, .7)]; S = Round((0, .22, .42), (.86, .88, .86)); Q = [S.at(u, v, .03)[0] for u, v in P]; [star(q, .085, M('#ffe27a', emit=.7), .4) for q in Q]; [tube([Q[a], Q[b]], .014, M('#ffe27a', emit=.6), soft=False) for a, b in ((0, 2), (2, 1), (1, 3), (0, 5), (1, 4))]
        s_ = FM('#7f8cf0', '#3a3f9c'); tube([(.9, .5, .5), (.95, -.1, .62), (.4, -.5, .78) if 0 else (.7, -.3, .98), (.2, .1, 1.3), (-.35, .5, 1.36), (-.3, .8, 1.5), (.2, .7, 1.7), (.42, .3, 2.0), (.35, -.02, 2.28)], [.05, .12, .14, .15, .15, .15, .14, .13, .12], s_); h = Vector((.33, -.16, 2.36)); ball(h, (.22, .25, .19), s_); [ball(h + Vector((s * .1, -.2, .05)), (.035, .03, .05), EYE()) for s in (-1, 1)]; tube([h + Vector((0, -.24, -.06)), h + Vector((-.02, -.38, -.1))], .018, M('#ff5b6a'))
        for s in (-1, 1): horn([sf.c + Vector(q) for q in ((s * .26, .02, .34), (s * .42, .08, .56), (s * .4, .1, .82))], .08, GOLD())


# ── 7 蟹 ──────────────────────────────
def crab(c, lo, z=.0):
    m = M(c, rough=.3, coat=.7, sss=.1, lo=lo, hi=glow(c, .45)); ball((0, 0, .62 + z), (.76, .56, .46), m)
    for s in (-1, 1):
        for i in range(3): tube([(s * (.5 + i * .06), .05 + i * .16, .5 + z), (s * (.88 + i * .06), .02 + i * .2, .5 + z), (s * (.98 + i * .05), -.02 + i * .2, .03)], [.09, .075, .03], m)
    sf = Round((0, 0, .64 + z), (.77, .57, .47)); eyes(sf, .24, .06, .15, sets=SETS); cheeks(sf, .44, -.08, .09, '#ff6a5e'); mouth(sf, 0, -.14, .15, sets=SETS)
    for u, v, r in ((.5, .24, .05), (.62, .16, .035), (-.56, .22, .04)): disc(sf, u, v, r, M(lo, grad=0), thick=.3, up=-.01)
    return m, sf


def claw(p, s, m, roll=0., k=1.):
    def f():
        ball((0, 0, .06), (.2, .16, .16), m)
        for a, L in ((-1, 1), (1, .82)): tube([(a * .1, 0, .1), (a * .27, 0, .34), (a * .1, 0, .66 * L)], [.15, .17, .03], m, flat=.85)
    group(f, loc=p, rot=(0, roll, 0), s=k)


def arm_(s, P, m): tube([(s * .6, -.1, .72), *P], [.1, .09, .09], m)


def bagg(p, c):
    p = Vector(p); box(p, (.46, .26, .5), M(c, rough=.6), .03); [tube([p + Vector((-.11, y, .24)), p + Vector((-.1, y, .42)), p + Vector((.1, y, .42)), p + Vector((.11, y, .24))], .018, M('#fff2dc')) for y in (-.08, .08)]; heart(p + Vector((0, -.15, 0)), .12, WHITE())


def p70():
    with part('body'):
        m, sf = crab('#ff7a58', '#c93545'); [(arm_(s, [(s * .95, -.25, .86), (s * 1.05, -.3, 1.05)], m), claw((s * 1.06, -.3, 1.08), s, m, s * .25), bagg((s * 1.05, -.34, .62), ('#ffcf3f', '#64b8f5')[s > 0])) for s in (-1, 1)]


def p71():
    with part('body'):
        m, sf = crab('#ff9a5a', '#d95a35'); arm_(-1, [(-.95, -.25, .9), (-1.05, -.3, 1.15)], m); claw((-1.05, -.3, 1.18), -1, m, -.15); cyl((-1.02, -.3, 1.72), .24, .08, GOLD(), rot=(PI / 2, 0, 0), bev=.02); arm_(1, [(.95, -.25, .86), (1.05, -.3, 1.0)], m); claw((1.06, -.3, 1.02), 1, m, .3)
        p = M('#ffb9c8', rough=.25, coat=.8, sss=.1, lo='#e8708f'); ball((0, .05, 1.42), (.46, .38, .36), p); [cyl((x, y, 1.02), .09, .16, p) for x in (-.22, .22) for y in (-.12, .2)]; cyl((0, -.32, 1.4), .13, .1, p, rot=(PI / 2, 0, 0), bev=.03); [ball((s * .045, -.43, 1.4), (.02, .015, .035), M('#b03a5e')) for s in (-1, 1)]; [ball((s * .17, -.3, 1.5), (.035, .03, .045), EYE()) for s in (-1, 1)]; [lathe([(.09, 0), (.003, .18)], p, (s * .24, -.05, 1.7), (0, s * .3, 0), 14, soft=False) for s in (-1, 1)]; box((0, .06, 1.77), (.26, .05, .03), M('#8a2f4f'), .01); cyl((0, .06, 1.8), .17, .05, GOLD(), rot=(PI / 2, 0, 0), bev=.015)


def p72():
    with part('body'):
        m, sf = crab('#ff4f4a', '#a01838'); arm_(-1, [(-.95, -.25, .95), (-1.0, -.3, 1.25)], m); claw((-1.0, -.3, 1.28), -1, m, -.1); arm_(1, [(.95, -.25, .86), (1.05, -.3, 1.02)], m); claw((1.06, -.3, 1.04), 1, m, .3)
        cyl((1.12, -.25, 1.72), .42, .1, GOLD(), rot=(PI / 2, 0, 0), bev=.03, seg=48); box((1.12, -.32, 1.72), (.18, .08, .18), M('#c8741a'), .02)
        lathe([(.5, 0), (.62, .1), (.66, .3), (.5, .2), (.001, .16)], GOLD(), (0, .02, 1.02), squash=(1, .68)); ball((0, .02, 1.2), (.32, .26, .26), GOLD()); [ball((s * .56, .02, 1.28), (.16, .14, .22), GOLD(), (0, s * .3, 0)) for s in (-1, 1)]
        lathe([(.62, -.06), (.74, .02), (.72, .12), (.6, .14)], M('#ffcf3f', metal=.4), (0, 0, .34), squash=(1, .74)); ball((0, -.56, .4), (.12, .06, .12), M('#ff4f4a', coat=1, emit=.2))


PETS = [[globals()[f'p{i}{f}'] for f in range(3)] for i in range(8)]


def pet(i, f): PETS[i][f]()


if __name__ == '__main__':
    import sys, time
    O, t = sys.argv[1], time.time()
    for i in map(int, sys.argv[2].split(',')):
        for f in range(3):
            studio(10); pet(i, f); shot(f'{O}/pet{i}{f}.png', 105, (380, 340), (.5, .9), 10, show=['body', 'eye:ok'], turn=28)
    print('ok', round(time.time() - t, 1))
