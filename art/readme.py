"""The README's banners: the films from the site beside each project's name.
Run it after film.py, as: python art/readme.py [scene ...]"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from film import FIELD, FRAMES, SITE, TIMING, stack

W, H = 1200, 440
CREAM, INK = '#fffaf0', '#1c1d26'
# The name, and where the film goes: its width, then its left and top corner.
SCENES = dict(
    glyph=('Glyph OCR', 780, 420, -92), kairos=('Kairos', 540, 600, -34), apex=('Apex LLM', 470, 690, -14), luminos=('Luminos', 700, 510, 0),
    retra=('Retra', 446, 690, -4), nebians=('NEBians', 480, 680, -26), glamo=('Glamo Nepal', 510, 690, 2))
font = ImageFont.truetype('/tmp/art/fonts/print.ttf', 128)
font.set_variation_by_axes([{b'Optical Size': 72, b'Weight': 420}[a['name']] for a in font.get_variation_axes()])

for name in sys.argv[1:] or SCENES:
    title, w, x, y = SCENES[name]; paths = sorted((FRAMES / name).glob('*.png')); fps, late, early, back = TIMING[name]
    step = 2; ms = round(1000 * step / fps); picks = list(range(0, len(paths), step)); sheets = []
    for i in picks:
        s = stack(paths[i], name); film = Image.fromarray(s[:len(s) // 2]); film = film.resize((w, round(film.height * w / film.width)), Image.LANCZOS)
        im = Image.new('RGB', (W, H), FIELD[name]); im.paste(film, (x, y))
        ImageDraw.Draw(im).text((44, H - 40), title, font=font, fill=CREAM if name in ('apex', 'luminos') else INK, anchor='ls'); sheets.append(im)
    order = list(range(len(sheets))); times = [ms] * len(order)
    if early: times[0] += round(early * 1000)
    if back: times[-1] += round(late * 1000); order += order[-2:0:-1]; times += [ms] * (len(order) - len(times))
    out = SITE / f'assets/readme/{name}.webp'
    sheets[0].save(out, save_all=True, append_images=[sheets[i] for i in order[1:]], duration=times, loop=0, quality=74, method=5, kmin=3, kmax=9)
    print(name, len(order), out.stat().st_size // 1024, 'KB')
