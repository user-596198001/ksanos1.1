"""Draws KSAN's wallpapers (original art) and a tiny blurred twin of each for the crystal glass.
   python3 walls.py <site folder>     needs: numpy, opencv-python-headless"""
import os, sys, cv2, numpy as np
W, H = 2560, 1440; OUT = os.path.join(sys.argv[1], 'walls'); os.makedirs(OUT, exist_ok=True)
X, Y = np.meshgrid(np.linspace(0, 1, W, dtype=np.float32), np.linspace(0, 1, H, dtype=np.float32))
def hexc(s): return np.array([int(s[i:i+2], 16) for i in (1, 3, 5)], np.float32) / 255
def ramp(t, stops):
    p = [s[0] for s in stops]; c = np.stack([hexc(s[1]) for s in stops]); return np.stack([np.interp(t, p, c[:, i]) for i in range(3)], -1).astype(np.float32)
def noise1(seed, oct=8, rough=.52, f0=2):
    r = np.random.default_rng(seed); x = np.linspace(0, 1, W); y = np.zeros(W); a = 1
    for o in range(oct): n = f0 * 2 ** o; y += a * np.interp(x * n, np.arange(n + 2), r.uniform(-1, 1, n + 2)); a *= rough
    return (y / 2).astype(np.float32)
def smooth1(y, k): return cv2.GaussianBlur(y.reshape(1, -1), (0, 0), k).ravel()
def noise2(seed, w, h, oct=5):
    r = np.random.default_rng(seed); z = np.zeros((H, W), np.float32); a = 1; t = 0
    for o in range(oct): z += a * cv2.resize(r.random((h * 2 ** o, w * 2 ** o), np.float32), (W, H), interpolation=cv2.INTER_CUBIC); t += a; a *= .5
    return z / t
def mix(img, col, a): return img * (1 - a[..., None]) + col * a[..., None]
def edge(line, soft=1.6): return np.clip((Y - line[None, :]) * H / soft, 0, 1)
def glow(cx, cy, r, asp=W / H): return np.exp(-(((X - cx) * asp) ** 2 + (Y - cy) ** 2) / (r * r))
def save(name, img, grain=.006):
    img = img + np.random.default_rng(1).normal(0, grain, (H, W, 1)).astype(np.float32); u = (np.clip(img, 0, 1) * 255).astype(np.uint8)[..., ::-1]
    cv2.imwrite(f'{OUT}/{name}.webp', u, [cv2.IMWRITE_WEBP_QUALITY, 84])
    s = cv2.GaussianBlur(cv2.resize(u, (320, 180), interpolation=cv2.INTER_AREA), (0, 0), 7); hsv = cv2.cvtColor(s, cv2.COLOR_BGR2HSV).astype(np.float32); hsv[..., 1] = np.clip(hsv[..., 1] * 1.25, 0, 255)
    cv2.imwrite(f'{OUT}/{name}-glass.webp', cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR), [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(name, os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB +', os.path.getsize(f'{OUT}/{name}-glass.webp') // 1024, 'KB')

def foothills(name, sky, sun, far, ridge, snow, hills, haze, cloud, grass=True):
    img = ramp(Y, sky); img = mix(img, hexc(sun[3]), glow(*sun[:3]) * sun[4])
    c = noise2(5, 5, 4); c = np.clip((c - .5) * 3.4, 0, 1) * np.clip(1 - np.abs(Y - .2) / .26, 0, 1); img = mix(img, hexc(cloud), cv2.GaussianBlur(c, (0, 0), 6) * .8)
    for i, (base, amp, seed, col) in enumerate(far):
        ln = base - np.abs(noise1(seed, 9, .5, 3)) * amp; a = edge(ln); shade = np.clip((Y - ln[None, :]) / .2, 0, 1)
        img = mix(img, ramp(shade, [(0, col), (1, haze)]), a)
    # the snowy range: facets lit from the sun's side
    ln = ridge[0] - np.abs(noise1(ridge[2], 10, .5, 4)) * ridge[1]; a = edge(ln); d = Y - ln[None, :]
    tex = noise2(9, 40, 18, 5); slope = np.gradient(smooth1(ln, 5))[None, :] * 900 * (1 if sun[0] > .5 else -1); lit = np.clip(.5 - slope * .32 + (tex - .5) * 1.5, 0, 1)
    rock = ramp(lit, [(0, ridge[3]), (1, ridge[4])]); cap = np.clip((.085 + (tex - .5) * .2 - d) * 26, 0, 1) * np.clip(lit * 1.3 + .25, 0, 1)
    m = mix(rock, hexc(snow), cap); m = mix(m, hexc(haze), np.clip(d / .2, 0, 1) * .85); img = mix(img, m, a)
    for j, (base, amp, seed, top, bot) in enumerate(hills):
        ln = base + smooth1(noise1(seed, 3, .4, 2), 90) * amp; a = edge(ln, 2.2); d = Y - ln[None, :]
        n = noise2(20 + j, 90, 60, 4) if grass else .5; light = np.clip(.62 + (n - .5) * .35 - np.gradient(ln)[None, :] * 420, 0, 1)
        g = ramp(np.clip(d / .26, 0, 1), [(0, top), (1, bot)]) * (0.78 + .34 * light[..., None]); img = mix(img, g, a)
    return img
save('foothills', foothills('foothills', [(0, '#2f86e0'), (.3, '#74b8f2'), (.5, '#cfe8fb'), (1, '#e8f4fc')], (.78, .3, .34, '#fff6dc', .75),
    [(.52, .13, 31, '#a9c8e6'), (.55, .1, 32, '#8fb4d8')], (.6, .3, 12, '#4c6c93', '#a7c0da'), '#ffffff',
    [(.67, .13, 41, '#5e9a6b', '#3f7a58'), (.745, .2, 42, '#79b65a', '#3f8347'), (.86, .3, 47, '#8fcb5c', '#2f7a3f')], '#c6dff2', '#ffffff'))
save('dusk', foothills('dusk', [(0, '#2a2f63'), (.25, '#6a4f8f'), (.42, '#d9788a'), (.53, '#ffc58a'), (1, '#ffd9a8')], (.3, .5, .3, '#ffe9b8', .9),
    [(.52, .13, 31, '#8d6a9a'), (.55, .1, 32, '#74568c')], (.6, .3, 12, '#352f5c', '#c57a86'), '#ffd6c4',
    [(.67, .13, 41, '#4b3f68', '#33305a'), (.745, .2, 42, '#3a3460', '#242448'), (.86, .3, 47, '#2a2a50', '#121430')], '#e79a90', '#f3a08f'))
# aurora over the same range
img = foothills('n', [(0, '#040a1c'), (.35, '#0a1c3a'), (.6, '#12385a'), (1, '#12385a')], (.62, .5, .3, '#2fb8a0', .22), [(.52, .13, 31, '#143250'), (.55, .1, 32, '#102a45')], (.6, .3, 12, '#07162b', '#2c567a'), '#a8cfe0',
    [(.67, .13, 41, '#0a2438', '#071a2c'), (.745, .2, 42, '#071d2f', '#041220'), (.86, .3, 47, '#051624', '#020910')], '#17405f', '#0f2c4c')
r = np.random.default_rng(3); stars = np.zeros((H, W), np.float32); ys = (r.random(1500) ** 1.4 * H * .5).astype(int); xs = r.integers(0, W, 1500); stars[ys, xs] = r.random(1500) ** 3; stars = cv2.GaussianBlur(stars, (0, 0), .8) * 3.2
rg = (.6 - np.abs(noise1(12, 10, .5, 4)) * .3)[None, :]; skymask = np.clip((rg - .02 - Y) * 14, 0, 1) * np.clip((.5 - Y) * 5, 0, 1); img += (stars * np.clip((.45 - Y) * 4, 0, 1) * (Y < rg))[..., None]
for (b, amp, sd, c1, c2, k) in [(.36, .16, 71, '#38f5b0', '#5a6cff', .85), (.27, .2, 72, '#2fd6e8', '#b45cff', .6)]:
    ln = b + smooth1(noise1(sd, 4, .5, 2), 60) * amp; d = ln[None, :] - Y; rays = .55 + .45 * smooth1(noise1(sd + 5, 10, .72, 8), 9)[None, :] * 2
    v = np.where(d > 0, np.exp(-d / .13), np.exp(d / .018)) * np.clip(rays, .15, 1.2) * k; img += ramp(np.clip(d / .24, 0, 1), [(0, c1), (1, c2)]) * (v * skymask)[..., None]
save('aurora', img)
# crystal: folded glass ribbons
img = ramp(X * .55 + Y * .45, [(0, '#0f3f8f'), (.35, '#2f8fe6'), (.65, '#7fd6f2'), (1, '#e6f9ff')])
for i in range(9):
    ln = .02 + i * .125 + smooth1(noise1(100 + i, 3, .45, 2), 170) * .34 + (X[0] - .5) * (.5 - i * .06); d = Y - ln[None, :]
    a = np.clip(d * H / 1.6, 0, 1) * np.exp(-np.clip(d, 0, 1) / .16); img = mix(img, ramp(X * .7 + i * .035, [(0, '#1d63c4'), (.5, '#8fe0ff'), (1, '#ffffff')]), a * .5); img += (np.exp(-(d * H / 1.7) ** 2) * .5)[..., None]
save('crystal', img)
