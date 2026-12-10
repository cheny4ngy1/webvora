"""
Webvora website renders (Blender 5.x, Cycles). Builds a scene from scratch and renders it.

  blender -b --factory-startup --python scripts/blender/scenes.py -- <scene> <output> [samples]

Scenes: floor, floor-detail, physio, cleaning, devices (devices also needs --screen <png> --phone <png>).
Every object is modelled procedurally here; no external models or textures are downloaded.
"""
import bpy, bmesh, math, random, sys
from mathutils import Vector, Euler

argv = sys.argv[sys.argv.index('--') + 1:]
SCENE, OUT = argv[0], argv[1]
SAMPLES = int(argv[2]) if len(argv) > 2 and argv[2].isdigit() else 160
opts = {argv[i]: argv[i + 1] for i in range(len(argv) - 1) if argv[i].startswith('--')}
random.seed(7)

# ---------------------------------------------------------------- setup
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for kind in ('OPTIX', 'CUDA'):
        try:
            prefs.compute_device_type = kind
            prefs.get_devices()
            if any(d.type == kind for d in prefs.devices):
                for d in prefs.devices: d.use = d.type == kind
                sc.cycles.device = 'GPU'
                print('DEVICE', kind)
                break
        except TypeError:
            continue
except Exception as e:
    print('GPU setup failed, using CPU', e)
for vt in ('AgX', 'Filmic'):
    try: sc.view_settings.view_transform = vt; break
    except TypeError: pass
for look in ('AgX - Medium High Contrast', 'AgX - Base Contrast', 'Medium High Contrast'):
    try: sc.view_settings.look = look; break
    except TypeError: pass
sc.cycles.max_bounces = 8
sc.view_settings.exposure = 0.35

world = bpy.data.worlds.new('World'); sc.world = world
world.use_nodes = True

def set_world(color, strength):
    bg = world.node_tree.nodes['Background']
    bg.inputs[0].default_value = (*color, 1)
    bg.inputs[1].default_value = strength

# ---------------------------------------------------------------- materials
def principled(name, color, rough=0.5, metal=0.0, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    for k, v in kw.items():
        b.inputs[k].default_value = v
    return m

def hexc(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)

def noise_bump(m, scale=40, strength=0.15, detail=6):
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = strength
    nt.links.new(n.outputs['Fac'], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m

def wood(name, dark, light, rough=0.42):
    """Procedural timber: long streaky grain along X, growth-ring waves, per-plank tone variation."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N, L = nt.nodes, nt.links
    b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); oi = N.new('ShaderNodeObjectInfo')
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.12, 16.0, 16.0)
    # offset texture per plank so neighbours differ
    off = N.new('ShaderNodeVectorMath'); off.operation = 'ADD'
    rnd = N.new('ShaderNodeCombineXYZ')
    mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 137.0
    L.new(oi.outputs['Random'], mul.inputs[0]); L.new(mul.outputs[0], rnd.inputs['X']); L.new(mul.outputs[0], rnd.inputs['Y'])
    L.new(tc.outputs['Object'], off.inputs[0]); L.new(rnd.outputs[0], off.inputs[1]); L.new(off.outputs[0], mp.inputs['Vector'])
    grain = N.new('ShaderNodeTexNoise'); grain.inputs['Scale'].default_value = 2.2; grain.inputs['Detail'].default_value = 12; grain.inputs['Roughness'].default_value = 0.62
    L.new(mp.outputs[0], grain.inputs['Vector'])
    wave = N.new('ShaderNodeTexWave'); wave.wave_type = 'BANDS'; wave.bands_direction = 'Y'
    wave.inputs['Scale'].default_value = 1.4; wave.inputs['Distortion'].default_value = 9; wave.inputs['Detail'].default_value = 4
    L.new(mp.outputs[0], wave.inputs['Vector'])
    mix = N.new('ShaderNodeMix'); mix.data_type = 'FLOAT'; mix.inputs['Factor'].default_value = 0.18
    L.new(grain.outputs['Fac'], mix.inputs['A']); L.new(wave.outputs['Fac'], mix.inputs['B'])
    ramp = N.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.22; ramp.color_ramp.elements[0].color = (*dark, 1)
    ramp.color_ramp.elements[1].position = 0.86; ramp.color_ramp.elements[1].color = (*light, 1)
    L.new(mix.outputs['Result'], ramp.inputs['Fac'])
    hsv = N.new('ShaderNodeHueSaturation')
    mr = N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = 0.86; mr.inputs['To Max'].default_value = 1.12
    L.new(oi.outputs['Random'], mr.inputs['Value']); L.new(mr.outputs[0], hsv.inputs['Value'])
    L.new(ramp.outputs['Color'], hsv.inputs['Color']); L.new(hsv.outputs['Color'], b.inputs['Base Color'])
    rr = N.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = rough - 0.08; rr.inputs['To Max'].default_value = rough + 0.1
    L.new(grain.outputs['Fac'], rr.inputs['Value']); L.new(rr.outputs[0], b.inputs['Roughness'])
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.08
    L.new(mix.outputs['Result'], bump.inputs['Height']); L.new(bump.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Coat Weight'].default_value = 0.25; b.inputs['Coat Roughness'].default_value = 0.18
    return m

def image_emissive(name, path, strength=1.0):
    """A screen: image texture feeding emission, under a glossy coat."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N, L = nt.nodes, nt.links
    b = N['Principled BSDF']
    tex = N.new('ShaderNodeTexImage'); tex.image = bpy.data.images.load(path); tex.interpolation = 'Cubic'
    b.inputs['Base Color'].default_value = (0, 0, 0, 1); L.new(tex.outputs['Color'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = strength
    b.inputs['Roughness'].default_value = 0.35; b.inputs['Specular IOR Level'].default_value = 0.15; b.inputs['Coat Weight'].default_value = 0.12; b.inputs['Coat Roughness'].default_value = 0.05
    return m

# ---------------------------------------------------------------- geometry helpers
def link(o):
    sc.collection.objects.link(o); return o

def bevel(o, w=0.004, seg=3):
    md = o.modifiers.new('bevel', 'BEVEL'); md.width = w; md.segments = seg; md.limit_method = 'ANGLE'
    o.modifiers.new('wn', 'WEIGHTED_NORMAL')
    return o

def box(name, size, loc, mat=None, bev=0.003, rot=(0, 0, 0)):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0); bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me)); o.location = loc; o.rotation_euler = rot
    if mat: o.data.materials.append(mat)
    if bev: bevel(o, bev)
    for p in o.data.polygons: p.use_smooth = True
    return o

def cyl(name, r, h, loc, mat=None, seg=64, bev=0.002, rot=(0, 0, 0), r2=None):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me)); o.location = loc; o.rotation_euler = rot
    if mat: o.data.materials.append(mat)
    for p in o.data.polygons: p.use_smooth = True
    if bev: bevel(o, bev)
    return o

def sphere(name, r, loc, mat=None):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=48, radius=r)
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me)); o.location = loc
    if mat: o.data.materials.append(mat)
    for p in o.data.polygons: p.use_smooth = True
    return o

def light(kind, loc, energy, color=(1, 1, 1), size=1.0, rot=(0, 0, 0), angle=None):
    d = bpy.data.lights.new(kind + 'L', kind); d.energy = energy; d.color = color
    if kind == 'AREA': d.size = size; d.shape = 'RECTANGLE'; d.size_y = size
    if kind == 'SUN' and angle is not None: d.angle = angle
    o = link(bpy.data.objects.new(kind, d)); o.location = loc; o.rotation_euler = rot
    return o

def camera(loc, target, lens=50, dof=None, fstop=2.8):
    d = bpy.data.cameras.new('Cam'); d.lens = lens
    o = link(bpy.data.objects.new('Cam', d)); o.location = loc
    direction = Vector(target) - Vector(loc); o.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    if dof:
        d.dof.use_dof = True; d.dof.focus_distance = dof; d.dof.aperture_fstop = fstop
    sc.camera = o
    return o

def plank_floor(mat, xr=(-3, 3), yr=(-3, 4), length=1.2, width=0.19, gap=0.0016, thick=0.014):
    box('subfloor', (xr[1] - xr[0] + 2, yr[1] - yr[0] + 2, 0.01), ((xr[0] + xr[1]) / 2, (yr[0] + yr[1]) / 2, -thick - 0.004), principled('sub', hexc('#1a120c'), 0.9), 0)
    y = yr[0]; row = 0
    while y < yr[1]:
        x = xr[0] - random.uniform(0, length);
        while x < xr[1]:
            l = length * random.choice([1.0, 1.4, 0.7, 1.15, 0.85])
            box(f'plank{row}_{x:.2f}', (l - gap, width - gap, thick), (x + l / 2, y + width / 2, -thick / 2), mat, bev=0.0012)
            x += l
        y += width; row += 1

def render(w, h):
    sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.resolution_percentage = 100
    if OUT.endswith('.png'):
        sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    else:
        sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 92
    sc.render.filepath = OUT
    bpy.ops.render.render(write_still=True)
    print('WROTE', OUT)

# ---------------------------------------------------------------- scenes
def room_shell(wall_col='#efebe4', win_x=(-0.6, 1.3), win_z=(0.25, 2.3), wall_y=2.2):
    wall = principled('wall', hexc(wall_col), 0.85); noise_bump(wall, 18, 0.04)
    W = 9.0; H = 3.0; T = 0.12
    # wall split around the window opening
    box('wallL', (win_x[0] + W / 2, T, H), ((-W / 2 + win_x[0]) / 2, wall_y, H / 2), wall, 0)
    box('wallR', (W / 2 - win_x[1], T, H), ((win_x[1] + W / 2) / 2, wall_y, H / 2), wall, 0)
    box('wallB', (win_x[1] - win_x[0], T, win_z[0]), ((win_x[0] + win_x[1]) / 2, wall_y, win_z[0] / 2), wall, 0)
    box('wallT', (win_x[1] - win_x[0], T, H - win_z[1]), ((win_x[0] + win_x[1]) / 2, wall_y, (H + win_z[1]) / 2), wall, 0)
    frame = principled('frame', hexc('#22252b'), 0.4, 0.3)
    fx = (win_x[0] + win_x[1]) / 2; fz = (win_z[0] + win_z[1]) / 2
    for i in range(4):  # mullions throw the shadow pattern
        x = win_x[0] + (win_x[1] - win_x[0]) * i / 3
        box('mull', (0.035, 0.06, win_z[1] - win_z[0]), (x, wall_y, fz), frame, 0.004)
    for z in (win_z[0], (win_z[0] + win_z[1]) / 2 + 0.25, win_z[1]):
        box('trans', (win_x[1] - win_x[0], 0.06, 0.035), (fx, wall_y, z), frame, 0.004)
    skirting = principled('skirt', hexc('#f4f1ec'), 0.5)
    box('skirtL', (W / 2 + win_x[0] - 0.02, 0.016, 0.09), ((-W / 2 + win_x[0]) / 2, wall_y - T / 2 - 0.008, 0.045), skirting, 0.002)
    box('skirtR', (W / 2 - win_x[1] - 0.02, 0.016, 0.09), ((win_x[1] + W / 2) / 2, wall_y - T / 2 - 0.008, 0.045), skirting, 0.002)
    box('side', (T, 8, H), (-3.2, 0, H / 2), wall, 0)
    box('side2', (T, 8, H), (3.2, 0, H / 2), wall, 0)
    sky = bpy.data.materials.new('sky'); sky.use_nodes = True
    nt = sky.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (*hexc('#eef4ff'), 1); em.inputs['Strength'].default_value = 2.2
    nt.links.new(em.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    pl = box('outside', (8, 0.01, 6), (0, wall_y + 2.5, 2), sky, 0); pl.visible_shadow = False
    box('ceil', (9, 8, T), (0, 0, H + T / 2), wall, 0)
    return wall

if SCENE in ('floor', 'floor-detail'):
    oak = wood('oak', hexc('#8a5f3c'), hexc('#d4a774'))
    plank_floor(oak)
    room_shell()
    set_world(hexc('#cfe0ff'), 0.9)
    light('SUN', (0, 6, 5), 6.5, hexc('#fff0d9'), rot=Euler((math.radians(58), 0, math.radians(200))), angle=math.radians(1.2))
    light('AREA', (0.35, 3.2, 1.3), 260, hexc('#dfe9ff'), size=2.2, rot=Euler((math.radians(90), 0, 0)))
    # a low timber bench and a ceramic vase for scale and life
    bench = wood('bench', hexc('#3b2a1e'), hexc('#6d4c33'), 0.35)
    box('bench_top', (1.3, 0.36, 0.04), (1.9, 1.75, 0.42), bench, 0.006)
    for x in (1.33, 2.47):
        box('bench_leg', (0.04, 0.32, 0.4), (x, 1.75, 0.2), bench, 0.004)
    vase = principled('vase', hexc('#e9e3d8'), 0.32); noise_bump(vase, 60, 0.05)
    cyl('vase', 0.085, 0.3, (2.25, 1.75, 0.59), vase, r2=0.05, bev=0.01)
    stem = principled('stem', hexc('#4a3a28'), 0.6); leafm = principled('leafm', hexc('#5b6e45'), 0.45, **{'Subsurface Weight': 0.15})
    for i in range(4):
        a = math.radians(-24 + i * 16); tip = Vector((2.25 + math.sin(a) * 0.32, 1.75 + (i - 1.5) * 0.03, 0.72 + math.cos(a) * 0.62))
        base_ = Vector((2.25, 1.75, 0.72)); mid = (base_ + tip) / 2
        cyl('stem', 0.0035, (tip - base_).length, mid, stem, seg=8, bev=0, rot=(0, a, 0))
        for k in range(9):
            t = 0.25 + k * 0.085; p = base_.lerp(tip, t)
            side = 1 if k % 2 else -1
            lf = sphere('leaf', 0.03, (p.x + side * 0.018, p.y, p.z), leafm); lf.scale = (1.0, 0.34, 0.07)
            lf.rotation_euler = (random.uniform(-0.4, 0.4), a + side * 0.9, random.uniform(0, 3.1))
    if SCENE == 'floor':
        camera((-0.9, -2.4, 0.62), (0.6, 1.6, 0.35), lens=30)
        render(1800, 1200)
    else:
        camera((0.4, -0.35, 0.34), (0.75, 0.6, 0.0), lens=60, dof=0.95, fstop=2.2)
        render(1200, 1200)

elif SCENE == 'physio':
    floorm = wood('floor', hexc('#b48a62'), hexc('#e2c39d'), 0.5)
    plank_floor(floorm, (-3, 3), (-2, 3), 1.0, 0.16)
    room_shell('#e8efec', (-2.2, -0.4), (0.3, 2.4), 1.6)
    set_world(hexc('#dfeafb'), 0.8)
    light('SUN', (-4, 6, 5), 5.0, hexc('#fff1de'), rot=Euler((math.radians(55), 0, math.radians(215))), angle=math.radians(2))
    light('AREA', (1.5, -1.5, 2.2), 180, hexc('#ffffff'), size=2.5, rot=Euler((math.radians(50), 0, math.radians(30))))
    teal = principled('mat', hexc('#2f8c80'), 0.7); noise_bump(teal, 140, 0.12)
    box('yogamat', (0.62, 1.75, 0.006), (0.1, 0.35, 0.003), teal, 0.002, rot=(0, 0, math.radians(8)))
    rolled = principled('rolled', hexc('#246f66'), 0.7); noise_bump(rolled, 120, 0.1)
    cyl('matroll', 0.075, 0.62, (0.95, 1.05, 0.075), rolled, rot=(0, math.radians(90), math.radians(-20)), bev=0.01)
    ball = principled('ball', hexc('#c9d6d2'), 0.38, **{'Coat Weight': 0.3}); noise_bump(ball, 300, 0.03)
    sphere('ball', 0.33, (-0.85, 1.0, 0.33), ball)
    foam = principled('foam', hexc('#2a2f36'), 0.85); noise_bump(foam, 220, 0.35, 3)
    cyl('roller', 0.075, 0.45, (0.25, 0.25, 0.075 + 0.006), foam, rot=(0, math.radians(90), math.radians(25)), bev=0.012)
    iron = principled('iron', hexc('#1d1f22'), 0.35, 0.6); chrome = principled('chrome', hexc('#cfd3d8'), 0.18, 1.0)
    for i, (x, y) in enumerate(((0.55, -0.05), (0.75, 0.05))):
        rz = math.radians(70 + i * 12)
        d = Vector((math.cos(rz), math.sin(rz), 0)) * 0.12
        cyl('db_bar', 0.014, 0.26, (x, y, 0.05), chrome, seg=24, rot=(math.radians(90), 0, rz - math.radians(90)), bev=0.001)
        for s in (-1, 1):
            cyl('db_head', 0.05, 0.07, (x + d.x * s, y + d.y * s, 0.05), iron, seg=6, rot=(math.radians(90), 0, rz - math.radians(90)), bev=0.006)
    band = principled('band', hexc('#e0a14a'), 0.55)
    tor = bpy.ops.mesh.primitive_torus_add(major_radius=0.13, minor_radius=0.012, location=(-0.25, -0.15, 0.012))
    bpy.context.active_object.data.materials.append(band); bpy.context.active_object.scale = (1, 0.6, 0.5)
    towel = principled('towel', hexc('#f3efe7'), 0.95); noise_bump(towel, 400, 0.4, 2)
    box('towel', (0.34, 0.24, 0.05), (-0.55, -0.1, 0.031), towel, 0.02, rot=(0, 0, math.radians(-12)))
    camera((-0.2, -2.3, 1.05), (0.0, 0.55, 0.2), lens=40, dof=2.5, fstop=4)
    render(1800, 1200)

elif SCENE == 'cleaning':
    sc.view_settings.exposure = -0.55
    marble = principled('marble', hexc('#f2f0ec'), 0.22, **{'Coat Weight': 0.4})
    nt = marble.node_tree; N, L = nt.nodes, nt.links
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 650; n.inputs['Detail'].default_value = 2
    ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = 0.62; ramp.color_ramp.elements[0].color = (*hexc('#e9e7e2'), 1)
    ramp.color_ramp.elements[1].position = 0.7; ramp.color_ramp.elements[1].color = (*hexc('#9c9890'), 1)
    L.new(n.outputs['Fac'], ramp.inputs['Fac']); L.new(ramp.outputs['Color'], N['Principled BSDF'].inputs['Base Color'])
    box('counter', (3.0, 1.2, 0.04), (0, 0.3, -0.02), marble, 0.004)
    tile = principled('tile', hexc('#e9eef5'), 0.18, **{'Coat Weight': 0.5})
    grout = principled('grout', hexc('#c8ccd2'), 0.9)
    box('backwall', (3.2, 0.05, 1.4), (0, 0.92, 0.7), grout, 0)
    for r in range(9):
        for c in range(13):
            box('tile', (0.235, 0.012, 0.145), (-1.5 + c * 0.25 + (0.125 if r % 2 else 0), 0.89, 0.08 + r * 0.155), tile, 0.006)
    set_world(hexc('#e8f0ff'), 0.7)
    light('AREA', (-1.4, -0.4, 1.4), 120, hexc('#fff5e8'), size=1.4, rot=Euler((math.radians(60), 0, math.radians(-60))))
    light('AREA', (1.4, -1.0, 1.0), 40, hexc('#e4ecff'), size=1.6, rot=Euler((math.radians(65), 0, math.radians(50))))
    glass = principled('amber', hexc('#8a4a14'), 0.05, **{'Transmission Weight': 1.0, 'IOR': 1.5})
    blackp = principled('pump', hexc('#16181b'), 0.35)
    cyl('bottle', 0.07, 0.24, (-0.35, 0.45, 0.12), glass, bev=0.02)
    cyl('neck', 0.022, 0.05, (-0.35, 0.45, 0.265), glass, bev=0.005)
    cyl('pump', 0.028, 0.03, (-0.35, 0.45, 0.3), blackp, bev=0.004)
    cyl('pumpstem', 0.009, 0.05, (-0.35, 0.45, 0.335), blackp, seg=24, bev=0.002)
    box('nozzle', (0.09, 0.024, 0.024), (-0.31, 0.45, 0.37), blackp, 0.008)
    label = principled('label', hexc('#f1ebe0'), 0.6)
    cyl('label', 0.0712, 0.09, (-0.35, 0.45, 0.12), label, bev=0)
    cloth_cols = ['#2f7de1', '#e9eef6', '#9cc3f2', '#ffffff']
    for i, col in enumerate(cloth_cols):
        m = principled(f'cloth{i}', hexc(col), 0.95, **{'Sheen Weight': 1.0, 'Sheen Roughness': 0.4}); noise_bump(m, 900, 0.9, 3)
        box('cloth', (0.3, 0.24, 0.028), (0.25 + random.uniform(-0.01, 0.01), 0.35, 0.016 + i * 0.03), m, 0.012, rot=(0, 0, math.radians(random.uniform(-5, 5))))
    sponge = principled('sponge', hexc('#f2c94c'), 0.9); noise_bump(sponge, 160, 0.6, 3)
    scrub = principled('scrub', hexc('#2e7d5b'), 0.95); noise_bump(scrub, 300, 0.6, 2)
    box('sponge', (0.14, 0.09, 0.035), (0.5, 0.08, 0.0175), sponge, 0.01, rot=(0, 0, math.radians(18)))
    box('scrub', (0.14, 0.09, 0.012), (0.5, 0.08, 0.041), scrub, 0.004, rot=(0, 0, math.radians(18)))
    brushw = wood('brush', hexc('#9a6d44'), hexc('#d6aa79'))
    box('brush', (0.2, 0.07, 0.035), (-0.05, 0.12, 0.0175), brushw, 0.012, rot=(0, 0, math.radians(-14)))
    bristle = principled('bristle', hexc('#2b2f36'), 0.8); noise_bump(bristle, 900, 0.9, 1)
    box('bristles', (0.19, 0.06, 0.02), (-0.05, 0.12, -0.0), bristle, 0.004, rot=(0, 0, math.radians(-14)))
    cyl('plant_pot', 0.06, 0.1, (0.78, 0.55, 0.05), label, bev=0.01)
    leaf = principled('leaf', hexc('#4f7a3f'), 0.45)
    for i in range(7):
        a = i / 7 * math.tau
        o = sphere('leaf', 0.045, (0.78 + math.cos(a) * 0.05, 0.55 + math.sin(a) * 0.05, 0.13 + (i % 3) * 0.02), leaf); o.scale = (1.4, 0.6, 0.25)
        o.rotation_euler = (0.4, 0, a)
    camera((0.12, -0.95, 0.36), (0.12, 0.35, 0.1), lens=42, dof=1.0, fstop=3.5)
    render(1800, 1200)

elif SCENE == 'devices':
    sc.render.film_transparent = True
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0
    set_world(hexc('#dfe6f5'), 0.6)
    alu = principled('alu', hexc('#c9ccd3'), 0.32, 0.95)
    dark = principled('bezel', hexc('#050506'), 0.55)
    keyb = principled('keys', hexc('#0e0f11'), 0.72)
    screen = image_emissive('screen', opts['--screen'], 1.15)
    # laptop: base + hinge + lid (16:10 screen)
    W, D = 1.56, 1.04
    base = box('base', (W, D, 0.03), (0, 0, 0.015), alu, 0.012)
    box('deck', (W - 0.16, 0.5, 0.001), (0, 0.06, 0.0305), principled('deckm', hexc('#9fa3ab'), 0.35, 0.9), 0.0005)
    kw, gap = 0.088, 0.012
    for r in range(6):
        cols = 14 if r else 15
        width = (W - 0.22)
        k = (width - gap * (cols - 1)) / cols
        for c in range(cols):
            x = -width / 2 + k / 2 + c * (k + gap)
            if r == 5 and 4 <= c <= 8:
                if c == 4: box('space', (k * 5 + gap * 4, kw * (0.62 if r == 0 else 1), 0.004), (x + 2 * (k + gap), 0.27 - r * (kw * 0.95 + gap), 0.032), keyb, 0.002)
                continue
            box('key', (k, kw * (0.62 if r == 0 else 1) * 0.9, 0.0025), (x, 0.27 - r * (kw * 0.95 + gap) + (0.017 if r == 0 else 0), 0.032), keyb, 0.002)
    box('trackpad', (0.56, 0.32, 0.0015), (0, -0.33, 0.0305), principled('tp', hexc('#b9bcc3'), 0.25, 0.9), 0.006)
    tilt = math.radians(-12)
    lid = bpy.data.objects.new('lid', None); link(lid); lid.location = (0, D / 2 - 0.01, 0.03); lid.rotation_euler = (tilt, 0, 0)
    lidb = box('lidback', (W, 0.016, 1.0), (0, 0.008, 0.5), alu, 0.01); lidb.parent = lid
    bez = box('bezelf', (W - 0.012, 0.004, 0.988), (0, -0.002, 0.5), dark, 0.006); bez.parent = lid
    me = bpy.data.meshes.new('scr'); bm = bmesh.new()
    sw, sh = W - 0.06, (W - 0.06) * 680 / 1180 * 1.0 + 0.04 * 0
    sh = min(sh, 0.93)
    v = [bm.verts.new(p) for p in ((-sw / 2, 0, 0), (sw / 2, 0, 0), (sw / 2, 0, sh), (-sw / 2, 0, sh))]
    f = bm.faces.new(v); uv = bm.loops.layers.uv.new()
    for l, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = c
    bm.to_mesh(me); bm.free()
    so = link(bpy.data.objects.new('screen', me)); so.data.materials.append(screen); so.parent = lid
    so.location = (0, -0.0045, 0.5 - sh / 2 + 0.01); so.data.polygons[0].normal_flip() if False else None
    so.rotation_euler = (0, 0, 0)
    # phone standing slightly in front, angled
    pw, ph = 0.36, 0.75
    phone = bpy.data.objects.new('phone', None); link(phone)
    phone.location = (1.0, -0.62, 0.0); phone.rotation_euler = (math.radians(-13), 0, math.radians(-22))
    pbody = box('pbody', (pw, 0.03, ph), (0, 0, ph / 2), principled('ptitan', hexc('#2b2d33'), 0.3, 0.9), 0.05); pbody.parent = phone
    pglass = box('pglass', (pw - 0.012, 0.002, ph - 0.012), (0, -0.015, ph / 2), dark, 0.045); pglass.parent = phone
    me2 = bpy.data.meshes.new('pscr'); bm = bmesh.new()
    sw2, sh2 = pw - 0.03, ph - 0.03
    v = [bm.verts.new(p) for p in ((-sw2 / 2, 0, 0), (sw2 / 2, 0, 0), (sw2 / 2, 0, sh2), (-sw2 / 2, 0, sh2))]
    f = bm.faces.new(v); uv = bm.loops.layers.uv.new()
    for l, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = c
    bm.to_mesh(me2); bm.free()
    ps = link(bpy.data.objects.new('pscreen', me2)); ps.data.materials.append(image_emissive('pscreen', opts['--phone'], 1.15))
    ps.parent = phone; ps.location = (0, -0.0165, 0.015)
    # shadow catcher ground
    g = box('ground', (12, 12, 0.01), (0, 0, -0.005), principled('g', (1, 1, 1), 0.9), 0); g.is_shadow_catcher = True
    light('AREA', (-1.6, -1.8, 2.6), 520, hexc('#fff6ec'), size=2.6, rot=Euler((math.radians(40), 0, math.radians(-40))))
    light('AREA', (2.2, -0.6, 1.6), 200, hexc('#dfe6ff'), size=2.0, rot=Euler((math.radians(60), 0, math.radians(70))))
    light('AREA', (0, 2.5, 2.5), 260, hexc('#ffffff'), size=3, rot=Euler((math.radians(-35), 0, math.radians(180))))
    camera((0.45, -3.4, 1.45), (0.2, 0.05, 0.45), lens=48)
    render(2000, 1400)
