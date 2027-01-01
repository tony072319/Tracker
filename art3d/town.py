"""小岛上的房子：六类事各三栋、自己的家五栋、商店、陈列馆、魔王的老巢。都站在原点，正门朝镜头。"""
from props import *
import kit

C = ['#6fcf74', '#a487f2', '#5fb6f2', '#ffa94a', '#ffcb3a', '#ff8ba0']  # 身体 学习 工作 生活 钱 家人
WALL = lambda c='#fff2da': M(c, rough=.75, coat=0, lo=mix(c, '#c98a6a', .32), hi='#ffffff')
ROOF = lambda c, k=.42: M(c, rough=.42, coat=.35, lo=deep(c, k), hi=glow(c, .42))
LIT = lambda: M('#ffe08a', emit=.85, grad=.6, lo='#ffb54a', hi='#fff3b8')
TILT, TURN = 32, -24


def plot(r=1.8, top='#c9b8a4', edge='#a08aa0'):  # 脚下一块铺好的地
    lathe([(.001, .0), (r * .96, 0), (r, .05), (r * .97, .13), (.001, .14)], M(edge, rough=.85, coat=0), soft=False, wave=lambda a, v: 1 + .012 * math.sin(a * 9)); lathe([(.001, .1), (r * .88, .1), (r * .86, .165), (.001, .17)], M(top, rough=.9, coat=0, bump=.2, scale=3), soft=False)


def win(p, w=.4, h=.5, rot=0., frame='#8a5236', lit=1):
    def f():
        box((0, 0, 0), (w, .08, h), WOOD(frame), .04); box((0, -.04, 0), (w * .74, .04, h * .78), LIT() if lit else M('#8fd0f2', rough=.1, coat=1), .03); box((0, -.07, 0), (.045, .03, h * .78), WOOD(frame), .01); box((0, -.07, 0), (w * .74, .03, .045), WOOD(frame), .01)
    group(f, loc=p, rot=(0, 0, rot))


def door(p, w=.56, h=.95, c='#a5573c', rot=0., arch=1):
    def f():
        P = [(-w / 2, 0), (w / 2, 0), (w / 2, h * .66)] + ([(math.cos(a) * w / 2, h * .66 + math.sin(a) * w / 2) for a in np.linspace(.3, PI - .3, 8)] if arch else [(w / 2, h), (-w / 2, h)]) + [(-w / 2, h * .66)]
        plate([(x * 1.24, y * 1.1) for x, y in P], WOOD('#7a4433'), .12, .03, (0, .0, 0)); plate(P, M(c, rough=.5, coat=.2), .16, .03, (0, -.02, 0)); ball((w * .28, -.13, h * .45), .05, GOLD()); box((0, -.24, .03), (w * 1.5, .36, .08), STONE('#b8b2c4'), .03)
    group(f, loc=p, rot=(0, 0, rot))


def gable(w, d, h, mat, z, over=.18, trim=None):  # 两面坡的屋顶，屋脊从前到后
    P = [(-w / 2 - over, -.1), (-w / 2 - over * .9, .06), (-.14, h + .08), (.14, h + .08), (w / 2 + over * .9, .06), (w / 2 + over, -.1), (w / 2 - .02, -.1), (0, h - .16), (-w / 2 + .02, -.1)]
    plate(P, mat, d + over * 2, .05, (0, 0, z)); plate([(-w / 2 + .03, -.1), (0, h - .1), (w / 2 - .03, -.1)], trim or WALL(), d - .06, .01, (0, 0, z))


def pyramid(w, d, h, mat, z, tip=.1): box((0, 0, z + h / 2), (w, d, h), mat, .09, taper=tip)
def chimney(p, h=.7, c='#c96a52'): p = Vector(p); box(p + Vector((0, 0, h / 2)), (.3, .3, h), M(c, rough=.8, coat=0), .03); box(p + Vector((0, 0, h)), (.4, .4, .12), STONE('#b8b2c4'), .03)
def flag(p, h=.8, c='#ff5b52', s=1): p = Vector(p); tube([p, p + Vector((0, 0, h))], .035, STEEL(), soft=False); ball(p + Vector((0, 0, h + .04)), .06, GOLD()); plate([(0, 0), (s * .5, -.04), (s * .36, -.17), (s * .5, -.32), (0, -.32)], M(c, rough=.7, coat=0), .04, .01, p + Vector((0, 0, h - .03)))
def sign(p, fn, r=.42, c='#fff6e0'): p = Vector(p); ball(p, (r * 1.12, .08, r * 1.12), GOLD()); ball(p + Vector((0, -.04, 0)), (r, .08, r), M(c, rough=.4, coat=.4)); group(fn, loc=p + Vector((0, -.16, 0)))
def bush(x, y, r=.3, c='#63b95c'): blend([ball((x, y, .12 + r * .6), r, LEAF(c), seg=16), ball((x + r * .8, y + .03, .1 + r * .45), r * .72, LEAF(c), seg=16)], LEAF(c), .05, 3)


# ── 身体：操场 → 体育馆 → 体育场 ─────────────────────────────────────
def dumbbell(c='#4a5070'): tube([(-.2, 0, 0), (.2, 0, 0)], .05, STEEL(), soft=False); [cyl((s * x - .05, 0, 0), r, .1, M(c, rough=.35, coat=.5), rot=(0, PI / 2, 0), bev=.02) for s in (-1, 1) for x, r in ((.24, .2), (.34, .14))]


def hoop(x=0., y=0., s=1.):
    def f():
        tube([(0, .25, 0), (0, .25, 1.9), (0, -.05, 2.2)], .07, M('#5b6a9a', metal=.3)); box((0, -.1, 2.35), (1.3, .08, .9), M('#ffffff', rough=.3, coat=.6), .05); ring((0, -.16, 2.28), .2, .0, WHITE()) if 0 else None
        for q in ((0, -.15, 2.5, .5, .04), (0, -.15, 2.14, .5, .04)): box(q[:3], (q[3], .02, q[4]), M('#ff5b52'), .005)
        [box((s_ * .24, -.15, 2.32), (.04, .02, .4), M('#ff5b52'), .005) for s_ in (-1, 1)]; ring((0, -.44, 2.06), .27, .035, M('#ff6a2f', coat=.6)); [tube([(math.cos(a) * .26, -.44 + math.sin(a) * .26, 2.05), (math.cos(a + .3) * .16, -.44 + math.sin(a + .3) * .16, 1.68)], .012, WHITE(), soft=False) for a in np.linspace(0, 2 * PI, 9)[:-1]]
    group(f, loc=(x, y, .1), s=s)


def bball(p, r=.24): p = Vector(p); ball(p, r, M('#ff8a2f', rough=.6, lo='#d2551f')); [ring(p, r, .014, M(INK, grad=0), q) for q in ((0, 0, 0), (PI / 2, 0, 0), (0, PI / 2, .6))]


def body1(): plot(1.75, '#e07a52', '#8a6a7a'); ring((0, -.1, .17), .8, .03, WHITE(), squash=(1, .9)); hoop(-.25, .5, 1.05); bball((.75, -.55, .4)); group(dumbbell, loc=(-.95, -.95, .36), s=1.3, rot=(0, 0, .5)); bush(1.25, .55); flag((1.05, .95, .15), 1.1, C[0])


def body2():
    plot(1.9, '#d9c6a8'); cyl((0, .15, .12), 1.45, 1.25, WALL(), bev=.06, seg=56); cap((0, .15, 1.32), (1.56, 1.56, 1.0), ROOF(C[0]), cut=0.0, seg=56); ring((0, .15, 1.34), 1.54, .1, ROOF('#4faa5c')); [tube([(0, .15, 2.33), *[(math.cos(a) * 1.57 * math.sin(t), .15 + math.sin(a) * 1.57 * math.sin(t), 1.32 + 1.02 * math.cos(t)) for t in (.4, .8, 1.2, 1.5)]], .04, M('#fff6e0')) for a in np.linspace(0, 2 * PI, 9)[:-1]]
    for a in (-2.35, -.8, -3.0, -.14): win((math.cos(a) * 1.46, .15 + math.sin(a) * 1.46, .8), .46, .6, a + PI / 2)
    door((0, -1.32, .12), .8, 1.05, '#4f8f5c'); sign((0, -1.32, 1.72), lambda: group(dumbbell, s=1.15), .46); flag((0, .15, 2.3), .7, '#ff5b52'); bball((1.2, -1.25, .38), .22); bush(-1.5, -.7)


def body3():
    plot(2.0, '#8fd07a'); sx = (1, .86)
    lathe([(1.02, .15), (1.06, .3), (1.5, 1.05), (1.72, 1.25), (1.86, 1.25), (1.86, .1)], WALL('#f6f0ff'), soft=False, squash=sx, seg=64, caps=False)
    for k, c in enumerate(('#ff6b5e', '#ffcf3f', C[0], '#5fb6f2')): lathe([(1.05 + k * .15, .46 + k * .25), (1.19 + k * .15, .47 + k * .25), (1.21 + k * .15, .7 + k * .25)], M(c, rough=.6), soft=False, squash=sx, seg=64, caps=False)
    lathe([(.001, .18), (1.02, .18), (1.02, .2)], M('#e07a52', rough=.9, coat=0), soft=False, squash=sx); lathe([(.001, .2), (.74, .2), (.74, .22)], M('#6fcf5f', rough=.9, coat=0), soft=False, squash=sx); ring((0, 0, .22), .88, .015, WHITE(), squash=sx)
    lathe([(1.84, .5), (1.9, .55), (1.9, .8), (1.84, .85)], M(C[0], rough=.4, coat=.4), soft=False, squash=sx, seg=64, caps=False); door((0, -1.6, .1), .8, 1.0, '#4f8f5c'); sign((0, -1.72, 1.36), lambda: group(dumbbell, s=1.1), .42)
    for a in np.linspace(.15, 2 * PI + .15, 8)[:-1]: flag((math.cos(a) * 1.78, math.sin(a) * 1.5, 1.2), .62, ('#ff5b52', '#ffcf3f', '#5fb6f2')[int(a * 2) % 3])
    for x in (-1.5, 1.5): tube([(x, 1.0, .2), (x, 1.05, 2.9)], .07, STEEL(), soft=False); box((x, .98, 3.0), (.66, .14, .42), IRON(), .05); [ball((x + dx, .9, 3.0 + dz), .085, M('#fffbe0', emit=2.)) for dx in (-.19, 0, .19) for dz in (-.09, .09)]


# ── 学习：书帐篷 → 图书馆 → 天文台 ────────────────────────────────────
def openbook(w, d, c, pages=1, sag=.62, th=.12):  # 翻开扣着的书，当屋顶
    for s in (-1, 1):
        plate([(0, 0), (s * w, -w * sag), (s * w, -w * sag - th), (0, -th)], ROOF(c), d, .03, (0, 0, 0)); plate([(0, -th), (s * w * .95, -w * sag * .95 - th), (s * w * .95, -w * sag * .95 - th * 2.1), (0, -th * 2.6)], M('#fff6df', rough=.85, coat=0), d * .93, .02)
    tube([(0, -d / 2, -.02), (0, d / 2, -.02)], .09, ROOF(deep(c, .2)), soft=False)


def pencilpost(x, y, h=1.5, c='#ffc22f'): cyl((x, y, .1), .13, h, M(c, rough=.4, coat=.4), seg=6, bev=.01); lathe([(.13, 0), (.03, .22), (.001, .3)], M('#ffe3cd', hi='#4a2b3f', lo='#ffe3cd'), (x, y, .1 + h), seg=6, soft=False)


def books(x, y, n=3, seed=1, s=1.):
    R = random.Random(seed); z = .14
    for i in range(n): h = .15 * s; c = ('#ff7a6a', '#5fb6f2', '#ffcf3f', '#8fd06a', '#a487f2')[(i + seed) % 5]; r = R.uniform(-.3, .3); box((x, y, z + h / 2), (.62 * s, .44 * s, h), M(c, rough=.5), .025, (0, 0, r)); box((x, y - .02, z + h / 2), (.58 * s, .44 * s, h * .66), M('#fff6df', coat=0), .01, (0, 0, r)); z += h


def study1(): plot(1.75, '#c9b8d8'); group(openbook, 1.35, 1.9, C[1], 1, .98, loc=(0, .15, 1.62)); [pencilpost(s * 1.22, -.85, .62, c) for s, c in ((-1, '#ffc22f'), (1, '#ff7a6a'))]; plate([(-1.02, .1), (0, 1.12), (1.02, .1)], M('#5a4282', rough=.9, lo='#3a2860', hi='#6f55a0'), .1, .02, (0, -.35, .06)); cyl((-.15, -.72, .13), .36, .16, M('#ff8ba0', rough=.7), bev=.07); books(-1.1, -1.0, 4, 2, .8); lathe([(.001, 0), (.22, 0), (.2, .12)], M('#ffcf3f'), (.75, -1.1, .14)); ball((.75, -1.1, .36), .17, LIT()); bush(1.3, .5)


def study2():
    plot(1.9, '#cbbfda'); box((0, .1, .95), (2.5, 2.0, 1.65), WALL(), .07); group(openbook, 1.72, 2.5, C[1], 1, .6, .15, loc=(0, .1, 2.75)); [pencilpost(s * 1.18, -1.0, 1.55, '#ffc22f') for s in (-1, 1)]; door((0, -.92, .14), .74, 1.1, '#7a56c9'); [win((s * .78, -.93, 1.0), .42, .6) for s in (-1, 1)]; win((-1.27, .1, 1.0), .5, .6, -PI / 2); ball((0, -1.02, 1.98), (.3, .08, .3), GOLD()); ball((0, -1.07, 1.98), (.22, .08, .22), M('#fff6e0')); tube([(0, -1.17, 1.98), (0, -1.17, 2.12)], .02, INK, soft=False); tube([(0, -1.17, 1.98), (.1, -1.17, 1.95)], .02, INK, soft=False); books(1.2, -1.3, 5, 1, .9); bush(-1.45, -.75)


def study3():
    plot(2.0, '#cbbfda'); box((-.25, .1, .85), (2.3, 1.9, 1.45), WALL(), .07); group(openbook, 1.55, 2.3, C[1], 1, .56, .15, loc=(-.35, .1, 2.45)); door((-.35, -.87, .14), .7, 1.05, '#7a56c9'); win((-1.05, -.87, .95), .38, .56); win((-1.42, .1, .95), .5, .6, -PI / 2)
    cyl((1.0, .1, .1), .78, 2.4, WALL('#efe6ff'), bev=.06, seg=48); [win((1.0 + math.cos(a) * .79, .1 + math.sin(a) * .79, z), .32, .46, a + PI / 2) for a, z in ((-1.9, 1.0), (-1.1, 1.75), (-1.9, 1.75))]; ring((1.0, .1, 2.46), .82, .09, GOLD()); cap((1.0, .1, 2.5), (.84, .84, .84), ROOF('#6f5be0'), cut=0, seg=48)
    group(lambda: (tube([(0, 0, 0), (0, 0, 1.15)], .2, M('#ffffff', rough=.25, coat=.7), soft=False), ring((0, 0, 1.2), .2, .05, GOLD()), ball((0, 0, 1.3), (.17, .17, .06), M('#9fe6ff', rough=.05, coat=1, emit=.3))), loc=(.95, -.25, 2.85), rot=(.75, -.35, 0)); [star((1.0 + x, y, z), .1, M('#ffe27a', emit=.8), .4) for x, y, z in ((-.5, -.62, 2.85), (.5, -.6, 3.0), (.1, -.35, 3.55))]; books(-.1, -1.45, 5, 3, .8); pencilpost(-1.5, -1.0, 1.4); flag((-.35, .1, 2.4), .7, '#ffcf3f')


# ── 工作：小摊 → 工坊 → 火箭工厂 ─────────────────────────────────────
def cog(r=.5, n=8, c=None, d=.16): plate([(math.cos(a) * r * k, math.sin(a) * r * k) for i in range(n) for a, k in ((i * 2 * PI / n - .22, .78), (i * 2 * PI / n - .15, 1), (i * 2 * PI / n + .15, 1), (i * 2 * PI / n + .22, .78))], c or GOLD(), d, .03, holes=[[(math.cos(a) * r * .3, math.sin(a) * r * .3) for a in np.linspace(0, 2 * PI, 17)[:-1]]])
def awning(w, d, z, y, c, n=7): [box((-w / 2 + (i + .5) * w / n, y - d / 2, z - d * .18), (w / n * 1.02, d, .1), M(c if i % 2 == 0 else '#fffaf0', rough=.6, coat=.05), .03, (.34, 0, 0)) for i in range(n)]; [ball((-w / 2 + (i + .5) * w / n, y - d * .97, z - d * .37), (w / n * .5, .07, .12), M(c if i % 2 == 0 else '#fffaf0', rough=.6, coat=.05), seg=16) for i in range(n)]


def work1(): plot(1.75, '#b9c6d4'); [cyl((x, y, .1), .07, 1.75, WOOD('#a5633a')) for x in (-1.1, 1.1) for y in (-.5, .7)]; awning(2.6, 1.7, 2.1, 1.0, C[2], 7); box((0, -.35, .62), (2.1, .7, .16), WOOD('#d99a55'), .05); [box((x, -.35, .34), (.16, .6, .5), WOOD('#a5633a'), .03) for x in (-.85, .85)]; box((-.35, -.35, .98), (.7, .08, .46), M('#4a5070', coat=.6), .05, (-.25, 0, 0)); box((-.35, -.4, .98), (.6, .04, .36), M('#9fe6ff', emit=.5), .03, (-.25, 0, 0)); box((-.35, -.58, .72), (.7, .36, .05), M('#cfd8ee'), .02); cyl((.5, -.4, .7), .13, .24, M('#ffffff', coat=.7)); [box((.85, -.35, .74 + i * .06), (.36, .3, .05), M('#fff6df' if i % 2 else '#ffcf3f'), .01, (0, 0, i * .2)) for i in range(4)]; group(cog, .36, 8, loc=(0, -1.02, 1.62), s=1); at(crate, 1.15, -1.1, .75); bush(-1.35, .4)


def work2(): plot(1.9, '#b9c6d4'); box((0, .1, .95), (2.4, 1.9, 1.65), WALL('#eaf4ff'), .06); gable(2.4, 1.9, 1.05, ROOF(C[2]), 1.85, trim=WALL('#eaf4ff')); door((-.45, -.88, .14), .8, 1.1, '#c9703f'); box((-.45, -.97, 1.4), (1.0, .1, .1), IRON(), .03); win((.62, -.88, 1.0), .62, .6); win((-1.22, .1, 1.0), .5, .6, -PI / 2); group(cog, .42, 9, loc=(0, -1.0, 2.25)); group(cog, .24, 7, STEEL(), loc=(.48, -1.0, 2.0), rot=(0, .3, 0)); chimney((.75, .45, 2.3), .9); at(puff, .78, .45, .0) if 0 else None; at(crate, 1.3, -1.15, .7); at(barrel, .75, -1.4, .7); bush(-1.5, -.7)


def rocket(s=1.):
    def f():
        lathe([(.3, .3), (.44, .5), (.5, 1.1), (.4, 1.75), (.2, 2.15), (.001, 2.35)], M('#ffffff', rough=.25, coat=.8, lo='#c5d0ee')); lathe([(.405, 1.72), (.2, 2.15), (.001, 2.37)], M('#ff5b52', rough=.25, coat=.8)); cyl((0, 0, .1), .3, .22, IRON(), r2=.24); ring((0, -.47, 1.3), .17, .05, GOLD(), (PI / 2, 0, 0)); ball((0, -.45, 1.3), (.16, .07, .16), M('#7fd8ff', rough=.05, coat=1, emit=.3))
        for a in (-PI / 2, .5, PI - .5): plate([(.34, .95), (.84, .42), (.84, -.02), (.34, .4)], M('#ff5b52', rough=.25, coat=.8), .1, .035, (0, 0, .1), Matrix.Rotation(a, 3, 'Z') @ Euler((PI / 2, 0, 0)).to_matrix())
    group(f, s=s)


def work3():
    plot(2.05, '#b9c6d4'); box((-.45, .2, .85), (2.3, 1.8, 1.45), WALL('#eaf4ff'), .06)
    for i in range(3): plate([(0, 0), (.77, 0), (.77, .12), (.0, .62)], ROOF(C[2]), 1.9, .04, (-1.6 + i * .77, .2, 1.58)); box((-1.57 + i * .77, .2, 1.84), (.05, 1.5, .34), LIT(), .01)
    door((-.9, -.73, .14), .8, 1.05, '#c9703f'); [win((x, -.73, .98), .42, .5) for x in (-.18, .34)]; group(cog, .36, 9, loc=(-.9, -.86, 1.52)); chimney((-1.25, .75, 1.7), 1.5, '#d97a5f'); chimney((-.7, .85, 1.7), 1.1, '#d97a5f')
    cyl((1.15, -.3, .1), .72, .2, IRON(), bev=.05); ring((1.15, -.3, .32), .6, .04, M('#ffcf3f', emit=.5)); group(rocket, 1.12, loc=(1.15, -.3, .26)); tube([(1.95, .1, .1), (1.95, .1, 2.5)], .06, M('#ff8a3c'), soft=False); tube([(1.95, .1, 2.2), (1.55, -.1, 2.2)], .05, M('#ff8a3c'), soft=False); [tube([(1.95, .1, z), (1.95 - .0, .1, z + .01)], .1, STEEL(), soft=False) for z in (.8, 1.5)]; at(crate, -.2, -1.45, .62); at(barrel, .25, -1.5, .6)


# ── 生活：马戏帐篷 → 摩天轮 → 大乐园 ───────────────────────────────────
def bigtop(r=1.2, h=1.0, c='#ff8a3c', c2='#fff6e0', s=1.):
    def f():
        n = 12; cyl((0, 0, .1), r, h, M(c2, rough=.7, coat=0), bev=.02, seg=48)
        for i in range(n):
            a0, a1 = i * 2 * PI / n, (i + 1) * 2 * PI / n
            if i % 2 == 0: v = [(math.cos(a) * (r + .015), math.sin(a) * (r + .015), z) for z in (.1, h + .1) for a in np.linspace(a0, a1, 6)]; mesh(v, [(j, j + 1, j + 7, j + 6) for j in range(5)], M(c, rough=.7, coat=0))
            T = [(r * 1.16, h - .02), (r * .8, h + .36), (r * .42, h + .78), (r * .1, h + 1.35)]; v = [(math.cos(a) * q, math.sin(a) * q, z + .1) for q, z in T for a in np.linspace(a0, a1, 6)]; mesh(v, [(k * 6 + j, k * 6 + j + 1, k * 6 + j + 7, k * 6 + j + 6) for k in range(3) for j in range(5)], M(c if i % 2 else c2, rough=.6, coat=.1)); a = (a0 + a1) / 2; ball((math.cos(a) * r * 1.15, math.sin(a) * r * 1.15, h + .04), (.2, .2, .15), M(c if i % 2 else c2, rough=.6), seg=14)
        ball((0, 0, h + 1.48), .12, GOLD()); flag((0, 0, h + 1.5), .55, '#ff5b52'); cap((0, -r * .96, .1), (.42, .2, .78), M('#5a2a4a', rough=.9, grad=0), cut=0); [tube([(s_ * .06, -r * 1.08, .88), (s_ * .34, -r * 1.1, .6), (s_ * .44, -r * 1.08, .12)], [.07, .11, .09], M(c, rough=.7)) for s_ in (-1, 1)]
    group(f, s=s)


def wheel(r=1.25, n=8, s=1.):
    cols = ('#ff6b5e', '#ffcf3f', '#6fcf74', '#5fb6f2', '#a487f2', '#ff8ba0', '#ffa94a', '#4fc9b8')
    def f():
        z0 = r + .62
        for y in (-.24, .24): [tube([(s_ * .95, y * 1.6, .1), (0, y, z0)], .075, M('#fff6e0', coat=.4), soft=False) for s_ in (-1, 1)]; ring((0, y * .7, z0), r, .055, M('#ff8a3c', coat=.5), (PI / 2, 0, 0), seg=64); ring((0, y * .7, z0), r * .55, .035, M('#fff6e0', coat=.5), (PI / 2, 0, 0), seg=48)
        for i in range(n):
            a = i * 2 * PI / n + .2; d = Vector((math.cos(a), 0, math.sin(a))); [tube([(0, y, z0), Vector((0, y, z0)) + d * r], .03, M('#fff6e0', coat=.5), soft=False) for y in (-.17, .17)]; p = Vector((0, 0, z0)) + d * r; c = M(cols[i % 8], rough=.35, coat=.6)
            cyl(p + Vector((0, 0, -.42)), .2, .24, c, bev=.05, seg=24); cap(p + Vector((0, 0, -.1)), (.24, .24, .13), c, cut=0); [tube([p + Vector((x, 0, -.2)), p + Vector((x, 0, -.06))], .018, WHITE(), soft=False) for x in (-.16, .16)]; ball(p, .07, GOLD()); ball(Vector((0, -.2, z0)) + d * r * .8, .05, M('#fff3b0', emit=1.5))
        ball((0, 0, z0), (.2, .34, .2), GOLD())
    group(f, s=s)


def life1(): plot(1.75, '#e8c9a0'); group(bigtop, 1.12, .85, C[3], loc=(0, .1, .05)); [ball((x, y, z), r, M(c, rough=.15, coat=1, sss=.1)) or tube([(x, y, z - r), (x * .96, y, .3)], .012, WHITE(), soft=False) for x, y, z, r, c in ((1.25, -.8, 1.2, .22, '#ff6b5e'), (1.5, -.7, .95, .19, '#5fb6f2'), (1.3, -.6, 1.55, .2, '#ffcf3f'))]; bush(-1.35, -.55)
def life2(): plot(1.95, '#e8c9a0'); group(wheel, 1.28, loc=(-.1, .35, .1)); box((.05, -1.15, .5), (1.15, .6, .72), WALL(), .05); awning(1.3, .7, 1.1, -.75, '#ff6b5e', 5); win((.05, -1.46, .5), .5, .34); [ball((-1.35 + dx, -.9, z), r, M(c, rough=.15, coat=1)) for dx, z, r, c in ((0, 1.1, .2, '#ff8ba0'), (.25, .85, .17, '#ffcf3f'))]; [tube([(-1.35 + dx, -.9, z), (-1.25, -.9, .2)], .012, WHITE(), soft=False) for dx, z in ((0, .9), (.25, .7))]; bush(1.45, -.4)


def carousel(s=1.):
    def f():
        cyl((0, 0, .1), .95, .18, M('#ff8ba0', coat=.4), bev=.05, seg=48); ring((0, 0, .26), .93, .04, GOLD()); cyl((0, 0, .2), .2, 1.3, M('#fff6e0', coat=.4)); lathe([(1.08, 1.42), (1.02, 1.56), (.5, 1.9), (.08, 2.25)], M('#ffcf3f', rough=.5, coat=.3, lo='#ff8a3c')); lathe([(1.08, 1.34), (1.1, 1.44)], M('#ff6b5e'), soft=False); ball((0, 0, 2.3), .11, GOLD())
        for i in range(6):
            a = i * PI / 3 + .3; x, y = math.cos(a) * .7, math.sin(a) * .7; tube([(x, y, .25), (x, y, 1.45)], .025, GOLD(), soft=False); c = M(('#ffffff', '#ffd2dc', '#cfe6ff')[i % 3], coat=.5); R = Matrix.Rotation(a + PI / 2, 3, 'Z'); p = Vector((x, y, .72 + .08 * (i % 2))); ball(p, (.11, .2, .12), c, R, seg=16); ball(p + R @ Vector((0, -.2, .17)), (.07, .12, .09), c, R, seg=14); [tube([p + R @ Vector((u, v, -.05)), p + R @ Vector((u, v * 1.2, -.26))], .03, c, soft=False, seg=8) for u in (-.06, .06) for v in (-.14, .14)]
    group(f, s=s)


def life3(): plot(2.1, '#e8c9a0'); group(wheel, 1.35, loc=(-.35, .75, .1)); group(carousel, 1.0, loc=(1.05, -.55, .06)); group(bigtop, .78, .62, '#a487f2', loc=(-1.1, -.85, .05)); [cyl((x, -1.72, .1), .07, 1.25, M('#ff8ba0', coat=.4)) for x in (-.42, .52)]; tube([(-.42, -1.72, 1.3), (.05, -1.72, 1.6), (.52, -1.72, 1.3)], .07, M('#ffcf3f', coat=.4)); star((.05, -1.76, 1.68), .2, M('#ffe27a', emit=.7)); tube([(-.42, -1.72, 1.3), (-1.0, -.85, 1.9)], .01, WHITE()) if 0 else None


# ── 钱：存钱罐 → 小猪金库 → 金猪金库 ────────────────────────────────────
def piggy(mat, nose, s=1., coin=1):
    def f():
        ball((0, .05, .72), (.78, .66, .62), mat); [cyl((x, y, 0), .15, .3, mat) for x in (-.4, .4) for y in (-.25, .35)]; cyl((0, -.56, .7), .24, .2, nose, rot=(PI / 2, 0, 0), bev=.06); [ball((s_ * .085, -.77, .7), (.035, .025, .065), M('#7a2a4a', grad=0)) for s_ in (-1, 1)]; [ball((s_ * .3, -.53, .92), (.06, .05, .085), EYE()) for s_ in (-1, 1)]; [lathe([(.16, 0), (.003, .3)], mat, (s_ * .42, -.18, 1.16), (0, s_ * .4, 0), 16, soft=False) for s_ in (-1, 1)]; box((0, .1, 1.33), (.46, .09, .04), M('#5a2a3a', grad=0), .01)
        if coin: cyl((0, .15, 1.55), .28, .08, GOLD(), rot=(PI / 2, 0, 0), bev=.02)
        tube([(0, .66, .8), (.12, .8, .9), (.02, .86, 1.0), (-.06, .8, .88)], .04, mat)
    group(f, s=s)


PINK = lambda: M('#ffb3c6', rough=.25, coat=.9, sss=.1, lo='#e8708f')
def pile(x, y, n=14, r=.5, s=.13): from_ = random.Random(int(x * 10 + y * 7)); [cyl((x + math.cos(a) * d, y + math.sin(a) * d, .14 + max(0, (r - d)) * .55), s, s * .3, GOLD(), rot=(from_.uniform(-.5, .5), from_.uniform(-.5, .5), 0), bev=.012, seg=20) for a, d in ((from_.random() * 6.28, from_.random() ** .6 * r) for _ in range(n))]


def cash1(): plot(1.7, '#e6d49a'); cyl((0, .1, .1), 1.0, .26, STONE('#c9b8d0'), bev=.05); group(piggy, PINK(), M('#ff8fab', coat=.7), 1.15, loc=(0, .1, .34)); pile(1.05, -.85, 12, .4); pile(-1.1, -.75, 7, .3); bush(-1.2, .6)


def vault(p, r=.5):
    def f():
        cyl((0, .0, 0), r * 1.18, .14, GOLD(), rot=(PI / 2, 0, 0), bev=.04, seg=48); cyl((0, -.12, 0), r, .12, STEEL(), rot=(PI / 2, 0, 0), bev=.04, seg=48); [ball((math.cos(a) * r * .8, -.25, math.sin(a) * r * .8), r * .09, GOLD(), seg=12) for a in np.linspace(0, 2 * PI, 9)[:-1]]; ring((0, -.34, 0), r * .42, r * .07, GOLD(), (PI / 2, 0, 0)); [tube([(0, -.34, 0), (math.cos(a) * r * .55, -.34, math.sin(a) * r * .55)], r * .06, GOLD(), soft=False) for a in (.5, 2.6, 4.7)]; ball((0, -.34, 0), r * .14, GOLD())
    group(f, loc=p)


def bank(c, wall, w=2.4):
    box((0, .15, .22), (w + .4, 2.0, .24), STONE('#d9cfe0'), .05); box((0, .25, 1.05), (w - .2, 1.5, 1.5), WALL(wall), .05); [cyl((x, -.68, .32), .15, 1.42, M('#ffffff', rough=.5, coat=.3, lo='#d8c6e0'), bev=.03) or box((x, -.68, 1.76), (.42, .42, .1), GOLD(), .02) or box((x, -.68, .36), (.4, .4, .1), GOLD(), .02) for x in (-w * .44, -w * .25, w * .25, w * .44)]; box((0, .1, 1.94), (w + .35, 2.05, .24), ROOF(c), .05); plate([(-w / 2 - .18, 0), (0, .68), (w / 2 + .18, 0)], ROOF(c), 1.9, .06, (0, .1, 2.04)); plate([(-w / 2 + .22, .09), (0, .52), (w / 2 - .22, .09)], M('#fff6e0'), .06, .02, (0, -.9, 2.04)); vault((0, -.58, 1.0), .46)


def cash2(): plot(1.9, '#e6d49a'); bank(C[4], '#fff2da', 2.3); group(piggy, PINK(), M('#ff8fab', coat=.7), .72, loc=(0, .15, 2.55)); pile(1.35, -1.25, 12, .38); bush(-1.55, -.9)
def cash3(): plot(2.05, '#e6d49a'); bank('#ff9f35', '#fff6dc', 2.6); cyl((0, .15, 2.5), .7, .22, GOLD(), bev=.04); group(piggy, GOLD(), M('#ffe88a', metal=.5, coat=.8, lo='#e0962a'), 1.02, loc=(0, .15, 2.68)); pile(1.5, -1.3, 20, .5, .15); pile(-1.5, -1.25, 18, .48, .15); [flag((x, .9, 2.1), 1.0, '#ff5b52', 1 if x > 0 else -1) for x in (-1.35, 1.35)]


# ── 家人：小屋 → 有烟囱的家 → 挂彩灯的大房子 ──────────────────────────────
def lights(x0, x1, y, z, n=7, sag=.2): cols = ('#ff6b5e', '#ffe27a', '#8fe07a', '#7fd0ff', '#ff9fd0'); tube([(x0 + (x1 - x0) * t, y, z - sag * math.sin(t * PI)) for t in np.linspace(0, 1, 14)], .015, M('#5a3a50'), soft=False); [ball((x0 + (x1 - x0) * t, y - .02, z - sag * math.sin(t * PI) - .07), .065, M(cols[i % 5], emit=1.3)) for i, t in enumerate(np.linspace(.06, .94, n))]
def kin1(): plot(1.7, '#e0c4b4'); box((0, .1, .75), (1.9, 1.6, 1.25), WALL(), .07); gable(1.9, 1.6, 1.0, ROOF(C[5]), 1.42); door((-.3, -.72, .14), .6, .95, '#c94f6a'); win((.52, -.72, .85), .42, .46); win((-.97, .1, .85), .46, .46, -PI / 2); heart((0, -.92, 1.85), .2, M('#ff5b6e', coat=.7)); [at(flower, x, -1.15, 1.3, 0, c) for x, c in ((.35, '#ff8fb0'), (.65, '#ffffff'), (.95, '#ffcf3f'))]; bush(-1.2, -.8)
def kin2(): plot(1.9, '#e0c4b4'); box((0, .15, .95), (2.3, 1.8, 1.65), WALL(), .07); gable(2.3, 1.8, 1.25, ROOF(C[5]), 1.82); chimney((.68, .35, 2.2), 1.05); door((-.5, -.78, .14), .68, 1.05, '#c94f6a'); win((.52, -.78, 1.0), .62, .58); box((.52, -.92, .64), (.72, .2, .14), WOOD('#a5633a'), .03); [ball((.52 + x, -.95, .76), .09, M(c), seg=12) for x, c in ((-.24, '#ff6b5e'), (-.08, '#ffcf3f'), (.08, '#ff8fb0'), (.24, '#ffffff'))]; win((0, -.92, 2.2), .44, .44); win((-1.17, .15, 1.0), .5, .58, -PI / 2); heart((-.5, -.9, 1.52), .16, M('#ff5b6e', coat=.7)); at(fence, 1.15, -1.35, .62, 0, 3); bush(-1.5, -.75); ball((.68, .35, 3.5), .01, WHITE())


def kin3():
    plot(2.05, '#e0c4b4'); box((-.1, .2, 1.25), (2.5, 1.8, 2.25), WALL(), .07); gable(2.5, 1.8, 1.2, ROOF(C[5]), 2.42); box((1.05, -.25, .8), (1.3, 1.5, 1.35), WALL('#ffe9dc'), .06); group(gable, 1.3, 1.5, .78, ROOF('#ff6f8a'), 0, loc=(1.05, -.25, 1.5)); chimney((-.75, .6, 2.8), .95); door((-.55, -.72, .14), .7, 1.05, '#c94f6a'); win((.18, -.72, .92), .36, .5); [win((x, -.72, 1.85), .46, .5) for x in (-.9, -.1)]; win((1.05, -1.02, .88), .6, .56); win((-.1, -.88, 2.85), .42, .42); win((-1.37, .2, 1.0), .5, .56, -PI / 2); win((-1.37, .2, 1.95), .5, .5, -PI / 2)
    lights(-1.55, 1.35, -.98, 2.5, 9, .26); lights(.35, 1.78, -1.16, 1.5, 5, .16); heart((-.55, -.86, 1.5), .15, M('#ff5b6e', coat=.7)); at(tree, -1.65, -.9, .5, 0, '#6cc46a'); [at(flower, x, -1.5, 1.2, 0, c) for x, c in ((-.1, '#ff8fb0'), (.2, '#ffcf3f'), (.5, '#ffffff'))]


# ── 还没盖的空地、自己的家、商店、陈列馆 ───────────────────────────────────
def empty(): plot(1.6, '#c0a688', '#8f7a80'); box((-.35, -.1, .95), (1.2, .1, .72), WOOD('#d99a55'), .05); [cyl((-.35 + s * .42, -.05, .1), .07, 1.0, WOOD('#a5633a')) for s in (-1, 1)]; [box((-.35 + x, -.17, .95 + z), (w, .03, .08), M('#8a5236'), .01) for x, z, w in ((0, .16, .8), (-.1, -.04, .6))]; [box((.85, .2, .22 + i * .17), (1.0, .2, .15), WOOD('#c98a55'), .03, (0, 0, i * .25)) for i in range(4)]; at(rock, .6, -.95, .6); [box((-.9 + i * .3, -.95, .2), (.26, .16, .15), M('#d9735a', rough=.8), .02) for i in range(2)]; box((-.75, -.95, .36), (.26, .16, .15), M('#d9735a', rough=.8), .02)
def home0(): plot(1.6, '#b8c48a'); [plate([(-1.15, 0), (0, 1.75), (1.15, 0)], M('#ff8a4a', rough=.7, coat=0), .06, .02, (0, -.9, .12), (PI / 2 - .05, 0, 0)) if 0 else None]; [mesh([(0, -1.0, 1.85), (s * 1.2, -1.1, .12), (s * 1.2, 1.1, .12), (0, 1.0, 1.85)], [(0, 1, 2, 3)], M('#ff8a4a' if s < 0 else '#ffa865', rough=.75, coat=0)) for s in (-1, 1)]; mesh([(0, 1.0, 1.84), (-1.2, 1.1, .12), (1.2, 1.1, .12)], [(0, 1, 2)], M('#e0703a')); [mesh([(0, -1.0, 1.84), (s * 1.2, -1.1, .12), (s * .5, -1.35, .12)], [(0, 1, 2)], M('#ffc08a', rough=.75, coat=0)) for s in (-1, 1)]; mesh([(0, -.9, 1.7), (-.9, -.98, .13), (.9, -.98, .13)], [(0, 1, 2)], M('#6a3540', rough=1, coat=0)); tube([(0, -1.05, 1.86), (0, 1.05, 1.86)], .06, WOOD(), soft=False); [tube([(s * .08, -1.0, 1.95), (-s * .1, -1.02, 1.7)], .05, WOOD(), soft=False) for s in (-1, 1)]; flag((0, -.95, 1.85), .6, '#ffcf3f'); [tube([(math.cos(a) * .26 + 1.1, math.sin(a) * .26 - 1.0, .16), (1.1, -1.0, .36)], .06, WOOD('#8a5236'), soft=False) for a in (.3, 2.4, 4.5)]; lathe([(.001, .2), (.16, .24), (.12, .5), (.002, .82)], M('#ffb52f', emit=1.4, lo='#ff6a1f', hi='#fff3a0'), (1.1, -1.0, .1)); at(tree, -1.3, .5, .6, 0, '#6cc46a')
def thatch(r, h, z, c='#e8b85a'): [lathe([(r * (1 - i * .24) , 0), (r * (1.02 - i * .24), .05), (r * (.62 - i * .2), h * .42), (.03, h * .8)], M(c, rough=.9, coat=0, bump=.6, scale=14, lo='#a8702f'), (0, 0, z + i * h * .26), wave=lambda a, v: 1 + .03 * math.sin(a * 17) * (1 - v)) for i in range(3)]
def home1(): plot(1.65, '#c9b48a'); cyl((0, .1, .1), 1.05, 1.15, WALL('#f6dcae'), bev=.05); group(thatch, 1.45, 1.6, 1.15, loc=(0, .1, 0)); door((0, -.95, .12), .6, .95, '#8a5a3c'); [win((math.cos(a) * 1.06, .1 + math.sin(a) * 1.06, .8), .36, .4, a + PI / 2) for a in (-2.5, -.65)]; ball((0, .1, 2.72), .1, WOOD()); at(pumpkin, 1.15, -.8, .8); at(flower, -1.0, -.95, 1.3, 0, '#ffcf3f'); at(flower, -1.2, -.75, 1.2, 0, '#ffffff'); bush(-1.25, .3)
def logs(w, d, h, z, c='#c98a55'): [box((0, 0, z + .1 + i * .19), (w, d, .2), WOOD(c if i % 2 else '#d99a62'), .09) for i in range(int(h / .19))]
def home2(): plot(1.85, '#c9b48a'); group(logs, 2.3, 1.7, 1.55, .14, loc=(0, .15, 0)); gable(2.3, 1.7, 1.15, ROOF('#4f9f8a'), 1.72, trim=WOOD('#d99a62')); door((-.45, -.72, .14), .66, 1.0, '#8a4a35'); win((.55, -.73, 1.0), .56, .52); win((0, -.9, 2.1), .4, .4); win((-1.17, .15, 1.0), .5, .5, -PI / 2); chimney((.7, .4, 2.1), 1.0, '#a8a2b4'); box((.9, -1.3, .26), (.7, .3, .24), WOOD('#a5633a'), .05); at(barrel, -1.35, -1.0, .6); bush(1.5, -.4)
def home3(): plot(1.95, '#c9b48a'); box((0, .15, 1.15), (2.4, 1.8, 2.05), M('#e08a6a', rough=.8, coat=0, lo='#a85a4a', hi='#f5b090'), .05); R = random.Random(2); [box((R.uniform(-1.1, 1.1), -.765, R.uniform(.3, 2.0)), (.24, .03, .11), M('#f2a88a', coat=0), .02) for _ in range(16)]; gable(2.4, 1.8, 1.1, ROOF('#5a78d8'), 2.24, trim=M('#e08a6a', rough=.8, coat=0)); door((-.5, -.77, .14), .7, 1.1, '#3f6f5c'); [win((x, -.78, z), .5, .54, frame='#ffffff') for x, z in ((.55, .95), (-.5, 1.75), (.55, 1.75))]; win((-1.22, .15, 1.2), .5, .6, -PI / 2, '#ffffff'); chimney((.72, .45, 2.6), 1.0); box((-.5, -1.02, 1.36), (1.1, .5, .1), ROOF('#5a78d8'), .03); at(lamp, 1.35, -1.25, .62); bush(-1.5, -.8)


def tower(x, y, r, h, c, s=1): cyl((x, y, .1), r, h, M('#e9e2f4', rough=.75, coat=0, lo='#a79cc4'), bev=.04); [box((x + math.cos(a) * r * 1.02, y + math.sin(a) * r * 1.02, h + .2), (.18, .18, .24), M('#e9e2f4', rough=.75, coat=0), .03, (0, 0, a)) for a in np.linspace(0, 2 * PI, 9)[:-1]]; ring((x, y, h + .08), r * 1.04, .07, M('#cfc4e4')); lathe([(r * 1.12, 0), (r * .6, r * 1.1), (.001, r * 2.4)], ROOF(c), (x, y, h + .22)) if s else None
def home4(): plot(2.1, '#c9c0d8'); S_ = M('#e9e2f4', rough=.75, coat=0, lo='#a79cc4'); box((0, .2, 1.0), (2.5, 1.7, 1.8), S_, .05); [box((-1.1 + i * .44, -.62, 1.98), (.24, .2, .26), S_, .03) for i in range(6)]; [tower(x, y, .46, h, '#5a6fe0') for x, y, h in ((-1.3, -.45, 2.2), (1.3, -.45, 2.2), (-1.15, .9, 2.5), (1.15, .9, 2.5))]; tower(0, .5, .68, 3.1, '#ff6b6e'); flag((0, .5, 4.9), .7, '#ffcf3f'); [flag((x, -.45, 3.45), .5, '#ff5b52') for x in (-1.3, 1.3)]; door((0, -.66, .14), .85, 1.2, '#8a5236'); [win((x, -.66, 1.3), .34, .5) for x in (-.72, .72)]; win((0, -.2, 2.55), .36, .5); plate([(x * .3, y * .3) for x, y in ((-1, 1), (1, 1), (1, -.4), (0, -1.3), (-1, -.4))], M('#ff5b52', rough=.6), .06, .02, (0, -.72, 1.72)); star((0, -.78, 1.76), .15, GOLD())
def shop(): plot(1.9, '#d9c0a0'); box((0, .2, .95), (2.5, 1.6, 1.65), WALL(), .06); box((0, .2, 1.9), (2.7, 1.8, .2), ROOF('#2f9a92'), .06); awning(2.7, .95, 1.75, -.5, '#35b0a4', 9); box((.5, -.66, .85), (1.2, .1, .7), WOOD('#8a5236'), .04); box((.5, -.7, .85), (1.05, .06, .56), LIT(), .03); door((-.72, -.62, .14), .62, 1.1, '#2f7f8a'); box((0, .1, 2.45), (1.7, .16, .82), WOOD('#c98a55'), .08); star((-.5, -.02, 2.45), .22, M('#ffcf3f', emit=.3)); group(lambda: (box((0, 0, 0), (.44, .12, .4), M('#ff6b5e'), .05), box((0, -.05, .0), (.09, .1, .42), M('#ffcf3f'), .01), box((0, -.05, .06), (.46, .1, .09), M('#ffcf3f'), .01), [ring((s * .1, -.03, .26), .08, .03, M('#ffcf3f'), (PI / 2, s * .4, 0)) for s in (-1, 1)]), loc=(.3, -.02, 2.42)); at(crate, 1.35, -1.15, .72); [ball((1.22 + x, -1.2 + y, .68 + z), .13, M(c, coat=.6)) for x, y, z, c in ((0, 0, 0, '#ff5b52'), (.22, .02, 0, '#ffcf3f'), (.1, .15, .02, '#ff8a3c'), (.1, 0, .14, '#8fd06a'))]; at(barrel, -1.45, -1.0, .7); bush(1.6, -.3)
def museum(): plot(2.0, '#cfc4dc'); m = M('#ffffff', rough=.55, coat=.2, lo='#cdbfe0'); [box((0, .1 - i * .07, .2 + i * .14), (2.9 - i * .22, 2.1 - i * .2, .15), STONE('#d9cfe0'), .03) for i in range(3)]; box((0, .35, 1.35), (2.2, 1.3, 1.5), WALL('#f4ecff'), .05); [cyl((x, -.55, .58), .15, 1.45, m, bev=.03) or box((x, -.55, 2.06), (.42, .4, .12), m, .03) for x in (-.96, -.34, .34, .96)]; box((0, .05, 2.2), (2.75, 1.9, .2), ROOF('#8a6fe0'), .05); plate([(-1.42, 0), (0, .78), (1.42, 0)], ROOF('#8a6fe0'), 1.8, .06, (0, .05, 2.28)); plate([(-1.02, .1), (0, .6), (1.02, .1)], m, .06, .02, (0, -.88, 2.28)); star((0, -.95, 2.58), .2, GOLD()); cap((0, -.32, .55), (.36, .1, 1.0), M('#5a3a6a', grad=0), cut=0); group(cup, loc=(0, .05, 2.95), s=.85); [flag((x, -.95, .2), 1.5, '#ffcf3f', 1 if x > 0 else -1) for x in (-1.5, 1.5)]; bush(1.6, -.5)
def cup(): g = GOLD(); lathe([(.001, 0), (.34, 0), (.34, .12), (.12, .2), (.09, .42), (.14, .5), (.42, .72), (.5, 1.15), (.46, 1.16), (.3, .8), (.001, .74)], g); [tube([(s * .44, 0, 1.05), (s * .76, 0, 1.02), (s * .7, 0, .74), (s * .36, 0, .66)], .055, g) for s in (-1, 1)]; star((0, -.46, .92), .17, M('#ffffff', emit=.3), .3)


def lair():  # 魔王的老巢：海上一块黑石头，顶上平一块给他站
    k = M('#6a5890', rough=.85, coat=0, lo='#382a58', hi='#9c8ac4', bump=.4, scale=2)
    plate([(math.cos(a) * 2.75 * (1 + .05 * math.sin(a * 6)), math.sin(a) * 2.9 * (1 + .05 * math.cos(a * 5))) for a in np.linspace(0, 2 * PI, 49)[:-1]], M('#8ce8ee', rough=.5, coat=0, grad=0, emit=.25), .06, .01, (0, 0, -.5), (0, 0, 0)); plate([(math.cos(a) * 2.5 * (1 + .05 * math.sin(a * 6 + .5)), math.sin(a) * 2.62 * (1 + .05 * math.cos(a * 5 + .4))) for a in np.linspace(0, 2 * PI, 49)[:-1]], M('#ffffff', rough=.6, coat=0, grad=0, emit=.4), .08, .02, (0, 0, -.46), (0, 0, 0))
    lathe([(2.3, -.5), (2.1, .1), (1.75, .5), (1.6, .95), (1.5, 1.05), (.001, 1.08)], k, wave=lambda a, v: 1 + .09 * math.sin(a * 5 + v * 4) + .05 * math.cos(a * 9 - v * 6))
    for a, h, r in ((.5, 2.6, .34), (1.1, 3.2, .4), (1.75, 2.8, .36), (2.35, 3.4, .42), (2.8, 2.3, .32)): lathe([(r, 0), (r * .8, h * .4), (r * .4, h * .75), (.002, h)], k, (math.cos(a) * 1.45, math.sin(a) * 1.3, .6), (0, math.cos(a) * .22, 0), 7, soft=False)
    for x, y, h, c in ((-1.5, -.75, .9, '#ff7ad0'), (1.55, -.6, 1.1, '#b07aff'), (1.2, -1.1, .6, '#ff7ad0'), (-1.0, -1.2, .5, '#b07aff')): group(crystal, c, 3, .15, loc=(x, y, .35), s=h)
    [(tube([(s * 1.25, -.75, .9), (s * 1.3, -.8, 1.7)], .06, WOOD('#4a3040'), soft=False), lathe([(.001, 0), (.14, .05), (.1, .26), (.002, .52)], M('#b04cff', emit=.9, lo='#ff4ac0', hi='#f0c8ff'), (s * 1.3, -.8, 1.7))) for s in (-1, 1)]


HOUSES = {f'p{i}{l}': globals()[n + str(l)] for i, n in enumerate(('body', 'study', 'work', 'life', 'cash', 'kin')) for l in (1, 2, 3)} | {'p00': empty} | {f'h{i}': globals()[f'home{i}'] for i in range(5)} | {'shop': shop, 'show': museum, 'lair': lair}


def house(n, samples=14):
    studio(samples); sunlit('#fff0d2', 3.3, '#d6e6ff', '#ffdcc0', .78)
    with part('h'): HOUSES[n]()


if __name__ == '__main__':
    import sys, time
    O, names, t = sys.argv[1], sys.argv[2].split(','), time.time()
    for n in names:
        house(n, 6); shot(f'{O}/t_{n}.png', 62, (290, 330), (.5, .76), TILT, turn=TURN)
    print('ok', round(time.time() - t, 1))
