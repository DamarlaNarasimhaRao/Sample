"""blink_check.py folder scene.js [first last]   Folder: every picture of the film, small (0000.jpg ...). Compares each one with its neighbours after taking out the camera move, and lists places that jump and come back."""
import cv2, numpy as np, sys, re
from multiprocessing import Pool
cv2.setNumThreads(1); D = sys.argv[1]; A = [tuple(map(int, m)) for m in re.findall(r'\{f0: (\d+), f1: (\d+)', open(sys.argv[2]).read())]; LO, HI = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, 10 ** 9); R = lambda f: cv2.imread(f'{D}/{f:04d}.jpg')
def warp(a, b):
    g = lambda x: cv2.cvtColor(x, cv2.COLOR_BGR2GRAY); f = cv2.calcOpticalFlowFarneback(g(b), g(a), None, .5, 3, 15, 2, 5, 1.2, 0); h, w = f.shape[:2]; X, Y = np.meshgrid(np.arange(w), np.arange(h)); return cv2.remap(a, (X + f[..., 0]).astype(np.float32), (Y + f[..., 1]).astype(np.float32), 1)
def score(a, b, c): wa, wc = warp(a, b).astype(float), warp(c, b).astype(float); return np.where(np.abs(wa - wc).max(2) < 14, np.abs(b - (wa + wc) / 2).max(2), 0)
def job(q):
    a, b = q; P = [R(a), R(a + 1)]; o = []
    for f in range(a + 1, b - 1):
        P.append(R(f + 1))
        if all(p is not None for p in P):
            e = score(*P); h, w = e.shape; e[int(.7 * h):int(.9 * h), w // 9:-w // 9] = 0; m = cv2.morphologyEx((e > 26).astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)); n, _, st, ce = cv2.connectedComponentsWithStats(m); k = 1 + np.argmax(st[1:, 4]) if n > 1 else 0; o.append((f, m.mean() * 1000, int(st[k, 4]) if n > 1 else 0, ce[k]))
        P.pop(0)
    return o
if __name__ == '__main__':
    J = [(s, min(y, s + 42)) for x, y in A for s in range(x, y - 2, 40) if s < HI and s + 42 > LO]; L = sorted((r for q in Pool(4).map(job, J, 1) for r in q), key=lambda r: r[0]); V = np.array([r[1] for r in L]); print(len(L), 'pictures, usual change', np.median(V).round(2)); G = []
    for r in L:
        if r[2] > 150 or r[1] > max(12, 4 * np.median(V)):
            if G and r[0] - G[-1][-1][0] <= 6: G[-1].append(r)
            else: G.append([r])
    for g in G: w = max(g, key=lambda r: r[2]); print(f'{g[0][0] / 30:.1f} s  pictures {g[0][0]}-{g[-1][0]}  worst {w[0]}: spot of {w[2]} px at {int(w[3][0])},{int(w[3][1])}  all {w[1]:.0f}')
