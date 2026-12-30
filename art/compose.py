"""Paint the skies and lay the Blender renders into them. Everything stays smooth here: the grain is added in the browser.

usage: python art/compose.py kairos luminos retra nebians glamo
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, distance_transform_edt, gaussian_filter, map_coordinates

RENDERS, SITE = '/tmp/art/out/', '/tmp/hoplite/workspace/public/art/'

def rgb(h): h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) for i in (0, 2, 4)], np.float32) / 255
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def grid(w, h): return np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
def lum(c): return c @ np.array([.3, .59, .11], np.float32)
def over(dst, col, a): return dst * (1 - a[..., None]) + col * a[..., None]

def noise(w, h, scale, seed, octaves=5):
    r = np.random.default_rng(seed); out = np.zeros((h, w), np.float32); amp, tot = 1, 0; X, Y = grid(w, h)
    for o in range(octaves):
        s = scale / 2 ** o; g = r.random((int(h / s) + 5, int(w / s) + 5)).astype(np.float32)
        out += amp * map_coordinates(g, [Y / s + 1.5, X / s + 1.5], order=3, mode='nearest'); tot += amp; amp *= .5
    return out / tot

def ramp(t, stops):
    p = [s[0] for s in stops]; c = np.array([rgb(s[1]) for s in stops])
    return np.stack([np.interp(t, p, c[:, k]) for k in range(3)], -1).astype(np.float32)

def clouds(w, h, banks, light=(-.45, -.9), seed=1, tones=('#ffffff', '#f3e3f1', '#b7b9e6', '#8fa6df')):
    """Each bank is airbrushed puff by puff from the back, lit from one side, with a dissolving base."""
    r = np.random.default_rng(seed); col = np.zeros((h, w, 3), np.float32) + rgb(tones[0]); al = np.zeros((h, w), np.float32)
    X, Y = grid(w, h); n1, n2 = noise(w, h, 120, seed + 5) - .5, noise(w, h, 34, seed + 9, 4) - .5
    X = X + n1 * 46 + n2 * 16; Y = Y + np.roll(n1, 70, 1) * 40 + np.roll(n2, 31, 0) * 14
    for cx, base, width, height, count in banks:
        puffs = []
        for _ in range(count):
            u = np.clip(r.normal(0, .36), -1, 1); top = (1 - abs(u) ** 1.7) * (.55 + .45 * r.random())
            v = r.random() ** .8 * top; puffs.append((cx + u * width / 2, base - v * height, height * (.13 + .24 * r.random()) * (1.15 - .55 * v)))
        for px, py, rad in sorted(puffs, key=lambda p: p[1]):
            x0, x1 = int(max(0, px - rad * 1.7 - 60)), int(min(w, px + rad * 1.7 + 60)); y0, y1 = int(max(0, py - rad * 1.7 - 60)), int(min(h, py + rad * 1.7 + 60))
            if x0 >= x1 or y0 >= y1: continue
            s = (slice(y0, y1), slice(x0, x1)); dx, dy = (X[s] - px) / rad, (Y[s] - py) / (rad * .86)
            a = 1 - ss(.72, 1.16, np.sqrt(dx * dx + dy * dy)); low = np.clip((py + dy * rad * .86 - (base - height)) / height, 0, 1)
            t = np.clip(.40 - (dx * light[0] + dy * light[1]) * .50 + low * .34, 0, 1)
            col[s] = over(col[s], ramp(t, [(0, tones[0]), (.34, tones[0]), (.6, tones[1]), (.84, tones[2]), (1, tones[3])]), a); al[s] += a * (1 - al[s])
        fade = 1 - ss(base - height * .10, base + height * .26, Y - n1 * 50); band = np.abs((X - cx) / (width * .75)) < 1.4
        al = np.where(band & (Y > base - height * .12), np.minimum(al, np.maximum(fade, 0)), al)
    return gaussian_filter(col, (1.4, 1.4, 0)), gaussian_filter(al, 1.6)

def render(name):
    im = np.asarray(Image.open(RENDERS + name + '.png').convert('RGBA')).astype(np.float32) / 255
    return im[..., :3], im[..., 3]

def place(im, a, w, h, scale, ox, oy):
    I = Image.fromarray((np.dstack([im * a[..., None], a]) * 255).astype(np.uint8), 'RGBA')
    I = I.resize((round(I.width * scale), round(I.height * scale)), Image.LANCZOS)
    C = Image.new('RGBA', (w, h), (0, 0, 0, 0)); C.paste(I, (round(ox - I.width / 2), round(oy - I.height / 2)))
    c = np.asarray(C).astype(np.float32) / 255; al = c[..., 3]
    return c[..., :3] / np.maximum(al, 1e-3)[..., None], al

def patch(w, h, seed, inset=.07, soft=.10, wob=.10):
    """The outline of an airbrushed area: a loose rounded shape with an uneven edge."""
    X, Y = grid(w, h); x, y = X / w * 2 - 1, Y / h * 2 - 1; n = noise(w, h, w * .3, seed) - .5
    d = (np.abs(x) ** 3.4 + np.abs(y) ** 3.4) ** (1 / 3.4)
    return 1 - ss(1 - inset - soft * 2, 1 - inset, d + n * wob * 2)

def spray(im, a, r=3., grain=.10, seed=3):
    """Look check only: roughly what the browser does to the smooth picture."""
    g = np.random.default_rng(seed); h, w = a.shape; X, Y = grid(w, h); j = g.normal(0, r, (2, h, w)); s = lambda c: map_coordinates(c, [Y + j[0], X + j[1]], order=1, mode='nearest')
    al = s(a); al = np.clip((al - g.random((h, w)) * .9) * 6 + .5, 0, 1) * (al > .02); c = np.stack([s(im[..., k]) for k in range(3)], -1) + (g.random((h, w, 1)) - .5) * grain
    return over(np.ones((h, w, 3)), c, al)

def out(name, col, a, w, look=True):
    im = Image.fromarray((np.clip(np.dstack([col, a]), 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
    im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(SITE + name + '.webp', quality=82, method=6, alpha_quality=90)
    p = spray(col, a) if look else over(np.ones_like(col), col, a); p = Image.fromarray((np.clip(p, 0, 1) * 255).astype(np.uint8))
    p.resize((900, round(p.height * 900 / p.width)), Image.LANCZOS).save(RENDERS + 'look-' + name + '.png')

def apex():
    (im, a), (phone, pa) = ([layer[90:] for layer in render(n)] for n in ('apex', 'apex-phone')); h, w = a.shape; X, Y = grid(w, h); im = gaussian_filter(im, (1, 1, 0))
    rock = ramp(np.clip((lum(im) - .30) / .62, 0, 1), [(0, '#0c1440'), (.18, '#1b2f9e'), (.42, '#4a63e0'), (.62, '#ff9d7e'), (.82, '#ffd0b4'), (1, '#fff3e6')])
    a = a * (1 - ss(.70, .95, Y / h + (noise(w, h, 300, 4) - .5) * .16)); n = (noise(w, h, 260, 8) - .5) * .12
    a = a * ss(.0, .13, X / w + n) * ss(.0, .13, 1 - X / w + n)
    out('apex', over(rock, np.clip(phone * 1.1, 0, 1), pa), np.maximum(a, pa), 1300)

def kairos():
    w, h = 1500, 1300; X, Y = grid(w, h); t = Y / h + (noise(w, h, 600, 2, 3) - .5) * .12
    f = ramp(t, [(0, '#2c3a94'), (.22, '#5b56b8'), (.42, '#a56bb6'), (.58, '#ea8f9e'), (.72, '#ffbf9b'), (.86, '#ffe6d2'), (1, '#ffffff')])
    m = np.hypot(X - 330, Y - 300); f = over(f, rgb('#ffe9cf'), (1 - ss(84, 98, m)) * .96); f = over(f, rgb('#ffd3b8'), np.exp(-np.maximum(m - 90, 0) / 90) * .28)
    c, ca = clouds(w, h, [(220, 1010, 1000, 300, 26), (1360, 990, 900, 380, 26)], seed=31, light=(-.8, -.5), tones=('#fff1e4', '#ffc7b8', '#c08ac4', '#6b62b4')); f = over(f, c, ca * .96)
    im, a = place(*render('kairos'), w, h, 1.16, 760, 660); f = over(f, im, a)
    c, ca = clouds(w, h, [(720, 1230, 1500, 300, 34), (140, 1250, 800, 260, 16), (1400, 1240, 800, 280, 16)], seed=47, light=(-.7, -.6), tones=('#fffaf4', '#ffdccf', '#dfb0d2', '#a58fd0')); f = over(f, c, ca)
    out('kairos', f, patch(w, h, 6, .0, .05, .05) * (1 - ss(.84, .99, Y / h)), 1300)

def luminos():
    im, a = render('luminos'); h, w = a.shape; X, Y = grid(w, h)
    f = ramp(Y / h, [(0, '#d9f0c8'), (.3, '#eef8cf'), (.6, '#fffbe0'), (1, '#ffffff')]); r = np.hypot(X - w * .73, Y - h * .16)
    f = over(f, rgb('#fff6a8'), 1 - ss(70, 82, r)); f = over(f, rgb('#fff3a0'), np.exp(-np.maximum(r - 80, 0) / 150) * .6)
    out('luminos', over(f, np.clip(im * 1.04, 0, 1), a), patch(w, h, 12, .02, .12, .12) * (1 - ss(.72, .99, Y / h + (noise(w, h, 260, 9) - .5) * .22)), 900, False)

def retra():
    w, h = 1500, 1270; X, Y = grid(w, h); t = Y / h * .7 + X / w * .3 + (noise(w, h, 700, 5, 3) - .5) * .4
    f = ramp(t, [(0, '#9fe6c4'), (.3, '#cdf2dc'), (.52, '#fbeef2'), (.75, '#ffc2d8'), (1, '#ff9dc0')])
    im, a = place(*render('retra'), w, h, 1.1, 745, 640); f = over(f, rgb('#7b5aa8'), gaussian_filter(np.roll(a, (74, 26), (0, 1)), 26) * .34)
    d = np.hypot((X - 800 + (Y - 640) * .55) / 760, (Y - 640 - (X - 800) * .12) / 520) + (noise(w, h, 460, 15) - .5) * .5
    fa = 1 - ss(.55, .98, d); al = a + fa * (1 - a)
    out('retra', (im * a[..., None] + f * (fa * (1 - a))[..., None]) / np.maximum(al, 1e-3)[..., None], al, 1300)

def nebians():
    # Dark edges are drawn in, or white books on a white page have no outline to engrave.
    im, _ = render('nebians'); L = lum(im); h, w = L.shape; soft = gaussian_filter(L, 1.2)
    edge = np.clip(np.hypot(*np.gradient(soft)) * 14 - .12, 0, 1)
    L = np.clip((L - .05) / .80, 0, 1) ** 1.25; L = np.minimum(L, 1 - gaussian_filter(edge, .8) * .85)
    L = 1 - (1 - L) * patch(w, h, 3, .0, .10, .08)
    out('nebians', np.repeat(L[..., None], 3, 2), np.ones_like(L), 1500, False)

def glamo():
    w, h = 1500, 1270; X, Y = grid(w, h); t = Y / h + (noise(w, h, 700, 8, 3) - .5) * .26
    f = ramp(t, [(0, '#fff1ee'), (.3, '#ffcfcd'), (.6, '#ff9aa6'), (.82, '#ffc6c4'), (1, '#ffffff')])
    im, a = place(*render('glamo'), w, h, 1.16, 750, 640); f = over(f, rgb('#c4365a'), gaussian_filter(np.roll(a, (30, 60), (0, 1)), 30) * .3)
    fa = ss(.10, .55, Y / h + (noise(w, h, 500, 25) - .5) * .5) * ss(.0, .16, X / w) * (1 - ss(.84, 1, X / w)); al = a + fa * (1 - a)
    out('glamo', (im * a[..., None] + f * (fa * (1 - a))[..., None]) / np.maximum(al, 1e-3)[..., None], al * (1 - ss(.74, .96, Y / h + (noise(w, h, 260, 19) - .5) * .12)), 1300)

def grace():
    w, h = 1280, 1600; X, Y = grid(w, h); t = Y / h + (noise(w, h, 700, 6, 3) - .5) * .16; W, H = 640, 800
    def sky(stops, tones, light):
        f = ramp(t, stops)
        for k, (seed, banks) in enumerate(((81, [(250, 760, 1100, 420, 60), (1120, 700, 900, 380, 60)]), (92, [(700, 1120, 1500, 420, 80)]))):
            c, a = clouds(w, h, banks, seed=seed, light=light, tones=tones); f = over(f, c, a * .95)
        return np.asarray(Image.fromarray((np.clip(f, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
    day = sky([(0, '#3f6fc6'), (.4, '#8db4ea'), (.66, '#ffd3c2'), (1, '#ffeadb')], ('#ffffff', '#eadcec', '#9da3d6', '#5f74b8'), (.6, .5))
    night = sky([(0, '#070b2a'), (.4, '#1d2a78'), (.7, '#5b4fa6'), (1, '#8a6cb8')], ('#b9bdf2', '#7f82cc', '#3d4296', '#181d58'), (.4, -.8))
    fade = patch(W, H, 12, .0, .07, .07)
    for i in range(20):
        im, a = render(f'grace-{i:02d}')
        # The joints of the sashes render black where two faces share a plane. Fill them from beside.
        hole = binary_dilation((lum(im) < .10) & (a > .5), iterations=2)
        im = im[tuple(distance_transform_edt(hole, return_distances=False, return_indices=True))]
        for theme, back, tint in (('day', day, (1.07, 1.03, 1.05)), ('night', night, (.25, .28, .58))):
            f = over(back, np.clip(im * np.array(tint, np.float32), 0, 1), a)
            Image.fromarray((np.clip(np.dstack([f, fade]), 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(f'{SITE}grace/{theme}-{i:02d}.webp', quality=74, method=6, alpha_quality=80)

def dusk():
    w, h = 2400, 1200; X, Y = grid(w, h); t = Y / h + (noise(w, h, 900, 13, 3) - .5) * .10
    f = ramp(t, [(0, '#ffffff'), (.16, '#ffe9da'), (.34, '#ffbd9c'), (.50, '#ee8c9e'), (.68, '#a468b4'), (.86, '#5550b2'), (1, '#2b388f')])
    c, ca = clouds(w, h, [(300, 640, 1300, 270, 64), (2050, 600, 1300, 340, 70)], seed=61, light=(-.3, .9), tones=('#ffe3cf', '#ffb09f', '#b974b6', '#6b5cb6')); f = over(f, c, ca * .95)
    c, ca = clouds(w, h, [(1200, 800, 1500, 200, 46)], seed=71, light=(-.3, .9), tones=('#ffc9b4', '#e58ba8', '#8f63b6', '#5550a8')); f = over(f, c, ca * .9)
    out('dusk', f, ss(.02, .26, Y / h + (noise(w, h, 420, 14) - .5) * .12), 1800)

def sky():
    w, h = 2400, 1500; X, Y = grid(w, h); t = Y / h + (noise(w, h, 900, 3, 3) - .5) * .10; one = np.ones((h, w), np.float32)
    out('sky', ramp(t, [(0, '#2f6fd6'), (.22, '#4a8be6'), (.46, '#86b4f0'), (.62, '#c3cff3'), (.75, '#f0d9ea'), (.88, '#fdf1f0'), (1, '#ffffff')]), one, 700, False)
    out('far', *clouds(w, h, [(420, 1010, 1100, 330, 130), (2060, 1040, 1150, 420, 150), (1240, 1100, 900, 190, 80)], seed=11), 1500, False)
    out('near', *clouds(w, h, [(120, 1270, 1500, 340, 150), (1500, 1330, 1500, 260, 120), (2350, 1250, 900, 300, 90)], seed=23, tones=('#ffffff', '#fdeef2', '#e6cfec', '#bfb6ea')), 1500, False)

if __name__ == '__main__':
    for n in sys.argv[1:]: globals()[n](); print(n)
