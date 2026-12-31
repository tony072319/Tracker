# 每日冒险

把每天要做的事当成游戏：说一句就记下，做完点一下，得经验、升级。

`templates/` 是两个可以点着玩的布局模板，还不是正式版。里面是示例内容，不存档，刷新会还原。

- 小星球：要做的事是睡在土里的种子，做完就醒过来，长到地面上。转一转星球，就翻到前几天的日记。升一级，房子变大，再挑一个邻居搬来。
- 打怪：今天要做的事就是今天这只怪的血，做完一件砸它一下。升一级开一个宝箱，开出来的帽子和武器可以穿上。

## 本地看

```bash
python3 -m http.server --directory templates
```

打开 http://localhost:8000 。右上角的 Claude 按钮和麦克风只有在 Claude 里才有。

## 想改哪里

| 文件 | 管什么 |
| --- | --- |
| `templates/core.js` | 经验和升级规则、示例内容、「说一句」怎么拆成几条 |
| `templates/planet.js` | 小星球的画面和操作 |
| `templates/battle.js` | 打怪的画面和操作，宝箱里有什么 |
| `templates/art.js` | 所有角色，都是代码画的，没有图片 |
| `templates/style.css` | 颜色、按钮、排版 |

## 字体

猫啃珠圆体，SIL Open Font License 1.1，见 `templates/assets/OFL.txt`。`yuanti.woff2` 只留了常用字，没收进来的生僻字会用系统字体显示。
