# The two open scenes in the rain, for each light. Run from hosted-media/.
#
# Each comes from one Nano Banana picture of the scene, its painted wall relit for rain (originals/rain/<scene>-<light>.jpg;
# the prompt is in the working notes). It never lines up with ours exactly, around the letters and the skyline above
# all, so only two things are taken from it:
#   - its sky, toned to the houses' rainy sky (SKY) as far down as their roofs, and lightening toward the horizon below,
#     with the lookout's jacaranda in front of it;
#   - nothing else: in daylight and golden hour the sun's shadows are lifted with our own blue-hour picture instead
#     (rain_light), which lines up to the pixel.
# Everything else is our own picture, with the rain's even change of light (RAIN_LIGHT), which the houses' rainy grade
# in StreetApp.module.css takes too. So the words and the blank wall still line up for the brush, to the pixel. Where
# the tree and the city are see-through, the dry sky is taken out of their pixels before the rainy one goes behind.
import numpy as np
from PIL import Image

W, H, P = 960, 1280, 48
LIGHTS = ('day', 'golden', 'dusk', 'night')

# The sky's color at the very top in the rain: the houses' --sky (.raining in StreetApp.module.css).
SKY = {'day': (0xc4, 0xcb, 0xd3), 'golden': (0xa9, 0xa8, 0xad), 'dusk': (0x34, 0x43, 0x5c), 'night': (0x12, 0x10, 0x10)}
# How much of each color the rain leaves on a wall, against the same light dry: the houses' rainy --light and --tint.
RAIN_LIGHT = {'day': (0.78, 0.8, 0.84), 'golden': (0.8, 0.84, 0.9), 'dusk': (0.92, 0.92, 0.95), 'night': (0.95, 0.95, 0.98)}
# The lights with the sun's shadows in them, which the rain takes away.
SUNLIT = ('day', 'golden')
# The houses' sky reaches this far down (ROOF_BAND in _lib/roofline.ts is 0.09 of 1280).
ROOFLINE = 150

yy, xx = np.mgrid[0:H, 0:W]
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))


def load(path):
    im = Image.open(path).convert('RGB')
    if im.size != (W, H) and im.width != 720:
        im = im.resize((W, H), Image.LANCZOS)
    return np.asarray(im).astype(float) / 255


def blur(a, r):
    """Three running averages, which come to a Gaussian."""
    k = max(1, int(round(r)))
    for _ in range(3):
        for ax in (0, 1):
            p = [(0, 0)] * a.ndim
            p[ax] = (k + 1, k)
            q = np.cumsum(np.pad(a, p, mode='edge'), ax)
            n = a.shape[ax]
            a = (np.take(q, np.arange(2 * k + 1, n + 2 * k + 1), ax) - np.take(q, np.arange(0, n), ax)) / (2 * k + 1)
    return a


def narrow(a):
    """The narrow sign is the wide one without its middle (opening-sky-city-wall.py)."""
    return np.concatenate([a[:, :400], a[:, 600:960]], 1)[:, :720]


def sky_of(c, a):
    """The sky with everything in front of it filled in from around it (opening-sky-city-wall.py)."""
    ok = (a < 0.02).astype(float)
    ok = 1 - np.clip(blur((1 - ok)[..., None], 2)[..., 0] * 6, 0, 1)
    ok = ok[..., None]
    out = None
    for r in (6, 16, 40, 90):
        w = blur(ok, r)
        f = blur(c * ok, r) / np.maximum(w, 1e-5)
        t = np.clip(w * 5, 0, 1)
        out = f * 1.0 if out is None else out * (1 - keep) + f * keep
        keep = 1 - t if r == 6 else keep * (1 - t)
    w = blur(ok, 150)
    last = blur(c * ok, 150) / np.maximum(w, 1e-6)
    out = out * (1 - keep) + last * keep
    row = np.array([np.median(c[y][ok[y, :, 0] > 0.5], 0) if (ok[y, :, 0] > 0.5).sum() > 20 else [np.nan] * 3 for y in range(H)])
    good = ~np.isnan(row[:, 0])
    row = np.stack([np.interp(np.arange(H), np.arange(H)[good], row[good, i]) for i in range(3)], 1)[:, None]
    far = 1 - np.clip(blur(ok, 30) * 4, 0, 1)
    out = out * (1 - far) + row * far
    grain = np.random.default_rng(3).normal(0, 0.005, (H, W, 1))
    return c * ok + (np.clip(out, 0, 1) + grain) * (1 - ok)


def rainy_sky(rain, light, x0, x1, solid):
    """The generated sky, held at SKY[light] down to the roofline, so wherever it meets the houses' sky it is the same,
    edges included, then easing into its own lightening toward the horizon, clouds kept. Measured only where it is sky,
    away from what stands in front of it (solid)."""
    target = np.array(SKY[light]) / 255
    open_ = (1 - np.clip(solid, 0, 1))[..., None]
    seen = blur(open_, 48)
    local = blur(rain * open_, 48) / np.maximum(seen, 1e-3)
    rows = np.array([np.median(rain[y, x0:x1], 0) for y in range(H)])
    rows = blur(rows[:, None, :], 8)[:, 0, :][:, None, :]
    local = np.where(seen > 0.05, local, rows)
    top = np.median(rain[0:30, x0:x1].reshape(-1, 3), 0)
    hold = sm(ROOFLINE + 230, ROOFLINE, np.arange(H).astype(float))[:, None, None]
    gain = hold * (target / np.maximum(local, 1e-3)) + (1 - hold) * (target / np.maximum(top, 1e-3))
    return np.clip(rain * gain, 0, 1)


def rain_light(dry, dusk, light):
    """The rain's change of light on what stands in front of the sky: RAIN_LIGHT, and in sunlit lights the sun's
    shadows taken out. The blue hour's picture is this one, aligned to the pixel, with no sun on it, so this light's
    against it is the sun's pattern. It is read from the cream tiles and stone only, since the blue hour paints the ink
    differently, and carried across the ink from around it."""
    gain = np.ones((H, W, 1)) * np.array(RAIN_LIGHT[light])
    if light not in SUNLIT:
        return gain
    luma = lambda c: c @ np.array([0.3, 0.59, 0.11])
    sun = luma(dry)[..., None] / np.maximum(luma(dusk)[..., None], 0.02)
    pattern = blur(sun, 1.5) / np.maximum(blur(sun, 150), 1e-3)
    ink = ((dry[..., 2] - dry[..., 0]) > 0.04) | (luma(dry) < 0.25)
    plain = np.clip(1 - np.clip(blur(ink.astype(float)[..., None], 2), 0, 1) * 4, 0, 1)
    around = blur(pattern * plain, 6) / np.maximum(blur(plain, 6), 1e-3)
    pattern = np.where(plain > 0.99, pattern, around)
    return gain / np.clip(pattern, 0.5, 1.25)


def letters(painted, blank):
    """Where the words are, and a little around them."""
    return np.clip(blur((np.abs(painted - blank).sum(-1) > 0.12).astype(float)[..., None], 6)[..., 0] * 8, 0, 1)


def unmixed(c, dry_sky, f):
    return np.clip((c - (1 - f) * dry_sky) / np.maximum(f, 0.2), 0, 1)


def edged(rgb, a, r=3):
    """An edge that is only partly there takes no more light than what stands solid just inside it, so no sky
    left in it shows as a rim against the darker rainy one."""
    deep = (blur((a > 0.9).astype(float)[..., None], 1) > 0.995).astype(float)
    near = rgb
    for k in (16, r):  # thin leaves with no solid core look further in
        w = blur(deep, k)
        near = np.where(w > 0.01, blur(rgb * deep, k) / np.maximum(w, 1e-4), near)
    return rgb * deep + np.minimum(rgb, near) * (1 - deep)


# The lookout: one picture, with and without its words.
ME = np.asarray(Image.open('originals/opening/matte-end.png')).astype(float) / 255
for light in LIGHTS:
    rain = load(f'originals/rain/end-{light}.jpg')
    painted = load(f'pictures/street-end-{light}.jpg')
    blank = load(f'pictures/street-end-{light}-blank.jpg')
    gain = rain_light(painted, load('pictures/street-end-dusk.jpg'), light)
    dry_sky = sky_of(painted, ME)
    sky = rainy_sky(rain, light, 150, 500, ME)
    # The jacaranda is mostly gaps, and our dry sky can't be taken out of so many cleanly. The rainy picture's own
    # tree, with its rainy sky in every gap, stands in for it: everything above the river, right of the city.
    # Its own city and shore sit a little higher than ours, so the sky just above our skyline is the sky above theirs.
    clear = (sm(638, 654, yy) * sm(300, 340, xx))[..., None]
    # The jacaranda's lowest leaves hang into that sky, so they're left out of it: a leaf is darker than the sky either
    # side of it, and the sky across a leaf comes from around it.
    band = sky[580:636]
    lum = band @ np.array([0.3, 0.59, 0.11])
    open_sky = (lum > 0.85 * np.median(lum[:, 300:800])).astype(float)[..., None]
    row = (band * open_sky).sum(0)[None]
    seen = open_sky.sum(0)[None]
    ref = blur(row, 48)[0] / np.maximum(blur(seen, 48)[0], 1e-3)
    leaf = np.clip(((ref[None] - sky) @ np.array([0.3, 0.59, 0.11]) - 0.03) / 0.03, 0, 1)[..., None]
    leaf = leaf * (sm(660, 648, yy) * sm(820, 860, xx))[..., None]  # only where the leaves hang, not the haze below
    clear = clear * (1 - np.clip(blur(leaf, 1.5), 0, 1))
    sky = sky * (1 - clear) + ref[None] * clear
    jacaranda = sm(520, 560, xx) * sm(680, 655, yy)
    f = (ME * (1 - jacaranda))[..., None]
    # The far shore's hills, as low on the skyline as the river, are lost in the rain's mist.
    top = np.array([640 + np.argmax(ME[640:720, x] > 0.5) if (ME[640:720, x] > 0.5).any() else 0 for x in range(W)])
    shore = (top >= 676) & (np.arange(W) > 296)
    shore = blur(shore.astype(float)[None, :, None], 6)[0, :, 0]
    above = sky[np.clip(top - 18, 0, H - 1), np.arange(W)]
    haze = blur(above[None], 12)[0][None]
    f = f * (1 - (shore[None, :] * (yy < top[None, :] - 1))[..., None])  # and anything thin standing above them,
    f = np.where(((ME < 0.95) & (xx > 296) & (yy > 640) & (yy < 712))[..., None], 0, f)  # or speckled along them
    mist = (0.85 * shore[None, :] * sm(top[None, :] + 14, top[None, :] + 2, yy) * (yy >= top[None, :] - 2))[..., None]
    for b, o in (('', painted), ('-blank', blank)):
        out = np.clip(edged(unmixed(o, dry_sky, f), f[..., 0]) * gain, 0, 1) * f + sky * (1 - f)
        out = out * (1 - mist) + haze * mist
        Image.fromarray((out * 255 + 0.5).astype('uint8')).save(f'pictures/street-end-{light}-rain{b}.jpg', quality=86, optimize=True)

# The opening, cut as opening-sky-city-wall.py cuts the dry one.
M = np.asarray(Image.open('originals/opening/matte-start.png')).astype(float) / 255
M[M < 0.06] = 0
cap = 755
tree = M * (xx < 400) * (yy < 536)
tree = np.where(blur((tree > 0.5).astype(float)[..., None], 5)[..., 0] > 0.01, tree, 0)
wall = np.maximum(sm(cap - 1.5, cap + 0.5, yy), M * (xx > 795) * ((yy < 160) | (xx >= 851)))
city = M * (yy >= 536) * (xx < 853) * (yy < cap + 8)
solid = city > 0.5
top = np.full(W, H)
for x in range(W):
    col = solid[:, x]
    run = 0
    for y in range(cap, 535, -1):
        if col[y]:
            run = 0
            top[x] = y
        else:
            run += 1
            if run > 6:
                break
for x0, x1 in ((86, 100), (240, 256)):
    edge = max(int(np.median(top[x0 - 8:x0 - 2])), int(np.median(top[x1 + 2:x1 + 8]))) - 3
    top[x0:x1] = np.maximum(top[x0:x1], edge)
city = city * (yy >= top[None] - 2)
front = np.maximum(M * (~((xx > 400) & (xx < 795) & (yy < 530))), wall)


def wallmask(w):
    return wall if w == 960 else np.hstack([np.maximum(sm(cap - 1.5, cap + 0.5, yy[:, :400]), 0), wall[:, 600:]])[:, :720]


def put(rgb, a, n, box, q=84):
    x0, y0, x1, y1 = box
    p = np.dstack([np.clip(rgb, 0, 1), a])[y0:y1, x0:x1]
    p = (p * 255 + 0.5).astype('uint8')
    p[p[..., 3] == 0] = 0
    Image.fromarray(p).save(f'pictures/{n}.webp', quality=q, method=6, alpha_quality=90)


pad = lambda a: np.pad(a, ((0, 0), (P, P)) + ((0, 0),) * (a.ndim - 2), mode='reflect')
for light in LIGHTS:
    rain = load(f'originals/rain/start-{light}.jpg')
    dry = load(f'originals/opening/street-start-wide-{light}.jpg')
    gain = rain_light(dry, load('originals/opening/street-start-wide-dusk.jpg'), light)
    dry_sky = sky_of(dry, front)
    f = front[..., None]
    sky = rainy_sky(rain, light, 450, 790, front)
    c = np.clip(unmixed(dry, dry_sky, f) * gain, 0, 1) * f + sky * (1 - f)
    s = sky_of(sky, front)
    un = lambda a: np.clip((c - (1 - a[..., None]) * s) / np.maximum(a[..., None], 0.2), 0, 1)
    Image.fromarray((np.clip(pad(s)[:800], 0, 1) * 255 + 0.5).astype('uint8')).save(f'pictures/street-start-{light}-rain-sky.webp', quality=86, method=6)
    cc = edged(un(city), city)
    a = city.copy()
    cc[:, 847:] = cc[:, 846:846 - (W - 847):-1]
    a[:, 847:] = a[:, 846:846 - (W - 847):-1]
    put(pad(cc), pad(a), f'street-start-{light}-rain-city', (0, 536, W + 2 * P, 763), 86)
    put(edged(un(tree), tree), tree, f'street-start-{light}-rain-branch', (0, 0, 352, 536), 88)
    for w, n in ((960, 'street-start-wide'), (720, 'street-start')):
        m = wallmask(w)
        g = gain if w == 960 else narrow(gain)
        ds = dry_sky[:, :w] if w == 960 else narrow(dry_sky)
        for b in ('', '-blank'):
            p = load(f'originals/opening/{n}-{light}{b}.jpg')
            rgb = np.clip(np.clip((p - (1 - m[..., None]) * ds) / np.maximum(m[..., None], 0.2), 0, 1) * g, 0, 1)
            put(rgb, m, f'{n}-{light}-rain-wall{b}', (0, 0, w, H), 82)
print('done')
