"""景物：树、石头、花、灯笼、雪人……地图和小岛都用。每样都站在原点。"""
from bits import *

R_ = random.Random(7)
LEAF = lambda c: M(c, rough=.75, coat=0, sss=.08, lo=deep(c, .4), hi=glow(c, .34), bump=.35, scale=3.2)
SNOW = lambda: M('#ffffff', rough=.8, coat=0, sss=.15, lo='#c4d8f4', hi='#ffffff')
STONE = lambda c='#a7a5b8': M(c, rough=.85, coat=0, lo=deep(c, .4), hi=glow(c, .3), bump=.3, scale=4)


def at(fn, x, y, s=1., r=0., *a, **k): group(fn, *a, loc=(x, y, 0), rot=(0, 0, r), s=s, **k)


def trunk(h, r=.16, c='#9a6240', bend=.08): tube([(0, 0, -.05), (bend, 0, h * .5), (0, 0, h)], [r * 1.35, r * .9, r * .75], WOOD(c)); [tube([(0, 0, .16), (math.cos(a) * r * 2, math.sin(a) * r * 2, -.02)], [r * .7, r * .2], WOOD(c)) for a in (.6, 2.6, 4.6)]


def tree(c='#5cc06a', h=1.1, fruit=None, snow=0):
    trunk(h)
    m = LEAF(c)
    P = [(0, 0, h + .5, .74), (-.5, .05, h + .2, .5), (.52, .02, h + .26, .52), (.08, -.4, h + .18, .5), (-.18, .1, h + 1.0, .5), (.3, .1, h + .86, .46)]
    blend([ball((x, y, z), (r, r, r * .92), m, seg=20) for x, y, z, r in P], m, .06, 3)
    if snow: blend([ball((x, y, z + r * .5), (r * .82, r * .82, r * .55), SNOW(), seg=16) for x, y, z, r in P if z > h + .3], SNOW(), .06, 3)
    if fruit:
        for a, z in ((-2.2, .5), (-1.2, .15), (-1.7, .9), (-.7, .6), (-2.6, .15), (-1.5, .45)): ball((math.cos(a) * .72, math.sin(a) * .66, h + z), .12, M(fruit, rough=.3, coat=.6), seg=16)


def pine(c='#4aa583', snow=0, n=3):
    trunk(.5, .13)
    for i in range(n):
        z, r = .42 + i * .58, .86 - i * .2
        w = lambda a, v: 1 + .07 * math.cos(a * 7 + i) * (1 - v)
        lathe([(.001, .04), (r * .72, .0), (r, -.05), (r * .86, .12), (r * .42, .52), (.05, .92), (.001, .96)], LEAF(c), (0, 0, z), wave=w)
        if snow: lathe([(r * .78, .24), (r * .8, .27), (r * .42, .6), (.05, .97), (.001, 1.0)], SNOW(), (0, 0, z), wave=lambda a, v: 1 + .16 * math.cos(a * 5 + i * 2) * (1 - v) ** 2)


def bamboo(h=3.4, n=3, c='#7cc455'):
    for i in range(n):
        x, y, b = (i - (n - 1) / 2) * .34, (i % 2) * .3, (i - 1) * .1; P = [(x, y, -.1), (x + b * .4, y, h * .5), (x + b, y, h * (1 - i * .09))]
        tube(P, .085, M(c, rough=.35, coat=.4, lo='#3f8a4a', hi='#b7e27a'))
        for k in range(1, 7): t = k / 7; ring((x + b * t * t, y, h * t * (1 - i * .09)), .088, .022, M('#4b9a4c'), seg=16)
        for k in range(6): a = R_.uniform(-2.6, 2.6); blade((x + b * .9, y - .05, h * (.95 - k * .09) * (1 - i * .09)), a, .62, .1, M('#66b84d', rough=.6, coat=0, lo='#3f9350', hi='#9ad86a'))


def blade(p, a, L, w, mat):  # 一片细长的叶子，从 p 往 a 的方向长
    R = Matrix.Rotation(a, 3, 'Y'); ball(Vector(p) + R @ Vector((0, 0, L / 2)), (w, .03, L / 2), mat, R, seg=14)


def palm(c='#58b85c'):
    P = [(0, 0, -.1), (.12, 0, .9), (.42, 0, 1.8), (.9, 0, 2.5)]; tube(P, [.17, .13, .11, .1], WOOD('#b98a5a')); [ring(q, .14, .025, WOOD('#8f6440')) for q in spline(P, 4)[1:-1]]
    for i in range(8):
        a = i * PI / 4; d = Vector((math.cos(a), math.sin(a) * .8, 0)); tube([Vector((.9, 0, 2.5)), Vector((.9, 0, 2.72)) + d * .6, Vector((.9, 0, 2.3)) + d * 1.25], [.06, .2, .02], M(c, rough=.5, lo='#2f7d4a'), flat=.25, up=(0, 0, 1) if 0 else (-d.y, d.x, 0))
    for x in (-.1, .12): ball((.9 + x, -.14, 2.4), .13, M('#8a5636'))


def rock(c='#a7a5b8', s=(1, .8, .7), snow=0, moss=None):
    ob = ball((0, 0, s[2] * .3), (.5 * s[0], .5 * s[1], .5 * s[2]), STONE(c), e=.72, seg=16)
    for v in ob.data.vertices: v.co *= 1 + .12 * math.sin(v.co.x * 9 + v.co.z * 7) * math.cos(v.co.y * 8)
    if snow or moss: cap((0, 0, s[2] * .34), (.5 * s[0], .5 * s[1], .5 * s[2]), SNOW() if snow else LEAF(moss), cut=.35)


def tuft(c='#6cc45c', n=6, h=.34):
    for i in range(n):
        a = (i - (n - 1) / 2) * .26; tube([(a * .25, 0, -.02), (a * .5, -.02, h * .6), (a * 1.2, -.04, h * (1 - abs(a) * .35))], [.045, .035, .004], M(c, rough=.6, coat=0, lo=deep(c, .3)), n=4)


def flower(c='#ff8fae', h=.34, k=5):
    tube([(0, 0, 0), (0, 0, h)], .022, M('#4f9f4a'), soft=False); R = Euler((.7, 0, 0)).to_matrix(); p = Vector((0, 0, h))
    for i in range(k): a = i * 2 * PI / k; ball(p + R @ Vector((math.cos(a) * .1, math.sin(a) * .1, 0)), (.085, .085, .035), M(c, rough=.6, coat=0, sss=.2), R, seg=14)
    ball(p, .055, M('#ffd54a'), seg=12)


def shroom(c='#ff6f61', s=1., light=0):
    lathe([(.001, 0), (.15, 0), (.11, .2), (.1, .42), (.001, .46)], M('#fff2dc', rough=.6, sss=.2)); lathe([(.12, .34), (.36, .32), (.4, .4), (.3, .6), (.001, .72)], M(c, rough=.35, coat=.5, sss=.2, emit=.55 * light))
    for a, z, r in ((-1.6, .5, .07), (-2.6, .46, .05), (-.7, .46, .055), (-1.5, .66, .045)): ball((math.cos(a) * (.42 - (z - .36) * .8), math.sin(a) * (.42 - (z - .36) * .8), z), (r, r * .6, r), M('#fff6e6', grad=0, emit=.3 * light), seg=12)


def lamp(s=1.):  # 红灯笼挂在杆上
    tube([(0, 0, 0), (0, 0, 1.75), (.12, 0, 1.95), (.5, 0, 1.95)], .06, WOOD('#7d4a35')); lantern((.5, 0, 1.45)); ball((0, 0, .04), (.16, .16, .08), STONE())


def lantern(p, r=.3, c='#ff4a3d'):
    p = Vector(p); lathe([(.12, -.24), (.26, -.18), (.32, 0), (.26, .18), (.12, .24)], M(c, rough=.5, coat=.2, emit=.75, lo='#d92a2a', hi='#ff8a4a'), p, wave=lambda a, v: 1 + .05 * math.cos(a * 9))
    for z in (-.27, .25): cyl(p + Vector((0, 0, z - .03)), .13, .06, GOLD(), bev=.01, seg=20)
    tube([p + Vector((0, 0, .28)), p + Vector((0, 0, .5))], .015, M('#5a3040'), soft=False); [tube([p + Vector((x, 0, -.28)), p + Vector((x * 1.5, 0, -.52))], .016, GOLD(), soft=False) for x in (-.05, 0, .05)]


def garland(x0, x1, z, n=5, sag=.45):
    P = [(x0 + (x1 - x0) * i / 12, 0, z - sag * math.sin(i / 12 * PI)) for i in range(13)]; tube(P, .025, M('#6b3a3a'), soft=False)
    for i in range(1, n + 1): t = i / (n + 1); lantern((x0 + (x1 - x0) * t, -.02, z - sag * math.sin(t * PI) - .5), c='#ff4a3d' if i % 2 else '#ffa52f')


def gate():  # 牌坊
    for s in (-1, 1): cyl((s * 1.3, 0, 0), .16, 2.5, M('#d8443c', rough=.4, coat=.4, lo='#8a1f3a')); cyl((s * 1.3, 0, 0), .26, .3, STONE())
    box((0, 0, 1.95), (3.0, .2, .26), M('#d8443c', rough=.4, coat=.4)); box((0, -.06, 2.3), (1.3, .16, .42), M('#3a5fb0', coat=.4)); star((0, -.16, 2.3), .14, GOLD())
    for z, w in ((2.6, 3.6), (2.95, 2.0)): plate([(-w / 2, .02), (-w * .42, .22), (-w * .3, .34), (w * .3, .34), (w * .42, .22), (w / 2, .02), (w * .4, -.02), (-w * .4, -.02)], M('#2f8f86', rough=.4, coat=.4, lo='#155560'), .8, .05, (0, 0, z))


def snowman():
    for z, r in ((.42, .46), (1.05, .33)): ball((0, 0, z), (r, r, r * .95), SNOW())
    sf = Round((0, 0, 1.05), .33); [ball(sf.at(x, y)[0], r, M('#3a2838')) for x, y, r in ((-.11, .07, .035), (.11, .07, .035))]; lathe([(.05, 0), (.003, .3)], M('#ff8a35'), (0, -.3, 1.05), (PI / 2, 0, 0), 14, soft=False)
    ring((0, 0, .8), .26, .075, M('#ff5b52', rough=.8, coat=0)); tube([(.14, -.24, .78), (.2, -.36, .5)], .07, M('#ff5b52', rough=.8, coat=0), soft=False, flat=.5); cyl((0, 0, 1.3), .3, .05, M('#4a4a72')); cyl((0, 0, 1.33), .2, .28, M('#4a4a72'))
    for s in (-1, 1): tube([(s * .4, 0, .55), (s * .75, -.05, .8), (s * .85, -.05, 1.0)], .025, WOOD('#7d4a35'))


def crystal(c='#8fe0ff', n=4, light=.35):
    for i in range(n):
        a = (i - (n - 1) / 2) * .42; h = 1.25 - abs(a) * .8; w = .2 - abs(a) * .06
        ob = lathe([(w * .8, 0), (w, h * .2), (w, h * .72), (.002, h)], M(c, rough=.12, coat=1, emit=light, lo=mix(c, '#5a2fb0', .5), hi='#ffffff'), (a * .34, abs(a) * .1, -.04), (0, a * .9, 0), 6, soft=False)
        ob.data.polygons.foreach_set('use_smooth', [False] * len(ob.data.polygons))


def lotus(c='#ff9fc0'):
    for i in range(8): a = i * PI / 4; feather((math.cos(a) * .06, math.sin(a) * .06, .06), .36, .11, M(c, rough=.4, sss=.3, lo='#ffe3ee', hi=c), Matrix.Rotation(a + PI / 2, 3, 'Z') @ Euler((.75, 0, 0)).to_matrix())
    for i in range(5): a = i * 1.2566 + .4; feather((0, 0, .1), .3, .1, M(c, rough=.4, sss=.3, lo='#ffe3ee', hi=c), Matrix.Rotation(a, 3, 'Z') @ Euler((1.15, 0, 0)).to_matrix())
    ball((0, 0, .2), .08, M('#ffd54a'))


def pad_(r=.5, a=0.): plate([(math.cos(t) * r, math.sin(t) * r) for t in np.linspace(.22 + a, 6.06 + a, 26)] + [(0, 0)], M('#5fb765', rough=.45, coat=.3, lo='#2f8060'), .05, .02, (0, 0, .04), (0, 0, 0))


def reed(n=5):
    for i in range(n): x = (i - 2) * .13; h = 1.1 + (i * 7 % 5) * .14; tube([(x, 0, -.1), (x * 1.3, 0, h)], .022, M('#6fae58'), soft=False); tube([(x * 1.3, 0, h), (x * 1.34, 0, h + .3)], .06, M('#9a5f3c'), soft=False)


def wheat(n=9, c='#ffcb4a'):
    for i in range(n): x, y = (i - (n - 1) / 2) * .12, (i * 5 % 3) * .1; h = .72 + (i * 7 % 5) * .06; tube([(x, y, -.05), (x * 1.1, y, h * .6), (x * 1.25 + .06, y, h)], .018, M('#d9a53a'), n=4); lathe([(.001, 0), (.06, .06), (.05, .22), (.002, .32)], M(c, rough=.6, lo='#d98a2a'), (x * 1.25 + .06, y, h - .04), (0, .25, 0), 10)


def hay():
    cyl((0, .4, .55), .55, .9, M('#f2c04f', rough=.85, coat=0, bump=.6, scale=14, lo='#c07f2f'), rot=(PI / 2, 0, 0), bev=.08); [ring((0, y, .55), .56, .03, WOOD('#9a6240'), (PI / 2, 0, 0)) for y in (.2, -.25)]; ring((0, -.51, .55), .3, .025, M('#d99a35', coat=0), (PI / 2, 0, 0))


def pumpkin(c='#ff8f35'): lathe([(.001, 0), (.26, .02), (.36, .2), (.28, .42), (.001, .44)], M(c, rough=.45, coat=.3, lo='#d2551f'), wave=lambda a, v: 1 + .09 * abs(math.cos(a * 4))); tube([(0, 0, .4), (.03, 0, .52), (.1, 0, .58)], .04, M('#5a8a3a'))


def fence(n=4, c='#c98a55'):
    for i in range(n): box((i * .5 - (n - 1) * .25, 0, .32), (.13, .09, .74), WOOD(c), .04)
    for z in (.22, .46): box((0, .02, z), (n * .5 + .1, .06, .09), WOOD(c), .02)


def cactus(c='#5fb86a'):
    m = M(c, rough=.5, lo='#2f7d5a'); tube([(0, 0, -.05), (0, 0, 1.25)], .22, m, soft=False)
    for s, z in ((-1, .5), (1, .68)): tube([(0, 0, z), (s * .42, 0, z), (s * .48, 0, z + .12), (s * .48, 0, z + .46)], .13, m)
    ball((0, -.02, 1.5), .1, M('#ff8fae'))


def mill(c='#fff1dc'):
    lathe([(.62, 0), (.5, .9), (.38, 1.8), (.001, 1.82)], M(c, rough=.7, coat=0), soft=False); lathe([(.48, 1.75), (.42, 1.95), (.001, 2.35)], M('#ff7a5c', rough=.5)); cyl((0, -.36, 1.8), .09, .2, GOLD(), rot=(PI / 2, 0, 0))
    for i in range(4): R = Matrix.Rotation(i * PI / 2 + .4, 3, 'Y'); box(Vector((0, -.5, 1.8)) + R @ Vector((.1, 0, .62)), (.3, .04, 1.05), M('#fff8ea', rough=.8, coat=0), .01, R); tube([Vector((0, -.52, 1.8)), Vector((0, -.52, 1.8)) + R @ Vector((0, 0, 1.18))], .03, WOOD(), soft=False)
    box((0, -.58, .32), (.3, .1, .6), WOOD('#a5633c'), .04)


def puff(w=1., c='#ffffff'): m = M(c, rough=1, coat=0, sss=.3, lo=mix(c, '#b9cdf2', .5), hi='#ffffff'); blend([ball((x * w, y, z), r * w, m, seg=20) for x, y, z, r in ((0, 0, .3, .42), (-.5, .05, .2, .3), (.52, .05, .2, .32), (-.22, .1, .5, .32), (.28, .1, .46, .3))], m, .06 * w, 4)


def peak(h=2.6, c='#8fa3d8', snow=1, w=1.5):
    ob = lathe([(w, 0), (w * .72, h * .32), (w * .4, h * .66), (w * .12, h * .96), (.001, h)], M(c, rough=.9, coat=0, lo=glow(c, .5), hi=c), wave=lambda a, v: 1 + .12 * math.sin(a * 3 + v * 4) + .06 * math.cos(a * 7))
    if snow: lathe([(w * .5, h * .55), (w * .5, h * .58), (w * .36, h * .74), (w * .13, h * .98), (.001, h * 1.02)], SNOW(), wave=lambda a, v: 1 + .12 * math.sin(a * 3 + v * 4) + .16 * math.cos(a * 6) * (1 - v) ** 2)


def crate(): box((0, 0, .34), (.68, .68, .68), WOOD('#c98a55'), .04); [box((0, -.35, z), (.72, .04, .1), WOOD('#8f5a38'), .015) for z in (.08, .6)]; box((0, -.35, .34), (.09, .04, .5), WOOD('#8f5a38'), .015, (0, .75, 0))
def barrel(): lathe([(.001, 0), (.28, 0), (.36, .35), (.28, .7), (.001, .7)], WOOD('#b9763f')); [ring((0, 0, z), r, .03, IRON()) for z, r in ((.14, .335), (.56, .335))]
def shell(c='#ffb0a0'): [ball(((i - 2) * .07, 0, .1 + (2 - abs(i - 2)) * .03), (.05, .07, .14), M(c, coat=.5), (0, (i - 2) * .35, 0), seg=14) for i in range(5)]
def parasol(c='#ff6b5e'): tube([(0, 0, 0), (.1, 0, 1.6)], .045, M('#fff6e6'), soft=False); lathe([(.95, -.02), (.9, .08), (.5, .34), (.001, .46)], M(c, rough=.6, lo=deep(c, .3)), (.1, 0, 1.45), (0, .12, 0), wave=lambda a, v: 1 + .03 * math.cos(a * 8)); ball((.16, 0, 1.94), .07, GOLD())
def yurt(): lathe([(1.0, 0), (1.02, .7), (.001, .72)], M('#fff6e6', rough=.8, coat=0), soft=False); lathe([(1.08, .66), (.9, .86), (.2, 1.32), (.001, 1.34)], M('#5aa9dc', rough=.7, coat=0, lo='#2f68a8')); ring((0, 0, .66), 1.03, .06, M('#ff6b5e')); box((0, -1.0, .32), (.42, .1, .62), M('#ff8a4f'), .05)
def scarecrow(): tube([(0, 0, 0), (0, 0, 1.3)], .05, WOOD(), soft=False); tube([(-.6, 0, .95), (.6, 0, .95)], .05, WOOD(), soft=False); lathe([(.3, .5), (.26, .8), (.14, 1.05), (.001, 1.08)], M('#5a86d0', rough=.8, coat=0)); ball((0, 0, 1.28), .24, M('#f7d9a2', rough=.8)); lathe([(.46, 0), (.4, .04), (.2, .08), (.16, .3), (.001, .34)], M('#e8b04a', rough=.8), (0, 0, 1.38))
