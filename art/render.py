"""Render and encode films one after another, for the site and the README: python art/render.py kairos apex
Needs bpy, pillow, scipy, fonttools and skia-pathops, and ffmpeg."""
import os
import subprocess
import sys
import time
from pathlib import Path
from urllib.request import urlretrieve

os.chdir(Path(__file__).parent)
FONTS, FROM = Path('/tmp/art/fonts'), 'https://raw.githubusercontent.com/google/fonts/main/ofl/'

if not (FONTS / 'display.ttf').exists():
    FONTS.mkdir(parents=True, exist_ok=True)
    urlretrieve(FROM + 'nothingyoucoulddo/NothingYouCouldDo.ttf', FONTS / 'hand2.ttf')
    urlretrieve(FROM + 'newsreader/Newsreader%5Bopsz,wght%5D.ttf', FONTS / 'print.ttf')
    # A display cut of the site's own typeface, with no overlapping outlines to confuse Blender.
    subprocess.run([sys.executable, '-m', 'fontTools.varLib.instancer', FONTS / 'print.ttf', 'opsz=72', 'wght=560', '--remove-overlaps', '-o', FONTS / 'display.ttf'], check=True, capture_output=True)

for scene in sys.argv[1:]:
    print('start', scene, time.strftime('%T'), flush=True)
    subprocess.run([sys.executable, 'scenes.py', scene], check=True, stdout=subprocess.DEVNULL)
    subprocess.run([sys.executable, 'film.py', scene], check=True)
    subprocess.run([sys.executable, 'readme.py', scene], check=True)
    print('done', scene, time.strftime('%T'), flush=True)
