"""主角：深梅色头发、黄衣服、红围巾、青色靴子。分部件出图：头（几种表情）、身子、近手、远手、两条腿、围巾尾巴。"""
from kit import *

SKIN = lambda: M('#ffe2cb', rough=.5, sss=.2, coat=.05, lo='#ffc4a6', hi='#fff3e4')
HAIR = lambda: M('#7a4560', rough=.44, coat=.2, lo='#47233f', hi='#a8637a')
SHIRT = lambda: M('#ffcb38', rough=.6, coat=.05, lo='#f9a427', hi='#ffe476')
RED = lambda: M('#f4513f', rough=.6, coat=.05, lo='#b7213f', hi='#ff8a5f')
BOOT = lambda: M('#2fa89c', rough=.4, coat=.3, lo='#17606f', hi='#6fe0c4')
PANTS = lambda: M('#5a4a8c', rough=.65, coat=.0, lo='#3a2a63', hi='#7a68b4')

HEAD = Vector((0, 0, 1.92))
HR = (.94, .86, .82)
SHOULDER = (.40, 1.12)  # 手从这里转
HAND = .235


def face_on():
    return Round(HEAD, HR)


def head():
    sf = face_on()
    with part('head'):
        ball(HEAD, HR, SKIN(), e=.94)
        for s in (-1, 1):
            ball(HEAD + Vector((s * .93, .06, -.1)), (.13, .17, .21), SKIN(), rot=(0, s * .2, 0))
            ball(HEAD + Vector((s * .985, -.02, -.1)), (.06, .09, .12), M('#f59a86', sss=.2, coat=0), rot=(0, s * .2, 0))
        ball(sf.at(0, -.2, .0)[0], (.05, .045, .035), M('#f7a78f', coat=.1, grad=0))
        blush(sf, .53, -.3, .15)
    eyes(sf, .33, -.06, .185, brow='#6b3550')
    mouth(sf, 0, -.38, .2)
    with part('hair'):
        # 后脑勺和头顶
        a = [ball(HEAD + Vector((0, .1, .13)), (1.06, .97, .9), HAIR(), e=.95),
             ball(HEAD + Vector((0, .3, -.18)), (1.02, .74, .72), HAIR())]
        cut = ball(HEAD + Vector((0, -.66, -.34)), (.9, .8, .82), HAIR())
        for o in a:
            m = o.modifiers.new('c', 'BOOLEAN'); m.operation, m.object, m.solver = 'DIFFERENCE', cut, 'EXACT'
        locks = []
        S2 = Round(HEAD + Vector((0, .0, .02)), (1.0, .93, .88))
        # 刘海：一绺一绺从头顶垂下来
        for x0, x1, z1, r in ((-.5, -.78, -.12, .2), (-.32, -.5, .2, .24), (-.12, -.2, .3, .24), (.1, .14, .24, .25), (.3, .45, .3, .23), (.48, .76, -.08, .21)):
            locks.append(tube([S2.at(x0 * .6, .92, -.06)[0], S2.at((x0 + x1) / 2, .68, .0)[0], S2.at(x1, (z1 + .5) / 2 + .12, .0)[0], S2.at(x1 * 1.04, z1, -.03)[0]], [r * .8, r * 1.05, r * .85, .02], HAIR(), flat=1.))
        # 鬓角和后面翘起来的
        for s in (-1, 1):
            locks.append(tube([HEAD + Vector((s * .8, -.1, .35)), HEAD + Vector((s * .99, -.1, 0)), HEAD + Vector((s * .93, -.12, -.42))], [.2, .2, .02], HAIR()))
            locks.append(tube([HEAD + Vector((s * .8, -.46, .5)), HEAD + Vector((s * .95, -.36, .1)), HEAD + Vector((s * .9, -.28, -.42))], [.16, .2, .02], HAIR()))
            locks.append(tube([HEAD + Vector((s * .7, .45, .1)), HEAD + Vector((s * 1.02, .5, -.3)), HEAD + Vector((s * 1.26, .5, -.46))], [.3, .24, .02], HAIR()))
        ob = blend(a + locks, HAIR(), .021, 7)
        for L in PARTS.values():
            if cut in L: L.remove(cut)
        D.objects.remove(cut)
    with part('ahoge'):
        tube([HEAD + Vector((0, .05, .86)), HEAD + Vector((-.06, .03, 1.12)), HEAD + Vector((.12, 0, 1.3)), HEAD + Vector((.3, 0, 1.2))], [.09, .1, .07, .01], HAIR())
        tube([HEAD + Vector((0, .05, .86)), HEAD + Vector((-.12, .03, 1.02)), HEAD + Vector((-.28, 0, 1.06))], [.08, .07, .01], HAIR())


def body():
    with part('body'):
        lathe([(.001, .42), (.44, .44), (.55, .52), (.53, .66), (.45, .9), (.38, 1.12), (.25, 1.24), (.001, 1.28)], SHIRT(), squash=(1, .84))
        # 衣摆的边、腰带、扣子
        ring((0, 0, .5), .535, .045, M('#fff1d0', rough=.7, coat=0), squash=(1, .85))
        ring((0, 0, .8), .475, .06, M('#8a4f35', rough=.5, coat=.2), squash=(1, .86))
        box((0, -.44, .8), (.24, .1, .2), GOLD(), .035)
        box((0, -.49, .8), (.13, .04, .1), M('#8a4f35', grad=0), .015)
        # 围巾
        ring((0, -.01, 1.17), .37, .16, RED(), squash=(1, .9))
        ring((0, -.02, 1.26), .32, .11, RED(), squash=(1, .9), rot=(.08, .06, 0))
        ball((.17, -.4, 1.13), (.13, .11, .13), RED())
    with part('cape'):  # 围巾尾巴，往后飘
        tube([(-.1, .3, 1.16), (-.5, .42, 1.2), (-.92, .46, 1.02), (-1.42, .44, 1.12)], [.1, .17, .2, .22], RED(), flat=.3, up=(0, 0, 1))
        tube([(-.1, .34, 1.1), (-.46, .5, .98), (-.82, .54, .74), (-1.16, .5, .68)], [.1, .15, .17, .18], M('#d93a3c', rough=.6, coat=.05, lo='#96183a', hi='#f4614c'), flat=.3, up=(0, 0, 1))


def leg(s, name):
    with part(name):
        x = s * .25
        tube([(x, .02, .56), (x, .0, .3)], .175, PANTS(), soft=False)
        ring((x, 0, .34), .165, .05, M('#fff1d0', rough=.7, coat=0))
        blend([ball((x, 0, .24), (.19, .2, .16), BOOT()), ball((x + s * .02, -.12, .15), (.21, .3, .155), BOOT())], BOOT(), .025, 4)
        ball((x + s * .02, -.11, .045), (.215, .31, .05), M('#fff1d0', rough=.7, coat=0, grad=.5))


def arm(s, name):  # 手自然垂下，拳头是握着的
    with part(name):
        x, z = s * SHOULDER[0], SHOULDER[1]
        tube([(x, 0, z), (x + s * .16, -.02, z - .2), (x + s * .24, -.05, z - .42)], [.17, .185, .17], SHIRT())
        ring((x + s * .245, -.055, z - .43), .135, .055, M('#fff1d0', rough=.7, coat=0), rot=(.1, -s * .25, 0))
        ball((x + s * .27, -.07, z - .58), (.165, .165, .165), SKIN())


def hero():
    head(); body(); leg(-1, 'legN'); leg(1, 'legF'); arm(-1, 'armN'); arm(1, 'armF')


if __name__ == '__main__':
    import sys, time
    out = sys.argv[1]
    studio(40)
    hero()
    t = time.time()
    hide = ['eye:' + m for m in ('shut', 'happy', 'fight', 'hurt', 'dizzy')]
    for i, a in enumerate((0, 32)):
        shot(f'{out}/hero{i}.png', 170, (620, 660), (.5, .9), 10, hide=hide, turn=a)
    print('ok', round(time.time() - t, 1))
