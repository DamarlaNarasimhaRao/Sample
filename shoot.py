"""shoot.py : renders frames.   python3 shoot.py work frames 40,120,300 [--scale 50] [--samples 20] [--gpu]
frames: 40,120 = these   0/40 = part 0 of 40 (every 40th frame)   shots = one picture from the middle of every shot   all = all missing ones
--scale 200 gives 1080 x 1920 from a 540 x 960 plan. Inside an installed Blender: blender -b -P shoot.py -- work frames all --gpu"""
import bpy, sys, os, json, math, time
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]; W, out, sel = os.path.abspath(A[0]), os.path.abspath(A[1]), A[2]; opt = lambda k, d: int(A[A.index(k)+1]) if k in A else d
P = json.load(open(W+'/plan.json')); F = P['frames']; N = len(F); fps = P['fps']; os.makedirs(out, exist_ok=True)
if sel == 'shots': t = [q['t'] for q in P['shots']]+[N/fps]; fr = [min(N-1, int((a+(b-a)*.55)*fps)) for a, b in zip(t, t[1:])]
elif sel == 'all': fr = [n for n in range(N) if not os.path.exists(f'{out}/f{n:04d}.jpg')]
elif '/' in sel: a, b = map(int, sel.split('/')); fr = list(range(a, N, b))
else: fr = [int(v) for v in sel.split(',')]
bpy.ops.wm.open_mainfile(filepath=W+'/world.blend'); S = bpy.context.scene; R = S.render; R.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'
if '--gpu' in A:
    pr = bpy.context.preferences.addons['cycles'].preferences
    for k in ('OPTIX', 'CUDA', 'METAL', 'HIP', 'ONEAPI'):
        try: pr.compute_device_type = k; pr.refresh_devices()
        except Exception: continue
        if any(d.type == k for d in pr.devices): [setattr(d, 'use', d.type == k) for d in pr.devices]; c.device = 'GPU'; print('GPU:', k); break
    else: print('no graphics card found, using the processor')
c.samples = opt('--samples', 20); c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.max_bounces = 5; c.diffuse_bounces = 3; c.glossy_bounces = 2; c.transmission_bounces = 3; c.transparent_max_bounces = 16; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; big = opt('--scale', 100); R.resolution_percentage = big; R.use_persistent_data = True; R.use_simplify = True; c.texture_limit_render = '1024' if big <= 100 else '2048'
O = bpy.data.objects; cam = O['CAM']; PP = {o['p']: o for o in O if 'p' in o}; IM = {}; WL = {}; sky = S.world.node_tree.nodes['SKY'].color_ramp.elements; bg = S.world.node_tree.nodes['Background']; V = lambda q: Vector((q[0], -q[2], q[1])); mv = [O.get(f'MOVER_{i}') for i in range(len(P['movers']))]; special = [o for o in O if 'when' in o or 'wall' in o]; COL = {k.name[6:]: k for k in bpy.data.collections if k.name.startswith('PLACE_')}
def tree(o): return [o]+[k for q in o.children for k in tree(q)]
TR = [tree(m) for m in mv]
for i, t in enumerate(TR): WL[i] = [(q, Matrix([q['rest'][k:k+4] for k in range(0, 16, 4)]), Vector(q['centre']), Vector(q['axle']), Vector(q['up'])) for q in t if 'wheel' in q]
spin = [[0.0]*N for _ in mv]                        # metres driven, with the picture never turning more than 27 degrees a frame (else wheels seem to run backwards)
for i in range(len(mv)):
    r = max([q['wheel'] for q, *_ in WL[i]] or [.3])
    for n in range(1, N): spin[i][n] = spin[i][n-1]+min(F[n]['movers'][i][4]/fps, math.radians(27)*r)
#            sun power, colour, height, side ; sky low, middle, top ; sky power ; people glow
L = dict(day=(4.3, (1, .93, .82), 44, -32, (.80, .86, .88), (.45, .70, .93), (.10, .33, .78), .95, .5), noon=(5, (1, .97, .92), 24, -20, (.82, .87, .88), (.42, .68, .93), (.08, .30, .78), 1.0, .52),
         evening=(3.0, (1, .42, .16), 74, 58, (1.0, .42, .12), (.80, .24, .22), (.16, .10, .36), .85, .32), night=(.7, (.45, .6, 1), 40, -40, (.05, .07, .16), (.02, .03, .10), (.008, .012, .05), .9, .16))
mix = lambda a, b, k: tuple(x+(y-x)*k for x, y in zip(a, b)) if isinstance(a, (tuple, list)) else a+(b-a)*k
def light(t):
    now = [q for q in P['lights'] if q[0] <= t][-1]; nx = [q for q in P['lights'] if q[0] > t]; a = L[now[1]]
    if not nx: return a
    s = max(now[0], nx[0][0]-4); k = min(1, max(0, (t-s)/max(nx[0][0]-s, 1e-6))); k = k*k*(3-2*k); return [mix(x, y, k) for x, y in zip(a, L[nx[0][1]])]
import numpy as np
def grab(m):
    o = []
    for k in range(m['shapes']): a = np.empty(len(m.vertices)*3, np.float32); m.attributes[f'shape{k}'].data.foreach_get('vector', a); o.append(a)
    return o
MOVES = [(m, grab(m)) for m in bpy.data.meshes if 'shapes' in m]
def alive(t):                                       # animals: blend between the two nearest shapes, so the movement is smooth
    for m, S_ in MOVES:
        n = len(S_); x = t/m['sec']
        if m['loop']: x = x % 1*n; a, b = int(x) % n, (int(x)+1) % n; w = x-int(x)
        else: x = x % 2; x = (x if x < 1 else 2-x)*(n-1); a = min(int(x), n-1); b = min(a+1, n-1); w = x-a
        m.vertices.foreach_set('co', S_[a]*(1-w)+S_[b]*w); m.update()
def pose(n):
    f = F[n]; t = n/fps; alive(t); pl = f['place']; q = light(t); inside = pl != 'out'
    for k, col in COL.items(): col.hide_render = k not in (pl, 'people')
    p = V(f['cam'][0]); cam.location = p; cam.rotation_quaternion = (V(f['cam'][1])-p).to_track_quat('-Z', 'Y'); cam.data.angle_y = math.radians(f['cam'][2]); sun = O['SUN']; sun.data.energy, sun.data.color = q[0], q[1]; sun.rotation_euler = (math.radians(q[2]), 0, math.radians(q[3])); sun.hide_render = inside and any(l['place'] == pl for l in P['lamps'])
    for e, col in zip(sky, q[4:7]): e.color = (*col, 1)
    bg.inputs[1].default_value = q[7]*(.6 if sun.hide_render else 1)
    for o in special:
        if 'when' in o: o.hide_render = not o['when'][0] <= t < o['when'][1]
        if 'wall' in o: x = f['cam'][0]; o.visible_camera = x[1] < o['wall'][2] if o['ceiling'] else x[0]*o['wall'][0]+x[2]*o['wall'][1] < o['wall'][2]; o.visible_shadow = o.visible_diffuse = o.visible_glossy = o.visible_camera
    for o in PP.values(): o.hide_render = True
    for g, x, y, z, fl, h in f['people']:
        o = PP[g.split('/')[0]]; o.hide_render = False; o.location = (x, -z, y); d = p-o.location; o.rotation_euler = (0, 0, math.atan2(d.x, -d.y)); o.scale = (-h if fl else h, h, h); nt = o.data.materials[0].node_tree
        if g not in IM: IM[g] = bpy.data.images.load(f'{W}/cards/{g}.png')
        nt.nodes['IMG'].image = IM[g]; nt.nodes['GLOW'].inputs[1].default_value = .42 if sun.hide_render else q[8]
    for i, (o, m) in enumerate(zip(mv, f['movers'])):
        hide = m[8] != pl or math.hypot(m[0]-f['cam'][0][0], m[2]-f['cam'][0][2]) > 260
        home = COL.get(P['movers'][i]['place'])
        for k in TR[i]:
            k.hide_render = hide
            if not hide and home and home.name not in ('PLACE_'+pl,) and k.name not in COL[pl].objects: COL[pl].objects.link(k)      # a carried thing goes through the door too
        o.location = (m[0], -m[2], m[1]); o.rotation_euler = (m[6], -math.radians(m[7]), math.radians(m[3]))
        for w, rest, ce, ax, up in WL[i]: T = Matrix.Translation(ce); a = Matrix.Rotation(spin[i][n]/w['wheel'], 4, ax); s = Matrix.Rotation(m[5], 4, up) if w['front'] else Matrix(); w.matrix_local = T @ s @ a @ T.inverted() @ rest
    bpy.context.view_layer.update()
for n in fr: t0 = time.time(); pose(n); R.filepath = f'{out}/f{n:04d}.jpg'; bpy.ops.render.render(write_still=True); print('FRAME', n, round(time.time()-t0, 1), 's', flush=True)
