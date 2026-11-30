"""Ring population simulator shared by the multiply and levels formats.

Rules are literal:
  rule="bounce": every bounce off the ring adds exactly one new ball.
  rule="escape": every ball that escapes through the gap adds `spawn` new balls in the centre.
Balls that leave through the gap are gone (they fall off screen).
"""
import math
import numpy as np
from common import FPS, CX, CY, H, W

SUB = 4
DT = 1.0 / (FPS * SUB)
C = np.array([CX, CY])


def run_ring(rule, goal, seed, gap_fn, spin=1.0, start_n=1, maxt=90.0, record=True,
             G=900.0, vmin=650.0, vmax=1100.0, R=440.0, BR=12.0, spawn=2, hue0=0.0,
             tail=3.0):
    rng = np.random.default_rng(seed)
    P = np.array([[CX + rng.uniform(-90, 90), CY - 120 + rng.uniform(-60, 60)] for _ in range(start_n)])
    V = np.array([[rng.uniform(-420, 420), rng.uniform(-250, 50)] for _ in range(start_n)])
    HU = hue0 + np.arange(start_n) * 0.12
    OP = np.zeros((0, 2)); OV = np.zeros((0, 2)); OH = np.zeros(0)
    rot = rng.uniform(0, 2 * math.pi)
    t = 0.0; reach = None
    frames = []; events = []
    added = 0; escaped = 0; peak = len(P); low = len(P)
    nframes = 0
    while True:
        for _ in range(SUB):
            t += DT
            rot += spin * DT
            gap = gap_fn(t) if reach is None else 0.0
            V[:, 1] += G * DT; P += V * DT
            if len(OP):
                OV[:, 1] += G * DT; OP += OV * DT
            if reach is not None or len(P) == 0:
                continue
            d = P - C
            dist = np.sqrt((d * d).sum(1))
            # escapes
            gone = dist - BR > R + 4
            if gone.any():
                gi = np.where(gone)[0]
                OP = np.vstack([OP, P[gi]]); OV = np.vstack([OV, V[gi]]); OH = np.concatenate([OH, HU[gi]])
                for k in gi:
                    escaped += 1
                    events.append(("esc", t, P[k][0], P[k][1], HU[k]))
                keep = ~gone
                newP, newV, newH = [P[keep]], [V[keep]], [HU[keep]]
                if rule == "escape":
                    m = len(gi) * spawn
                    a = rng.uniform(0, 2 * math.pi, m); sp = rng.uniform(350, 650, m)
                    newP.append(C + rng.uniform(-25, 25, (m, 2)))
                    newV.append(np.stack([np.cos(a) * sp, np.sin(a) * sp], 1))
                    newH.append(np.repeat(HU[gi], spawn) + 0.06 + rng.uniform(-0.02, 0.02, m))
                    added += m
                    for k in gi:
                        events.append(("spawn", t, CX, CY, HU[k]))
                P = np.vstack(newP); V = np.vstack(newV); HU = np.concatenate(newH)
                d = P - C
                dist = np.sqrt((d * d).sum(1))
            hit = np.where((dist + BR > R) & (dist < R + 3))[0]
            if len(hit):
                n = d[hit] / dist[hit, None]
                if gap > 0:
                    ang = np.arctan2(n[:, 1], n[:, 0])
                    diff = (ang - rot + math.pi) % (2 * math.pi) - math.pi
                    solid = np.abs(diff) > gap / 2 - BR / R
                    hit = hit[solid]; n = n[solid]
                if len(hit):
                    vn = (V[hit] * n).sum(1)
                    out = vn > 0
                    hit = hit[out]; n = n[out]; vn = vn[out]
                if len(hit):
                    P[hit] = C + n * (R - BR)
                    Vh = V[hit] - 2 * vn[:, None] * n
                    sp = np.clip(np.sqrt((Vh * Vh).sum(1)), vmin, vmax)
                    a = np.arctan2(Vh[:, 1], Vh[:, 0])
                    V[hit] = np.stack([np.cos(a) * sp, np.sin(a) * sp], 1)
                    for k, i in enumerate(hit):
                        events.append(("bounce", t, P[i][0], P[i][1], HU[i]))
                    if rule == "bounce":
                        a2 = a + rng.uniform(-0.6, 0.6, len(hit))
                        # the new ball must head back into the ring, never straight into the wall
                        inward = np.cos(a2) * n[:, 0] + np.sin(a2) * n[:, 1] < -0.25
                        a2 = np.where(inward, a2, a)
                        P = np.vstack([P, P[hit] - n * 2])
                        V = np.vstack([V, np.stack([np.cos(a2) * sp, np.sin(a2) * sp], 1)])
                        HU = np.concatenate([HU, HU[hit] + 0.03])
                        added += len(hit)
            if len(P) >= goal and reach is None:
                reach = t
                events.append(("goal", t, CX, CY, 0))
        n_in = len(P)
        peak = max(peak, n_in)
        if t > 3:
            low = min(low, n_in)
        if len(OP):
            vis = OP[:, 1] < H + 60
            if not vis.all():
                OP, OV, OH = OP[vis], OV[vis], OH[vis]
        if record:
            frames.append((P.astype(np.float32), HU.astype(np.float32), OP.astype(np.float32),
                           OH.astype(np.float32), rot, gap_fn(t) if reach is None else 0.0,
                           n_in, added, escaped))
        nframes += 1
        if n_in == 0 and reach is None:
            return dict(ok=False, reach=None, t=t, frames=frames, events=events, low=0, peak=peak)
        if reach is not None and t > reach + tail:
            break
        if t > maxt:
            return dict(ok=False, reach=None, t=t, frames=frames, events=events, low=low, peak=peak)
    return dict(ok=True, reach=reach, t=t, frames=frames, events=events, low=low, peak=peak,
                added=added, escaped=escaped)


def closing_gap(f0, f1, tc):
    """Gap that starts as fraction f0 of the circle and shrinks to f1 over tc seconds."""
    def g(t):
        u = min(1.0, t / tc)
        u = u * u * (3 - 2 * u)
        return 2 * math.pi * (f0 + (f1 - f0) * u)
    return g


def const_gap(f):
    return lambda t: 2 * math.pi * f


def find_run(rule, goal, lo, hi, gap_params, seed0, tries=400, **kw):
    """Search seeds and gap settings until the goal is reached between lo and hi seconds.
    gap_params: list of callables seed->gap_fn (cycled). Returns (seed, gap_index, result-without-frames)."""
    best = None
    for k in range(tries):
        gi = k % len(gap_params)
        seed = seed0 + k
        r = run_ring(rule, goal, seed, gap_params[gi], maxt=hi + 1, record=False, **kw)
        if r["ok"] and lo <= r["reach"] <= hi:
            return seed, gi, r
        if r["ok"]:
            score = abs(r["reach"] - (lo + hi) / 2)
            if best is None or score < best[0]:
                best = (score, seed, gi, r)
    if best:
        return best[1], best[2], best[3]
    return None
