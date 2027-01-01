"""把免费的美术包裁成页面用的图，写出 app/art/ 和 app/sprites.js。图都是别人画的，来源和授权写在 app/art/CREDITS.md。

先下载、解开三个包，放在同一个文件夹里：
  sp/   https://github.com/sparklinlabs/superpowers-asset-packs  （角色、怪、场景、道具）
  emo/  https://opengameart.org/content/emojis-in-pixel-art       （心情脸）
  pai/  https://www.npmjs.com/package/pixelarticons                （按钮上的小符号）
用法：python3 tools/art.py 那个文件夹
"""
import json, os, re, sys
from PIL import Image

SRC = sys.argv[1]
APP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app')
OUT = os.path.join(APP, 'art')
os.makedirs(OUT, exist_ok=True)
P, R = 'sp/prehistoric-platformer/', 'sp/rpg-battle-system/'
load = lambda p: Image.open(os.path.join(SRC, p)).convert('RGBA')
save = lambda im, name: im.save(os.path.join(OUT, name + '.webp'), lossless=True, quality=100, method=6)


def strip(sheet, fw, fh, groups, flip=False):
    """按格子取几组动作，裁掉共同的空边，横着排成一条。返回图和每组几格"""
    im, frames = load(sheet), []
    for g in groups:
        for r, c in g:
            f = im.crop((c * fw, r * fh, c * fw + fw, r * fh + fh))
            frames.append(f.transpose(Image.FLIP_LEFT_RIGHT) if flip else f)
    boxes = [f.getbbox() for f in frames]
    x0, y0, x1, y1 = min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes)
    w, h = x1 - x0, y1 - y0
    row = Image.new('RGBA', (w * len(frames), h))
    for i, f in enumerate(frames):
        row.paste(f.crop((x0, y0, x1, y1)), (i * w, 0))
    return row, w, h, [len(g) for g in groups]


row = lambda r, a, b: [(r, c) for c in range(a, b + 1)]

# ── 主角：站着 6 格，挥拳 5 格，举手欢呼 2 格 ──────────────────────────
HEROES = {}
NORMAL = [row(0, 0, 5), [(3, 3), (3, 4), (3, 5), (4, 0), (4, 1)], [(4, 2), (4, 3)]]
CAVE = [row(0, 0, 5), [(4, 0), (4, 1), (4, 2), (4, 3), (4, 4)], [(4, 5), (5, 0)]]
for name, file, fw, fh, g in [
    ('egg', 'egg-shell', 107, 71, NORMAL), ('egg2', 'egg-shell-2', 107, 71, NORMAL), ('girl', 'girl', 99, 74, NORMAL), ('girl2', 'girl-2', 99, 74, NORMAL),
    ('cave', 'caverman', 97, 71, CAVE), ('cave2', 'caverman-2', 97, 71, CAVE), ('lion', 'lion', 120, 83, NORMAL), ('lion2', 'lion-2', 120, 83, NORMAL)]:
    im, w, h, n = strip(f'{P}characters/playable/{file}.png', fw, fh, g)
    save(im, 'hero-' + name)
    b = im.crop((0, 0, w, h)).getbbox()
    HEROES[name] = [w, h, *n, (b[0] + b[2]) // 2]  # 最后一个数：站着的时候身子的中线，挥拳那几格比站着宽

# ── 怪：一级一只。站着几格，挨打几格，全部朝左 ─────────────────────────────
MON = {
    'bat': (P + 'monsters/bat-{}.png', 51, 57, row(0, 0, 2), [(1, 1), (1, 2)], 1),
    'drake': (P + 'monsters/dragon-{}.png', 98, 65, row(0, 0, 3) + [(1, 0)], row(2, 1, 3), 1),
    'turtle': (P + 'monsters/turtle-{}.png', 60, 38, row(0, 0, 5), [(1, 0), (1, 5)], 1),
    'plant': (P + 'monsters/plant-{}.png', 135, 85, row(0, 0, 5), row(2, 0, 2), 1),
    'lizard': (P + 'monsters/lizard-{}.png', 105, 51, row(0, 0, 5), row(2, 3, 4), 1),
    'ptero': (P + 'monsters/pterodactyl-{}.png', 126, 113, row(0, 0, 3) + [(1, 0)], row(2, 1, 2), 1),
    'rexy': (P + 'monsters/mini-tyrannosaurus-{}.png', 80, 62, row(0, 0, 5), row(2, 2, 3), 1),
    'rex': (P + 'monsters/tyrannosaurus-{}.png', 151, 105, row(0, 0, 5), row(3, 1, 2), 0),
    'hopper': (P + 'monsters/insect-{}.png', 78, 69, [(0, 0), (0, 0), (0, 2)], row(0, 3, 4), 1),
}
RPG = {
    'slime': ('sprite-sheet{}-141x107.png', 141, 107, row(0, 0, 4), row(4, 2, 3)),
    'shroom': ('sprite-sheet{}-192x163.png', 192, 153, row(0, 0, 4) + row(1, 0, 3), row(6, 1, 2)),
    'ghost': ('sprite-sheet{}-112x93.png', 112, 93, row(0, 0, 5), row(4, 4, 5)),
    'snake': ('sprite-sheet{}-147x94.png', 147, 94, row(0, 0, 4), row(3, 2, 3)),
    'imp': ('sprite-sheet{}-121x89.png', 121, 89, row(0, 0, 4) + [(1, 0)], row(3, 2, 3)),
    'newt': ('sprite-sheet{}-154x118.png', 154, 118, row(0, 0, 4), row(3, 3, 4)),
    'boar': ('sprite-sheet{}-239x178.png', 239, 178, row(0, 0, 5), row(3, 2, 4)),
    'mimic': ('sprite-sheet{}-231x172.png', 213, 172, row(0, 0, 5), [(4, 0), (4, 0)]),
    'knight': ('sprite-sheet{}248x151.png', 248, 151, row(0, 0, 4) + [(1, 0)], row(2, 3, 4)),
    'wyrm': ('', 258, 209, row(0, 0, 4) + [(1, 0)], []),
    'giant': ('sprite-sheet{}-385x318.png', 385, 318, row(0, 0, 6), []),
}
DIR = {'shroom': 'mushroom', 'imp': 'bat', 'newt': 'dino', 'knight': 'reptile', 'wyrm': 'dragon'}


def monster(name):
    kind, v = name[:-1], name[-1]
    if kind in MON:
        f, fw, fh, a, b, flip = MON[kind]
        return strip(f.format(v), fw, fh, [a, b], flip)
    f, fw, fh, a, b = RPG[kind]
    if kind == 'wyrm':
        f = ['sprite-sheet-258x209 - Copie.png', 'sprite-sheet-2-258x209.png'][int(v) - 1]
    elif kind == 'knight':
        f = ['sprite-sheet- 248x151.png', 'sprite-sheet-2-248x151.png'][int(v) - 1]
    return strip(f'{R}monster/{DIR.get(kind, kind)}/' + f.format('' if v == '1' else '-2'), fw, fh, [a, b], True)


ORDER = '''slime1 turtle1 bat1 shroom1 rexy1 snake1 hopper1 lizard1 plant1 boar1
imp1 drake1 newt1 ghost1 ptero1 slime2 turtle2 knight1 shroom2 mimic1
rexy2 bat2 snake2 lizard2 imp2 plant2 drake2 hopper2 ghost2 rex1
newt2 ptero2 boar2 knight2 mimic2 giant1 rex2 wyrm1 giant2 wyrm2'''.split()
MONS = []
for name in ORDER:
    im, w, h, n = monster(name)
    save(im, 'mon-' + name)
    MONS.append([name, w, h, *n])

# ── 场景：白天一张、晚上一张，640 × 150。后面的数字是从原图哪一行开始裁 ────────────────────
SCENES = [(19, 20, 112), (13, 14, 78), (11, 12, 96), (5, 6, 76), (17, 18, 128), (3, 4, 92), (1, 2, 92), (7, 8, 82), (15, 16, 112), (9, 10, 92), (21, 22, 124), (23, 24, 100)]
for i, (d, n, y) in enumerate(SCENES):
    for src, tag in ((d, ''), (n, 'n')):
        save(load(f'{R}backgrounds/{src}.png').convert('RGB').crop((0, y, 640, y + 150)), f'scene-{i + 1:02}{tag}')

# ── 小图标：放大四倍再放进 128 的格子，缩到多小边都干净 ───────────────────────────
I, W = R + 'item/', 'sp/western-fps-2d/item/'
ICONS = {
    'c0': I + '6.png', 'c1': I + '41.png', 'c2': I + '22.png', 'c3': I + '14.png', 'c4': W + 'purse.png', 'c5': W + 'rose.png',
    'coin': W + 'coin.png', 'cup': I + '26.png', 'gem': I + '57.png', 'diary': I + '62.png', 'watch': W + 'pocket-watch.png', 'scroll': I + '24.png', 'shield': I + '74.png', 'sword': I + '32.png',
    'helm': I + '71.png', 'ring': I + '68.png', 'potion': I + '10.png', 'lamp': I + '17.png', 'bag': I + '21.png', 'feather': W + 'feather.png', 'key': W + 'key-gold.png', 'dice': W + 'dice.png',
    'burger': W + 'burger.png', 'drink': W + 'beverage.png', 'cards': W + 'card/example.png', 'heart': 'sp/ninja-adventure/hud/heart.png', 'tea': 'sp/ninja-adventure/items/food/tea-leaf.png', 'egg': P + 'items/10.png',
    'gold': W + 'gold-lingo.png', 'hat': I + '44.png', 'boots': I + '3.png', 'bread': I + '58.png',
}
CELL, PER = 96, 8
find = {os.path.basename(f): os.path.join(d, f) for d, _, fs in os.walk(os.path.join(SRC, 'sp')) for f in fs}
sheet = Image.new('RGBA', (CELL * PER, CELL * -(-len(ICONS) // PER)))
for i, (name, path) in enumerate(ICONS.items()):
    p = os.path.join(SRC, path)
    if not os.path.exists(p):
        p = find[os.path.basename(path)]
    im = Image.open(p).convert('RGBA')
    if name == 'heart':
        im = im.crop((0, 0, 16, 16))
    im = im.crop(im.getbbox())
    k = (CELL - 6) / max(im.size)
    big = im.resize((im.width * 8, im.height * 8), Image.NEAREST)
    im = big.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    sheet.paste(im, (i % PER * CELL + (CELL - im.width) // 2, i // PER * CELL + (CELL - im.height) // 2))
save(sheet, 'icons')

# ── 五张心情脸 ─────────────────────────────────────────────
mood = Image.new('RGBA', (5 * 96, 96))
for i, n in enumerate([6, 4, 10, 1, 2]):
    mood.paste(load(f'emo/E{n}.png').crop((8, 8, 120, 120)).resize((96, 96), Image.LANCZOS), (i * 96, 0))
save(mood, 'mood')

# ── 按钮上的小符号，颜色跟着字走。左边是页面里的叫法，右边是原来的文件名 ─────────────────────
GLYPH = {
    'check': 'check', 'plus': 'plus', 'x': 'close', 'left': 'chevron-left', 'right': 'chevron-right', 'down': 'chevron-down', 'up': 'chevron-up', 'list': 'checkbox-on', 'cal': 'calendar', 'flag': 'flag', 'me': 'user',
    'clock': 'clock', 'repeat': 'repeat', 'note': 'sticky-note-text', 'steps': 'bulletlist', 'star': 'star', 'trash': 'trash', 'edit': 'pencil', 'search': 'search', 'copy': 'copy', 'sound': 'volume-3', 'quiet': 'volume-x',
    'fire': 'fire', 'mic': 'mic', 'next': 'arrow-right', 'target': 'target', 'chart': 'chart-bar-big', 'book': 'book-open', 'gear': 'settings-cog', 'gift': 'gift', 'minus': 'minus', 'box': 'archive', 'undo': 'undo',
}
paths = {k: ''.join(re.findall(r'<path[^>]* d="([^"]+)"', open(os.path.join(SRC, f'pai/package/svg/{v}.svg')).read())) for k, v in GLYPH.items()}

with open(os.path.join(APP, 'sprites.js'), 'w') as f:
    f.write("'use strict';\n// tools/art.py 自动写出来的，别手改。主角：宽、高、站着几格、挥拳几格、欢呼几格、身子中线。怪：名字、宽、高、站着几格、挨打几格\n")
    f.write(f'const HEROES={json.dumps(HEROES, separators=(",", ":"))};\nconst MONS={json.dumps(MONS, separators=(",", ":"))};\n')
    f.write(f'const SCENES={len(SCENES)},ICONS={json.dumps(list(ICONS), separators=(",", ":"))};\n')
    f.write(f'const GLYPH={json.dumps(paths, separators=(",", ":"))};\n')
size = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
print(len(os.listdir(OUT)), '个文件', size // 1024, 'KB')
