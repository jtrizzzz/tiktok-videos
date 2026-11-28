import sys, math, os
import numpy as np
from common import *

prev = sys.argv[1:]
rng = np.random.default_rng(int(os.environ.get("SEED", "11")))
R = 440.0; BR = 12.0; G = 900.0
SUB = 4; DT = 1 / (FPS * SUB)
PENTA = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88]
C = np.array([CX, CY])

LEVELS = [
    dict(kind="bounce", cap=150, k=2.4, title="Every bounce = one more ball", goal="Wait for 150"),
    dict(kind="escape", cap=300, maxt=27.0, gap=250.0, spin=1.3, start=6, spawn=3, title="Every escape = 3 more balls", goal="Ring breaks at 300"),
    dict(kind="bounce", cap=1000, k=2.0, title="Every bounce = one more ball", goal="Now wait for 1000"),
]

events = []
surf, ctx = new_ctx()
enc = None if prev else Encoder("v4_video.mp4")
gframe = 0
snd_t = -1.0

def note_for(n):
    a = (math.atan2(n[1], n[0]) + math.pi) / (2 * math.pi)
    return PENTA[int(a * len(PENTA)) % len(PENTA)]

def draw_ball_set(P, HUE, mask=None):
    for i in range(len(P)):
        x, y = P[i]
        if -40 < y < H + 40 and -40 < x < W + 40:
            col = hsv(HUE[i])
            ctx.set_source_rgba(*col, 0.25); ctx.arc(x, y, BR * 1.8, 0, 2 * math.pi); ctx.fill()
            ctx.set_source_rgb(*col); ctx.arc(x, y, BR, 0, 2 * math.pi); ctx.fill()

HUE0 = rng.uniform(0, 1)
for li, L in enumerate(LEVELS):
    lt = 0.0; t0 = gframe / FPS
    ns = L.get("start", 1)
    P = np.array([[CX + rng.uniform(-80, 80), CY - 120.0 + rng.uniform(-60, 60)] for _ in range(ns)])
    V = np.array([[rng.uniform(-400, 400), rng.uniform(-200, 0)] for _ in range(ns)]); HUE = li * 0.33 + HUE0 + np.arange(ns) * 0.13
    OUT_P = np.zeros((0, 2)); OUT_V = np.zeros((0, 2)); OUT_H = np.zeros(0)
    escaped = 0; rot = 0.0; break_t = None; flashes = []
    lframe = 0
    while True:
        for _ in range(SUB):
            lt += DT; at = t0 + lt
            rot += L.get("spin", 0) * DT
            V[:, 1] += G * DT; P += V * DT
            OUT_V[:, 1] += G * DT; OUT_P += OUT_V * DT
            if break_t is not None: continue
            d = P - C; dist = np.linalg.norm(d, axis=1)
            new_p, new_v, new_h = [], [], []
            if L["kind"] == "escape":
                half = (L["gap"] / R) / 2
                gone = np.where(dist - BR > R + 6)[0]
                if len(gone):
                    OUT_P = np.vstack([OUT_P, P[gone]]); OUT_V = np.vstack([OUT_V, V[gone]])
                    OUT_H = np.concatenate([OUT_H, HUE[gone]])
                    keep = np.ones(len(P), bool); keep[gone] = False
                    for gi in gone:
                        escaped += 1
                        for _k in range(L.get("spawn", 2)):
                            a = rng.uniform(0, 2 * math.pi); sp = rng.uniform(300, 600)
                            new_p.append(C + rng.uniform(-30, 30, 2)); new_v.append(np.array([math.cos(a), math.sin(a)]) * sp)
                            new_h.append(HUE[gi] + 0.13)
                        if at - snd_t > 0.04:
                            snd_t = at; events.append((at, midi_hz(84 + (escaped % 5) * 2), "bell", 0.45))
                    P, V, HUE = P[keep], V[keep], HUE[keep]
                    d = P - C; dist = np.linalg.norm(d, axis=1)
            hit = np.where((dist + BR > R) & (dist < R + 2))[0]
            for i in hit:
                n = d[i] / dist[i]
                if L["kind"] == "escape":
                    ang = math.atan2(n[1], n[0])
                    diff = (ang - rot + math.pi) % (2 * math.pi) - math.pi
                    if abs(diff) < half - BR / R: continue
                P[i] = C + n * (R - BR)
                vn = V[i] @ n
                if vn <= 0: continue
                V[i] -= 2 * vn * n
                sp = min(max(np.linalg.norm(V[i]), 700.0), 1150.0)
                a = math.atan2(V[i][1], V[i][0])
                V[i] = np.array([math.cos(a), math.sin(a)]) * sp
                if L["kind"] == "bounce" and len(P) + len(new_p) < min(L["cap"], int(2 ** (lt / L["k"]))):
                    a2 = a + rng.uniform(-0.6, 0.6)
                    new_p.append(P[i].copy()); new_v.append(np.array([math.cos(a2), math.sin(a2)]) * sp)
                    new_h.append(HUE[i] + 0.11)
                    if len(flashes) < 300: flashes.append((lt, P[i][0], P[i][1], HUE[i]))
                if at - snd_t > 0.045:
                    snd_t = at; events.append((at, midi_hz(note_for(n)), "pluck", 0.5))
            if new_p:
                P = np.vstack([P, new_p]); V = np.vstack([V, new_v]); HUE = np.concatenate([HUE, new_h])
            if break_t is None and (len(P) >= L["cap"] or lt >= L.get("maxt", 1e9)):
                break_t = lt
                events.append((at, 0, "noise", 1.0))
                base = [60, 64, 67, 72, 76, 79, 84] if li != 1 else [62, 65, 69, 74, 77, 81, 86]
                for k, m in enumerate(base):
                    events.append((at + 0.1 + k * 0.08, midi_hz(m), "bell", 0.9))
        ft = lframe / FPS; n = len(P)
        clear(ctx)
        hue = li * 0.33 + n / 400
        if break_t is None:
            if L["kind"] == "escape":
                half = (L["gap"] / R) / 2
                ctx.set_line_cap(cairo.LINE_CAP_ROUND)
                ctx.set_source_rgba(*hsv(hue, 0.6, 1), 0.22); ctx.set_line_width(36)
                ctx.arc(CX, CY, R + 6, rot + half, rot - half + 2 * math.pi); ctx.stroke()
                ctx.set_source_rgb(*hsv(hue, 0.55, 1)); ctx.set_line_width(10)
                ctx.arc(CX, CY, R + 6, rot + half, rot - half + 2 * math.pi); ctx.stroke()
            else:
                ctx.set_source_rgba(*hsv(hue, 0.6, 1), 0.22); ctx.set_line_width(36)
                ctx.arc(CX, CY, R + 6, 0, 2 * math.pi); ctx.stroke()
                ctx.set_source_rgb(*hsv(hue, 0.55, 1)); ctx.set_line_width(10)
                ctx.arc(CX, CY, R + 6, 0, 2 * math.pi); ctx.stroke()
        else:
            age = ft - break_t
            for k in range(36):
                a0 = k / 36 * 2 * math.pi
                ctx.set_source_rgba(*hsv(k / 36, 0.6, 1), max(0, 1 - age / 1.2)); ctx.set_line_width(10)
                ctx.arc(CX, CY + age * age * 400, R + 6 + age * 500, a0, a0 + 0.12); ctx.stroke()
        flashes[:] = [f for f in flashes if ft - f[0] < 0.35]
        for (ht, hx, hy, hh) in flashes:
            a = 1 - (ft - ht) / 0.35
            ctx.set_source_rgba(*hsv(hh), a * 0.6); ctx.set_line_width(3)
            ctx.arc(hx, hy, 10 + (1 - a) * 50, 0, 2 * math.pi); ctx.stroke()
        draw_ball_set(OUT_P, OUT_H); draw_ball_set(P, HUE)
        text(ctx, f"LEVEL {li + 1} / 3", 150, 46, (0.8, 0.8, 1.0))
        words = L["title"].split(" = ")
        text(ctx, words[0] + " =", 245, 72)
        text(ctx, words[1], 330, 72)
        text(ctx, f"{n}", CY - R - 85, 115, hsv(hue, 0.45, 1))
        if L["kind"] == "escape":
            text(ctx, f"escaped: {escaped}", CY + R + 130, 46, (0.85, 0.85, 1), bold=False)
        if break_t is None:
            text(ctx, L["goal"], CY + R + 215, 54, (1, 1, 1), 0.85, bold=False)
        else:
            a = min(1, (ft - break_t) / 0.3)
            msg = "IT BROKE!" if li < 2 else "1000! IT BROKE!"
            text(ctx, msg, CY + R + 215, 86, (1, 0.9, 0.3), a)
            if li < 2:
                text(ctx, f"Level {li + 2} next...", CY + R + 300, 46, (1, 1, 1), a, bold=False)
            else:
                text(ctx, "Which level was best?", CY + R + 300, 50, (1, 1, 1), a, bold=False)
        if lframe < 45:   # level intro banner
            a = 1 if lframe < 30 else 1 - (lframe - 30) / 15
            ctx.set_source_rgba(0.02, 0.02, 0.05, 0.6 * a); ctx.rectangle(0, CY - 110, W, 200); ctx.fill()
            text(ctx, f"LEVEL {li + 1}", CY + 30, 120, (1, 1, 1), a)
        gt = gframe / FPS
        if prev:
            for s in prev:
                if abs(float(s) - gt) < 0.5 / FPS: surf.write_to_png(f"prev_v4_{s}.png")
        else:
            enc.write(surf)
        gframe += 1; lframe += 1
        if break_t is not None and ft > break_t + 2.4: break
        if ft > 40: break
    print("level", li + 1, "len", round(lframe / FPS, 1), "balls", len(P), "escaped", escaped)
    if prev and gframe / FPS > max(map(float, prev)): break

print("duration", gframe / FPS)
if not prev:
    enc.close()
    render_audio(events, gframe / FPS, "v4_audio.wav")
    mux("v4_video.mp4", "v4_audio.wav", os.environ.get("OUT", "out.mp4"))
