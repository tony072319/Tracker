"""穿戴：帽子戴在头上，武器握在手里（握的地方在原点，尖朝上），背后的披风和翅膀。"""
from bits import *
from hero import HEAD
from props import LEAF, SNOW

HC = HEAD + Vector((0, .1, .13))  # 头发那个球的中心，帽子照着它扣上去
HRR = (1.06, .97, .9)
PL = lambda c, lo=None, hi=None, **k: M(c, rough=k.pop('rough', .62), coat=k.pop('coat', .1), lo=lo or deep(c, .4), hi=hi or glow(c, .32), **k)


def dome(mat, cut=.42, grow=.08, rot=(0, 0, 0), up=0.):  # 比头发大一圈的半球
    return cap(HC + Vector((0, 0, up)), tuple(r + grow for r in HRR), mat, rot, cut, 48)


def brim(z, R, mat, th=.07, rot=(0, 0, 0), drop_=.0, wave=None):
    return lathe([(R * .62, th * .4), (R * .8, th * .5), (R, drop_ - 0), (R * .985, drop_ - th), (R * .8, -th * .4), (R * .6, -th * .3)], mat, HC + Vector((0, 0, z)), rot, 64, squash=(1, .94), wave=wave)


def topper(fn, *a, z=0., y=0., x=0., rot=(0, 0, 0), s=1., **k): return group(fn, *a, loc=HC + Vector((x, y, .88 + z)), rot=rot, s=s, **k)


# ── 帽子 ────────────────────────────────────────────────
def big(fn, k=1.14, y=-.09): group(fn, loc=HC + Vector((0, y, 0)) - HC * k, s=k)


def h_sprout():
    def f():
        tube([(0, 0, -.1), (.02, 0, .22), (0, 0, .42)], [.06, .05, .045], M('#6cc24a', rough=.4))
        for s in (-1, 1): feather((0, 0, .38), .62, .24, M('#8fe05a', rough=.35, coat=.4, lo='#3f9a3c', hi='#d2f58a'), Matrix.Rotation(s * 1.05, 3, 'Y') @ Euler((PI / 2 - .25, 0, 0)).to_matrix())
    topper(f, s=1.15)


def straw(col='#f2c45c'): return M(col, rough=.8, coat=0, bump=.5, scale=16, lo='#c8812f', hi='#ffe69a')


def h_straw():
    m = straw(); dome(m, .5, .07); brim(.42, 1.62, m, .09, drop_=-.1, wave=lambda a, v: 1 + .025 * math.sin(a * 5)); ring(HC + Vector((0, 0, .53)), .93, .1, M('#f4513f', rough=.6), squash=(1, .93)); ball(HC + Vector((.55, -.78, .55)), (.16, .12, .13), M('#f4513f', rough=.6)); flower_(HC + Vector((-.42, -.86, .6)), .17, '#ffffff')


def flower_(p, r, c, n=5, d=(0, -1, .2), mid='#ffd54a'):
    R = facing(Vector(d)); p = Vector(p)
    for i in range(n): a = i * 2 * PI / n; ball(p + R @ Vector((math.cos(a) * r * .8, 0, math.sin(a) * r * .8)), (r * .62, r * .3, r * .62), M(c, rough=.5, sss=.2, coat=.1), R, seg=16)
    ball(p + R @ Vector((0, -r * .2, 0)), r * .42, M(mid, coat=.3), seg=14)


def h_beret():
    m = PL('#e2484f', '#96203f'); lathe([(.86, -.06), (.98, .02), (1.2, .2), (1.16, .4), (.8, .56), (.001, .6)], m, HC + Vector((-.14, 0, .47)), (0, -.2, 0), squash=(1, .95)); ring(HC + Vector((-.04, 0, .44)), .88, .075, PL('#b52d45'), (0, -.1, 0), (1, .93)); topper(lambda: tube([(0, 0, 0), (.05, 0, .22)], .05, m), x=-.2, z=.13)


def h_chef():
    m = M('#ffffff', rough=.8, coat=0, sss=.15, lo='#cdd6f0'); lathe([(.9, 0), (.9, .44), (.86, .46)], m, HC + Vector((0, 0, .36)), squash=(1, .93)); dome(m, .55, .04)
    blend([ball(HC + Vector((math.cos(a) * .62, math.sin(a) * .56, 1.02)), (.48, .46, .42), m, seg=24) for a in np.linspace(0, 2 * PI, 7, endpoint=False)] + [ball(HC + Vector((0, 0, 1.25)), (.66, .6, .36), m)], m, .05, 3)


def nightcap(c, trim, mid=None):
    m = PL(c); dome(m, .44, .08); tube([HC + Vector(q) for q in ((.1, 0, .72), (.3, .02, 1.12), (.78, .05, 1.22), (1.2, .05, .86), (1.32, .05, .5))], [.66, .5, .34, .2, .1], m); ball(HC + Vector((1.34, .04, .34)), .22, trim); ring(HC + Vector((0, 0, .42)), 1.0, .15, trim, squash=(1, .93))
    if mid: [star(HC + Vector(q), .13, GOLD(), .35, (PI / 2 - .5, 0, r)) for q, r in (((-.42, -.72, .74), -.4), ((.34, -.72, .82), .3))]


def h_night(): nightcap('#5f78e0', M('#fff6e6', rough=.85, coat=0), 1)
def h_xmas(): nightcap('#f0423c', M('#ffffff', rough=.9, coat=0, sss=.2, lo='#d5def5', bump=.4, scale=12))


def earpair(fn): [fn(s) for s in (-1, 1)]


def band(c): tube([HC + Vector((math.cos(a) * 1.1, -.12, math.sin(a) * .95)) for a in np.linspace(.12, PI - .12, 24)], .06, PL(c), soft=False)


def h_cat():
    m, p = PL('#5b4a7a', '#33254f'), M('#ffa8b8', rough=.6); band('#5b4a7a')
    def e(s): R = Matrix.Rotation(s * .42, 3, 'Y'); q = HC + Vector((s * .62, -.1, .72)); tri = [(-.36, -.1), (.36, -.1), (.1, .58), (-.1, .58)]; plate([(x, y) for x, y in tri], m, .26, .09, q, R @ Euler((PI / 2, 0, 0)).to_matrix(), soft=False); plate([(x * .6, y * .66 + .02) for x, y in tri], p, .1, .04, q + R @ Vector((0, -.12, .0)), R @ Euler((PI / 2, 0, 0)).to_matrix())
    earpair(e)


def h_bunny():
    m, p = M('#ffffff', rough=.7, coat=0, sss=.2, lo='#dcc8ea'), M('#ffa8c0', rough=.6); band('#ffffff')
    def e(s): P = [(.34, -.1, .8), (.44, -.08, 1.3), (.5, -.06, 1.78)] if s < 0 else [(.34, -.1, .8), (.5, -.08, 1.3), (.95, -.16, 1.5)]; tube([HC + Vector((s * x, y, z)) for x, y, z in P], [.18, .26, .14], m, flat=.5, up=(1, 0, 0)); tube([HC + Vector((s * x, y - .12, z)) for x, y, z in P[:2] + [tuple((a + b * 2) / 3 for a, b in zip(P[1], P[2]))]], [.1, .14, .08], p, flat=.4, up=(1, 0, 0))
    earpair(e)


def h_shroom():
    m = M('#ff5a4d', rough=.28, coat=.8, sss=.1, lo='#b3213f'); lathe([(.8, .2), (1.3, .26), (1.52, .44), (1.42, .8), (.95, 1.26), (.001, 1.46)], m, HC); lathe([(.7, .24), (1.2, .22), (1.36, .3)], M('#ffe9d0', rough=.8), HC)
    S_ = Round(HC + Vector((0, 0, .42)), (1.46, 1.46, 1.04)); [disc(S_, u, v, r, M('#fff8ec', rough=.4, coat=.4), thick=.3) for u, v, r in ((-.5, .3, .22), (.5, .5, .26), (0, .85, .2), (1.2, .25, .2), (-1.2, .5, .22), (.95, .9, .16), (-.55, 1.05, .15))]


def h_wizard():
    m = PL('#6a4fd0', '#33207a', '#9a86f5'); dome(m, .5, .07); brim(.42, 1.6, m, .1, wave=lambda a, v: 1 + .03 * math.sin(a * 3 + 1)); tube([HC + Vector(q) for q in ((0, 0, .72), (.04, 0, 1.25), (-.12, 0, 1.75), (-.5, 0, 2.05))], [.8, .52, .28, .05], m); ring(HC + Vector((0, 0, .53)), .95, .1, GOLD(), squash=(1, .93)); box(HC + Vector((0, -.93, .54)), (.36, .1, .3), GOLD(), .05)
    for q, r in (((-.34, -.62, .98), .14), ((.3, -.46, 1.28), .11), ((.02, -.3, 1.6), .08)): star(HC + Vector(q), r, M('#ffe27a', emit=.5), .35, (PI / 2 - .35, 0, 0))


def h_pirate():
    k = PL('#3a3354', '#1c1733', '#6a6090'); dome(k, .5, .06)
    sh = [(-1.45, .02), (-1.2, .42), (-.62, .78), (0, .92), (.62, .78), (1.2, .42), (1.45, .02), (.7, -.02), (0, -.08), (-.7, -.02)]
    for y, r in ((-.78, .22), (.66, -.16)): plate(sh, k, .16, .06, HC + Vector((0, y, .5)), (PI / 2 - r, 0, 0), soft=True)
    tube([HC + Vector((x * 1.0, -.86 - z * .2, .5 + z * .97)) for x, z in sh[:7]], .045, GOLD()); W = WHITE(); p = HC + Vector((0, -1.0, .9)); ball(p, (.2, .08, .18), W); ball(p + Vector((0, -.01, -.16)), (.11, .07, .09), W); [ball(p + Vector((s * .075, -.07, .0)), (.05, .03, .06), M(INK, grad=0)) for s in (-1, 1)]; [tube([p + Vector((-s * .3, .03, .2)), p + Vector((s * .3, .03, -.24))], .035, W, soft=False) for s in (-1, 1)]


def h_phones():
    m = M('#39b6a6', rough=.25, coat=.8, lo='#17706f'); tube([HC + Vector((math.cos(a) * 1.16, -.05, math.sin(a) * 1.04 - .02)) for a in np.linspace(-.12, PI + .12, 30)], .085, m, soft=False)
    for s in (-1, 1): cyl(HC + Vector((s * 1.0, -.05, -.24)), .36, .26, m, rot=(0, s * PI / 2, 0), bev=.08); cyl(HC + Vector((s * 1.24, -.05, -.24)), .24, .05, M('#ffe27a', emit=.3), rot=(0, s * PI / 2, 0), bev=.02)


def h_flowers():
    tube([HC + Vector((math.cos(a) * 1.06, math.sin(a) * .97, .42 + .05 * math.sin(a * 5))) for a in np.linspace(0, 2 * PI, 40, endpoint=False)], .07, M('#5fb44a', rough=.6), closed=True)
    for i, a in enumerate(np.linspace(-PI, PI, 15, endpoint=False)):
        d = Vector((math.cos(a), math.sin(a), .25)); p = HC + Vector((math.cos(a) * 1.1, math.sin(a) * 1.01, .44)); flower_(p, .24 if i % 2 else .18, ('#ff8fb0', '#ffffff', '#ffc74a', '#c79bff')[i % 4], d=d); feather(p + Vector((0, 0, -.04)), .3, .1, M('#6cc24a'), Matrix.Rotation(a + PI / 2, 3, 'Z') @ Euler((.4, 0, .6)).to_matrix())


def h_crown():
    from kings import crown
    def f(): lathe([(.56, .1), (.5, .46), (.001, .56)], M('#d8323f', rough=.7, coat=0, sheen=.4), squash=(1, .95)); crown((0, 0, 0), .64, n=7); ring((0, 0, .02), .66, .07, GOLD())
    topper(f, z=-.18, rot=(-.08, .1, 0), s=1.12)


def h_shark():
    m, w = M('#5f9fd8', rough=.4, coat=.4, lo='#2c5596', hi='#a5d8ff'), M('#ffffff', rough=.6, sss=.1); dome(m, .02, .13); [ball(HC + Vector((s * .62, -.84, .52)), (.11, .07, .13), EYE()) for s in (-1, 1)]; [ball(HC + Vector((s * .62 - .03, -.91, .57)), .035, WHITE()) for s in (-1, 1)]
    plate([(-.45, -.1), (.5, -.1), (.34, .3), (.3, .82), (-.1, .5)], m, .2, .08, HC + Vector((0, .1, .9)), Matrix.Rotation(-PI / 2, 3, 'Z') @ Euler((PI / 2, 0, 0)).to_matrix(), soft=True)
    for i, a in enumerate(np.linspace(-PI + .25, -.25, 11)): lathe([(.15, .03), (.12, -.05), (.003, -.28)], w, HC + Vector((math.cos(a) * 1.13, math.sin(a) * 1.04, .06 + .3 * math.sin(-a))), (0, 0, 0), 12)
    tube([HC + Vector((math.cos(a) * 1.15, math.sin(a) * 1.07, .08 + .3 * math.sin(-a))) for a in np.linspace(-PI + .1, -.1, 20)], .06, M('#ff8fa0', rough=.4), soft=False)


def h_astro():
    w = M('#ffffff', rough=.25, coat=.8, lo='#b9c6ea'); cap(HC + Vector((0, .06, -.1)), (1.3, 1.2, 1.18), w, (-.5, 0, 0), -.25, 56); ring(HC + Vector((0, -.5, -.18)), .98, .13, w, (PI / 2 - .05, 0, 0), (1.06, .96)); ring(HC + Vector((0, -.6, -.18)), .95, .05, M('#ff8a3c', coat=.6), (PI / 2 - .05, 0, 0), (1.06, .96))
    for s in (-1, 1): cyl(HC + Vector((s * 1.2, .05, -.1)), .28, .18, M('#ff8a3c', coat=.6), rot=(0, s * PI / 2, 0), bev=.06)
    tube([HC + Vector((.8, .1, .8)), HC + Vector((.98, .1, 1.4))], .035, STEEL(), soft=False); ball(HC + Vector((1.0, .1, 1.46)), .1, M('#ff5b52', emit=.6)); star(HC + Vector((0, -.86, .78)), .17, M('#3f7fe0', coat=.5), .3, (PI / 2 - .75, 0, 0))


def h_duck():
    y, o = M('#ffd93f', rough=.35, coat=.6, sss=.1, lo='#f09a1f', hi='#fff2a0'), M('#ff8a2f', rough=.35, coat=.5)
    def f():
        ball((0, .05, .36), (.62, .56, .42), y); feather((0, .5, .45), .5, .2, y, (-.7, 0, 0)); ball((0, -.18, .96), (.42, .4, .38), y); lathe([(.19, 0), (.17, .14), (.05, .3)], o, (0, -.5, .9), (PI / 2, 0, 0), 20, squash=(1, .45)); [ball((s * .17, -.52, 1.04), (.05, .03, .07), EYE()) for s in (-1, 1)]; [ball((s * .6, .05, .42), (.12, .34, .22), y, (0, s * .2, 0)) for s in (-1, 1)]; blush(Round((0, -.18, .96), (.42, .4, .38)), .27, -.06, .07)
    topper(f, z=-.12, s=1.1)


# ── 武器：握的地方在 (0,0,0)，往上是尖 ──────────────────────────────────
def grip(a=-.28, b=.14, r=.07, c='#8a4f35', pom=None): tube([(0, 0, a), (0, 0, b)], r, M(c, rough=.7), soft=False); [ring((0, 0, a + (b - a) * (i + .5) / 4), r, .018, M(deep(c, .3))) for i in range(4)]; ball((0, 0, a - .04), r * 1.5, pom or GOLD())


def blade(w, h, m, z=.24, tip=.35, d=.13, bev=.05): return plate([(-w, 0), (w, 0), (w * 1.04, h - tip), (0, h), (-w * 1.04, h - tip)], m, d, bev, (0, 0, z))


def w_wood(): m = M('#d99a55', rough=.6, coat=.1, bump=.3, scale=5, lo='#a5633a', hi='#f6cd8c'); blade(.17, 1.42, m, .2, .28, .17, .06); line(Flat((0, -.088, .2)), [(0, .1), (0, 1.08)], .02, M('#a5633a')); box((0, 0, .16), (.66, .2, .14), WOOD('#9a5a36'), .05); grip(pom=WOOD('#9a5a36'))
def w_pan(): k = M('#4a5070', rough=.3, metal=.5, coat=.5, lo='#25294a', hi='#8f9ac8'); tube([(0, 0, -.35), (0, 0, .5)], .075, M('#a5563a', rough=.5), soft=False); tube([(0, 0, .45), (0, 0, .7)], .06, k, soft=False); cyl((0, .1, 1.3), .66, .22, k, rot=(PI / 2, 0, 0), bev=.07, seg=56); cyl((0, -.1, 1.3), .56, .03, M('#5b6288', rough=.25, metal=.5, coat=.5), rot=(PI / 2, 0, 0), bev=.01, seg=56); ball((.05, -.15, 1.27), (.33, .05, .28), M('#ffffff', rough=.3, coat=.6)); ball((.06, -.2, 1.3), (.14, .09, .14), M('#ffb52f', rough=.2, coat=.9, sss=.2))
def w_pencil(): cyl((0, 0, -.1), .2, 1.45, M('#ffc22f', rough=.35, coat=.5, lo='#f0912a'), bev=.02, seg=6); lathe([(.2, 0), (.05, .36), (.001, .5)], M('#ffe0bd', rough=.7, lo='#ffe0bd', hi='#3b2740'), (0, 0, 1.35), seg=6, soft=False); cyl((0, 0, -.28), .205, .19, STEEL(), bev=.02); cyl((0, 0, -.5), .19, .24, M('#ff8fa4', rough=.7), bev=.07)
def w_ice(): lathe([(.001, -.45), (.08, -.4), (.36, .55), (.33, .58), (.001, .5)], M('#e8a75a', rough=.7, coat=0, bump=.5, scale=14, lo='#b9703a'), soft=False); blend([ball((0, 0, .78), (.45, .42, .4), M('#ff9fbb')), ball((-.22, -.1, .56), .17, M('#ff9fbb')), ball((.2, -.14, .55), .16, M('#ff9fbb'))], M('#ff9fbb', rough=.45, coat=.3, sss=.2, lo='#f0668f'), .03, 4); ball((0, 0, 1.28), (.37, .35, .33), M('#fff3d8', rough=.45, coat=.3, sss=.2, lo='#f5cd96')); ball((.04, -.02, 1.66), .13, M('#ff3f4f', rough=.15, coat=1)); tube([(.04, -.02, 1.76), (.12, 0, 1.95)], .02, M('#5f9a3f')); [box((x, -.4, z), (.045, .03, .13), M(c), .01, (0, r, 0)) for x, z, c, r in ((-.15, .9, '#ffe04a', .5), (.13, .8, '#5fc8f0', -.6), (-.02, 1.0, '#ffffff', 1.2))]
def w_umbrella(): m = PL('#4f8fe8', '#2450a8', '#9fd0ff'); tube([(0, 0, -.1), (0, 0, -.5), (.1, 0, -.66), (.26, 0, -.62), (.28, 0, -.48)], .06, WOOD('#a5633a')); tube([(0, 0, -.15), (0, 0, .4)], .05, STEEL(), soft=False); lathe([(.1, .1), (.3, .2), (.28, .5), (.16, 1.25), (.05, 1.65), (.001, 1.68)], m, wave=lambda a, v: 1 + .13 * math.cos(a * 6)); ring((0, 0, .48), .27, .045, M('#ffcf3f')); tube([(0, 0, 1.6), (0, 0, 1.84)], .035, STEEL(), soft=False); [lathe([(.06, 0), (.002, -.16)], m, (math.cos(a) * .27, math.sin(a) * .27, .22), seg=10) for a in np.linspace(0, 2 * PI, 6, endpoint=False)]
def w_balloon(): tube([(0, 0, -.3), (.03, 0, .3), (-.03, 0, .7), (0, 0, 1.0)], .022, M('#fff6e6')); lathe([(.04, 1.0), (.08, .94), (.1, 1.03), (.4, 1.35), (.56, 1.78), (.42, 2.16), (.001, 2.32)], M('#ff5f6e', rough=.12, coat=1, sss=.2, lo='#c42350', hi='#ffb0b0')); ball((-.2, -.46, 1.96), (.1, .03, .15), WHITE(), (.3, .5, 0)); tube([(-.07, 0, -.05), (0, 0, 0), (.07, 0, -.05)], .03, M('#fff6e6'))
def w_lantern():
    from props import lantern
    tube([(0, 0, -.45), (0, 0, 1.3), (.1, 0, 1.52), (.42, 0, 1.5)], .055, WOOD('#8a5236')); lantern((.44, 0, .92), .32); ball((0, 0, -.47), .08, GOLD())
def w_star(): tube([(0, 0, -.45), (0, 0, 1.1)], .065, M('#ffffff', rough=.3, coat=.7, lo='#ffb0d0'), soft=False); ring((0, 0, 1.02), .09, .04, GOLD()); star((0, 0, 1.52), .58, M('#ffd94a', rough=.15, coat=1, emit=.35, lo='#ff9a2f', hi='#fff6b0'), .42); star((0, -.16, 1.52), .25, M('#fff6c0', emit=.8), .2); [tube([(s * .05, .05, 1.0), (s * .3, .08, .82), (s * .42, .08, .5)], [.06, .07, .01], M('#ff7fae'), flat=.35) for s in (-1, 1)]
def w_knight(): blade(.2, 1.72, STEEL(), .24, .36, .14, .055); line(Flat((0, -.075, .24)), [(0, .12), (0, 1.25)], .03, M('#8f9ccc', metal=.4)); tube([(-.46, 0, .3), (-.25, 0, .18), (0, 0, .16), (.25, 0, .18), (.46, 0, .3)], [.07, .08, .1, .08, .07], GOLD()); ball((0, -.1, .17), .11, M('#ff3f4f', rough=.08, coat=1, emit=.25)); grip(-.32, .1, .07, '#7a3f5a')
def w_mallet(): tube([(0, 0, -.5), (0, 0, 1.2)], .085, WOOD('#a5633a'), soft=False); cyl((-.68, 0, 1.38), .44, 1.36, WOOD('#d99a55'), rot=(0, PI / 2, 0), bev=.08, seg=48); [ring((x, 0, 1.38), .44, .06, GOLD(), (0, PI / 2, 0)) for x in (-.5, .5)]; star((0, -.45, 1.38), .2, M('#ff5b52', coat=.6), .3)
def w_axe():
    tube([(0, 0, -.6), (0, 0, 1.85)], .08, WOOD('#8a4f45'), soft=False); ball((0, 0, 1.92), .12, GOLD()); ball((0, 0, -.64), .11, GOLD())
    edge = lambda k, x0: [(x0 + .56 * k * math.cos(a), .86 * k * math.sin(a)) for a in np.linspace(1.42, -1.42, 22)]  # 月牙的外沿
    sh = [(0, .17), (.26, .19), (.42, .34)] + edge(1, .42) + [(.42, -.34), (.26, -.19), (0, -.17)]; mid = [(0, .13), (.26, .13), (.4, .26)] + edge(.7, .42) + [(.4, -.26), (.26, -.13), (0, -.13)]
    for s in (-1, 1): plate([(x * s, y) for x, y in sh], STEEL(), .1, .045, (s * .04, 0, 1.38)); plate([(x * s * .82, y) for x, y in mid], M('#7a5fe0', rough=.3, metal=.4, coat=.6), .18, .04, (s * .04, 0, 1.38))
    lathe([(.16, 0), (.2, .1), (.2, .42), (.16, .52)], GOLD(), (0, 0, 1.12)); ball((0, -.2, 1.38), .11, M('#5fe0ff', rough=.08, coat=1, emit=.4))
def w_trident():
    m = M('#39b8d8', rough=.25, metal=.5, coat=.7, lo='#1a5f9a', hi='#a5f2ff'); tube([(0, 0, -.8), (0, 0, 1.25)], .07, m, soft=False); [ring((0, 0, z), .08, .03, GOLD()) for z in (-.5, .35, 1.0)]; ball((0, 0, 1.25), .13, GOLD()); tube([(-.42, 0, 1.62), (-.4, 0, 1.38), (0, 0, 1.25), (.4, 0, 1.38), (.42, 0, 1.62)], .075, GOLD())
    for x, h in ((-.42, .62), (0, .95), (.42, .62)): plate([(-.1, 0), (-.16, .1), (0, h), (.16, .1), (.1, 0)], STEEL(), .1, .04, (x, 0, 1.58 if x else 1.35))
def w_staff():
    tube([(0, 0, -.8), (.03, 0, .4), (0, 0, 1.2)], [.06, .07, .08], WOOD('#7a4a5a')); [tube([(0, 0, 1.15), (s * .3, 0, 1.3), (s * .36, 0, 1.7), (s * .12, 0, 1.96)], [.08, .07, .055, .01], GOLD()) for s in (-1, 1)]; ball((0, 0, 1.6), .25, M('#c48bff', rough=.05, coat=1, emit=.6, lo='#6a2fd0', hi='#ffe0ff')); ball((-.07, -.2, 1.69), (.07, .03, .08), WHITE()); [star((x, -.05, z), r, M('#fff0a0', emit=.8), .3) for x, z, r in ((-.52, 1.9, .09), (.5, 2.02, .07), (.56, 1.3, .06))]; ring((0, 0, 1.12), .1, .035, GOLD())
def w_icesword():
    i = M('#a5ecff', rough=.06, coat=1, emit=.3, lo='#3f9be8', hi='#ffffff'); ob = lathe([(.13, 0), (.2, .25), (.17, 1.15), (.002, 1.72)], i, (0, 0, .28), (0, 0, .5), 6, soft=False, squash=(1, .5)); ob.data.polygons.foreach_set('use_smooth', [False] * len(ob.data.polygons))
    for s in (-1, 1):
        for a, L, z in ((1.05, .62, .22), (1.5, .44, .16)): o = lathe([(.06, 0), (.09, .1), (.002, L)], i, (s * .06, 0, z), (0, s * a, 0), 6, soft=False); o.data.polygons.foreach_set('use_smooth', [False] * len(o.data.polygons))
    ball((0, -.08, .2), .13, M('#4f7df0', rough=.05, coat=1, emit=.4)); grip(-.32, .12, .07, '#3f4f9a', STEEL())
def w_flame():
    P = [(-.14, 0), (-.34, .35), (-.2, .62), (-.38, 1.0), (-.14, 1.3), (-.12, 1.9), (.16, 1.42), (.34, 1.52), (.24, 1.1), (.36, .72), (.2, .45), (.24, .15), (.14, 0)]
    plate(P, M('#ff7a2a', rough=.25, coat=.8, emit=.45, lo='#ffd94a', hi='#e0222f'), .17, .06, (0, 0, .24), soft=True); plate([(x * .5, y * .68 + .1) for x, y in P], M('#ffe86a', emit=1., lo='#fff6c0', hi='#ffb52f'), .2, .05, (0, 0, .24), soft=True)
    tube([(-.44, 0, .34), (-.2, 0, .18), (.2, 0, .18), (.44, 0, .34)], [.03, .1, .1, .03], IRON()); ball((0, -.1, .2), .1, M('#ffcf3f', coat=1, emit=.3)); grip(-.32, .1, .07, '#4a3050', IRON())
def w_dragon():
    s_ = STEEL(); plate([(-.24, 0), (.3, 0), (.36, 1.5), (.02, 2.1), (-.14, 1.7), (-.34, 1.62), (-.24, 1.3), (-.4, 1.2), (-.28, .9), (-.44, .78), (-.26, .5)], s_, .16, .06, (0, 0, .36)); plate([(.02, .05), (.2, .05), (.23, 1.42), (.04, 1.75)], M('#2fb59a', rough=.2, metal=.3, coat=.8, emit=.15, lo='#0f6a80', hi='#8dffd0'), .22, .04, (0, 0, .36))
    g = GOLD(); ball((0, 0, .26), (.3, .17, .2), g); [horn([(s * .2, 0, .32), (s * .46, 0, .36), (s * .62, 0, .62)], .11, g) for s in (-1, 1)]; [ball((s * .12, -.15, .3), (.045, .03, .05), M('#ff3f3f', emit=.9)) for s in (-1, 1)]; lathe([(.1, 0), (.003, .18)], g, (0, -.14, .2), (PI / 2 + .3, 0, 0), 14); grip(-.42, .12, .08, '#a02f4a')


# 打赢每个月的魔王，缴下来的那一件
def spoil(i):
    def f():
        if i == 0: plate([(-.62, -.34), (.62, -.34), (.62, .1), (-.62, .42)], M('#ffcf45', rough=.45, coat=.3, sss=.1, lo='#f09a2c'), .5, .06, (0, 0, 1.45)); [ball((x, -.25, 1.45 + z), (r, .06, r), M('#e8912a', coat=0)) for x, z, r in ((-.3, .06, .13), (.12, -.1, .1), (.42, -.14, .08))]
        if i == 1: S_ = M('#a9aabb', rough=.75, coat=0, bump=.25, scale=7, lo='#66637f'); cyl((0, .2, 1.45), .62, .4, S_, rot=(PI / 2, 0, 0), bev=.08, seg=48); ring((0, -.22, 1.45), .4, .05, S_, (PI / 2, 0, 0)); ball((0, -.22, 1.45), .15, GOLD()); [box((math.cos(k * PI / 4) * .53, -.2, 1.45 + math.sin(k * PI / 4) * .53), (.17, .05, .055), M('#7d7c92', coat=0), .02, (0, -k * PI / 4, 0)) for k in range(8)]
        if i == 2: R = (0, .75, 0); lathe([(.1, 0), (.14, .28), (.28, .7), (.56, .98), (.62, 1.03), (.54, .99), (.18, .46)], M('#ff5f52', rough=.3, coat=.7), (-.2, 0, .95), R); lathe([(.6, .98), (.66, 1.04), (.6, 1.08)], GOLD(), (-.2, 0, .95), R)
        if i == 3: lathe([(.001, 1.5), (.09, 1.3), (.26, .55), (.33, .1), (.2, -.06), (.001, -.08)], M('#ff8a35', rough=.45, coat=.35, lo='#d9511f'), (0, 0, .5), wave=lambda a, v: 1 + .035 * math.sin(v * 34)); [feather((0, 0, .5), .46, .09, M('#6cc24a', lo='#2f7d3a'), Matrix.Rotation(PI + a, 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix()) for a in (-.6, 0, .6)]
        if i == 4: lathe([(.001, -.09), (.62, -.09), (.72, 0), (.62, .1), (.001, .13)], M('#eeb566', rough=.6, coat=.15, bump=.2, lo='#b9713a'), (0, 0, 1.45), (PI / 2, 0, 0), 56); R = random.Random(3); [(lambda a, d: ball((math.cos(a) * d, -.13, 1.45 + math.sin(a) * d), (.045, .02, .025), M('#fffbe6', grad=0), (0, a * 3, 0), seg=12))(R.random() * 6.28, R.random() ** .5 * .58) for _ in range(20)]
        if i == 5:
            m = M('#9b62d9', rough=.3, coat=.6, lo='#4a2590', hi='#d7a8ff'); tube([(math.sin(t * 5.2) * .16, -math.cos(t * 5.2) * .16, -.1 + t * 1.5) for t in np.linspace(0, 1, 28)] + [(0, -.05, 1.62), (.05, -.12, 1.84)], [.03, .08, .1, .1, .09], m, soft=False); ball((.06, -.2, 1.92), (.19, .24, .15), m); [ball((.06 + s * .11, -.36, 1.97), (.035, .03, .05), M('#8dff5a', emit=.7)) for s in (-1, 1)]; tube([(.06, -.42, 1.88), (.06, -.58, 1.84)], .018, M('#ff4f6a'))
        if i == 6: lathe([(.02, 0), (.2, .16), (.11, .7), (.002, 1.0)], STEEL(), (0, 0, 1.3), squash=(1, .45)); plate([(0, -.1), (.85, -.02), (.62, -.28), (.85, -.56), (0, -.54)], M('#ff5b52', rough=.7, coat=0), .05, .015, (.05, 0, 1.2))
        if i == 7: tube([(0, 0, 1.1), (.05, 0, 1.42), (.3, 0, 1.6), (.55, 0, 1.45), (.57, 0, 1.2)], [.075, .08, .075, .07, .06], WOOD('#8d5a38')); lathe([(.001, .02), (.1, 0), (.17, -.14), (.24, -.34), (.3, -.4), (.24, -.41)], GOLD(), (.57, 0, 1.18)); ball((.57, 0, .76), .08, GOLD())
        if i == 8: tube([(0, 0, -.9), (0, 0, 1.9)], .11, M('#e23f3a', rough=.3, coat=.6, lo='#8a1536'), soft=False); [cyl((0, 0, z), .15, .36, GOLD(), bev=.04) for z in (-.95, 1.62)]; ring((0, 0, .5), .115, .03, GOLD())
        if i == 9: tube([(0, 0, -.6), (0, 0, 1.0)], .06, GOLD(), soft=False); lathe([(.07, 0), (.1, .3), (.2, .6), (.46, .82), (.5, .84), (.44, .82), (.1, .4)], GOLD(), (0, 0, .95)); ring((0, 0, .25), .24, .05, GOLD(), (PI / 2, 0, 0), (.7, 1)); plate([(0, 0), (.5, -.06), (.36, -.24), (.5, -.44), (0, -.4)], M('#3f8fe0', rough=.7), .04, .012, (.06, 0, .82))
        if i == 10: tube([(0, 0, -.6), (0, 0, 1.5)], .15, M('#fff3d6', rough=.35, coat=.4, lo='#d9a871'), soft=False); [ball((s * .17, 0, z), .22, M('#fff3d6', rough=.35, coat=.4, lo='#d9a871')) for s in (-1, 1) for z in (-.68, 1.6)]
        if i == 11: box((0, 0, 1.35), (1.1, .46, .88), M('#fffaf0', rough=.8, coat=0, sss=.1, lo='#cfc3ee'), .22); [ball((x * .55, 0, 1.35 + z * .43), .09, M('#ffcf3f')) for x in (-1, 1) for z in (-1, 1)]; star((0, -.24, 1.36), .22, M('#7d8cf0'), .3)
        if i in (0, 1, 2, 3, 4, 5, 6, 7, 11): tube([(0, 0, -.62), (0, 0, {3: .55, 6: 1.36}.get(i, 1.1))], .075, WOOD('#8d5a38'), soft=False); ball((0, 0, -.64), .11, GOLD())
        ring((0, 0, .2), .11, .035, GOLD())
    f()


# ── 背后 ────────────────────────────────────────────────
BK = Vector((0, .42, 1.12))  # 背心


def b_bag(): m = PL('#4f9fe0', '#2a5fa8'); p = BK + Vector((0, .42, -.1)); box(p, (1.3, .8, 1.3), m, .26); box(p + Vector((0, .42, -.2)), (.9, .2, .56), PL('#ffc23f'), .1); [box(p + Vector((s * .7, 0, -.25)), (.2, .5, .6), PL('#ffc23f'), .09) for s in (-1, 1)]; cap(p + Vector((0, .0, .3)), (.7, .48, .42), PL('#3a7fc8'), cut=0); tube([p + Vector((-.2, 0, .7)), p + Vector((-.16, 0, .9)), p + Vector((.16, 0, .9)), p + Vector((.2, 0, .7))], .05, PL('#3a7fc8')); [star(p + Vector((s * .82, 0, -.2)), .15, GOLD(), .4, (PI / 2, 0, s * PI / 2)) for s in (-1, 1)]


def flow(mat, reach=1.75, h=1.0, trim=None, stars=0):
    """迎风往后飘的披风。镜头里主角朝右，披风就往左边扬"""
    def P(u, v):  # u 往后飘多远，v 从上到下
        L_ = (reach + .34) * (.86 + .3 * math.sin(v * 2.6 + .35)); w = .55 + .75 * u ** .9
        return Vector((.34 - L_ * u, .3 + .5 * u + .2 * u * math.sin(v * 8.5 + u * 3), 1.3 - .30 * u + .2 * u * math.sin(u * 5.2 + .2) - v * h * w + .06 * u * math.sin(v * 9 + u * 5)))
    nu, nv = 56, 18; v = [P(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
    ob = mesh(v, [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)], mat); m = ob.modifiers.new('s', 'SOLIDIFY'); m.thickness = .07
    tube([P(1, i / 20) for i in range(21)], .05, trim or GOLD(), soft=False)
    for i, (u, v) in enumerate(((.26, .3), (.38, .66), (.47, .22), (.55, .5), (.6, .86), (.68, .28), (.74, .64), (.83, .14), (.86, .46), (.9, .84), (.96, .3))[:stars]): star(P(u, v) + Vector((0, -.1, 0)), (.13, .085, .1)[i % 3], M('#ffe88a', emit=1.), .3)


def b_leaf():
    for i, (u, L, c) in enumerate(((-1.5, 1.35, '#4fa845'), (-1.12, 1.5, '#63bb49'), (-.72, 1.45, '#7ccf52'), (-.3, 1.3, '#96e05f'), (.25, 1.2, '#7ccf52'))): feather(BK + Vector((.05 * i - .1, .1 + .05 * i, .14)), L, .34, M(c, rough=.5, coat=.2, lo='#2f7d4a', hi='#c5f58a'), Matrix.Rotation(PI - u * .78 - .0, 3, 'Y') @ Euler((PI / 2 + .12, 0, 0)).to_matrix())
def b_cape(): flow(M('#e8453f', rough=.7, coat=0, lo='#9a1f3f', hi='#ff7a62'))
def b_star(): flow(M('#4350c8', rough=.4, coat=.5, lo='#22206e', hi='#8f7ff5'), 1.95, 1.05, stars=13)


def b_bat():
    k, r = M('#4a3a72', rough=.5, coat=.3, lo='#2a1d4a'), M('#d9486a', rough=.5, lo='#8a2450', hi='#ff8a9a')
    for s in (-1, 1):
        R, o, K = Euler((0, 0, s * -.12)).to_matrix(), BK + Vector((s * .16, .16, .05)), 1.3; q = lambda x, y, d=0: o + R @ Vector((s * x * K, d, y * K))
        plate([(s * x * K, y * K) for x, y in ((0, -.1), (.45, .5), (1.15, .78), (1.62, .42), (1.36, .2), (1.3, -.16), (1.0, .0), (.82, -.42), (.5, -.14), (.2, -.42))], r, .06, .02, o, R @ Euler((PI / 2, 0, 0)).to_matrix())
        tube([q(0, -.1, -.03), q(.45, .5, -.05), q(1.15, .78, -.03)], [.1, .085, .05], k); [tube([q(1.15, .78, -.04), q((1.15 + x) / 2 + .05, (.78 + y) / 2, -.06), q(x, y, -.02)], [.05, .045, .02], k) for x, y in ((1.62, .42), (1.3, -.16), (.82, -.42))]; lathe([(.06, 0), (.003, .24)], BONE_(), q(1.15, .78), (0, s * .4, 0), 12)


def BONE_(): return M('#fff3d6', rough=.35, coat=.4, lo='#d9a871')


def wings(mats, L=1.75, n=7, w=.22, a0=.92, a1=2.25):  # 张开的大翅膀：最上面那根最长
    for s in (-1, 1):
        for i in range(n): k = i / (n - 1); a = s * (a0 + (a1 - a0) * k); feather(BK + Vector((s * .12, .12 + .04 * i, .06 - .03 * i)), L * (1 - .5 * k ** 1.3), w, mats[min(len(mats) - 1, int(k * len(mats)))], Matrix.Rotation(a, 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix())
        for i in range(4): k = i / 3; a = s * (a0 + .12 + (a1 - a0) * .8 * k); feather(BK + Vector((s * .12, -.04 + .035 * i, .04)), L * .55 * (1 - .35 * k), w * .9, mats[0], Matrix.Rotation(a, 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix())


def b_angel(): wings([M('#ffffff', rough=.6, coat=.1, sss=.2, lo='#c5d4f8'), M('#f2f6ff', rough=.6, lo='#b5c6f0'), M('#dfe9ff', rough=.6, lo='#a9bcec')])
def b_phoenix(): R1, O, Y = M('#ff5b3f', rough=.5, emit=.1, lo='#b81f3a', hi='#ff9a4a'), M('#ff9a35', rough=.5, emit=.15, lo='#e0522a', hi='#ffd05c'), M('#ffd24a', rough=.5, emit=.25, lo='#f0922c', hi='#fff0a0'); wings([R1, O, Y], 2.1, 8, .25, .8, 2.3)


def b_jet():
    m = M('#ff5b4f', rough=.25, coat=.9, lo='#b0233f')
    for s in (-1, 1):
        p = BK + Vector((s * .5, .42, .08)); lathe([(.18, -.6), (.34, -.5), (.38, 0), (.33, .46), (.001, .84)], m, p); ring(p + Vector((0, 0, .18)), .375, .05, STEEL()); ring(p + Vector((0, 0, -.28)), .375, .05, M('#fff6e6')); lathe([(.2, 0), (.3, -.24), (.24, -.24)], IRON(), p + Vector((0, 0, -.58)))
        lathe([(.22, 0), (.25, -.14), (.13, -.52), (.002, -.9)], M('#ffd94a', emit=1.6, lo='#ff6a1f', hi='#fff6b0'), p + Vector((0, 0, -.8))); plate([(0, -.3), (s * .42, -.52), (s * .36, -.1), (0, .25)], M('#fff6e6', rough=.3, coat=.6), .08, .03, p + Vector((s * .32, 0, -.1)))
    box(BK + Vector((0, .36, .05)), (.6, .4, .8), IRON(), .1)


# 名字、哪一格、稀有度（0 普通 1 稀有 2 史诗 3 传说）、怎么捏；帽子最后一项：翘起来的那撮头发还露不露
HATS = {'小芽': (h_sprout, 0), '草帽': (lambda: big(h_straw), 0), '贝雷帽': (h_beret, 0), '厨师帽': (lambda: big(h_chef, 1.08, -.05), 0), '睡帽': (lambda: big(h_night), 0), '猫耳朵': (h_cat, 1), '兔耳朵': (h_bunny, 1), '蘑菇帽': (h_shroom, 0), '巫师帽': (lambda: big(h_wizard), 0), '圣诞帽': (lambda: big(h_xmas), 0), '海盗帽': (h_pirate, 0), '耳机': (h_phones, 1), '花环': (h_flowers, 1), '皇冠': (h_crown, 0), '鲨鱼帽': (lambda: big(h_shark, 1.1, -.05), 0), '宇航帽': (lambda: big(h_astro, 1.1, -.02), 0), '小黄鸭': (h_duck, 0)}
ARMS = {'木剑': w_wood, '平底锅': w_pan, '大铅笔': w_pencil, '冰淇淋': w_ice, '雨伞': w_umbrella, '气球': w_balloon, '小灯笼': w_lantern, '星星棒': w_star, '骑士剑': w_knight, '大木槌': w_mallet, '双刃斧': w_axe, '三叉戟': w_trident, '法杖': w_staff, '冰晶剑': w_icesword, '火焰刀': w_flame, '屠龙剑': w_dragon}
SPOIL = ['奶酪锤', '石磨锤', '大喇叭', '胡萝卜枪', '大饼拍', '蛇信杖', '烈马枪', '铃铛拐', '如意棍', '冲锋号', '大骨棒', '瞌睡枕']
BACK = {'小书包': b_bag, '叶子披风': b_leaf, '红披风': b_cape, '蝙蝠翅膀': b_bat, '天使翅膀': b_angel, '喷气背包': b_jet, '凤凰翅膀': b_phoenix, '星空披风': b_star}

if __name__ == '__main__':
    import sys, time, hero as H_
    O, which, t = sys.argv[1], sys.argv[2], time.time()
    body = ['cape', 'legN', 'legF', 'body', 'armN', 'armF', 'head', 'hair']
    if which == 'hat':
        names = list(HATS)[int(sys.argv[3])::int(sys.argv[4])]
        for n in names:
            studio(8); H_.hero()
            with part('hat'): HATS[n][0]()
            shot(f'{O}/hat_{list(HATS).index(n):02d}.png', 62, (270, 270), (.5, .93), 10, show=body + ['hat', 'eye:happy'] + (['ahoge'] if HATS[n][1] else []), turn=30)
    if which == 'arm':
        L = list(ARMS.items()) + [(n, lambda i=i: spoil(i)) for i, n in enumerate(SPOIL)]
        for i, (n, f) in enumerate(L):
            if i % int(sys.argv[4]) != int(sys.argv[3]): continue
            studio(8)
            with part('arm'): f()
            shot(f'{O}/arm_{i:02d}.png', 72, (190, 260), (.5, .74), 8, show=['arm'], turn=22)
    if which == 'back':
        for i, (n, f) in enumerate(BACK.items()):
            studio(8); H_.hero()
            with part('back'): f()
            shot(f'{O}/back_{i:02d}.png', 62, (330, 270), (.5, .93), 10, show=body[1:] + ['back', 'ahoge', 'eye:ok'], turn=30)
    print('ok', which, round(time.time() - t, 1))
