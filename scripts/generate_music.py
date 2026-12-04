"""
Musik latar orisinal (bebas lisensi) untuk promo Arca Genk.
Lo-fi jazz elegan, 96 BPM, 8 birama = 20 detik.

Jalankan:  python3 scripts/generate_music.py
Hasil:     public/audio/music.wav (stereo, 44.1 kHz)
"""

import os
import wave

import numpy as np

SR = 44100
BPM = 96
BEAT = 60 / BPM  # 0.625 s
BAR = BEAT * 4  # 2.5 s
BARS = 8
LENGTH = BARS * BAR  # 20 s
N = int(SR * LENGTH)
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "audio", "music.wav")
rng = np.random.default_rng(2026)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def t_axis(dur):
    return np.arange(int(SR * dur)) / SR


# ---------- Instrumen ----------


def epiano(freq, dur, vel=1.0):
    """Electric piano gaya FM: lembut, bening."""
    t = t_axis(dur)
    index = 1.4 * np.exp(-t * 3.5) + 0.15
    mod = np.sin(2 * np.pi * freq * t)
    car = np.sin(2 * np.pi * freq * t + index * mod)
    bell = 0.12 * np.sin(2 * np.pi * freq * 4 * t) * np.exp(-t * 9)
    env = (1 - np.exp(-t * 300)) * (0.75 * np.exp(-t * 1.6) + 0.25 * np.exp(-t * 0.4))
    rel = np.clip((dur - t) / 0.08, 0, 1)
    return (car + bell) * env * rel * vel


def pad(freq, dur, vel=1.0):
    """Pad hangat: sinus ter-detune + oktaf, attack lambat."""
    t = t_axis(dur)
    x = np.zeros_like(t)
    for d, a in [(-0.0018, 0.5), (0.0, 0.6), (0.0021, 0.5)]:
        x += a * np.sin(2 * np.pi * freq * (1 + d) * t + rng.uniform(0, 6.28))
    x += 0.18 * np.sin(2 * np.pi * freq * 2 * t)
    env = np.clip(t / 0.9, 0, 1) * np.clip((dur - t) / 0.9, 0, 1)
    return x * env * vel


def pluck(freq, dur=0.6, vel=1.0):
    t = t_axis(dur)
    x = np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 14)
    return x * np.exp(-t * 7.5) * (1 - np.exp(-t * 800)) * vel


def bass(freq, dur, vel=1.0):
    t = t_axis(dur)
    x = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 2 * t)
    env = (1 - np.exp(-t * 200)) * np.exp(-t * 1.2) * np.clip((dur - t) / 0.05, 0, 1)
    return x * env * vel


def kick():
    t = t_axis(0.4)
    f = 45 + 85 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def onepole_lp(x, cutoff):
    a = 1 - np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc)
        y[i] = acc
    return y


def shaker():
    t = t_axis(0.07)
    n = rng.standard_normal(len(t))
    hp = n - onepole_lp(n, 5000)
    return hp * np.exp(-t * 70)


def snap():
    t = t_axis(0.12)
    n = rng.standard_normal(len(t))
    band = onepole_lp(n, 3200) - onepole_lp(n, 900)
    env = np.exp(-t * 60) + 0.5 * np.exp(-np.maximum(t - 0.008, 0) * 60) * (t > 0.008)
    return band * env


# ---------- Aransemen ----------

# (birama, ketukan mulai, durasi ketukan, nada-nada akor, nada bass)
F9 = [53, 57, 60, 64, 67]
EM7 = [52, 55, 59, 62]
AM9 = [57, 60, 64, 67, 71]
DM9 = [50, 53, 57, 60, 64]
G13 = [55, 60, 62, 65, 69]
CM9 = [48, 55, 60, 64, 67, 71, 74]
CHORDS = [
    (0, 0, 4, F9, 41),
    (1, 0, 2, EM7, 40),
    (1, 2, 2, AM9, 45),
    (2, 0, 4, DM9, 38),
    (3, 0, 4, G13, 43),
    (4, 0, 4, F9, 41),
    (5, 0, 2, EM7, 40),
    (5, 2, 2, AM9, 45),
    (6, 0, 2, DM9, 38),
    (6, 2, 2, G13, 43),
    (7, 0, 4, CM9, 36),
]

L = np.zeros(N + SR * 3)
R = np.zeros(N + SR * 3)
wetL = np.zeros_like(L)
wetR = np.zeros_like(R)


def put(buf, x, start_s, gain=1.0):
    i = int(start_s * SR)
    if i < 0:
        x = x[-i:]
        i = 0
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i] * gain


def place(x, start_s, gain, pan=0.0, wet=0.0):
    """pan -1 (kiri) .. 1 (kanan); wet = jumlah kirim ke reverb."""
    gl = gain * np.cos((pan + 1) * np.pi / 4)
    gr = gain * np.sin((pan + 1) * np.pi / 4)
    put(L, x, start_s, gl)
    put(R, x, start_s, gr)
    if wet:
        put(wetL, x, start_s, gl * wet)
        put(wetR, x, start_s, gr * wet)


def swing(beat_pos):
    """Sedikit swing pada not 1/8 yang jatuh di offbeat."""
    return beat_pos + (0.06 if abs((beat_pos * 2) % 2 - 1) < 1e-6 else 0)


for bar, b0, blen, notes, root in CHORDS:
    start = bar * BAR + b0 * BEAT
    dur = blen * BEAT
    last = bar == 7

    # Pad sepanjang akor
    for k, m in enumerate(notes):
        place(pad(hz(m), dur + 0.6, 0.11), start, 1, pan=(k / max(1, len(notes) - 1) - 0.5) * 0.6, wet=0.5)

    # Electric piano: hit di awal + re-hit sinkop
    hits = [(0, 1.0)] if last else [(0, 1.0), (blen - 0.5, 0.55)] if blen == 4 else [(0, 1.0)]
    for hb, v in hits:
        for k, m in enumerate(notes):
            st = start + hb * BEAT + k * 0.012  # strum halus
            place(epiano(hz(m), (4.5 if last else dur - hb * BEAT + 0.3), 0.16 * v), st, 1, pan=-0.15 + k * 0.07, wet=0.35)

    # Bass (mulai birama 3)
    if bar >= 2:
        place(bass(hz(root), BEAT * 1.4, 0.5), start, 1, wet=0.05)
        if blen == 4 and not last:
            place(bass(hz(root), BEAT * 0.6, 0.35), start + 2.5 * BEAT, 1)
            place(bass(hz(root + 7), BEAT * 0.8, 0.33), start + 3 * BEAT, 1)
        if last:
            place(bass(hz(root), BEAT * 4, 0.5), start, 1)

    # Arpeggio 1/8 (mulai birama 2), oktaf atas
    if 1 <= bar <= 6:
        tones = sorted(notes)[1:] + [sorted(notes)[1] + 12]
        steps = int(blen * 2)
        for s in range(steps):
            m = tones[(s * 2 + bar) % len(tones)] + 12
            bp = swing(s * 0.5)
            v = 0.12 if s % 2 == 0 else 0.08
            place(pluck(hz(m), 0.7, v), start + bp * BEAT, 1, pan=0.45 if s % 2 else -0.45, wet=0.45)
            # gema 1/8 bertitik
            place(pluck(hz(m), 0.7, v * 0.35), start + bp * BEAT + 0.75 * BEAT, 1, pan=-0.5 if s % 2 else 0.5, wet=0.5)

    # Not penutup: lonceng tinggi
    if last:
        for k, m in enumerate([79, 83, 86]):
            place(pluck(hz(m), 2.5, 0.12), start + 0.4 + k * 0.18, 1, pan=0.3 - k * 0.3, wet=0.8)

# Drum: birama 3-7 (index 2..6)
K = kick()
SH = shaker()
SN = snap()
for bar in range(2, 7):
    b = bar * BAR
    for beat, v in [(0, 0.55), (1.5, 0.3), (2, 0.45)]:
        place(K, b + beat * BEAT, v)
    for e in range(8):
        bp = swing(e * 0.5)
        v = 0.07 if e % 2 == 0 else 0.11
        place(SH, b + bp * BEAT, v, pan=0.25, wet=0.1)
    if bar >= 4:
        for beat in (1, 3):
            place(SN, b + beat * BEAT, 0.22, pan=-0.1, wet=0.4)
# Kick lembut penanda resolusi
place(K, 7 * BAR, 0.5)

# ---------- Reverb (konvolusi FFT) ----------
ir_t = t_axis(2.4)
ir_l = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 2.6)
ir_r = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 2.6)
ir_l = onepole_lp(ir_l, 5000)
ir_r = onepole_lp(ir_r, 5000)
ir_l /= np.sqrt((ir_l**2).sum())
ir_r /= np.sqrt((ir_r**2).sum())


def convolve(x, ir):
    n = len(x) + len(ir)
    size = 1 << (n - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)
    return y[: len(x)]


L += convolve(wetL, ir_l) * 0.9
R += convolve(wetR, ir_r) * 0.9

# ---------- Intro "membuka" (low-pass menyapu 2 birama pertama) ----------
intro = int(2 * BAR * SR)
for ch in (L, R):
    seg = ch[:intro].copy()
    cut = np.linspace(500, 9000, intro) ** 1.0
    a = 1 - np.exp(-2 * np.pi * cut / SR)
    acc = 0.0
    for i in range(intro):
        acc += a[i] * (seg[i] - acc)
        seg[i] = acc
    ch[:intro] = seg

# ---------- Master ----------
L = L[:N]
R = R[:N]
fade_in = np.clip(np.arange(N) / (0.25 * SR), 0, 1)
fade_out = np.clip((N - np.arange(N)) / (1.6 * SR), 0, 1)
L *= fade_in * fade_out
R *= fade_in * fade_out
peak = max(np.abs(L).max(), np.abs(R).max())
L = np.tanh(L / peak * 1.1) / np.tanh(1.1) * 0.89
R = np.tanh(R / peak * 1.1) / np.tanh(1.1) * 0.89

stereo = np.empty(N * 2)
stereo[0::2] = L
stereo[1::2] = R
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with wave.open(OUT, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((stereo * 32767).astype(np.int16).tobytes())
print("Musik dibuat:", os.path.abspath(OUT), f"({LENGTH:.1f} s)")
