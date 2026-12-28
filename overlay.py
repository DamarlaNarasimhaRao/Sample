"""overlay.py : speech bubbles, title words and sound on the finished pictures.
python3 overlay.py work frames film.mp4          python3 overlay.py work frames --still 120 test.jpg"""
import sys, json, subprocess, os
import numpy as np
from types import SimpleNamespace
from PIL import Image
from box import bubbles
W, D = sys.argv[1:3]; P = json.load(open(W+'/plan.json')); N = len(P['frames'])
s = SimpleNamespace(fps=P['fps'], says=P['says'], titles=P['titles'])
for w, l in (('say', s.says), ('title', s.titles)):
    for k, q in enumerate(l): q['im'] = Image.open(f'{W}/{w}_{k}.png').convert('RGBA')
def frame(n): return bubbles(s, Image.open(f'{D}/f{n:04d}.jpg').convert('RGB'), n, P['tails'])
if '--still' in sys.argv: i = sys.argv.index('--still'); frame(int(sys.argv[i+1])).save(sys.argv[i+2], quality=95); sys.exit()
lost = [n for n in range(N) if not os.path.exists(f'{D}/f{n:04d}.jpg')]
if lost: raise SystemExit(f'{len(lost)} pictures are missing, first {lost[:5]}. Run: shoot.py {W} {D} all')
w, h = frame(0).size; snd = ['-i', W+'/sound.wav'] if os.path.exists(W+'/sound.wav') else []
p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(P['fps']), '-i', '-', *snd, '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', *(['-c:a', 'aac', '-b:a', '160k', '-shortest'] if snd else []), '-movflags', '+faststart', sys.argv[3]], stdin=subprocess.PIPE)
for n in range(N): p.stdin.write(np.asarray(frame(n)).tobytes())
p.stdin.close(); print(sys.argv[3], w, 'x', h, N, 'pictures', '' if snd else 'NO SOUND FILE'); sys.exit(p.wait())
