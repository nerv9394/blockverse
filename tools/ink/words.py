#!/usr/bin/env python3
"""The prints behind famous weapons: one word each in wild grass script, from a calligrapher's own hand (Liu Jian Mao Cao, SIL OFL), written again as wet ink:
hairs of the brush along every stroke, ink that pools and thins, a rim where it dried, water that crept out of it, and what flew off. Strokes put together by a
program were refused again and again (owner 2026-12-28: 「龍 個類圖都唔得 太初學者」).   python3 words.py [out dir]"""
import sys, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
FONT = '/home/claude/google/fonts/ofl/liujianmaocao/LiuJianMaoCao-Regular.ttf'; N = 960
WORDS = {'dragon': ('龙', 1.0, .10), 'snake': ('蛇', .95, .08), 'fire': ('火', .98, .13), 'ice': ('雪', .95, .09), 'thunder': ('雷', .95, .1), 'gold': ('光', .95, .09), 'wind': ('风', .95, .08),
         'quake': ('山', .9, .15), 'water': ('水', .95, .11), 'blood': ('血', .9, .12), 'silk': ('丝', .92, .08)}
def noise(rng, n, cells, stretch=1):
    return cv2.resize(rng.random((max(2, cells), max(2, int(cells / stretch)))).astype(np.float32), (n, n), interpolation=cv2.INTER_CUBIC)
def along(field, vx, vy, steps):
    """The field drawn out along the way the brush went."""
    n = field.shape[0]; gx, gy = np.meshgrid(np.arange(n, dtype=np.float32), np.arange(n, dtype=np.float32)); out = field.copy(); k = 1
    for s in (1, -1):
        x, y = gx.copy(), gy.copy(); px, py = vx * s, vy * s
        for _ in range(steps):
            x += px * 2; y += py * 2; a = cv2.remap(vx, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); b = cv2.remap(vy, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            f = np.where(a * px + b * py < 0, -1, 1).astype(np.float32); px, py = a * f, b * f; out += cv2.remap(field, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); k += 1
    return out / k
def smooth(a, lo, hi): t = np.clip((a - lo) / (hi - lo), 0, 1); return t * t * (3 - 2 * t)
def word(ch, size, fat, seed, splash=True):
    rng = np.random.default_rng(seed); im = Image.new('L', (N, N)); d = ImageDraw.Draw(im); f = ImageFont.truetype(FONT, 700); b = d.textbbox((0, 0), ch, font=f); k = .70 * N * size / max(b[2] - b[0], b[3] - b[1])
    f = ImageFont.truetype(FONT, int(700 * k)); b = d.textbbox((0, 0), ch, font=f); d.text(((N - b[0] - b[2]) / 2, (N - b[1] - b[3]) / 2), ch, font=f, fill=255); g = np.asarray(im, np.float32) / 255
    # fuller where the brush pressed: the thick grow more than the thin
    inside = cv2.distanceTransform((g > .5).astype(np.uint8), cv2.DIST_L2, 5); press = cv2.GaussianBlur(cv2.dilate(inside, np.ones((25, 25))), (0, 0), 14); out = cv2.distanceTransform((g <= .5).astype(np.uint8), cv2.DIST_L2, 5)
    sd = np.where(g > .5, inside, -out) + press * fat * 3.4 + 3; rough = (noise(rng, N, 150) - .5) * 7 + (noise(rng, N, 46) - .5) * 9; body = smooth(sd + rough * .55, -1.2, 1.6)
    # the way of the stroke, out of the shape itself
    s = cv2.GaussianBlur(body, (0, 0), 5); ix, iy = cv2.Sobel(s, cv2.CV_32F, 1, 0, ksize=5), cv2.Sobel(s, cv2.CV_32F, 0, 1, ksize=5); J = [cv2.GaussianBlur(q, (0, 0), 17) for q in (ix * ix, iy * iy, ix * iy)]; th = .5 * np.arctan2(2 * J[2], J[0] - J[1]) + np.pi / 2
    vx, vy = np.cos(th).astype(np.float32), np.sin(th).astype(np.float32); hair = along(rng.random((N, N)).astype(np.float32), vx, vy, 34); hair = (hair - hair.mean()) / hair.std(); hair += .55 * (lambda q: (q - q.mean()) / q.std())(along(cv2.GaussianBlur(rng.random((N, N)).astype(np.float32), (0, 0), 2.2), vx, vy, 40))
    # it goes dry in some places, towards the lower right most of all, where the last stroke is flung out
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / N; dry = noise(rng, N, 5) * .9 + .55 * (xx * .6 + yy * .7) - .62; keep = smooth(hair, -1.9 + 2.6 * np.clip(dry, 0, 1), -.9 + 2.9 * np.clip(dry, 0, 1))
    pool = noise(rng, N, 7) * .6 + noise(rng, N, 17) * .4; tone = .66 + .5 * (pool - .5) + .05 * hair; rim = np.exp(-((sd - 5) / 5) ** 2) * .22; ink = body * keep * np.clip(tone + rim, .3, 1)
    # water that crept out, and drops
    halo = cv2.GaussianBlur(body, (0, 0), 26) * smooth(noise(rng, N, 9), .3, .8) * .34 + cv2.GaussianBlur(body, (0, 0), 9) * .12; drops = np.zeros((N * 2, N * 2), np.uint8)
    if splash:
        edge = np.argwhere((sd > -2) & (sd < 1)); c = np.argwhere(body > .5).mean(0)
        for _ in range(9):
            p = edge[rng.integers(len(edge))]; a = np.arctan2(p[0] - c[0], p[1] - c[1]) + rng.normal(0, .5)
            for _ in range(rng.integers(5, 16)):
                r = rng.random() ** 1.6 * 150 + 10; q = a + rng.normal(0, .22); z = rng.random() ** 4 * 11 + 1.2; x, y = p[1] + np.cos(q) * r, p[0] + np.sin(q) * r; cv2.ellipse(drops, (int(x * 2), int(y * 2)), (int(z * 2 * (1 + rng.random())), int(z * 2)), np.degrees(q), 0, 360, int(120 + 135 * rng.random()), -1, cv2.LINE_AA)
    drops = cv2.resize(drops, (N, N), interpolation=cv2.INTER_AREA).astype(np.float32) / 255 * .8
    return np.clip(1 - (1 - np.maximum(ink, drops)) * (1 - halo), 0, 1)
def save(a, path, n=384):
    a = cv2.resize(a, (n, n), interpolation=cv2.INTER_AREA); im = np.zeros((n, n, 4), np.uint8); im[..., 3] = (a * 255).astype(np.uint8); Image.fromarray(im).save(path, quality=72, alpha_quality=92, method=6)
if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else '../../public/ink'
    import glob, hashlib, os, re
    for i, (k, (ch, size, fat)) in enumerate(WORDS.items()): save(word(ch, size, fat, 11 + i), f'{out}/s-{k}.webp')
    if len(sys.argv) < 2: # the number that tells a browser the pictures are new (as heroes.py)
        R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); z = hashlib.sha256(); [z.update(open(f, 'rb').read()) for f in sorted(glob.glob(R + '/public/ink/*.webp')) if 'veil' not in f]; p = R + '/src/client/ink.ts'; t = open(p).read(); open(p, 'w').write(re.sub(r'INK = "\w+"', f'INK = "{z.hexdigest()[:8]}"', t))
