import math, subprocess, os, wave, colorsys
import numpy as np
import cairo

W, H, FPS, SR = 1080, 1920, 30, 44100
CX, CY = W / 2, H / 2 + 60

BG = (0.04, 0.04, 0.07)

def hsv(h, s=0.85, v=1.0):
    h = h % 1.0
    i = int(h * 6); f = h * 6 - i
    p, q, t = v * (1 - s), v * (1 - f * s), v * (1 - (1 - f) * s)
    return [(v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q)][i % 6]

def new_ctx():
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf)
    return surf, ctx

BGHUE = float(os.environ.get("BGHUE", "0.72"))
_bgc = colorsys.hsv_to_rgb(BGHUE, 0.55, 0.24)

def clear(ctx):
    ctx.set_source_rgb(*BG); ctx.paint()
    g = cairo.RadialGradient(CX, CY, 50, CX, CY, 1100)
    g.add_color_stop_rgba(0, *_bgc, 1)
    g.add_color_stop_rgba(1, 0.02, 0.02, 0.04, 1)
    ctx.set_source(g); ctx.paint()

def text(ctx, s, y, size, rgb=(1, 1, 1), alpha=1.0, bold=True):
    ctx.select_font_face("DejaVu Sans", cairo.FONT_SLANT_NORMAL,
                         cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)
    e = ctx.text_extents(s)
    x = W / 2 - e.width / 2 - e.x_bearing
    ctx.move_to(x, y)
    ctx.text_path(s)
    ctx.set_source_rgba(0, 0, 0, 0.85 * alpha)
    ctx.set_line_width(size * 0.16); ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.stroke_preserve()
    ctx.set_source_rgba(*rgb, alpha); ctx.fill()

def glow_circle(ctx, x, y, r, rgb, alpha=1.0):
    g = cairo.RadialGradient(x, y, r * 0.6, x, y, r * 2.2)
    g.add_color_stop_rgba(0, *rgb, 0.45 * alpha)
    g.add_color_stop_rgba(1, *rgb, 0)
    ctx.set_source(g); ctx.arc(x, y, r * 2.2, 0, 2 * math.pi); ctx.fill()
    ctx.set_source_rgba(*rgb, alpha); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.35 * alpha)
    ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 2 * math.pi); ctx.fill()

class Encoder:
    def __init__(self, path):
        self.tmp = path + ".part.mp4"
        self.path = path
        self.p = subprocess.Popen([
            "ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra",
            "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "24", "-pix_fmt", "yuv420p",
            self.tmp], stdin=subprocess.PIPE)
    def write(self, surf):
        surf.flush()
        self.p.stdin.write(bytes(surf.get_data()))
    def close(self):
        self.p.stdin.close()
        assert self.p.wait() == 0
        os.replace(self.tmp, self.path)

# ---------- audio ----------
def midi_hz(m): return 440.0 * 2 ** ((m - 69) / 12)

def tone(freq, dur=0.9, kind="bell", vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    if kind == "bell":       # marimba / music-box
        s = (np.sin(2*np.pi*freq*t) + 0.35*np.sin(2*np.pi*freq*2*t)*np.exp(-t*6)
             + 0.15*np.sin(2*np.pi*freq*3.01*t)*np.exp(-t*9))
        env = np.exp(-t * 3.2)
    elif kind == "pluck":
        s = np.sin(2*np.pi*freq*t) + 0.5*np.sin(2*np.pi*freq*2*t)*np.exp(-t*12)
        env = np.exp(-t * 9)
    elif kind == "noise":
        s = np.random.default_rng(1).standard_normal(n) * np.exp(-t * 7)
        s = np.convolve(s, np.ones(6) / 6, mode="same")
        env = np.ones(n)
    else:
        s = np.sin(2*np.pi*freq*t); env = np.exp(-t * 4)
    att = np.minimum(1, t / 0.004)
    return (s * env * att * vel).astype(np.float32)

def render_audio(events, duration, path):
    buf = np.zeros(int((duration + 2) * SR), np.float32)
    for (t0, freq, kind, vel) in events:
        s = tone(freq, kind=kind, vel=vel, dur=1.2 if kind == "bell" else 0.6)
        i = int(t0 * SR); j = min(len(buf), i + len(s))
        if i < len(buf): buf[i:j] += s[:j - i]
    # simple reverb: a few feedback delays
    out = buf.copy()
    for d, g in [(0.031, 0.35), (0.047, 0.3), (0.073, 0.25), (0.109, 0.2)]:
        k = int(d * SR); tmp = np.zeros_like(out); tmp[k:] = out[:-k] * g; out += tmp
    out = out[:int(duration * SR)]
    out /= max(1e-6, np.max(np.abs(out))) / 0.9
    pcm = (out * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

def mux(video, audio, out):
    tmp = out + ".part.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", video, "-i", audio,
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-shortest", "-movflags", "+faststart", tmp], check=True)
    os.replace(tmp, out)
