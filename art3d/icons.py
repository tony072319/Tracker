"""图标：金币、宝石、宝箱、武器、六类事、六个招式、心情、导航。都站在原点附近，大约占 2 个单位，正脸朝镜头。"""
from town import *
import hero as H_
from mobs import mob

Z1 = Vector((0, 0, 1.))
def tip(fn, *a, rot=(0, 0, 0), s=1., up=1., **k): group(fn, *a, loc=(0, 0, up), rot=rot, s=s, **k)


def coin(r=.95, d=.24, mark=1):
    cyl((0, d / 2, 0), r, d, GOLD(), rot=(PI / 2, 0, 0), bev=.06, seg=56); ring((0, -d / 2, 0), r * .84, .055, M('#ffdf6a', metal=.5, rough=.2, coat=.6), (PI / 2, 0, 0))
    if mark: star((0, -d * .55, 0), r * .5, M('#fff0a8', metal=.35, rough=.2, coat=.8, lo='#ffb52f', hi='#fffbe0'), .4)


def gem(c='#35c8e8', lo='#1a6fd0', hi='#b8f6ff', s=1.):  # 强化石
    m = M(c, rough=.06, coat=1, emit=.18, lo=lo, hi=hi); n = 6; v = [(0, 0, -1.0)] + [(math.cos(a) * .86, math.sin(a) * .5, .25) for a in np.linspace(0, 2 * PI, n + 1)[:-1] + .0] + [(math.cos(a) * .52, math.sin(a) * .32, .72) for a in np.linspace(0, 2 * PI, n + 1)[:-1] + PI / 6]
    f = [(0, 1 + (i + 1) % n, 1 + i) for i in range(n)] + [(1 + i, 1 + (i + 1) % n, 7 + i) for i in range(n)] + [(1 + (i + 1) % n, 7 + (i + 1) % n, 7 + i) for i in range(n)] + [tuple(range(7, 13))]
    ob = mesh([tuple(c * s for c in p) for p in v], f, m, smooth=False); b = ob.modifiers.new('b', 'BEVEL'); b.width, b.segments = .035, 2


def bolt(c='#ffd23a'): plate([(x / 30, y / 30) for x, y in ((6, 30), (-20, -4), (-3, -4), (-8, -30), (20, 6), (3, 6))], M(c, rough=.2, coat=.9, emit=.12, lo='#ffa01f', hi='#fff59a'), .42, .09)


CHEST = [dict(b='#b9763f', t='#c98a4f', m=IRON, g='#8fd06a'), dict(b='#4a8fe0', t='#5fa6f2', m=STEEL, g='#7fe6ff'), dict(b='#8a55d8', t='#a070f0', m=GOLD, g='#ff9fe6'), dict(b='#e0503f', t='#ff6f52', m=GOLD, g='#ffe27a')]
def chest(k=0, open_=0):
    o = CHEST[k]; w, d, h = 1.9, 1.2, .95; B = WOOD(o['b']) if k == 0 else M(o['b'], rough=.3, coat=.7); T_ = WOOD(o['t']) if k == 0 else M(o['t'], rough=.3, coat=.7); m = o['m']()
    box((0, 0, h / 2), (w, d, h), B, .09); [box((x, 0, h / 2), (.2, d + .07, h + .04), m, .04) for x in (-.74, .74)]; box((0, 0, .08), (w + .08, d + .08, .16), m, .04)
    def lid():
        v = []; n = 14
        for x in (-w / 2, w / 2): v += [(x, -d / 2 + d / 2 * (1 - math.cos(a)), .62 * math.sin(a) * 1.0) for a in np.linspace(0, PI, n + 1)]
        f = [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)] + [tuple(range(n + 1)), tuple(range(n + 1, 2 * n + 2))[::-1], (0, n + 1, 2 * n + 1, n)]; ob = mesh(v, f, T_); b = ob.modifiers.new('b', 'BEVEL'); b.width, b.segments = .06, 4; ob.modifiers.new('e', 'EDGE_SPLIT')
        for x in (-.74, .74): tube([(x, -d / 2 * math.cos(a) * 1.02, .62 * math.sin(a) * 1.03) for a in np.linspace(0, PI, 16)], .1, m, soft=False, flat=.6, up=(1, 0, 0))
        box((0, -d / 2 - .01, .02), (w + .08, .12, .16), m, .04)
    if open_:
        group(lambda: group(lid, loc=(0, -d / 2, 0)), loc=(0, d / 2, h), rot=(-1.15, 0, 0)); ball((0, 0, h - .04), (.84, .5, .16), M(o['g'], emit=2.2, lo=o['g'], hi='#ffffff')); R = random.Random(4)
        [cyl((R.uniform(-.6, .6), R.uniform(-.34, .3), h + R.uniform(.0, .16)), .17, .05, GOLD(), rot=(R.uniform(-.7, .7), R.uniform(-.7, .7), 0), bev=.015, seg=22) for _ in range(13)]; star((.05, -.12, h + .42), .26, M('#fff0a0', emit=.9, lo='#ffcf3f', hi='#ffffff'))
    else: group(lid, loc=(0, 0, h))
    if not open_: box((0, -d / 2 - .06, h - .02), (.42, .14, .46), m if k else GOLD(), .06); ball((0, -d / 2 - .15, h + .02), .07, M(INK, grad=0)); box((0, -d / 2 - .14, h - .1), (.05, .05, .14), M(INK, grad=0), .01)
    if k == 3: [star((s * .38, -d / 2 - .03, .5), .13, GOLD(), .5) for s in (-1, 1)]; not open_ and [lathe([(.1, 0), (.003, .34)], GOLD(), (x, 0, h + .6), (0, x * .5, 0), 12, soft=False) for x in (-.5, 0, .5)]


def sword(c=None, g=None): import gear; gear.ARMS['骑士剑']()
def swords():
    import gear
    for s in (-1, 1): group(gear.ARMS['骑士剑'], loc=(s * .74, s * .1, -.78), rot=(0, -s * .74, 0), s=1.06)


def shield(): P = svg('M-26-24C-14-22-6-26 0-32C6-26 14-22 26-24C28 2 18 22 0 32C-18 22-28 2-26-24Z', 1 / 32); plate(P, GOLD(), .3, .08); plate([(x * .8, y * .8) for x, y in P], M('#4f9fe8', rough=.25, coat=.8), .34, .06); star((0, -.2, .02), .4, M('#ffffff', rough=.3, coat=.6, lo='#cfe0ff'), .4)
def hearty(c='#ff4f6a'): heart((0, 0, 0), 1.0, M(c, rough=.16, coat=1, lo='#c01f56', hi='#ff9a9a'), .62); ball((-.4, -.36, .36), (.17, .07, .12), WHITE(), (0, -.6, 0))
def stary(): star((0, 0, 0), 1.05, M('#ffd93a', rough=.2, coat=.9, emit=.12, lo='#ffae1f', hi='#fff6a8'), .42)
def crown(): import gear; group(gear.HATS['皇冠'][0], loc=-(H_.HEAD + Vector((0, .1, 1.2))) * 1.5, s=1.5)
def cup_(): group(cup, loc=(0, 0, -.72), s=1.4)
def lock(): box((0, 0, -.28), (1.3, .6, 1.05), M('#ffc53a', rough=.25, coat=.8, lo='#d97f1f', hi='#ffec9a'), .16); tube([(-.42, 0, .2), (-.42, 0, .6), (0, 0, .98), (.42, 0, .6), (.42, 0, .2)], .13, STEEL()); cyl((0, -.28, -.2), .15, .06, M(INK, grad=0), rot=(PI / 2, 0, 0)); box((0, -.33, -.42), (.11, .05, .3), M(INK, grad=0), .02)
def target(): [cyl((0, .14 - i * .07, 0), r, .2, M(c, rough=.35, coat=.5), rot=(PI / 2, 0, 0), bev=.04, seg=56) for i, (r, c) in enumerate(((1., '#ff5b52'), (.74, '#ffffff'), (.48, '#ff5b52'), (.22, '#ffcf3f')))]; group(lambda: (tube([(0, 0, 0), (0, 0, 1.25)], .06, WOOD('#8a5236'), soft=False), [plate([(0, .0), (.24, .18), (.24, .55), (0, .36)], M('#6fcf74'), .05, .01, (0, 0, .85), (PI / 2, 0, a)) for a in (0, 2.1, 4.2)], lathe([(.12, .05), (.002, -.25)], STEEL(), soft=False)), loc=(0, -.28, 0), rot=(.95, .55, 0))
def gift(c='#ff6b7e', r='#ffdf5a'): box((0, 0, -.3), (1.45, 1.1, 1.15), M(c, rough=.35, coat=.5), .08); box((0, 0, .36), (1.65, 1.3, .36), M(glow(c, .15), rough=.35, coat=.5), .08); R = M(r, rough=.3, coat=.6, lo='#ff9f2f'); box((0, -.02, -.28), (.3, 1.14, 1.2), R, .03); box((0, -.02, .37), (.32, 1.34, .4), R, .03); [tube([(0, -.1, .56), (s * .34, -.14, .98), (s * .72, -.12, .86), (s * .46, -.12, .6), (0, -.1, .56)], .1, R) for s in (-1, 1)]; ball((0, -.16, .6), .16, R)
def scroll(): P = M('#fff0c8', rough=.7, coat=0, lo='#eec98a'); box((0, 0, 0), (1.3, .12, 1.45), P, .03); [cyl((-.82, 0, z), .17, 1.64, P, rot=(0, PI / 2, 0), bev=.04) for z in (.76, -.76)]; [cyl((x, 0, z), .1, .18, M('#e0584a'), rot=(0, PI / 2, 0), bev=.03) for z in (.76, -.76) for x in (-.98, .8)]
def map_(): [plate([(x0, -.72 + (i % 2) * .16), (x0 + .62, -.56 - (i % 2) * .16), (x0 + .62, .72 - (i % 2) * .16), (x0, .56 + (i % 2) * .16)], M('#ffeab8' if i % 2 else '#fff6da', rough=.7, coat=0), .1, .02) for i, x0 in enumerate((-.93, -.31, .31))]; [ball((x, -.1, z), .07, M('#ff8a4a', coat=.3)) for x, z in ((-.68, -.32), (-.42, -.1), (-.12, -.2), (.14, .04))]; group(lambda: (lathe([(.001, 0), (.08, .1), (.3, .5), (.3, .66), (.16, .86), (.001, .92)], M('#ff4f52', rough=.2, coat=1)), ball((0, -.24, .6), (.13, .1, .13), WHITE())), loc=(.52, -.14, -.02))
def island(): lathe([(.001, -.55), (.5, -.45), (.95, -.06), (1.0, .06), (.001, .08)], M('#c9925f', rough=.8, coat=0), squash=(1, .8)); lathe([(.001, .05), (.95, .05), (1.02, .14), (.9, .24), (.001, .28)], LEAF('#7fd05a'), squash=(1, .8)); group(kin1, loc=(-.18, 0, .16), s=.0) if 0 else None; group(tree, loc=(.5, .1, .2), s=.46); box((-.3, 0, .52), (.66, .55, .5), WALL(), .04); group(gable, .66, .55, .38, ROOF('#ff7a6a'), 0, .08, loc=(-.3, 0, .78)); door((-.3, -.28, .28), .2, .34); ball((.05, -.1, -.62), (1.35, 1.1, .1), M('#6fd6ee', rough=.1, coat=1, grad=0))
def cogy(): cog(1.0, 8, M('#9aa6d0', metal=.5, rough=.3, coat=.5), .36); ring((0, -.16, 0), .46, .07, STEEL(), (PI / 2, 0, 0))
def flame(): lathe([(.001, -.95), (.5, -.85), (.72, -.35), (.5, .2), (.22, .6), (.02, 1.05)], M('#ff7a1f', rough=.3, coat=.6, emit=.35, lo='#e8352f', hi='#ffc23a'), squash=(1, .7), wave=lambda a, v: 1 + .12 * math.sin(a * 3 + v * 7) * v); ball((0, -.36, -.45), (.36, .2, .44), M('#ffe25a', emit=.8, lo='#ffb52f', hi='#fffbd0')); tube([(-.45, 0, -.1), (-.62, 0, .25), (-.5, 0, .6)], [.22, .14, .01], M('#ff8f2f', emit=.35, lo='#e8452f', hi='#ffc23a')); tube([(.45, 0, 0), (.6, 0, .25), (.55, 0, .45)], [.2, .12, .01], M('#ff8f2f', emit=.35, lo='#e8452f', hi='#ffc23a'))
def bagy(): lathe([(.001, -.95), (.7, -.9), (.92, -.45), (.78, .1), (.42, .42), (.36, .5), (.5, .74), (.001, .76)], M('#e0a050', rough=.7, coat=.05, lo='#a8622f', hi='#ffd08a'), squash=(1, .8)); ring((0, 0, .48), .42, .09, M('#ff6b5e'), squash=(1, .82)); group(coin, .42, .1, loc=(0, -.72, -.3), rot=(.25, 0, 0))
def clock(): cyl((0, .15, 0), 1.0, .3, M('#ff7a6a', rough=.3, coat=.7), rot=(PI / 2, 0, 0), bev=.08, seg=56); cyl((0, -.12, 0), .8, .08, M('#fffaf0', rough=.4), rot=(PI / 2, 0, 0), seg=56); tube([(0, -.24, 0), (0, -.24, .5)], .06, INK, soft=False); tube([(0, -.24, 0), (.34, -.24, -.14)], .06, INK, soft=False); ball((0, -.25, 0), .1, GOLD())
def burst(): plate(star2d(1.05, .62, 9), M('#ffcf3f', rough=.3, coat=.6, lo='#ff8a1f', hi='#fff3a0'), .2, .05); plate(star2d(.72, .6, 9, 1.2), M('#ff5b4a', rough=.3, coat=.6), .3, .05); [box((0, -.24, .1), (.17, .1, .56), WHITE(), .04), ball((0, -.24, -.36), .1, WHITE())]
def mic(): lathe([(.001, -.05), (.42, 0), (.46, .5), (.42, .95), (.001, 1.02)], M('#ff6b7e', rough=.3, coat=.8), (0, 0, -.1)); [ring((0, 0, z), .455, .03, M('#ffd0d8')) for z in (.2, .4, .6)]; tube([(-.64, 0, .3), (-.6, 0, -.1), (0, 0, -.5), (.6, 0, -.1), (.64, 0, .3)], .07, STEEL()); tube([(0, 0, -.5), (0, 0, -.9)], .07, STEEL(), soft=False); cyl((0, 0, -1.0), .42, .12, STEEL())
def paws(): m = M('#ff9fb0', rough=.5, coat=.3); ball((0, 0, -.3), (.62, .26, .5), m); [ball((x, 0, z), (r, .22, r * 1.25), m) for x, z, r in ((-.72, .15, .22), (-.28, .58, .25), (.28, .58, .25), (.72, .15, .22))]
def hourglass(): [box((0, 0, z), (1.2, .8, .18), WOOD('#a5633a'), .06) for z in (-.9, .9)]; lathe([(.001, -.82), (.5, -.8), (.52, -.5), (.1, 0), (.52, .5), (.5, .8), (.001, .82)], M('#d8f2ff', rough=.05, coat=1, alpha=.35)); lathe([(.001, -.8), (.44, -.78), (.36, -.5), (.001, -.2)], M('#ffcf3f', emit=.2)); lathe([(.001, .02), (.3, .32), (.3, .36), (.001, .38)], M('#ffcf3f', emit=.2)); [cyl((s * .5, 0, -.85), .05, 1.7, GOLD()) for s in (-1, 1)]
def note_(): box((0, .05, 0), (1.35, .3, 1.7), M('#ff8a6a', rough=.4, coat=.4), .08); box((.05, 0, 0), (1.22, .3, 1.56), M('#fffaf0', rough=.8, coat=0), .03); box((0, -.14, 0), (1.35, .08, 1.7), M('#ff7a5f', rough=.4, coat=.4), .03); box((.05, -.2, .25), (.8, .05, .5), M('#fff0d0'), .03); [tube([(-.72, -.1, z), (-.82, -.2, z), (-.64, -.24, z)], .04, STEEL()) for z in (-.5, -.17, .17, .5)]; group(lambda: (cyl((0, 0, 0), .09, 1.1, M('#ffcf3f'), seg=6), lathe([(.09, 0), (.001, -.24)], M('#ffe3cd', lo='#4a2b3f', hi='#ffe3cd'), soft=False, seg=6)), loc=(.3, -.34, -.62), rot=(0, .5, 0))


# ── 六类事 ──────────────────────────────────────────────
def c_body(): group(dumbbell, M_ if 0 else '#5b6bd0', s=2.3, rot=(0, .5, 0))
def c_study():
    for s in (-1, 1): plate([(0, -.55), (s * .95, -.4), (s * .95, .62), (0, .42)], M(C[1], rough=.4, coat=.4), .1, .03, (0, .12, 0), (PI / 2, 0, -s * .28)); plate([(0, -.48), (s * .88, -.33), (s * .88, .6), (0, .42)], M('#fffaf0', rough=.8, coat=0, lo='#e8d8c8'), .16, .03, (0, -.02, 0), (PI / 2, 0, -s * .28)); [line_(s, z) for z in (.3, .08, -.14)]
def line_(s, z): box((s * .46, -.27, z + .06), (.52, .03, .05), M('#cdb4f0', grad=0), .01, (0, -s * .15, -s * .28))
def c_work(): group(hammer, .78, loc=(-.18, 0, -.6), rot=(0, .6, 0))
def hammer(s=1.): box((0, 0, 1.5 * s), (1.5 * s, .75 * s, .8 * s), M('#6fa8e8', metal=.35, rough=.28, coat=.6), .12 * s); [box((x * s * .62, 0, 1.5 * s), (.2 * s, .82 * s, .88 * s), GOLD(), .05 * s) for x in (-1, 1)]; tube([(0, 0, -.55 * s), (0, 0, 1.1 * s)], .14 * s, WOOD('#a5633a'), soft=False); [ring((0, 0, z * s), .15 * s, .05 * s, M('#ff6b5e')) for z in (-.3, -.1)]
def c_life(): m = M('#ffa03a', rough=.3, coat=.8, lo='#ef6a2a', hi='#ffd27a'); tube([(0, 0, -1.0), (.02, 0, -.3)], .09, M('#5fb84a'), soft=False); [feather((0, .02, -.85), .75, .24, M('#6fcf5a', rough=.4, coat=.3), Matrix.Rotation(s * 1.05, 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix()) for s in (-1, 1)]; [ball((math.cos(a) * .48, 0, .32 + math.sin(a) * .48), (.33, .16, .33), m, seg=24) for a in np.linspace(0, 2 * PI, 7)[:-1]]; ball((0, -.1, .32), (.32, .2, .32), M('#fff0a0', rough=.4, coat=.4, lo='#ffd23a')); eyes(Round((0, -.1, .32), (.32, .2, .32)), .12, .03, .055, sets=('ok',)); mouth(Round((0, -.1, .32), (.32, .2, .32)), 0, -.09, .07, sets=('ok',))
def c_cash(): bagy()
def c_kin(): hearty('#ff6f8a')


# ── 六个招式和大招用的东西（也拿去做特效）───────────────────────────────
def boot(): m = M('#3ab8a8', rough=.3, coat=.7, lo='#17707f', hi='#8ff0d8'); blend([tube([(0, 0, .7), (0, 0, -.1)], .36, m, soft=False), ball((0, 0, -.25), (.4, .4, .34), m), ball((-.42, 0, -.36), (.6, .38, .3), m)], m, .04, 4); ring((0, 0, .78), .36, .1, M('#fff3d8', rough=.7)); box((-.28, 0, -.66), (1.35, .74, .16), M('#fff3d8', rough=.7), .07); [lathe([(.16, 0), (.003, .42)], GOLD(), (-.98, y, -.34), (0, -PI / 2, 0), 14, soft=False) for y in (-.18, .18)]
def page(): v = [(x * .62, .18 * math.sin(x * 2.6 + y), y * .82) for y in np.linspace(-1, 1, 12) for x in np.linspace(-1, 1, 12)]; mesh(v, [(j * 12 + i, j * 12 + i + 1, j * 12 + i + 13, j * 12 + i + 12) for j in range(11) for i in range(11)], M('#fffaf0', rough=.8, coat=0, lo='#d8c8f0', hi='#ffffff')).modifiers.new('s', 'SOLIDIFY').thickness = .04; [tube([(x * .62, .18 * math.sin(x * 2.6 + y) - .04, y * .82) for x in np.linspace(-.66, .66 if y < .5 else .2, 10)], .035, M('#9f84e8', grad=0), soft=False) for y in (-.55, -.18, .18, .55)]
def vine(): m = M('#4fb84a', rough=.4, coat=.4, lo='#1f6f4a', hi='#a8ea6a'); tube([(-.5, 0, -1.), (-.1, -.1, -.5), (.35, 0, -.1), (.1, .1, .35), (-.3, 0, .6), (-.2, -.1, 1.0), (.2, 0, 1.15), (.35, 0, .9)], [.3, .27, .23, .19, .15, .11, .07, .03], m); [lathe([(.1, 0), (.003, .34)], M('#eaffb0', lo='#8fd05a'), p, r, 12, soft=False) for p, r in (((.1, -.1, -.55), (0, -.9, 0)), ((.5, 0, 0), (0, 1.3, 0)), ((-.05, .1, .2), (0, -1.5, 0)), ((-.42, 0, .55), (0, -1.2, 0)))]; [feather(p, .5, .17, M('#8fe05a', rough=.4, coat=.3, lo='#3f9a3c'), Matrix.Rotation(a, 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix()) for p, a in (((.3, -.15, -.25), 1.7), ((.05, 0, .42), .8), ((-.3, -.1, -.75), -1.3))]
def k_coins(): [group(coin, .5, .14, loc=(x, y, z), rot=(0, 0, r)) for x, y, z, r in ((-.5, .1, .5, .5), (.45, 0, .72, -.6), (-.2, -.2, -.25, .1), (.62, .05, -.1, .8), (-.62, 0, -.68, -.4), (.25, -.1, -.85, .4))]
def k_hearts(): [heart((x, y, z), s, M(c, rough=.16, coat=1, lo='#c8285a', hi='#ffb0a8'), .62, (PI / 2, a, 0)) for x, y, z, s, c, a in ((-.32, 0, .1, .72, '#ff5b78', .2), (.5, -.1, -.3, .5, '#ff8fa0', -.3), (.42, .1, .62, .32, '#ffb0c0', -.1))]
def k_kick(): group(boot, loc=(.05, 0, .1), rot=(0, .5, 0), s=.95); [tube([(math.cos(a) * 1.0 + .0, .3, math.sin(a) * .55 - .3) for a in np.linspace(a0, a0 + 2.2, 14)], [.02, .09, .07, .01], M('#bff5ea', emit=.5, alpha=.95), soft=False) for a0 in (.3, 3.4)]
def k_pages(): [group(page, loc=(x, y, z), rot=(.2, r, .3), s=s) for x, y, z, r, s in ((-.45, .2, -.1, -.35, .8), (.35, 0, .15, .25, .85), (.1, -.3, -.55, -.9, .5))]
def k_hammer(): group(hammer, .8, loc=(.35, 0, -.75), rot=(0, -.55, 0)); [lathe([(.1, 0), (.003, .4)], M('#ffe27a', emit=.6), (-.75 + math.cos(a) * .2, -.1, -.5 + math.sin(a) * .2), (0, PI / 2 - a, 0), 10, soft=False) for a in (2.0, 2.9, 3.8, 4.7)]
def ult(): group(gear_('屠龙剑'), loc=(-.5, -.15, -.85), rot=(0, .6, 0), s=1.05); star((0, .25, 0), 1.1, M('#ff7ad0', rough=.2, coat=.9, emit=.25, lo='#a040f0', hi='#ffd0f0'), .25); [star((x, -.2, z), .18, M('#fff3a0', emit=.9), .4) for x, z in ((-.75, .55), (.75, -.5))]
def gear_(n):
    import gear
    return gear.ARMS[n]


def moodface(i):  # 五种心情：很糟 低落 还行 开心 超棒
    H_.head(); [[D.objects.remove(o) for o in PARTS.pop(n)] for n in list(PARTS) if n.startswith('eye:')]; sf = H_.face_on(); g, v, e = .33, -.06, .185; T_ = M('#7fd4ff', rough=.08, coat=1, lo='#3fa0f0', hi='#d8f6ff')
    with part('head'):
        if i in (1, 2): eyes(sf, g, v, e, brow='#6b3550' if i == 2 else None, sets=('ok',))
        if i == 3: eyes(sf, g, v, e, sets=('happy',)); line(sf, arc(0, -.36, .14, -.1), .027, INK, up=.004, soft=False)
        if i == 2: line(sf, arc(0, -.37, .1, -.03), .026, INK, up=.004, soft=False)
        if i == 4:
            for s in (-1, 1): p, n = sf.at(s * g, v, .03); star(p, .21, M('#ffd23a', rough=.2, coat=.9, emit=.3, lo='#ff9f1f', hi='#fff6a8'), .25, facing(n) @ Euler((PI / 2, 0, 0)).to_matrix())
            mouth(sf, 0, -.36, .27, sets=('happy',))
        if i < 2:
            for s in (-1, 1): line(sf, [(s * (g - .13), v + .33), (s * (g + .17), v + .22)], .03, INK, up=.02, soft=False)
        if i == 1: line(sf, arc(0, -.45, .11, .075), .026, INK, up=.004, soft=False); p, n = sf.at(.5, -.3, .02); ball(p, (.075, .05, .1), T_)
        if i == 0:
            eyes(sf, g, v, e, sets=('hurt',)); mouth(sf, 0, -.42, .24, sets=('fight',))
            for s in (-1, 1): tube([sf.at(s * (g + .04 + k * .05), v - .1 - k * .16, .0)[0] for k in range(5)], [.06, .085, .09, .1, .06], T_, flat=.5)
    for n in list(PARTS):
        if n.startswith('eye:'): PARTS.setdefault('head', []).extend(PARTS.pop(n))
    for L in PARTS.values():
        for o in L: o.matrix_world = Matrix.Translation(-(H_.HEAD + Vector((0, 0, .12)))) @ o.matrix_world


def cub(c): mob(c, 0); keep = ('body', 'eye:fight'); [[D.objects.remove(o) for o in PARTS.pop(n)] for n in list(PARTS) if n not in keep]


# ── 商店里的奖励 ──────────────────────────────────────────
def tea():
    lathe([(.001, -1.0), (.5, -.98), (.56, -.9), (.74, .42), (.74, .5)], M('#e8b078', rough=.15, coat=1, lo='#a8643a', hi='#ffe2b8')); R = random.Random(2); [ball((math.cos(a) * (.5 + (z + 1) * .11), math.sin(a) * (.5 + (z + 1) * .11), z), .11, M('#3b2230', rough=.15, coat=1, grad=0)) for a, z in ((R.uniform(PI * 1.05, PI * 1.95), R.uniform(-.84, -.42)) for _ in range(13))]
    ring((0, 0, .5), .74, .07, WHITE()); lathe([(.74, .5), (.66, .72), (.36, .84), (.001, .86)], M('#fff6ea', rough=.2, coat=.9, lo='#f0cfd8')); tube([(.06, 0, .6), (.2, -.03, 1.32)], .1, M('#ff6b9a', rough=.3, coat=.8), soft=False); heart((0, -.72, -.1), .25, M('#ff6b8a', rough=.3, coat=.7), .3)


def film():
    P = M('#fff8ea', rough=.5); n = 12
    for i in range(n): a0, a1 = [(j / n) * 2 * PI for j in (i, i + 1)]; mesh([(math.cos(a) * r, math.sin(a) * r * .8, z) for a in (a0, a1) for r, z in ((.5, -1.0), (.76, .3))], [(0, 1, 3, 2)], M('#ff5b52' if i % 2 else '#fff8ea', rough=.45, coat=.3), smooth=False)
    R = random.Random(5); C_ = M('#ffe9a0', rough=.6, lo='#ffc24f', hi='#fffdf0'); ball((0, 0, .2), (.7, .56, .3), C_)
    for i in range(44): a, r = i * 2.4, .72 * math.sqrt((i + .5) / 44); c = Vector((math.cos(a) * r, math.sin(a) * r * .8, .26 + (1 - (r / .72) ** 2) * .42)); [ball(c + Vector((R.uniform(-.09, .09), R.uniform(-.09, .09), R.uniform(-.06, .08))), R.uniform(.11, .15), C_, seg=14) for _ in range(3)]


def bowl():
    lathe([(.001, -.78), (.42, -.78), (.46, -.66), (.5, -.62), (.95, -.1), (1.02, .16), (.95, .18), (.9, .08)], M('#ff5f52', rough=.25, coat=.9, lo='#b02a3a')); ring((0, 0, .16), .98, .05, M('#fff3dc')); lathe([(.92, .08), (.001, .1)], M('#ffc45a', rough=.15, coat=1, lo='#f0963a')); N = M('#ffe7a8', rough=.5, lo='#ffcf6a')
    for i in range(7): tube([(math.cos(a) * (.2 + i * .07), math.sin(a) * (.2 + i * .07) * .9 + .02, .13 + .05 * math.sin(a * 3 + i)) for a in np.linspace(i, i + 5.2, 26)], .05, N)
    group(lambda: (ball((0, 0, 0), (.3, .3, .14), WHITE()), ball((0, 0, .09), (.15, .15, .08), M('#ffb52f', rough=.15, coat=1, lo='#ff8a1f'))), loc=(-.42, -.3, .24), rot=(.25, -.1, 0)); [cyl((.34 + i * .18, -.34 + i * .12, .2 + i * .02), .22, .07, M('#ffe0d8', rough=.5), rot=(.5, .1, 0), bev=.02) for i in range(2)]; [cyl((x, y, .22), .09, .06, M('#8fe05a'), rot=(.3, .2, 0), bev=.01) for x, y in ((.05, -.5), (.14, .35), (-.1, .1))]
    [tube([(.05 + i * .1, .1, .1), (.95 + i * .1, .5, 1.12)], .05, WOOD('#a5633a'), soft=False) for i in (0, 1)]


def rest():
    a = np.linspace(.75, 2 * PI - .75, 30); P = [(math.cos(t) * .95, math.sin(t) * .95) for t in a]; b = np.linspace(2 * PI - 1.12, 1.12, 24); P += [(.42 + math.cos(t) * .78, math.sin(t) * .78) for t in b]
    plate([(x * math.cos(-.35) - y * math.sin(-.35) + .1, x * math.sin(-.35) + y * math.cos(-.35) + .1) for x, y in P], M('#ffe27a', rough=.25, coat=.8, emit=.2, lo='#ffb23a', hi='#fff8c0'), .4, .12); blend([ball((x, -.3, z), r, M('#eef4ff')) for x, z, r in ((-.5, -.62, .34), (-.05, -.55, .42), (.45, -.62, .36), (.0, -.78, .34))], M('#ffffff', rough=.8, coat=0, lo='#b8c8f8', hi='#ffffff'), .05, 4); [star((x, -.1, z), s, M('#fff3a0', emit=.7), .4) for x, z, s in ((.62, .55, .2), (.28, .12, .13))]


def trip():
    box((0, 0, -.18), (1.5, .78, 1.3), M('#3ab8c8', rough=.3, coat=.7, lo='#17708f'), .2); [box((x, 0, -.18), (.13, .84, 1.36), M('#ffb25c', rough=.4, coat=.5), .05) for x in (-.42, .42)]; tube([(-.3, 0, .44), (-.3, 0, .82), (.3, 0, .82), (.3, 0, .44)], .07, M('#8a5236')); [cyl((x, y, -.9), .12, .14, M(INK, grad=0), rot=(0, PI / 2, 0)) for x in (-.5, .5) for y in (-.2, .2)]; star((0, -.42, -.16), .26, GOLD(), .4); cyl((.58, -.42, .2), .15, .05, M('#ff6b7e'), rot=(PI / 2, 0, 0)); heart((-.6, -.42, -.55), .13, M('#ffe27a'), .3)


def flagp(): tube([(-.55, 0, -1.0), (-.55, 0, 1.0)], .08, WOOD('#a5633a'), soft=False); ball((-.55, 0, 1.05), .13, GOLD()); v = [(-.5 + x * 1.35, .12 * math.sin(x * 5), .88 - y * .95 - .1 * math.sin(x * 4)) for y in np.linspace(0, 1, 6) for x in np.linspace(0, 1, 14)]; mesh(v, [(j * 14 + i, j * 14 + i + 1, j * 14 + i + 15, j * 14 + i + 14) for j in range(5) for i in range(13)], M('#ff5b52', rough=.4, coat=.4, lo='#c02a4a')).modifiers.new('s', 'SOLIDIFY').thickness = .05; star((.14, -.16, .36), .24, GOLD(), .3); ball((-.55, 0, -1.0), (.34, .3, .12), M('#8fd65c'))


IC = {  # 名字: (怎么捏, 往右转几度)
    'coin': (coin, 18), 'gem': (gem, 14), 'bolt': (bolt, 18), 'sword': (swords, 8), 'shield': (shield, 18), 'heart': (hearty, 16), 'star': (stary, 16), 'crown': (crown, 20), 'cup': (cup_, 14), 'lock': (lock, 22), 'target': (target, 24), 'gift': (gift, 24),
    'scroll': (scroll, 18), 'map': (map_, 14), 'isle': (island, 0), 'gear': (cogy, 22), 'fire': (flame, 0), 'bag': (bagy, 16), 'clock': (clock, 20), 'crit': (burst, 14), 'mic': (mic, 12), 'paw': (paws, 14), 'glass': (hourglass, 20), 'note': (note_, 24), 'tea': (tea, 14), 'film': (film, 16), 'bowl': (bowl, 0), 'rest': (rest, 10), 'trip': (trip, 22), 'flag': (flagp, 6),
    **{f'c{i}': (f, a) for i, (f, a) in enumerate(((c_body, 22), (c_study, 12), (c_work, 20), (c_life, 12), (c_cash, 16), (c_kin, 16)))}, **{f'k{i}': (f, a) for i, (f, a) in enumerate(((k_kick, 10), (k_pages, 10), (k_hammer, 16), (vine, 10), (k_coins, 10), (k_hearts, 12)))}, 'ult': (ult, 10), 'boot': (boot, 0), 'page': (page, -16), 'hammer': (lambda: group(hammer, .8, loc=(0, 0, -.45)), 20), **{f'spin{i}': (coin, a) for i, a in enumerate((35, 62, 84))},
    **{f'chest{i}': ((lambda i=i: group(chest, i, loc=(0, 0, -.8))), 28) for i in range(4)}, **{f'chest{i}o': ((lambda i=i: group(chest, i, 1, loc=(0, 0, -.95), s=.84)), 28) for i in range(4)}, **{f'm{i}': ((lambda i=i: moodface(i)), 14) for i in range(5)}}
TALL = {'chest0', 'chest1', 'chest2', 'chest3'}


def icon(n, samples=16):
    studio(samples)
    with part('i'): IC[n][0]()


if __name__ == '__main__':
    import sys, time
    O, k, step, t = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), time.time()
    for n in list(IC)[k::step]:
        icon(n, 6); shot(f'{O}/i_{n}.png', 62, (170, 170), (.5, .5), 14 if 'chest' not in n else 20, turn=IC[n][1])
    print('ok', round(time.time() - t, 1))
