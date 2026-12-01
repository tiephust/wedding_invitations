"""Dựng nhạc nền: Canon in D (Pachelbel, thế kỷ 17, không còn bản quyền), tiếng dương cầm + dây mềm.
Chạy: python tools/nhac-canon.py ra.wav   (cần numpy), rồi đổi sang m4a/mp3 và đặt vào assets/audio."""
import sys, wave
import numpy as np

SR, Q = 44100, 1.02                       # Q: số giây một nốt đen; mỗi hợp âm dài 2 đen
rng = np.random.default_rng(7)
SEMI = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(n): return 12 * (int(n[-1]) + 1) + SEMI[n[0]] + (1 if '#' in n else 0)
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

BASS = ['D3', 'A2', 'B2', 'F#2', 'G2', 'D2', 'G2', 'A2']
CHORD = [['D4', 'F#4', 'A4'], ['C#4', 'E4', 'A4'], ['D4', 'F#4', 'B4'], ['C#4', 'F#4', 'A4'], ['B3', 'D4', 'G4'], ['A3', 'D4', 'F#4'], ['B3', 'D4', 'G4'], ['C#4', 'E4', 'A4']]
CYCLE = 16 * Q
# giai điệu từng lượt: (nốt, số đen)
def seq(s, d): return [(n, d) for n in s.split()]
V1 = seq('F#5 E5 D5 C#5 B4 A4 B4 C#5', 2)
V1b = seq('D5 C#5 B4 A4 G4 F#4 G4 E4', 2)
V2 = seq('F#5 A5 E5 A5 D5 F#5 C#5 F#5 B4 D5 A4 D5 B4 D5 C#5 E5', 1)
V3 = seq('D5 F#5 A5 G5 F#5 D5 F#5 E5 D5 B4 D5 A5 G5 B5 A5 G5 F#5 D5 E5 C#6 D6 F#5 A5 A4 B4 G4 A4 F#4 D5 D5 C#5 E5', .5)
def v4():
    out = []
    for a in ['A5 F#5 G5 A5 F#5 G5', 'F#5 D5 E5 F#5 F#4 G4', 'G4 B4 A4 G4 F#4 E4', 'G4 B4 A4 B4 C#5 D5']:
        i = ['A5 F#5 G5 A5 F#5 G5', 'F#5 D5 E5 F#5 F#4 G4', 'G4 B4 A4 G4 F#4 E4', 'G4 B4 A4 B4 C#5 D5'].index(a)
        out += list(zip(a.split(), [.5, .25, .25, .5, .25, .25]))
        out += seq(['A5 A4 B4 C#5 D5 E5 F#5 G5', 'A4 B4 A4 G4 A4 F#4 G4 A4', 'F#4 E4 D4 E4 F#4 G4 A4 B4', 'A4 B4 C#5 D5 E5 F#5 G5 A5'][i], .25)
    return out
PLAN = [([], None, 0), (V1, None, .8), (V2, V1b, .85), (V3, None, .85), (v4(), None, .8), (V3, V1, .9), (V1, V1b, .8)]
TOTAL = CYCLE * len(PLAN) + 7
N = int(TOTAL * SR)
dry, pad = np.zeros((N, 2)), np.zeros((N, 2))

def piano(m, dur, vel):
    f, T = hz(m), min(6.0, dur + 2.2)
    n = int(T * SR); t = np.arange(n) / SR
    out = np.zeros(n); base = 0.55 + 2.6 * np.exp(-(m - 36) / 26)   # nốt trầm ngân lâu hơn
    for k in range(1, 11):
        fk = f * k * np.sqrt(1 + 0.00035 * k * k)
        if fk > 9000: break
        amp = (1 / k ** 1.35) * np.exp(-(k - 1) * (0.22 + 0.22 * (1 - vel)))
        tau = base / (1 + 0.45 * (k - 1))
        for det in (-0.35, 0.35):                                    # hai dây hơi lệch nhau cho ấm
            out += 0.5 * amp * np.sin(2 * np.pi * (fk + det * k * .5) * t + rng.uniform(0, 6.28)) * (0.75 * np.exp(-t / tau) + 0.25 * np.exp(-t / (tau * 3)))
    hit = rng.normal(0, 1, 600) * np.exp(-np.arange(600) / 110)
    out[:600] += 0.012 * vel * np.convolve(hit, np.ones(12) / 12, 'same')
    out[:130] *= np.linspace(0, 1, 130) ** .6
    r = int(.5 * SR); s = int(min(n - r, (dur + .9) * SR))            # nhả phím
    env = np.ones(n); env[s:s + r] = np.linspace(1, 0, r) ** 2; env[s + r:] = 0
    return out * env * vel
def put(buf, at, x, pan, g):
    i = int(at * SR)
    if i < 0: i = 0
    x = x[:N - i]
    buf[i:i + len(x), 0] += x * g * np.cos((pan + 1) * np.pi / 4); buf[i:i + len(x), 1] += x * g * np.sin((pan + 1) * np.pi / 4)
def strings(m, dur, g, pan):
    n = int((dur + 1.4) * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for det in (-.12, .0, .11):
        ph = 2 * np.pi * hz(m + det * .5) * t + 0.0035 * hz(m) * np.sin(2 * np.pi * (4.6 + det) * t + rng.uniform(0, 6)) / 4.6
        for k in range(1, 7): x += np.sin(k * ph + rng.uniform(0, 6)) / k ** 2.1
    env = np.minimum(1, t / 1.1) * np.clip((dur + 1.4 - t) / 1.4, 0, 1)
    put(pad, 0, np.zeros(1), 0, 0)
    return x * env * g, pan

for c, (mel, second, lv) in enumerate(PLAN):
    t0, last = .4 + c * CYCLE, c == len(PLAN) - 1
    for i in range(8):
        at = t0 + i * 2 * Q
        b, ch = midi(BASS[i]), [midi(x) for x in CHORD[i]]
        put(dry, at, piano(b, 2 * Q, .62), -.25, .5)
        arp = [b + 12, ch[0], ch[1], ch[2], ch[1] + 0, ch[2], ch[0] + 12 if c in (4,) else ch[1], ch[2]]
        step = .5 if c in (0, 1, 6) else .5
        for k in range(1, 4):                                        # tay trái rải
            put(dry, at + k * step * Q + rng.normal(0, .006), piano(arp[k], .6, .34 + .05 * rng.random()), -.15 + .1 * k, .42)
        if c >= 2:
            for j, m in enumerate(ch):
                x, p = strings(m, 2 * Q, .02 + .006 * min(c, 5), (-.5, .1, .5)[j]); put(pad, at - .15, x, p, 1)
    for voice, g, pan in ((mel, 1, .15), (second or [], .62, -.3)):
        t = t0
        for n, d in voice:
            v = min(1, lv * (.82 + .16 * rng.random()) * (1.06 if abs(((t - t0) / Q) % 2) < .01 else .96))
            put(dry, t + rng.normal(0, .005), piano(midi(n), d * Q, v * (.95 if d > .3 else .82)), pan, .62 * g); t += d * Q
end = .4 + len(PLAN) * CYCLE
for k, m in enumerate(['D2', 'A2', 'D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5']):
    put(dry, end + k * .13, piano(midi(m), 4.5, .55), -.3 + k * .07, .5)

# phòng vang
L = int(2.8 * SR); tt = np.arange(L) / SR
mix = dry + pad
F = 2 ** int(np.ceil(np.log2(N + L)))
wet = np.zeros_like(mix)
for ch in range(2):
    ir = rng.normal(0, 1, L) * np.exp(-tt / .62); ir[:int(.018 * SR)] = 0
    k = np.exp(-np.arange(64) / 9.0); ir = np.convolve(ir, k / k.sum(), 'same'); ir /= np.sqrt((ir ** 2).sum())
    wet[:, ch] = np.fft.irfft(np.fft.rfft(mix[:, ch], F) * np.fft.rfft(ir, F), F)[:N]
out = mix + .34 * wet
out -= out.mean(0)
out = np.tanh(out / np.percentile(np.abs(out), 99.97) * .95) * .86
f = int(3.2 * SR); out[-f:] *= (np.linspace(1, 0, f) ** 1.5)[:, None]
out[:400] *= np.linspace(0, 1, 400)[:, None]
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
print('%.1fs  đỉnh %.2f  rms %.3f' % (TOTAL, np.abs(out).max(), np.sqrt((out ** 2).mean())))
