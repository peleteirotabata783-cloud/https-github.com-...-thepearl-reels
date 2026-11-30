"""
EMACREA — trilha original procedural (electronic bass / glitch), 120 BPM.
Cada evento é posicionado no frame exato da animação (30 fps).
Uso: python3 audio/score.py  ->  public/audio/score.wav
"""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 44100
FPS = 30
DUR = 45.0
N = int(SR * DUR)
rng = np.random.default_rng(7)

L = np.zeros(N)
R = np.zeros(N)


def fr(frame):  # frame -> segundos
    return frame / FPS


def t_(d):
    return np.arange(int(d * SR)) / SR


def place(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    gl = gain * np.cos((pan + 1) * np.pi / 4)
    gr = gain * np.sin((pan + 1) * np.pi / 4)
    L[i : i + len(sig)] += sig * gl * 1.4142
    R[i : i + len(sig)] += sig * gr * 1.4142


def lp(x, fc, order=2):
    return sosfilt(butter(order, min(fc, SR / 2 - 100) / (SR / 2), "low", output="sos"), x)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc / (SR / 2), "high", output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], "band", output="sos"), x)


def env(n, a, d, sustain=0.0, curve=4.0):
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-4), np.exp(-(t - a) * curve / max(d, 1e-4)) * (1 - sustain) + sustain)
    return e


def saw(freq, d, detune=0.0):
    t = t_(d)
    ph = (freq * (1 + detune) * t) % 1.0
    return 2 * ph - 1


def sweep_lp(x, f0, f1, block=512):
    """filtro passa-baixa com corte variando no tempo (blocos)"""
    out = np.zeros_like(x)
    nb = int(np.ceil(len(x) / block))
    zi = None
    for b in range(nb):
        fc = f0 * (f1 / f0) ** (b / max(1, nb - 1))
        sos = butter(2, min(fc, SR / 2 - 200) / (SR / 2), "low", output="sos")
        seg = x[b * block : (b + 1) * block]
        if zi is None:
            zi = np.zeros((sos.shape[0], 2))
        y, zi = sosfilt(sos, seg, zi=zi)
        out[b * block : b * block + len(seg)] = y
    return out


def softclip(x, drive=1.0):
    return np.tanh(x * drive) / np.tanh(drive)


# ------------------------------------------------------------------ instrumentos

def kick(d=0.45, f0=150, f1=42, punch=1.0, dist=1.5):
    t = t_(d)
    f = f1 + (f0 - f1) * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * env(len(t), 0.001, d, curve=5)
    click = hp(rng.standard_normal(len(t)), 2000) * np.exp(-t * 300) * 0.4 * punch
    return softclip(s + click, dist)


def snare(d=0.28, tone=190):
    t = t_(d)
    n = bp(rng.standard_normal(len(t)), 1200, 9000) * np.exp(-t * 18)
    b = np.sin(2 * np.pi * tone * t) * np.exp(-t * 30)
    return softclip(n * 0.8 + b * 0.6, 1.4)


def hat(d=0.06, open_=False):
    d = 0.25 if open_ else d
    t = t_(d)
    return hp(rng.standard_normal(len(t)), 7500, 4) * np.exp(-t * (14 if open_ else 70))


def sub(freq, d, a=0.01):
    t = t_(d)
    return np.sin(2 * np.pi * freq * t) * env(len(t), a, d, sustain=0.7, curve=2) * np.minimum(1, (d - t) * 20)


def reese(freq, d, cutoff=900):
    s = saw(freq, d, -0.007) + saw(freq, d, 0.009) + 0.5 * saw(freq / 2, d)
    s = lp(s, cutoff, 2)
    e = env(len(s), 0.005, d, sustain=0.85, curve=1.5) * np.minimum(1, (d - t_(d)) * 30)
    return softclip(s * e * 0.6, 2.2)


def pluck(freq, d=0.25, bright=4000):
    s = saw(freq, d) + 0.6 * saw(freq * 2.003, d)
    s = sweep_lp(s, bright, 300)
    return s * env(len(s), 0.002, d, curve=6) * 0.4


def pad(freqs, d, cutoff=1400, a=1.2):
    s = np.zeros(int(d * SR))
    for fq in freqs:
        for dt in (-0.006, 0.0, 0.007):
            s += saw(fq, d, dt)[: len(s)]
    s = lp(s / (len(freqs) * 3), cutoff, 2)
    t = t_(d)
    e = np.minimum(1, t / a) * np.minimum(1, (d - t) / 1.0)
    return s * e


def noise_riser(d, f0=300, f1=9000, curve=2.0):
    n = rng.standard_normal(int(d * SR))
    out = np.zeros_like(n)
    block = 512
    nb = int(np.ceil(len(n) / block))
    for b in range(nb):
        x = b / max(1, nb - 1)
        fc = f0 * (f1 / f0) ** x
        seg = n[b * block : (b + 1) * block]
        out[b * block : b * block + len(seg)] = bp(seg, fc * 0.7, fc * 1.3, 1)
    t = t_(d)
    return out * (t / d) ** curve


def pitch_riser(d, f0=80, f1=900):
    t = t_(d)
    f = f0 * (f1 / f0) ** (t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = (np.sign(np.sin(ph)) * 0.3 + np.sin(ph * 1.01)) * (t / d) ** 2
    return lp(s, 5000)


def impact(size=1.0):
    d = 2.8 * size
    t = t_(d)
    k = kick(1.2, 180, 32, 1.4, 2.4)
    boom = np.sin(2 * np.pi * 36 * t) * np.exp(-t * 1.6)
    crash = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 3.5) * 0.35
    s = np.zeros(len(t))
    s[: len(k)] += k
    s += boom * 0.9 + crash
    return softclip(s, 1.8)


def whoosh(d=0.45, up=True):
    n = rng.standard_normal(int(d * SR))
    t = t_(d)
    shape = np.sin(np.pi * t / d) ** 2
    out = sweep_lp(n, 400 if up else 8000, 8000 if up else 400)
    return out * shape * 0.5


def zap(f0=2400, f1=90, d=0.18):
    t = t_(d)
    f = f1 + (f0 - f1) * np.exp(-t * 25)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sign(np.sin(ph)) * np.exp(-t * 14) * 0.25


def glitch(src, slices=6, sl=0.03):
    """picota um som em repetições curtas (stutter)"""
    n = int(sl * SR)
    seg = src[:n] * np.hanning(n)
    out = np.zeros(n * slices)
    for i in range(slices):
        out[i * n : (i + 1) * n] = seg * (1 - i / slices * 0.5)
    return out


def tick(freq=3200, d=0.02):
    t = t_(d)
    return np.sin(2 * np.pi * freq * t) * np.exp(-t * 200) * 0.3


def bell(freq, d=4.5):
    """FM bell — assinatura sonora"""
    t = t_(d)
    mod = np.sin(2 * np.pi * freq * 3.5 * t) * 2.2 * np.exp(-t * 2.5)
    return np.sin(2 * np.pi * freq * t + mod) * np.exp(-t * 1.1)


def reverb(x, size=2.2, mix=0.35, damp=4000):
    n = int(size * SR)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * (6.0 / size))
    ir = lp(ir, damp)
    ir /= np.sqrt(np.sum(ir**2))
    wet = fftconvolve(x, ir)[: len(x)]
    return x * (1 - mix) + wet * mix


# ------------------------------------------------------------------ notas (Ré menor)
def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


D1, F1, G1, A1, C2, D2 = hz(26), hz(29), hz(31), hz(33), hz(36), hz(38)
BEAT = 0.5
FX = []  # (sinal, tempo, ganho, pan) enviados ao reverb

# ================================================================== CENA 1 (0–5s)
# chiado de fita
hiss = hp(rng.standard_normal(N), 3000) * 0.012
L += hiss
R += np.roll(hiss, 1234)
# ticks do cursor (pisca a cada 8 frames)
for fr_ in range(0, 34, 16):
    place(tick(2600), fr(fr_), 0.35)
# esfera: batimento cardíaco grave (lub-dub) acompanhando o pulso
for b in [fr(30), fr(50), fr(70)]:
    place(kick(0.35, 90, 38, 0.2, 1.1), b, 0.55)
    place(kick(0.3, 80, 36, 0.1, 1.1), b + 0.17, 0.35)
# sub drone crescendo
place(sub(D1, 3.6, a=2.5) * 0.5, 0.0, 0.35)
# riser da expansão
place(noise_riser(fr(105) - fr(70), 200, 10000, 2.5), fr(70), 0.35)
place(pitch_riser(fr(105) - fr(74), 60, 700), fr(74), 0.18)
# IMPACTO — CRIAR
place(impact(1.2), fr(105), 0.95)
FX.append((impact(1.0) * 0.5, fr(105), 0.5, 0))
place(reese(D1, 1.4, 1200), fr(105), 0.5)
place(glitch(snare(), 8, 0.025), fr(105) + 0.75, 0.25, 0.4)
# respiro e sucção para a cena 2
place(whoosh(0.5, False), fr(135), 0.5, -0.3)

# ================================================================== CENA 2 (5–11s)
s2, s3 = fr(150), fr(330)
t = s2
step = 0
while t < s3 - 0.01:
    bar_pos = step % 8
    if bar_pos in (0, 4):
        place(kick(), t, 0.8)
    if bar_pos in (3,) and step > 8:
        place(kick(0.3), t + 0.25, 0.5)
    if bar_pos in (2, 6):
        place(snare(), t, 0.45, 0.05)
    place(hat(), t + 0.25, 0.22, 0.3)
    place(hat(), t, 0.12, -0.3)
    step += 1
    t += BEAT
# arpejos crescentes (16 avos)
arp = [D2, F1 * 2, A1 * 2, C2 * 2, D2 * 2, A1 * 2, F1 * 2, C2 * 2]
k = 0
t = s2
while t < s3 - 0.3:
    bright = 1500 + 6000 * (t - s2) / (s3 - s2)
    place(pluck(arp[k % len(arp)], 0.22, bright), t, 0.35, 0.5 * np.sin(k))
    k += 1
    t += 0.125
# baixo
for i, nt in enumerate([D1, D1, F1, G1, A1, A1, C2 / 2 * 2, D1, D1, F1, G1, A1]):
    place(reese(nt, 0.48, 700 + i * 60), s2 + i * BEAT, 0.42)
# palavras: IDEIAS / IMAGINAÇÃO / POSSIBILIDADES
for fr_, pan in [(165, -0.3), (195, 0.3), (225, -0.1)]:
    place(kick(0.5, 200, 40, 1.2, 2.5), fr(fr_), 0.75)
    place(zap(3000, 80, 0.22), fr(fr_), 0.4, pan)
    FX.append((snare(0.4), fr(fr_), 0.35, pan))
# transformação / câmera
place(whoosh(0.5, True), fr(150) - 0.1, 0.45, 0.4)
place(whoosh(0.4, True), fr(240), 0.4, -0.4)
# convergência -> A CRIATIVIDADE É UM PRESENTE
place(noise_riser(fr(270) - fr(240), 500, 8000, 2), fr(240), 0.3)
place(impact(0.8), fr(270), 0.7)
FX.append((bell(hz(74), 2.5) * 0.4, fr(270), 0.35, 0.2))
for i, fr_ in enumerate([270, 274, 280, 286]):
    place(tick(1800 + i * 400), fr(fr_), 0.4, (-1) ** i * 0.4)

# ================================================================== CENA 3 (11–18s) — respiro
s4 = fr(540)
# pad quente Dm9 — intimidade
place(pad([hz(50), hz(57), hz(60), hz(64), hz(65)], s4 - s3 + 0.4, 1100, 1.4), s3 - 0.2, 0.32, 0)
place(sub(D1, s4 - s3, a=1.5), s3, 0.35)
# batimento lento (1/s) — "Deus conosco" como presença
for i in range(7):
    place(kick(0.6, 70, 34, 0.0, 1.0), s3 + 0.4 + i * 1.0, 0.45)
# brilho cristalino nas letras de EMANUEL (revelação)
for i, m in enumerate([74, 77, 81, 84, 86, 89, 93]):
    FX.append((bell(hz(m), 1.8) * 0.15, fr(332 + i * 3), 0.5, -0.6 + i * 0.2))
# DEUS CONOSCO — acorde em sino
FX.append((sum(bell(hz(m), 4.0) for m in (62, 69, 74, 77)) * 0.12, fr(330 + 64), 0.7, 0))
# NUEL desaparece -> EMA
for i in range(4):
    place(whoosh(0.28, False), fr(330 + 132 + i * 4), 0.22, 0.6 - i * 0.2)
place(kick(0.6, 120, 38, 0.6, 1.6), fr(330 + 168), 0.55)
# riser para o drop
place(noise_riser(s4 - fr(500), 300, 12000, 3), fr(500), 0.4)
place(pitch_riser(s4 - fr(505), 100, 1200), fr(505), 0.16)

# ================================================================== CENA 4 (18–24s) — DROP
s5 = fr(720)
place(impact(0.9), s4, 0.85)
t = s4
step = 0
while t < s5 - 0.01:
    pos = step % 4
    if pos == 0:
        place(kick(0.4, 160, 42, 1.2, 2.0), t, 0.85)
    if pos == 2:
        place(snare(0.3, 210), t, 0.55)
    if step % 8 == 5:
        place(kick(0.3), t + 0.25, 0.55)
    for j in range(4):
        place(hat(0.04), t + j * 0.125, 0.16 if j % 2 else 0.08, 0.35)
    step += 1
    t += BEAT
# reese crescendo com filtros em movimento
seq = [D1, D1, D1, F1, G1, G1, A1, C2 / 2 * 2, D1, D1, F1, G1]
for i, nt in enumerate(seq):
    place(reese(nt, 0.5, 600 + 500 * abs(np.sin(i * 0.8))), s4 + i * BEAT, 0.48)
# trocas de estilo do CREATE — cada transformação tem um som
for fr_, kind in [(552, "zap"), (567, "liquid"), (597, "zap"), (612, "inflate"), (627, "glitch"), (642, "melt"), (657, "liquid")]:
    at = fr(fr_)
    if kind == "zap":
        place(zap(4000, 100, 0.2), at, 0.45, 0.3)
    elif kind == "liquid":
        place(lp(whoosh(0.5, True), 3000), at, 0.5, -0.3)
        place(bp(glitch(pluck(D2 * 2, 0.2), 6, 0.04), 400, 5000), at, 0.35)
    elif kind == "inflate":
        place(pitch_riser(0.3, 80, 400) * 0.8, at, 0.4)
    elif kind == "glitch":
        place(glitch(snare(), 10, 0.02), at, 0.4, 0.4)
    elif kind == "melt":
        place(sweep_lp(reese(D1, 0.5, 4000), 4000, 120), at, 0.45)
# entrada horizontal do CREATE
place(whoosh(0.35, True), s4 - 0.15, 0.55, 0.8)
# TE se dissolve -> CREA
place(sweep_lp(rng.standard_normal(int(0.8 * SR)) * 0.4, 6000, 200), fr(540 + 134), 0.35, 0.5)

# ================================================================== CENA 5 (24–30s) — TENSÃO
hit = fr(840)
s6 = fr(900)
place(sub(D1, hit - s5), s5, 0.45)
place(noise_riser(hit - s5, 200, 12000, 3.0), s5, 0.45)
place(pitch_riser(hit - fr(760), 60, 1400), fr(760), 0.2)
# pulso de kick acelerando -> rufar de caixa
t = s5
while t < fr(790):
    place(kick(0.3, 130, 40, 0.8, 1.6), t, 0.55)
    t += BEAT
rolls = []
t = fr(790)
gap = 0.25
while t < hit - 0.03:
    place(snare(0.15), t, 0.25 + 0.4 * (t - fr(790)) / (hit - fr(790)), (rng.random() - 0.5) * 0.4)
    t += gap
    gap = max(0.04, gap * 0.9)
# equações
place(zap(3000, 60, 0.3), fr(790), 0.5)
place(zap(3600, 60, 0.3), fr(815), 0.55)
# silêncio de 2 frames antes da união (respiro de impacto)
i0, i1 = int((hit - 0.06) * SR), int(hit * SR)
L[i0:i1] *= np.linspace(1, 0.1, i1 - i0)
R[i0:i1] *= np.linspace(1, 0.1, i1 - i0)
# UNIÃO — EMACREA
place(impact(1.4), hit, 1.0)
FX.append((impact(1.2) * 0.6, hit, 0.6, 0))
FX.append((sum(bell(hz(m), 3.5) for m in (62, 69, 72, 77, 81)) * 0.16, hit + 0.05, 0.8, 0))
place(pad([hz(50), hz(57), hz(62), hz(65), hz(69)], s6 - hit + 0.2, 2200, 0.2), hit, 0.28)
place(whoosh(0.7, False), hit, 0.4)

# ================================================================== CENA 6 (30–39s) — GROOVE
s7 = fr(1170)
t = s6
step = 0
while t < s7 - 0.01:
    pos = step % 8
    if pos in (0, 3, 4):
        place(kick(0.4, 160, 42, 1.0, 2.0), t + (0.25 if pos == 3 else 0), 0.8)
    if pos in (2, 6):
        place(snare(0.28, 200), t, 0.5)
    place(hat(0.05), t + 0.25, 0.2, 0.3)
    if pos == 7:
        place(hat(open_=True), t + 0.25, 0.12, -0.3)
    for j in (1, 3):
        place(hat(0.03), t + j * 0.125, 0.07, -0.4)
    step += 1
    t += BEAT
bass = [D1, D1, F1, D1, G1, G1, A1, C2 / 2 * 2]
for i in range(int((s7 - s6) / BEAT)):
    place(reese(bass[i % 8], 0.48, 800 + 400 * (i % 4 == 0)), s6 + i * BEAT, 0.45)
arp2 = [D2 * 2, A1 * 2, F1 * 4, A1 * 2, C2 * 2, G1 * 4, A1 * 2, F1 * 2]
for i in range(int((s7 - s6) / 0.25)):
    place(pluck(arp2[i % 8], 0.2, 3500), s6 + i * 0.25, 0.22, 0.6 * np.sin(i * 0.7))
# frases cinéticas
for fr_ in (900, 962, 1024, 1086):
    place(impact(0.6), fr(fr_), 0.55)
    place(zap(3500, 90, 0.2), fr(fr_), 0.35, 0.4)
# interfaces se encaixando (snaps)
for i, fr_ in enumerate([910, 918, 923, 932, 937, 944, 950, 958, 975, 990, 1003, 1010, 1040, 1046, 1052, 1058, 1100, 1110, 1120]):
    place(tick(1500 + (i % 5) * 450, 0.03), fr(fr_), 0.5, (-1) ** i * 0.5)
place(whoosh(0.5, True), fr(1020), 0.4, -0.5)  # troca de site
place(sweep_lp(rng.standard_normal(int(0.5 * SR)) * 0.5, 300, 9000), fr(1080), 0.35)  # virada vermelha
place(noise_riser(s7 - fr(1130), 400, 12000, 3), fr(1130), 0.4)

# ================================================================== CENA 7 (39–45s) — CLÍMAX
logo = fr(1260)
for i, fr_ in enumerate([1170, 1188, 1206, 1224, 1242]):
    place(impact(0.7 + 0.1 * i), fr(fr_), 0.75)
    place(reese([D1, F1, A1, G1, D1][i], 0.6, 1500), fr(fr_), 0.5)
    place(snare(0.3), fr(fr_), 0.4)
    for j in range(4):
        place(hat(0.04), fr(fr_) + j * 0.15, 0.15, 0.3)
# corte total -> assinatura
i0 = int((logo - 0.04) * SR)
L[i0:] *= 0.0
R[i0:] *= 0.0
hiss2 = hp(rng.standard_normal(N - i0), 3000) * 0.008
L[i0:] += hiss2
R[i0:] += hiss2
# ASSINATURA SONORA EMACREA: 3 notas ascendentes (E-M-A / C-R-E-A) + acorde final
sig_t = fr(1265)
for j, m in enumerate([62, 69, 74]):
    FX.append((bell(hz(m), 2.5) * 0.35, sig_t + j * 0.12, 0.8, -0.3 + j * 0.3))
FX.append((sum(bell(hz(m), 5.0) for m in (50, 62, 69, 72, 76, 81)) * 0.18, sig_t + 0.42, 0.9, 0))
place(sub(D1, 2.8, a=0.05), sig_t + 0.42, 0.5)
place(kick(0.8, 140, 34, 0.3, 1.3), sig_t + 0.42, 0.7)

# ------------------------------------------------------------------ reverb send + master
fxL = np.zeros(N)
fxR = np.zeros(N)
for sig, at, g, pan in FX:
    i = int(at * SR)
    sig = sig[: N - i]
    fxL[i : i + len(sig)] += sig * g * np.cos((pan + 1) * np.pi / 4) * 1.414
    fxR[i : i + len(sig)] += sig * g * np.sin((pan + 1) * np.pi / 4) * 1.414
fxL = reverb(fxL, 3.2, 0.6)
fxR = reverb(fxR, 3.4, 0.6)
L += fxL
R += fxR
# reverb geral sutil
L = reverb(L, 1.2, 0.12, 6000)
R = reverb(R, 1.25, 0.12, 6000)
# fade final
fo = int(1.2 * SR)
L[-fo:] *= np.linspace(1, 0, fo)
R[-fo:] *= np.linspace(1, 0, fo)
# master: high-pass de limpeza, saturação suave, normalização
L = hp(L, 25)
R = hp(R, 25)
peak = max(np.abs(L).max(), np.abs(R).max())
L = softclip(L / peak * 1.25, 1.2) * 0.93
R = softclip(R / peak * 1.25, 1.2) * 0.93
out = np.stack([L, R], axis=1)
wavfile.write("public/audio/score.wav", SR, (out * 32767).astype(np.int16))
print("ok", out.shape, DUR)
