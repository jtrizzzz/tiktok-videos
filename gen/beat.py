"""Drum and bass track that builds toward the payoff moment, so viewers feel the climax coming.

100 bpm, chord roots follow scene.CHORDS (C Am F G, 4 beats each) to sit under the pad.
Sections, as a fraction p of the climax time c:
  start: kick on every beat, so there is energy from frame one
  p > 0.2: 8th hats      p > 0.3: bass      p > 0.45: clap on 2 and 4
  p > 0.75: 16th hats    last 3.2 s: noise riser and snare roll
  last 0.6 s before c: everything drops out except the riser
  at c: big kick and crash, then the full groove until the end
"""
import math, wave
import numpy as np

SR = 44100
BEAT = 0.6
ROOTS = [36, 33, 29, 31]


def _kick(big=False):
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 45 + (130 if big else 90) * np.exp(-t * 28)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * (6 if big else 9))
    click = np.random.default_rng(1).standard_normal(n) * np.exp(-t * 300) * 0.3
    return (s + click) * (1.3 if big else 1.0)


def _noise(n, seed):
    return np.random.default_rng(seed).standard_normal(n)


def _hat(open_=False):
    n = int((0.25 if open_ else 0.06) * SR); t = np.arange(n) / SR
    x = np.diff(_noise(n + 1, 2))
    return x * np.exp(-t * (14 if open_ else 70)) * 0.22


def _clap():
    n = int(0.22 * SR); t = np.arange(n) / SR
    x = _noise(n, 3)
    x = x - np.convolve(x, np.ones(6) / 6, mode="same")
    env = np.exp(-t * 18) + 0.6 * np.exp(-np.maximum(0, t - 0.012) * 40) * (t > 0.012)
    return x * env * 0.5


def _crash():
    n = int(2.2 * SR); t = np.arange(n) / SR
    x = np.diff(_noise(n + 1, 4))
    return x * np.exp(-t * 1.6) * 0.3


def _bass(midi, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 440 * 2 ** ((midi - 69) / 12)
    s = sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 2, 3)) * 0.5
    env = np.minimum(1, t / 0.005) * np.exp(-t * 5)
    return s * env


def add(buf, s, t, g=1.0):
    i = int(t * SR)
    if i >= len(buf) or i < 0:
        return
    j = min(len(buf), i + len(s))
    buf[i:j] += s[: j - i] * g


def make_beat(duration, climax, path):
    c = max(4.0, min(climax, duration))
    buf = np.zeros(int((duration + 2.5) * SR), np.float32)
    K, KB, H, HO, CL, CR = _kick(), _kick(True), _hat(), _hat(True), _clap(), _crash()
    nb = int(duration / BEAT) + 2
    for b in range(nb):
        t = b * BEAT
        if t >= duration:
            break
        before = t < c
        p = t / c if before else 1.0
        drop = before and t > c - 0.6
        if drop:
            continue
        root = ROOTS[(b // 4) % 4]
        add(buf, K, t, 0.9)
        if p > 0.2 or not before:
            add(buf, H, t + BEAT / 2, 1.0)
        if p > 0.75 or not before:
            add(buf, H, t + BEAT / 4, 0.6); add(buf, H, t + 3 * BEAT / 4, 0.6)
        if (p > 0.45 or not before) and b % 2 == 1:
            add(buf, CL, t, 1.0)
        if p > 0.3 or not before:
            add(buf, _bass(root, BEAT / 2), t, 0.55)
            add(buf, _bass(root + (12 if b % 2 else 7), BEAT / 2), t + BEAT / 2, 0.4)
    # riser and snare roll into the drop
    rs = c - 3.2
    if rs > 1:
        n = int(3.2 * SR); tt = np.arange(n) / SR
        x = _noise(n, 9); x = x - np.convolve(x, np.ones(4) / 4, mode="same")
        sweep = np.sin(2 * np.pi * np.cumsum(200 + 900 * (tt / 3.2) ** 2) / SR)
        add(buf, (x * 0.25 + sweep * 0.12) * (tt / 3.2) ** 2, rs, 1.0)
        k = 0; t = rs
        while t < c - 0.6:
            u = (t - rs) / 2.6
            add(buf, CL, t, 0.35 + 0.5 * u)
            step = BEAT / 2 if u < 0.4 else (BEAT / 4 if u < 0.75 else BEAT / 8)
            t += step; k += 1
    add(buf, KB, c, 1.2); add(buf, CR, c, 1.0); add(buf, HO, c, 1.0)
    out = buf[: int(duration * SR)]
    out = np.tanh(out / (np.percentile(np.abs(out), 99.8) + 1e-6) * 0.9) * 0.9
    fade = int(0.4 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)
    pcm = (np.stack([out, out], 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
