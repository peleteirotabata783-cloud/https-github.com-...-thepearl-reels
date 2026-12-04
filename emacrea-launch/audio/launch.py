"""
EMACREA — Launch Film · trilha original procedural (30 s, 120 BPM, Ré menor)
Percussão seca, cliques, papel, impactos graves. Cada evento cai no frame
exato da animação (60 fps). Uso: python3 audio/launch.py -> public/audio/launch.wav
"""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 44100
DUR = 30.0
N = int(SR * DUR)
rng = np.random.default_rng(11)
L = np.zeros(N)
R = np.zeros(N)
BEAT = 0.5


def fr(f):  # frame (60 fps) -> s
    return f / 60.0


def t_(d):
    return np.arange(int(d * SR)) / SR


def place(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N or i < 0:
        return
    sig = sig[: N - i]
    L[i : i + len(sig)] += sig * gain * np.cos((pan + 1) * np.pi / 4) * 1.414
    R[i : i + len(sig)] += sig * gain * np.sin((pan + 1) * np.pi / 4) * 1.414


def bp(x, lo, hi, o=2):
    return sosfilt(butter(o, [lo / (SR / 2), min(hi, SR / 2 - 200) / (SR / 2)], "band", output="sos"), x)


def lp(x, fc, o=2):
    return sosfilt(butter(o, min(fc, SR / 2 - 200) / (SR / 2), "low", output="sos"), x)


def hp(x, fc, o=2):
    return sosfilt(butter(o, fc / (SR / 2), "high", output="sos"), x)


def sweep_bp(n, f0, f1, q=0.35, block=256):
    out = np.zeros_like(n)
    nb = int(np.ceil(len(n) / block))
    for b in range(nb):
        fc = f0 * (f1 / f0) ** (b / max(1, nb - 1))
        seg = n[b * block : (b + 1) * block]
        out[b * block : b * block + len(seg)] = bp(seg, fc * (1 - q), fc * (1 + q), 1)
    return out


def sc(x, d=1.0):
    return np.tanh(x * d) / np.tanh(d)


# ------------------------------------------------------------ sons
def kick(d=0.32, f0=120, f1=44, dist=1.6):
    t = t_(d)
    f = f1 + (f0 - f1) * np.exp(-t * 35)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    return sc(s + hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 400) * 0.3, dist)


def rim(d=0.08):
    t = t_(d)
    return sc((np.sin(2 * np.pi * 1700 * t) * 0.6 + bp(rng.standard_normal(len(t)), 2000, 6000)) * np.exp(-t * 90), 1.5) * 0.7


def snare_dry(d=0.16):
    t = t_(d)
    return sc(bp(rng.standard_normal(len(t)), 1500, 8000) * np.exp(-t * 32) + np.sin(2 * np.pi * 210 * t) * np.exp(-t * 45) * 0.6, 1.3)


def shaker(d=0.05):
    t = t_(d)
    return hp(rng.standard_normal(len(t)), 6500, 3) * np.sin(np.pi * t / d) ** 2 * 0.5


def click(freq=3200, d=0.018, g=0.4):
    t = t_(d)
    return (np.sin(2 * np.pi * freq * t) + hp(rng.standard_normal(len(t)), 4000) * 0.4) * np.exp(-t * 320) * g


def wood(freq=320, d=0.12):
    """batida seca de madeira — entrada de letra"""
    t = t_(d)
    f = freq * (1 + 0.6 * np.exp(-t * 60))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 38)
    s += bp(rng.standard_normal(len(t)), freq * 3, freq * 8) * np.exp(-t * 120) * 0.5
    return s * 0.8


def paper(d=0.45, f0=600, f1=5000, rough=True):
    """papel deslizando / folha passando"""
    n = rng.standard_normal(int(d * SR))
    if rough:
        n *= 1 + 0.9 * (rng.random(len(n)) > 0.985)  # fibras / estalos
    t = t_(d)
    return sweep_bp(n, f0, f1, 0.5) * np.sin(np.pi * t / d) ** 1.5 * 0.55


def crumple(d=0.5):
    n = np.zeros(int(d * SR))
    for _ in range(70):
        i = rng.integers(0, len(n) - 400)
        n[i : i + 300] += bp(rng.standard_normal(300), 1500, 9000) * np.exp(-np.arange(300) / 40) * rng.random()
    return n * 0.9


def boom(d=1.6, f=42, g=1.0):
    t = t_(d)
    s = np.sin(2 * np.pi * (f + 30 * np.exp(-t * 18)) * t) * np.exp(-t * 2.6)
    return sc(s, 1.4) * g


def impact(size=1.0):
    k = kick(0.5, 160, 38, 2.2)
    b = boom(1.4 * size, 40)
    out = np.zeros(len(b))
    out[: len(k)] += k
    return sc(out + b * 0.9, 1.3)


def blade(d=0.35):
    """corte: transiente metálico seco + respiro agudo"""
    t = t_(d)
    n = hp(rng.standard_normal(len(t)), 5000, 3) * np.exp(-t * 30)
    ping = (np.sin(2 * np.pi * 2350 * t) + 0.5 * np.sin(2 * np.pi * 3720 * t)) * np.exp(-t * 14) * 0.35
    swish = sweep_bp(rng.standard_normal(len(t)), 9000, 1500, 0.4) * np.exp(-t * 8) * 0.5
    return n * 0.8 + ping + swish


def tone(freq, d=1.2, bright=0.35):
    """nota limpa e seca (síntese FM leve)"""
    t = t_(d)
    mod = np.sin(2 * np.pi * freq * 2 * t) * bright * np.exp(-t * 6)
    return np.sin(2 * np.pi * freq * t + mod) * np.exp(-t * 3.2) * 0.5


def pluck_bass(freq, d=0.28):
    t = t_(d)
    s = np.sign(np.sin(2 * np.pi * freq * t)) * 0.4 + np.sin(2 * np.pi * freq * t)
    s = lp(s, 900) * np.exp(-t * 9)
    return sc(s, 1.6) * 0.6


def boing(f0=120, f1=60, d=0.3):
    """elástico — esticar/comprimir letras"""
    t = t_(d)
    f = f1 + (f0 - f1) * np.exp(-t * 12) * (1 + 0.25 * np.sin(2 * np.pi * 18 * t) * np.exp(-t * 8))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * 0.8


def pop(freq=500):
    t = t_(0.09)
    f = freq * (1 + 2.2 * np.exp(-t * 90))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 50) * 0.6


def riser(d, f0=300, f1=7000):
    n = rng.standard_normal(int(d * SR))
    t = t_(d)
    return sweep_bp(n, f0, f1, 0.3) * (t / d) ** 2.2 * 0.5


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


D1, F1, G1, A1, C2, D2 = hz(38), hz(41), hz(43), hz(45), hz(48), hz(50)


def groove(t0, t1, level=1.0, busy=1):
    bass = [D1, D1, F1, D1, G1, D1, A1, C2]
    t = t0
    k = 0
    while t < t1 - 0.01:
        pos = k % 8
        if pos in (0, 4) or (busy > 1 and pos == 3):
            place(kick(), t + (0.25 if pos == 3 else 0), 0.75 * level)
        if pos in (2, 6):
            place(rim() if busy == 1 else snare_dry(), t, 0.5 * level, 0.1)
        place(shaker(), t + 0.25, 0.28 * level, 0.35)
        if busy > 1:
            place(shaker(0.03), t + 0.125, 0.14 * level, -0.35)
            place(shaker(0.03), t + 0.375, 0.14 * level, -0.35)
        place(pluck_bass(bass[k % 8]), t, 0.5 * level)
        k += 1
        t += BEAT


# ============================================================ ambiente de papel
room = lp(rng.standard_normal(N), 1800) * 0.006
L += room
R += np.roll(room, 997)

# ============================================================ CENA 1 (0–3 s)
place(click(2400, 0.02, 0.6), fr(6))
place(paper(0.55, 500, 6000), fr(22), 0.6)
for i, fq in enumerate([260, 300, 340, 300, 390]):
    place(wood(fq), fr(50 + i * 4), 0.85, -0.5 + i * 0.25)
place(pop(900), fr(72), 0.6, 0.1)
for f_ in (60, 66, 72, 78, 84):
    place(click(3800, 0.012, 0.18), fr(f_), 1.0, 0.6)
place(click(2000, 0.02, 0.3), fr(86), 1.0, -0.6)
place(crumple(0.6), fr(136), 0.55)
t = t_(0.7)
place(np.sin(2 * np.pi * np.cumsum(120 * np.exp(-t * 3) + 40) / SR) * np.exp(-t * 2) * 0.5, fr(140), 0.6)
place(riser(fr(180) - fr(150), 400, 5000), fr(150), 0.35)

# ============================================================ CENA 2 (3–7 s)
s2 = 3.0
place(impact(0.7), s2, 0.7)
place(paper(0.8, 300, 7000), s2, 0.7, 0.2)
groove(s2 + 1.0, 7.0, 0.7, 1)
idx = 0
for li, n in enumerate([3, 2, 2]):
    for j in range(n):
        place(wood(240 + idx * 25), s2 + fr(34 + li * 12 + j * 5), 0.65, -0.4 + idx * 0.12)
        idx += 1
place(paper(0.75, 2000, 500, False), s2 + fr(132), 0.45, -0.2)
for i in range(7):
    place(click(2600 + i * 120, 0.012, 0.22), s2 + fr(150 + i * 3), 1.0, -0.6 + i * 0.2)
place(boom(2.2, 44, 0.7), s2 + fr(180), 0.8)
place(tone(hz(62), 2.2, 0.2), s2 + fr(180), 0.35)
place(tone(hz(69), 2.0, 0.2), s2 + fr(180) + 0.03, 0.22)

# ============================================================ CENA 3 (7–11 s)
s3 = 7.0
place(paper(0.65, 400, 8000), s3 - 0.1, 0.65, 0.6)
place(impact(0.6), s3 + fr(38), 0.6)
groove(s3 + 0.5, 11.0, 0.9, 2)
for i in range(6):
    place(wood(380 + i * 30, 0.09), s3 + fr(8 + i * 4 + 30), 0.5, 0.6 - i * 0.2)
for f_, (a, b) in [(60, (160, 70)), (104, (90, 180)), (148, (150, 75))]:
    place(boing(a, b), s3 + fr(f_), 0.7)
    place(snare_dry(), s3 + fr(f_), 0.35)
for k, f_ in enumerate((178, 186, 190, 194, 198)):
    place(pop(380 + k * 90), s3 + fr(f_), 0.75, -0.4 + k * 0.2)
place(kick(0.4, 140, 45), s3 + fr(204), 0.7)
place(wood(200, 0.15), s3 + fr(204), 0.6)

# ============================================================ CENA 4 (11–16 s)
s4 = 11.0
place(paper(0.6, 6000, 600), s4, 0.7)
for i in range(7):
    place(wood(260 + i * 18, 0.08), s4 + fr(22 + i * 3), 0.45, -0.7 + i * 0.2)
groove(s4, s4 + 2.0, 0.65, 1)
place(tone(hz(74), 0.8, 0.4), s4 + fr(60), 0.3, -0.3)
place(tone(hz(81), 0.8, 0.4), s4 + fr(64), 0.25, 0.3)
place(paper(0.4, 800, 5000, False), s4 + fr(84), 0.55, 0.5)
place(paper(0.4, 700, 4500, False), s4 + fr(90), 0.5, 0.6)
place(paper(0.45, 5000, 700), s4 + fr(114), 0.6, 0.8)
place(riser(fr(180) - fr(128), 200, 6000), s4 + fr(128), 0.45)
place(blade(), s4 + fr(150), 0.9)
# silêncio de respiro antes do travamento
i0, i1 = int((s4 + fr(176)) * SR), int((s4 + fr(180)) * SR)
L[i0:i1] *= np.linspace(1, 0.15, i1 - i0)
R[i0:i1] *= np.linspace(1, 0.15, i1 - i0)
place(impact(1.3), s4 + fr(180), 1.0)
place(tone(hz(50), 3.0, 0.15), s4 + fr(180), 0.45)
place(tone(hz(62), 2.6, 0.25), s4 + fr(180) + 0.02, 0.3)
for i, f_ in enumerate((186, 189, 192, 195)):
    place(click(2200 + i * 300, 0.012, 0.2), s4 + fr(f_), 1.0, (-1) ** i * 0.5)
# pulso contido na contemplação
for k in range(4):
    place(kick(0.4, 80, 38, 1.0), s4 + 3.5 + k * 0.5, 0.4)

# ============================================================ CENA 5 (16–21 s)
s5 = 16.0
place(paper(0.5, 800, 7000), s5 + fr(8), 0.55, -0.3)
place(riser(fr(92) - fr(26), 200, 9000), s5 + fr(26), 0.55)
place(impact(0.8), s5 + fr(94), 0.7)
place(paper(0.9, 9000, 400), s5 + fr(96), 0.45)
place(impact(0.9), s5 + fr(160), 0.75)
groove(s5 + fr(160), 21.0, 1.0, 2)
place(tone(hz(69), 1.4, 0.2), s5 + fr(150), 0.25)
place(paper(0.4, 900, 4000), s5 + fr(180), 0.45, -0.5)
for i in range(10):
    place(wood(280 + i * 26, 0.09), s5 + fr(200 + i * 4), 0.6, -0.6 + i * 0.13)
    place(click(3000 + i * 150, 0.01, 0.15), s5 + fr(200 + i * 4), 1.0, 0.4)
place(paper(0.5, 600, 9000), s5 + fr(272), 0.6)

# ============================================================ CENA 6 (21–27 s)
s6 = 21.0
place(paper(0.5, 9000, 900), s6, 0.6)
groove(s6, 27.0, 0.85, 2)
ui = [20, 26, 30, 34, 40, 46, 52, 66, 90, 108, 114, 118, 126, 140, 146, 156, 160, 164, 172, 228, 234, 242, 250]
for i, f_ in enumerate(ui):
    place(click(1900 + (i % 6) * 380, 0.014, 0.28), s6 + fr(f_), 1.0, ((i * 37) % 11 - 5) / 6)
for i in range(13):
    place(click(2600 + i * 90, 0.01, 0.2), s6 + fr(70 + i * 2), 1.0, -0.6 + i * 0.1)
for i in range(12):
    place(click(2400 + i * 90, 0.01, 0.2), s6 + fr(196 + i * 2), 1.0, 0.6 - i * 0.1)
place(pop(700), s6 + fr(150), 0.6)
place(pop(520), s6 + fr(172), 0.5)
place(click(4200, 0.02, 0.6), s6 + fr(218), 1.0, 0.4)
place(tone(hz(86), 0.5, 0.5), s6 + fr(222), 0.25, 0.4)
place(tone(hz(93), 0.6, 0.5), s6 + fr(226), 0.2, 0.4)
for k in range(14):
    place(click(5200, 0.006, 0.12), s6 + fr(250 + k * 3), 1.0, 0.3)
for f_ in (100, 214, 282):
    place(paper(0.6, 500, 3000, False), s6 + fr(f_), 0.3, 0.0)

# ============================================================ CENA 7 (27–30 s)
s7 = 27.0
i0 = int(s7 * SR)
L[i0:] *= np.exp(-np.arange(N - i0) / (SR * 0.05))  # corte seco do groove
R[i0:] *= np.exp(-np.arange(N - i0) / (SR * 0.05))
L[i0:] += room[i0:]
R[i0:] += room[i0:]
place(paper(0.8, 6000, 300), s7, 0.7)
place(boom(1.2, 50, 0.5), s7 + fr(40), 0.5)
for i in range(7):
    place(wood(300 + i * 20, 0.08), s7 + fr(46 + i * 3), 0.45, -0.6 + i * 0.2)
# ASSINATURA: o corte do encaixe
place(blade(0.5), s7 + fr(86), 1.0)
place(impact(0.9), s7 + fr(92), 0.75)
place(tone(hz(62), 2.4, 0.3), s7 + fr(92), 0.4, -0.15)
place(tone(hz(69), 2.4, 0.3), s7 + fr(98), 0.32, 0.15)
place(tone(hz(74), 2.2, 0.25), s7 + fr(104), 0.22)
place(paper(0.5, 900, 3500, False), s7 + fr(108), 0.3)

# ------------------------------------------------------------ master
def room_verb(x, size=0.6, mix=0.12):
    n = int(size * SR)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * (7 / size))
    ir = lp(ir, 5000)
    ir /= np.sqrt(np.sum(ir**2))
    return x * (1 - mix) + fftconvolve(x, ir)[: len(x)] * mix


L = hp(room_verb(L), 28)
R = hp(room_verb(R), 28)
fo = int(0.8 * SR)
L[-fo:] *= np.linspace(1, 0, fo)
R[-fo:] *= np.linspace(1, 0, fo)
peak = max(np.abs(L).max(), np.abs(R).max())
L = sc(L / peak * 1.3, 1.15) * 0.92
R = sc(R / peak * 1.3, 1.15) * 0.92
wavfile.write("public/audio/launch.wav", SR, (np.stack([L, R], 1) * 32767).astype(np.int16))
print("ok")
