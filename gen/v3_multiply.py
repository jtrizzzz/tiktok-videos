import sys, math, random, os
import numpy as np
from common import *

prev = sys.argv[1:]
rng = np.random.default_rng(int(os.environ.get("SEED", "5")))
CAP = int(os.environ.get("CAP", "500"))
R = 440.0; BR = 13.0 if CAP <= 500 else 11.0; G = float(os.environ.get("GRAV", "900")); K = 22.0 / math.log2(CAP)
SUB = 4; DT = 1 / (FPS * SUB)
PENTA = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88]

P = np.array([[CX, CY - 150.0]]); V = np.array([[300.0, 0.0]]); HUE = np.array([rng.uniform(0, 1)])
events = []; t = 0.0; frame = 0; break_t = None; flashes = []
snd_t = -1
surf, ctx = new_ctx()
enc = None if prev else Encoder("v3_video.mp4")
C = np.array([CX, CY])

def allowed(t): return min(CAP, int(2 ** (t / K)))

while True:
    for _ in range(SUB):
        t += DT
        V[:, 1] += G * DT
        P += V * DT
        if break_t is not None: continue
        d = P - C; dist = np.linalg.norm(d, axis=1)
        hit = np.where(dist + BR > R)[0]
        new_p, new_v, new_h = [], [], []
        for i in hit:
            n = d[i] / dist[i]
            P[i] = C + n * (R - BR)
            vn = V[i] @ n
            if vn <= 0: continue
            V[i] -= 2 * vn * n
            sp = min(max(np.linalg.norm(V[i]), 700.0), 1150.0)
            a = math.atan2(V[i][1], V[i][0])
            V[i] = np.array([math.cos(a), math.sin(a)]) * sp
            if len(P) + len(new_p) < allowed(t):
                a2 = a + rng.uniform(-0.6, 0.6)
                new_p.append(P[i].copy()); new_v.append(np.array([math.cos(a2), math.sin(a2)]) * sp)
                new_h.append(HUE[i] + 0.11)
                if len(flashes) < 400: flashes.append((t, P[i][0], P[i][1], HUE[i]))
            if t - snd_t > 0.045:
                snd_t = t
                m = PENTA[int(((math.atan2(n[1], n[0]) + math.pi) / (2 * math.pi)) * len(PENTA)) % len(PENTA)]
                events.append((t, midi_hz(m), "pluck", 0.5))
        if new_p:
            P = np.vstack([P, new_p]); V = np.vstack([V, new_v]); HUE = np.concatenate([HUE, new_h])
            if len(P) >= CAP and break_t is None:
                break_t = t
                events.append((t, 0, "noise", 1.0))
                for k, m in enumerate([60, 64, 67, 72, 76, 79, 84]):
                    events.append((t + 0.1 + k * 0.08, midi_hz(m), "bell", 0.9))
    ft = frame / FPS
    n = len(P)
    clear(ctx)
    # ring
    if break_t is None:
        hue = n / 120
        ctx.set_source_rgba(*hsv(hue, 0.6, 1), 0.22); ctx.set_line_width(36)
        ctx.arc(CX, CY, R + 6, 0, 2 * math.pi); ctx.stroke()
        ctx.set_source_rgb(*hsv(hue, 0.55, 1)); ctx.set_line_width(10)
        ctx.arc(CX, CY, R + 6, 0, 2 * math.pi); ctx.stroke()
    else:
        age = ft - break_t
        for k in range(36):
            a0 = k / 36 * 2 * math.pi
            rr = R + 6 + age * 500
            ctx.set_source_rgba(*hsv(k / 36, 0.6, 1), max(0, 1 - age / 1.2)); ctx.set_line_width(10)
            ctx.arc(CX, CY + age * age * 400, rr, a0, a0 + 0.12); ctx.stroke()
    flashes[:] = [f for f in flashes if ft - f[0] < 0.35]
    for (ht, hx, hy, hh) in flashes:
        a = 1 - (ft - ht) / 0.35
        ctx.set_source_rgba(*hsv(hh), a * 0.6); ctx.set_line_width(3)
        ctx.arc(hx, hy, 10 + (1 - a) * 50, 0, 2 * math.pi); ctx.stroke()
    for i in range(n):
        x, y = P[i]
        if -50 < y < H + 50:
            col = hsv(HUE[i])
            ctx.set_source_rgba(*col, 0.25); ctx.arc(x, y, BR * 1.8, 0, 2 * math.pi); ctx.fill()
            ctx.set_source_rgb(*col); ctx.arc(x, y, BR, 0, 2 * math.pi); ctx.fill()
    text(ctx, "Every bounce =", 230, 80)
    text(ctx, "one more ball", 325, 80)
    text(ctx, f"{n}", CY - R - 90, 120, hsv(n / 120, 0.45, 1))
    if break_t is None:
        text(ctx, f"Wait for {CAP}", CY + R + 200, 56, (1, 1, 1), 0.85, bold=False)
    else:
        a = min(1, (ft - break_t) / 0.3)
        text(ctx, "IT BROKE!", CY + R + 200, 90, (1, 0.9, 0.3), a)
    if prev:
        for s in prev:
            if abs(float(s) - ft) < 0.5 / FPS: surf.write_to_png(f"prev_v3_{s}.png")
        if ft > max(map(float, prev)): break
    else:
        enc.write(surf)
    frame += 1
    if break_t is not None and ft > break_t + 2.8: break
    if ft > 60: break

print("duration", frame / FPS, "break", break_t, "balls", len(P))
if not prev:
    enc.close()
    render_audio(events, frame / FPS, "v3_audio.wav")
    mux("v3_video.mp4", "v3_audio.wav", os.environ.get("OUT", "out.mp4"))
