"""Which color escapes all the rings first? Nested spinning rings, each breaks when a ball gets through."""
import sys, math, random, os
import numpy as np
from common import *

ALLC = [("RED", (1.0, 0.27, 0.32)), ("BLUE", (0.3, 0.58, 1.0)),
        ("GREEN", (0.3, 0.95, 0.48)), ("YELLOW", (1.0, 0.86, 0.22)),
        ("PINK", (1.0, 0.45, 0.85)), ("ORANGE", (1.0, 0.58, 0.18))]
NB = int(os.environ.get("BALLS", "4")); NR = int(os.environ.get("RINGS", "6"))
COLORS = ALLC[:NB]
NOTES = [72, 76, 79, 81, 84, 86][:NB]
RINGS = list(np.linspace(170.0, 470.0, NR))
GAPW = float(os.environ.get("GAPW", "100"))
SEED = int(os.environ.get("SEED", "0"))
_sr = random.Random(SEED)
SPIN = [_sr.uniform(0.5, 1.2) * (1 if k % 2 == 0 else -1) for k in range(NR)]
BR = 20.0
G = 700.0
SUB = 4
DT = 1 / (FPS * SUB)


def simulate(seed, max_t=82):
    rng = random.Random(seed)
    pos = [np.array([CX + math.cos(a) * 60, CY + math.sin(a) * 60]) for a in
           [k * 2 * math.pi / NB + 0.3 for k in range(NB)]]
    vel = [np.array([rng.uniform(-450, 450), rng.uniform(-450, 50)]) for _ in range(NB)]
    level = 0; t = 0.0; frame = 0
    states, events, shatters = [], [], []
    last = [-1] * NB; winner = None; win_t = None
    rot = [k * 1.3 for k in range(NR)]
    while True:
        for _ in range(SUB):
            t += DT
            for k in range(NR): rot[k] += SPIN[k] * DT
            if winner is not None: continue
            for i in range(NB):
                vel[i][1] += G * DT
                pos[i] = pos[i] + vel[i] * DT
            for i in range(NB):
                for j in range(i + 1, NB):
                    d = pos[j] - pos[i]; dist = math.hypot(d[0], d[1])
                    if 0 < dist < 2 * BR:
                        n = d / dist; ov = 2 * BR - dist
                        pos[i] = pos[i] - n * ov / 2; pos[j] = pos[j] + n * ov / 2
                        rv = (vel[j] - vel[i]) @ n
                        if rv < 0:
                            vel[i] = vel[i] + rv * n; vel[j] = vel[j] - rv * n
                            if t - last[i] > 0.12:
                                events.append((t, midi_hz(NOTES[i] - 12), "soft", 0.3, pan_of(pos[i][0]))); last[i] = t
            Rk = RINGS[level]
            half = (GAPW / Rk) / 2
            for i in range(NB):
                dx = pos[i][0] - CX; dy = pos[i][1] - CY; dist = math.hypot(dx, dy)
                if dist - BR > Rk + 4:
                    shatters.append((t, level, i))
                    events.append((t, 50, "boom", 0.7, 0))
                    for k2, m in enumerate([NOTES[i], NOTES[i] + 7, NOTES[i] + 12]):
                        events.append((t + k2 * 0.06, midi_hz(m), "bell", 0.7, pan_of(pos[i][0])))
                    if level == NR - 1:
                        winner = i; win_t = t
                        for k2, m in enumerate([72, 76, 79, 84, 88]):
                            events.append((t + 0.3 + k2 * 0.1, midi_hz(m), "bell", 0.85, -0.6 + k2 * 0.3))
                    else:
                        level += 1
                    break
                if dist + BR > Rk and dist < Rk + 2:
                    ang = math.atan2(dy, dx)
                    diff = (ang - rot[level] + math.pi) % (2 * math.pi) - math.pi
                    in_gap = abs(diff) < half - math.asin(min(1, BR / Rk)) * 0.9
                    if not in_gap:
                        n = np.array([dx, dy]) / dist
                        pos[i] = np.array([CX, CY]) + n * (Rk - BR)
                        vn = vel[i] @ n
                        if vn > 0:
                            vel[i] = vel[i] - 2 * vn * n
                            sp = min(max(math.hypot(*vel[i]), 600.0), 1000.0)
                            a = math.atan2(vel[i][1], vel[i][0]) + rng.uniform(-0.15, 0.15)
                            vel[i] = np.array([math.cos(a), math.sin(a)]) * sp
                            if t - last[i] > 0.07:
                                events.append((t, midi_hz(NOTES[i]), "pluck", 0.5, pan_of(pos[i][0]))); last[i] = t
        states.append(([p.copy() for p in pos], level, list(rot), winner))
        frame += 1
        if win_t is not None and frame / FPS > win_t + 3.2: break
        if frame / FPS > max_t: return None
        # give up early on runs that are clearly too slow
        if frame % FPS == 0 and t > 20 and level == 0: return None
    return states, events, shatters, win_t


def pick_seed():
    base = SEED * 1000
    best = None
    for seed in range(base, base + 90):
        r = simulate(seed, max_t=80)
        if not r: continue
        st, ev, sh, wt = r
        gaps = [sh[0][0]] + [sh[k][0] - sh[k - 1][0] for k in range(1, len(sh))]
        score = max(0, 60 - wt) * 3 + max(0, wt - 76) + max(0, 1.0 - min(gaps)) * 4 + max(0, max(gaps) - 16) * 2
        if score == 0:
            return seed
        if best is None or score < best[0]:
            best = (score, seed)
    return best[1] if best else base


if __name__ == "__main__":
    prev = sys.argv[1:] if len(sys.argv) > 1 and sys.argv[1] != "auto" else []
    seed = pick_seed()
    print("seed", seed, flush=True)
    states, events, shatters, win_t = simulate(seed, max_t=200)
    surf, ctx = new_ctx()
    enc = None if prev else Encoder("v2_video.mp4")
    parts = Particles(5)
    trails = [[] for _ in range(NB)]
    score = [0] * NB
    sh_i = 0
    broken = []      # (time, level)
    last_pulse = [-9.0] * NR
    ev_i = 0
    for f, (pos, level, rot, winner) in enumerate(states):
        ft = f / FPS
        while sh_i < len(shatters) and shatters[sh_i][0] <= ft:
            ts, lv, who = shatters[sh_i]; Rk = RINGS[lv]
            score[who] += 1
            broken.append((ts, lv))
            for k in range(70):
                a = k / 70 * 2 * math.pi
                parts.burst(CX + math.cos(a) * Rk, CY + math.sin(a) * Rk, hsv(lv / NR + 0.5, 0.6, 1), n=1,
                            sp=(150, 700), t=ft, life=1.1, size=6)
            parts.burst(pos[who][0], pos[who][1], COLORS[who][1], n=30, sp=(200, 700), t=ft, life=0.9, size=6)
            sh_i += 1
        while ev_i < len(events) and events[ev_i][0] <= ft:
            if events[ev_i][2] == "pluck":
                last_pulse[level] = events[ev_i][0]
            ev_i += 1
        shake = 0
        if broken and ft - broken[-1][0] < 0.35:
            shake = 12 * (1 - (ft - broken[-1][0]) / 0.35)
        clear(ctx)
        ctx.save()
        if shake:
            ctx.translate(math.sin(ft * 90) * shake, math.cos(ft * 70) * shake)
        if winner is None:
            for k in range(level, NR):
                Rk = RINGS[k]; half = (GAPW / Rk) / 2
                pulse = max(0, 1 - (ft - last_pulse[k]) / 0.2) if k == level else 0
                al = 1.0 if k == level else 0.55
                ring(ctx, Rk + 2, hsv(k / NR + 0.5, 0.6, 1), rot=rot[k], gap=2 * half, width=10, pulse=pulse, alpha=al)
        for (ts, lv) in broken:
            if ft - ts < 1.6:
                shards(ctx, RINGS[lv], ft - ts, seed=lv, n=30, hue0=lv / NR + 0.5)
        parts.draw(ctx, ft)
        for i in range(NB):
            trails[i].append(tuple(pos[i])); trails[i][:] = trails[i][-14:]
            for k2, (tx, ty) in enumerate(trails[i][:-1]):
                a = (k2 + 1) / len(trails[i])
                ctx.set_source_rgba(*COLORS[i][1], 0.14 * a)
                ctx.new_path(); ctx.arc(tx, ty, BR * (0.4 + 0.5 * a), 0, 2 * math.pi); ctx.fill()
        for i in range(NB):
            ball(ctx, pos[i][0], pos[i][1], BR, COLORS[i][1])
        ctx.restore()
        if broken and ft - broken[-1][0] < 0.15:
            flash(ctx, 0.25 * (1 - (ft - broken[-1][0]) / 0.15))
        text(ctx, "Which color escapes", 200, 74)
        text(ctx, f"all {NR} rings first?", 292, 74, (1, 0.92, 0.45))
        # legend with rings broken per color
        ctx.select_font_face("DejaVu Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
        fs = 34 if NB <= 4 else 27
        ctx.set_font_size(fs)
        labels = [f"{nm} {score[i]}" for i, (nm, _) in enumerate(COLORS)]
        widths = [ctx.text_extents(l).x_advance + 40 for l in labels]
        gap = (W - 80 - sum(widths)) / max(1, NB - 1)
        for i, (nm, col) in enumerate(COLORS):
            x = 40 + sum(widths[:i]) + gap * i; y = 400
            ctx.new_path(); ctx.set_source_rgb(*col); ctx.arc(x + 13, y - fs * 0.36, 13, 0, 2 * math.pi); ctx.fill()
            ctx.move_to(x + 34, y); ctx.set_source_rgb(1, 1, 1); ctx.show_text(labels[i])
        left = NR - level if winner is None else 0
        progress_bar(ctx, (NR - left) / NR, CY + 540, hsv(0.5 + (NR - left) / NR, 0.5, 1),
                     label=f"Rings left: {left}")
        if winner is not None:
            a = min(1, (ft - win_t) / 0.3)
            nm, col = COLORS[winner]
            ctx.set_source_rgba(0.02, 0.02, 0.05, 0.72 * a); ctx.rectangle(0, CY - 150, W, 330); ctx.fill()
            text(ctx, f"{nm} WINS!", CY + 20, 130 * pop_scale(ft - win_t, 0.3, 0.3), col, a)
            text(ctx, "Did you pick right?", CY + 120, 52, (1, 1, 1), a)
        else:
            hk = "Final ring!" if left == 1 else ("Winner at the end" if 6 < ft % 12 < 12 else "Comment your pick")
            text(ctx, hk, CY + 700, 48, (1, 1, 1), 0.85, bold=False)
        if ft < 1.5:
            a = 1 if ft < 1.1 else 1 - (ft - 1.1) / 0.4
            ctx.set_source_rgba(0.02, 0.02, 0.05, 0.55 * a); ctx.rectangle(0, CY - 110, W, 200); ctx.fill()
            text(ctx, "Pick a color!", CY + 28, 104, (1, 1, 1), a)
        if prev:
            for s in prev:
                if abs(float(s) - ft) < 0.5 / FPS: surf.write_to_png(f"prev_v2_{s}.png")
            if ft > max(map(float, prev)): break
        else:
            enc.write(surf)
    dur = len(states) / FPS
    print("duration", dur, "win", win_t, "score", score)
    write_climax(win_t, "WHO WINS?", "pick a color now", cover=(CY - 150, CY + 180, "???"))
    if not prev:
        enc.close()
        render_audio(events, dur, "v2_audio.wav")
        mux("v2_video.mp4", "v2_audio.wav", os.environ.get("OUT", "out.mp4"))
