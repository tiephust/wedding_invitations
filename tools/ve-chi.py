"""TẠO NÉT CHÌ cho ảnh dùng kiểu mở 'phac'.
Chạy:  pip install opencv-python-headless
       python tools/ve-chi.py assets/images/vuon-07.jpg
Ra:    assets/images/<tên>-chi.webp (bức vẽ chì tô bóng) + data/sketch.js (các nét để bút vẽ lại)."""
import json, os, sys
import cv2
import numpy as np

src = sys.argv[1]
name = os.path.splitext(os.path.basename(src))[0]
img = cv2.imdecode(np.fromfile(src, np.uint8), cv2.IMREAD_COLOR)
W = 800
H = round(img.shape[0] * W / img.shape[1])
img = cv2.resize(img, (W, H), interpolation=cv2.INTER_AREA)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
clahe = cv2.createCLAHE(1.6, (6, 6)).apply(gray)

# 1. Bức vẽ chì: nét + gạch bóng chéo theo độ tối
def dodge(g, s):
    b = cv2.GaussianBlur(255 - g, (0, 0), s).astype(np.float32)
    return np.clip(g.astype(np.float32) * 255 / (256 - b), 0, 255) / 255
line = np.minimum(dodge(clahe, 9), dodge(gray, 2.2)) ** 1.5
rng = np.random.default_rng(7)
noise = cv2.GaussianBlur(rng.random((H, W)).astype(np.float32), (0, 0), 0.7)
ker = np.zeros((25, 25), np.float32)
cv2.line(ker, (0, 24), (24, 0), 1, 1)
hatch = cv2.filter2D(rng.random((H, W)).astype(np.float32), -1, ker / ker.sum())
hatch = np.clip((hatch - hatch.mean()) / hatch.std() * .22 + .72, .25, 1)
tone = np.clip((0.86 - gray / 255.0) / 0.86, 0, 1) ** 1.15
shade = 1 - tone * .86 * hatch
out = np.clip(line * .55 + .45, 0, 1) * shade * np.where(line < .8, line * .6 + .4, 1) * (.985 + .03 * (noise - .5))
out = np.clip(out, 0, 1)
ink, paper = np.array([46, 38, 44.]), np.array([250, 252, 253.])  # BGR
sk = (ink + (paper - ink) * out[..., None]).astype(np.uint8)
cv2.imencode('.webp', sk, [cv2.IMWRITE_WEBP_QUALITY, 80])[1].tofile(f'assets/images/{name}-chi.webp')

# 2. Các nét: biên ảnh -> đường 1px -> chuỗi điểm
smooth = cv2.bilateralFilter(gray, 9, 30, 9)
edge = cv2.Canny(cv2.GaussianBlur(smooth, (0, 0), 1.1), 9, 26) > 0
pts = {(int(x), int(y)) for y, x in zip(*np.nonzero(edge))}
N8 = [(1, 0), (0, 1), (-1, 0), (0, -1), (1, 1), (-1, 1), (-1, -1), (1, -1)]
deg = {p: sum((p[0] + a, p[1] + b) in pts for a, b in N8) for p in pts}
left, strokes = set(pts), []
def walk(p):
    path, d = [p], None
    left.discard(p)
    while True:
        c = [(a, b) for a, b in N8 if (p[0] + a, p[1] + b) in left]
        if not c: return path
        if d: c.sort(key=lambda q: -(q[0] * d[0] + q[1] * d[1]) / np.hypot(*q))
        p = (p[0] + c[0][0], p[1] + c[0][1])
        left.discard(p)
        path.append(p)
        k = path[-min(6, len(path))]
        d = (p[0] - k[0], p[1] - k[1])
for p in sorted(pts, key=lambda q: deg[q]):
    if p in left:
        a = walk(p)
        b = walk(p) if any((p[0] + x, p[1] + y) in left for x, y in N8) else [p]
        path = b[::-1] + a[1:]
        if len(path) >= 24: strokes.append(path)
def simplify(path):
    a = np.array(path, np.float32)
    k = 5
    if len(a) > 2 * k:  # làm mượt răng cưa
        pad = np.vstack([np.repeat(a[:1], k // 2, 0), a, np.repeat(a[-1:], k // 2, 0)])
        a = np.stack([np.convolve(pad[:, i], np.ones(k) / k, 'valid') for i in (0, 1)], 1)
    return cv2.approxPolyDP(a.astype(np.float32).reshape(-1, 1, 2), .7, False).reshape(-1, 2)
strokes = [(len(p), simplify(p)) for p in strokes]
strokes.sort(key=lambda s: -s[0])
strokes = strokes[:int(os.environ.get('NET', 420))]

# 3. Thứ tự vẽ: cụm gần nhau, từ trên xuống
rest, order, pos = strokes[:], [], np.array([W * .7, 0.])
while rest:
    best = None
    for i, (l, s) in enumerate(rest):
        for rev in (0, 1):
            st = s[-1] if rev else s[0]
            c = np.hypot(*(st - pos)) + st[1] * .55 - min(l, 160) * .35
            if best is None or c < best[0]: best = (c, i, rev)
    l, s = rest.pop(best[1])
    if best[2]: s = s[::-1]
    order.append(s)
    pos = s[-1]
data = [[round(float(v), 1) if v % 1 else int(v) for v in s.round(0).reshape(-1)] for s in order]
f = 'data/sketch.js'
os.makedirs('data', exist_ok=True)
old = {}
if os.path.exists(f):
    t = open(f, encoding='utf8').read()
    old = json.loads(t[t.index('{'):t.rindex('}') + 1])
old[name] = {'w': W, 'h': H, 's': data}
open(f, 'w', encoding='utf8').write('/* Nét bút chì, sinh bằng tools/ve-chi.py */\nwindow.SKETCH = ' + json.dumps(old, separators=(',', ':')) + ';\n')
print(len(data), 'nét', os.path.getsize(f) // 1024, 'KB', os.path.getsize(f'assets/images/{name}-chi.webp') // 1024, 'KB')
if os.environ.get('XEM'):
    c = np.full((H, W, 3), 255, np.uint8)
    for s in order: cv2.polylines(c, [s.round().astype(np.int32).reshape(-1, 1, 2)], False, (60, 50, 60), 1, cv2.LINE_AA)
    cv2.imencode('.png', np.hstack([c, sk, img]))[1].tofile(os.environ['XEM'])
