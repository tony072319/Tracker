"""把几张图拼在一起看。sheet.py 出图 底色 每行几张 图…"""
import sys
from post import *
o, bg, n, *fs = sys.argv[1:]
n = int(n)
ims = [Image.fromarray((np.clip(outline(pop(load(f)), 2.2), 0, 1) * 255).astype('uint8'), 'RGBA') for f in fs]
w, h = max(i.width for i in ims), max(i.height for i in ims)
s = Image.new('RGBA', (w * min(n, len(ims)), h * -(-len(ims) // n)), bg)
for k, i in enumerate(ims):
    s.alpha_composite(i, (k % n * w + (w - i.width) // 2, k // n * h + h - i.height))
s.convert('RGB').save(o)
