"""把圆体字切成一小份一小份，手机只下载用得到的那几份。写出 app/assets/y*.woff2 和 app/fonts.css。

字体：Resource Han Rounded CN（资源圆体），SIL OFL 1.1，https://github.com/CyanoHao/Resource-Han-Rounded
常用字的先后：@fontsource/noto-sans-sc 的 400.css，越靠前的越常用
用法：python3 tools/font.py 放 ttf 的文件夹 400.css。页面里的字改了以后要重跑一遍，第一份里是页面自己用到的字
要先装：pip install fonttools brotli
"""
import glob, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

SRC, CSS = sys.argv[1], sys.argv[2]
APP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app')
OUT = os.path.join(APP, 'assets')
ui = set(map(chr, range(0x20, 0x7f))) | set('·—…“”‘’、。，！？：；（）《》「」【】×÷±°℃％￥～→←↑↓✓零一二三四五六七八九十百千万')
for f in glob.glob(APP + '/*.js') + glob.glob(APP + '/*.html'):
    ui |= {c for c in open(f, encoding='utf8').read() if ord(c) > 0x7f}
gb = {bytes([a, b]).decode('gb2312', 'ignore') for a in range(0xb0, 0xf8) for b in range(0xa1, 0xff)} - {''}
order, seen = [], set(ui)
for block in re.findall(r'unicode-range:([^;}]+)', open(CSS, encoding='utf8').read()):
    for part in block.split(','):
        a, _, b = part.strip()[2:].partition('-')
        for n in range(int(a, 16), int(b or a, 16) + 1):
            c = chr(n)
            if c in gb and c not in seen:
                seen.add(c)
                order.append(c)
order += sorted(gb - seen)
slices, n, size = [sorted(ui)], 0, 260
while n < len(order):
    slices.append(order[n:n + size])
    n += size
    size = 260 if n < 3000 else 700


def span(chars):
    """写成 U+4E00-4E05,U+4E10 这样"""
    out, c = [], sorted(map(ord, chars))
    i = 0
    while i < len(c):
        j = i
        while j + 1 < len(c) and c[j + 1] == c[j] + 1:
            j += 1
        out.append(f'U+{c[i]:X}' + (f'-{c[j]:X}' if j > i else ''))
        i = j + 1
    return ','.join(out)


os.makedirs(OUT, exist_ok=True)
for f in glob.glob(OUT + '/y*.woff2'):
    os.remove(f)
jobs, css = [], ['/* tools/font.py 自动写出来的，别手改 */']
for fam, file, upto in (('ym', 'Medium', len(slices)), ('yh', 'Heavy', 13)):  # 粗的只用在标题和按钮上，生僻字就不切了
    for i, s in enumerate(slices[:upto]):
        name = f'{fam}{i:02}.woff2'
        jobs.append(['pyftsubset', f'{SRC}/ResourceHanRoundedCN-{file}.ttf', '--text=' + ''.join(s), '--flavor=woff2', f'--output-file={OUT}/{name}', '--layout-features=kern', '--no-hinting', '--desubroutinize', '--name-IDs=0,13,14'])
        css.append(f"@font-face{{font-family:{fam};src:url(assets/{name}) format('woff2');font-display:swap;unicode-range:{span(s)}}}")
with ThreadPoolExecutor(4) as ex:
    list(ex.map(lambda j: subprocess.run(j, check=True), jobs))
open(APP + '/fonts.css', 'w').write('\n'.join(css) + '\n')
L = sorted(glob.glob(OUT + '/y*.woff2'))
print(len(L), '份', sum(map(os.path.getsize, L)) // 1024, 'KB，页面自己的字', len(ui), '个，第一份', os.path.getsize(OUT + '/ym00.woff2') // 1024, 'KB')
