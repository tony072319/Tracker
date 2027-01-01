"""正式出图。build.py 输出目录 哪一组 第几份 共几份 [只做名字里带这个的]
每张图旁边写一份 .json：原点在哪个像素、一格几个像素、哪些点要用来转。碰到画布边的会报出来。"""
import sys, time, json, os
from kit import *
import kit
from post import load

O = ''
FAST = int(os.environ.get('SAMPLES', 0))


def out(name, px, size, foot, tilt, turn=0., show=None, hold=(), **pts):
    p = f'{O}/{name}.png'; shot(p, px, size, foot, tilt, show=show, hold=hold, turn=turn)
    a = load(p)[..., 3] > .03
    hit = ''.join(k for k, e in (('上', a[0]), ('下', a[-1]), ('左', a[:, 0]), ('右', a[:, -1])) if e.any())
    if hit and not name.startswith('isle'): print('出画', name, hit, flush=True)
    json.dump(dict(px=px, o=[foot[0] * size[0], foot[1] * size[1]], at={k: [round(c, 1) for c in screen(q, px, size, foot, tilt, turn)] for k, q in pts.items()}), open(f'{O}/{name}.json', 'w'))


HP = dict(px=180, size=(760, 1000), foot=(.5, .88), tilt=10, turn=30)  # 主角：所有部件同一张画布，叠起来就对得上
MOOD6 = ('ok', 'shut', 'happy', 'fight', 'hurt', 'dizzy')


def g_hero():
    import hero as H
    sx, sz = H.SHOULDER
    def go():
        studio(FAST or 28); H.hero(); P = dict(neck=(0, 0, 1.26), back=(0, .3, 1.2), armN=(-sx, 0, sz), armF=(sx, 0, sz), legN=(-.25, 0, .5), legF=(.25, 0, .5), handN=(-sx - .27, -.07, sz - .58), handF=(sx + .27, -.07, sz - .58), top=(0, 0, 2.95))
        for n in ('body', 'cape', 'legN', 'legF', 'armN', 'armF'): out('hero_' + n, show=[n], **HP, **P)
        for m in MOOD6: out('hero_head_' + m, show=['head', 'hair', 'eye:' + m], **HP)
        out('hero_ahoge', show=['ahoge'], hold=['head', 'hair'], **HP)
    return [('hero', go)]


def g_hat():
    import hero as H, gear
    def go(i, n):
        studio(FAST or 20); H.head()
        with part('hat'): gear.HATS[n][0]()
        out(f'hat_{i:02d}', show=['hat'], hold=['head', 'hair'], **HP)
        studio(FAST or 16)
        with part('hat'): gear.HATS[n][0]()
        shot_c = dict(px=84, size=(330, 400), foot=(.5, 1.03), tilt=12, turn=24); out(f'gi_hat_{i:02d}', show=['hat'], **shot_c)
    return [(f'hat_{i:02d}', lambda i=i, n=n: go(i, n)) for i, n in enumerate(gear.HATS)]


def g_arm():
    import gear
    L = list(gear.ARMS.values()) + [(lambda i=i: gear.spoil(i)) for i in range(12)]
    def go(i, f):
        studio(FAST or 20)
        with part('arm'): f()
        out(f'arm_{i:02d}', 170, (620, 720), (.5, .7), 6, 22, tip=(0, 0, 1.6))
        studio(FAST or 16)
        with part('arm'): group(f, rot=(0, .68, 0))
        out(f'gi_arm_{i:02d}', 84, (340, 340), (.28, .74), 8, 20)
    return [(f'arm_{i:02d}', lambda i=i, f=f: go(i, f)) for i, f in enumerate(L)]


def g_back():
    import gear
    def go(i, f):
        studio(FAST or 20)
        with part('back'): f()
        out(f'back_{i:02d}', show=['back'], **{**HP, 'size': (1000, 1000)}, back=(0, .3, 1.2))
    return [(f'back_{i:02d}', lambda i=i, f=f: go(i, f)) for i, f in enumerate(gear.BACK.values())]


def g_mob():
    import mobs
    def go(c, t):
        studio(FAST or 24); mobs.mob(c, t)
        for m in ('fight', 'hurt'): out(f'mob_{c}{t}_{m}', 140, (620, 560), (.52, .86), 10, -28, ['body', 'eye:' + m])
    return [(f'mob_{c}{t}', lambda c=c, t=t: go(c, t)) for c in range(6) for t in range(3)]


def g_king():
    import kings
    def go(i):
        studio(FAST or 24); kings.king(i)
        for m in ('ok', 'fight', 'hurt', 'dizzy'): out(f'king_{i:02d}_{m}', 115, (760, 760), (.46, .9), 10, -28, ['body', 'eye:' + m])
    return [(f'king_{i:02d}', lambda i=i: go(i)) for i in range(12)]


def g_guard():
    import guards
    def go(c, p):
        studio(FAST or 24); guards.guard(c, p)
        for m in ('fight', 'hurt', 'dizzy'): out(f'guard_{c}{p}_{m}', 110, (760, 600), (.5, .9), 10, -26, ['body', 'eye:' + m])
    return [(f'guard_{c}{p}', lambda c=c, p=p: go(c, p)) for c in range(6) for p in range(2)]


def g_pet():
    import pets
    def go(i, f):
        studio(FAST or 24); pets.pet(i, f)
        for m in ('ok', 'shut', 'happy'): out(f'pet_{i}{f}_{m}', 150, (640, 620), (.5, .88), 10, 28, ['body', 'eye:' + m])
    return [(f'pet_{i}{f}', lambda i=i, f=f: go(i, f)) for i in range(8) for f in range(3)]


def g_town():
    import town
    def go(n): town.house(n, FAST or 24); out(f'town_{n}', 120, (700, 860), (.5, .66 if n == 'lair' else .74), town.TILT, town.TURN)
    return [(f'town_{n}', lambda n=n: go(n)) for n in town.HOUSES]


def g_isle():
    import isle
    def go(se):
        px = 96; isle.render(se, f'{O}/isle_{se}.png', FAST or 24, px)
        json.dump(dict(px=px, o=[isle.CX * px, isle.CY * px], at={}), open(f'{O}/isle_{se}.json', 'w'))
    return [(f'isle_{i}', lambda i=i: go(i)) for i in range(4)]


def g_icon():
    import icons
    def go(n):
        icons.icon(n, FAST or 24); big = n.startswith('chest'); out('icon_' + n, 190 if big else 92, (560, 620) if big else (320, 320), (.5, .58 if big else .5), 20 if big else 14, icons.IC[n][1])
    return [('icon_' + n, lambda n=n: go(n)) for n in icons.IC]


if __name__ == '__main__':
    O, grp, k, n = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); only = sys.argv[5] if len(sys.argv) > 5 else ''
    os.makedirs(O, exist_ok=True); t = time.time(); L = [x for x in globals()['g_' + grp]() if any(o in x[0] for o in only.split(','))][k::n]
    for name, f in L: f()
    print('ok', grp, len(L), round(time.time() - t, 1), flush=True)
