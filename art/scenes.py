import bpy, sys, math, random
import numpy as np
from mathutils import Vector, noise

name = sys.argv[1]
draft = len(sys.argv) > 2 and sys.argv[2] == 'draft'
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'CYCLES'
S.cycles.samples = 24 if draft else 64
S.cycles.use_denoising = True
S.cycles.max_bounces = 6
S.render.film_transparent = True
S.view_settings.view_transform = 'Standard'
S.render.image_settings.file_format = 'PNG'
S.render.image_settings.color_mode = 'RGBA'
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True

def world(c, k=1.0):
    b = S.world.node_tree.nodes['Background']; b.inputs[0].default_value = (*c, 1); b.inputs[1].default_value = k

def srgb(h):
    h = h.lstrip('#'); v = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v)

def mat(h, rough=.55, metal=0, emit=0, sss=0, coat=0):
    m = bpy.data.materials.new(h); m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*srgb(h), 1)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    p.inputs['Subsurface Weight'].default_value = sss
    p.inputs['Subsurface Radius'].default_value = (.4, .2, .15)
    p.inputs['Coat Weight'].default_value = coat
    if emit:
        p.inputs['Emission Color'].default_value = (*srgb(h), 1); p.inputs['Emission Strength'].default_value = emit
    return m

def image_mat(path, emit=1.0, interp='Linear'):
    m = bpy.data.materials.new(path); m.use_nodes = True; t = m.node_tree
    p = t.nodes['Principled BSDF']; i = t.nodes.new('ShaderNodeTexImage')
    i.image = bpy.data.images.load(path); i.interpolation = interp
    p.inputs['Base Color'].default_value = (0, 0, 0, 1); p.inputs['Roughness'].default_value = .4
    t.links.new(i.outputs[0], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = emit
    return m

def done(o, m, smooth=True):
    if m: o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o

def box(x, y, z, loc=(0, 0, 0), rot=(0, 0, 0), m=None, r=.03, seg=6):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object
    o.scale = (x, y, z); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if r:
        b = o.modifiers.new('b', 'BEVEL'); b.width = r; b.segments = seg; b.limit_method = 'NONE'
    return done(o, m, r > 0)

def cyl(r, d, loc=(0, 0, 0), rot=(0, 0, 0), m=None, bev=.02, v=96):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=loc, rotation=rot, vertices=v); o = bpy.context.object
    b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 5; b.limit_method = 'ANGLE'
    return done(o, m)

def ball(r, loc, scale=(1, 1, 1), rot=(0, 0, 0), m=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=64, ring_count=40, rotation=rot); o = bpy.context.object
    o.scale = scale
    return done(o, m)

def plane(x, y, loc, rot, m):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = (x, y, 1)
    return done(o, m, False)

def prism(points, depth, loc, rot, m, bev=.03):
    n = len(points)
    v = [(x, -depth / 2, z) for x, z in points] + [(x, depth / 2, z) for x, z in points]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    me = bpy.data.meshes.new('p'); me.from_pydata(v, [], f); me.update()
    o = bpy.data.objects.new('p', me); S.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    if bev:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 5; b.limit_method = 'ANGLE'
    return done(o, m)

def group(objs, loc=(0, 0, 0), rot=(0, 0, 0), k=1):
    e = bpy.data.objects.new('g', None); S.collection.objects.link(e)
    for o in objs: o.parent = e
    e.location = loc; e.rotation_euler = rot; e.scale = (k, k, k)
    return e

def area(loc, to, size, power, c='#ffffff'):
    l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = power; l.color = srgb(c)
    o = bpy.data.objects.new('a', l); S.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o

def sun(direction, power, c='#ffffff', angle=.05):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = power; l.color = srgb(c); l.angle = angle
    o = bpy.data.objects.new('s', l); S.collection.objects.link(o)
    o.rotation_euler = Vector(direction).to_track_quat('-Z', 'Y').to_euler(); return o

def cam(loc, to, lens=50, w=1400, h=1000):
    c = bpy.data.cameras.new('c'); c.lens = lens; o = bpy.data.objects.new('c', c); S.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); S.camera = o
    S.render.resolution_x = w; S.render.resolution_y = h; S.render.resolution_percentage = 45 if draft else 100

def terrain(n, size, f, m):
    xs = np.linspace(-size / 2, size / 2, n)
    v = [(x, y, f(x, y)) for y in xs for x in xs]
    q = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)]
    me = bpy.data.meshes.new('t'); me.from_pydata(v, [], q); me.update()
    o = bpy.data.objects.new('t', me); S.collection.objects.link(o); return done(o, m)

def apex():
    # A phone standing on a summit with nothing around it.
    def h(x, y):
        r = math.hypot(x * .92, y * 1.05)
        base = 4.4 - 1.02 * r ** .93
        ridge = 0; a = 1; p = Vector((x * .55 + 3.1, y * .55 + 1.7, .4))
        for _ in range(6):
            ridge += (1 - abs(noise.noise(p))) ** 2 * a; p *= 2.07; a *= .47
        ang = math.atan2(y, x)
        rib = abs(math.sin(ang * 2.5 + .5 + noise.noise(Vector((x * .5, y * .5, 5))) * 1.1))
        return base + (ridge - 1.35) * .8 * min(1, r / 1.1) - rib * .42 * min(1, r / 2.2)
    rock = terrain(80 if draft else 420, 13, h, mat('#d9dde6', .9))
    top = h(0, 0)
    k = 1.9
    body = [box(.56, .07, 1.11, m=mat('#c9cfe6', .3, .6), r=.034), plane(.5, 1.05, (0, -.0365, 0), (math.pi / 2, 0, 0), image_mat('/tmp/art/src/apex-mark.png', 1.6))]
    group(body, (0, -.05, top + .5 * k), (0, 0, math.radians(-16)), k)
    world((.36, .42, .75), .42)
    sun((-.86, .30, -.50), 4.4, '#ffd2b0', .02)
    cam((0, -14.6, 3.6), (0, 0, 2.95), 50, 1300, 1300)
    shoot('apex')
    rock.hide_render = True
    shoot('apex-phone')

def kairos():
    # A mailbox holding a letter, flag up.
    blue, dark = mat('#2f55d4', .38, coat=.4), mat('#1c2f86', .5)
    pts = [(-.62, 0), (.62, 0), (.62, .62)] + [(.62 * math.cos(a), .62 + .62 * math.sin(a)) for a in np.linspace(.08, math.pi - .08, 26)] + [(-.62, .62)]
    shell = prism(pts, 2.3, (0, 0, 0), (0, 0, 0), blue, .05)
    inner = prism([(x * .87, .08 + z * .87) for x, z in pts], .2, (0, -1.07, 0), (0, 0, 0), mat('#0b1440', .9), 0)
    door = prism([(x * 1.02, z) for x, z in pts], .07, (0, -1.2, .02), (math.radians(100), 0, 0), blue, .02)
    paper, fold = mat('#fff4e4', .8), mat('#e9d5c2', .8)
    env = group([box(.92, .035, .62, m=paper, r=.012), prism([(-.45, .3), (.45, .3), (0, -.04)], .012, (0, -.026, 0), (0, 0, 0), fold, .004), cyl(.085, .03, (0, -.04, -.02), (math.pi / 2, 0, 0), mat('#e4472b', .4), .008)], (.02, -1.34, .52), (math.radians(-13), math.radians(4), math.radians(5)))
    flag = [cyl(.075, .06, (.65, -.2, .7), (0, math.pi / 2, 0), mat('#e4472b', .4)), box(.035, .1, .86, (.67, -.2, 1.1), m=mat('#e4472b', .4), r=.012), box(.035, .42, .28, (.67, -.02, 1.42), m=mat('#e4472b', .4), r=.02)]
    post = box(.24, .24, 3.4, (0, .2, -1.72), m=mat('#4a2c50', .8), r=.03)
    foot = box(.7, 1.1, .1, (0, .1, -.05), m=dark, r=.02)
    group([shell, inner, door, env, *flag, post, foot], (0, 0, 0), (0, 0, math.radians(31)))
    world((.46, .32, .72), .55)
    area((-4.5, -4.5, 2.2), (0, 0, .5), 2.4, 560, '#ffb48c'); area((3.5, 3, 4), (0, 0, .5), 2.5, 520, '#9fb2ff'); area((2, -6, 1), (0, 0, 0), 3, 90, '#ffc9d8')
    cam((0, -8.4, .72), (0, 0, .02), 50, 1300, 1200)

def luminos():
    # Block country, turned into a mosaic later.
    grass = [mat(c, .9) for c in ('#8fc24a', '#7ab23f', '#a6cf58')]; leaf = [mat(c, .9) for c in ('#2f7d3f', '#3f9349', '#256b3a')]
    dirt, wood, water = mat('#9a6b43', .9), mat('#6b4a30', .9), mat('#5fb2e6', .15)
    me = {}
    def cube(x, y, z, m):
        if m.name not in me: me[m.name] = (m, [])
        me[m.name][1].append((x, y, z))
    def h(x, y): return round(1.1 + 3.0 * noise.noise(Vector((x * .11 + .3, y * .11 + 2.2, 0))) + 1.9 * noise.noise(Vector((x * .05, y * .06, 4))) + max(0, y - 22) * .30 * (.55 + noise.noise(Vector((x * .06, 7, 0)))))
    trees = [(-19, 6), (-15, 1), (-22, 14), (-9, 20), (14, 4), (20, 12), (24, 3), (8, 26), (-30, 24), (30, 27), (1, 33), (-14, 36), (17, 38), (-4, 7), (35, 14), (-37, 9)]
    for x in range(-46, 47):
        for y in range(-14, 58):
            t = h(x, y)
            for z in range(max(-2, t - 3), t + 1): cube(x, y, z, random.choice(grass) if z == t and t > 0 else dirt)
            if t < 1: cube(x, y, .35, water)
    for x, y in trees:
        t = max(h(x, y), 1); k = random.choice((4, 5, 6))
        for z in range(1, k): cube(x, y, t + z, wood)
        for dx in range(-2, 3):
            for dy in range(-2, 3):
                for dz in range(0, 4):
                    if abs(dx) + abs(dy) + dz * 1.1 < 4.3 and random.random() < .95: cube(x + dx, y + dy, t + k - 1 + dz, random.choice(leaf))
    base = [(-.5, -.5, -.5), (.5, -.5, -.5), (.5, .5, -.5), (-.5, .5, -.5), (-.5, -.5, .5), (.5, -.5, .5), (.5, .5, .5), (-.5, .5, .5)]
    F = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    for m, cs in me.values():
        v, f = [], []
        for c in cs:
            b = len(v); v += [(c[0] + p[0], c[1] + p[1], c[2] + p[2]) for p in base]; f += [tuple(b + i for i in q) for q in F]
        o = bpy.data.meshes.new('v'); o.from_pydata(v, [], f); o.update(); o.materials.append(m)
        S.collection.objects.link(bpy.data.objects.new('v', o))
    world((.62, .8, 1), .75); sun((.72, .35, -.5), 5.2, '#ffe39a', .03)
    cam((-5, -36, 11.5), (0, 14, 7.2), 40, 1700, 850)

def mochi(loc, k, rot):
    skin = mat('#ff9dba', .42, sss=.35, coat=.25); ink = mat('#4a1f3a', .5); green = mat('#57b85c', .5); blush = mat('#ff6f98', .7)
    body = ball(1, (0, 0, 0), (1.08, 1, .9), m=skin)
    parts = [body]
    for s in (-1, 1):
        parts.append(ball(.105, (s * .36, -.93, -.02), (.8, .4, 1.15), m=ink)); parts.append(ball(.035, (s * .36 + .03, -.985, .04), m=mat('#ffffff', .3, emit=1)))
        parts.append(ball(.13, (s * .62, -.79, -.2), (1.1, .3, .65), (0, 0, s * .6), m=blush))
    parts.append(ball(.075, (0, -.97, -.17), (.8, .4, 1.1), m=mat('#8c2448', .6)))
    parts.append(cyl(.05, .3, (.02, 0, .98), (0, .25, 0), green, .01))
    parts.append(ball(.34, (.28, -.02, 1.17), (1, .5, .16), (.25, -.45, .2), m=green)); parts.append(ball(.2, (-.16, 0, 1.12), (1, .5, .18), (.2, .5, -.2), m=green))
    return group(parts, loc, rot, k)

def retra():
    # Mochi jumping out of a handheld that is running his own game.
    shell, dark, grey = mat('#b9a7e6', .32, coat=.35), mat('#3a2f63', .5), mat('#efe9fb', .45)
    W, H, D = 4.9, 2.75, .5
    o = [box(W, D, H, m=shell, r=.24, seg=12), box(2.72, .08, 1.98, (0, -D / 2 - .01, .1), m=dark, r=.035)]
    scr = plane(2.34, 1.56, (0, -D / 2 - .06, .15), (math.pi / 2, 0, 0), image_mat('/tmp/art/src/mochi.png', 1.05, 'Closest')); o.append(scr)
    o += [box(.62, .16, .2, (-1.86, -D / 2 - .03, .28), m=grey, r=.045), box(.2, .16, .62, (-1.86, -D / 2 - .03, .28), m=grey, r=.045)]
    o += [cyl(.18, .16, (2.06, -D / 2 - .03, .46), (math.pi / 2, 0, 0), mat('#ff7fa3', .35, coat=.5), .04), cyl(.18, .16, (1.66, -D / 2 - .03, .16), (math.pi / 2, 0, 0), mat('#ff7fa3', .35, coat=.5), .04)]
    o += [box(.26, .1, .09, (-2.0, -D / 2 - .02, -.42), (0, -.4, 0), grey, .04), box(.26, .1, .09, (-1.66, -D / 2 - .02, -.42), (0, -.4, 0), grey, .04)]
    for i in range(3): o.append(box(.05, .03, .44, (1.68 + i * .17, -D / 2 + .005, -.72), (0, .4, 0), dark, .01))
    o += [box(1.1, .4, .16, (-1.55, .02, H / 2 + .02), m=grey, r=.07), box(1.1, .4, .16, (1.55, .02, H / 2 + .02), m=grey, r=.07)]
    group(o, (0, 0, 0), (math.radians(-17), math.radians(-7), math.radians(16)))
    mochi((1.42, -1.55, 2.28), .8, (math.radians(-8), math.radians(14), math.radians(-14)))
    world((.86, .83, 1), .62); area((-4, -5, 6), (0, 0, .5), 4, 620, '#fff0e2'); area((5, -2, 3), (0, 0, 1), 3, 210, '#ffb3cf'); area((0, 5, 3), (0, 0, 1), 4, 260, '#a9c4ff')
    cam((0, -11.5, 2.2), (.1, 0, .72), 50, 1300, 1100)

def nebians():
    # Desk of notes: books, loose papers, a pencil. Clay, for engraving.
    clay, page, deep = mat('#c9c9c9', .8), mat('#f6f6f6', .9), mat('#5d5d5d', .7)
    z = 0
    def book(w, d, t, z, a, cover, x=0, y=0):
        g = [box(w, d, .05, (0, 0, .025), m=cover, r=.012), box(w, d, .05, (0, 0, t - .025), m=cover, r=.012), box(.06, d + .008, t + .008, (-w / 2 + .026, 0, t / 2), m=cover, r=.012)]
        n = max(6, int(t / .028))
        for i in range(n):
            j = random.uniform(-.012, .012); g.append(box(w - .14, d - .12, .015, (.02 + j, j, .06 + (t - .12) * i / (n - 1)), m=page, r=0))

        return group(g, (x, y, z), (0, 0, math.radians(a)))
    for w, d, t, a, c in ((3.1, 2.25, .46, 8, deep), (2.9, 2.1, .32, -6, clay), (2.75, 2.0, .54, 15, page), (2.45, 1.8, .3, -13, deep), (2.3, 1.65, .4, 5, clay)):
        book(w, d, t, z, a, c); z += t + .004
    # an open book on top
    for s in (-1, 1):
        for i in range(12):
            n = 24; vs = []; f = []
            for a in range(n + 1):
                u = a / n; x = s * u * 1.12; zz = z + .05 + .3 * math.sin(math.pi * min(1, u * 1.12)) ** .8 * (1 - u * .55) + i * .012 * (1 - u * .3)
                vs += [(x, -.78, zz), (x, .78, zz)]
                if a: b = a * 2; f.append((b - 2, b, b + 1, b - 1))
            me = bpy.data.meshes.new('l'); me.from_pydata(vs, [], f); me.update(); o = bpy.data.objects.new('l', me); S.collection.objects.link(o); done(o, page)
        for r in range(9):
            u0, u1 = .2, .9 if r % 4 else .66; vs = []; f = []
            for a in range(17):
                u = u0 + (u1 - u0) * a / 16; x = s * u * 1.12; zz = z + .05 + .3 * math.sin(math.pi * min(1, u * 1.12)) ** .8 * (1 - u * .55) + .148 * (1 - u * .3) - .006
                y = .58 - r * .145; vs += [(x, y, zz + .004), (x, y + .035, zz + .004)]
                if a: b = a * 2; f.append((b - 2, b, b + 1, b - 1))
            me = bpy.data.meshes.new('t'); me.from_pydata(vs, [], f); me.update(); o = bpy.data.objects.new('t', me); S.collection.objects.link(o); done(o, deep)
    for x, y, a in ((2.6, -.9, 24), (2.9, .5, -9), (-2.75, -.7, -17), (-2.5, .9, 12)):
        box(1.5, 2.0, .012, (x, y, .012 + random.random() * .02), (0, 0, math.radians(a)), page, 0)
        for r in range(9): 
            v = Vector((-.1 if r % 3 == 2 else 0, .75 - r * .18, 0)); v.rotate(__import__('mathutils').Euler((0, 0, math.radians(a))))
            box(1.0 if r % 3 == 2 else 1.2, .028, .004, (x + v.x, y + v.y, .05), (0, 0, math.radians(a)), deep, 0)
    group([cyl(.06, 1.7, (0, 0, 0), (0, math.pi / 2, 0), clay, .005, 6), prism([(-.0, .06), (.22, 0), (0, -.06)], .1, (.85, 0, 0), (0, 0, 0), page, 0), cyl(.062, .16, (-.9, 0, 0), (0, math.pi / 2, 0), deep, .02)], (2.55, -1.7, .1), (0, 0, math.radians(-33)))
    g = plane(40, 40, (0, 0, 0), (0, 0, 0), mat('#ffffff', 1))
    world((1, 1, 1), .34); sun((.72, .5, -.62), 2.5, '#ffffff', .06)
    cam((-2.4, -8.6, 6.6), (.05, 0, .95), 52, 1500, 1050)

def glamo():
    # Lipsticks, close.
    gold, black = mat('#f0b27a', .22, 1), mat('#2a0d18', .25, coat=.8)
    def stick(loc, rot, c, up, k=1):
        red = mat(c, .34, sss=.12, coat=.25)
        r, n, rings = .4, 96, 60; vs, f = [], []
        for j in range(rings + 1):
            t = j / rings
            for i in range(n):
                a = 2 * math.pi * i / n; x, y = r * math.cos(a), r * math.sin(a)
                cut = 1.75 + .62 * (x / r) - .1 * (y / r) ** 2
                rad = min(1, (1 - max(0, t - .93) / .07) ** .5 if t > .93 else 1)
                z = t * cut; vs.append((x * (.86 + .14 * rad), y * (.86 + .14 * rad), z - (1 - rad) * .02))
        for j in range(rings):
            for i in range(n): f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
        f.append(tuple(rings * n + i for i in range(n)))
        me = bpy.data.meshes.new('b'); me.from_pydata(vs, [], f); me.update(); b = bpy.data.objects.new('b', me); S.collection.objects.link(b); done(b, red); b.location.z = up
        return group([b, cyl(.46, 1.0, (0, 0, .15), m=gold, bev=.03), cyl(.6, 1.6, (0, 0, -1.1), m=black, bev=.05), cyl(.62, .1, (0, 0, -.36), m=gold, bev=.02)], loc, rot, k)
    stick((0, 0, -.35), (math.radians(4), math.radians(-9), math.radians(28)), '#d81f3c', .35, 1.25)
    stick((-1.95, 1.3, -.75), (math.radians(-4), math.radians(-17), math.radians(-20)), '#f2688c', .1, 1.05)
    stick((1.95, 1.1, -.8), (math.radians(2), math.radians(13), math.radians(200)), '#a3123a', .28, 1.05)
    world((1, .78, .8), .62); area((-4, -4, 5), (0, 0, .6), 2.2, 640, '#fff2ea'); area((4.5, -1, 2), (0, 0, .5), 2, 330, '#ff9bb0'); area((0, 5, 4), (0, 0, 1), 4, 360, '#ffd9c9')
    cam((0, -9.6, 1.1), (0, 0, .62), 50, 1300, 1100)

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

globals()[name]()
if name not in ('apex', 'grace'): shoot(name)
