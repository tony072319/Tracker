"""建模的工具箱。全部角色、怪、房子、图标都用代码捏出来，再渲染成带透明底的图。
约定：一格大约是主角半个头；脚底中心在原点，正脸朝 -Y（对着镜头）；x 往右，z 往上。
"""
import bpy, math, json, os, random
import numpy as np
from mathutils import Vector, Matrix, Euler

PI = math.pi
D = bpy.data


# ── 颜色 ──────────────────────────────────────────────────
def rgb(h):
    if not isinstance(h, str):
        return tuple(h)
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def lin(h):
    return [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in rgb(h)] + [1]


def mix(a, b, k):
    a, b = rgb(a), rgb(b)
    return tuple(x * (1 - k) + y * k for x, y in zip(a, b))


def deep(h, k=.34):  # 暗部往紫里压，不发灰
    return mix(mix(h, (.30, .10, .36), k), h, .12)


def glow(h, k=.22):  # 亮部往暖里提
    return mix(h, (1, .97, .82), k)


# ── 材质 ──────────────────────────────────────────────────
_mats = {}


def M(col, rough=.42, metal=0., sss=.0, coat=.25, sheen=0., emit=0., grad=1., alpha=1., trans=0., lo=None, hi=None, bump=0., scale=9.):
    """grad：上亮下暗的手绘感；sss：透一点光（皮肤、果冻）；coat：表面那层亮；bump：表面起伏"""
    key = (rgb(col), rough, metal, sss, coat, sheen, emit, grad, alpha, trans, lo, hi, bump, scale)
    if key in _mats:
        return _mats[key]
    m = D.materials.new('m')
    try:
        m.use_nodes = True
    except Exception:
        pass
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    I = b.inputs
    if grad:
        tc, sp = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ')
        mr, mx = nt.nodes.new('ShaderNodeMapRange'), nt.nodes.new('ShaderNodeMix')
        mr.interpolation_type = 'SMOOTHSTEP'
        mx.data_type = 'RGBA'
        nt.links.new(tc.outputs['Generated'], sp.inputs[0])
        nt.links.new(sp.outputs[2], mr.inputs[0])
        nt.links.new(mr.outputs[0], mx.inputs[0])
        mx.inputs[6].default_value = lin(lo or mix(col, deep(col), grad))
        mx.inputs[7].default_value = lin(hi or mix(col, glow(col), grad))
        nt.links.new(mx.outputs[2], I['Base Color'])
        if emit:
            nt.links.new(mx.outputs[2], I['Emission Color'])
    else:
        I['Base Color'].default_value = lin(col)
        I['Emission Color'].default_value = lin(col)
    I['Roughness'].default_value = rough
    I['Metallic'].default_value = metal
    I['Coat Weight'].default_value = coat
    I['Coat Roughness'].default_value = .16
    I['Emission Strength'].default_value = emit
    if sss:
        I['Subsurface Weight'].default_value = sss
        I['Subsurface Radius'].default_value = (1, .45, .32)
        I['Subsurface Scale'].default_value = .18
    if sheen:
        I['Sheen Weight'].default_value = sheen
    if alpha < 1:
        I['Alpha'].default_value = alpha
    if trans:
        I['Transmission Weight'].default_value = trans
        I['IOR'].default_value = 1.22
    if bump:
        nz, bp = nt.nodes.new('ShaderNodeTexNoise'), nt.nodes.new('ShaderNodeBump')
        nz.inputs['Scale'].default_value = scale
        nz.inputs['Detail'].default_value = 3
        bp.inputs['Strength'].default_value = bump
        bp.inputs['Distance'].default_value = .05
        nt.links.new(nz.outputs[0], bp.inputs['Height'])
        nt.links.new(bp.outputs[0], I['Normal'])
    _mats[key] = m
    return m


def as_mat(m):
    return M(m) if isinstance(m, (str, tuple)) else m


GOLD = lambda: M('#ffc53a', rough=.22, metal=.72, coat=.5, lo='#c8741a', hi='#ffe88a')
STEEL = lambda: M('#cfd8ee', rough=.24, metal=.7, coat=.4, lo='#7d88b8', hi='#ffffff')
IRON = lambda: M('#6f7899', rough=.34, metal=.65, coat=.3, lo='#3f4468', hi='#aab4d6')
WOOD = lambda c='#b9763f': M(c, rough=.62, coat=.08, bump=.25, scale=5)
INK = '#2c1628'


# ── 一组东西。with part('head'): 里面造的都算在 head 名下 ─────────────────
PARTS, _cur = {}, ['all']


class part:
    def __init__(s, name): s.n = name
    def __enter__(s): _cur.append(s.n)
    def __exit__(s, *a): _cur.pop()


def _add(ob, mat=None):
    if ob.name not in bpy.context.scene.collection.objects:
        bpy.context.scene.collection.objects.link(ob)
    if mat is not None:
        ob.data.materials.clear()
        ob.data.materials.append(as_mat(mat))
    PARTS.setdefault(_cur[-1], []).append(ob)
    return ob


def _xf(ob, loc=(0, 0, 0), rot=(0, 0, 0), scale=None):
    r = rot if isinstance(rot, Matrix) else Euler(rot).to_matrix()
    ob.matrix_world = Matrix.Translation(loc) @ r.to_4x4() @ (Matrix.Diagonal((*scale, 1)) if scale else Matrix())
    return ob


def mesh(v, f, mat, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True, scale=None):
    me = D.meshes.new('o')
    me.from_pydata([tuple(p) for p in v], [], f)
    me.validate()
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.update()
    return _xf(_add(D.objects.new('o', me), mat), loc, rot, scale)


def _grid(nu, nv, fn, wrap=True, caps=True):
    """nu 圈向，nv 高度向。fn(i/nu, j/nv) 给点"""
    v = [fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nu)]
    f = []
    for j in range(nv):
        for i in range(nu if wrap else nu - 1):
            a, b = j * nu + i, j * nu + (i + 1) % nu
            f.append((a, b, b + nu, a + nu))
    if caps:
        f.append(tuple(range(nu))[::-1])
        f.append(tuple(nv * nu + i for i in range(nu)))
    return v, f


def ball(loc, r, mat, rot=(0, 0, 0), e=1., seg=40, cut=None):
    """圆球、扁球；e 小于 1 就往方里走（圆角方块）"""
    r = (r, r, r) if isinstance(r, (int, float)) else r
    p = lambda c: math.copysign(abs(c) ** e, c)
    def fn(u, v):
        a, b = u * 2 * PI, (v * .998 + .001 - .5) * PI
        return (r[0] * p(math.cos(b)) * p(math.cos(a)), r[1] * p(math.cos(b)) * p(math.sin(a)), r[2] * p(math.sin(b)))
    v, f = _grid(seg, seg // 2, fn)
    return mesh(v, f, mat, loc, rot)


def lathe(prof, mat, loc=(0, 0, 0), rot=(0, 0, 0), seg=56, soft=True, wave=None, squash=(1, 1), caps=True):
    """转一圈成形。prof 是 (半径, 高)，soft 自动磨圆；wave(角度, 高度 0~1) 改半径"""
    P = spline(prof, 8) if soft else prof
    n = len(P) - 1
    def fn(u, v):
        r, z = P[round(v * n)]
        a = u * 2 * PI
        k = wave(a, v) if wave else 1
        return (r * k * math.cos(a) * squash[0], r * k * math.sin(a) * squash[1], z)
    v, f = _grid(seg, n, fn, caps=caps)
    return mesh(v, f, mat, loc, rot)


def spline(P, n=8, closed=False):
    P = [tuple(p) for p in P]
    if len(P) < 3 and not closed:
        a, b = np.array(P[0], float), np.array(P[-1], float)
        return [tuple(a + (b - a) * i / n) for i in range(n + 1)]
    Q = [P[-1]] + P + [P[0], P[1]] if closed else [P[0]] + P + [P[-1]]
    out = []
    for i in range(1, len(Q) - 2):
        a, b, c, d = (np.array(q, float) for q in Q[i - 1:i + 3])
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return out if closed else out + [P[-1]]


def cyl(loc, r, h, mat, r2=None, rot=(0, 0, 0), bev=.03, seg=40):
    """圆柱、圆台，边是圆的。loc 在底面中心"""
    r2 = r if r2 is None else r2
    b = min(bev, h * .45, max(r, r2) * .9)
    P = [(0.001, 0), (max(r - b, .001), 0)] + [(r - b + b * math.sin(a), b - b * math.cos(a)) for a in (.4, .8, 1.2, PI / 2)] + [(r2 - b + b * math.cos(a), h - b + b * math.sin(a)) for a in (0, .4, .8, 1.2, PI / 2) if r2 > b] + [(0.001, h)]
    return lathe(P, mat, loc, rot, seg, soft=False)


def box(loc, size, mat, bev=.06, rot=(0, 0, 0), taper=1.):
    """圆角方块，loc 在正中心"""
    w, d, h = (s / 2 for s in size)
    v = [(x * w * (taper if z > 0 else 1), y * d * (taper if z > 0 else 1), z * h) for z in (-1, 1) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    f = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    ob = mesh(v, f, mat, loc, rot)
    if bev:
        m = ob.modifiers.new('b', 'BEVEL')
        m.width, m.segments, m.harden_normals = min(bev, min(size) * .49), 5, True
    return ob


def tube(P, r, mat, soft=True, closed=False, n=8, flat=1., caps=True, seg=14, up=None):
    """沿着点走一根管子，两头是圆的。r 可以是数，也可以是 [起点粗, …, 终点粗]；flat 压扁成带子，up 定扁的方向"""
    Q = [Vector(p) for p in (spline(P, n, closed) if soft else P)]
    k = len(Q)
    rs = [r] * k if isinstance(r, (int, float)) else [float(np.interp(i / (k - 1), np.linspace(0, 1, len(r)), r)) for i in range(k)]
    T = [((Q[(i + 1) % k] - Q[i - 1]) if closed else (Q[min(i + 1, k - 1)] - Q[max(i - 1, 0)])).normalized() for i in range(k)]
    if caps and not closed:  # 两头接半个球
        A = (.35, .7, 1., 1.3, 1.5)
        for end in (1, 0):
            q, t, w = Q[-end], T[-end], max(rs[-end], .001)
            w1 = w * min(1, flat + .25)
            add = [(q + t * w1 * math.sin(a) * (1 if end else -1), t, w * math.cos(a)) for a in A]
            if end: Q += [x[0] for x in add]; T += [x[1] for x in add]; rs = list(rs) + [x[2] for x in add]
            else: Q = [x[0] for x in add[::-1]] + Q; T = [x[1] for x in add[::-1]] + T; rs = [x[2] for x in add[::-1]] + rs
        k = len(Q)
    v, f = [], []
    up = Vector(up) if up is not None else T[0].cross(Vector((0, 1, 0)) if abs(T[0].y) < .9 else Vector((1, 0, 0)))
    for i, q in enumerate(Q):
        t = T[i]
        up = (up - t * up.dot(t)).normalized()
        s = t.cross(up)
        for j in range(seg):
            a = j / seg * 2 * PI
            v.append(q + (up * math.cos(a) + s * math.sin(a) * flat) * max(rs[i], .0008))
    for i in range(k if closed else k - 1):
        for j in range(seg):
            a, b = i * seg + j, i * seg + (j + 1) % seg
            c, d = (a + seg) % (k * seg), (b + seg) % (k * seg)
            f.append((a, b, d, c))
    if not closed:
        f += [tuple(range(seg))[::-1], tuple((k - 1) * seg + j for j in range(seg))]
    return mesh(v, f, mat)


def ring(loc, R, r, mat, rot=(0, 0, 0), squash=(1, 1), seg=48):
    def fn(u, v):
        a, b = u * 2 * PI, v * 2 * PI
        return ((R + r * math.cos(b)) * math.cos(a) * squash[0], (R + r * math.cos(b)) * math.sin(a) * squash[1], r * math.sin(b))
    v, f = _grid(seg, 14, fn, caps=False)
    return mesh(v, f, mat, loc, rot)


# ── 平面形状压出厚度：刀刃、星星、翅膀、旗子 ───────────────────────────
def svg(d, s=.01, n=10):
    """把 SVG 路径变成点。原来的平面图形可以直接拿来压成立体的"""
    import re
    T = re.findall(r'[A-Za-z]|-?\d*\.?\d+', d)
    out, cur, i, cmd, st, pc = [], (0, 0), 0, '', (0, 0), None
    subs = []
    num = lambda k: [float(x) for x in T[i:i + k]]
    while i < len(T):
        if T[i].isalpha():
            cmd = T[i]; i += 1
            if cmd in 'Zz':
                if out: subs.append(out)
                out = []; continue
        x0, y0 = cur
        if cmd == 'M': a = num(2); i += 2; cur = tuple(a); out = [cur]; cmd = 'L'; pc = None
        elif cmd == 'L': a = num(2); i += 2; cur = tuple(a); out.append(cur); pc = None
        elif cmd == 'H': a = num(1); i += 1; cur = (a[0], y0); out.append(cur)
        elif cmd == 'V': a = num(1); i += 1; cur = (x0, a[0]); out.append(cur)
        elif cmd in 'CS':
            k = 6 if cmd == 'C' else 4
            a = num(k); i += k
            if cmd == 'S': a = [2 * x0 - pc[0], 2 * y0 - pc[1]] + a if pc else [x0, y0] + a
            for q in range(1, n + 1):
                t = q / n; u = 1 - t
                out.append(tuple(u ** 3 * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t ** 3 * p3 for p0, p1, p2, p3 in ((x0, a[0], a[2], a[4]), (y0, a[1], a[3], a[5]))))
            pc = (a[2], a[3]); cur = (a[4], a[5])
        elif cmd == 'Q':
            a = num(4); i += 4
            for q in range(1, n + 1):
                t = q / n; u = 1 - t
                out.append((u * u * x0 + 2 * u * t * a[0] + t * t * a[2], u * u * y0 + 2 * u * t * a[1] + t * t * a[3]))
            cur = (a[2], a[3])
        else: raise ValueError(cmd)
    if out: subs.append(out)
    return [(x * s, -y * s) for x, y in subs[0]]


def plate(P, mat, depth=.12, bev=.03, loc=(0, 0, 0), rot=(PI / 2, 0, 0), soft=False, holes=()):
    """P 是平面上的点（x 右 y 上）。默认立起来，正面朝镜头"""
    c = D.curves.new('p', 'CURVE')
    c.dimensions, c.fill_mode = '2D', 'BOTH'
    c.extrude, c.bevel_depth, c.bevel_resolution = max(depth / 2 - bev, 0), bev, 3
    for pts in (P, *holes):
        pts = spline(pts, 6, True) if soft else pts
        pts = [p for i, p in enumerate(pts) if math.dist(p, pts[i - 1]) > 1e-4]
        sp = c.splines.new('POLY')
        sp.points.add(len(pts) - 1)
        for q, p in zip(sp.points, pts):
            q.co = (p[0], p[1], 0, 1)
        sp.use_cyclic_u = True
    return _xf(_add(D.objects.new('p', c), mat), loc, rot)


def star2d(r, k=.5, n=5, a0=PI / 2):
    return [((r if i % 2 == 0 else r * k) * math.cos(a0 + i * PI / n), (r if i % 2 == 0 else r * k) * math.sin(a0 + i * PI / n)) for i in range(n * 2)]


HEART = svg('M0 14C-20 2-19-14-9-14C-4-14-1-11 0-7C1-11 4-14 9-14C19-14 20 2 0 14Z', 1 / 16)
def heart(loc, s, mat, depth=.5, rot=(PI / 2, 0, 0)): return plate([(x * s, y * s) for x, y in HEART], mat, depth * s, .16 * s, loc, rot)
def star(loc, r, mat, depth=.4, rot=(PI / 2, 0, 0), k=.52): return plate(star2d(r, k), mat, depth * r, .12 * r, loc, rot)
def drop(loc, r, mat, h=2.6, rot=(0, 0, 0)): return lathe([(.001, -r), (r * .75, -r * .62), (r, 0), (r * .62, r * .9), (r * .16, r * (h - 1.35)), (.001, r * (h - 1))], mat, loc, rot, 28)


def blend(obs, mat, voxel=.035, smooth=6):
    """几块捏到一起，接缝抹平"""
    dg = bpy.context.evaluated_depsgraph_get()
    v, f, n = [], [], 0
    for o in obs:
        me = o.evaluated_get(dg).to_mesh()
        v += [o.matrix_world @ p.co for p in me.vertices]
        f += [tuple(i + n for i in p.vertices) for p in me.polygons]
        n = len(v)
        for L in PARTS.values():
            if o in L: L.remove(o)
        D.objects.remove(o)
    ob = mesh(v, f, mat)
    m = ob.modifiers.new('r', 'REMESH'); m.mode, m.voxel_size, m.use_smooth_shade = 'VOXEL', voxel, True
    if smooth:
        m = ob.modifiers.new('s', 'SMOOTH'); m.iterations, m.factor = smooth, .5
    return ob


def group(fn, *a, loc=(0, 0, 0), rot=(0, 0, 0), s=1., **k):
    """先在原点造好，再整个挪过去"""
    L = PARTS.setdefault(_cur[-1], [])
    n = len(L)
    r = fn(*a, **k)
    X = Matrix.Translation(loc) @ (rot if isinstance(rot, Matrix) else Euler(rot).to_matrix()).to_4x4() @ Matrix.Scale(s, 4)
    for o in L[n:]:
        o.matrix_world = X @ o.matrix_world
    return r


# ── 脸。贴在圆头或者平板上 ─────────────────────────────────────────
class Round:
    def __init__(s, c, r, off=.0): s.c, s.r, s.off = Vector(c), (r, r, r) if isinstance(r, (int, float)) else r, off
    def at(s, u, v, up=0.):  # u v：离正中多远，往右往上
        a, b = u / s.r[0], v / s.r[2]
        n = Vector((math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b)))
        p = s.c + Vector((n.x * s.r[0], n.y * s.r[1], n.z * s.r[2]))
        nn = Vector((n.x / s.r[0], n.y / s.r[1], n.z / s.r[2])).normalized()
        return p + nn * (up + s.off), nn


class Flat:
    def __init__(s, c, n=(0, -1, 0)): s.c, s.n = Vector(c), Vector(n).normalized()
    def at(s, u, v, up=0.):
        x = Vector((0, 0, 1)).cross(s.n).normalized() * 1
        z = s.n.cross(x)
        return s.c + x * u + z * v + s.n * up, s.n


def facing(n, roll=0.):  # 让 -Y 朝着 n
    n = Vector(n)
    z = Vector((0, 0, 1)); z = (z - n * z.dot(n)).normalized()
    x = z.cross(n) * -1
    m = Matrix((x, -n, z)).transposed()
    return m @ Matrix.Rotation(roll, 3, 'Y')


def disc(sf, u, v, r, mat, up=0., thick=.3, roll=0.):
    p, n = sf.at(u, v, up)
    r = (r, r) if isinstance(r, (int, float)) else r
    return ball(p, (r[0], min(r) * thick, r[1]), mat, facing(n, roll), seg=28)


def arc(u, v, w, h, n=12):  # 从左到右一道弧，h 往上拱多少
    return [(u + w * (i / n * 2 - 1), v + h * math.cos((i / n * 2 - 1) * PI / 2)) for i in range(n + 1)]


def line(sf, P, r, mat, up=0., soft=True):
    return tube([sf.at(u, v, up)[0] for u, v in (spline(P, 8) if soft and len(P) > 2 else P)], r, mat, soft=False)


def EYE(): return M('#33182e', rough=.12, coat=1, grad=1, lo='#7a4470', hi='#1d0c1a')
def WHITE(): return M('#ffffff', rough=.3, coat=.3, emit=.55, grad=0)
def BLUSH(c='#ff7f86'): return M(c, rough=.8, coat=0, grad=0, alpha=.62)


def eyes(sf, g, v, e, look=(0, 0), brow=None, iris=None, w=.74, sets=('ok', 'shut', 'happy', 'fight', 'hurt', 'dizzy'), lid=None):
    """一双眼睛，几种表情各放一组。g 眼距的一半，v 高低，e 大小"""
    for s in (-1, 1):
        for mood in sets:
            with part('eye:' + mood):
                U = s * g
                if mood in ('ok', 'fight'):
                    disc(sf, U, v, (e * w, e), EYE() if not iris else M(iris, rough=.12, coat=1, hi=INK, lo=iris))
                    disc(sf, U - e * .2, v + e * .36, (e * .27, e * .3), WHITE(), up=e * .24)
                    disc(sf, U + e * .26, v - e * .42, e * .15, WHITE(), up=e * .22)
                    if mood == 'fight':
                        line(sf, [(U - s * e * .95, v + e * .92), (U + s * e * .9, v + e * 1.5)], e * .2, INK, up=e * .1, soft=False)
                    elif brow:
                        line(sf, arc(U, v + e * 1.5, e * .62, e * .2), e * .12, brow, up=e * .04, soft=False)
                elif mood == 'shut':
                    line(sf, arc(U, v + e * .06, e * .85, -e * .42), e * .17, INK, up=e * .05, soft=False)
                elif mood == 'happy':
                    line(sf, arc(U, v - e * .3, e * .9, e * .85), e * .19, INK, up=e * .05, soft=False)
                elif mood == 'hurt':
                    line(sf, [(U + s * e * .75, v + e * .62), (U - s * e * .62, v), (U + s * e * .75, v - e * .62)], e * .19, INK, up=e * .05, soft=False)
                elif mood == 'dizzy':
                    line(sf, [(U + math.cos(t) * e * .2 * (.4 + t * .24), v + math.sin(t) * e * .2 * (.4 + t * .24)) for t in np.linspace(0, 4.6 * PI, 26)], e * .12, INK, up=e * .05, soft=False)


def mouth(sf, u, v, w, sets=('ok', 'shut', 'happy', 'fight', 'hurt', 'dizzy'), fang=0, open_='#8e2140'):
    for mood in sets:
        with part('eye:' + mood):
            r = w * .13
            if mood in ('ok', 'shut'): line(sf, arc(u, v + w * .1, w * .6, -w * .42), r, INK, up=.004, soft=False)
            elif mood in ('happy', 'fight'):
                k = 1 if mood == 'happy' else .85
                p, n = sf.at(u, v - w * .15, .0)
                sh = svg('M-10-6C-6-8 6-8 10-6C11 4 6 11 0 11C-6 11-11 4-10-6Z' if mood == 'happy' else 'M-10 6C-11-2-5-8 0-8C5-8 11-2 10 6C5 9-5 9-10 6Z', w * .08)
                plate([(x * k, y * k) for x, y in sh], M(open_, rough=.4, grad=0), .03, .012, p, facing(n) @ Euler((PI / 2, 0, 0)).to_matrix())
                disc(sf, u, v - w * (.62 if mood == 'happy' else .5), (w * .42, w * .24), M('#ff7f8c', grad=0), up=.012)
                if fang:
                    for s in (-1, 1):
                        disc(sf, u + s * w * .42, v + w * (.12 if mood == 'happy' else .06), (w * .13, w * .24), WHITE(), up=.02)
            else: line(sf, [(u + w * .8 * (i / 16 * 2 - 1), v + w * .15 * math.sin(i / 16 * 4 * PI)) for i in range(17)], r, INK, up=.004, soft=False)


def blush(sf, g, v, r, c='#ff7f86'):
    for s in (-1, 1): disc(sf, s * g, v, (r, r * .62), BLUSH(c), thick=.08, up=-.004)


# ── 场景、灯、镜头、出图 ─────────────────────────────────────────────
S = None
CAM = None


def sunlit(sun='#fff1d6', power=3.4, sky='#cfe4ff', ground='#ffcfa8', amb=.8, ang=(48, 0, -34)):
    """室外的光：平行光，左右接得上，地图才能无限往前滚"""
    for o in [o for o in D.objects if o.type == 'LIGHT']: D.objects.remove(o)
    def S_(col, e, rot, soft):
        l = D.lights.new('s', 'SUN'); l.energy, l.color, l.angle = e, lin(col)[:3], soft
        o = D.objects.new('s', l); S.collection.objects.link(o); o.rotation_euler = [math.radians(a) for a in rot]
    S_(sun, power, ang, .09); S_('#ffffff', power * .16, (-60, 20, 20), .5)
    nt = S.world.node_tree
    mx = next(n for n in nt.nodes if n.type == 'MIX'); mx.inputs[6].default_value = lin(ground); mx.inputs[7].default_value = lin(sky)
    next(n for n in nt.nodes if n.type == 'BACKGROUND').inputs[1].default_value = amb


def studio(samples=48, warm=1.):
    """清空，摆灯。左上是暖的主灯，右后一道轮廓光"""
    global S, CAM
    for c in (D.objects, D.meshes, D.curves, D.lights, D.cameras):
        for o in list(c): c.remove(o)
    PARTS.clear(); _cur[:] = ['all']
    S = bpy.context.scene
    r = S.render
    r.engine = 'CYCLES'
    S.cycles.device, S.cycles.samples, S.cycles.use_denoising = 'CPU', samples, True
    S.cycles.use_adaptive_sampling, S.cycles.adaptive_threshold = True, .03
    S.cycles.max_bounces, S.cycles.transparent_max_bounces = 6, 12
    r.film_transparent = True
    r.image_settings.file_format, r.image_settings.color_mode, r.image_settings.color_depth = 'PNG', 'RGBA', '8'
    r.image_settings.compression = 10
    S.view_settings.view_transform = 'Standard'
    S.view_settings.exposure = -.05
    w = S.world or D.worlds.new('w'); S.world = w
    try: w.use_nodes = True
    except Exception: pass
    nt = w.node_tree
    bg = next((n for n in nt.nodes if n.type == 'BACKGROUND'), None) or nt.nodes.new('ShaderNodeBackground')
    out = next((n for n in nt.nodes if n.type == 'OUTPUT_WORLD'), None) or nt.nodes.new('ShaderNodeOutputWorld')
    nt.links.new(bg.outputs[0], out.inputs[0])
    if not bg.inputs[0].is_linked:  # 上面的天光偏蓝，下面反上来的偏暖
        tc, sp, mr, mx = (nt.nodes.new(k) for k in ('ShaderNodeTexCoord', 'ShaderNodeSeparateXYZ', 'ShaderNodeMapRange', 'ShaderNodeMix'))
        mx.data_type = 'RGBA'; mr.inputs[1].default_value = -.6; mr.inputs[2].default_value = .7
        nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs[2], mr.inputs[0]); nt.links.new(mr.outputs[0], mx.inputs[0])
        mx.inputs[6].default_value = lin('#ffb98f'); mx.inputs[7].default_value = lin('#cfe4ff')
        nt.links.new(mx.outputs[2], bg.inputs[0])
    bg.inputs[1].default_value = .62
    def area(loc, to, size, power, col):
        l = D.lights.new('l', 'AREA'); l.shape, l.size, l.energy, l.color = 'DISK', size, power, lin(col)[:3]
        o = D.objects.new('l', l); S.collection.objects.link(o); o.location = loc
        o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
    area((-4.5, -6, 7.5), (0, 0, 1), 3.4, 720 * warm, '#fff0d8')
    area((5.5, 4.5, 5.5), (0, 0, 1.2), 2.6, 760, '#ffffff')
    area((5, -6, 2), (0, 0, 1), 5, 120, '#ffd0e4')
    area((-6, 4, 3), (0, 0, 1.2), 3, 260, '#a9c8ff')
    c = D.cameras.new('c'); CAM = D.objects.new('c', c); S.collection.objects.link(CAM); S.camera = CAM
    c.type, c.clip_end = 'ORTHO', 200


def shot(path, px=150, size=(640, 640), foot=(.5, .82), tilt=12., show=None, hide=(), out=(), hold=(), turn=0., pivot=(0, 0, 0)):
    """px：一格几个像素。foot：原点落在画面哪里。tilt：镜头往下看几度。
    show 只拍这些部件，hide 不拍也没影子，out 不进画面但留着影子，hold 把后面的东西挖掉"""
    r = S.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = size[0], size[1], 100
    CAM.data.ortho_scale = max(size) / px
    t = math.radians(tilt)
    d = Vector((0, -math.cos(t), math.sin(t)))
    up, right = Vector((0, math.sin(t), math.cos(t))), Vector((1, 0, 0))
    c = Vector(pivot) + right * (.5 - foot[0]) * size[0] / px + up * (foot[1] - .5) * size[1] / px + d * 40
    CAM.location = c
    CAM.rotation_euler = (PI / 2 - t, 0, 0)
    root = D.objects.get('root') or D.objects.new('root', None)
    if root.name not in S.collection.objects: S.collection.objects.link(root)
    root.rotation_euler = (0, 0, math.radians(turn))
    for n, L in PARTS.items():
        vis = (show is None or n in show) and n not in hide
        for o in L:
            if o.parent is None: o.parent = root
            cast = n in out or n in hold
            o.hide_render = not (vis or cast)
            o.visible_camera = vis or n in hold
            o.is_holdout = n in hold and not (show and n in show)
    r.filepath = path
    bpy.ops.render.render(write_still=True)
    return path


def screen(p, px=150, size=(640, 640), foot=(.5, .82), tilt=12., turn=0.):
    """三维的点落在画面哪个像素"""
    a, t = math.radians(turn), math.radians(tilt)
    x, y, z = p
    x, y = x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)
    return foot[0] * size[0] + x * px, foot[1] * size[1] - (z * math.cos(t) + y * math.sin(t)) * px
