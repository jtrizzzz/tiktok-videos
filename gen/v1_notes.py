"""Every bounce plays the next note, landing exactly on the song's rhythm.

The ball is aimed so each wall hit happens at the time the next note is due.
Every wall contact is a note: the flight between notes never touches the wall.
"""
import sys, math, random, os
import numpy as np
from common import *

PREVIEW = sys.argv[1:]
SEED = int(os.environ.get("SEED", "7"))
rnd = random.Random(SEED)

# (midi, length in units); unit seconds given per song
ODE_A = [(64,1),(64,1),(65,1),(67,1),(67,1),(65,1),(64,1),(62,1),(60,1),(60,1),(62,1),(64,1)]
ODE = (ODE_A + [(64,1.5),(62,.5),(62,2)] + ODE_A + [(62,1.5),(60,.5),(60,2)]
       + [(62,1),(62,1),(64,1),(60,1),(62,1),(64,.5),(65,.5),(64,1),(60,1),(62,1),(64,.5),(65,.5),(64,1),(62,1),(60,1),(62,1),(55,2)]
       + ODE_A + [(62,1.5),(60,.5),(60,2)])
TW_A = [(60,1),(60,1),(67,1),(67,1),(69,1),(69,1),(67,2),(65,1),(65,1),(64,1),(64,1),(62,1),(62,1),(60,2)]
TW_B = [(67,1),(67,1),(65,1),(65,1),(64,1),(64,1),(62,2)]
TWINKLE = TW_A + TW_B + TW_B + TW_A
MK = [(59,1),(61,1),(62,1),(64,1),(66,1),(62,1),(66,2),(65,1),(61,1),(65,2),(64,1),(60,1),(64,2),
      (59,1),(61,1),(62,1),(64,1),(66,1),(62,1),(66,1),(71,1),(69,1),(66,1),(62,1),(66,1),(69,4)]
EL_A = [(76,1),(75,1),(76,1),(75,1),(76,1),(71,1),(74,1),(72,1),(69,3),(60,1),(64,1),(69,1),(71,3),(64,1),(68,1),(71,1),(72,3),(64,1),
        (76,1),(75,1),(76,1),(75,1),(76,1),(71,1),(74,1),(72,1),(69,3),(60,1),(64,1),(69,1),(71,3),(64,1),(72,1),(71,1),(69,4)]
EL_B = [(71,1),(72,1),(74,1),(76,3),(67,1),(77,1),(76,1),(74,3),(65,1),(76,1),(74,1),(72,3),(64,1),(74,1),(72,1),(71,3),(64,1),(76,1),(76,1),(88,1),(75,1),(76,1),(75,1)]
TU_A = [(71,1),(69,1),(68,1),(69,1),(72,4),(74,1),(72,1),(71,1),(72,1),(76,4),(77,1),(76,1),(75,1),(76,1),(83,1),(81,1),(80,1),(81,1),
        (83,1),(81,1),(80,1),(81,1),(84,4),(81,2),(84,2),(83,2),(81,2),(79,2),(81,2),(83,2),(81,2),(79,2),(81,2),(83,2),(81,2),(79,2),(78,2),(76,4)]

def build(song):
    """Returns (title, [(midi, seconds)])."""
    seq = []
    if song == "ode":
        title, u = "Ode to Joy", 0.5
        while sum(d for _, d in seq) * u < 60: seq += ODE
        return title, [(m, d * u) for m, d in seq]
    if song == "twinkle":
        title, u = "Twinkle Twinkle Little Star", 0.64
        while sum(d for _, d in seq) * u < 58: seq += TWINKLE
        return title, [(m, d * u) for m, d in seq]
    if song == "elise":
        title, u = "Für Elise", 0.235
        out = []
        for part in [EL_A, EL_A, EL_B, EL_A, EL_B, EL_A, EL_A]:
            out += [(m, d * u) for m, d in part]
            if sum(d for _, d in out) > 60: break
        return title, out
    if song == "turca":
        title, u = "Rondo alla Turca", 0.15
        out = []
        while sum(d for _, d in out) < 60:
            out += [(m, d * u) for m, d in TU_A]
        return title, out
    # mountain king: gets faster and climbs an octave, like the real piece
    title = "In the Hall of the Mountain King"
    out = []; u = 0.30; cyc = 0
    while sum(d for _, d in out) < 60:
        oct_ = 12 if cyc % 4 >= 2 else 0
        out += [(m + oct_, d * u) for m, d in MK]
        u = max(0.13, u * 0.94); cyc += 1
    return title, out

SONG = os.environ.get("SONG", "mountain")
TITLE_SONG, NOTES = build(SONG)
N = len(NOTES)

R = 440.0
G = 1500.0
R0 = 30.0; RMAX = 175.0
GROW = (RMAX - R0) / N
LEAD = 1.0                      # first note after the opening drop

# ---------- plan the flights ----------
hit_t = [LEAD]
for m, d in NOTES[:-1]:
    hit_t.append(hit_t[-1] + d)
END_T = hit_t[-1] + NOTES[-1][1]

def path_ok(p, v, T, Ri, n=28):
    for k in range(1, n):
        t = T * k / n
        x = p[0] + v[0] * t - CX; y = p[1] + v[1] * t + 0.5 * G * t * t - CY
        if x * x + y * y > (Ri + 0.6) ** 2:
            return False
    return True

BAD = []

def plan():
    flights = []               # (t0, p0, v0, T, radius)
    p = np.array([CX + rnd.uniform(-40, 40), CY - 120.0]); r = R0
    t0 = 0.0; a_prev = None
    for k in range(N):
        T = hit_t[k] - t0
        Ri = R - r
        best = None
        cands = []
        for j in range(96):
            a1 = j / 96 * 2 * math.pi + rnd.uniform(-0.02, 0.02)
            q = np.array([CX + math.cos(a1) * Ri, CY + math.sin(a1) * Ri])
            v = (q - p - np.array([0, 0.5 * G * T * T])) / T
            sp = float(np.hypot(*v))
            if sp > 3200: continue
            cands.append((a1, q, v, sp))
        ok = [c for c in cands if path_ok(p, c[2], T, Ri)]
        if ok:
            def score(c):
                a1, q, v, sp = c
                s = -abs(sp - 900) / 600.0 + rnd.uniform(0, 1.2)
                if a_prev is not None:
                    da = abs((a1 - a_prev + math.pi) % (2 * math.pi) - math.pi)
                    s += 0.6 * min(da, 1.6)
                return s
            a1, q, v, sp = max(ok, key=score)
        else:   # should be rare: take the least-bad shot and keep it inside when drawn
            a1, q, v, sp = min(cands, key=lambda c: c[3])
            BAD.append(k)
        flights.append((t0, p.copy(), v, T, r, k))
        r = r + GROW
        nrm = np.array([math.cos(a1), math.sin(a1)])
        p = C + nrm * (R - r); t0 = hit_t[k]; a_prev = a1
    return flights, p, r

flights, p_end, r_end = plan()

def pos_at(t):
    if t >= hit_t[-1]:
        return p_end, r_end, N
    lo, hi = 0, N - 1
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if flights[mid][0] <= t: lo = mid
        else: hi = mid - 1
    t0, p, v, T, r, k = flights[lo]
    dt = t - t0
    x = p + v * dt + np.array([0, 0.5 * G * dt * dt])
    d = x - C; dist = math.hypot(*d)
    if dist > R - r:
        x = C + d / dist * (R - r)
    return x, r, k

# ---------- audio ----------
events = []
for k, (m, d) in enumerate(NOTES):
    t = hit_t[k]
    p, r, _ = pos_at(t - 1e-4)
    pn = pan_of(p[0])
    events.append((t, midi_hz(m), "bell", 0.9, pn))
    events.append((t, midi_hz(m - 12), "sine", 0.32 if d >= 0.4 else 0.18, pn * 0.5))
last = NOTES[-1][0]
for j, mm in enumerate([last - 12, last - 5, last, last + 7, last + 12]):
    events.append((END_T + 0.05 + j * 0.09, midi_hz(mm), "bell", 0.7, -0.6 + j * 0.3))
events.append((END_T, 50, "boom", 0.8, 0))

# ---------- draw ----------
surf, ctx = new_ctx()
enc = None if PREVIEW else Encoder("v1_video.mp4")
HUE0 = (SEED % 997) / 997
parts = Particles(SEED)
trail = []
ripples = []
TOTAL = END_T + 3.2
frames = int(TOTAL * FPS)
next_hit = 0
for f in range(frames):
    t = f / FPS
    while next_hit < N and hit_t[next_hit] <= t:
        k = next_hit
        p, r, _ = pos_at(hit_t[k] - 1e-4)
        d = p - C; nrm = d / max(1e-6, math.hypot(*d))
        hx, hy = CX + nrm[0] * (R + 6), CY + nrm[1] * (R + 6)
        hu = HUE0 + k * 0.021
        ripples.append((t, hx, hy, hu))
        parts.burst(hx, hy, hsv(hu, 0.6, 1), n=14, sp=(120, 420), t=t, life=0.7, size=5)
        next_hit += 1
    notes_done = next_hit
    hue = HUE0 + max(0, notes_done - 1) * 0.021
    p, r, _ = pos_at(t)
    last_hit = hit_t[notes_done - 1] if notes_done else -9
    pulse = max(0.0, 1 - (t - last_hit) / 0.25)
    clear(ctx)
    ended = t >= END_T
    if not ended:
        ring(ctx, R + 6, hsv(hue, 0.55, 1), width=13, pulse=pulse)
    else:
        if t - END_T < 0.05 and len(parts.p) < 600:
            parts.burst(p[0], p[1], hsv(hue, 0.5, 1), n=140, sp=(250, 1200), t=t, life=1.5, size=8)
        shards(ctx, R + 6, t - END_T, seed=SEED, n=50, hue0=hue)
    keep = []
    for (t0, hx, hy, hu) in ripples:
        a = 1 - (t - t0) / 0.5
        if a > 0:
            keep.append((t0, hx, hy, hu))
            ctx.set_source_rgba(*hsv(hu, 0.6, 1), a * 0.8); ctx.set_line_width(6)
            ctx.new_path(); ctx.arc(hx, hy, 18 + (1 - a) * 110, 0, 2 * math.pi); ctx.stroke()
    ripples = keep
    if not ended:
        trail.append((p[0], p[1], r)); trail = trail[-12:]
        for i, (tx, ty, tr) in enumerate(trail[:-1]):
            a = (i + 1) / len(trail)
            ctx.set_source_rgba(*hsv(hue, 0.6, 1), 0.10 * a)
            ctx.new_path(); ctx.arc(tx, ty, tr * (0.55 + 0.45 * a), 0, 2 * math.pi); ctx.fill()
        sq = 1 + 0.12 * pulse
        ball(ctx, p[0], p[1], r * sq, hsv(hue, 0.7, 1), glow=1.8)
    parts.draw(ctx, t)
    if ended and t - END_T < 0.2:
        flash(ctx, 0.4 * (1 - (t - END_T) / 0.2))
    text(ctx, "Every bounce plays", 215, 80)
    text(ctx, "the next note", 312, 80, (1, 0.92, 0.45))
    progress_bar(ctx, notes_done / N, CY + R + 70, hsv(hue, 0.5, 1), label=f"Note {notes_done} / {N}")
    if not ended:
        hk = rehook(notes_done / N, [(0, "Can you guess the song?"), (0.45, "Answer at the end"),
                                     (0.8, "Last chance to guess...")])
        text(ctx, hk, CY + R + 215, 50, (1, 1, 1), 0.9)
    else:
        a = min(1, (t - END_T) / 0.3)
        ctx.set_source_rgba(0.02, 0.02, 0.05, 0.6 * a); ctx.rectangle(0, CY - 130, W, 250); ctx.fill()
        text(ctx, "It was", CY - 40, 50, (1, 1, 1), a, bold=False)
        fs = 84 if len(TITLE_SONG) < 18 else 58
        text(ctx, TITLE_SONG, CY + 55, fs * pop_scale(t - END_T, 0.3, 0.3), (1, 0.88, 0.3), a)
        text(ctx, "Did you get it?", CY + R + 215, 52, (1, 1, 1), a)
    if PREVIEW:
        for s in PREVIEW:
            if abs(float(s) - t) < 0.5 / FPS: surf.write_to_png(f"prev_v1_{s}.png")
        if t > max(map(float, PREVIEW)): break
    else:
        enc.write(surf)

print("duration", frames / FPS, "notes", N, "song", SONG, "bad flights", len(BAD))
write_climax(END_T, "GUESS THE SONG", "answer at the end", cover=(CY - 130, CY + 120, "It was ???"))
if not PREVIEW:
    enc.close()
    render_audio(events, frames / FPS, "v1_audio.wav")
    mux("v1_video.mp4", "v1_audio.wav", os.environ.get("OUT", "out.mp4"))
