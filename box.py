"""box.py : the cheap box blueprint. Write a story file, check it, watch it, then hand the same plan to Blender.
Metres. x right, y up, z towards the viewer (three.js style). Turn is degrees around y. Vehicles and animals face +x at turn 0.
python3 story.py check | sheet | video | plan          (needs numpy, opencv-python-headless, pillow; ffmpeg for video)"""
import sys, math, json, subprocess, collections, os, re
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, features

def ss(a, b, x):                                   # smooth step 0..1
    k = min(1, max(0, (x - a) / ((b - a) or 1e-9))); return k * k * (3 - 2 * k)
def lin(keys, t):                                  # straight lines through [(t, v...)]
    if t <= keys[0][0]: return np.array(keys[0][1:], float)
    for a, b in zip(keys, keys[1:]):
        if t < b[0]: return np.array(a[1:], float) + (np.array(b[1:], float) - np.array(a[1:], float)) * (t - a[0]) / ((b[0] - a[0]) or 1e-9)
    return np.array(keys[-1][1:], float)
def smooth(keys, T):                               # flowing path: constant speed stays constant, lane changes are soft
    t = np.array([k[0] for k in keys], float); out = []
    for c in (1, 2):
        v = np.array([k[c] for k in keys], float)
        if len(t) == 1: out.append(np.full(len(T), v[0])); continue
        d = np.diff(v) / np.diff(t); m = np.empty(len(t)); m[0], m[-1] = d[0], d[-1]
        for i in range(1, len(t) - 1): m[i] = 0 if d[i - 1] * d[i] <= 0 else 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])
        i = np.clip(np.searchsorted(t, T, 'right') - 1, 0, len(t) - 2); h = t[i + 1] - t[i]; u = np.clip((T - t[i]) / h, 0, 1)
        y = (2*u**3-3*u**2+1)*v[i] + (u**3-2*u**2+u)*h*m[i] + (-2*u**3+3*u**2)*v[i+1] + (u**3-u**2)*h*m[i+1]
        out.append(np.where(T > t[-1], v[-1] + m[-1] * (T - t[-1]) * (len(t) > 1 and abs(m[-1]) > 0), np.where(T < t[0], v[0] + m[0] * (T - t[0]), y)))
    return out[0], out[1]

class Story:
    def __init__(s, length, title='', size=(540, 960), fps=24, font=None, latin=None, assets='assets'):
        s.assets = assets; s.boxed = []
        s.L, s.title, s.fps, (s.W, s.H) = length, title, fps, size; s.N = int(round(length * fps)); s.T = np.arange(s.N) / fps
        s.beats, s.things, s.flats, s.movers, s.people, s.shots, s.says, s.sounds, s.lights = [], [], [], [], [], [], [], [], [(0, 'day')]; H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fonts'); s.font, s.latin = font or os.path.join(H, 'NotoSansTelugu-Bold.ttf'), latin or os.path.join(H, 'NotoSans-Bold.ttf'); s.titles, s.props, s.lamps, s.rooms = [], [], [], {}
    # ---------- writing the story
    def must(s, kind, a, b, who, other=None): s.__dict__.setdefault('musts', []).append(dict(kind=kind, a=a, b=b, who=who, other=other))      # ear point low lowered whole
    def beat(s, a, b, what, why): s.beats.append((a, b, what, why))
    def flat(s, x0, x1, z0, z1, colour, y=0.0, place='out', rough=.9, bumpy=.15): s.flats.append(dict(x=(x0, x1), z=(z0, z1), y=y, c=colour, place=place, rough=rough, bumpy=bumpy))
    def lamp(s, x, y, z, power=60, colour=(255, 225, 180), size=1.2, place='out'): s.lamps.append(dict(x=x, y=y, z=z, power=power, colour=colour, size=size, place=place))
    def room(s, place, x, z, l, w, h=2.8, wall=(225, 205, 165), floor=(130, 60, 45), doors=(), power=130, dado=None):
        """a closed room, l along x, w along z. A wall is left out of the picture when the camera stands behind it. doors: [(side, middle, width)], side = 'back' 'front' 'left' 'right', middle measured along that wall from the middle of the room"""
        s.rooms[place] = (x, z, l, w, h); s.flat(x-l/2-3, x+l/2+3, z-w/2-3, z+w/2+4, floor, place=place, rough=.4, bumpy=.03); d = .12
        for side, nx, nz, length in (('back', 0, -1, l), ('front', 0, 1, l), ('left', -1, 0, w), ('right', 1, 0, w)):
            gaps = sorted((m-k/2, m+k/2) for a, m, k in doors if a == side); a = -length/2 - (d if nz else 0); parts = []
            for g0, g1 in gaps: parts += [(a, g0, 0, h), (g0, g1, 2.1, h)]; a = g1
            parts.append((a, length/2 + (d if nz else 0), 0, h)); far = (w if nz else l)/2 + d/2
            for a, b, y0, y1 in parts:
                if b-a < .02: continue
                if dado and y0 == 0: m = (a+b)/2; g = far-d/2-.006; q = s.box(f'{place} dado {side}', 'dado', x+(m if nz else nx*g), z+(nz*g if nz else m), (b-a) if nz else .012, 1.0, .012 if nz else (b-a), place=place, colour=dado, tag=False, solid=False, view=False); q['wall'] = (nx, nz, (x*nx+z*nz)+far-d/2)
                m = (a+b)/2; q = s.box(f'{place} wall {side}', 'wall', x+(m if nz else nx*far), z+(nz*far if nz else m), (b-a) if nz else d, y1-y0, d if nz else (b-a), y=y0, place=place, colour=wall, tag=False); q['wall'] = (nx, nz, (x*nx+z*nz)+far-d/2)
        q = s.box(f'{place} ceiling', 'ceiling', x, z, l+.24, .1, w+.24, y=h, place=place, colour=(235, 230, 215), tag=False, solid=False); q['wall'] = None; s.lamp(x, h-.12, z, power, size=min(l, w)*.6, place=place)
    def prop(s, name, keys, size=None, asset=None, colour=(220, 60, 50), place='out', held_by=None, grip=None):
        """a thing that is moved by somebody or something: ball, ladder, bag. keys [(t, x, y, z, turn, tilt)], straight lines between them. held_by = a person: then x = to the right in the picture, y = height above his feet, z = towards the camera (.1 = in front of him). grip='L' 'R' 'both': x, y are then measured from that hand (L = left in the picture), whatever the pose is; it moves with the hand. The camera cannot follow a held thing, only its holder"""
        b = s.card(asset, size)['box']; s.props.append(dict(n=name, k=name, b=tuple(b), keys=[tuple(k)+(0,)*(6-len(k)) for k in keys], c=colour, place=place, asset=asset, held=held_by, grip=grip))
    def body(s, p, t):
        """hands and chin of a person now, as share of his height. Own characters with other proportions: hands.json beside the story {who: {pose: {'L': [x, y], 'R': [x, y], 'chin': y}}}"""
        if not hasattr(s, 'own'): s.own = json.load(open('hands.json')) if os.path.exists('hands.json') else {}
        q = s.own.get(p['n'], {}).get(p['pose'])
        if q: return q['L'], q['R'], q['chin']
        j = bones(p['pose'], p['u'], t, sum(map(ord, p['n']))); return j['lh'], j['rh'], j['head'][1]-.13
    def show_from(s, name, a, b=1e9):
        """a still thing exists only from a to b seconds"""
        for q in s.things:
            if q['n'] == name: q['when'] = (a, b)
    def box(s, name, kind, x, z, l, h, w, y=0.0, turn=0, place='out', asset=None, solid=True, see=False, colour=None, scale=1, tag=True, view=True):
        """a still thing: l along x, h up, w along z. asset = library code or GLB name. see = see-through (tree crown). solid = nobody may enter. view=False: not in the way of the camera line"""
        s.things.append(dict(n=name, k=kind, b=(-l/2, l/2, 0, h, -w/2, w/2), x=x, y=y, z=z, turn=turn, place=place, asset=asset, solid=solid, see=see, c=colour, scale=scale, tag=tag, view=view)); return s.things[-1]
    def card(s, code, size):
        """the data card assets/CODE.json, or a plain box of this size as long as the file is not there"""
        f = f'{s.assets}/{code}.json'
        if code and os.path.exists(f): return json.load(open(f))
        if code and os.path.exists('sizes.json'):                                     # known real sizes, although the model is not here yet
            z = json.load(open('sizes.json'))
            if code in z: s.boxed.append(code); return dict(code=code, front=z[code].get('front', '+z'), box=z[code]['box'])
        if size is None: raise SystemExit(f'{f} is missing and no size=(long, high, wide) is given')
        if code: s.boxed.append(code)
        return dict(code=code, front='+x', box=[-size[0]/2, size[0]/2, 0, size[1], -size[2]/2, size[2]/2])
    def asset(s, name, code, x, z, size=None, turn=0, y=0.0, place='out', solid=True, see=False, scale=1, tag=True, box=None, colour=None, view=True, tree=False, inside=None):
        """a still thing from the asset folder, with its real size. box = [x0,x1,y0,y1,z0,z1] if only a part is solid (house without its yard, open stall). tree=True: trunk is solid, crown is not.
        The full size must be free of other things. inside = name of the thing it stands in on purpose (pot in a yard, goods in a shop)"""
        c = s.card(code, size); f = tuple(q*scale for q in c['box']); cx, cz = (f[0]+f[1])/2, (f[4]+f[5])/2; b = tuple(q*scale for q in box) if box else (cx-.3, cx+.3, 0, f[3]*.9, cz-.3, cz+.3) if tree else f
        s.things.append(dict(n=name, k=name, b=b, full=f, tree=tree, inside=inside, x=x, y=y, z=z, turn=turn, place=place, asset=code, solid=solid, see=see, c=colour, scale=scale, tag=tag, view=view)); return s.things[-1]
    # ---------- filling a place, always by real size, never by guess
    def _reach(s, code, size, turn, scale=1):
        b = dict(b=tuple(q*scale for q in s.card(code, size)['box']), x=0, z=0, turn=turn); c = corners(b); return min(q[0] for q in c), max(q[0] for q in c), min(q[1] for q in c), max(q[1] for q in c)
    def row(s, codes, x0, x1, z, side='back', gap=.8, place='out', size=(6, 4, 6), trees=(), **k):
        """houses, shops, trees side by side from x0 to x1. Their fronts stand on the line z. side 'back' = behind the road, looks to us; 'front' = on our side, looks to the road. A code that does not fit any more is left out; the list repeats"""
        x, i, miss, out = x0, 0, 0, []; turn = 0 if side == 'back' else 180
        while x < x1 and miss < len(codes):
            c = codes[i % len(codes)]; i += 1; a, b, d, e = s._reach(c, size, turn, k.get('scale', 1))
            if x+(b-a) > x1: miss += 1; continue
            miss = 0; out.append(s.asset(f'{c} {len(s.things)}', c, x-a, z-e if side == 'back' else z-d, size=size, turn=turn, place=place, tree=c in trees or c.startswith('TR-'), **k)); x += (b-a)+gap
        return out
    def furnish(s, place, wall, items, size=(.8, 1, .5)):
        """things against a wall of s.room: items [(code, along)] or [(code, along, height)] for things that hang. along is measured from the middle of the wall, seen from inside the plan (x or z)"""
        X, Z, l, w, h = s.rooms[place]; turn = dict(back=0, left=90, right=-90, front=180)[wall]
        for it in items:
            c, al, y = (*it, 0)[:3]; a, b, d, e = s._reach(c, size, turn)
            x, z = {'back': (X+al-(a+b)/2, Z-w/2-d+.03), 'front': (X+al-(a+b)/2, Z+w/2-e-.03), 'left': (X-l/2-a+.03, Z+al-(d+e)/2), 'right': (X+l/2-b-.03, Z+al-(d+e)/2)}[wall]; s.asset(f'{c} {len(s.things)}', c, x, z, size=size, turn=turn, y=y, place=place, view=y < 1.2 and s.card(c, size)['box'][3] > .6)
    def scatter(s, codes, x0, x1, z0, z1, n, seed=1, keep=.6, place='out', size=(1, 1, 1), turns=True, **k):
        """n small or middle things at free spots: not in other things, not on the way of any person or vehicle. Call it LAST, after people, vehicles and shots"""
        import random; r = random.Random(seed); done = 0; ways = [(q[1], q[2], .5) for p in s.people for a, b in zip(p['path'], p['path'][1:]+p['path'][-1:]) if a[4] == place == b[4] for u in np.linspace(0, 1, 12) for q in [np.array(a[:3], float)+(np.array(b[:3], float)-np.array(a[:3], float))*u]]+[(m['x'][n_], m['z'][n_], max(m['b'][5], 1)) for m in s.movers if m['place'] == place for n_ in range(0, s.N, 4)]
        lines = [(np.array(q['e'][m]), np.array(q['l'][m])) for q in s.shots if q['place'] == place and not q['follow'] for m in (0, 1)]
        for _ in range(n*60):
            if done == n: break
            c = r.choice(codes); x, z, t = r.uniform(x0, x1), r.uniform(z0, z1), r.uniform(0, 360) if turns else 0; f = s.card(c, size)['box']; me = dict(b=tuple(f), full=tuple(f), tree=c.startswith('TR-0') and f[3] > 4, x=x, y=0, z=z, turn=t, n='', inside=None, place=place); rad = .5*min(3, math.hypot(f[1]-f[0], f[5]-f[4]))
            if any(clash(me, b, keep) for b in s.things if b['place'] == place and b.get('full', b['b'])[3] > .05 and b['k'] != 'ceiling' and (b['solid'] or 'road' not in b['n'].lower())): continue
            if any('road' in b['n'].lower() and not b['solid'] and hit(dict(me, y=0), dict(b, b=(*b['b'][:2], 0, 9, *b['b'][4:]))) for b in s.things if b['place'] == place): continue
            if any(math.hypot(x-a, z-b) < rad+w for a, b, w in ways): continue
            if f[3] > .5 and any(min(math.hypot(x-(E+(L-E)*u)[0], z-(E+(L-E)*u)[2]) for u in np.linspace(0, 1, 14)) < rad+.4 for E, L in lines): continue
            s.asset(f'{c} {len(s.things)}', c, x, z, size=size, turn=t, place=place, tree=me['tree'], **k); done += 1
        if done < n: print(f'scatter: only {done} of {n} found a free spot')
        return done
    def mover(s, name, path, size=None, asset=None, colour=None, place='out', wheelbase=None, turn=None, y=0.0, riders=(), engine=True):
        """drives along path [(t, x, z), ...]. It steers for real: the front axle follows the path, the rear is pulled behind. It exists for the whole film.
        engine=False: no motor sound (cycle, cart; animals have none anyway). riders: [(who, along, up, side, height), ...] : people cards that sit in it"""
        c = s.card(asset, size); b = c['box']; yaw = 90 if c['front'] == '+z' else 0; b = [b[4], b[5], b[2], b[3], -b[1], -b[0]] if yaw else b; x, z = smooth(path, s.T); L = wheelbase or (b[1]-b[0])*.6
        still = np.ptp(x) + np.ptp(z) < .05; h = np.zeros(s.N)
        if turn is not None: h[:] = turn
        elif not still:
            i = next(k for k in range(s.N) if math.hypot(x[k]-x[0], z[k]-z[0]) > .02); a = math.atan2(z[i]-z[0], x[i]-x[0]); fx, fz = x + math.cos(a)*L/2, z + math.sin(a)*L/2
            rx, rz = x[0] - math.cos(a)*L/2, z[0] - math.sin(a)*L/2; cx, cz = x.copy(), z.copy(); pa = a
            for n in range(s.N):
                if n and math.hypot(x[n]-x[n-1], z[n]-z[n-1]) > 1e-4: pa = math.atan2(z[n]-z[n-1], x[n]-x[n-1])
                fxn, fzn = x[n] + math.cos(pa)*L/2, z[n] + math.sin(pa)*L/2; d = math.hypot(fxn-rx, fzn-rz) or 1; rx, rz = fxn - (fxn-rx)/d*L, fzn - (fzn-rz)/d*L
                cx[n], cz[n] = (fxn+rx)/2, (fzn+rz)/2; h[n] = -math.degrees(math.atan2(fzn-rz, fxn-rx))
            x, z = cx, cz
        v = np.hypot(np.gradient(x), np.gradient(z)) * s.fps; w = np.gradient(np.unwrap(np.radians(h))) * s.fps; k = np.ones(5)/5; w = np.convolve(np.pad(w, 2, mode='edge'), k, 'valid')
        s.movers.append(dict(n=name, k=name, b=tuple(b), x=x, z=z, y=y, h=h, v=v, steer=np.clip(np.arctan2(L*w, np.maximum(v, 1))*2, -.6, .6), lean=np.clip(v*w*.007, -.06, .06), c=colour, place=place, asset=asset, yaw=yaw, engine=engine and 'phases' not in c and c.get('cat') != 'Animals', riders=list(riders))); return s.movers[-1]
    def person(s, name, path, poses=((0, 'stand'),), height=1.65, colour=(90, 140, 230), faces=(), place='out', real=None, look=None):
        """path [(t, x, z) or (t, x, z, y) or (t, x, z, y, 'other place')]; a new place = he went through a door (place = where he starts). look: see figure.py. poses [(t, pose)], faces [(t, face)]. real = height of the drawn body if smaller than the card (children)"""
        P = [tuple(p) + ((0.0,) if len(p) == 3 else ()) for p in path]; pl = place; Q = []
        for p in P: pl = p[4] if len(p) > 4 else pl; Q.append((*p[:4], pl))
        s.people.append(dict(n=name, path=Q, poses=list(poses), faces=list(faces), h=height, c=colour, real=real or height, look=look or {}))
    def shot(s, t, name, eye, look, fov=45, focus=None, place='out', follow=None, eye2=None, look2=None, fov2=None):
        """camera from t to the next shot. eye2/look2/fov2 = where it ends (slow move). follow = name: eye and look are measured from him. focus = name that must stay visible"""
        s.shots.append(dict(t=t, n=name, e=(eye, eye2 or eye), l=(look, look2 or look), f=(fov, fov2 or fov), focus=focus, place=place, follow=follow)); s.shots.sort(key=lambda q: q['t'])
    def say(s, a, b, who, text, at=(.5, .15)): s.says.append(dict(a=a, b=b, who=who, text=text, at=at))
    def title_word(s, a, b, text, y=.2): s.titles.append(dict(a=a, b=b, text=text, y=y))
    def sound(s, t, name, vol=1.0, pan=0.0, length=None): s.sounds.append(dict(t=t, name=name, vol=vol, pan=pan, length=length))
    def light(s, t, name): s.lights = [q for q in s.lights if q[0] != t] + [(t, name)]; s.lights.sort()      # day, noon, evening, night
    # ---------- the state at frame n
    def who(s, p, t):
        i = max([k for k, q in enumerate(p['path']) if t >= q[0]-1e-9] or [0]); a = p['path'][i]; b = p['path'][i+1] if i+1 < len(p['path']) else a
        same = a[4] == b[4]; q = lin([a[:4], b[:4]], t) if same and b is not a else np.array(a[1:4], float)
        j = max([k for k, q2 in enumerate(p['poses']) if t >= q2[0]-1e-9] or [0]); f = [x for x in p['faces'] if t >= x[0]-1e-9]
        v = ((b[1]-a[1]), (b[2]-a[2])) if same and t < b[0] else (0, 0); return dict(n=p['n'], x=q[0], z=q[1], y=q[2], place=a[4], pose=p['poses'][j][1], u=t-p['poses'][j][0], face=f[-1][1] if f else '', h=p['h'], real=p['real'], c=p['c'], v=v)
    def state(s, n):
        t = n / s.fps; M = [dict(n=m['n'], k=m['k'], b=m['b'], x=m['x'][n], y=m['y'], z=m['z'][n], turn=m['h'][n], place=m['place'], c=m['c'], see=False, asset=m['asset'], tag=True, view=True, prop=False, tilt=0) for m in s.movers]
        for q in s.props:
            k = lin(q['keys'], t); pl = q['place']; 
            if q['held']:                                                           # measured from his feet: x = right in the picture, y up, z = towards the camera
                w = s.who(next(p for p in s.people if p['n'] == q['held']), t); E = s.cam(n)[1][0]
                if q['grip']: l, r, _ = s.body(w, t); g = dict(L=l, R=r, both=((l[0]+r[0])/2, (l[1]+r[1])/2))[q['grip']]; k = k+np.array((g[0]*w['h'], g[1]*w['h'], 0, 0, 0))
                a = 0; a = math.atan2(E[2]-w['z'], E[0]-w['x']); k = np.array((w['x']+k[2]*math.cos(a)+k[0]*math.sin(a), w['y']+k[1], w['z']+k[2]*math.sin(a)-k[0]*math.cos(a), k[3]+90-math.degrees(a), k[4])); pl = w['place']
            M.append(dict(n=q['n'], k=q['k'], b=q['b'], x=k[0], y=k[1], z=k[2], turn=k[3], tilt=k[4], place=pl, c=q['c'], see=False, asset=q['asset'], tag=True, view=False, prop=True))
        return M, [s.who(p, t) for p in s.people]
    def find(s, name, n):
        for m in s.movers:
            if m['n'] == name: return np.array((m['x'][n], (m['b'][3]) * .6 + m['y'], m['z'][n]))
        for p in s.people:
            if p['n'] == name: q = s.who(p, n/s.fps); return np.array((q['x'], q['y'] + q['real']*(.62 if q['pose'] in LOW else .86), q['z']))
        for b in s.things:
            if b['n'] == name: c = corners(b); return np.array((np.mean([q[0] for q in c]), b['y'] + b['b'][3]*.6, np.mean([q[1] for q in c])))
        for m in s.state(n)[0]:
            if m['n'] == name: return np.array((m['x'], m['y']+m['b'][3]*.5, m['z']))
        raise SystemExit(f'No person, mover or thing is called "{name}"')
    def cam(s, n):
        t = n / s.fps; i = max([k for k, q in enumerate(s.shots) if t >= q['t']-1e-6] or [0]); q = s.shots[i]; e = s.shots[i+1]['t'] if i+1 < len(s.shots) else s.L; u = (t-q['t']) / max(e-q['t'], .01); u = .5*u + .5*u*u*(3-2*u)
        m = lambda p: np.array(p[0], float) + (np.array(p[1], float) - np.array(p[0], float)) * u; E, L = m(q['e']), m(q['l']); f = q['f'][0] + (q['f'][1]-q['f'][0])*u
        if q['follow']: o = s.find(q['follow'], n)*(1, 0, 1); E, L = E+o, L+o
        return i, (E, L, f), q

LOW = ('sit', 'bite', 'crouch', 'crouch_phone', 'bend_under')
def corners(b):
    a = math.radians(b['turn']); c, n = math.cos(a), math.sin(a); x0, x1, _, _, z0, z1 = b['b']; return [(b['x']+p*c+q*n, b['z']-p*n+q*c) for p, q in ((x0, z0), (x1, z0), (x1, z1), (x0, z1))]
def lo_hi(b): return b['y'] + b['b'][2], b['y'] + b['b'][3]
def hit(a, b):                                                                       # two turned boxes
    A, B = corners(a), corners(b)
    for P in (A, B):
        for k in range(4):
            nx, nz = -(P[(k+1) % 4][1]-P[k][1]), P[(k+1) % 4][0]-P[k][0]; p = [x*nx+z*nz for x, z in A]; q = [x*nx+z*nz for x, z in B]
            if max(p) <= min(q)+1e-6 or max(q) <= min(p)+1e-6: return False
    (a0, a1), (b0, b1) = lo_hi(a), lo_hi(b); return a0 < b1-.02 and b0 < a1-.02
def crown(t): f = t['full']; cx, cz, kx, kz = (f[0]+f[1])/2, (f[4]+f[5])/2, (f[1]-f[0])*.36, (f[5]-f[4])*.36; return dict(t, b=(cx-kx, cx+kx, f[3]*.45, f[3], cz-kz, cz+kz))
def clash(a, b, keep=0):
    """do two still things stand in each other? Full real size counts, of a tree the trunk against everything and the crown against walls and roofs"""
    if a.get('inside') == b['n'] or b.get('inside') == a['n']: return False
    if keep: f = a['full']; a = dict(a, full=(f[0]-keep, f[1]+keep, f[2], f[3], f[4]-keep, f[5]+keep))
    T = lambda q: q.get('tree'); full = lambda q: dict(q, b=q.get('full', q['b'])); sh = lambda q, m=.03: dict(q, b=(q['b'][0]+m, q['b'][1]-m, q['b'][2], q['b'][3], q['b'][4]+m, q['b'][5]-m))
    if T(a) and T(b): return hit(dict(a, b=tuple(v*3 if k in (0, 1, 4, 5) else v for k, v in enumerate(a['b']))), b)
    if T(b): a, b = b, a
    if T(a): return hit(a, full(b)) or hit(crown(a), b)
    return hit(sh(full(a)), sh(full(b)))
def local(b, p):
    a = math.radians(b['turn']); c, n = math.cos(a), math.sin(a); dx, dz = p[0]-b['x'], p[2]-b['z']; return np.array((dx*c-dz*n, p[1]-b['y'], dx*n+dz*c))
def inside(b, p, m=0): q = local(b, p); x0, x1, y0, y1, z0, z1 = b['b']; return x0-m < q[0] < x1+m and y0-m < q[1] < y1+m and z0-m < q[2] < z1+m
def blocked(p, q, b):
    a, e = local(b, p), local(b, q); d = e-a; d[np.abs(d) < 1e-9] = 1e-9; x0, x1, y0, y1, z0, z1 = b['b']; l, h = np.array((x0, y0, z0)), np.array((x1, y1, z1)); t1, t2 = (l-a)/d, (h-a)/d
    return max(np.minimum(t1, t2).max(), 0) < min(np.maximum(t1, t2).min(), .985)

def shown(b, E, t):                                                                   # is this still thing in the picture at all?
    if 'when' in b and not b['when'][0] <= t < b['when'][1]: return False
    if 'wall' not in b: return True
    return E[1] < b['y'] if b['wall'] is None else E[0]*b['wall'][0]+E[2]*b['wall'][1] < b['wall'][2]

def rich(s, k):                                                                       # a house or shop is a small world of its own and counts as 3
    for b in s.things:
        if (b['asset'] or b['k']) == k and b['k'] != 'house':
            f = b.get('full', b['b']); l, h, w = f[1]-f[0], f[3]-f[2], f[5]-f[4]; return 3 if not b.get('tree') and b['asset'] and 2.3 < h < 20 and l*w > 6 and min(l, w) > 2 and l < 40 else 1
    return 1
def filled(s, n):
    """what does this picture show? -> kinds of things, and the share of the width where something stands behind the people (over the horizon, or on the back wall)"""
    W, H = 135, 240; i, cam, sh = s.cam(n); C = basis(cam, H); D = []; ids = {}; room = s.rooms.get(sh['place'])
    for b in s.things:
        if b['place'] != sh['place'] or not shown(b, C[0], n/s.fps) or b['k'] == 'ceiling' or 'road' in b['n'].lower(): continue
        for q in ([b, crown(b)] if b.get('tree') else [dict(b, b=b.get('full', b['b']))]):
            y0, y1 = lo_hi(q); pts = [(x, y, z) for x, z in corners(q) for y in (y0, y1)]; v = [screen(C, p, W, H) for p in pts]; d = min(p[2] for p in v)
            if max(p[2] for p in v) < .3: continue
            if d < .3: v = [p for p in v if p[2] > .3]
            h = cv2.convexHull(np.array([(p[0]*W, p[1]*H) for p in v]).clip(-4000, 4000).astype(np.int32)); D.append((np.mean([p[2] for p in v]), 0 if b['k'] in ('wall', 'dado') else ids.setdefault(b['n'], len(ids)+1), h))
    img = np.zeros((H, W), np.int32)
    for d, k, h in sorted(D, key=lambda e: -e[0]): cv2.fillConvexPoly(img, h, k)
    name = {v: k for k, v in ids.items()}; cnt = np.bincount(img.ravel(), minlength=len(ids)+1); code = {b['n']: b['asset'] or b['k'] for b in s.things}; kinds = {code[name[k]] for k in range(1, len(cnt)) if cnt[k] > 30}
    if room:                                                                              # anything on or in front of the wall; carpets and fans do not dress a wall
        low = [v for b in s.things for k, v in ids.items() if k == b['n'] and (b['y']+b['b'][3] < .5 or b['y'] > 2.2)]; band = np.where(np.isin(img, low), 0, img)[int(H*.05):int(H*.8)]
    else: hz = int(np.clip(screen(C, C[0]+np.array(cam[1]-cam[0])*(1, 0, 1)*1e4, W, H)[1]*H, 8, H)); band = img[max(0, hz-16):max(1, hz-3)]
    return kinds, float((band > 0).any(0).mean())

def picture(s, n):
    """small picture with a number for everything: which share does each thing take, and where is nothing?"""
    W, H = 135, 240; i, cam, sh = s.cam(n); C = basis(cam, H); D = []; M, P = s.state(n); ids = {}
    def add(name, pts):
        v = [screen(C, p, W, H) for p in pts]; f = [q for q in v if q[2] > .3]
        if f: D.append((np.mean([q[2] for q in v]), ids.setdefault(name, len(ids)+1), cv2.convexHull(np.array([(q[0]*W, q[1]*H) for q in f]).clip(-4000, 4000).astype(np.int32))))
    for b in s.things+M:
        if b['place'] == sh['place'] and b['k'] not in ('wall', 'dado', 'ceiling') and 'road' not in b['n'].lower() and shown(b, C[0], n/s.fps):
            for q in ([b, crown(b)] if b.get('tree') else [dict(b, b=b.get('full', b['b']))]): y0, y1 = lo_hi(q); add(b['n'], [(x, y, z) for x, z in corners(q) for y in (y0, y1)])
    r = C[1][0]
    for p in P:
        if p['place'] == sh['place']: add(p['n'], [(p['x']+r[0]*a*p['real'], p['y']+y*p['real'], p['z']+r[2]*a*p['real']) for a in (-.17, .17) for y in (0, 1)])
    img = np.zeros((H, W), np.int32)
    for d, k, h in sorted(D, key=lambda e: -e[0]): cv2.fillConvexPoly(img, h, k)
    return img, ids

# ---------------------------------------------------------------- checks
def check(s):
    bad = collections.defaultdict(list); note = collections.defaultdict(list); add = lambda k, t: bad[k].append(t); last = {}; still = {}; hid = {}
    # the story table
    B = sorted(s.beats)
    if not B: add('STORY: no story table. Write s.beat(start, end, what, why) for every part', 0)
    for a, b, what, why in B:
        if len(str(why).strip()) < 8: add(f'STORY: "{what}" has no cause. Why does it happen?', a)
    for a, b in zip(B, B[1:]):
        if abs(a[1]-b[0]) > .05: add(f'STORY: the table has a gap or overlap at {a[1]} s', a[1])
    if B and (B[0][0] > .05 or abs(B[-1][1]-s.L) > .05): add('STORY: the table does not cover the whole film', 0)
    for a, b in zip(s.shots, s.shots[1:] + [dict(t=s.L)]):
        if b['t']-a['t'] < .7: add(f'shot "{a["n"]}" is only {b["t"]-a["t"]:.1f} s: too short to understand', a['t'])
    for q in s.says:
        need = .5 + len(q['text'])*.055
        if q['b']-q['a'] < need: add(f'bubble "{q["text"]}" needs {need:.1f} s to read, has {q["b"]-q["a"]:.1f}', q['a'])
        for sh in s.shots:
            if q['a']+.1 < sh['t'] < q['b']-.1: add(f'bubble "{q["text"]}" runs over the cut to "{sh["n"]}"', sh['t'])
    names = [q['n'] for q in s.people + s.movers]; [add(f'the name {n} is used twice', 0) for n, c in collections.Counter(names).items() if c > 1]
    solid = [b for b in s.things if b['solid'] and not b['see']]; block = [b for b in s.things if not b['see'] and b['view']]
    # two still things in one spot
    st = [b for b in s.things if b['k'] not in ('wall', 'ceiling', 'dado') and b['solid']]; wl = [b for b in s.things if b['k'] == 'wall']
    for i, a in enumerate(st):
        for b in st[i+1:]:
            if a['place'] == b['place'] and clash(a, b): add(f'OVERLAP: {a["n"]} and {b["n"]} stand in each other', 0)
        for b in wl:
            if a['place'] == b['place'] and hit(dict(a, b=a.get('full', a['b'])), dict(b, b=tuple(v*.98 for v in b['b']))): add(f'OVERLAP: {a["n"]} goes through the {b["n"]}', 0)
    # empty places
    ends = [q['t'] for q in s.shots[1:]]+[s.L]
    for q, e in zip(s.shots, ends):
        for u in (.15, .5, .85):
            k = min(s.N-1, int((q['t']+(e-q['t'])*u)*s.fps)); kinds, cover = filled(s, k); E, L, f = s.cam(k)[1]; F = s.find(q['focus'], k) if q['focus'] else L; kinds |= {m['n'] for m in s.state(k)[0] if m['prop'] and m['place'] == q['place']}; num = sum(rich(s, v) for v in kinds); near = math.dist(E, F)*math.tan(math.radians(f/2)) < 1.5; need = 4 if near else 6
            if num < need: add(f'EMPTY: shot "{q["n"]}" shows too little: {num} of {need} different things ({", ".join(sorted(kinds)) or "nothing"})', k/s.fps)
            if cover < (.75 if near else .85): add(f'EMPTY: shot "{q["n"]}" has bare {"wall" if q["place"] in s.rooms else "horizon"} on {100-cover*100:.0f} % of its width', k/s.fps)
    for n in range(s.N):
        t = n/s.fps; M0, P = s.state(n); M = [m for m in M0 if not m['prop']]; i, (E, L, f), sh = s.cam(n); on = lambda b: 'when' not in b or b['when'][0] <= t < b['when'][1]; near = lambda b, x, z, r: abs(b['x']-x) < r and abs(b['z']-z) < r
        for a in range(len(M)):
            for b in M[a+1:]:
                if M[a]['place'] == b['place'] and near(M[a], b['x'], b['z'], 25) and hit(M[a], b): add(f'{M[a]["n"]} drives through {b["n"]}', t)
            for b in filter(on, solid):
                if M[a]['place'] == b['place'] and hit(M[a], b): add(f'{M[a]["n"]} drives through {b["n"]}', t)
        for a, p in enumerate(P):
            for q in P[a+1:]:
                if p['place'] == q['place'] and abs(p['y']-q['y']) < 1 and math.hypot(p['x']-q['x'], p['z']-q['z']) < .4: add(f'{p["n"]} walks through {q["n"]}', t)
            for b in [b for b in solid if on(b)] + M:
                if b['place'] == p['place'] and inside(b, (p['x'], p['y']+.5, p['z']), .1) and p['y'] < lo_hi(b)[1]-.15: add(f'{p["n"]} is inside {b["n"]}', t)
            k = (p['x'], p['y'], p['z'])
            if p['n'] in last and last[p['n']][1] == p['place'] and math.dist(k, last[p['n']][0])*s.fps > 7.5: add(f'{p["n"]} moves faster than a person can run, or jumps', t)
            if p['n'] in last and last[p['n']][1] != p['place'] and sh['place'] in (last[p['n']][1], p['place']) and t > sh['t']+.04:
                c0 = basis((E, L, f), s.H); q = c0[1] @ (np.array(last[p['n']][0] if last[p['n']][1] == sh['place'] else k)+(0, 1, 0)-E)
                if q[2] > .3 and abs(q[0]/q[2]*c0[2]) < s.W/2 and abs(q[1]/q[2]*c0[2]) < s.H/2: add(f'{p["n"]} vanishes or appears in the open picture when he changes from {last[p["n"]][1]} to {p["place"]}', t)
            last[p['n']] = (k, p['place'])
            if p['place'] == sh['place']:
                a0 = still.setdefault(p['n'], [t, p['pose'], t]); 
                if a0[1] != p['pose'] or t-a0[2] > .1 or math.hypot(*p['v']) > .05: still[p['n']] = [t, p['pose'], t]
                else:
                    a0[2] = t
                    if t-a0[0] > 5: note[f'{p["n"]} does nothing new for more than 5 s while we see the place'].append(t)
            if p['pose'] in ('stand', 'sit', 'talk') and math.hypot(*p['v']) > .05: add(f'{p["n"]} slides: he moves but his pose is "{p["pose"]}"', t)
        for q in s.props:                                                             # a held thing must not hide the face of its holder
            if q['held'] and n % 3 == 0:
                w = next(p for p in P if p['n'] == q['held']); m = next(m for m in M0 if m['n'] == q['n'])
                if w['place'] == sh['place'] and m['y']+m['b'][3]-w['y'] > (s.body(w, t)[2]+.03)*w['h'] and m['y']-w['y'] < w['real'] and math.hypot(m['x']-w['x'], m['z']-w['z']) < .16*w['h'] and abs((m['x']-w['x'])*basis((E, L, f), s.H)[1][0][0]+(m['z']-w['z'])*basis((E, L, f), s.H)[1][0][2]-bones(w['pose'], w['u'], t)['head'][0]*w['h']) < .12*w['h']: add(f'{q["n"]} hides the face of {w["n"]}', t)
        here = [b for b in block if b['place'] == sh['place'] and shown(b, E, t)] + [b for b in M if b['place'] == sh['place']]
        for b in here:
            if inside(b, E, .2): add(f'shot "{sh["n"]}": the camera is inside {b["n"]}', t)
        for p in P:
            if p['place'] == sh['place'] and math.hypot(p['x']-E[0], p['z']-E[2]) < .5 and abs(p['y']+.8-E[1]) < 1.2: add(f'shot "{sh["n"]}": the camera is inside {p["n"]}', t)
        if sh['focus']:
            pl = next((q['place'] for q in P + M0 + s.things if q['n'] == sh['focus']), None)
            if pl != sh['place']: add(f'shot "{sh["n"]}": {sh["focus"]} is not in this place', t); continue
            F = s.find(sh['focus'], n); v = basis((E, L, f), s.H); q = v[1] @ (F-E); X = .5+v[2]*q[0]/max(q[2], .01)/s.W; Y = .5-v[2]*q[1]/max(q[2], .01)/s.H
            if q[2] <= 0 or not (.04 < X < .96 and .04 < Y < .96): add(f'shot "{sh["n"]}": {sh["focus"]} is out of the picture', t)
            elif any(b['n'] != sh['focus'] and blocked(E, F, b) for b in here): add(f'shot "{sh["n"]}": {sh["focus"]} is hidden', t)
            for p in P:                                                               # another person in front of the face
                if p['n'] != sh['focus'] and p['place'] == sh['place']:
                    g = v[1] @ (np.array((p['x'], p['y']+p['real']*.6, p['z']))-E)
                    if .3 < g[2] < q[2]-.15 and abs(g[0]/g[2]-q[0]/q[2]) < .17*p['real']/g[2] and (g[1]+.4*p['real'])/g[2] > q[1]/q[2] > (g[1]-.6*p['real'])/g[2]: hid.setdefault((sh['n'], sh['focus'], p['n']), []).append(t)
    for m in getattr(s, 'musts', []):
        for n in range(int(math.ceil(m['a']*s.fps-1e-6)), min(s.N, int(math.ceil(m['b']*s.fps-1e-6)))):
            w = met(s, n, m, s.cam(n)[1])
            if w: add(w, n/s.fps)
    for k, v in bad.items(): print(f'FAULT {k}   [{min(v):.2f}-{max(v):.2f} s]')
    cov = collections.defaultdict(list); over = collections.defaultdict(list); mv = {m['n'] for m in s.movers}; pn = {p['n'] for p in s.people}
    for n in range(0, s.N, 3):                                                        # framing: LOOK lines, decide with your eyes
        img, ids = picture(s, n); t = n/s.fps; i, cam, sh = s.cam(n); H = img.shape[0]; full = (img > 0).mean(1) > .08; rows = np.flatnonzero(full); e = s.shots[i+1]['t'] if i+1 < len(s.shots) else s.L
        for m in mv & set(ids):
            if (img == ids[m]).mean() > .8: cov[(m, sh['n'])].append(t)
        if abs(t-(sh['t']+e)/2) < 1.6/s.fps and len(rows):
            say = any(q['a'] < e and q['b'] > sh['t'] and q['at'][1] < .3 for q in s.says); a, b = rows[0]/H, 1-(rows[-1]+1)/H
            if a > (.45 if say else .33): note[f'shot "{sh["n"]}": the top {a*100:.0f} % is only sky, wall or ceiling. Come nearer or look lower'].append(t)
            if b > .27: note[f'shot "{sh["n"]}": the bottom {b*100:.0f} % is only ground. Come nearer or look higher'].append(t)
        P = [p for p in s.state(n)[1] if p['place'] == sh['place'] and p['n'] != sh['focus']]; C = basis(cam, H)
        for p in P:
            x, y, z = screen(C, (p['x'], p['y']+p['real']*.86, p['z']), img.shape[1], H); u, v = int(x*img.shape[1]), int(y*H)
            if z > .3 and 0 <= u < img.shape[1] and 0 <= v < H and img[v, u] not in (0, ids.get(p['n'])):
                w = next(k for k, q in ids.items() if q == img[v, u])
                if w in pn: over[(p['n'], w, sh['n'])].append(t)
    for (m, a), ts in cov.items():
        if len(ts)*3/s.fps > .3: note[f'shot "{a}": {m} fills the whole picture for {len(ts)*3/s.fps:.1f} s'] += ts
    for (p, w, a), ts in over.items():
        if len(ts)*3/s.fps >= .25: note[f'shot "{a}": the face of {p} is behind {w}'] += ts
    for (a, f, w), ts in hid.items():
        if len(ts) > s.fps*.25: bad[f'shot "{a}": {w} stands in front of {f}'] += ts
    size = lambda q: math.dist(q['e'][0], q['l'][0])*math.tan(math.radians(q['f'][0]/2))
    for a, b in zip(s.shots, s.shots[1:]):
        if .8 < size(a)/size(b) < 1.25 and a['place'] == b['place'] and math.dist(a['e'][0], b['e'][0]) < 1.5 and not (a['follow'] or b['follow']): note[f'the cut from "{a["n"]}" to "{b["n"]}" hardly changes the picture'].append(b['t'])
    for k, v in note.items(): print(f'LOOK  {k}   [{min(v):.2f}-{max(v):.2f} s]')
    print('FAULTS:', len(bad), '  LOOK:', len(note)); return len(bad)

# ---------------------------------------------------------------- drawing
PAL = [(90, 200, 250), (200, 170, 90), (120, 200, 120), (110, 120, 220), (200, 140, 200), (90, 170, 210), (170, 190, 130), (150, 160, 190)]
def colour(b): return tuple(b['c'][::-1]) if b['c'] else PAL[sum(map(ord, b['k'])) % len(PAL)]
def basis(cam, H=960):
    p, l = np.array(cam[0], float), np.array(cam[1], float); f = l-p; f /= np.linalg.norm(f); r = np.cross(f, (0, 1, 0)); r /= np.linalg.norm(r); return p, np.array([r, np.cross(r, f), f]), (H/2)/math.tan(math.radians(cam[2])/2)
def poly(C, pts, W, H):
    q = (np.array(pts, float)-C[0]) @ C[1].T; o = []
    for a, b in zip(q, np.roll(q, -1, 0)):
        if a[2] > .2: o.append(a)
        if (a[2] > .2) != (b[2] > .2): o.append(a+(b-a)*(.2-a[2])/(b[2]-a[2]))
    if len(o) < 3: return None, 0
    return np.array([(W/2+C[2]*v[0]/v[2], H/2-C[2]*v[1]/v[2]) for v in o]).clip(-9000, 9000).astype(np.int32), float(np.mean([np.linalg.norm(v) for v in o]))
EAR = ('rummage', 'look', 'crouch_phone', 'bend_under', 'peek_pot', 'walk_phone', 'slump', 'still')
def tip(j): d = np.array(j['rh'])-np.array(j['re']); return tuple(np.array(j['rh'])+d/np.linalg.norm(d)*.06)          # end of the pointing finger
def met(s, n, m, cam):
    """a s.must() at frame n: None = kept, else what is wrong. All measured in the picture"""
    kind, who, other = m['kind'], m['who'], m['other']; t = n/s.fps; C = basis(cam, s.H); M, P = s.state(n); place = s.cam(n)[2]['place']; R = C[1][0]*(1, 0, 1); R = R/np.linalg.norm(R)
    p = next(q for q in P if q['n'] == who)
    if p['place'] != place: return f'{who} is not in the picture'
    bone = lambda q: bones(q['pose'], q['u'], t, sum(map(ord, q['n'])))
    def px(q, j): x, y, z = screen(C, np.array((q['x'], q['y']+j[1]*q['real'], q['z']))+R*j[0]*q['real'], s.W, s.H); return np.array((x*s.W, y*s.H)), z
    def ear(q): h, z = px(q, bone(q)['head']); r = .115*q['real']*C[2]/z; return h-(r, 0), r
    J = bone(p)
    if kind == 'ear':
        th = next(q for q in M if q['n'] == other); v = np.array([(a*s.W, b*s.H) for a, b, _ in (screen(C, (x, y, z), s.W, s.H) for x, z in corners(th) for y in lo_hi(th))]); e, r = ear(p)
        return None if np.linalg.norm(e-np.clip(e, v.min(0), v.max(0))) <= .25*r else f'{other} does not touch the ear of {who}'
    if kind == 'point': e, r = ear(next(q for q in P if q['n'] == other)); return None if p['pose'] == 'point_at' and np.linalg.norm(px(p, tip(J))[0]-e) <= .9*r else f'{who} does not point at the ear of {other}'
    if kind == 'under':
        b = next(q for q in s.things if q['n'] == other); v = [screen(C, (x, y, z), s.W, s.H)[0]*s.W for x, z in corners(b) for y in lo_hi(b)]; h, _ = px(p, J['head'])
        return None if min(v) < h[0] < max(v) and J['head'][1]*p['real'] < b['y']+b['b'][2] else f'head of {who} is not under {other}'
    if kind == 'low': return None if J['head'][1]*p['real'] <= other else f'{who} is not bent down: head higher than {other} m'
    if kind == 'lowered': th = next(q for q in M if q['n'] == other); h = J['lh'][1]*p['real']; return None if J['lh'][1] < .66 and abs(th['y']+th['b'][3]/2-p['y']-h) < .1 and math.hypot(th['x']-p['x'], th['z']-p['z']) < .32*p['real'] else f'{other} is not in the lowered hand of {who}'
    r = .115*p['real']; pts = [px(p, J[k]) for k in J]+[px(p, (J['head'][0]+a*.115, J['head'][1]+b*.115)) for a in (-1, 1) for b in (-1, 1)]
    if any(not (0 <= q[0] <= s.W and 0 <= q[1] <= s.H) or z < .3 for q, z in pts): return f'{who} is not fully in the picture'
    d = px(p, J['hip'])[1]
    for b in s.things:
        if b['place'] != place or b['k'] in ('wall', 'dado', 'ceiling') or not b['view']: continue
        v = [screen(C, (x, y, z), s.W, s.H) for x, z in corners(b) for y in lo_hi(dict(b, b=b.get('full', b['b'])))]
        if min(q[2] for q in v) < .3 or np.mean([q[2] for q in v]) >= d: continue
        hull = cv2.convexHull(np.array([(q[0]*s.W, q[1]*s.H) for q in v], np.float32))
        if any(cv2.pointPolygonTest(hull, (float(q[0]), float(q[1])), False) > 0 for q, _ in pts): return f'{who} is not fully in the picture: {b["n"]} covers part'
def bones(pose, u, t, ph=0):
    """stick figure, 1 = body height. The same pose names are drawn as real characters later"""
    s = math.sin(t*9+ph); j = dict(head=(0, .86), neck=(0, .74), hip=(0, .42), lk=(-.07, .21), lf=(-.09, 0), rk=(.07, .21), rf=(.09, 0), le=(-.15, .6), lh=(-.15, .44), re=(.15, .6), rh=(.15, .44)); U = j.update
    if pose in LOW:
        U(head=(0, .62), neck=(0, .5), hip=(0, .2), lk=(-.13, .2), lf=(-.13, 0), rk=(.13, .2), rf=(.13, 0), le=(-.14, .36), lh=(-.12, .22), re=(.14, .36), rh=(.12, .22))
        if pose == 'bite': U(le=(-.13, .4), lh=(-.03, .53), re=(.13, .4), rh=(.03, .53))
    elif pose == 'shock': U(le=(-.17, .72), lh=(-.09, .92+.02*s), re=(.17, .72), rh=(.09, .92-.02*s))
    elif pose == 'talk': U(re=(.18, .62), rh=(.24, .74+.05*s))
    elif pose == 'point': U(re=(.2, .74), rh=(.36, .84+.01*s))
    elif pose == 'wave': U(re=(.2, .82), rh=(.24+.06*s, 1.0))
    elif pose == 'cheer': U(le=(-.18, .84), lh=(-.18, 1.04+.03*s), re=(.18, .84), rh=(.18, 1.04-.03*s))
    elif pose == 'dance': U(le=(-.18, .82), lh=(-.17+.08*s, 1.02), re=(.18, .82), rh=(.17+.08*s, 1.02), lk=(-.13, .24), lf=(-.12-.06*s, .06*max(0, s)), rk=(.13, .24), rf=(.12-.06*s, .06*max(0, -s)))
    elif pose in ('walk', 'run'): k = 1 if pose == 'walk' else 1.5; U(lk=(-.08+.07*s, .23), lf=(-.05+.15*s*k, .02), rk=(.08-.07*s, .23), rf=(.05-.15*s*k, .02), lh=(-.13-.1*s*k, .5), rh=(.13+.1*s*k, .5))
    elif pose == 'climb': U(lk=(-.12, .27+.06*s), lf=(-.07, .08+.08*s), rk=(.12, .27-.06*s), rf=(.07, .08-.08*s), lh=(-.1, .98+.08*s), le=(-.14, .82), rh=(.1, .98-.08*s), re=(.14, .82))
    elif pose == 'phone': U(re=(.2, .66), rh=(.1, .86))
    elif pose in ('hold', 'carry'): U(le=(-.16, .62), lh=(-.08, .62), re=(.16, .62), rh=(.08, .62)); pose == 'carry' and U(lf=(-.05+.12*s, .02), rf=(.05-.12*s, .02))
    elif pose == 'fall': k = ss(0, .6, u); U(head=(.6*k, .86-.74*k), neck=(.5*k, .74-.62*k), hip=(.2*k, .42-.34*k), le=(.45*k, .3*(1-k)+.3), lh=(.4*k, .2), re=(.6*k, .5*(1-k)+.05), rh=(.7*k, .4*(1-k)+.03))
    elif pose == 'freeze': U(head=(-.1, .85), neck=(-.05, .73), lk=(-.23, .42), lf=(-.43, .33), rk=(.02, .21), rf=(0, 0), re=(.12, .72), rh=(.23, .57), le=(-.2, .74), lh=(-.27, .57+.2))
    # film poses: the phone hand (lh) stays at the ear on the left of the picture
    ear = dict(le=(-.22, .66))
    if pose == 'rummage': k = ss(0, .5, u % 1.0) - ss(.5, 1, u % 1.0); U(head=(.05, .83), neck=(.03, .71), re=(.2, .57), rh=(.22+.05*k, .40+.16*k), **ear)
    elif pose == 'look': a = .05*math.sin(u*4.5); U(head=(a, .86), re=(.2, .62), rh=(.27, .57+.02*s), **ear)
    elif pose == 'crouch_phone': a = .02*math.sin(u*5); U(head=(-.19+a, .40), neck=(-.08, .38), le=(-.37, .28), re=(.05, .2), rh=(-.2, .04))
    elif pose == 'peek_pot': U(head=(.06, .79), neck=(.03, .69), re=(.22, .62), rh=(.17, .58+.14*ss(0, .7, u)), le=(-.24, .63))
    elif pose == 'bend_under':
        k = ss(0, .6, u); m = lambda a, b: (a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k); hd = m((-.09, .5), (-.24, .16+.006*math.sin(u*5)))
        U(head=hd, neck=m((-.05, .42), (-.1, .23)), hip=m((0, .2), (.13, .25)), lk=m((-.13, .2), (0, .02)), lf=m((-.13, 0), (.2, .01)), rk=m((.13, .2), (.12, .02)), rf=m((.13, 0), (.31, .01)), re=m((.1, .24), (.0, .13)), rh=m((-.16, .08), (-.08, .02)), le=m((-.37, .3), (-.3, .03)))
    elif pose == 'walk_phone': U(lk=(-.08+.07*s, .23), lf=(-.05+.15*s, .02), rk=(.08-.07*s, .23), rf=(.05-.15*s, .02), rh=(.15+.1*s, .5), **ear)
    elif pose == 'slump': k = ss(0, .5, u); U(head=(.02*k, .86-.05*k), neck=(0, .74-.03*k), re=(.17, .57), rh=(.2, .42), **ear)
    elif pose == 'still': U(le=(-.17, .62))
    elif pose == 'look_hand': k = ss(0, .6, u); U(head=(-.04*k, .86-.02*k), le=(-.22, .66-.08*k), lh=(-.13-.11*k, .84-.38*k))
    elif pose == 'sheepish': U(head=(.03, .85), re=(.19, .68), rh=(.08, .91+.008*s), le=(-.2, .6), lh=(-.24, .46))
    elif pose == 'point_at': k = ss(0, .35, u); U(re=(.2-.01*k, .55+.27*k), rh=(.15+.23*k, .44+.46*k))
    if pose in EAR: U(lh=(j['head'][0]-.13, j['head'][1]-.02))          # the phone hand is always at the ear
    return j
MAPS = {}
def ImageFontMap(p):                                                                  # which letters are in this font file? (without extra packages)
    if p not in MAPS:
        f = ImageFont.truetype(p, 20); no = f.getmask('\uffff').getbbox(), bytes(f.getmask('\uffff')); MAPS[p] = {c for c in range(0x250, 0x2000) if (f.getmask(chr(c)).getbbox(), bytes(f.getmask(chr(c)))) != no}
    return MAPS[p]
def text(s, words, size, fill, stroke=0, edge=None):
    """a picture of the words. Letters outside Latin use s.font (needs Pillow with raqm for Indian languages)"""
    ok = lambda p: p and os.path.exists(p); big = lambda r: ord(r[0]) > 0x24f; runs = [r for r in re.split(r'([\u0250-\uffff][\u0250-\uffff ]*)', words) if r]
    if any(big(r) for r in runs) and (not ok(s.font) or any(0x24f < ord(c) < 0x2000 and ord(c) not in ImageFontMap(s.font) for c in words)): raise SystemExit(f'The font has no letters for: {words}. Give a font file of this language: Story(font="...ttf"). See references/sound-and-words.md')
    if any(0x900 <= ord(c) <= 0xdff for c in words) and not features.check('raqm'): raise SystemExit('Pillow has no raqm here: Indian letters would join wrongly. Install Pillow from pip (its wheels have it)')
    lat = ImageFont.truetype(s.latin, size) if ok(s.latin) else ImageFont.load_default(size); F = [ImageFont.truetype(s.font, size) if big(r) else lat for r in runs]; w = [f.getlength(r) for f, r in zip(F, runs)]
    im = Image.new('RGBA', (int(sum(w))+2*stroke+8, int(size*1.65)+2*stroke), (0, 0, 0, 0)); d = ImageDraw.Draw(im); x = stroke+4
    for r, f, k in zip(runs, F, w): d.text((x, stroke+size*1.18), r, font=f, fill=fill, anchor='ls', stroke_width=stroke, stroke_fill=edge); x += k
    return im
def screen(C, q, W, H): v = C[1] @ (np.array(q, float)-C[0]); z = max(v[2], .2); return .5+C[2]*v[0]/z/W, .5-C[2]*v[1]/z/H, v[2]
def tail(s, n, who):
    i, cam, sh = s.cam(n); C = basis(cam, s.H); P = [p for p in s.state(n)[1] if p['n'] == who and p['place'] == sh['place']]
    if P: p = P[0]; q = (p['x'], p['y']+p['real']*(.76 if p['pose'] in LOW else 1.02), p['z'])
    elif any(m['n'] == who and m['place'] == sh['place'] for m in s.movers): m = next(m for m in s.movers if m['n'] == who); q = (m['x'][n], m['y']+m['b'][3], m['z'][n])
    else: return [.5, 1.0]                                                           # a voice from outside the picture
    x, y, z = screen(C, q, s.W, s.H); return [round(min(1.1, max(-.1, x)), 3), round(min(1.1, max(-.1, y)), 3)] if z > 0 else [.5, 1.0]
def bubbles(s, im, n, T=None):
    """im: RGB picture of the frame. Also used on the final film"""
    t = n/s.fps; W, H = im.size; o = None
    for k, q in enumerate(s.says):
        if not q['a'] <= t < q['b']: continue
        o = o or Image.new('RGBA', (W*2, H*2), (0, 0, 0, 0)); g = ImageDraw.Draw(o); u = t-q['a']; z = (1+.16*math.sin(min(1, u/.22)*math.pi)*(u < .22)) if u > .06 else .6+u*6; z *= 2*W/540
        p = q['im'] = q.get('im') or text(s, q['text'], 34, (20, 16, 26)); w, h = (p.width+38)*z, (p.height+12)*z; f = min(1, (2*W-40)/w); w, h, z = w*f, h*f, z*f; cx = min(2*W-w/2-20, max(w/2+20, q['at'][0]*2*W)); cy = q['at'][1]*2*H
        tx, ty = T[n][str(k)] if T else tail(s, n, q['who']); X, Y = min(2*W-30, max(30, tx*2*W)), min(2*H-16, max(20, ty*2*H)); up = Y < cy; e = cy-h/2 if up else cy+h/2; bx = min(cx+w/2-60, max(cx-w/2+60, X)); L = max(abs(Y-e), 1); m = min(1, .24*H/L); X, Y = bx+(X-bx)*m, e+(Y-e)*m; ink = (20, 16, 26, 255); d = 6 if up else -6
        g.polygon([(bx-28, e+d), (bx+28, e+d), (X, Y)], fill='white', outline=ink, width=6); g.rounded_rectangle((cx-w/2, cy-h/2, cx+w/2, cy+h/2), h*.42, fill='white', outline=ink, width=6); g.polygon([(bx-23, e+d*2), (bx+23, e+d*2), (bx+(X-bx)*.3, e+(Y-e)*.3)], fill='white')
        r = p.resize((max(1, int(p.width*z)), max(1, int(p.height*z))), 1); o.alpha_composite(r, (max(0, int(cx-r.width/2)), max(0, int(cy-r.height/2))))
    for q in s.titles:
        if not q['a'] <= t < q['b']: continue
        o = o or Image.new('RGBA', (W*2, H*2), (0, 0, 0, 0)); u = t-q['a']; p = q['im'] = q.get('im') or text(s, q['text'], 110, (255, 210, 31), 9, (20, 16, 26)); z = min(2*W/540*(1+.25*max(0, 1-u/.2)), (2*W-40)/p.width); r = p.resize((int(p.width*z), int(p.height*z)), 1); o.alpha_composite(r, (int(W-r.width/2), int(q['y']*2*H-r.height/2)))
    if o is not None: o = o.resize((W, H), 1); im.paste(o, (0, 0), o)
    return im
def sky(s, t):
    c = dict(day=((235, 190, 120), (245, 232, 210), 1), noon=((240, 180, 90), (250, 235, 200), 1.05), evening=((120, 70, 90), (70, 140, 250), .66), night=((60, 30, 20), (110, 70, 45), .42)); k = [q for q in s.lights if q[0] <= t][-1]; nx = [q for q in s.lights if q[0] > t]
    a = c.get(k[1], c['day']); 
    if not nx: return a
    b = c.get(nx[0][1], c['day']); u = ss(max(k[0], nx[0][0]-4), nx[0][0], t); m = lambda p, q: tuple(x+(y-x)*u for x, y in zip(p, q)); return m(a[0], b[0]), m(a[1], b[1]), a[2]+(b[2]-a[2])*u
def view(s, n, words=True):
    W, H = s.W, s.H; t = n/s.fps; i, cam, sh = s.cam(n); C = basis(cam, H); a, b, L = sky(s, t); img = np.zeros((H, W, 3), np.uint8); hor = int(np.clip(screen(C, C[0]+np.array(cam[1]-cam[0])*(1, 0, 1)*1e4, W, H)[1]*H, 1, H))
    for y in range(H): k = min(1, y/hor); img[y] = [p+(q-p)*k for p, q in zip(a, b)]
    dim = lambda c, k=1.0: tuple(int(min(255, v*k*L)) for v in c); M, P = s.state(n); D = []; tags = []
    if sh['place'] == 'out' and hor < H: img[hor:] = dim((110, 160, 190))
    for f in s.flats:
        if f['place'] == sh['place']:
            q, _ = poly(C, [(f['x'][0], f['y'], f['z'][0]), (f['x'][1], f['y'], f['z'][0]), (f['x'][1], f['y'], f['z'][1]), (f['x'][0], f['y'], f['z'][1])], W, H)
            if q is not None: cv2.fillConvexPoly(img, q, dim(f['c'][::-1]), cv2.LINE_AA)
    for b in [v for q in s.things for v in ([q, dict(crown(q), see=True, tag=False)] if q.get('tree') else [dict(q, b=q['full'])] if q.get('full') else [q])] + M:
        if b['place'] != sh['place'] or not shown(b, C[0], t): continue
        c = corners(b); y0, y1 = lo_hi(b); lo, hi = [(x, y0, z) for x, z in c], [(x, y1, z) for x, z in c]; mid = np.mean(lo+hi, 0); col = colour(b)
        for f, sha in [(hi, 1.0)] + [([lo[k], lo[(k+1) % 4], hi[(k+1) % 4], hi[k]], (.86, .66)[k % 2]) for k in range(4)]:
            m = np.mean(f, 0); nn = (m-mid); 
            if np.dot(nn, C[0]-m) <= 0: continue
            q, d = poly(C, f, W, H)
            if q is not None: D.append((d, 'poly', q, dim(col, sha), b['see']))
        if b.get('tilt'): v = lambda q: (lambda a, dx, dz: (b['x']+(dx*math.cos(a)-(q[1]-b['y'])*math.sin(a)), b['y']+dx*math.sin(a)+(q[1]-b['y'])*math.cos(a), b['z']+dz))(math.radians(b['tilt']), q[0]-b['x'], q[2]-b['z']); lo, hi = [v(q) for q in lo], [v(q) for q in hi]; mid = np.mean(lo+hi, 0)
        if b.get('tag', True): tags.append(((mid[0], y1+.15, mid[2]), b['n'], 0))
    for p in P:
        if p['place'] == sh['place']: D.append((np.linalg.norm(np.array((p['x'], p['y']+.9, p['z']))-C[0])-.1, 'man', p, 0, 0)); tags.append(((p['x'], p['y']+p['real']*(.75 if p['pose'] in LOW else 1.02), p['z']), p['n'], 1))
    R = C[1][0]*(1, 0, 1); R = R/np.linalg.norm(R); pt = lambda q: (lambda v: (int((v[0])*W), int(v[1]*H), v[2]))(screen(C, q, W, H))
    for d, kind, q, c, see in sorted(D, key=lambda e: -e[0]):
        if kind == 'poly':
            if see: cv2.polylines(img, [q], True, c, 2, cv2.LINE_AA)
            else: cv2.fillConvexPoly(img, q, c, cv2.LINE_AA); cv2.polylines(img, [q], True, (45, 45, 45), 1, cv2.LINE_AA)
            continue
        J = bones(q['pose'], q['u'], t, sum(map(ord, q['n']))); h = q['real']; at = lambda j: np.array((q['x'], q['y']+j[1]*h, q['z']))+R*j[0]*h; body = dim(q['c'][::-1]); skin = dim((120, 160, 215)); legs = dim((110, 80, 60))
        def line(a, b, c, w):
            A, B = pt(at(a)), pt(at(b))
            if A[2] > .2 and B[2] > .2 and max(map(abs, A[:2]+B[:2])) < 9000: cv2.line(img, A[:2], B[:2], c, max(1, int(w*h/1.65*C[2]/A[2])), cv2.LINE_AA)
        for a, b, c, w in (('hip', 'lk', legs, .13), ('lk', 'lf', legs, .11), ('hip', 'rk', legs, .13), ('rk', 'rf', legs, .11), ('hip', 'neck', body, .3), ('neck', 'le', body, .1), ('le', 'lh', skin, .08), ('neck', 're', body, .1), ('re', 'rh', skin, .08)): line(J[a], J[b], c, w)
        if q['pose'] == 'point_at':
            J['tip'] = tip(J)
            for a, b, w in (('neck', 're', .1), ('re', 'rh', .08), ('rh', 'tip', .035)): line(J[a], J[b], (20, 20, 20), w+.025)
            for a, b, w in (('neck', 're', .1), ('re', 'rh', .08), ('rh', 'tip', .035)): line(J[a], J[b], body if a == 'neck' else skin, w)
        A = pt(at(J['head']))
        if A[2] > .2:
            r = max(2, int(.115*h*C[2]/A[2])); cv2.circle(img, A[:2], r, skin, -1, cv2.LINE_AA); cv2.circle(img, A[:2], r, (30, 30, 30), 1, cv2.LINE_AA)
            if r > 6: [cv2.circle(img, (A[0]+int(g*r*.35), A[1]-int(r*.1)), max(1, int(r*.16)), (20, 20, 20), -1, cv2.LINE_AA) for g in (-1, 1)]; cv2.ellipse(img, (A[0], A[1]+int(r*.45)), (max(1, int(r*.28)), max(1, int(r*(.28 if q['pose'] in ('shock', 'dance', 'cheer', 'talk', 'freeze', 'fall') else .07)))), 0, 0, 360, (40, 30, 120), -1, cv2.LINE_AA)
    for q, name, per in tags:
        x, y, z = pt(q)
        if .3 < z < (22 if per else 30) and 0 < x < W and 45 < y < H: (tw, th), _ = cv2.getTextSize(name.upper(), 0, .42, 1); cv2.rectangle(img, (x-tw//2-3, y-th-4), (x+tw//2+3, y+3), (255, 255, 255), -1); cv2.putText(img, name.upper(), (x-tw//2, y-1), 0, .42, (0, 0, 200) if per else (30, 30, 30), 1, cv2.LINE_AA)
    if words: img = np.array(bubbles(s, Image.fromarray(img[:, :, ::-1]), n))[:, :, ::-1].copy()
    cv2.rectangle(img, (0, 0), (W, 36), (30, 30, 30), -1); cv2.putText(img, f'{i+1} {sh["n"]}'[:44], (8, 25), 0, .6, (255, 255, 255), 1, cv2.LINE_AA); return img
def top(s, n, w=360):
    H = s.H; i, cam, sh = s.cam(n); M, P = s.state(n); m = np.full((H, w, 3), (120, 165, 190), np.uint8); f = s.find(sh['focus'], n) if sh['focus'] else cam[1]; span = max(8, 2.6*math.hypot(cam[0][0]-f[0], cam[0][2]-f[2])); k = w/span; c = ((cam[0][0]+f[0])/2, (cam[0][2]+f[2])/2); T = lambda x, z: (int(np.clip(w/2+(x-c[0])*k, -9000, 9000)), int(np.clip(H/2+(z-c[1])*k, -9000, 9000)))
    for q in s.flats:
        if q['place'] == sh['place']: cv2.rectangle(m, T(q['x'][0], q['z'][0]), T(q['x'][1], q['z'][1]), q['c'][::-1], -1)
    for b in s.things + M:
        if b['place'] != sh['place'] or b['k'] == 'ceiling': continue
        q = np.array([T(*v) for v in corners(b)], np.int32); cv2.polylines(m, [q], True, colour(b), 1) if b['see'] else (cv2.fillConvexPoly(m, q, colour(b)), cv2.polylines(m, [q], True, (40, 40, 40), 1))
        if b.get('tag', True): cv2.putText(m, b['n'][:12], T(b['x'], b['z']), 0, .34, (0, 0, 0), 1, cv2.LINE_AA)
    for p in P:
        if p['place'] == sh['place']: q = T(p['x'], p['z']); cv2.circle(m, q, 6, p['c'][::-1], -1, cv2.LINE_AA); cv2.circle(m, q, 6, (20, 20, 20), 1, cv2.LINE_AA); cv2.putText(m, p['n'], (q[0]+8, q[1]+4), 0, .38, (0, 0, 200), 1, cv2.LINE_AA)
    a = math.atan2(cam[1][2]-cam[0][2], cam[1][0]-cam[0][0]); hh = math.atan(math.tan(math.radians(cam[2])/2)*s.W/H); q = T(cam[0][0], cam[0][2])
    for g in (-hh, hh): cv2.line(m, q, T(cam[0][0]+span*math.cos(a+g), cam[0][2]+span*math.sin(a+g)), (0, 255, 255), 1, cv2.LINE_AA)
    cv2.circle(m, q, 6, (0, 255, 255), -1); cv2.putText(m, f'TOP VIEW: {sh["place"]}  {n/s.fps:.1f}s  yellow = camera', (6, 22), 0, .42, (0, 0, 0), 1, cv2.LINE_AA); return m

# ---------------------------------------------------------------- the plan for Blender
def plan(s, out):
    os.makedirs(out, exist_ok=True); r = lambda v: round(float(v), 3); F = []; jobs = {}; tails = []
    for n in range(s.N):
        t = n/s.fps; i, cam, sh = s.cam(n); C = basis(cam, s.H); M, P = s.state(n); row = []; k = max(n//2*2, int(round(sh['t']*s.fps)))
        for p in P:
            if p['place'] != sh['place']: continue
            x, y, z = screen(C, (p['x'], p['y']+.8, p['z']), s.W, s.H)
            if z < .2 or not -.9/max(z, .5)-.3 < x < 1.3+.9/max(z, .5): continue
            q = s.who(next(a for a in s.people if a['n'] == p['n']), k/s.fps); back = int(q['pose'] in ('sit', 'bite', 'climb') and C[0][2] > p['z']+.1 and next((a for a in s.people if a['n'] == p['n'])).get('faces_away', q['pose'] == 'climb')); right = C[1][0]; flip = int(p['v'][0]*right[0]+p['v'][1]*right[2] < -.01); talk = int(any(a['a'] <= t < a['b'] and a['who'] == p['n'] for a in s.says)); f = f"{p['n']}/{k:04d}"
            jobs.setdefault(f, dict(file=f+'.png', who=p['n'], pose=q['pose'], face=q['face'], u=r(q['u']), t=r(k/s.fps), back=back, talk=talk, colour=p['c'], real=p['real']/p['h'], look=next(a for a in s.people if a['n'] == p['n'])['look'])); row.append([f, r(p['x']), r(p['y']), r(p['z']), flip, p['h']])
        for m in s.movers:                                                            # riders are quiet cards inside vehicles
            if m['place'] == sh['place'] and m['riders'] and math.hypot(m['x'][n]-cam[0][0], m['z'][n]-cam[0][2]) < 45:
                a = math.radians(m['h'][n])
                for who, al, up, side, hh in m['riders']: x, z = m['x'][n]+al*math.cos(a)+side*math.sin(a), m['z'][n]-al*math.sin(a)+side*math.cos(a); f = f'{who}/ride'; jobs.setdefault(f, dict(file=f+'.png', who=who, pose='sit', face='', u=0, t=0, back=0, talk=0, colour=(200, 120, 60), real=1)); row.append([f, r(x), r(m['y']+up), r(z), 0, hh])
        F.append(dict(shot=i, place=sh['place'], cam=[[r(v) for v in cam[0]], [r(v) for v in cam[1]], r(cam[2])], people=row, movers=[[r(m['x'][n]), r(m['y']), r(m['z'][n]), r(m['h'][n]), r(m['v'][n]), r(m['steer'][n]), r(m['lean'][n]), 0, m['place']] for m in s.movers] + [[r(m['x']), r(m['y']), r(m['z']), r(m['turn']), 0, 0, 0, r(m['tilt']), m['place']] for m in M if m['prop']])); tails.append({str(k): tail(s, n, q['who']) for k, q in enumerate(s.says) if q['a']-.05 <= t < q['b']+.05})
    for w, l in (('say', s.says), ('title', s.titles)):
        for k, q in enumerate(l): (q.get('im') or (text(s, q['text'], 34, (20, 16, 26)) if w == 'say' else text(s, q['text'], 110, (255, 210, 31), 9, (20, 16, 26)))).save(f'{out}/{w}_{k}.png')
    clean = lambda q: {k: v for k, v in q.items() if k != 'im'}
    json.dump(dict(title=s.title, fps=s.fps, size=[s.W, s.H], frames=F, lights=s.lights, flats=s.flats, things=s.things, movers=[dict(n=m['n'], b=m['b'], c=m['c'], asset=m['asset'], place=m['place'], yaw=m['yaw'], engine=m['engine']) for m in s.movers] + [dict(n=m['n'], b=m['b'], c=m['c'], asset=m['asset'], place=m['place'], yaw=0) for m in s.props], lamps=s.lamps, says=[clean(q) for q in s.says], titles=[clean(q) for q in s.titles], tails=tails, sounds=s.sounds, shots=[dict(t=q['t'], n=q['n']) for q in s.shots]), open(f'{out}/plan.json', 'w'), default=float)
    json.dump(list(jobs.values()), open(f'{out}/jobs.json', 'w')); print('plan:', s.N, 'frames,', len(jobs), 'character pictures,', len([b for b in s.things+s.movers+s.props if b['asset']]), 'things with a real asset,', len([b for b in s.things+s.movers+s.props if not b['asset']]), 'plain boxes')

def run(s, out='work'):
    want = sys.argv[1:] or ['check']; s.boxed and print('no file yet, shown as box:', ', '.join(sorted(set(s.boxed)))); os.makedirs(out, exist_ok=True); bad = check(s)
    if 'sheet' in want:
        ends = [q['t'] for q in s.shots[1:]]+[s.L]; f = [cv2.resize(view(s, min(s.N-1, int((q['t']+(e-q['t'])*.55)*s.fps))), (270, 480), interpolation=cv2.INTER_AREA) for q, e in zip(s.shots, ends)]; c = min(8, len(f)); f += [np.zeros_like(f[0])]*(-len(f) % c); cv2.imwrite(f'{out}/sheet.jpg', np.vstack([np.hstack(f[k:k+c]) for k in range(0, len(f), c)])); print(f'{out}/sheet.jpg')
    if 'video' in want:
        p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{s.W+360}x{s.H}', '-r', str(s.fps), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', f'{out}/boxes.mp4'], stdin=subprocess.PIPE)
        for n in range(s.N): p.stdin.write(np.hstack([view(s, n), top(s, n)]).tobytes())
        p.stdin.close(); p.wait(); print(f'{out}/boxes.mp4')
    if 'plan' in want:
        if bad and '--force' not in want: raise SystemExit('Repair the faults first (or add --force if you looked at them and they are fine)')
        plan(s, out)
