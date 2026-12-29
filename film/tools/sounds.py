"""Makes sound.wav from the "sounds" list of a film. Everything is made with maths: no recordings, no voices, free to use.
python3 sounds.py list          python3 sounds.py OUT_DIR_WITH_film.json [folder with own .wav/.mp3]
In a film: export const sounds = [[time, name, loudness 0..1, left -1..1 right, length]]"""
import sys, json, math, subprocess, os, wave
import numpy as np
R = 48000; g = np.random.default_rng(4); T = lambda d: np.arange(int(d*R))/R
def env(d, a=.01, r=.05): t = T(d); return np.clip(t/a, 0, 1)*np.clip((d-t)/r, 0, 1)
def band(d, lo, hi):
    x = g.standard_normal(max(8, int(d*R))); f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1/R); f *= np.exp(-((np.log(np.maximum(q, 1)/np.sqrt(lo*hi)))/(np.log(hi/lo)/2))**4); y = np.fft.irfft(f, len(x)); return (y/np.abs(y).max())[:int(d*R)]
def pluck(f, d=.5, b=3): t = T(d); return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(7+4*k))/k for k in range(1, b+4))*.6
def sweep(f0, f1, d, h=1): t = T(d); f = f0*(f1/f0)**(t/d); p = 2*np.pi*np.cumsum(f)/R; return sum(np.sin(p*k)/k for k in range(1, h+1))*env(d, .02, .08)
def thud(f=90, d=.25): t = T(d); return np.sin(2*np.pi*(f*t+2*(1-np.exp(-t*30))))*np.exp(-t*16)
def knock(d=.09): return band(d, 500, 2400)*np.exp(-T(d)*45)
def mixd(d, parts):
    o = np.zeros(int(d*R))
    for t, x, v in parts: i = int(t*R); x = x[:max(0, len(o)-i)]; o[i:i+len(x)] += x*v
    return o
def tune(d, notes, step, b=3): return mixd(d, [(t, pluck(notes[k % len(notes)], .5, b), .3) for k, t in enumerate(np.arange(0, d-.1, step)) if notes[k % len(notes)]]+[(t, thud(80 if k % 2 == 0 else 125, .18), .3) for k, t in enumerate(np.arange(0, d-.1, step*2))])
def boing(d=1.1): t = T(d); return np.sin(2*np.pi*(190*t+3*np.sin(2*np.pi*11*t)))*np.exp(-t*3.2)
def buzz(f, d, h=14, wob=0): t = T(d); return sum(np.sin(2*np.pi*f*k*(t+wob*np.sin(2*np.pi*6*t)))/k for k in range(1, h))*env(d, .02, .06)*.4
S = {  # name: (what it is, function(length))
 'whoosh': ('something passes fast', lambda d: band(d or .5, 300, 3000)*np.sin(np.pi*T(d or .5)/(d or .5))**2), 'pop': ('small pop', lambda d: sweep(400, 1100, .09)), 'ding': ('idea, right', lambda d: pluck(1319, 1.1, 5)), 'wrong': ('wrong, no', lambda d: buzz(140, .5)),
 'boing': ('comic spring', lambda d: boing()), 'slip': ('foot slips', lambda d: sweep(1300, 260, .5, 2)), 'fall': ('long fall', lambda d: sweep(1500, 180, d or 1.2)), 'rise': ('goes up', lambda d: sweep(250, 1500, d or .8)),
 'thud': ('body or box lands', lambda d: thud(70, .5)), 'knock': ('wood knock', lambda d: knock()), 'crash': ('metal and glass', lambda d: mixd(1.2, [(0, thud(60, .5), 1), (0, band(1.2, 700, 9000)*np.exp(-T(1.2)*5), .7)]+[(.05+k*.09, pluck(1500+k*370 % 1900, .3), .18) for k in range(8)])),
 'splash': ('water', lambda d: band(.8, 500, 6000)*np.exp(-T(.8)*5)*np.clip(T(.8)/.03, 0, 1)), 'pour': ('water runs', lambda d: band(d or 2, 600, 5000)*env(d or 2, .1, .2)*.5), 'crunch': ('bite', lambda d: mixd(.3, [(k*.03, band(.03, 1500, 7000), .8-.07*k) for k in range(8)])),
 'horn': ('car horn', lambda d: buzz(392, d or .5)+buzz(494, d or .5)), 'lorry_horn': ('big horn', lambda d: buzz(180, d or .8)+buzz(228, d or .8)), 'bicycle_bell': ('ring ring', lambda d: mixd(.9, [(k*.055, pluck(2350, .4, 2), .35) for k in range(9)])), 'brake': ('tyres scream', lambda d: (sweep(1250, 850, d or .9, 4)*.5+band(d or .9, 900, 5000)*env(d or .9, .03, .2)*.4)), 'start_engine': ('engine starts', lambda d: mixd(1.6, [(k*.16, buzz(48, .12), .7) for k in range(4)]+[(.7, buzz(62, .9), 1)])),
 'door': ('door', lambda d: mixd(.6, [(0, sweep(420, 560, .35, 6), .12), (.38, thud(95, .2), .9)])), 'click': ('switch', lambda d: knock(.03)), 'phone': ('phone rings', lambda d: mixd(1.2, [(a+k*.05, pluck(1760 if k % 2 else 1400, .12), .5) for a in (0, .6) for k in range(8)])), 'type': ('keys', lambda d: mixd(d or 1, [(t, knock(.025), .5) for t in np.arange(0, (d or 1)-.05, .11)])),
 'static': ('TV snow', lambda d: band(d or 1, 1500, 9000)*env(d or 1, .02, .03)), 'wind': ('gust', lambda d: band(d or 1.6, 200, 1000)*np.sin(np.pi*T(d or 1.6)/(d or 1.6))**1.5), 'rain': ('rain', lambda d: band(d or 4, 1500, 9000)*env(d or 4, .3, .4)*.4), 'thunder': ('thunder', lambda d: band(2.5, 30, 180)*np.exp(-T(2.5)*1.6)*np.clip(T(2.5)/.04, 0, 1)*1.4), 'fire': ('fire', lambda d: mixd(d or 2, [(0, band(d or 2, 100, 700), .3)]+[(t, knock(.02), g.uniform(.1, .5)) for t in g.uniform(0, (d or 2)-.05, int(12*(d or 2)))])),
 'crowd': ('many people talk', lambda d: band(d or 3, 300, 1500)*(1+.3*np.sin(2*np.pi*.9*T(d or 3)))*env(d or 3, .1, .2)*.5), 'cheer': ('crowd roars', lambda d: band(d or 2.5, 350, 2600)*np.clip(T(d or 2.5)/.3, 0, 1)*np.clip(((d or 2.5)-T(d or 2.5))/1.2, 0, 1)), 'clap': ('clapping', lambda d: mixd(d or 2, [(t, band(.03, 900, 4000)*np.exp(-T(.03)*60), g.uniform(.2, .6)) for t in g.uniform(0, (d or 2)-.05, int(45*(d or 2)))])),
 'heart': ('heartbeat, faster', lambda d: mixd(d or 3, (lambda o: o)([(t+a, thud(f, .2), v) for t in np.cumsum(np.r_[0, np.linspace(.8, .45, int((d or 3)/.6))]) if t < (d or 3) for a, f, v in ((0, 58, 1), (.16, 50, .6))]))), 'tension': ('trembling string', lambda d: sum(np.sin(2*np.pi*f*T(d or 3)+.4*np.sin(2*np.pi*7*T(d or 3))) for f in (220, 233, 330))*(T(d or 3)/(d or 3))**1.3*env(d or 3, .3, .03)*.3),
 'shock': ('dun dun', lambda d: mixd(1.4, [(k*.11, pluck(f, .6), .6) for k, f in enumerate((622, 466, 311))]+[(0, thud(80, .4), 1)])), 'sad': ('wah wah wah', lambda d: mixd(1.7, [(k*.33, buzz(f, L, 7, .0025), 1) for k, (f, L) in enumerate(((311, .3), (294, .3), (277, .9)))])), 'win': ('fanfare', lambda d: mixd(1.4, [(k*.08, pluck(f, .9, 5), .7) for k, f in enumerate((523, 659, 784, 1047))]+[(0, thud(70, .5), .8)])), 'drum_roll': ('drum roll', lambda d: mixd(d or 1.5, [(t, band(.04, 200, 3000)*np.exp(-T(.04)*50), .3+.5*t/(d or 1.5)) for t in np.arange(0, (d or 1.5)-.05, .045)])),
 'bird': ('bird', lambda d: mixd(.5, [(k*.1, sweep(2700, 3600, .07), .5) for k in range(3)])), 'dog': ('bark', lambda d: mixd(.6, [(a, sweep(520, 260, .13, 8)*.5+band(.13, 400, 2500)*env(.13)*.4, 1) for a in (0, .28)])), 'hen': ('cluck', lambda d: mixd(.7, [(k*.17, sweep(700, 480, .07, 6), .5) for k in range(3)]+[(.5, sweep(620, 980, .16, 6), .6)])), 'cow': ('moo', lambda d: buzz(125, 1.3, 12, .0015)*np.sin(np.pi*T(1.3)/1.3)**.6), 'goat': ('bleat', lambda d: buzz(330, .7, 10, .004)),
 'tune_happy': ('music, length', lambda d: tune(d or 6, (523, 659, 784, 659, 880, 784, 659, 587), .25)), 'tune_walk': ('easy music, length', lambda d: tune(d or 6, (392, 0, 494, 587, 0, 494, 440, 0), .3, 2)), 'tune_sad': ('slow music, length', lambda d: mixd(d or 5, [(k*.65, pluck((440, 392, 330, 349, 330, 294)[k % 6], 1.2, 2), .4) for k in range(int((d or 5)/.65))])), 'tune_run': ('chase music, length', lambda d: tune(d or 5, (330, 330, 392, 330, 440, 392, 330, 294), .16)), 'tune_quiet': ('quiet bed, length', lambda d: sum(np.sin(2*np.pi*f*T(d or 6)) for f in (196, 247, 294))*env(d or 6, .8, .8)*(1+.2*np.sin(2*np.pi*.4*T(d or 6)))*.12),
}
if __name__ == '__main__':
    if sys.argv[1] == 'list': [print(f'{k:14}{v[0]}') for k, v in S.items()]; sys.exit()
    W = sys.argv[1]; own = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'audio'); lost = []; P = json.load(open(W+'/film.json')); L = P['n']/P['fps']; N = int(L*R); M = np.zeros((N, 2)); lt = P.get('light') if isinstance(P.get('light'), str) else 'day'; out = P.get('place', 'out') == 'out'
    def add(t, x, v=1, pan=0):
        i = max(0, int(t*R)); x = x[:max(0, N-i)]; M[i:i+len(x), 0] += x*v*min(1, 1-pan); M[i:i+len(x), 1] += x*v*min(1, 1+pan)
    add(0, band(L, 200 if out else 80, 900 if out else 400)*env(L, .08, .08), .04 if out else .022)          # the air of the place: never total silence
    if out and lt in ('day', 'noon', 'morning'): [add(t+g.uniform(0, .5), S['bird'][1](0), .035, g.uniform(-.7, .7)) for t in np.arange(.3, max(.4, L-.5), 1.4)]
    if out and lt in ('evening', 'night'): t = T(L); add(0, np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*22*t) > 0)*(np.sin(2*np.pi*1.1*t) > -.3)*env(L, .5, .2), .015, .4)
    for q in P['sounds']:
        t, name, vol, pan, length = (list(q)+[None]*5)[:5]; vol = .5 if vol is None else vol
        if name.endswith(('.mp3', '.wav')):
            f = os.path.join(own, name); raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True).stdout; x = np.frombuffer(raw, '<f4').astype(float)
            if not len(x): lost.append(name); continue
            x = x[:int(length*R)] if length else x
        elif name in S: x = np.asarray(S[name][1](length or 0))
        else: raise SystemExit(f'no sound called "{name}". See: python3 sounds.py list')
        add(t, x/max(1e-6, np.abs(x).max()), vol*.45, pan or 0)
    M = np.tanh(M*1.25); M *= .8/np.abs(M).max()
    if P.get('voice'):                                                     # the voice is the most important sound: everything else goes down while somebody speaks
        f = os.path.join(own, P['voice']); raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True).stdout; v = np.frombuffer(raw, '<f4').astype(float)
        if len(v):
            v = np.pad(v[:N], (0, max(0, N-len(v)))); w = int(.03*R); e = np.sqrt(np.convolve(v**2, np.ones(w)/w, 'same')); on = (e > e.max()*.06).astype(float); w = int(.25*R); on = np.clip(np.convolve(on, np.ones(w)/w, 'same')*1.6, 0, 1); M *= (.55-.3*on)[:, None]; M += (v*.85)[:, None]; M *= .89/max(.89, np.abs(M).max())
        else: lost.append(P['voice'])
    else:                                                                  # no voice yet: sounds and music may be louder
        M = np.tanh(M*2.6)*.8
    for b in P.get('breaks') or []:                                        # the meme plays alone: everything else stops
        i, j = int(b['at']*R), min(N, int(b['end']*R)); w = int(.04*R); g = np.zeros(j-i); w = min(w, len(g)//2); g[:w] = np.linspace(1, 0, w); g[-w:] = np.linspace(0, 1, w); M[i:j] *= g[:, None]
        f = os.path.join(own, b['file']); raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True).stdout; x = np.frombuffer(raw, '<f4').astype(float)
        if not len(x): lost.append(b['file']); continue
        x = x[:int((b['end']-b['at']-.12)*R)]; loud = np.sqrt((M[np.abs(M).max(axis=1) > .03]**2).mean()); body = x[np.abs(x) > .05*np.abs(x).max()]; x = x*min(1.7*loud/max(1e-6, np.sqrt((body**2).mean())), .9/max(1e-6, np.abs(x).max())); k = min(len(x), int(.05*R)); x[-k:] *= np.linspace(1, 0, k); i += int(.1*R); x = x[:N-i]; M[i:i+len(x)] += x[:, None]; M = np.clip(M, -.98, .98)
    if lost: print('NOT HERE, so not in the sound:', ', '.join(lost), '. Make the final sound where the files are: finish.py ... --picture film.mp4')
    M[-2400:] *= np.linspace(1, 0, 2400)[:, None]
    with wave.open(W+'/sound.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((M*32767).astype('<i2').tobytes())
    print('sound.wav', round(L, 1), 's, loudness each second:', [round(20*np.log10(np.sqrt((M[int(k*R):int((k+1)*R)]**2).mean())+1e-9)) for k in range(int(L))])
