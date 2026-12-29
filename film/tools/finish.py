"""Pictures + sound -> film.   python3 film/tools/finish.py FRAMES_DIR out.mp4 [folder with own sounds]       own sounds are looked for in film/audio
   python3 film/tools/finish.py PACK_DIR/work out.mp4 --picture film_from_github.mp4       puts voice and sounds under a film that was drawn on GitHub
Says what is missing, black or jumping, and writes check.jpg (12 moments) to look at."""
import sys, os, json, subprocess, glob; import numpy as np; from PIL import Image
a = sys.argv[1:]; pic = None
if '--picture' in a: i = a.index('--picture'); pic = a[i+1]; del a[i:i+2]
D, out = a[:2]; own = a[2:3]; here = os.path.dirname(os.path.abspath(__file__))
if pic:
    os.makedirs(os.path.dirname(out) or '.', exist_ok=True); subprocess.run([sys.executable, here+'/sounds.py', D, *own], check=True); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', pic, '-i', D+'/sound.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], check=True); print(out); sys.exit()
P = json.load(open(D+'/film.json')); n, fps = P['n'], P['fps']; name = lambda i: f'{D}/f{i:04d}.jpg'; miss = [i for i in range(n) if not os.path.exists(name(i))]
if miss: raise SystemExit(f'{len(miss)} pictures are missing: {miss[:20]}')
small = [np.asarray(Image.open(name(i)).convert('RGB').resize((54, 96)), float) for i in range(n)]; dark = [i for i in range(n) if small[i].mean() < 9]; cuts = {round(c*fps) for c in P.get('cuts', [])}
step = [0]+[np.abs(small[i]-small[i-1]).mean() for i in range(1, n)]; jump = [f'{i/fps:.2f}s' for i in range(1, n) if step[i] > 26 and step[i] > 4*np.median(step[max(1, i-8):i+8]) and not any(abs(i-c) <= 1 for c in cuts)]
flash = [f'{i/fps:.2f}s' for i in range(1, n-1) if np.abs(small[i]-small[i-1]).mean() > 8 and np.abs(small[i+1]-small[i]).mean() > 8 and np.abs(small[i+1]-small[i-1]).mean() < 3]
frozen = [f'{i/fps:.2f}s' for i in range(6, n) if max(step[i-5:i+1]) < .02]
subprocess.run([sys.executable, here+'/sounds.py', D, *own], check=True); os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-framerate', str(fps), '-i', D+'/f%04d.jpg', '-i', D+'/sound.wav', '-t', str(n/fps), '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], check=True)
o = Image.new('RGB', (270*6, 480*2)); [o.paste(Image.open(name(round((k+.5)*n/12))).resize((270, 480)), (270*(k % 6), 480*(k//6))) for k in range(12)]; o.save(os.path.join(os.path.dirname(out) or '.', 'check.jpg'), quality=88)
print(f'{out}: {n/fps:.1f} s. black: {dark or "none"}. jumps that are not a cut: {jump or "none"}. one-picture flashes (something missing): {flash or "none"}. frozen: {frozen[:5] or "none"}')
