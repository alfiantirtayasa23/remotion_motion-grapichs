"""
Membuat sound effect sintetis (orisinal, bebas lisensi) untuk video promo.
Jalankan:  python3 scripts/generate_sfx.py
Hasil:     public/sfx/*.wav
"""

import os
import wave

import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")
rng = np.random.default_rng(7)


def t_axis(dur):
    return np.arange(int(SR * dur)) / SR


def save(name, x, peak=0.9):
    x = np.asarray(x, dtype=np.float64)
    # fade in/out pendek agar tidak ada "klik" digital
    n = min(len(x) // 10, int(SR * 0.004))
    if n > 0:
        ramp = np.linspace(0, 1, n)
        x[:n] *= ramp
        x[-n:] *= ramp[::-1]
    m = np.max(np.abs(x)) or 1
    x = x / m * peak
    data = (x * 32767).astype(np.int16)
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


def lowpass_sweep(x, cutoffs):
    """Low-pass satu kutub dengan cutoff berubah per sampel."""
    y = np.zeros_like(x)
    a = 1 - np.exp(-2 * np.pi * cutoffs / SR)
    acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def whoosh(dur=0.55, lo=300, hi=5000, peak_at=0.5):
    t = t_axis(dur)
    p = t / dur
    bell = np.exp(-((p - peak_at) ** 2) / 0.045)
    noise = rng.standard_normal(len(t))
    cut = lo + (hi - lo) * bell
    y = lowpass_sweep(noise, cut)
    y = y - lowpass_sweep(y, np.full(len(t), 150.0))  # buang dengung rendah
    return y * bell


def pop(f0=900, f1=280, dur=0.12):
    t = t_axis(dur)
    freq = f1 + (f0 - f1) * np.exp(-t * 40)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * np.exp(-t * 28)


def click(dur=0.05):
    t = t_axis(dur)
    tick = np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 180)
    noise = rng.standard_normal(len(t)) * np.exp(-t * 400) * 0.6
    return tick + noise


def tick(dur=0.03):
    t = t_axis(dur)
    return np.sin(2 * np.pi * 1700 * t) * np.exp(-t * 160)


def bell_tone(freq, dur, decay):
    t = t_axis(dur)
    tone = (
        np.sin(2 * np.pi * freq * t)
        + 0.45 * np.sin(2 * np.pi * freq * 2.01 * t) * np.exp(-t * 3)
        + 0.2 * np.sin(2 * np.pi * freq * 3.02 * t) * np.exp(-t * 6)
    )
    return tone * np.exp(-t * decay)


def notify():
    a = bell_tone(1318.5, 0.6, 7)  # E6
    b = bell_tone(1760.0, 0.6, 7)  # A6
    out = np.zeros(int(SR * 0.75))
    out[: len(a)] += a
    off = int(SR * 0.09)
    out[off : off + len(b)] += b
    return out


def success():
    notes = [1046.5, 1318.5, 1568.0, 2093.0]  # C6 E6 G6 C7
    out = np.zeros(int(SR * 1.2))
    for i, f in enumerate(notes):
        tone = bell_tone(f, 0.9, 5)
        off = int(SR * 0.06 * i)
        out[off : off + len(tone)] += tone * (0.8 if i < 3 else 1)
    return out


def sparkle():
    out = np.zeros(int(SR * 0.7))
    for i, f in enumerate([2637, 3136, 3520, 4186, 3951]):
        tone = bell_tone(f, 0.35, 14) * 0.6
        off = int(SR * 0.045 * i)
        out[off : off + len(tone)] += tone
    return out


def riser(dur=0.7):
    t = t_axis(dur)
    p = t / dur
    noise = rng.standard_normal(len(t))
    y = lowpass_sweep(noise, 400 + 7000 * p**2)
    sweep = np.sin(2 * np.pi * np.cumsum(300 + 900 * p**2) / SR) * 0.25
    env = p**1.6 * (1 - np.clip((p - 0.93) / 0.07, 0, 1))
    return (y + sweep) * env


def impact(dur=1.0):
    t = t_axis(dur)
    freq = 45 + 70 * np.exp(-t * 18)
    boom = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 5)
    thump = lowpass_sweep(rng.standard_normal(len(t)), np.full(len(t), 900.0))
    thump *= np.exp(-t * 25) * 1.5
    return boom + thump


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    save("whoosh.wav", whoosh())
    save("whoosh-soft.wav", whoosh(dur=0.7, lo=200, hi=2500), peak=0.6)
    save("pop.wav", pop())
    save("pop-high.wav", pop(1400, 500, 0.09), peak=0.7)
    save("click.wav", click())
    save("tick.wav", tick(), peak=0.5)
    save("notify.wav", notify(), peak=0.7)
    save("success.wav", success(), peak=0.75)
    save("sparkle.wav", sparkle(), peak=0.6)
    save("riser.wav", riser(), peak=0.7)
    save("impact.wav", impact())
    print("SFX dibuat di", os.path.abspath(OUT))
