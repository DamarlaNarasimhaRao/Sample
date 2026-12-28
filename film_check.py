"""film_check.py : looks at every finished picture.   python3 film_check.py work frames
Finds missing, black or damaged pictures and single pictures that differ from both neighbours (blinks). Writes work/film_sheet.jpg with two pictures of every shot."""
import sys, os, json, numpy as np, cv2
W, D = sys.argv[1:3]; P = json.load(open(W+'/plan.json')); F = P['frames']; N = len(F); bad = 0; im = []; cut = {n for n in range(1, N) if F[n]['shot'] != F[n-1]['shot']}
for n in range(N):
    q = cv2.imread(f'{D}/f{n:04d}.jpg')
    if q is None: print('MISSING', n); bad += 1; im.append(None); continue
    im.append(cv2.resize(q, (135, 240), interpolation=cv2.INTER_AREA).astype(np.int16)); m = im[-1].mean()
    if m < 8 or m > 247: print(f'{"BLACK" if m < 8 else "WHITE"} picture {n}'); bad += 1
d = lambda a, b: np.abs(a-b).mean()
for n in range(1, N-1):
    if n in cut or n+1 in cut or any(im[k] is None for k in (n-1, n, n+1)): continue
    a, b, c = d(im[n-1], im[n]), d(im[n], im[n+1]), d(im[n-1], im[n+1])
    if min(a, b) > 3 and c < .5*min(a, b): print(f'BLINK at {n} ({n/P["fps"]:.2f} s)'); bad += 1
    k = np.abs(im[n].mean()-(im[n-1].mean()+im[n+1].mean())/2)
    if k > 6: print(f'LIGHT JUMP at {n} ({n/P["fps"]:.2f} s)'); bad += 1
t = [int(q['t']*P['fps']) for q in P['shots']]+[N]; pick = [min(N-1, int(a+(b-a)*k)) for a, b in zip(t, t[1:]) for k in (.25, .8)]; c = [cv2.resize(cv2.imread(f'{D}/f{n:04d}.jpg'), (216, 384), interpolation=cv2.INTER_AREA) for n in pick if im[n] is not None]; w = min(8, len(c)); c += [np.zeros_like(c[0])]*(-len(c) % w); cv2.imwrite(W+'/film_sheet.jpg', np.vstack([np.hstack(c[k:k+w]) for k in range(0, len(c), w)])); print('PICTURE FAULTS:', bad, '  look at', W+'/film_sheet.jpg')
