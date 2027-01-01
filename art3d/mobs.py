"""小怪：一件要做的事就是一只。六类各一种，越难的事穿得越硬。"""
from bits import *

NAME = ['赖皮薯', '墨点怪', '催催钟', '灰团团', '飞飞币', '没回泡']
MOODS = ('fight', 'hurt')


def stubs(r, z, mat, x=.26, y=0., a=.12, leg=1):
    """两只小脚"""
    for s in (-1, 1):
        ball((s * x, y - .06, a), (r, r * 1.25, a), mat)


def hands(x, z, mat, r=.15, up=.3, y=-.1):
    for s in (-1, 1):
        tube([(s * x, y * .3, z), (s * (x + .2), y, z + up * .3), (s * (x + .28), y * 1.6, z + up)], [r * .6, r * .62, r * .7], mat)
        ball((s * (x + .29), y * 1.7, z + up + .04), r, mat)


def club(p, rot=(0, 0, 0), s=1.):
    def f():
        tube([(0, 0, -.3), (0, 0, .35)], [.055, .075], WOOD('#a8683c'), soft=False)
        lathe([(.08, .3), (.2, .5), (.25, .85), (.18, 1.1), (.001, 1.17)], WOOD('#b9763f'))
        for a, z in ((0, .6), (1.6, .72), (3.1, .6), (4.7, .72), (.8, .92), (2.4, .95), (4, .92), (5.5, .95)):
            lathe([(.05, 0), (.002, .14)], STEEL(), (math.cos(a) * .22, math.sin(a) * .22, z), Matrix.Rotation(a, 3, 'Z') @ Matrix.Rotation(PI / 2, 3, 'Y'), 12, soft=False)
        ring((0, 0, .36), .1, .035, GOLD())
    group(f, loc=p, rot=rot, s=s)


def buckler(p, r, col, rot=(0, 0, 0)):
    def f():
        ball((0, 0, 0), (r, r * .22, r), M(col, rough=.3, coat=.6))
        ring((0, -.02, 0), r * .96, r * .13, GOLD(), (PI / 2, 0, 0))
        star((0, -r * .22, 0), r * .42, GOLD(), .3)
    group(f, loc=p, rot=rot)


# 六种身子。都返回头顶在哪、头盔多大
def spud():
    m = M('#d89a52', rough=.62, coat=.08, sss=.1, lo='#a85f35', hi='#f3c583', bump=.18, scale=4)
    blend([ball((0, 0, .62), (.56, .5, .5), m), ball((.05, 0, 1.02), (.47, .43, .44), m), ball((-.12, .05, .42), (.45, .42, .32), m)], m, .03, 5)
    for s in (-1, 1): feather((.04, 0, 1.4), .34, .12, M('#8fd65c', rough=.4, lo='#4c9a3a'), Matrix.Rotation(s * .7, 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix())
    for x, y, z, r in ((-.36, -.32, .5, .05), (.4, -.25, .72, .045), (.12, -.47, .32, .05), (-.3, -.24, 1.2, .04)):
        ball((x, y, z), (r * 1.3, r * .6, r), M('#a5653a', coat=0, grad=0))
    stubs(.16, .1, M('#a5653a', rough=.6)); hands(.5, .66, m)
    sf = Round((.02, 0, .86), (.53, .47, .56))
    return sf, (.05, .03, 1.2), .4, m, .19, .2


def blot():
    m = M('#9a7cf0', rough=.1, coat=1, sss=.15, lo='#5a37b8', hi='#d3c2ff')
    lathe([(.001, .0), (.55, .02), (.7, .14), (.66, .4), (.56, .72), (.36, 1.02), (.14, 1.2), (.001, 1.24)], m, wave=lambda a, v: 1 + .07 * math.cos(a * 5) * (1 - v) ** 2)
    for x, y, r in ((-.85, -.25, .13), (.86, -.1, .1), (.6, -.55, .09)): ball((x, y, r * .45), (r, r, r * .5), m)
    hands(.54, .5, m, .13)
    tube([(.2, .05, 1.05), (.42, .05, 1.42), (.72, .02, 1.72)], [.03, .03, .02], M('#fff6e0'))
    feather((.36, .06, 1.28), .78, .15, M('#fff1c9', rough=.6, coat=0, lo='#f3b65a'), Matrix.Rotation(.68, 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix())
    return Round((0, 0, .5), (.69, .69, .8)), (0, .02, .98), .4, m, .2, .1


def tick():
    m, d = M('#4fa8f0', rough=.25, coat=.7, lo='#2562b8', hi='#a5dcff'), M('#2c5fae', rough=.4)
    cyl((0, .3, .72), .62, .56, m, rot=(PI / 2, 0, 0), bev=.12, seg=56)
    cyl((0, -.27, .72), .5, .05, M('#fffaf0', rough=.35, coat=.4, grad=.4), rot=(PI / 2, 0, 0), bev=.02, seg=56)
    ring((0, -.28, .72), .53, .07, GOLD(), (PI / 2, 0, 0))
    for i in range(12):
        a = i * PI / 6
        ball((math.sin(a) * .42, -.33, .72 + math.cos(a) * .42), (.018, .01, .035) if i % 3 else (.028, .012, .05), M(INK, grad=0), (0, a, 0), seg=12)
    for s in (-1, 1):
        cap((s * .38, .0, 1.3), (.25, .25, .22), GOLD(), (0, s * .5, 0), -.05); ball((s * .5, 0, 1.52), .05, GOLD())
        tube([(s * .3, 0, .22), (s * .36, 0, .06)], .07, d, soft=False); ball((s * .36, -.05, .08), (.15, .19, .085), M('#ffb23f', coat=.5))
    tube([(0, 0, 1.3), (0, 0, 1.5)], .035, STEEL(), soft=False); ball((0, 0, 1.54), (.12, .06, .07), M('#ff6b5e'))
    hands(.6, .66, d, .13)
    return Flat((0, -.33, .74)), (0, .03, 1.26), .38, m, .15, -.02


def fuzz():
    m = M('#ff9d3c', rough=.7, coat=0, lo='#d2561f', hi='#ffd07a')
    P = []
    ball((0, 0, .66), .5, m)
    n = 90
    for i in range(n):  # 一身炸毛
        z = 1 - 2 * (i + .5) / n; a = i * 2.39996
        d = Vector((math.sqrt(1 - z * z) * math.cos(a), math.sqrt(1 - z * z) * math.sin(a), z))
        if d.y < -.72 and abs(d.x) < .62 and -.6 < d.z < .5: continue
        L = .3 + .1 * math.sin(i * 7.7)
        lathe([(.16, 0), (.12, L * .45), (.003, L)], m, Vector((0, 0, .66)) + d * .42, d.to_track_quat('Z', 'Y').to_matrix(), 12)
    stubs(.14, .1, M('#7a3f25', rough=.5), .24, -.05); hands(.56, .62, M('#d2561f', rough=.6), .12)
    return Round((0, 0, .66), (.53, .53, .53)), (0, .02, 1.02), .42, m, .2, .02


def penny():
    m = GOLD()
    cyl((0, .16, .95), .62, .32, m, rot=(PI / 2, 0, 0), bev=.09, seg=64)
    cyl((0, -.13, .95), .49, .05, M('#ffd95e', rough=.25, metal=.45, coat=.6, lo='#f0a92c'), rot=(PI / 2, 0, 0), bev=.02, seg=56)
    ring((0, -.17, .95), .5, .045, m, (PI / 2, 0, 0))
    w = [M('#ffffff', rough=.55, coat=.1, lo='#cfe0ff'), M('#e8f1ff', rough=.55, coat=.1, lo='#b5cdf5')]
    for s in (-1, 1):
        for i, (L, a) in enumerate(((.82, .95), (.7, 1.35), (.54, 1.75))):
            feather((s * .5, .08 + i * .03, 1.05 - i * .09), L, .16, w[i % 2], Matrix.Rotation(s * a, 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix())
    stubs(.13, .09, M('#e0802a', coat=.4), .2)
    for s in (-1, 1): tube([(s * .2, 0, .36), (s * .2, 0, .12)], .05, M('#e0802a', coat=.4), soft=False)
    return Flat((0, -.18, .96)), (0, .0, 1.4), .34, m, .165, -.02


def ping():
    m = M('#ff8fa8', rough=.3, coat=.6, sss=.1, lo='#dd4f7d', hi='#ffd0d9')
    a = box((0, 0, .86), (1.34, .62, .98), m, .3); b = lathe([(.24, 0), (.14, -.24), (.02, -.5)], m, (-.3, -.02, .46), (0, .5, 0))
    blend([a, b], m, .03, 5)
    stubs(.14, .09, M('#a83a63', rough=.5), .24, 0)
    for s in (-1, 1): tube([(s * .24, 0, .45), (s * .24, 0, .12)], .06, M('#a83a63'), soft=False)
    hands(.62, .78, m, .13)
    ball((.62, -.2, 1.34), .2, M('#ff4438', rough=.25, coat=.8, emit=.15)); tube([(.62, -.4, 1.43), (.62, -.41, 1.34)], .03, WHITE(), soft=False); ball((.62, -.41, 1.24), .032, WHITE())
    return Flat((0, -.32, .9)), (-.02, .02, 1.22), .38, m, .19, -.0


BODY = [spud, blot, tick, fuzz, penny, ping]


def mob(c, tier=0):
    with part('body'):
        sf, top, r, m, e, v = BODY[c]()
        if tier: helmet(top, r * (1 if tier < 2 else 1.06), tier, -.06)
        if tier == 1: buckler((.74, -.22, .5), .27, '#ff6b5e', (.1, 0, .35))
        if tier == 2: club((-.86, -.24, .72), (.2, -.5, 0), .8); buckler((.8, -.2, .5), .32, '#6c5ac0', (.1, 0, .4))
    lid = m if c not in (2, 4) else M('#ffd95e', coat=.4) if c == 4 else M('#8cc7f7', coat=.4)
    dz = -.05 if tier else 0
    glare(sf, .22, v + dz, e, ['#ff7a2f', '#ffd23f', '#ff5a4d', '#5b2a1c', '#e0402f', '#7b3fd0'][c], lid, ('fight', 'hurt', 'dizzy'), slit=c != 3)
    jaw(sf, 0, v + dz - .34, .2, .2, 4)


if __name__ == '__main__':
    import sys, time
    O, t = sys.argv[1], time.time()
    out = []
    for c in range(6):
        for tier in ((0, 2) if c % 2 else (0, 1)):
            studio(24); mob(c, tier)
            out.append(shot(f'{O}/mob{c}{tier}.png', 130, (400, 340), (.52, .88), 10, show=['body', 'eye:fight'], turn=-28))
    print('ok', round(time.time() - t, 1))
