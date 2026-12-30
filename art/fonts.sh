#!/bin/bash
# The two typefaces scenes.py writes with, and a display cut of the site's own.
mkdir -p /tmp/art/fonts && cd /tmp/art/fonts
from=https://raw.githubusercontent.com/google/fonts/main/ofl
curl -sfLo hand2.ttf $from/nothingyoucoulddo/NothingYouCouldDo.ttf
curl -sfLo print.ttf "$from/newsreader/Newsreader%5Bopsz,wght%5D.ttf"
uv pip install -q --python /tmp/art/v/bin/python fonttools skia-pathops
/tmp/art/v/bin/fonttools varLib.instancer print.ttf opsz=72 wght=560 --remove-overlaps -o display.ttf >/dev/null 2>&1
