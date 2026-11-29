#!/usr/bin/env python3
"""Generates the animated README banners (light + dark) as plain SVG.

Run:  python3 assets/readme/make_banners.py
Output: assets/readme/hero-{light,dark}.svg and footer-{light,dark}.svg

Everything is hand drawn from rects, paths and CSS/SMIL animation, so the files
stay small and work inside a GitHub README <img>.
"""
import math
import os
import random

OUT = os.path.dirname(os.path.abspath(__file__))

THEMES = {
    "light": dict(
        sky=("#bfe0e8", "#e6efe2", "#f5f5ed"),
        ink="#162f35", muted="#49666a", chip_bg="#ffffffcc", chip_line="#c2d0ca",
        hills=("#c3dcb6", "#9ccb98", "#76b280"),
        orb="#ffd978", orb_glow="#ffe9a8", night=False,
    ),
    "dark": dict(
        sky=("#08141a", "#10272b", "#172f31"),
        ink="#f0ede0", muted="#b1c6bd", chip_bg="#ffffff14", chip_line="#405c58",
        hills=("#1e4a47", "#173b3b", "#112e30"),
        orb="#f1ecd2", orb_glow="#9fc0d6", night=True,
    ),
}

PALETTE = {
    "R": "#e4608f", "r": "#f59ab9", "W": "#fbf7ee", "Y": "#f6c545", "O": "#f08a3c",
    "B": "#5b8ee6", "b": "#a9c6f5", "G": "#3f9a5b", "g": "#69bf7a", "P": "#9b6fd6", "p": "#c7a8f0",
}

SPRITES = {
    "tulip": [
        "R.R.R",
        "RRRRR",
        "RrRrR",
        ".RRR.",
        "..G..",
        "G.G..",
        "GGG..",
        "..GG.",
        "..G..",
        "..G..",
    ],
    "daisy": [
        ".W.W.W.",
        "WWWWWWW",
        ".WWYWW.",
        "WWWWWWW",
        ".W.W.W.",
        "...G...",
        "..gG...",
        "..GGg..",
        "...G...",
        "...G...",
    ],
    "forget": [
        ".b.b.",
        "bBYBb",
        ".bBb.",
        "..G..",
        "g.G..",
        "gGGg.",
        "..G..",
    ],
    "sun": [
        "..O.O.O..",
        ".OOOOOOO.",
        "OOOYYYOOO",
        "OOYYYYYOO",
        "OOOYYYOOO",
        ".OOOOOOO.",
        "...gGg...",
        "..gGGG...",
        "...GG....",
        "...GG....",
        "...GG....",
    ],
    "iris": [
        "..P..",
        ".PpP.",
        "PpPpP",
        ".PPP.",
        "..G..",
        "g.G.g",
        "gGGGg",
        "..G..",
        "..G..",
    ],
    "tuft": [
        "g.g.g",
        "gGgGg",
        ".GGG.",
        ".GGG.",
    ],
}


def sprite_rects(name, px, x0, y0):
    """Merge horizontal runs of the same colour into single rects."""
    rows = SPRITES[name]
    out = []
    for ry, row in enumerate(rows):
        x = 0
        while x < len(row):
            ch = row[x]
            if ch == ".":
                x += 1
                continue
            run = 1
            while x + run < len(row) and row[x + run] == ch:
                run += 1
            out.append(
                f'<rect x="{x0 + x * px}" y="{y0 + ry * px}" width="{run * px}" height="{px}" fill="{PALETTE[ch]}"/>'
            )
            x += run
    return "".join(out)


def sprite_size(name, px):
    rows = SPRITES[name]
    return len(rows[0]) * px, len(rows) * px


def butterfly(color, accent, x, y, path, dur, begin, scale=1.0, flap_delay=0):
    """A pixel butterfly drifting along a path with flapping wings (centered on 0,0)."""
    s = 4 * scale
    wing = (
        f'<rect x="{-4*s}" y="{-3*s}" width="{3*s}" height="{2*s}" fill="{color}"/>'
        f'<rect x="{-5*s}" y="{-1*s}" width="{4*s}" height="{3*s}" fill="{color}"/>'
        f'<rect x="{-4*s}" y="{2*s}" width="{3*s}" height="{2*s}" fill="{accent}"/>'
        f'<rect x="{-3*s}" y="{-1*s}" width="{1*s}" height="{1*s}" fill="#ffffffaa"/>'
    )
    right = (
        f'<rect x="{1*s}" y="{-3*s}" width="{3*s}" height="{2*s}" fill="{color}"/>'
        f'<rect x="{1*s}" y="{-1*s}" width="{4*s}" height="{3*s}" fill="{color}"/>'
        f'<rect x="{1*s}" y="{2*s}" width="{3*s}" height="{2*s}" fill="{accent}"/>'
        f'<rect x="{2*s}" y="{-1*s}" width="{1*s}" height="{1*s}" fill="#ffffffaa"/>'
    )
    body = f'<rect x="{-0.5*s}" y="{-2*s}" width="{1*s}" height="{5*s}" fill="#2b2230"/>'
    return (
        f'<g><animateMotion dur="{dur}s" begin="{begin}s" repeatCount="indefinite" path="{path}"/>'
        f'<g class="wl" style="animation-delay:{flap_delay}s">{wing}</g>'
        f'<g class="wr" style="animation-delay:{flap_delay}s">{right}</g>{body}</g>'
    )


def hills(t, w, h, base):
    c1, c2, c3 = t["hills"]
    def wave(y, amp, freq, phase):
        pts = []
        for i in range(0, w + 41, 40):
            pts.append((i, y + amp * math.sin(i / freq + phase)))
        d = f"M0,{h} L{pts[0][0]},{pts[0][1]:.1f} "
        for i in range(1, len(pts)):
            px, py = pts[i - 1]
            cx, cy = pts[i]
            d += f"Q{(px+cx)/2:.1f},{(py+cy)/2 - 6:.1f} {cx},{cy:.1f} "
        d += f"L{w},{h} Z"
        return d
    return (
        f'<path d="{wave(base - 36, 14, 150, 0.4)}" fill="{c1}"/>'
        f'<path d="{wave(base - 14, 12, 110, 2.1)}" fill="{c2}"/>'
        f'<path d="{wave(base + 8, 9, 90, 4.0)}" fill="{c3}"/>'
    )


def meadow(w, h, seed, ground, count, px=4):
    rnd = random.Random(seed)
    names = ["tulip", "daisy", "forget", "sun", "iris", "tuft", "tuft"]
    parts = []
    xs = sorted(rnd.uniform(10, w - 40) for _ in range(count))
    for i, x in enumerate(xs):
        name = names[rnd.randrange(len(names))]
        sw, sh = sprite_size(name, px)
        base = ground + rnd.uniform(-6, 10)
        delay = round(rnd.uniform(0, 3), 2)
        dur = round(rnd.uniform(2.6, 4.2), 2)
        parts.append(
            f'<g class="sway" style="animation-delay:-{delay}s;animation-duration:{dur}s">'
            f'{sprite_rects(name, px, round(x), round(base - sh))}</g>'
        )
    return "".join(parts)


def style_block():
    return """
<style>
.sway{transform-box:fill-box;transform-origin:50% 100%;animation:sway 3.4s ease-in-out infinite alternate}
@keyframes sway{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
.wl{transform-box:fill-box;transform-origin:100% 50%;animation:flap .34s ease-in-out infinite alternate}
.wr{transform-box:fill-box;transform-origin:0% 50%;animation:flap .34s ease-in-out infinite alternate}
@keyframes flap{from{transform:scaleX(1)}to{transform:scaleX(.18)}}
.pop{opacity:0;transform-box:fill-box;transform-origin:50% 100%;animation:pop .6s cubic-bezier(.2,1.4,.4,1) forwards}
@keyframes pop{from{opacity:0;transform:translateY(10px) scale(.85)}to{opacity:1;transform:none}}
.fade{opacity:0;animation:fade .9s ease-out forwards}
@keyframes fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.halo{transform-box:fill-box;transform-origin:50% 50%;animation:halo 5s ease-in-out infinite alternate}
@keyframes halo{from{transform:scale(.92);opacity:.55}to{transform:scale(1.12);opacity:.95}}
.tw{animation:tw 2.8s ease-in-out infinite alternate}
@keyframes tw{from{opacity:.15}to{opacity:1}}
.fly{animation:fly 6s ease-in-out infinite alternate}
@keyframes fly{from{opacity:.2}to{opacity:1}}
.caret{animation:blink 1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){.sway,.wl,.wr,.halo,.tw,.fly,.caret{animation:none}.pop,.fade{animation-duration:.01s}}
</style>"""


def sky(t, w, h):
    a, b, c = t["sky"]
    return (
        f'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">'
        f'<stop offset="0" stop-color="{a}"/><stop offset=".6" stop-color="{b}"/><stop offset="1" stop-color="{c}"/>'
        f'</linearGradient></defs><rect width="{w}" height="{h}" fill="url(#sky)"/>'
    )


def orb(t, cx, cy, r):
    parts = [f'<circle class="halo" cx="{cx}" cy="{cy}" r="{r*1.9}" fill="{t["orb_glow"]}" opacity=".3"/>']
    if t["night"]:
        # a crescent: mask a bite out of the moon so the glow shows through
        parts.append(
            f'<mask id="moonmask"><rect x="{cx-r*2}" y="{cy-r*2}" width="{r*4}" height="{r*4}" fill="#fff"/>'
            f'<circle cx="{cx+r*0.42}" cy="{cy-r*0.14}" r="{r*0.88}" fill="#000"/></mask>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{t["orb"]}" mask="url(#moonmask)"/>'
        )
    else:
        parts.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{t["orb"]}"/>')
    return "".join(parts)


def stars(t, w, rnd, n=46, maxy=250):
    out = []
    for _ in range(n):
        x, y = rnd.randrange(8, w - 8), rnd.randrange(8, maxy)
        s = rnd.choice([2, 2, 3, 4])
        d = round(rnd.uniform(0, 2.8), 2)
        out.append(f'<rect class="tw" x="{x}" y="{y}" width="{s}" height="{s}" fill="#fff" style="animation-delay:-{d}s"/>')
    return "".join(out)


def clouds(w, rnd):
    def cloud(x, y, s):
        r = lambda ax, ay, aw, ah: f'<rect x="{x+ax*s}" y="{y+ay*s}" width="{aw*s}" height="{ah*s}" fill="#ffffff" opacity=".85"/>'
        return r(2, 0, 6, 2) + r(0, 2, 12, 2) + r(3, -2, 3, 2)
    out = []
    for i, (y, s, dur) in enumerate([(70, 6, 90), (150, 4, 120), (40, 5, 105)]):
        begin = -rnd.uniform(0, dur)
        out.append(
            f'<g>{cloud(0, y, s)}<animateTransform attributeName="transform" type="translate" '
            f'from="-200 0" to="{w+60} 0" dur="{dur}s" begin="{begin:.1f}s" repeatCount="indefinite"/></g>'
        )
    return "".join(out)


def fireflies(w, rnd, n=14, y0=120, y1=340):
    out = []
    for _ in range(n):
        x, y = rnd.randrange(30, w - 30), rnd.randrange(y0, y1)
        dx, dy = rnd.randint(-40, 40), rnd.randint(-24, 24)
        d = round(rnd.uniform(0, 5), 2)
        dur = round(rnd.uniform(5, 9), 1)
        out.append(
            f'<g><circle class="fly" cx="{x}" cy="{y}" r="2.6" fill="#ffe28a" style="animation-delay:-{d}s"/>'
            f'<circle cx="{x}" cy="{y}" r="7" fill="#ffe28a" opacity=".18"/>'
            f'<animateTransform attributeName="transform" type="translate" values="0 0;{dx} {dy};0 0" dur="{dur}s" repeatCount="indefinite"/></g>'
        )
    return "".join(out)


def typed_text(t, text, x, y, size, width, begin, step):
    """Typewriter reveal using a discrete clipPath animation + a blinking caret."""
    n = len(text)
    vals = ";".join(str(round((width + 30) * i / n)) for i in range(n + 1))
    cvals = ";".join(str(round(x + width * i / n)) for i in range(n + 1))
    dur = n * step
    return (
        f'<clipPath id="typeclip"><rect x="{x-6}" y="{y-size}" height="{size*1.35}" width="0">'
        f'<animate attributeName="width" values="{vals}" dur="{dur}s" begin="{begin}s" fill="freeze" calcMode="discrete"/></rect></clipPath>'
        f'<text x="{x}" y="{y}" font-family="Georgia, \'Times New Roman\', serif" font-size="{size}" font-weight="700" '
        f'fill="{t["ink"]}" textLength="{width}" lengthAdjust="spacingAndGlyphs" clip-path="url(#typeclip)">{text}</text>'
        f'<rect class="caret" x="{x}" y="{y-size*0.8}" width="5" height="{size*0.95}" fill="#e4608f" opacity="0">'
        f'<animate attributeName="x" values="{cvals}" dur="{dur}s" begin="{begin}s" fill="freeze" calcMode="discrete"/>'
        f'<set attributeName="opacity" to="1" begin="{begin}s"/></rect>'
    )


def chips(t, items, x, y, begin):
    out, cx = [], x
    for i, label in enumerate(items):
        w = int(len(label) * 8.6 + 34)
        out.append(
            f'<g class="pop" style="animation-delay:{begin + i*0.16:.2f}s">'
            f'<rect x="{cx}" y="{y}" width="{w}" height="32" rx="16" fill="{t["chip_bg"]}" stroke="{t["chip_line"]}"/>'
            f'<circle cx="{cx+16}" cy="{y+16}" r="4" fill="{["#e4608f","#f0a13a","#5b8ee6","#3f9a5b","#9b6fd6"][i%5]}"/>'
            f'<text x="{cx+28}" y="{y+21}" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" '
            f'font-size="14" fill="{t["ink"]}">{label}</text></g>'
        )
        cx += w + 10
    return "".join(out)


def hero(name, t):
    w, h = 1200, 460
    rnd = random.Random(7)
    svg = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" '
        f'aria-label="Hi, I\'m Prashant. Developer from Nepal. I make apps to solve things that matter to me. '
        f'Currently shipping Luminos, Apex LLM, NEBians, Kairos and Retra.">',
        style_block(),
        sky(t, w, h),
    ]
    svg.append(stars(t, w, rnd) if t["night"] else clouds(w, rnd))
    svg.append(orb(t, 1040, 110, 44))
    svg.append(hills(t, w, h, 372))
    if t["night"]:
        svg.append(fireflies(w, rnd))
    svg.append(meadow(w, h, 11, 430, 34))
    # text
    svg.append(typed_text(t, "Hi, I\u2019m Prashant.", 72, 168, 82, 640, 0.5, 0.09))
    svg.append(
        f'<g class="fade" style="animation-delay:2.4s"><text x="74" y="214" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" '
        f'font-size="22" fill="{t["muted"]}" textLength="250" lengthAdjust="spacing">Developer from Nepal.</text></g>'
    )
    svg.append(
        f'<g class="fade" style="animation-delay:2.9s"><text x="74" y="248" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" '
        f'font-size="22" fill="{t["ink"]}" textLength="590" lengthAdjust="spacing">I make apps to solve things that matter to me.</text></g>'
    )
    svg.append(
        f'<g class="fade" style="animation-delay:3.3s"><text x="74" y="290" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" '
        f'font-size="13" letter-spacing="2" fill="{t["muted"]}">CURRENTLY SHIPPING</text></g>'
    )
    svg.append(chips(t, ["Luminos", "Apex LLM", "NEBians", "Kairos", "Retra"], 72, 302, 3.5))
    # butterflies
    svg.append(butterfly("#e4608f", "#f59ab9", 0, 0, "M-40,330 C200,170 420,360 680,230 S1050,300 1260,150", 22, 0, 1.0))
    svg.append(butterfly("#f0a13a", "#f6c545", 0, 0, "M1260,250 C1000,120 800,300 560,170 S160,260 -40,110", 27, -6, 0.85, 0.1))
    svg.append(butterfly("#5b8ee6", "#a9c6f5", 0, 0, "M-40,200 C300,300 520,90 820,190 S1120,330 1260,260", 31, -14, 0.7, 0.18))
    svg.append("</svg>")
    return "".join(svg)


def footer(name, t):
    w, h = 1200, 190
    rnd = random.Random(21)
    svg = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" '
        f'aria-label="Thanks for stopping by. A pixel meadow with butterflies.">',
        style_block(),
        sky(t, w, h),
    ]
    if t["night"]:
        svg.append(stars(t, w, rnd, 26, 80))
        svg.append(fireflies(w, rnd, 10, 40, 140))
    svg.append(hills(t, w, h, 150))
    svg.append(meadow(w, h, 5, 186, 38))
    svg.append(
        f'<text x="600" y="76" text-anchor="middle" font-family="Georgia, \'Times New Roman\', serif" font-size="30" '
        f'font-style="italic" fill="{t["ink"]}">Thanks for stopping by.</text>'
    )
    svg.append(butterfly("#e4608f", "#f59ab9", 0, 0, "M-40,120 C300,20 600,150 900,50 S1180,110 1260,40", 20, 0, 0.9))
    svg.append(butterfly("#f0a13a", "#f6c545", 0, 0, "M1260,100 C900,160 600,20 300,90 S0,30 -40,70", 25, -9, 0.75, 0.12))
    svg.append("</svg>")
    return "".join(svg)


if __name__ == "__main__":
    for name, t in THEMES.items():
        for fn, label in ((hero, "hero"), (footer, "footer")):
            path = os.path.join(OUT, f"{label}-{name}.svg")
            with open(path, "w", encoding="utf-8") as f:
                f.write(fn(name, t))
            print("wrote", path, os.path.getsize(path), "bytes")
