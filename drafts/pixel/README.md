# 像素新样子（草稿）

两个方向，各两张手机画面。选了 A，已经做进 `app/`，小岛那页用了 B 的画法；这里留着参考：

- **A 一路打怪**：清单在前，上面一条像素战斗场景，每件事是一只拦路的怪。
- **B 守着小岛**：小岛就是首页，怪跑上岛，做完一件赶走一只。

图都是从当时 3D 样子的大图（现在在 `art3d/sheets/`）自动转成像素的，没有另画：`px.py` 去掉旧描边、缩小、收成十几种颜色、再描一圈一格宽的深色边。

重新出图（在仓库根目录，先开 `python3 -m http.server 8765`）：

1. `node drafts/pixel/kid.js` 从正式版里导出主角的几个姿势
2. `python3 drafts/pixel/make.py` 转成像素（要 numpy 和 Pillow）
3. `node drafts/pixel/shoot.js` 拍图（要 playwright）

标题和数字用的是 [Fusion Pixel](https://github.com/TakWolf/fusion-pixel-font)，OFL 1.1，许可在 `font-license.txt`。
