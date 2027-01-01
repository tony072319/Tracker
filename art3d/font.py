"""像素字：只留页面里用到的字，几十 KB 就够。页面上的字改了以后再跑一次。

python3 font.py
整套字在 drafts/pixel（Fusion Pixel Font，SIL Open Font License 1.1）：en 是数字和字母，zh 是汉字。
写出 app/assets/px.woff2（数字和字母）、px2.woff2（汉字），都没有的字，页面会用系统的字。
"""
import re
import shutil
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
SRC, APP = ROOT / 'drafts/pixel', ROOT / 'app'

text = ''
for f in [*sorted(APP.glob('*.js')), APP / 'index.html', APP / 'style.css']:
    if f.name == 'sprites.js':
        continue
    s = f.read_text()
    s = re.sub(r'(?m)(^|\s)//.*$', '', s)
    s = re.sub(r'/\*.*?\*/|<!--.*?-->', '', s, flags=re.S)  # 注释里的字不用带上
    text += s
text += '零一二三四五六七八九十百千万个月日周年级'

(APP / 'assets').mkdir(exist_ok=True)
shutil.copy(SRC / 'en.woff2', APP / 'assets/px.woff2')
font = TTFont(SRC / 'zh.woff2')
want = {ord(c) for c in text if ord(c) > 126}
have = set(font.getBestCmap())
opt = subset.Options(flavor='woff2', hinting=False, desubroutinize=True, layout_features=[], name_IDs=[0, 1, 2, 13, 14], notdef_outline=True)
cut = subset.Subsetter(opt)
cut.populate(unicodes=want & have)
cut.subset(font)
out = APP / 'assets/px2.woff2'
subset.save_font(font, str(out), opt)
en = set(TTFont(SRC / 'en.woff2').getBestCmap())
print(f'{len(want & have)} 个字，{out.stat().st_size // 1024} KB；两套里都没有：{"".join(map(chr, sorted(want - have - en))) or "无"}')
