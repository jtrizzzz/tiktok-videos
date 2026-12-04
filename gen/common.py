"""Shared drawing, encoding and audio helpers for all video formats."""
import math, subprocess, os, wave, colorsys
import numpy as np
import cairo

W, H, FPS, SR = 1080, 1920, 60, 44100
CX, CY = W / 2, H / 2 + 60
C = np.array([CX, CY])

BGHUE = float(os.environ.get("BGHUE", "0.72"))


def hsv(h, s=0.85, v=1.0):
    return colorsys.hsv_to_rgb(h % 1.0, s, v)


def new_ctx():
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    return surf, cairo.Context(surf)


# ---------- background ----------
def _make_bg():
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    c = cairo.Context(s)
    c.set_source_rgb(0.015, 0.015, 0.03); c.paint()
    # deep night palette, navy to violet, so the neon rings pop like the top satisfying channels
    hb = 0.6 + BGHUE * 0.22
    top = hsv(hb, 0.8, 0.30); bot = hsv(hb + 0.05, 0.85, 0.13)
    lg = cairo.LinearGradient(0, 0, 0, H)
    lg.add_color_stop_rgb(0, *[x * 0.55 for x in top])
    lg.add_color_stop_rgb(0.5, *bot)
    lg.add_color_stop_rgb(1, 0.01, 0.01, 0.02)
    c.set_source(lg); c.paint()
    g = cairo.RadialGradient(CX, CY, 40, CX, CY, 900)
    g.add_color_stop_rgba(0, *top, 0.85)
    g.add_color_stop_rgba(1, *top, 0)
    c.set_source(g); c.paint()
    # soft vignette
    v = cairo.RadialGradient(CX, H / 2, 500, CX, H / 2, 1250)
    v.add_color_stop_rgba(0, 0, 0, 0, 0); v.add_color_stop_rgba(1, 0, 0, 0, 0.65)
    c.set_source(v); c.paint()
    # faint dust so flat areas do not band after TikTok re-encode
    rng = np.random.default_rng(int(BGHUE * 1000))
    for _ in range(90):
        x, y = rng.uniform(0, W), rng.uniform(0, H); r = rng.uniform(0.8, 2.2)
        c.set_source_rgba(1, 1, 1, rng.uniform(0.04, 0.14)); c.arc(x, y, r, 0, 2 * math.pi); c.fill()
    return s


_BG = None


def clear(ctx):
    global _BG
    if _BG is None:
        _BG = _make_bg()
    ctx.set_source_surface(_BG, 0, 0); ctx.paint()


# ---------- text ----------
def text(ctx, s, y, size, rgb=(1, 1, 1), alpha=1.0, bold=True, x=None):
    if alpha <= 0.01:
        return
    ctx.select_font_face("DejaVu Sans", cairo.FONT_SLANT_NORMAL,
                         cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)
    e = ctx.text_extents(s)
    tx = (W / 2 if x is None else x) - e.width / 2 - e.x_bearing
    ctx.new_path(); ctx.move_to(tx, y); ctx.text_path(s)
    ctx.set_source_rgba(0, 0, 0, 0.9 * alpha)
    ctx.set_line_width(size * 0.18); ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.stroke_preserve()
    ctx.set_source_rgba(*rgb, alpha); ctx.fill()


def pop_scale(age, dur=0.25, amt=0.35):
    """Size multiplier for a number that just changed: 1+amt at age 0, eases back to 1."""
    if age < 0 or age > dur:
        return 1.0
    return 1 + amt * (1 - age / dur) ** 2


def progress_bar(ctx, frac, y, rgb, label=None, w=760, h=26):
    frac = max(0.0, min(1.0, frac))
    x0 = (W - w) / 2
    def rr(x, yy, ww, hh, r):
        ctx.new_sub_path()
        ctx.arc(x + ww - r, yy + r, r, -math.pi / 2, 0); ctx.arc(x + ww - r, yy + hh - r, r, 0, math.pi / 2)
        ctx.arc(x + r, yy + hh - r, r, math.pi / 2, math.pi); ctx.arc(x + r, yy + r, r, math.pi, 1.5 * math.pi)
        ctx.close_path()
    ctx.new_path(); rr(x0, y, w, h, h / 2); ctx.set_source_rgba(0, 0, 0, 0.55); ctx.fill_preserve()
    ctx.set_source_rgba(1, 1, 1, 0.25); ctx.set_line_width(2); ctx.stroke()
    if frac > 0.01:
        fw = max(h, w * frac)
        ctx.new_path(); rr(x0, y, fw, h, h / 2)
        g = cairo.LinearGradient(x0, 0, x0 + w, 0)
        g.add_color_stop_rgb(0, *[c * 0.7 for c in rgb]); g.add_color_stop_rgb(1, *rgb)
        ctx.set_source(g); ctx.fill()
    if label:
        text(ctx, label, y + h + 46, 34, (1, 1, 1), 0.85, bold=False)


# ---------- balls ----------
_SPR = {}


def sprite(r, rgb, glow=2.1):
    """Pre-rendered glowing ball. Returns (surface, offset)."""
    key = (round(r * 2) / 2, tuple(round(c * 40) for c in rgb), glow)
    s = _SPR.get(key)
    if s is None:
        o = int(math.ceil(r * glow)) + 2
        s = cairo.ImageSurface(cairo.FORMAT_ARGB32, 2 * o, 2 * o)
        c = cairo.Context(s)
        g = cairo.RadialGradient(o, o, r * 0.5, o, o, r * glow)
        g.add_color_stop_rgba(0, *rgb, 0.55); g.add_color_stop_rgba(0.45, *rgb, 0.18); g.add_color_stop_rgba(1, *rgb, 0)
        c.set_source(g); c.arc(o, o, r * glow, 0, 2 * math.pi); c.fill()
        b = cairo.RadialGradient(o - r * 0.35, o - r * 0.35, r * 0.1, o, o, r)
        b.add_color_stop_rgb(0, *[min(1, x * 0.5 + 0.55) for x in rgb]); b.add_color_stop_rgb(0.7, *rgb)
        b.add_color_stop_rgb(1, *[x * 0.75 for x in rgb])
        c.set_source(b); c.arc(o, o, r, 0, 2 * math.pi); c.fill()
        c.set_source_rgba(1, 1, 1, 0.55); c.arc(o - r * 0.32, o - r * 0.36, r * 0.26, 0, 2 * math.pi); c.fill()
        s = (s, o); _SPR[key] = s
    return s


def ball(ctx, x, y, r, rgb, alpha=1.0, glow=2.1):
    s, o = sprite(r, rgb, glow)
    ctx.set_source_surface(s, x - o, y - o)
    if alpha >= 0.999:
        ctx.paint()
    else:
        ctx.paint_with_alpha(alpha)


def hue_rgb(h, s=0.78, v=1.0):
    # quantise so the sprite cache stays small
    return hsv(round((h % 1) * 48) / 48, s, v)


def ring(ctx, R, rgb, rot=0.0, gap=0.0, width=12, pulse=0.0, alpha=1.0):
    """Ring of radius R. gap is the opening in radians centred on angle rot."""
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.new_path()
    if gap > 0.001:
        a0, a1 = rot + gap / 2, rot - gap / 2 + 2 * math.pi
    else:
        a0, a1 = 0, 2 * math.pi
    glow_w = width * (3.2 + 2.5 * pulse)
    ctx.set_source_rgba(*rgb, (0.16 + 0.3 * pulse) * alpha); ctx.set_line_width(glow_w)
    ctx.arc(CX, CY, R, a0, a1); ctx.stroke()
    ctx.set_source_rgba(*[min(1, c + 0.35 * pulse) for c in rgb], alpha); ctx.set_line_width(width)
    ctx.arc(CX, CY, R, a0, a1); ctx.stroke()
    ctx.set_source_rgba(1, 1, 1, (0.35 + 0.4 * pulse) * alpha); ctx.set_line_width(width * 0.28)
    ctx.arc(CX, CY, R, a0, a1); ctx.stroke()


def shards(ctx, R, age, seed=0, n=40, hue0=0.0, cy_drop=True):
    """Ring breaking into pieces that fly out and fall."""
    if age > 1.6:
        return
    rng = np.random.default_rng(seed)
    for k in range(n):
        a = k / n * 2 * math.pi
        sp = rng.uniform(250, 650)
        x = CX + math.cos(a) * (R + sp * age)
        y = CY + math.sin(a) * (R + sp * age) + (500 * age * age if cy_drop else 0)
        al = max(0.0, 1 - age / 1.6)
        ctx.set_source_rgba(*hsv(hue0 + k / n, 0.6, 1), al); ctx.set_line_width(10)
        ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        ca = a + rng.uniform(-1, 1) * age * 4
        ctx.new_path()
        ctx.move_to(x - math.cos(ca + 1.57) * 22, y - math.sin(ca + 1.57) * 22)
        ctx.line_to(x + math.cos(ca + 1.57) * 22, y + math.sin(ca + 1.57) * 22)
        ctx.stroke()


def flash(ctx, a, rgb=(1, 1, 1)):
    if a > 0.01:
        ctx.set_source_rgba(*rgb, a); ctx.paint()


class Particles:
    def __init__(self, seed=1):
        self.rng = np.random.default_rng(seed); self.p = []

    def burst(self, x, y, rgb, n=24, sp=(150, 600), t=0.0, life=0.9, size=5):
        for _ in range(n):
            a = self.rng.uniform(0, 2 * math.pi); v = self.rng.uniform(*sp)
            self.p.append([x, y, math.cos(a) * v, math.sin(a) * v, t, life, rgb, size * self.rng.uniform(0.6, 1.3)])

    def draw(self, ctx, t, grav=700):
        keep = []
        for q in self.p:
            age = t - q[4]
            if age < q[5]:
                keep.append(q)
                al = 1 - age / q[5]
                ctx.set_source_rgba(*q[6], al)
                ctx.arc(q[0] + q[2] * age, q[1] + q[3] * age + 0.5 * grav * age * age, q[7] * (0.5 + 0.5 * al), 0, 2 * math.pi)
                ctx.fill()
        self.p = keep


# ---------- encoding ----------
class Encoder:
    def __init__(self, path):
        self.tmp = path + ".part.mp4"
        self.path = path
        self.p = subprocess.Popen([
            "ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra",
            "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-tune", "animation",
            "-profile:v", "high", "-g", str(FPS * 2), "-pix_fmt", "yuv420p",
            self.tmp], stdin=subprocess.PIPE)

    def write(self, surf):
        surf.flush()
        self.p.stdin.write(surf.get_data())

    def close(self):
        self.p.stdin.close()
        assert self.p.wait() == 0
        os.replace(self.tmp, self.path)


# ---------- audio ----------
def midi_hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


_TONES = {}


def tone(freq, kind="bell"):
    key = (round(freq, 2), kind)
    if key in _TONES:
        return _TONES[key]
    dur = {"bell": 2.2, "pluck": 0.7, "soft": 0.5, "boom": 2.5, "sine": 1.6, "tick": 0.12}.get(kind, 1.0)
    n = int(dur * SR); t = np.arange(n) / SR
    if kind == "bell":       # warm FM bell / celesta
        mod = np.sin(2 * np.pi * freq * 3.5 * t) * 1.6 * np.exp(-t * 5)
        s = np.sin(2 * np.pi * freq * t + mod) * 0.8
        s += 0.35 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t * 4)
        s += 0.12 * np.sin(2 * np.pi * freq * 4.07 * t) * np.exp(-t * 9)
        env = np.exp(-t * 2.2)
    elif kind == "pluck":    # marimba-like
        s = np.sin(2 * np.pi * freq * t) + 0.45 * np.sin(2 * np.pi * freq * 4 * t) * np.exp(-t * 25)
        s += 0.25 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 12)
        env = np.exp(-t * 7)
    elif kind == "soft":
        s = np.sin(2 * np.pi * freq * t) + 0.2 * np.sin(2 * np.pi * freq * 2 * t)
        env = np.exp(-t * 14)
    elif kind == "tick":
        s = np.sin(2 * np.pi * freq * t)
        env = np.exp(-t * 60)
    elif kind == "boom":     # impact: pitch-dropping sine + filtered noise
        f = 90 * np.exp(-t * 3) + 38
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
        nz = np.random.default_rng(3).standard_normal(n)
        nz = np.convolve(nz, np.ones(9) / 9, mode="same") * np.exp(-t * 6) * 0.6
        s = s + nz
        env = np.ones(n)
    else:                    # sine
        s = np.sin(2 * np.pi * freq * t); env = np.exp(-t * 2.5)
    att = np.minimum(1, t / (0.006 if kind != "boom" else 0.002))
    out = (s * env * att).astype(np.float32)
    _TONES[key] = out
    return out


def pad(chords, duration, beat):
    """Quiet sustained accompaniment. chords: list of (start_s, [midi...])."""
    buf = np.zeros((int((duration + 3) * SR), 2), np.float32)
    for k, (t0, notes) in enumerate(chords):
        t1 = chords[k + 1][0] if k + 1 < len(chords) else duration
        n = int((t1 - t0 + 0.6) * SR); t = np.arange(n) / SR
        env = np.minimum(1, t / 0.25) * np.minimum(1, np.maximum(0, (t1 - t0 + 0.6 - t) / 0.6))
        for j, m in enumerate(notes):
            f = midi_hz(m)
            for ch, det in ((0, 0.998), (1, 1.002)):
                s = np.sin(2 * np.pi * f * det * t) + 0.3 * np.sin(2 * np.pi * f * 2 * det * t)
                i = int(t0 * SR)
                j2 = min(len(buf), i + n)
                buf[i:j2, ch] += (s * env)[: j2 - i] * 0.05
    return buf


def render_audio(events, duration, path, bed=None, gap_rate=None):
    """events: (t, freq, kind, vel[, pan]) with pan -1..1. Writes stereo wav."""
    n = int((duration + 3) * SR)
    buf = np.zeros((n, 2), np.float32)
    for e in events:
        t0, freq, kind, vel = e[:4]
        pan = e[4] if len(e) > 4 else 0.0
        s = tone(freq, kind)
        i = int(t0 * SR)
        if i >= n:
            continue
        j = min(n, i + len(s))
        l = math.cos((pan + 1) * math.pi / 4) * 1.41 * vel
        r = math.sin((pan + 1) * math.pi / 4) * 1.41 * vel
        buf[i:j, 0] += s[: j - i] * l
        buf[i:j, 1] += s[: j - i] * r
    if bed is not None:
        m = min(len(bed), n); buf[:m] += bed[:m]
    # stereo reverb via FFT convolution with a decaying-noise impulse
    rng = np.random.default_rng(7)
    L = int(1.6 * SR); tt = np.arange(L) / SR
    wet = np.zeros_like(buf)
    nfft = 1 << int(math.ceil(math.log2(n + L)))
    for ch in range(2):
        ir = rng.standard_normal(L).astype(np.float32) * np.exp(-tt * 3.2)
        ir[: int(0.012 * SR)] = 0
        ir /= np.sqrt(np.sum(ir ** 2))
        y = np.fft.irfft(np.fft.rfft(buf[:, ch], nfft) * np.fft.rfft(ir, nfft), nfft)[:n]
        wet[:, ch] = y
    out = buf + wet * 0.32
    out = out[: int(duration * SR)]
    # normalise by loud percentile, then soft-limit so one big hit cannot make the rest quiet
    ref = np.percentile(np.abs(out), 99.7) + 1e-6
    out = np.tanh(out / ref * 0.85) * 0.95
    fade = int(0.25 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None]
    pcm = (out * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


def mux(video, audio, out):
    tmp = out + ".part.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", video, "-i", audio,
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100",
                    "-c:a", "aac", "-b:a", "192k",
                    "-shortest", "-movflags", "+faststart", tmp], check=True)
    os.replace(tmp, out)


def pan_of(x):
    return max(-0.8, min(0.8, (x - CX) / (W / 2) * 0.8))


# ---------- retention ----------
def write_climax(t, label, sub="", cover=None, top_h=310):
    """Tell run.py where the payoff is, so it can build the cold-open teaser.
    cover: (y0, y1, text) hides a spoiler, such as the winner or the song name, in the teaser."""
    import json
    json.dump({"t": float(t), "label": label, "sub": sub, "cover": cover, "top_h": top_h},
              open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "climax.json"), "w"))


def rehook(frac, lines):
    """Pick the re-hook line for this point in the video. lines: [(from_frac, text)], ascending."""
    out = None
    for f0, s in lines:
        if frac >= f0:
            out = s
    return out
