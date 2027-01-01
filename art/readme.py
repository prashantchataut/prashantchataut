"""The README's films, see-through so they sit on GitHub's light and dark pages alike.
Run it after film.py, as: python art/readme.py retra nebians"""
import sys
import numpy as np
from PIL import Image
from film import FRAMES, SITE, TIMING, frame

SIZE, STEP = 560, 2

for name in sys.argv[1:]:
    paths = sorted((FRAMES / name).glob('*.png'))[::STEP]; fps, early = TIMING[name]; shots = []
    for p in paths:
        colour, alpha = frame(p, name)
        shots.append(Image.fromarray(np.concatenate([colour, alpha * 255], axis=2).round().astype(np.uint8), 'RGBA').resize((SIZE, SIZE), Image.LANCZOS))
    times = [round(1000 * STEP / fps)] * len(shots); times[0] += round(early * 1000)
    out = SITE / f'assets/readme/{name}.webp'
    shots[0].save(out, save_all=True, append_images=shots[1:], duration=times, loop=0, quality=72, method=5)
    print(name, len(shots), out.stat().st_size // 1024, 'KB')
