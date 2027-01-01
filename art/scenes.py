"""The pictures on the site. Every scene but grace is a short film: it returns how many
frames it has and a function that poses the scene for a moment between 0 and 1."""
from kit import *



def light(field, fill, key=5.2, colour='#fff4e4'):
    world(srgb(field), fill); return sun((.55, .62, -.8), key, colour, .16)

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
    shell, dark, grey = mat('#a78bf0', .32, coat=.35), mat('#3a2f63', .5), mat('#cfc3ee', .45)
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
    # They loop, so the last frame would repeat the first and is left out.
    last = count
    for i in range(0, count, max(1, count // 8) if draft else 1):
        pose(i / last); shoot(f'{name}/{i:03d}')


if name == 'grace': grace()
else: film(globals()[name])
