"""十二只月度魔王。一个月一只，十二生肖，每只是一个坏毛病。"""
from bits import *

LEATHER = lambda: M('#8a4a34', rough=.5, coat=.25, lo='#54263a', hi='#b86d48')
BONE = lambda: M('#fff3d6', rough=.35, coat=.4, lo='#d9a871')
H = Vector((0, -.1, 2.78))  # 头在哪


def fur(c, lo=None, hi=None): return M(c, rough=.62, sss=.06, coat=.06, lo=lo or deep(c, .42), hi=hi or glow(c, .3))


def brute(m, belly, cloth, capeC=None, pads=None, w=1., feet=None, claw=1, hold=1):
    """大块头的身子：腿、肚子、腰带、肩甲、斗篷、两只手"""
    for s in (-1, 1):
        lathe([(.001, 0), (.34, .02), (.38, .18), (.33, .4), (.33, .66), (.001, .74)], m, (s * .47 * w, 0, 0))
        ball((s * .49 * w, -.2, .17), (.37, .47, .19), feet or m)
        if claw:
            for i in (-1, 0, 1): lathe([(.075, 0), (.06, .09), (.003, .2)], BONE(), (s * .49 * w + i * .19, -.58 + abs(i) * .05, .1), (PI / 2 + .25, 0, 0), 12)
    lathe([(.001, .5), (.7, .52), (.99, .86), (1.02, 1.32), (.88, 1.8), (.62, 2.18), (.3, 2.34), (.001, 2.38)], m, squash=(w, .86))
    ball((0, -.33, 1.36), (.7 * w, .6, .74), belly)
    lathe([(.62, .4), (.95, .5), (1.04, .82), (1.0, 1.02)], cloth, squash=(w, .88), wave=lambda a, v: 1 + .03 * math.cos(a * 9) * (1 - v))
    ring((0, 0, 1.03), 1.0, .11, LEATHER(), squash=(w, .88))
    lathe([(.001, 0), (.27, 0), (.29, .05), (.24, .1), (.001, .11)], GOLD(), (0, -.92, 1.03), (PI / 2, 0, 0), 40, soft=False)
    ball((0, -1.02, 1.03), (.13, .07, .13), M('#ff4f4a', rough=.1, coat=1, emit=.2))
    for s in (-1, 1):
        P = [(s * .84 * w, 0, 1.94), (s * 1.24 * w, -.12, 1.62), (s * 1.3 * w, -.55, 1.34 if s > 0 else 1.62)]
        tube(P, [.3, .27, .25], m); paw(P[-1], .3, m, claw)
        ring(Vector(P[-1]) + Vector((0, .2, .05 if s > 0 else -.0)), .25, .08, GOLD(), (PI / 2 - .3, 0, 0))
        if pads: pad((s * .98 * w, .02, 2.02), .46, pads, s)
    if capeC: cape(2.28, 1.12 * w, 2.0, capeC, .6, 1.5)


def weapon(fn, top=1.4, low=-1.15, stick=True, loc=(1.4, -.6, 1.3), rot=(-.1, .3, 0)):
    def f():
        if stick:
            tube([(0, 0, low), (0, 0, top)], .075, WOOD('#8d5a38'), soft=False)
            ball((0, 0, low), .12, GOLD()); ring((0, 0, top - .1), .1, .045, GOLD())
        fn(top)
    group(f, loc=loc, rot=rot)


def crown(p, r, rot=(0, 0, 0), n=5):
    def f():
        lathe([(r, 0), (r * 1.06, .02), (r * 1.04, r * .4), (r * .97, r * .42), (r * .95, .02)], GOLD(), soft=False)
        for i in range(n):
            a = i / n * 2 * PI - PI / 2
            q = Vector((math.cos(a) * r, math.sin(a) * r, r * .36))
            lathe([(r * .3, 0), (r * .16, r * .3), (.003, r * .52)], GOLD(), q, (0, 0, a), 16, squash=(.35, 1)); ball(q + Vector((0, 0, r * .56)), r * .11, GOLD())
            ball((math.cos(a) * r * 1.03, math.sin(a) * r * 1.03, r * .2), r * .12, M(('#ff5b4f', '#4fb8f0')[i % 2], rough=.1, coat=1, emit=.2), seg=16)
    group(f, loc=p, rot=rot)


def ears(P, r, m, inner, s_=(1, 1)):  # 两只耳朵，P 是右边那只的位置和歪几度
    x, y, z, roll = P
    for s in s_ if s_ != (1, 1) else (-1, 1):
        R = Matrix.Rotation(s * roll, 3, 'Y') @ Matrix.Rotation(-s * .25, 3, 'Z')
        ball(H + Vector((s * x, y, z)), (r[0], .14, r[1]), m, R); ball(H + Vector((s * x, y, z)) + R @ Vector((0, -.09, -.02)), (r[0] * .66, .08, r[1] * .68), inner, R)


def whisk(y, z, n=3, L=.7, c='#ffffff'):
    for s in (-1, 1):
        for i in range(n):
            a = (i - (n - 1) / 2) * .28
            p = H + Vector((s * .3, y, z + a * .25))
            tube([p, p + Vector((s * L * .5, .02, a * L * .5 + .03)), p + Vector((s * L, .12, a * L))], [.022, .018, .004], M(c, grad=0))


def coins(p, n, spread, r=.13, seed=1):
    R = random.Random(seed)
    for i in range(n):
        a, d = R.random() * 2 * PI, R.random() ** .6 * spread
        cyl(Vector(p) + Vector((math.cos(a) * d, math.sin(a) * d * .7, (spread - d) * .55 + R.random() * .05)), r, r * .3, GOLD(), rot=(R.uniform(-.6, .6), R.uniform(-.6, .6), 0), bev=.015, seg=24)


# ── 十二只 ────────────────────────────────────────────────
def rat():
    m, pink = fur('#8f8ac4', '#504a8c'), M('#ffb0b8', rough=.5, sss=.2, coat=.1)
    brute(m, fur('#e9e2ff'), M('#c9503f', rough=.7, coat=0), M('#c8413f', rough=.7, coat=0, lo='#7d1c3c'), STEEL())
    # 背着一大袋金币
    lathe([(.001, 0), (.8, .06), (.95, .5), (.78, 1.05), (.42, 1.32), (.5, 1.5), (.56, 1.62)], M('#d9a566', rough=.75, coat=0, lo='#8d5a3c'), (-.55, .95, 1.3), (.1, -.25, 0)); ring((-.88, .85, 2.62), .43, .07, M('#ff6b5e'), (.1, -.25, 0)); coins((-1., .8, 2.9), 16, .42)
    ball(H, (.92, .84, .8), m)
    blend([ball(H + Vector((0, -.62, -.18)), (.5, .5, .38), fur('#cfc8f2')), ball(H + Vector((0, -.98, -.12)), (.27, .28, .24), fur('#cfc8f2'))], fur('#cfc8f2', '#9a90d0'), .03, 5)
    ball(H + Vector((0, -1.26, -.03)), (.15, .12, .12), pink); ears((.85, .12, .66, .3), (.52, .54), m, pink); whisk(-.95, -.18)
    for s in (-1, 1): box(H + Vector((s * .085, -1.02, -.5)), (.15, .08, .26), BONE(), .03)
    crown(H + Vector((.1, 0, .74)), .4, (-.08, .16, 0))
    def cheese(t):
        plate([(-.62, -.34), (.62, -.34), (.62, .1), (-.62, .42)], M('#ffcf45', rough=.45, coat=.3, sss=.1, lo='#f09a2c'), .62, .06, (0, 0, t + .2)); [ball((x, -.31, t + .2 + z), (r, .06, r), M('#e8912a', coat=0)) for x, z, r in ((-.3, .06, .13), (.12, -.1, .1), (.42, -.14, .08))]
    weapon(cheese, 1.1)
    return Round(H, (.92, .84, .8)), .33, .16, .21, m, '#ff4f4f', (0, -.98, -.46)


def ox():
    m = fur('#a8623e', '#5e2c34'); c = fur('#f3d3ac')
    brute(m, c, M('#3f6f9c', rough=.7, coat=0), M('#38628f', rough=.7, coat=0, lo='#1d2f5e'), IRON(), feet=M('#4a3340', rough=.4), claw=0)
    ball(H, (.92, .86, .82), m); ball(H + Vector((0, -.66, -.3)), (.62, .42, .42), c)
    for s in (-1, 1):
        ball(H + Vector((s * .22, -1.04, -.2)), (.09, .05, .075), M('#6b3040', grad=0))
        horn([H + Vector(q) for q in ((s * .6, .05, .55), (s * 1.15, .02, .72), (s * 1.4, -.1, 1.15), (s * 1.2, -.2, 1.55))], .24); ring(H + Vector((s * .82, .04, .62)), .24, .06, GOLD(), (0, s * 1.2, 0))
        ball(H + Vector((s * 1.05, .1, .28)), (.34, .12, .2), m, (0, s * .35, 0))
    ring(H + Vector((0, -1.12, -.42)), .17, .045, GOLD(), (PI / 2 + .3, 0, 0))
    blend([ball(H + Vector((x, -.28, .72 + z)), (.24, .24, .2), m) for x, z in ((-.22, 0), (.2, .02), (0, .14), (.02, -.12))], fur('#6d3a35'), .03, 4)
    def mill(t):  # 磨盘
        S_ = M('#a9aabb', rough=.75, coat=0, bump=.25, scale=7, lo='#66637f')
        cyl((0, .24, t + .3), .66, .5, S_, rot=(PI / 2, 0, 0), bev=.08, seg=48); ring((0, -.27, t + .3), .42, .05, S_, (PI / 2, 0, 0)); ball((0, -.27, t + .3), .16, GOLD())
        for i in range(8): box((math.cos(i * PI / 4) * .56, -.26, t + .3 + math.sin(i * PI / 4) * .56), (.18, .06, .06), M('#7d7c92', coat=0), .02, (0, -i * PI / 4, 0))
    weapon(mill, 1.05)
    return Round(H, (.92, .86, .82)), .36, .16, .2, m, '#ff8a2f', (0, -1.0, -.5)


def tiger():
    m, w = fur('#ff9d38', '#cc4f1f'), fur('#fff6e6', '#f2c79a'); k = M('#4a2433', rough=.6, coat=0, grad=.3)
    brute(m, w, M('#6d4fc2', rough=.7, coat=0), M('#5f45b5', rough=.7, coat=0, lo='#2d1c66'), GOLD())
    sf = Round(H, (.95, .87, .83)); ball(H, sf.r, m)
    blend([ball(H + Vector((s * .22, -.72, -.3)), (.34, .28, .26), w) for s in (-1, 1)] + [ball(H + Vector((0, -.62, -.52)), (.4, .3, .2), w)], w, .03, 4)
    ball(H + Vector((0, -.99, -.17)), (.15, .1, .1), M('#f0697a', rough=.3, coat=.6)); ears((.72, .1, .72, .35), (.32, .32), m, w); whisk(-.92, -.3, 3, .62)
    for z, L in ((.62, .24), (.47, .17), (.32, .24)): line(sf, [(-L, z), (0, z + .01), (L, z)], .042, k, up=.0)  # 头上一个「王」
    line(sf, [(0, .62), (0, .32)], .042, k, soft=False)
    for s in (-1, 1):
        for z, L in ((.12, .34), (-.1, .38), (-.32, .3)): line(sf, [(s * 1.18, z + .03), (s * (1.18 - L), z)], .05, k, soft=False)
        for z in (1.25, 1.55): tube([(s * 1.02, -.12, z), (s * .9, -.42, z - .02), (s * .72, -.6, z - .06)], [.06, .05, .01], k)
    def horn_(t):  # 大喇叭：吓唬人用的
        lathe([(.12, 0), (.16, .3), (.3, .75), (.62, 1.05), (.68, 1.1), (.6, 1.06), (.2, .5)], M('#ff5f52', rough=.3, coat=.7), (-.05, .1, t), (.9, .75, 0)); lathe([(.66, 1.06), (.72, 1.12), (.66, 1.16)], GOLD(), (-.05, .1, t), (.9, .75, 0))
    weapon(horn_, 1.)
    return sf, .36, .1, .2, m, '#3fc7a0', (0, -.93, -.53)


def rabbit():
    m, p = fur('#fff4f2', '#e9b7c9', '#ffffff'), M('#ff9fb4', rough=.5, coat=.1, sss=.2)
    brute(m, fur('#ffe0e6'), M('#38a58f', rough=.7, coat=0), M('#2f9a86', rough=.7, coat=0, lo='#155360'), M('#ff7d95', rough=.3, coat=.6))
    sf = Round(H, (.92, .85, .8)); ball(H, sf.r, m)
    for s in (-1, 1):
        ball(H + Vector((s * .2, -.74, -.28)), (.28, .22, .2), m); box(H + Vector((s * .085, -.92, -.52)), (.15, .08, .26), BONE(), .03)
        P = [(s * .34, .05, .6), (s * .5, .08, 1.2), (s * .56, .1, 1.75)] if s < 0 else [(s * .34, .05, .6), (s * .5, .05, 1.2), (s * .72, -.1, 1.5), (s * 1.12, -.3, 1.36)]
        tube([H + Vector(q) for q in P], [.2, .3, .28, .16], m, flat=.55, up=(1, 0, 0)); tube([H + Vector(q) + Vector((0, -.1, .02)) for q in P[1:]] if s < 0 else [H + Vector(P[0]) + Vector((.03, -.1, .1)), H + Vector(P[1]) + Vector((0, -.12, 0))], [.17, .14], p, flat=.4, up=(1, 0, 0))
    ball(H + Vector((0, -.95, -.14)), (.11, .08, .08), p); whisk(-.88, -.25, 2, .55)
    def carrot(t):
        lathe([(.001, 1.5), (.09, 1.3), (.26, .55), (.33, .1), (.2, -.06), (.001, -.08)], M('#ff8a35', rough=.45, coat=.35, lo='#d9511f'), (0, 0, t), wave=lambda a, v: 1 + .035 * math.sin(v * 34)); [feather((0, 0, t), .5, .1, M('#6cc24a', lo='#2f7d3a'), Matrix.Rotation(PI + a, 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix()) for a in (-.6, 0, .6)]
    weapon(carrot, .55)
    return sf, .35, .1, .2, m, '#ff3f55', (0, -.92, -.5)


def dragon():
    m, y = M('#2fb59a', rough=.35, coat=.5, lo='#0f5f78', hi='#8df0c8'), M('#ffe39a', rough=.5, lo='#e8a34c')
    brute(m, y, M('#c8403f', rough=.7, coat=0), M('#b8323f', rough=.7, coat=0, lo='#651440'), GOLD())
    for z in (1.02, 1.24, 1.46, 1.68): line(Round((0, -.33, 1.36), (.7, .6, .74)), [(-.42, z - 1.36), (0, z - 1.41), (.42, z - 1.36)], .02, '#d99a45')
    sf = Round(H, (.9, .84, .78)); ball(H, sf.r, m)
    blend([ball(H + Vector((0, -.62, -.24)), (.6, .52, .34), m), ball(H + Vector((0, -1.0, -.16)), (.46, .3, .26), m)] + [ball(H + Vector((s * .22, -1.16, .02)), (.14, .13, .12), m) for s in (-1, 1)], m, .03, 5); ball(H + Vector((0, -.8, -.42)), (.5, .42, .18), y)
    for s in (-1, 1):
        ball(H + Vector((s * .23, -1.28, .03)), (.05, .03, .04), M(INK, grad=0))
        g = lambda P, r: horn([H + Vector((s * a, b, c)) for a, b, c in P], r, M('#ffd35c', rough=.3, metal=.3, coat=.5, lo='#c97a22'))
        g(((.4, .1, .6), (.62, .25, 1.1), (.72, .3, 1.7)), .15); g(((.6, .22, 1.05), (.9, .2, 1.2), (1.12, .15, 1.5)), .1)
        tube([H + Vector((s * .4, -1.12, -.12)), H + Vector((s * .95, -1.1, .05)), H + Vector((s * 1.25, -.95, -.25)), H + Vector((s * 1.55, -.9, -.05))], [.05, .045, .035, .008], M('#ffcf3f'))
        for i, (x, z, L) in enumerate(((.85, .3, .5), (.95, -.05, .58), (.85, -.4, .5))): feather(H + Vector((s * x, .25, z)), L, .17, M('#ff7a3f', lo='#d2362f'), Matrix.Rotation(s * (1.05 + i * .45), 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix())
    def pie(t):  # 画出来的大饼
        lathe([(.001, -.09), (.72, -.09), (.82, 0), (.72, .1), (.001, .13)], M('#eeb566', rough=.6, coat=.15, bump=.2, lo='#b9713a'), (0, 0, t + .45), (PI / 2, 0, 0), 56); R = random.Random(3)
        for i in range(22): a, d = R.random() * 6.28, R.random() ** .5 * .66; ball((math.cos(a) * d, -.13, t + .45 + math.sin(a) * d), (.045, .02, .025), M('#fffbe6', grad=0), (0, R.random() * 3, 0), seg=12)
    weapon(pie, .75)
    return sf, .34, .2, .2, m, '#ffb02f', (0, -1.12, -.4)


def snake():
    m, y = M('#9b62d9', rough=.3, coat=.6, lo='#4a2590', hi='#d7a8ff'), M('#ffe2a0', rough=.45, lo='#eba852')
    for i, (R, z, r) in enumerate(((1.12, .36, .38), (.92, .92, .36), (.66, 1.42, .33))): ring((0, .12, z), R, r, m, (.05 * (i % 2 * 2 - 1), .04, 0), (1, .85), 72)
    for i in range(16):  # 背上的花纹
        a = i * PI / 8; ball((math.cos(a) * 1.42, .12 + math.sin(a) * 1.2, .5), (.12, .12, .06), M('#ffcf3f', coat=.5), (0, 0, a), seg=16)
    tube([(.9, .3, .3), (1.55, .1, .2), (2.0, -.3, .28), (2.15, -.5, .7)], [.34, .26, .16, .1], m); lathe([(.12, 0), (.2, .12), (.12, .26), (.16, .36), (.08, .5), (.002, .56)], GOLD(), (2.15, -.5, .72), (.2, .1, 0), 24)
    tube([(0, .3, 1.35), (0, .32, 1.9), (0, .1, 2.35), (0, -.05, 2.7)], [.44, .5, .46, .4], m)
    blend([ball(H + Vector((0, .22, -.28)), (1.3, .2, 1.0), m), ball(H + Vector((0, .15, .1)), (1.05, .3, .8), m)], m, .035, 6)  # 眼镜蛇的脖子
    for s in (-1, 1): ball(H + Vector((s * .92, .0, -.3)), (.2, .08, .3), y, (0, s * -.3, 0)); ball(H + Vector((s * .92, -.06, -.3)), (.1, .06, .16), M('#4a2590'), (0, s * -.3, 0))
    ball((0, -.24, 2.0), (.34, .2, .62), y); sf = Round(H + Vector((0, -.1, .1)), (.82, .8, .66)); ball(sf.c, sf.r, m); ball(H + Vector((0, -.66, -.14)), (.56, .42, .3), y)
    with part('eye:ok'), part('eye:ok'): pass
    tube([H + Vector((0, -1.02, -.26)), H + Vector((0, -1.35, -.42)), H + Vector((-.02, -1.52, -.3))], [.045, .04, .035], M('#ff4f6a')); [tube([H + Vector((-.02, -1.5, -.31)), H + Vector((s * .1, -1.66, -.2))], [.03, .008], M('#ff4f6a')) for s in (-1, 1)]
    crown(H + Vector((0, -.05, .72)), .36, (-.05, -.08, 0))
    return sf, .34, .12, .2, m, '#8dff5a', (0, -1.03, -.18)


def horse():
    m, w = fur('#c9713f', '#6e2b32'), fur('#ffe9cf'); F = M('#ff8a3f', rough=.55, coat=.1, lo='#c8322f', hi='#ffd05c')
    brute(m, w, M('#3d59b8', rough=.7, coat=0), None, M('#4a6be0', rough=.3, metal=.3, coat=.6), feet=M('#46313f', rough=.35, coat=.5), claw=0)
    sf = Round(H, (.78, .84, .84)); ball(H, sf.r, m); blend([ball(H + Vector((0, -.6, -.3)), (.5, .5, .42), m), ball(H + Vector((0, -.98, -.5)), (.46, .36, .34), m)], m, .03, 5); ball(H + Vector((0, -1.12, -.54)), (.44, .28, .28), w)
    for s in (-1, 1): ball(H + Vector((s * .2, -1.37, -.48)), (.07, .04, .06), M('#5a2a38', grad=0)); ear = H + Vector((s * .42, .1, .78)); lathe([(.17, 0), (.19, .16), (.12, .38), (.003, .56)], m, ear, (0, s * .25, 0), 20, squash=(1, .6))
    for i in range(9):  # 火一样的鬃毛
        a = i / 8; feather(H + Vector((0, -.2 + a * .95, .86 - a * a * 1.25)), .75 - a * .1, .2, F, Matrix.Rotation(-.1 + (i % 2) * .25, 3, 'Y') @ Matrix.Rotation(-(a * 1.9 - .2), 3, 'X') @ Matrix.Rotation(PI / 2 * .9, 3, 'Z') @ Euler((PI / 2, 0, 0)).to_matrix())
    feather(H + Vector((0, -.45, .8)), .62, .19, F, Matrix.Rotation(2.3, 3, 'Y') @ Euler((PI / 2 - .5, 0, 0)).to_matrix())
    ring(H + Vector((0, -.92, -.42)), .46, .045, LEATHER(), (PI / 2 + .4, 0, 0)); tube([H + Vector((.46, -.9, -.45)), H + Vector((.95, -.8, -.9)), H + Vector((1.05, -.75, -1.35))], [.045, .04, .03], LEATHER())  # 挣断的缰绳
    def lance(t):
        lathe([(.02, 0), (.2, .16), (.11, .7), (.002, 1.0)], STEEL(), (0, 0, t), squash=(1, .45)); plate([(0, -.1), (.95, -.02), (.7, -.3), (.95, -.62), (0, -.6)], M('#ff5b52', rough=.7, coat=0), .05, .015, (.05, 0, t - .1), soft=False)
    weapon(lance, 1.5)
    return sf, .35, .16, .19, m, '#ffb52f', (0, -1.3, -.66)


def goat():
    m, w = fur('#fffaf0', '#d8c2dd', '#ffffff'), fur('#ffe3cc', '#eab08c')
    brute(w, m, M('#5b86c9', rough=.7, coat=0), None, None, feet=M('#5a4152', rough=.35, coat=.4), claw=0)
    R = random.Random(5); W = []
    for i in range(46):  # 一身卷毛
        z = 1 - 2 * (i + .5) / 46; a = i * 2.39996; d = Vector((math.sqrt(1 - z * z) * math.cos(a), math.sqrt(1 - z * z) * math.sin(a), z)); W.append(ball(Vector((0, .02, 1.5)) + Vector((d.x * .92, d.y * .74, d.z * .72)), .34, m, seg=20))
    blend(W, m, .045, 3); ring((0, 0, .98), 1.02, .11, LEATHER(), squash=(1, .88)); lathe([(.001, 0), (.27, 0), (.29, .05), (.24, .1), (.001, .11)], GOLD(), (0, -.98, .98), (PI / 2, 0, 0), 40, soft=False)
    sf = Round(H, (.82, .82, .8)); ball(H, sf.r, w); ball(H + Vector((0, -.6, -.34)), (.46, .42, .36), w)
    blend([ball(H + Vector((x, y, z)), r, m, seg=20) for x, y, z, r in ((0, -.1, .74, .42), (-.4, 0, .66, .36), (.4, 0, .66, .36), (-.2, -.36, .68, .28), (.2, -.36, .7, .28), (0, .4, .5, .55), (-.6, .3, .2, .4), (.6, .3, .2, .4))], m, .04, 3)
    for s in (-1, 1):  # 卷起来的大角
        P = [H + Vector((s * (.62 + .52 * math.sin(t * .9 + .2) * (1 - t * .09)), .12 - .08 * t, .5 + .5 * math.cos(t * .9 + .2) * (1 - t * .09) - .12)) for t in np.linspace(0, 5.6, 26)]
        tube(P, [.25, .24, .2, .14, .03], M('#c99a68', rough=.45, coat=.3, lo='#7d4c3f', hi='#f0cd96'), soft=False); ball(H + Vector((s * .98, -.05, -.12)), (.3, .1, .15), w, (0, s * .5, 0))
        ball(H + Vector((s * .13, -1.0, -.3)), (.05, .03, .035), M('#a3586a', grad=0))
    lathe([(.17, 0), (.2, -.14), (.12, -.4), (.002, -.62)], m, H + Vector((0, -.78, -.6)), (-.12, 0, 0), 20)
    def bell(t):
        tube([(0, 0, t), (.05, 0, t + .35), (.32, 0, t + .55), (.6, 0, t + .38), (.62, 0, t + .12)], [.075, .08, .075, .07, .06], WOOD('#8d5a38')); lathe([(.001, .02), (.1, 0), (.17, -.14), (.24, -.34), (.3, -.4), (.24, -.41)], GOLD(), (.62, 0, t + .1)); ball((.62, 0, t - .32), .08, GOLD())
    weapon(bell, 1.35)
    return sf, .34, .06, .19, w, '#ffcf3f', (0, -.98, -.5)


def monkey():
    m, f = fur('#c07a3a', '#6c3226'), M('#ffd9ae', rough=.5, sss=.2, coat=.05, lo='#f0a37d')
    brute(m, f, M('#e0533f', rough=.7, coat=0), M('#d9453f', rough=.7, coat=0, lo='#7d1740'), GOLD(), claw=0, feet=f)
    sf = Round(H, (.88, .84, .84)); ball(H, sf.r, m)
    blend([ball(H + Vector((s * .27, -.5, .1)), (.36, .4, .38), f) for s in (-1, 1)] + [ball(H + Vector((0, -.62, -.32)), (.52, .42, .34), f)], f, .03, 5)
    for s in (-1, 1):
        ball(H + Vector((s * .98, .05, -.02)), (.3, .13, .34), m); ball(H + Vector((s * 1.0, -.06, -.02)), (.18, .09, .22), f); ball(H + Vector((s * .08, -1.03, -.2)), (.035, .025, .03), M('#a8573f', grad=0))
        feather(H + Vector((s * .75, -.1, -.4)), .5, .16, m, Matrix.Rotation(s * 1.9, 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix())
    ring(H + Vector((0, -.02, .42)), .82, .075, GOLD(), (.12, 0, 0), (1, .97)); ball(H + Vector((0, -.84, .5)), (.13, .07, .13), M('#ff4f4a', rough=.1, coat=1, emit=.2))
    for a in (-.35, 0, .35): lathe([(.16, 0), (.12, .2), (.003, .5)], m, H + Vector((a * .5, .05, .8)), (0, a, 0), 16)
    tube([(.3, .6, .8), (.9, 1.0, .7), (1.4, 1., 1.2), (1.2, 1.0, 1.7), (.95, 1., 1.5)], [.11, .11, .1, .09, .07], m)
    def staff(t):
        tube([(0, 0, -1.3), (0, 0, 1.75)], .12, M('#e23f3a', rough=.3, coat=.6, lo='#8a1536'), soft=False)
        for z in (-1.3, 1.5): cyl((0, 0, z), .16, .42, GOLD(), bev=.04)
    weapon(staff, stick=False)
    return Round(H + Vector((0, -.04, 0)), (.88, .86, .84)), .28, .1, .19, f, '#ffb52f', (0, -.98, -.42)


def cock():
    m, w = fur('#fff4e2', '#e0a98a', '#ffffff'), fur('#ffd36a', '#e08a2c'); r = M('#f2483f', rough=.4, coat=.4, sss=.1, lo='#a81a3a')
    brute(m, fur('#ffe8c8'), M('#3f8fbf', rough=.7, coat=0), None, None, feet=M('#ffb13c', rough=.4, coat=.4), claw=1)
    C = [M('#2fa58c', lo='#145a6a'), M('#3f6fd8', lo='#1f2f8a'), M('#f2483f', lo='#961a3a'), M('#ffb52f', lo='#d9681f'), M('#8a56d6', lo='#43228a')]
    for i in range(9):  # 大尾巴
        a = -1.15 + i * .29; feather((0, .72, 1.05), 2.3 - abs(a) * .35, .27, C[i % 5], Matrix.Rotation(a, 3, 'Y') @ Euler((PI / 2 - .22, 0, 0)).to_matrix())
    for s in (-1, 1): wing((s * .92, .1, 1.98), s, .95, [m, w, fur('#ffb347', '#d9622c')], 5, w=.2, up=-.35)
    sf = Round(H, (.8, .78, .8)); ball(H, sf.r, m)
    for i, (y, z, k) in enumerate(((-.42, .78, .24), (-.1, .98, .3), (.26, .98, .27), (.55, .78, .22))): ball(H + Vector((0, y, z)), (.11, k, k * 1.15), r)
    blend([ball(H + Vector((0, y, z)), (.11, .3, .24), r) for y, z in ((-.45, .66), (-.1, .8), (.3, .78))], r, .03, 3)
    lathe([(.3, 0), (.24, .2), (.1, .46), (.003, .6)], M('#ffb13c', rough=.3, coat=.6, lo='#e0711f'), H + Vector((0, -.66, -.1)), (PI / 2 + .12, 0, 0), 24, squash=(1, .75))
    for s in (-1, 1): ball(H + Vector((s * .13, -.7, -.52)), (.12, .1, .24), r)
    for i in range(12): a = i * PI / 6; feather(H + Vector((math.cos(a) * .5, math.sin(a) * .45, -.55)), .46, .17, w, Matrix.Rotation(a + PI / 2, 3, 'Z') @ Euler((PI + .75, 0, 0)).to_matrix())
    def horn_(t):
        tube([(0, 0, t - 1.6), (0, 0, t + .1)], .06, GOLD(), soft=False); lathe([(.07, 0), (.1, .3), (.2, .6), (.46, .82), (.5, .84), (.44, .82), (.1, .4)], GOLD(), (0, 0, t)); ring((.0, 0, t - .9), .26, .055, GOLD(), (PI / 2, 0, 0), (.7, 1))
    weapon(horn_, 1.0, stick=False)
    return sf, .36, .12, .19, m, '#ff7a2f', None


def dog():
    m, w = fur('#e8a45a', '#9a5130'), fur('#fff3df', '#eebf8f'); d = fur('#8a5236', '#4a2430')
    brute(m, w, M('#7a8f3f', rough=.7, coat=0), M('#6d8238', rough=.7, coat=0, lo='#38461f'), IRON())
    sf = Round(H, (.94, .86, .82)); ball(H, sf.r, m); blend([ball(H + Vector((0, -.62, -.28)), (.5, .46, .36), w), ball(H + Vector((0, -.9, -.24)), (.32, .28, .24), w)], w, .03, 4)
    ball(H + Vector((0, -1.18, -.1)), (.17, .12, .12), M('#3a2030', rough=.15, coat=1)); sf2 = sf
    disc(sf, .36, .14, (.3, .34), d, up=-.02, thick=.2)
    for s in (-1, 1): tube([H + Vector((s * .68, .05, .62)), H + Vector((s * 1.02, .0, .5)), H + Vector((s * 1.12, -.12, -.02))], [.2, .3, .16], d, flat=.5, up=(0, -1, 0))
    with part('eye:ok'), part('eye:ok'): pass
    ball(H + Vector((.16, -1.0, -.56)), (.14, .1, .22), M('#ff7f8c', rough=.4, coat=.3, lo='#d9476a'))
    ring(H + Vector((0, .06, -.66)), .62, .1, M('#ff5b52', rough=.4)); lathe([(.001, 0), (.17, 0), (.2, .04), (.001, .08)], GOLD(), H + Vector((0, -.6, -.8)), (PI / 2, 0, 0), soft=False)
    def bone(t):
        tube([(0, 0, t - 1.9), (0, 0, t + .55)], .15, BONE(), soft=False); [ball((s * .17, 0, z), .21, BONE()) for s in (-1, 1) for z in (t - 1.95, t + .65)]
    weapon(bone, .95, stick=False)
    return sf, .36, .15, .2, m, '#59c1ff', (0, -1.02, -.46)


def pig():
    m, p = M('#ffb3bd', rough=.45, sss=.2, coat=.2, lo='#e0708f', hi='#ffdfe0'), M('#ff8ca0', rough=.4, coat=.3, lo='#d9567a'); n = M('#5b6bd0', rough=.7, coat=0, lo='#2f327f', hi='#8c9cf0')
    brute(m, M('#ffd3d6', rough=.5, sss=.2), n, M('#4f5fc7', rough=.7, coat=0, lo='#262a73'), None, feet=M('#a04a5e', rough=.35, coat=.4), claw=0)
    sf = Round(H, (.98, .86, .82)); ball(H, sf.r, m)
    lathe([(.001, .0), (.36, .0), (.4, .08), (.4, .26), (.46, .5)], p, H + Vector((0, -1.12, -.2)), (-PI / 2, 0, 0), 40, soft=False, squash=(1, .8))
    for s in (-1, 1):
        ball(H + Vector((s * .15, -1.13, -.19)), (.075, .04, .11), M('#a8385e', grad=0)); feather(H + Vector((s * .55, -.12, .6)), .72, .3, m, Matrix.Rotation(s * 1.15, 3, 'Y') @ Euler((PI / 2 - .5, 0, 0)).to_matrix())
        lathe([(.08, 0), (.07, .12), (.003, .3)], BONE(), H + Vector((s * .42, -.9, -.5)), (.15, s * .25, 0), 14)
    lathe([(.8, 0), (.74, .3), (.5, .7), (.3, 1.0)], n, H + Vector((0, .04, .42)), (0, .1, 0)); tube([H + Vector((.1, .04, 1.3)), H + Vector((.42, .04, 1.62)), H + Vector((.95, .0, 1.5)), H + Vector((1.25, -.04, 1.0))], [.34, .28, .19, .1], n); ball(H + Vector((1.28, -.05, .88)), .2, M('#fffbe8', rough=.8, coat=0))
    ring(H + Vector((0, .04, .44)), .8, .14, M('#fffbe8', rough=.85, coat=0), (0, .1, 0), (1, .92)); [star(H + Vector((x, y, z)), .11, GOLD(), .4) for x, y, z in ((-.3, -.62, .82), (.25, -.58, .98))]
    def pillow(t):
        box((0, 0, t + .35), (1.2, .5, .95), M('#fffaf0', rough=.8, coat=0, sss=.1, lo='#cfc3ee'), .24); [ball((x * .6, 0, t + .35 + z * .47), .1, M('#ffcf3f')) for x in (-1, 1) for z in (-1, 1)]; star((0, -.26, t + .36), .24, M('#7d8cf0'), .3)
    weapon(pillow, .8)
    return sf, .36, .14, .19, m, '#5b86ff', (0, -1.0, -.56)


KING = [rat, ox, tiger, rabbit, dragon, snake, horse, goat, monkey, cock, dog, pig]
KN = ['囤囤鼠', '磨磨牛', '纸老虎', '蹦蹦兔', '画饼龙', '缠缠蛇', '脱缰马', '随大羊', '急急猴', '打鸣鸡', '摆烂狗', '懒懒猪']


def king(i):
    with part('body'):
        sf, g, v, e, lid, iris, mo = KING[i]()
    glare(sf, g, v, e, iris, lid, ('ok', 'fight', 'hurt', 'dizzy'), up=.0)
    if mo:  # 嘴贴在口鼻前面
        jaw(Flat(H + Vector(mo), (0, -1, -.18)), 0, 0, .27, .26, 4)


if __name__ == '__main__':
    import sys, time
    O, t = sys.argv[1], time.time()
    for i in map(int, sys.argv[2].split(',')):
        studio(16); king(i)
        shot(f'{O}/king{i:02d}.png', 78, (430, 430), (.46, .92), 10, show=['body', 'eye:' + (sys.argv[3] if len(sys.argv) > 3 else 'fight')], turn=-28)
    print('ok', round(time.time() - t, 1))
