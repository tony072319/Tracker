"""怪和伙伴共用的零件：凶眼睛、盔甲、角、翅膀、爪子、斗篷。"""
from kit import *


def cap(p, r, mat, rot=(0, 0, 0), cut=0., seg=32):
    """椭球只留上面一截（眼皮、头盔、碗）。cut 从 -1 到 1"""
    a0 = math.asin(max(-.99, min(.99, cut)))
    def fn(u, v):
        a, b = u * 2 * PI, a0 + (PI / 2 - .002 - a0) * v
        return (r[0] * math.cos(b) * math.cos(a), r[1] * math.cos(b) * math.sin(a), r[2] * math.sin(b))
    v, f = _g(seg, 14, fn)
    return mesh(v, f, mat, p, rot)


def _g(nu, nv, fn):
    import kit
    return kit._grid(nu, nv, fn)


def glare(sf, g, v, e, iris='#ffcf3f', lid='#888888', sets=('ok', 'fight', 'hurt', 'dizzy', 'shut'), white='#fff8ea', slit=1, up=0.):
    """怪的眼睛：大眼白、竖瞳、压下来的眼皮。生气时眼皮往里斜"""
    for s in (-1, 1):
        for mood in ('ok', 'fight'):
            if mood not in sets: continue
            with part('eye:' + mood):
                p, n = sf.at(s * g, v, up)
                ball(p, (e, e * .5, e * 1.06), M(white, rough=.2, coat=1, grad=.35, lo='#f0d7c8'), facing(n), seg=28)
                k = 1.12 if mood == 'fight' else 1
                q = sf.at(s * (g - e * .14), v - e * .08, up)[0] + n * e * .3
                ball(q, (e * .56 * k, e * .26, e * .6 * k), M(iris, rough=.15, coat=1, emit=.25, lo=mix(iris, '#7a1020', .45), hi=iris), facing(n), seg=24)
                ball(q + n * e * .09, (e * (.17 if slit else .32), e * .2, e * (.44 if slit else .34) * k), EYE(), facing(n), seg=20)
                r = facing(n)
                ball(q + n * e * .24 + r @ Vector((-e * .17, 0, e * .2)), (e * .13, e * .06, e * .13), WHITE(), r, seg=14)
                roll = s * (.42 if mood == 'fight' else .06)
                cap(p, (e * 1.1, e * .62, e * 1.17), as_mat(lid), facing(n, roll), .22 if mood == 'fight' else .42)
        if 'shut' in sets:
            with part('eye:shut'):
                line(sf, arc(s * g, v, e * .9, -e * .4), e * .16, INK, up=e * .1 + up, soft=False)
        if 'hurt' in sets:
            with part('eye:hurt'):
                line(sf, [(s * g + s * e * .8, v + e * .66), (s * g - s * e * .66, v), (s * g + s * e * .8, v - e * .66)], e * .19, INK, up=e * .12 + up, soft=False)
        if 'dizzy' in sets:
            with part('eye:dizzy'):
                line(sf, [(s * g + math.cos(t) * e * .22 * (.4 + t * .24), v + math.sin(t) * e * .22 * (.4 + t * .24)) for t in np.linspace(0, 4.6 * PI, 28)], e * .13, INK, up=e * .12 + up, soft=False)


def jaw(sf, u, v, w, h, teeth=4, fang=1, sets=('ok', 'fight', 'hurt', 'dizzy', 'shut'), tongue=1, bone='#fffdf0'):
    """一张带牙的嘴。平时抿着露两颗尖牙，生气就张开"""
    with part('eye:ok'), part('eye:ok'):
        line(sf, arc(u, v + h * .1, w, -h * .32), h * .075, INK, up=.01, soft=False)
        if fang:
            for s in (-1, 1): _tooth(sf, u + s * w * .55, v - h * .04, w * .13, h * .34, 1, bone)
    for mood in ('fight',):
        with part('eye:' + mood):
            p, n = sf.at(u, v - h * .1, 0)
            sh = [(math.copysign(abs(math.cos(a)) ** .7, math.cos(a)) * w, math.copysign(abs(math.sin(a)) ** .8, math.sin(a)) * h * .55) for a in np.linspace(0, 2 * PI, 28, endpoint=False)]
            plate(sh, M('#5c1232', rough=.5, grad=0), .05, .02, p, facing(n) @ Euler((PI / 2, 0, 0)).to_matrix())
            if tongue: disc(sf, u, v - h * .42, (w * .5, h * .2), M('#ff6f7f', grad=0), up=.02)
            for i in range(teeth):
                x = (i / (teeth - 1) * 2 - 1) * w * .72
                _tooth(sf, u + x, v + h * .34 - abs(x) * .12, w * .8 / teeth, h * (.5 if i in (0, teeth - 1) else .28), 1, bone)
            for i in range(teeth - 1):
                x = (i / max(teeth - 2, 1) * 2 - 1) * w * .5
                _tooth(sf, u + x, v - h * .56, w * .7 / teeth, h * .24, -1, bone)
    for mood in ('hurt', 'dizzy', 'shut'):
        with part('eye:' + mood):
            line(sf, [(u + w * .7 * (i / 16 * 2 - 1), v + h * .16 * math.sin(i / 16 * 4 * PI)) for i in range(17)], h * .08, INK, up=.012, soft=False)


def _tooth(sf, u, v, w, h, d=1, c='#fffdf0'):  # d=1 朝下
    p, n = sf.at(u, v, .015)
    lathe([(w * .5, 0), (w * .46, h * .3), (w * .26, h * .72), (.002, h)], M(c, rough=.3, coat=.5, grad=.3), p, facing(n) @ Euler((PI if d > 0 else 0, 0, 0)).to_matrix(), 14)


def horn(P, r, mat=None, rings=0):
    tube(P, [r, r * .92, r * .66, r * .34, .01], mat or M('#fff0cf', rough=.35, coat=.4, lo='#c98f5a', hi='#fffbe8'), n=10)


def helmet(p, r, tier, tilt=.0):
    """小怪的头盔：一档铁盔，二档带角带刺的黑金盔"""
    m = STEEL() if tier < 2 else M('#5a4a86', rough=.25, metal=.55, coat=.6, lo='#2c2150', hi='#9684d6')
    R = Euler((tilt, 0, 0)).to_matrix(); p = Vector(p)
    cap(p, (r * 1.08, r * 1.08, r * .98), m, R, .0)
    ring(p + Vector((0, 0, r * .03)), r * 1.07, r * .115, GOLD(), R)
    for a in np.linspace(0, 2 * PI, 8, endpoint=False):
        ball(p + R @ Vector((math.cos(a) * r * 1.17, math.sin(a) * r * 1.17, r * .03)), r * .06, STEEL(), seg=12)
    if tier < 2:
        lathe([(r * .16, 0), (r * .14, r * .12), (r * .05, r * .3), (.002, r * .42)], GOLD(), p + R @ Vector((0, 0, r * .92)), R, 20)
    else:
        for s in (-1, 1):
            horn([p + R @ Vector(q) for q in ((s * r * .85, 0, r * .35), (s * r * 1.35, 0, r * .5), (s * r * 1.62, -.02, r * .95), (s * r * 1.5, -.05, r * 1.45))], r * .24)
        plate([(x * r * .2, y * r * .2) for x, y in star2d(1.4, .55)], M('#ff5b4f', rough=.15, coat=1, emit=.25, grad=.5), .08, .02, p + R @ Vector((0, -r * 1.12, r * .3)), R @ Euler((PI / 2 - .25, 0, 0)).to_matrix())


def pad(p, r, mat, s=1, spikes=3):  # 肩甲
    p = Vector(p)
    cap(p, (r, r * .95, r * .8), mat, (0, s * .55, 0), -.1)
    ring(p + Vector((s * -.02, 0, -.02)), r * .98, r * .13, GOLD(), (0, s * .55, 0), (1, .95))
    for i in range(spikes):
        a = (i / max(spikes - 1, 1) - .5) * 1.5 + s * .55
        lathe([(r * .2, 0), (r * .13, r * .2), (.003, r * .52)], M('#fff0cf', rough=.35, coat=.4, lo='#d6a06c'), p + Vector((math.sin(a) * r * .95, 0, math.cos(a) * r * .75)), (0, a, 0), 16)


def cape(z, w, h, mat, y=.55, flare=1.35, trim=GOLD):
    """披在背后的斗篷"""
    def fn(u, v):
        a = (u - .5) * PI * .95
        k = 1 + (flare - 1) * v
        wob = .05 * math.sin(u * 5 * PI) * v
        return (math.sin(a) * w * k, y * .2 + math.cos(a) * (y + .5 * v + wob) * 1., z - h * v - (0 if v < .97 else .02 * math.sin(u * 9)))
    nu, nv = 34, 14
    v = [fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
    f = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]
    ob = mesh(v, f, mat)
    m = ob.modifiers.new('s', 'SOLIDIFY'); m.thickness = .07
    if trim:
        tube([fn(i / 24, 1) for i in range(25)], .05, trim(), soft=False)
    return ob


def paw(p, r, mat, claw=1, d=(0, -1, 0), n=3):
    """一只拳头，带爪尖"""
    p = Vector(p); ball(p, r, mat)
    if claw:
        for i in range(n):
            x = (i - (n - 1) / 2) * r * .62
            lathe([(r * .2, 0), (r * .15, r * .25), (.003, r * .55)], M('#fff6dc', rough=.35, coat=.4), p + Vector((x, d[1] * r * .82, -r * .35)), (PI / 2 + .5, 0, 0), 12)


def feather(p, L, w, mat, rot, tip=.0, bend=.0):
    """一根羽毛或叶片"""
    P = [(0, 0), (w * .8, L * .25), (w, L * .55), (w * .6, L * .86), (tip, L), (-w * .6, L * .86), (-w, L * .55), (-w * .8, L * .25)]
    return plate(P, mat, .07, .03, p, rot, soft=True)


def wing(p, s, L, mats, n=5, y=.0, up=.0, fan=.85, w=.17):
    """一扇翅膀，几层羽毛"""
    p = Vector(p)
    for i in range(n):
        k = i / (n - 1)
        a = s * (PI / 2 + up - k * fan * 1.35 + .35)
        feather(p + Vector((s * .05 * i, y + .035 * i, -.02 * i)), L * (1 - .38 * k), w, mats[min(len(mats) - 1, int(k * len(mats)))], Euler((PI / 2, 0, 0)).to_matrix().to_4x4().to_3x3() @ Matrix.Rotation(-a + PI, 3, 'Z') if 0 else (Matrix.Rotation(a, 3, 'Y') @ Euler((PI / 2, 0, 0)).to_matrix()))
