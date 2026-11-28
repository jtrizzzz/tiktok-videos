import sys, math, random, os
import numpy as np
from common import *

ALLC = [("RED", (1.0, 0.25, 0.3)), ("BLUE", (0.25, 0.55, 1.0)),
        ("GREEN", (0.25, 0.95, 0.45)), ("YELLOW", (1.0, 0.85, 0.2)),
        ("PINK", (1.0, 0.45, 0.85)), ("ORANGE", (1.0, 0.55, 0.15))]
NB = int(os.environ.get("BALLS", "4")); NR = int(os.environ.get("RINGS", "3"))
COLORS = ALLC[:NB]
NOTES = [72, 76, 79, 81, 84, 86][:NB]
RINGS = list(np.linspace(190.0, 455.0, NR))
GAPW = 125.0              # gap width in px
_sr = random.Random(int(os.environ.get("SEED", "0")))
SPIN = [_sr.uniform(0.4, 1.1) * (1 if k % 2 == 0 else -1) for k in range(NR)]
BR = 28.0
G = 700.0
DT = 1 / (FPS * 8)

def simulate(seed, max_t=85):
    rng = random.Random(seed)
    pos = [np.array([CX + math.cos(a) * 70, CY + math.sin(a) * 70]) for a in
           [k * 2 * math.pi / NB + 0.3 for k in range(NB)]]
    vel = [np.array([rng.uniform(-500, 500), rng.uniform(-500, 100)]) for _ in range(NB)]
    level = 0; t = 0.0; frame = 0
    states, events, shatters = [], [], []
    last = [-1] * NB; winner = None; win_t = None
    rot = [0.0] * NR
    while True:
        target = (frame + 1) / FPS
        while t < target:
            t += DT
            for k in range(NR): rot[k] += SPIN[k] * DT
            if winner is not None: continue
            for i in range(NB):
                vel[i][1] += G * DT
                pos[i] = pos[i] + vel[i] * DT
            # ball-ball
            for i in range(NB):
                for j in range(i + 1, NB):
                    d = pos[j] - pos[i]; dist = np.linalg.norm(d)
                    if 0 < dist < 2 * BR:
                        n = d / dist; ov = 2 * BR - dist
                        pos[i] = pos[i] - n * ov / 2; pos[j] = pos[j] + n * ov / 2
                        rv = (vel[j] - vel[i]) @ n
                        if rv < 0:
                            vel[i] = vel[i] + rv * n; vel[j] = vel[j] - rv * n
                            if t - last[i] > 0.12:
                                events.append((t, midi_hz(NOTES[i] - 12), "pluck", 0.35)); last[i] = t
            # ring
            Rk = RINGS[level]
            half = (GAPW / Rk) / 2
            for i in range(NB):
                d = pos[i] - (CX, CY); dist = np.linalg.norm(d)
                if dist - BR > Rk + 4:
                    # escaped
                    shatters.append((t, level))
                    events.append((t, 0, "noise", 1.0))
                    for k2, m in enumerate([NOTES[i], NOTES[i] + 7]):
                        events.append((t + k2 * 0.07, midi_hz(m), "bell", 0.8))
                    if level == NR - 1:
                        winner = i; win_t = t
                        for k2, m in enumerate([72, 76, 79, 84, 88]):
                            events.append((t + 0.25 + k2 * 0.11, midi_hz(m), "bell", 0.9))
                    else:
                        level += 1
                    break
                if dist + BR > Rk and dist - BR < Rk + 4:
                    ang = math.atan2(d[1], d[0])
                    diff = (ang - rot[level] + math.pi) % (2 * math.pi) - math.pi
                    in_gap = abs(diff) < half - math.asin(min(1, BR / Rk)) * 0.9
                    if not in_gap and dist < Rk:
                        n = d / dist
                        pos[i] = np.array([CX, CY]) + n * (Rk - BR)
                        vn = vel[i] @ n
                        if vn > 0:
                            vel[i] = vel[i] - 2 * vn * n
                            sp = np.linalg.norm(vel[i])
                            sp = min(max(sp, 620.0), 1050.0)
                            a = math.atan2(vel[i][1], vel[i][0]) + rng.uniform(-0.15, 0.15)
                            vel[i] = np.array([math.cos(a), math.sin(a)]) * sp
                            if t - last[i] > 0.07:
                                events.append((t, midi_hz(NOTES[i]), "bell", 0.55)); last[i] = t
        states.append(([p.copy() for p in pos], level, list(rot), winner))
        frame += 1
        if win_t is not None and frame / FPS > win_t + 3.0: break
        if frame / FPS > max_t: return None
    return states, events, shatters, win_t

if __name__ == "__main__":
    if sys.argv[1] == "auto":
        base = int(os.environ.get("SEED", "0")) * 1000
        best = None
        for seed in range(base, base + 300):
            r = simulate(seed, max_t=80)
            if not r: continue
            st, ev, sh, wt = r
            gaps = [sh[0][0]] + [sh[k][0] - sh[k - 1][0] for k in range(1, len(sh))]
            if 58 <= wt <= 76 and min(gaps) > 4.0:
                best = seed; break
        print("seed", best); sys.argv = [sys.argv[0], str(best)]
    if sys.argv[1] == "search":
        for seed in range(14):
            r = simulate(seed)
            if r:
                st, ev, sh, wt = r
                print(seed, round(wt, 1), [round(s[0], 1) for s in sh], "winner", COLORS[st[-1][3]][0])
        sys.exit()
    seed = int(sys.argv[1]); prev = sys.argv[2:]
    states, events, shatters, win_t = simulate(seed)
    surf, ctx = new_ctx()
    enc = None if prev else Encoder("v2_video.mp4")
    prng = random.Random(3)
    particles = []
    trails = [[] for _ in range(NB)]
    sh_i = 0
    for f, (pos, level, rot, winner) in enumerate(states):
        ft = f / FPS
        while sh_i < len(shatters) and shatters[sh_i][0] <= ft:
            lv = shatters[sh_i][1]; Rk = RINGS[lv]
            for _ in range(90):
                a = prng.uniform(0, 2 * math.pi)
                particles.append([CX + math.cos(a) * Rk, CY + math.sin(a) * Rk,
                                  math.cos(a) * prng.uniform(150, 700), math.sin(a) * prng.uniform(150, 700),
                                  ft, hsv(lv * 0.18 + 0.5)])
            sh_i += 1
        clear(ctx)
        for k in range(level if winner is None else NR, NR):
            if winner is not None: break
            Rk = RINGS[k]; half = (GAPW / Rk) / 2
            col = hsv(k * 0.18 + 0.5, 0.6, 1)
            ctx.set_line_cap(cairo.LINE_CAP_ROUND)
            ctx.set_source_rgba(*col, 0.25); ctx.set_line_width(34)
            ctx.arc(CX, CY, Rk + 2, rot[k] + half, rot[k] - half + 2 * math.pi); ctx.stroke()
            ctx.set_source_rgb(*col); ctx.set_line_width(10)
            ctx.arc(CX, CY, Rk + 2, rot[k] + half, rot[k] - half + 2 * math.pi); ctx.stroke()
        for p in particles:
            age = ft - p[4]
            if age < 1.2:
                ctx.set_source_rgba(*p[5], 1 - age / 1.2)
                ctx.arc(p[0] + p[2] * age, p[1] + p[3] * age + 300 * age * age, 6, 0, 2 * math.pi); ctx.fill()
        for i in range(NB):
            trails[i].append(tuple(pos[i])); trails[i][:] = trails[i][-10:]
            for k2, (tx, ty) in enumerate(trails[i]):
                ctx.set_source_rgba(*COLORS[i][1], 0.15 * (k2 + 1) / 10)
                ctx.arc(tx, ty, BR * 0.8, 0, 2 * math.pi); ctx.fill()
        for i in range(NB):
            glow_circle(ctx, pos[i][0], pos[i][1], BR, COLORS[i][1])
        text(ctx, "Which color escapes", 230, 76)
        text(ctx, f"all {NR} rings first?", 325, 76)
        left = NR - level if winner is None else 0
        text(ctx, f"Rings left: {left}", CY + 590, 56, (0.85, 0.85, 1))
        # legend
        ctx.select_font_face("DejaVu Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
        for i, (nm, col) in enumerate(COLORS):
            fs = 34 if NB <= 4 else 27
            ctx.set_font_size(fs)
            widths = [ctx.text_extents(n2).x_advance + 34 for n2, _ in COLORS]
            gap = (W - 60 - sum(widths)) / max(1, NB - 1)
            x = 30 + sum(widths[:i]) + gap * i; y = 430
            ctx.set_source_rgb(*col); ctx.arc(x + 12, y - fs * 0.4, 12, 0, 2 * math.pi); ctx.fill()
            ctx.move_to(x + 30, y); ctx.show_text(nm)
        if winner is not None:
            a = min(1, (ft - win_t) / 0.3)
            nm, col = COLORS[winner]
            ctx.set_source_rgba(0.02, 0.02, 0.05, 0.75 * a); ctx.rectangle(0, CY - 160, W, 360); ctx.fill()
            text(ctx, f"{nm} WINS!", CY + 20, 130, col, a)
            text(ctx, "Did you pick right?", CY + 130, 52, (1, 1, 1), a)
        else:
            text(ctx, "Comment your pick", CY + 680, 48, (1, 1, 1), 0.85, bold=False)
        if prev:
            for s in prev:
                if abs(float(s) - ft) < 0.5 / FPS: surf.write_to_png(f"prev_v2_{s}.png")
        else:
            enc.write(surf)
    dur = len(states) / FPS
    print("duration", dur, "win", win_t)
    if not prev:
        enc.close()
        render_audio(events, dur, "v2_audio.wav")
        mux("v2_video.mp4", "v2_audio.wav", os.environ.get("OUT", "out.mp4"))
