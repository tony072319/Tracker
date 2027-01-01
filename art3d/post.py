"""出图以后的活：裁边、描一圈深色的边、拼成大图。"""
import numpy as np
from PIL import Image


def load(p): return np.asarray(Image.open(p).convert('RGBA')).astype(np.float32) / 255


def outline(im, r=2.4, col=(.21, .09, .19), op=.96):
    a = im[..., 3]
    k = int(np.ceil(r + 1))
    P = np.pad(a, k)
    best = np.zeros_like(a)
    h, w = a.shape
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1):
            q = min(1., max(0., r + .5 - np.hypot(dx, dy)))
            if q: best = np.maximum(best, P[k + dy:k + dy + h, k + dx:k + dx + w] * q)
    best *= op
    A = a + best * (1 - a)
    out = np.empty_like(im)
    out[..., :3] = (im[..., :3] * a[..., None] + np.array(col, np.float32) * (best * (1 - a))[..., None]) / np.maximum(A, 1e-5)[..., None]
    out[..., 3] = A
    return out


def pop(im, sat=1.1, con=1.05):  # 颜色再亮一点
    c = im[..., :3]
    g = (c * [.3, .59, .11]).sum(-1, keepdims=True)
    c = (g + (c - g) * sat - .5) * con + .5
    return np.concatenate([np.clip(c, 0, 1), im[..., 3:]], -1).astype(np.float32)


def bbox(im, t=.01):
    a = im[..., 3] > t
    if not a.any(): return (0, 0, 1, 1)
    y, x = np.where(a.any(1))[0], np.where(a.any(0))[0]
    return int(x[0]), int(y[0]), int(x[-1]) + 1, int(y[-1]) + 1


def save(im, p, **k): Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(p, **k)
