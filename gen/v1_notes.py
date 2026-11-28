import sys, math, random, os
import numpy as np
from common import *

PREVIEW = sys.argv[1:]  # times in seconds to save as png
random.seed(int(os.environ.get("SEED", "7")))

R = 440.0
SONGS = {
 "mountain": ("In the Hall of the Mountain King", [59,61,62,64,66,62,66, 65,61,65, 64,60,64, 59,61,62,64,66,62,66,71, 69,66,62,66,69], True),
 "ode": ("Ode to Joy", [64,64,65,67,67,65,64,62,60,60,62,64,64,62,62, 64,64,65,67,67,65,64,62,60,60,62,64,62,60,60,
                         62,62,64,60,62,64,65,64,60,62,64,65,64,62,60,62,55, 64,64,65,67,67,65,64,62,60,60,62,64,62,60,60], False),
 "elise": ("Fur Elise", [76,75,76,75,76,71,74,72,69, 60,64,69,71, 64,68,71,72, 64,76,75,76,75,76,71,74,72,69, 60,64,69,71, 64,72,71,69], False),
 "twinkle": ("Twinkle Twinkle Little Star", [60,60,67,67,69,69,67,65,65,64,64,62,62,60, 67,67,65,65,64,64,62,67,67,65,65,64,64,62,
                         60,60,67,67,69,69,67,65,65,64,64,62,62,60], False),
 "turca": ("Rondo alla Turca", [71,69,68,69,72, 74,72,71,72,76, 77,76,75,76,71,69,68,69,71,69,68,69,84, 81,83,84,83,81,80,81,76,77,74,72,71], False),
}
SONG = os.environ.get("SONG", "mountain")
TITLE_SONG, MEL, OCT = SONGS[SONG]
TITLE_SONG = TITLE_SONG.replace("Fur", "F\u00fcr")
MELODY = MEL + ([m + 12 for m in MEL] if OCT else MEL) + MEL + ([m + 12 for m in MEL] if OCT else MEL)
MELODY = MELODY * 2

g = 560.0
p = np.array([CX + random.uniform(-120, 120), CY - 200.0]); v = np.array([random.uniform(-350, 350), 0.0])
r = 26.0
hits = []        # (time, x, y, hue)
events = []
trail = []
note_i = 0
last_hit = -1
dt = 1 / (FPS * 8)
t = 0.0
end_t = None
MAX_T = 85

frames = []
frame = 0
surf, ctx = new_ctx()
enc = None if PREVIEW else Encoder("v1_video.mp4")

def draw(ft):
    clear(ctx)
    hue = note_i * 0.037
    # ring
    ctx.set_line_width(14)
    ctx.set_source_rgba(*hsv(hue, 0.7, 1), 0.25); ctx.set_line_width(40)
    ctx.arc(CX, CY, R + 8, 0, 2 * math.pi); ctx.stroke()
    ctx.set_line_width(12); ctx.set_source_rgb(*hsv(hue, 0.6, 1))
    ctx.arc(CX, CY, R + 8, 0, 2 * math.pi); ctx.stroke()
    # hit flashes
    for (ht, hx, hy, hh) in hits[-12:]:
        a = 1 - (ft - ht) / 0.5
        if a > 0:
            ctx.set_source_rgba(*hsv(hh), a * 0.8); ctx.set_line_width(6)
            ctx.arc(hx, hy, 20 + (1 - a) * 120, 0, 2 * math.pi); ctx.stroke()
    # trail
    n = len(trail)
    for i, (tx, ty, tr, th) in enumerate(trail):
        a = (i + 1) / n
        ctx.set_source_rgba(*hsv(th), 0.18 * a)
        ctx.arc(tx, ty, tr * (0.5 + 0.5 * a), 0, 2 * math.pi); ctx.fill()
    glow_circle(ctx, p[0], p[1], r, hsv(hue, 0.75, 1))
    text(ctx, "Every bounce plays", 250, 78)
    text(ctx, "the next note", 345, 78)
    text(ctx, TITLE_SONG, 430, 40, (0.85, 0.85, 1.0), bold=False)
    text(ctx, f"{note_i} notes", CY + R + 190, 64, hsv(hue, 0.5, 1))
    if end_t is not None:
        a = min(1, (ft - end_t) / 0.4)
        text(ctx, "Did it get you?", CY + R + 290, 54, (1, 1, 1), a)

while True:
    # physics until next frame
    target = (frame + 1) / FPS
    while t < target:
        t += dt
        if end_t is None:
            v[1] += g * dt
            p += v * dt
            d = p - (CX, CY); dist = np.linalg.norm(d)
            if dist + r > R:
                nrm = d / dist
                p = np.array([CX, CY]) + nrm * (R - r)
                vn = v @ nrm
                if vn > 0:
                    v -= 2 * vn * nrm
                    sp = np.linalg.norm(v)
                    sp = min(max((R - r) * 2.6, 270.0), 1100.0)
                    ang = math.atan2(v[1], v[0]) + random.uniform(-0.12, 0.12)
                    v = np.array([math.cos(ang), math.sin(ang)]) * sp
                    if t - last_hit > 0.06:
                        last_hit = t
                        m = MELODY[note_i % len(MELODY)]
                        events.append((t, midi_hz(m), "bell", 1.0))
                        events.append((t, midi_hz(m - 12), "sine", 0.35))
                        hx, hy = CX + nrm[0] * (R + 8), CY + nrm[1] * (R + 8)
                        hits.append((t, hx, hy, note_i * 0.037))
                        note_i += 1
                        r += float(os.environ.get("GROW", "2.2"))
                        if r >= R - 70:
                            r = R - 70; end_t = t
                            p = np.array([CX, CY]) + nrm * (R - r)
                            for k, mm in enumerate([59, 66, 71, 78]):
                                events.append((t + 0.15 + k * 0.12, midi_hz(mm), "bell", 0.9))
    ft = frame / FPS
    trail.append((p[0], p[1], r, note_i * 0.037)); trail[:] = trail[-14:]
    draw(ft)
    if PREVIEW:
        for s in PREVIEW:
            if abs(float(s) - ft) < 0.5 / FPS: surf.write_to_png(f"prev_v1_{s}.png")
        if ft > max(map(float, PREVIEW)): break
    else:
        enc.write(surf)
    frame += 1
    if end_t is not None and ft > end_t + 2.5: break
    if ft > MAX_T: break

print("duration", frame / FPS, "notes", note_i, "end", end_t)
if not PREVIEW:
    enc.close()
    render_audio(events, frame / FPS, "v1_audio.wav")
    mux("v1_video.mp4", "v1_audio.wav", os.environ.get("OUT", "out.mp4"))
