"""Turns the rendered frames into films: colour in the top half of the video, shape in the bottom half.
Run it as: python film.py <scene> ... with the frames in /tmp/art/out/<scene>."""
import subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image

FRAMES, SITE = Path('/tmp/art/out'), Path(__file__).parent.parent
# The colour each project sits on. Keep these the same as work.module.css.
FIELD = dict(glyph='#ffc42e', kairos='#f2553d', apex='#0f6b52', luminos='#2b2350', retra='#9fe6c3', nebians='#7ea4ff', glamo='#ff9ec4')
# Frames a second, seconds held at the end and at the start, and whether it plays backwards again.
TIMING = dict(glyph=(30, 1.8, .5, True), kairos=(30, 1.4, .7, True), apex=(30, 1.8, .4, True), luminos=(30, 2.6, .3, True),
              retra=(30, 0, 0, False), nebians=(28, 0, .7, False), glamo=(24, 0, 0, False))
STILL = dict(glyph=-1, kairos=-1, apex=-1, luminos=-1, retra=18, nebians=54, glamo=26)
MASKED = ('glyph', 'nebians', 'glamo')

def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)

def frame(path, name):
    a = np.asarray(Image.open(path).convert('RGBA'), float); colour, alpha = a[..., :3], a[..., 3:] / 255
    if name in MASKED:
        # A shadow catcher leaves a faint veil everywhere. Drop it, and let shadows fade before the edge.
        alpha = np.clip((alpha - .035) / .965, 0, 1); h, w = alpha.shape[:2]
        x, y = np.minimum(np.arange(w), np.arange(w)[::-1]) / 46, np.minimum(np.arange(h), np.arange(h)[::-1]) / 46
        solid = colour.max(axis=2, keepdims=True) > 40
        fade = np.clip(np.minimum(x[None, :], y[:, None]), 0, 1)[..., None]
        alpha = np.where(solid, alpha, alpha * fade)
    return colour, alpha

def stack(path, name):
    colour, alpha = frame(path, name); over = colour * alpha + rgb(FIELD[name]) * (1 - alpha)
    return np.concatenate([over, np.repeat(alpha * 255, 3, axis=2)]).round().astype(np.uint8)

if __name__ == '__main__':
    for name in sys.argv[1:]:
        paths = sorted((FRAMES / name).glob('*.png')); fps, late, early, back = TIMING[name]
        order = [0] * round(early * fps) + list(range(len(paths)))
        if back: order += [len(paths) - 1] * round(late * fps) + list(range(len(paths) - 2, 0, -1))
        elif not early: order = order * 3
        shots = [stack(p, name) for p in paths]; h, w = shots[0].shape[:2]
        out = SITE / 'public/film'; out.mkdir(exist_ok=True)
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(fps), '-i', '-',
            '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-preset', 'veryslow', '-tune', 'animation', '-crf', '23', '-g', '120',
            '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', '-an', str(out / f'{name}.mp4')], stdin=subprocess.PIPE)
        for i in order: ff.stdin.write(shots[i].tobytes())
        ff.stdin.close(); assert ff.wait() == 0
        colour, alpha = frame(paths[STILL[name]], name)
        Image.fromarray(np.concatenate([colour, alpha * 255], axis=2).round().astype(np.uint8), 'RGBA').save(out / f'{name}.webp', quality=82, method=6)
        print(name, len(order), 'frames', (out / f'{name}.mp4').stat().st_size // 1024, 'KB', (out / f'{name}.webp').stat().st_size // 1024, 'KB still')
