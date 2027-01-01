"""Turns the rendered frames into films on white, the colour of the page.
Run it as: python film.py retra nebians, with the frames in /tmp/art/out/<scene>."""
import subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image

FRAMES, SITE = Path('/tmp/art/out'), Path(__file__).resolve().parent.parent
# Frames a second, and seconds held on the first frame before it loops.
TIMING = dict(retra=(30, 0), nebians=(28, .7))
STILL = dict(retra=18, nebians=54)
SHADOWED = ('nebians',)

def frame(path, name):
    a = np.asarray(Image.open(path).convert('RGBA'), float); colour, alpha = a[..., :3], a[..., 3:] / 255
    if name in SHADOWED:
        # A shadow catcher leaves a faint veil everywhere. Drop it, lighten the shadows, and fade them before the edge.
        alpha = np.clip((alpha - .035) / .965, 0, 1); h, w = alpha.shape[:2]
        x, y = np.minimum(np.arange(w), np.arange(w)[::-1]) / 90, np.minimum(np.arange(h), np.arange(h)[::-1]) / 90
        fade = np.clip(np.minimum(x[None, :], y[:, None]), 0, 1)[..., None]
        alpha = np.where((alpha > .97) | (colour.max(axis=2, keepdims=True) > 40), alpha, alpha * fade * .55)
    return colour, alpha

def on_white(path, name):
    colour, alpha = frame(path, name)
    return (colour * alpha + 255 * (1 - alpha)).round().astype(np.uint8)

if __name__ == '__main__':
    for name in sys.argv[1:]:
        paths = sorted((FRAMES / name).glob('*.png')); fps, early = TIMING[name]
        order = [0] * round(early * fps) + list(range(len(paths)))
        shots = [on_white(p, name) for p in paths]; h, w = shots[0].shape[:2]
        out = SITE / 'public/film'; out.mkdir(exist_ok=True)
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(fps), '-i', '-',
            '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-preset', 'veryslow', '-tune', 'animation', '-crf', '20', '-g', '120',
            '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', '-an', str(out / f'{name}.mp4')], stdin=subprocess.PIPE)
        for i in order: ff.stdin.write(shots[i].tobytes())
        ff.stdin.close(); assert ff.wait() == 0
        Image.fromarray(shots[STILL[name]]).save(out / f'{name}.webp', quality=86, method=6)
        print(name, len(order), 'frames', (out / f'{name}.mp4').stat().st_size // 1024, 'KB', (out / f'{name}.webp').stat().st_size // 1024, 'KB still')
