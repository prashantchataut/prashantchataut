"""The pictures on the site. Every scene but grace is a short film: it returns how many
frames it has and a function that poses the scene for a moment between 0 and 1."""
from kit import *

PEN, INK, PAPER = '#1f49d6', '#1c1d26', '#fffdf6'

def light(field, fill, key=5.2, colour='#fff4e4'):
    world(srgb(field), fill); return sun((.55, .62, -.8), key, colour, .16)

def glyph():
    # Handwriting on ruled paper. Each letter gets up off the page as type.
    n = 60; W, D = 10.4, 4.7
    def lift(x, y): return .16 * (max(0, x / W * 2 - .8) / .2) ** 2 * (1.4 - y / D) + .10 * (max(0, -x / W * 2 - .86) / .14) ** 2
    vs = [(x, y, .02 + lift(x, y)) for y in np.linspace(-D / 2, D / 2, 14) for x in np.linspace(-W / 2, W / 2, n)]
    me = bpy.data.meshes.new('paper'); me.from_pydata(vs, [], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(13) for i in range(n - 1)]); me.update()
    sheet = bpy.data.objects.new('paper', me); S.collection.objects.link(sheet); done(sheet, mat(PAPER, .85)); s = sheet.modifiers.new('s', 'SOLIDIFY'); s.thickness = .02
    def rule(points, m, w=.016):
        c = bpy.data.curves.new('r', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = w; p = c.splines.new('POLY'); p.points.add(len(points) - 1)
        for q, v in zip(p.points, points): q.co = (*v, 1)
        o = bpy.data.objects.new('r', c); S.collection.objects.link(o); c.materials.append(m)
    xs = np.linspace(-W / 2, W / 2, 40); blue, red = mat('#8fb2f2', .9), mat('#f2776d', .9)
    for y in np.arange(-1.85, 2.2, .74): rule([(x, y, .022 + lift(x, y)) for x in xs], blue)
    rule([(-W / 2 + .95, y, .024 + lift(-W / 2 + .95, y)) for y in np.linspace(-D / 2, D / 2, 14)], red)
    text = 'can you read this?'
    hand = letters(text, '/tmp/art/fonts/hand2.ttf', .86, mat(PEN, .7), .004)
    for o, x in hand: o.location = (x + .3, -1.08, .032 + lift(x + .3, -1.08))
    typed = letters(text, '/tmp/art/fonts/display.ttf', 1.5, mat('#15161d', .75), .1, .006, .8)
    catcher(); light('#ffe2a0', .62, 3.5)
    cam((-2.2, -13.6, 8.2), (.06, -.1, .42), 45.5, 1280, 700)
    def pose(t):
        for i, (o, x) in enumerate(typed):
            u = part(t, .03 + i * .034, .40 + i * .034); fx = hand[i][1] + .3; k = .35 + .65 * out(u)
            o.location = (fx + (x + .1 - fx) * smooth(u), -1.08 + 1.75 * smooth(u), .02 + math.sin(math.pi * u) + .1 * u)
            o.rotation_euler = (rad(90) * over(smooth(u), 1.1), 0, rad(-14) * math.sin(math.pi * u))
            o.scale = (k,) * 3; o.hide_render = u <= 0
    return 60, pose

def kairos():
    # A mailbox that lets a sealed letter out to look at you, then takes it back.
    blue, dark, yellow = mat('#2f55d4', .38, coat=.4), mat('#1c2f86', .5), mat('#ffc42e', .4)
    pts = [(-.62, 0), (.62, 0), (.62, .62)] + [(.62 * math.cos(a), .62 + .62 * math.sin(a)) for a in np.linspace(.08, math.pi - .08, 26)] + [(-.62, .62)]
    shell = prism(pts, 2.3, (0, 0, 0), (0, 0, 0), blue, .05)
    inner = prism([(x * .87, .08 + z * .87) for x, z in pts], .2, (0, -1.07, 0), (0, 0, 0), mat('#0b1440', .9), 0)
    door = prism([(x * 1.02, z) for x, z in pts], .07, (0, -1.2, .02), (0, 0, 0), blue, .02)
    knob = ball(.07, (0, -.07, 1.06), m=yellow); knob.parent = door
    paper, fold = mat('#fff4e4', .8), mat('#ecdac4', .8)
    env = group([box(.98, .035, .66, m=paper, r=.012), prism([(-.48, .32), (.48, .32), (0, -.05)], .012, (0, -.026, 0), (0, 0, 0), fold, .004), cyl(.095, .03, (0, -.04, -.03), (rad(90), 0, 0), mat('#e4472b', .4), .008)])
    flag = group([cyl(.085, .07, (0, 0, 0), (0, rad(90), 0), yellow), box(.035, .1, .8, (.01, 0, .4), m=yellow, r=.012), box(.035, .42, .28, (.01, .16, .72), m=yellow, r=.02)], (.665, -.2, .66))
    post = box(.26, .26, 3.4, (0, .2, -1.72), m=mat('#fff4e4', .8), r=.03); foot = box(.7, 1.1, .1, (0, .1, -.05), m=dark, r=.02)
    body = group([shell, inner, door, env, flag, post, foot])
    light('#ffab96', .75, 4.2, '#ffffff'); area((-4.5, -5, 3), (0, 0, .5), 3, 330, '#ffe3cf')
    cam((0, -9.6, 1.2), (.12, 0, .62), 74, 960, 960)
    def pose(t):
        d = part(t, .04, .36); door.rotation_euler = (rad(104) * over(out(d), 1.2), 0, 0)
        flag.rotation_euler = (rad(90) * smooth(part(t, .2, .5)), 0, 0)
        o, u = smooth(part(t, .22, .72)), smooth(part(t, .46, .96))
        env.location = (-.3 * u, -.55 - 1.35 * o - .5 * u, .52 + .16 * math.sin(math.pi * o) + 1.16 * u)
        env.rotation_euler = (rad(-6 + 2 * u), rad(5 - 11 * u), rad(-14 * math.sin(math.pi * u) - 31 * u)); env.scale = (1 + .5 * u,) * 3
        body.rotation_euler = (0, rad(1.4) * math.sin(math.pi * 2 * d) * (1 - d), rad(31))
    return 64, pose

def apex():
    # A phone with nothing plugged in, handing out a chat, a page and a slide.
    rim, white, line, orange, mint = mat('#dfe5f2', .28, .55), mat('#fffdf6', .7), mat('#c9cede', .8), mat('#ff7a3d', .55), mat('#ffc42e', .55); dark = mat(INK, .6)
    phone = group([box(1.72, .2, 3.45, m=rim, r=.09, seg=10), box(1.6, .03, 3.33, (0, -.1, 0), m=mat('#11131a', .25, coat=.6), r=.014), plane(1.5, 3.16, (0, -.118, 0), (rad(90), 0, 0), image_mat('/tmp/art/src/apex-mark.png', 1.3))])
    def lines(n, w, x, y, z, step, m): return [box(w * (.62 if i == n - 1 else 1), .012, .055, (x - (w * .19 if i == n - 1 else 0), y, z - i * step), m=m, r=.005) for i in range(n)]
    chat = group([box(1.75, .09, .92, m=mint, r=.044, seg=10), prism([(-.62, -.40), (-.24, -.40), (-.72, -.72)], .08, (0, 0, 0), (0, 0, 0), mint, .012), *lines(3, 1.25, -.02, -.05, .2, .2, dark)])
    page = group([box(1.32, .03, 1.78, m=white, r=.012), box(.62, .012, .12, (-.22, -.02, .64), m=orange, r=.004), *lines(7, 1.02, 0, -.02, .38, .15, line)])
    bars = [box(.2, .05, 1, (-.45 + i * .3, -.05, 0), m=m, r=.012) for i, m in enumerate((white, white, white, dark))]
    slide = group([box(1.95, .06, 1.2, m=orange, r=.028), *bars])
    things = [(chat, (-1.72, -.75, 1.12), (0, 5, -10), 1, 0), (page, (1.62, -.55, .78), (0, 9, 13), 1, .13), (slide, (-1.18, -1.05, -1.0), (0, -7, -9), .94, .26)]
    light('#2f9a78', .85, 4.6); area((-5, -5, 5), (0, 0, 0), 3, 420, '#fff1df')
    cam((0, -13.2, .5), (0, 0, 0), 78, 960, 960)
    def pose(t):
        phone.rotation_euler = (rad(-4), rad(-6) + rad(2.5) * math.sin(math.pi * t), rad(14) - rad(9) * smooth(t)); phone.location = (.05, 0, .05 * math.sin(math.pi * t))
        for o, to, turn, k, d in things:
            u = part(t, .06 + d, .56 + d); e = over(out(u), 1.1); o.location = mix((0, -.2, -.1), to, e)
            o.rotation_euler = (rad(turn[0]) * e, rad(turn[1]) * e, rad(turn[2]) * e + rad(60 if to[0] < 0 else -60) * (1 - e)); o.scale = (max(.001, k * out(part(u, 0, .7))),) * 3
            for c in o.children: c.hide_render = u <= 0
        for i, b in enumerate(bars):
            h = (.34, .5, .42, .84)[i] * max(.02, over(out(part(t, .5 + i * .06, .82 + i * .06)), 1.4)); b.scale = (1, 1, h); b.location.z = -.46 + h / 2
    return 60, pose

def luminos():
    # An island that builds itself, block by block, and then lights its lamps.
    grass = [mat(c, .85) for c in ('#8fd14a', '#7cc23f', '#a4dc58')]; leaf = [mat(c, .85) for c in ('#2f9a55', '#3fb067', '#258047')]
    dirt = [mat(c, .9) for c in ('#a8714a', '#96623e')]; stone = [mat(c, .9) for c in ('#8f8ba6', '#7d7995')]; wood, plank, roof = mat('#7a5136', .9), mat('#e0aa6b', .85), mat('#f2553d', .8)
    lamp = mat('#ffcf5e', .5, emit=1); water = mat('#58c4f2', .12, coat=.5)
    glow = lamp.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    bpy.ops.mesh.primitive_cube_add(size=.985); proto = bpy.context.object; b = proto.modifiers.new('b', 'BEVEL'); b.width = .045; b.segments = 2; bpy.ops.object.modifier_apply(modifier='b')
    shapes = {}; cubes = []
    def cube(x, y, z, m):
        if m.name not in shapes: q = proto.data.copy(); q.materials.append(m); shapes[m.name] = q
        o = bpy.data.objects.new('c', shapes[m.name]); S.collection.objects.link(o); cubes.append((o, Vector((x, y, z))))
    def edge(x, y): return 1 - (x / 11.5) ** 2 - (y / 5.2) ** 2 + .16 * noise.noise(Vector((x * .5, y * .5, 1)))
    def h(x, y): return max(0, round(2.1 * noise.noise(Vector((x * .17 + 4, y * .2, 3))) + (1.5 if x > 5 else 0)))
    for x in range(-12, 13):
        for y in range(-6, 7):
            e = edge(x, y)
            if e <= 0: continue
            pond = (x + 2.5) ** 2 / 7 + (y + 2) ** 2 / 2.4 < 1; t = 0 if pond else h(x, y)
            under = 1 + int(4.6 * e ** .8 + random.random())
            for z in range(-under, t + 1):
                if -under + 1 < z < t - 1 and min(edge(x - 1, y), edge(x + 1, y), edge(x, y - 1)) > .1: continue
                cube(x, y, z, water if pond and z == t else random.choice(grass) if z == t else random.choice(dirt) if z > -2 else random.choice(stone))
    def tree(x, y, k):
        t = h(x, y)
        for z in range(1, k + 1): cube(x, y, t + z, wood)
        for dx in range(-2, 3):
            for dy in range(-2, 3):
                for dz in range(0, 3):
                    if abs(dx) + abs(dy) + dz * 1.2 < 3.5: cube(x + dx, y + dy, t + k + dz, random.choice(leaf))
    tree(-8, 0, 3); tree(-4, 3, 4); tree(9, 1, 3)
    hx, hy, g = 3, 0, h(3, 0)
    for dx in range(-2, 3):
        for dy in range(-1, 2):
            for z in range(1, 4):
                if (abs(dx) == 2 or abs(dy) == 1) and not (dy == -1 and dx == 0 and z < 3):
                    cube(hx + dx, hy + dy, g + z, lamp if dy == -1 and abs(dx) == 1 and z == 2 else plank)
    for r in range(3):
        for dx in range(-3, 4):
            for dy in {-2 + r, 2 - r}: cube(hx + dx, hy + dy, g + 4 + r, roof)
    for x, y in ((-6, -3), (0, -4), (7, -3)):
        for z, m in ((1, wood), (2, wood), (3, lamp)): cube(x, y, h(x, y) + z, m)
    proto.hide_render = True
    world(srgb('#6c5bd0'), .6); moon = sun((.6, .62, -.62), 3.6, '#ffe2c4', .1)
    lights = []
    for x, y, z in ((-6, -3.9, 3.4), (0, -4.9, 3.4), (7, -3.9, 4.4), (3, -2.6, g + 2)):
        l = bpy.data.lights.new('p', 'POINT'); l.color = srgb('#ffb648'); l.shadow_soft_size = .3; o = bpy.data.objects.new('p', l); S.collection.objects.link(o); o.location = (x, y, z); lights.append(l)
    cam((-13, -36, 15), (0, 0, 1.5), 56, 1280, 800)
    top = max(v.z for _, v in cubes)
    order = [(o, v, (v.z + 6) / (top + 6) * .55 + (v.x + 12) / 24 * .22 + random.random() * .06, random.random() * 2 - 1) for o, v in cubes]
    def pose(t):
        for o, v, d, r in order:
            u = part(t, d * .78, d * .78 + .22); e = over(out(u), 1.25)
            o.location = v + Vector((r * 2.2 * (1 - e), 0, (9 if v.z > 0 else -6) * (1 - e))); o.rotation_euler = (r * 2 * (1 - e), 0, r * 3 * (1 - e)); o.scale = (max(.001, out(part(u, 0, .6))),) * 3; o.hide_render = u <= 0
        on = smooth(part(t, .86, 1)); glow.default_value = .25 + 5 * on
        for l in lights: l.energy = 620 * on
        moon.data.energy = 3.6 - 1.7 * on
    return 72, pose

def mochi():
    skin = mat('#ff8fb1', .42, sss=.3, coat=.25); ink = mat('#4a1f3a', .5); green = mat('#3fae5a', .5); blush = mat('#ff5f8e', .7)
    parts = [ball(1, (0, 0, 0), (1.08, 1, .9), m=skin)]
    for s in (-1, 1):
        parts.append(ball(.105, (s * .36, -.93, -.02), (.8, .4, 1.15), m=ink)); parts.append(ball(.035, (s * .36 + .03, -.985, .04), m=mat('#ffffff', .3, emit=1)))
        parts.append(ball(.13, (s * .62, -.79, -.2), (1.1, .3, .65), (0, 0, s * .6), m=blush))
    parts.append(ball(.075, (0, -.97, -.17), (.8, .4, 1.1), m=mat('#8c2448', .6)))
    parts.append(cyl(.05, .3, (.02, 0, .98), (0, .25, 0), green, .01))
    parts.append(ball(.34, (.28, -.02, 1.17), (1, .5, .16), (.25, -.45, .2), m=green)); parts.append(ball(.2, (-.16, 0, 1.12), (1, .5, .18), (.2, .5, -.2), m=green))
    return group(parts)

def retra():
    # Mochi using the handheld as a trampoline: one hop, then one somersault.
    shell, dark, grey = mat('#a78bf0', .32, coat=.35), mat('#3a2f63', .5), mat('#f3edff', .45)
    W, H, D = 4.9, 2.75, .5
    o = [box(W, D, H, m=shell, r=.24, seg=12), box(2.72, .08, 1.98, (0, -D / 2 - .01, .1), m=dark, r=.035)]
    o.append(plane(2.34, 1.56, (0, -D / 2 - .06, .15), (rad(90), 0, 0), image_mat('/tmp/art/src/mochi.png', 1.05, 'Closest')))
    o += [box(.62, .16, .2, (-1.86, -D / 2 - .03, .28), m=grey, r=.045), box(.2, .16, .62, (-1.86, -D / 2 - .03, .28), m=grey, r=.045)]
    pink = mat('#ff7fa3', .35, coat=.5); keys = [cyl(.18, .16, (2.06, -D / 2 - .03, .46), (rad(90), 0, 0), pink, .04), cyl(.18, .16, (1.66, -D / 2 - .03, .16), (rad(90), 0, 0), pink, .04)]; o += keys
    o += [box(.26, .1, .09, (-2.0, -D / 2 - .02, -.42), (0, -.4, 0), grey, .04), box(.26, .1, .09, (-1.66, -D / 2 - .02, -.42), (0, -.4, 0), grey, .04)]
    for i in range(3): o.append(box(.05, .03, .44, (1.68 + i * .17, -D / 2 + .005, -.72), (0, .4, 0), dark, .01))
    o += [box(1.1, .4, .16, (-1.75, .02, H / 2 + .02), m=grey, r=.07), box(1.1, .4, .16, (1.75, .02, H / 2 + .02), m=grey, r=.07)]
    console = group(o); m = mochi(); LAND = H / 2 + .5
    light('#a8ecc8', .85, 4.4); area((-5, -6, 5), (0, 0, .5), 3, 330, '#fff0e2')
    cam((0, -13.5, 2.4), (0, 0, 1.12), 66, 960, 960)
    def pose(t):
        # Two jumps to a loop; s runs from one landing to the next.
        j = int(t * 2) % 2; s = t * 2 % 1; way = 1 if j else -1
        press = math.sin(math.pi * part(s, 0, .18)); air = part(s, .18, 1); up = 4 * air * (1 - air)
        ring = math.exp(-5.5 * air) * math.sin(24 * air); dip = -.24 * press + .1 * ring
        stretch = .1 * abs(2 * air - 1) * part(air, 0, .1) * part(1 - air, 0, .1); k = .74
        m.scale = (k * (1 + .2 * press - .5 * stretch),) * 2 + (k * (1 - .3 * press + stretch),)
        m.location = (way * .5 * (1 - 2 * smooth(air)), 0, LAND + dip - .2 * press + (1.9 if j else 1.35) * up)
        m.rotation_euler = (rad(-6), rad(-360) * smooth(air) if j else rad(12) * math.sin(2 * math.pi * air), 0)
        console.location = (0, 0, -.35 + dip); console.rotation_euler = (rad(-10), rad(2.4) * way * (press + .4 * ring), rad(9))
        for i, b in enumerate(keys): b.location.y = -D / 2 - .03 + (.07 * press if i == j else 0)
    return 60, pose

def nebians():
    # A pile of books having a stretch, and one page turning.
    page = mat('#fffaf0', .85); print_ = mat('#8b8a96', .9); pile = []; z = 0
    def book(w, d, t, c):
        m = mat(c, .5, coat=.15); g = [box(w, d, .07, (0, 0, .035), m=m, r=.02), box(w, d, .07, (0, 0, t - .035), m=m, r=.02), box(.08, d + .004, t, (-w / 2 + .035, 0, t / 2), m=m, r=.02), box(w - .16, d - .14, t - .13, (.03, 0, t / 2), m=page, r=.01)]
        return g + [box(w - .155, d - .135, .006, (.03, 0, .065 + (t - .13) * i / 5), m=print_, r=0) for i in range(1, 5)]
    for w, d, t, a, c in ((3.5, 2.5, .56, 8, '#f2553d'), (3.2, 2.35, .4, -7, '#ffc42e'), (3.05, 2.25, .6, 13, '#9a6cf0'), (2.8, 2.05, .4, -11, '#1f8f6a')):
        pile.append((group(book(w, d, t, c)), z, a)); z += t + .004
    top = group([]); N = 28
    def leaf(m, thick):
        me = bpy.data.meshes.new('l'); me.from_pydata([(0, y, 0) for a in range(N + 1) for y in (-.86, .86)], [], [(2 * a, 2 * a + 1, 2 * a + 3, 2 * a + 2) for a in range(N)]); me.update()
        o = bpy.data.objects.new('l', me); S.collection.objects.link(o); done(o, m); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = thick; o.parent = top; return o
    def curve(turn, k=1, w=1.24):
        """A sheet from spine to edge. turn 0 lies on the right, 1 on the left, and the edge trails on the way over."""
        x = y = 0; q = [(0, 0)]
        for a in range(N):
            u = a / N; rest = (.85 * (1 - u) ** 2.2 - .16 * math.sin(math.pi * u)) * k; ang = (1 - turn) * rest + turn * (math.pi - rest) - .9 * u * math.sin(math.pi * turn)
            x += math.cos(ang) * w / N; y += math.sin(ang) * w / N; q.append((x, y))
        return q
    def bend(o, q, z0):
        for a, (x, y) in enumerate(q):
            for i, d in enumerate((-.86, .86)): o.data.vertices[2 * a + i].co = (x, d, z0 + y)
        o.data.update()
    cover = mat('#ff8fb1', .5)
    for s in (0, 1):
        bend(leaf(cover, .05), curve(s, .15, 1.34), .03)
        for i in range(7): bend(leaf(page, .016), curve(s, .5 + i * .07), .07 + i * .02)
        q = curve(s, .92)
        for r in range(7):
            u0, u1 = .24, .62 if r % 3 == 2 else .88; c = leaf(print_, .004)
            for a in range(N + 1):
                f = (u0 + (u1 - u0) * a / N) * N; i = min(N - 1, int(f)); f -= i; y = .62 - r * .2
                for v, dy in ((2 * a, 0), (2 * a + 1, .05)): c.data.vertices[v].co = (q[i][0] + (q[i + 1][0] - q[i][0]) * f, y + dy, .206 + q[i][1] + (q[i + 1][1] - q[i][1]) * f)
            c.data.update()
    turning = leaf(page, .012)
    catcher(); light('#b9cdff', .62, 3.7)
    cam((-2.7, -9.6, 6.6), (.05, 0, 1.45), 70, 960, 960)
    def pose(t):
        def hop(d): u = part(t, d, d + .26); return 4 * u * (1 - u)
        # Every gap opens on its own, and carries all the books above it.
        gap = 0
        for i, (g, z0, a) in enumerate(pile):
            up = hop(.02 + i * .07); gap += .26 * up; g.location = (0, 0, z0 + gap); g.rotation_euler = (0, rad(1.6) * up * (-1) ** i, rad(a) + rad(16) * up * (-1) ** i)
        up = hop(.30); top.location = (0, 0, z + gap + .42 * up); top.rotation_euler = (0, 0, rad(4 + 10 * up))
        bend(turning, curve(smooth(part(t, .54, .96)), .99), .215)
    return 72, pose

def glamo():
    # Three lipsticks, twisting up and down in turn.
    gold, black = mat('#f5bd78', .2, 1), mat('#2a0d18', .22, coat=.8)
    def stick(loc, turn, c, k):
        r, n, rings = .4, 96, 60; vs, f = [], []
        for j in range(rings + 1):
            t = j / rings
            for i in range(n):
                a = 2 * math.pi * i / n; x, y = r * math.cos(a), r * math.sin(a); cut = 1.75 + .62 * (x / r) - .1 * (y / r) ** 2
                q = (1 - max(0, t - .93) / .07) ** .5 if t > .93 else 1; vs.append((x * (.86 + .14 * q), y * (.86 + .14 * q), t * cut - (1 - q) * .02))
        for j in range(rings):
            for i in range(n): f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
        f.append(tuple(rings * n + i for i in range(n)))
        me = bpy.data.meshes.new('b'); me.from_pydata(vs, [], f); me.update(); b = bpy.data.objects.new('b', me); S.collection.objects.link(b); done(b, mat(c, .32, sss=.1, coat=.3))
        group([b, cyl(.46, 1.3, m=gold, bev=.03), cyl(.6, 1.9, (0, 0, -1.25), m=black, bev=.05), cyl(.62, .1, (0, 0, -.36), m=gold, bev=.02)], loc, (0, 0, rad(turn)), k); return b
    floor = -2.72
    sticks = [stick((x, y, floor + 2.2 * k), 24, c, k) for x, y, c, k in ((-1.95, .5, '#ff5f8e', 1), (0, 0, '#e3203f', 1.2), (1.95, .5, '#8f1138', 1))]
    catcher(floor); light('#ff9ec4', .8, 4.2); area((-5, -5, 5), (0, 0, .6), 2.4, 420, '#fff2ea')
    cam((0, -13.4, 2.9), (.5, 0, -.22), 57, 1120, 960)
    def pose(t):
        for i, b in enumerate(sticks):
            u = (t - i * .13) % 1; up = smooth(part(u, 0, .36)) - smooth(part(u, .56, .92)); b.location.z = -1.15 + 1.3 * up; b.rotation_euler = (0, 0, rad(360) * up)
    return 72, pose

def grace():
    # A window that shuts over the length of the poem. The sky goes in behind it later.
    wall, wood, brass = mat('#efe6ee', .9), mat('#f7f3f4', .45), mat('#d9a35a', .3, 1)
    for x, z, w, h in ((-3.2, 1.5, 4.4, 9), (3.2, 1.5, 4.4, 9), (0, 5, 2, 4), (0, -2, 2, 4)): box(w, .5, h, (x, .25, z), m=wall, r=0)
    for x in (-.97, .97): box(.1, .16, 3.02, (x, .32, 1.5), m=wood, r=.015)
    for z in (.03, 2.97): box(2.02, .14, .1, (0, .32, z), m=wood, r=.015)
    box(2.5, .5, .09, (0, -.1, -.03), m=wood, r=.03)
    glass = bpy.data.materials.new('glass'); glass.use_nodes = True; g = glass.node_tree.nodes['Principled BSDF']
    g.inputs['Base Color'].default_value = (.8, .88, 1, 1); g.inputs['Roughness'].default_value = .15; g.inputs['Alpha'].default_value = .2
    sashes = []
    for s in (1, -1):
        W, H = .91, 2.82; parts = []
        for x in (.045, W - .045): parts.append(box(.09, .07, H, (s * x, 0, H / 2), m=wood, r=.012))
        for z in (.05, H - .05): parts.append(box(W - .1, .07, .1, (s * W / 2, 0, z), m=wood, r=.012))
        for z in (H / 3, H * 2 / 3): parts.append(box(W - .1, .05, .045, (s * W / 2, 0, z), m=wood, r=.008))
        parts.append(plane(W - .12, H - .12, (s * W / 2, 0, H / 2), (math.pi / 2, 0, 0), glass))
        if s < 0: parts += [cyl(.03, .1, (s * (W - .05), -.07, H * .46), (math.pi / 2, 0, 0), brass, .006), box(.034, .034, .24, (s * (W - .05), -.12, H * .46 - .09), m=brass, r=.012)]
        sashes.append((s, group(parts, (-s * .915, .26, .09))))
    world((.78, .8, 1), .55); sun((-.46, -.72, -.5), 3.6, '#fff0dd', .03); area((2.5, -5, 4), (0, 0, 1.5), 4, 190, '#ffe9e2')
    cam((1.15, -8.1, 2.15), (0, 0, 1.46), 70, 640, 800); S.cycles.samples = 24
    count = 20
    for i in range(count):
        t = i / (count - 1)
        for s, sash in sashes: sash.rotation_euler = (0, 0, -s * math.radians((104 if s > 0 else 82) * (1 - t) ** 1.25))
        if not draft or i in (0, 10, 19): shoot(f'grace-{i:02d}')

def shoot(file):
    S.render.filepath = f'/tmp/art/out/{file}.png'; bpy.ops.render.render(write_still=True)


def film(build):
    count, pose = build()
    # Shadow catchers take twice as long, so they get fewer samples.
    S.render.use_persistent_data = True; S.cycles.samples = 12 if any(o.is_shadow_catcher for o in bpy.data.objects) else 16; S.cycles.max_bounces = 4
    S.cycles.denoising_quality = 'FAST'; S.cycles.denoising_prefilter = 'NONE'
    # Loops end where they start, so their last frame is left out. The others play forwards and then back.
    last = count if name in LOOPS else count - 1
    for i in range(0, count, max(1, count // 8) if draft else 1):
        pose(i / last); shoot(f'{name}/{i:03d}')

LOOPS = ('retra', 'nebians', 'glamo')
if name == 'grace': grace()
else: film(globals()[name])
