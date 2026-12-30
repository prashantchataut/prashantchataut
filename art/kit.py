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

def catcher(z=0, size=60):
    """A floor that only keeps the shadows, so the colour under them is the page's own."""
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, z)); o = bpy.context.object; o.is_shadow_catcher = True; return o

def letters(body, font, size, m, depth=0, bevel=0, space=1):
    """One object per letter, centred on its own origin, paired with the x it belongs at."""
    from PIL import ImageFont
    f, measure = bpy.data.fonts.load(font), ImageFont.truetype(font, 1000)
    found = []
    for i, c in enumerate(body):
        if c == ' ': continue
        t = bpy.data.curves.new(c, 'FONT'); t.body = c; t.font = f; t.size = size; t.extrude = depth; t.bevel_depth = bevel; t.bevel_resolution = 3; t.resolution_u = 8
        o = bpy.data.objects.new(c, t); S.collection.objects.link(o); t.materials.append(m)
        bpy.context.view_layer.update(); half = o.dimensions.x / 2
        t.offset_x = -half - min(v[0] for v in o.bound_box)
        found.append((o, (measure.getlength(body[:i + 1]) - measure.getlength(c)) / 1000 * size * space + half))
    end = measure.getlength(body) / 1000 * size * space
    return [(o, x - end / 2) for o, x in found]

def part(t, a, b): return min(1, max(0, (t - a) / (b - a)))
def smooth(x): return x * x * x * (x * (6 * x - 15) + 10)
def out(x): return 1 - (1 - x) ** 3
def over(x, k=1.5): return 1 + (k + 1) * (x - 1) ** 3 + k * (x - 1) ** 2
def mix(a, b, x): return tuple(p + (q - p) * x for p, q in zip(a, b))
rad = math.radians
