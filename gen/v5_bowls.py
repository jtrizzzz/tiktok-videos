"""Will the ball multiply? Nested bowls with multiplier orbs.

Rules, exactly as shown:
  One ball drops into five nested half rings inside a big circle.
  Each ring has a hit counter. Every bounce on a ring takes 1 hit, at 0 it shatters
  and the balls fall to the next ring.
  Each ring holds one multiplier orb xN. A ball that touches an orb turns into N balls.
  A ball can use each orb only once.
  When every ring is gone the big circle breaks and all balls pour out.
"""
import sys, os, math
import numpy as np
from common import *

prev = sys.argv[1:]
SEED = int(os.environ.get("SEED", "7"))
rng0 = np.random.default_rng(SEED)

RB = [150.0, 215.0, 280.0, 345.0, 410.0]
R0 = 470.0
BR = 13.0
ORR = 31.0
G = 1500.0
SUB = 3
DT = 1.0 / (FPS * SUB)
MAXB = 2600
NB = len(RB)

HUE0 = float(rng0.uniform(0, 1))
MULTS = list(rng0.choice([[6, 5, 4, 3, 5], [4, 5, 3, 6, 4], [5, 4, 6, 3, 4], [3, 6, 5, 4, 5], [6, 4, 5, 3, 6]]))
BASE_HP = [40, 215, 845, 2210, 4160]
ORB_TH = [float(rng0.uniform(0.45, 2.7)) for _ in range(NB)]
ORB_AMP = [float(rng0.uniform(0.25, 0.55)) for _ in range(NB)]
ORB_W = [float(rng0.uniform(0.35, 0.75)) * rng0.choice([-1, 1]) for _ in range(NB)]
ORB_R = [RB[k] - 33.0 for k in range(NB)]


def orb_pos(k, t):
    a = ORB_TH[k] + ORB_AMP[k] * math.sin(ORB_W[k] * t + k * 1.7)
    a = min(math.pi - 0.3, max(0.3, a))
    return CX + math.cos(a) * ORB_R[k], CY + math.sin(a) * ORB_R[k]


def simulate(seed, hp_scale, record, maxt=80.0, finale_at=None):
    rng = np.random.default_rng(seed)
    P = np.array([[CX + rng.uniform(-40, 40), CY - 360.0]])
    V = np.array([[rng.uniform(-80, 80), 0.0]])
    HU = np.array([HUE0])
    USED = np.zeros(1, np.int32)
    hp = [max(3, int(round(b * hp_scale))) for b in BASE_HP]
    hp0 = list(hp)
    alive = [True] * NB
    orb_alive = [True] * NB
    t = 0.0
    last_break = None
    breaks = []
    t_fin = None
    frames, events = [], []
    while True:
        for _ in range(SUB):
            t += DT
            V[:, 1] += G * DT
            P += V * DT
            if t_fin is not None:
                continue
            d = P - C
            dist = np.sqrt((d * d).sum(1)) + 1e-9
            # rings: floor from inside, ceiling from outside, lower half only
            for k in range(NB):
                if not alive[k]:
                    continue
                r = RB[k]
                m = np.where((np.abs(dist - r) < BR) & (d[:, 1] > -2))[0]
                if not len(m):
                    continue
                nh = d[m] / dist[m, None]
                inside = dist[m] < r
                vn = (V[m] * nh).sum(1)
                P[m] = C + nh * np.where(inside, r - BR - 0.5, r + BR + 0.5)[:, None]
                refl = np.where(inside, vn > 0, vn < 0)
                idx = m[refl]
                if not len(idx):
                    continue
                n2 = nh[refl]; vn2 = vn[refl]; ins = inside[refl]
                Vn = V[idx] - 2 * vn2[:, None] * n2
                # floor bounce: energy reset so the ball rises to most of the rim height, never over it
                depth = np.maximum(P[idx, 1] - CY, 35.0)
                frac = rng.uniform(0.62, 0.95, len(idx))
                s_floor = np.sqrt(2 * G * depth * frac)
                sp = np.sqrt((Vn * Vn).sum(1)) + 1e-9
                s_new = np.where(ins, np.maximum(s_floor, 260.0), np.minimum(sp, 900.0))
                ang = np.arctan2(Vn[:, 1], Vn[:, 0]) + np.where(ins, rng.uniform(-0.12, 0.12, len(idx)), 0)
                V[idx] = np.stack([np.cos(ang) * s_new, np.sin(ang) * s_new], 1)
                hp[k] -= len(idx)
                if record:
                    for i in idx[:6]:
                        events.append(("bounce", t, P[i, 0], P[i, 1], HU[i], k))
                if hp[k] <= 0:
                    hp[k] = 0; alive[k] = False; last_break = t; breaks.append(round(t, 1))
                    events.append(("break", t, CX, CY, HU[0], k))
            # big circle
            d = P - C
            dist = np.sqrt((d * d).sum(1)) + 1e-9
            m = np.where(dist + BR > R0)[0]
            if len(m):
                nh = d[m] / dist[m, None]
                vn = (V[m] * nh).sum(1)
                P[m] = C + nh * (R0 - BR - 0.5)
                o = vn > 0
                idx = m[o]
                if len(idx):
                    n2 = nh[o]; vn2 = vn[o]
                    Vn = V[idx] - 2 * vn2[:, None] * n2
                    sp = np.sqrt((Vn * Vn).sum(1)) + 1e-9
                    if any(alive):
                        depth = np.maximum(P[idx, 1] - CY, 35.0)
                        s_new = np.where(P[idx, 1] > CY, np.maximum(np.sqrt(2 * G * depth * rng.uniform(0.62, 0.95, len(idx))), 260),
                                         np.clip(sp, 300, 900))
                    else:
                        s_new = np.clip(sp, 650, 1150)
                    ang = np.arctan2(Vn[:, 1], Vn[:, 0]) + rng.uniform(-0.1, 0.1, len(idx))
                    V[idx] = np.stack([np.cos(ang) * s_new, np.sin(ang) * s_new], 1)
                    if record:
                        for i in idx[:4]:
                            events.append(("bounce", t, P[i, 0], P[i, 1], HU[i], NB))
            # orbs
            for k in range(NB):
                if not orb_alive[k]:
                    continue
                ox, oy = orb_pos(k, t)
                dd = P - np.array([ox, oy])
                near = np.where(((dd * dd).sum(1) < (BR + ORR) ** 2) & ((USED >> k) & 1 == 0))[0]
                if not len(near):
                    continue
                USED[near] |= (1 << k)
                mult = MULTS[k]
                room = MAXB - len(P)
                add = min(len(near) * (mult - 1), max(0, room))
                if add > 0:
                    src = np.repeat(near, mult - 1)[:add]
                    a = rng.uniform(0, 2 * math.pi, add); s = rng.uniform(260, 520, add)
                    P = np.vstack([P, np.array([ox, oy]) + rng.uniform(-8, 8, (add, 2))])
                    V = np.vstack([V, np.stack([np.cos(a) * s, np.sin(a) * s - 120], 1)])
                    HU = np.concatenate([HU, HU[src] + 0.07 * (k + 1) / NB + rng.uniform(-0.015, 0.015, add)])
                    USED = np.concatenate([USED, USED[src]])
                events.append(("orb", t, ox, oy, mult, k, len(P), len(near)))
        if finale_at is not None and t_fin is None and t >= finale_at:
            t_fin = t
            events.append(("finale", t, CX, CY, len(P)))
            # pour out: kick every ball outward a little
            d = P - C
            dist = np.sqrt((d * d).sum(1))[:, None] + 1e-9
            V += d / dist * rng.uniform(150, 450, (len(P), 1))
            orb_alive = [False] * NB
        if record:
            frames.append((P.astype(np.float32), HU.astype(np.float32), list(alive), list(hp), list(orb_alive), t))
        if t_fin is not None and t > t_fin + 4.2:
            break
        if finale_at is None and (last_break is not None and not any(alive)):
            break
        if t > maxt:
            break
    return dict(breaks=breaks, frames=frames, events=events, hp0=hp0, last_break=last_break, t_fin=t_fin, n=len(P),
                all_broken=not any(alive))


# tune hit counters so the last ring breaks between 28 and 36 seconds, a 40 to 45 second Short
scale = 1.0
seed = SEED
for attempt in range(8):
    r = simulate(seed, scale, False, maxt=48)
    lb = r["last_break"] if r["all_broken"] else None
    print("try", attempt, "scale", round(scale, 2), "last break", lb and round(lb, 1), "balls", r["n"], r["breaks"], flush=True)
    if lb is not None and 28 <= lb <= 36:
        break
    if lb is None:
        scale *= 0.62
    elif lb < 28:
        scale *= min(1.8, 32 / lb)
    else:
        scale *= 32 / lb
else:
    print("using closest run", flush=True)
finale = max((r["last_break"] or 36) + 4.5, 36.5)
res = simulate(seed, scale, True, maxt=90, finale_at=finale)
frames, events, hp0 = res["frames"], res["events"], res["hp0"]
FINAL_N = len(frames[-1][0])
print("balls", FINAL_N, "finale", round(finale, 1), flush=True)

# ---------------- drawing ----------------
FONT = "Archivo Black"
PAINT = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
pctx = cairo.Context(PAINT)
pctx.arc(CX, CY, R0 - 4, 0, 2 * math.pi); pctx.clip()


def arc_hue(k, a):
    return HUE0 + 0.12 * k + 0.25 * (a / math.pi)


def rainbow_arc(ctx, r, a0, a1, hfun, width, alpha=1.0, glow=True):
    n = max(10, int(abs(a1 - a0) * r / 22))
    ctx.set_line_cap(cairo.LINE_CAP_BUTT)
    passes = ([(width * 3.4, 0.16), (width * 1.9, 0.3)] if glow else []) + [(width, 1.0), (width * 0.3, -1)]
    for lw, al in passes:
        ctx.set_line_width(lw)
        for i in range(n):
            u0 = a0 + (a1 - a0) * i / n; u1 = a0 + (a1 - a0) * (i + 1.08) / n
            rgb = hsv(hfun((u0 + u1) / 2), 0.62, 1)
            if al < 0:
                ctx.set_source_rgba(1, 1, 1, 0.55 * alpha)
            else:
                ctx.set_source_rgba(*rgb, al * alpha)
            ctx.new_path(); ctx.arc(CX, CY, r, u0, min(u1, a1)); ctx.stroke()
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)


_RCACHE = {}


def rings_layer(alive, hp):
    key = (tuple(alive), tuple(int(8 * h / max(1, h0)) for h, h0 in zip(hp, hp0)))
    s = _RCACHE.get(key)
    if s is not None:
        return s
    if len(_RCACHE) > 30:
        _RCACHE.clear()
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    c = cairo.Context(s)
    rng = np.random.default_rng(5)
    for k in range(NB):
        if not alive[k]:
            continue
        r = RB[k]
        frac = hp[k] / max(1, hp0[k])
        rainbow_arc(c, r, 0, math.pi, lambda a, k=k: arc_hue(k, a), 11)
        # cracks grow as the ring takes hits
        ncr = int((1 - frac) * 14)
        crng = np.random.default_rng(100 + k)
        for j in range(ncr):
            a = crng.uniform(0.15, math.pi - 0.15)
            x, y = CX + math.cos(a) * r, CY + math.sin(a) * r
            c.set_source_rgba(0.02, 0.02, 0.06, 0.95); c.set_line_width(4)
            c.new_path(); c.move_to(x - math.cos(a) * 9, y - math.sin(a) * 9)
            c.line_to(x + math.cos(a + 0.6) * 4, y + math.sin(a + 0.6) * 4)
            c.line_to(x + math.cos(a) * 9, y + math.sin(a) * 9); c.stroke()
    return s


class Shard:
    __slots__ = ("x", "y", "vx", "vy", "a", "va", "sz", "rgb", "t0", "life")


shards_l = []


def break_ring(k, gt, rng):
    r = RB[k]
    for i in range(46):
        a = (i + 0.5) / 46 * math.pi
        s = Shard()
        s.x = CX + math.cos(a) * r; s.y = CY + math.sin(a) * r
        sp = rng.uniform(150, 520)
        s.vx = math.cos(a) * sp + rng.uniform(-120, 120); s.vy = math.sin(a) * sp - rng.uniform(250, 600)
        s.a = rng.uniform(0, 6.3); s.va = rng.uniform(-9, 9); s.sz = rng.uniform(9, 19)
        s.rgb = hsv(arc_hue(k, a), 0.5, 1); s.t0 = gt; s.life = rng.uniform(1.3, 2.2)
        shards_l.append(s)


def break_circle(gt, rng):
    for i in range(110):
        a = i / 110 * 2 * math.pi
        s = Shard()
        s.x = CX + math.cos(a) * R0; s.y = CY + math.sin(a) * R0
        sp = rng.uniform(300, 900)
        s.vx = math.cos(a) * sp; s.vy = math.sin(a) * sp - rng.uniform(100, 500)
        s.a = rng.uniform(0, 6.3); s.va = rng.uniform(-10, 10); s.sz = rng.uniform(11, 24)
        s.rgb = hsv(HUE0 + a / (2 * math.pi), 0.5, 1); s.t0 = gt; s.life = rng.uniform(1.6, 2.6)
        shards_l.append(s)


def draw_shards(ctx, gt):
    keep = []
    for s in shards_l:
        age = gt - s.t0
        if age > s.life:
            continue
        keep.append(s)
        x = s.x + s.vx * age; y = s.y + s.vy * age + 0.5 * 1400 * age * age
        al = min(1.0, 2.2 * (1 - age / s.life))
        ang = s.a + s.va * age
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang)
        ctx.new_path(); ctx.move_to(-s.sz, -s.sz * 0.35); ctx.line_to(s.sz * 0.7, -s.sz * 0.5)
        ctx.line_to(s.sz, s.sz * 0.3); ctx.line_to(-s.sz * 0.4, s.sz * 0.45); ctx.close_path()
        ctx.set_source_rgba(*s.rgb, 0.85 * al); ctx.fill_preserve()
        ctx.set_source_rgba(1, 1, 1, 0.8 * al); ctx.set_line_width(2); ctx.stroke()
        ctx.restore()
    shards_l[:] = keep


_ORB = {}


def orb_sprite(k, mult):
    key = (k, mult)
    if key not in _ORB:
        o = int(ORR * 2.6)
        s = cairo.ImageSurface(cairo.FORMAT_ARGB32, 2 * o, 2 * o)
        c = cairo.Context(s)
        rgb = hsv(arc_hue(k, ORB_TH[k]) + 0.5, 0.55, 1)
        g = cairo.RadialGradient(o, o, ORR * 0.6, o, o, ORR * 2.5)
        g.add_color_stop_rgba(0, *rgb, 0.6); g.add_color_stop_rgba(1, *rgb, 0)
        c.set_source(g); c.arc(o, o, ORR * 2.5, 0, 2 * math.pi); c.fill()
        b = cairo.RadialGradient(o - ORR * 0.3, o - ORR * 0.35, 2, o, o, ORR)
        b.add_color_stop_rgb(0, *[min(1, x * 0.4 + 0.65) for x in rgb]); b.add_color_stop_rgb(1, *[x * 0.85 for x in rgb])
        c.set_source(b); c.arc(o, o, ORR, 0, 2 * math.pi); c.fill()
        c.set_source_rgba(1, 1, 1, 0.9); c.set_line_width(4); c.arc(o, o, ORR - 2, 0, 2 * math.pi); c.stroke()
        c.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL); c.set_font_size(27)
        lab = f"x{mult}"
        e = c.text_extents(lab)
        c.move_to(o - e.width / 2 - e.x_bearing, o - e.height / 2 - e.y_bearing)
        c.text_path(lab); c.set_source_rgba(0.15, 0.05, 0.25, 0.9); c.fill()
        _ORB[key] = (s, o)
    return _ORB[key]


def ftext(ctx, s, y, size, rgb=(1, 1, 1), alpha=1.0, maxw=1000):
    if alpha <= 0.01:
        return
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)
    e = ctx.text_extents(s)
    if e.width > maxw:
        size *= maxw / e.width; ctx.set_font_size(size); e = ctx.text_extents(s)
    tx = W / 2 - e.width / 2 - e.x_bearing
    ctx.new_path(); ctx.move_to(tx, y); ctx.text_path(s)
    ctx.set_source_rgba(0, 0, 0, 0.85 * alpha); ctx.set_line_width(size * 0.16)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.stroke_preserve()
    ctx.set_source_rgba(*rgb, alpha); ctx.fill()


def fmt(n):
    return f"{n:,}"


by_frame = {}
for e in events:
    by_frame.setdefault(int(e[1] * FPS), []).append(e)

surf, ctx = new_ctx()
enc = None if prev else Encoder("v5_video.mp4")
parts = Particles(SEED)
vrng = np.random.default_rng(SEED + 1)
ring_pulse = [0.0] * (NB + 1)
orb_flash = [-9.0] * NB
MS = [10, 50, 100, 250, 500, 1000, 1500, 2000]
big = []
punch_t = -9.0
pops = []        # floating "+N" labels
count_t = -9.0
last_n = 1
t_fin_v = None
NF = len(frames)
for f in range(NF):
    gt = f / FPS
    P, HU, alive, hp, orb_alive, _ = frames[f]
    n = len(P)
    for e in by_frame.get(f, []):
        if e[0] == "bounce":
            ring_pulse[e[5]] = 1.0
        elif e[0] == "orb":
            k = e[5]; orb_flash[k] = gt
            ox, oy = e[2], e[3]
            parts.burst(ox, oy, hsv(arc_hue(k, 1.5) + 0.5, 0.4, 1), n=18, sp=(150, 520), t=gt, life=0.7, size=5)
            pops.append((gt, ox, oy - 40, f"x{e[4]}"))
        elif e[0] == "break":
            break_ring(e[5], gt, vrng); punch_t = gt
            big.append((gt, f"RING {e[5] + 1} DOWN!", (1, 0.55, 0.75)))
            parts.burst(CX, CY + RB[e[5]], (1, 1, 1), n=40, sp=(200, 800), t=gt, life=0.9, size=5)
        elif e[0] == "finale":
            break_circle(gt, vrng); t_fin_v = gt
            parts.burst(CX, CY, (1, 0.9, 0.5), n=140, sp=(300, 1400), t=gt, life=1.5, size=7)
    ring_pulse = [p * 0.8 for p in ring_pulse]
    if n != last_n:
        while MS and n >= MS[0] and t_fin_v is None:
            big.append((gt, f"{fmt(MS[0])}!", (1, 0.9, 0.35))); punch_t = max(punch_t, gt - 0.1); MS.pop(0)
        count_t = gt; last_n = n

    clear(ctx)
    shake = 0.0
    if t_fin_v is not None and gt - t_fin_v < 0.6:
        shake = 22 * (1 - (gt - t_fin_v) / 0.6)
    ctx.save()
    pa = gt - punch_t
    if 0 <= pa < 0.3:
        z = 1 + 0.045 * (1 - pa / 0.3) ** 2
        ctx.translate(CX, CY); ctx.scale(z, z); ctx.translate(-CX, -CY)
    if shake:
        ctx.translate(math.sin(gt * 91) * shake, math.cos(gt * 73) * shake)

    # paint: every ball stains the inside of the circle with its colour
    if t_fin_v is None:
        idx = np.arange(n) if n <= 260 else vrng.choice(n, 260, replace=False)
        idx = idx[P[idx, 1] > CY - 10]
        for i in idx:
            pctx.set_source_rgba(*hue_rgb(HU[i], 0.7, 0.9), 0.05)
            pctx.new_path(); pctx.arc(float(P[i, 0]), float(P[i, 1]), BR * 2.2, 0, 2 * math.pi); pctx.fill()
    fade = 1.0 if t_fin_v is None else max(0.0, 1 - (gt - t_fin_v) / 0.8)
    if fade > 0:
        ctx.set_source_surface(PAINT, 0, 0); ctx.paint_with_alpha(0.8 * fade)
        if t_fin_v is None:
            rainbow_arc(ctx, R0, 0, 2 * math.pi, lambda a: HUE0 + a / (2 * math.pi), 12,
                        alpha=1.0)
            if ring_pulse[NB] > 0.05:
                ctx.set_source_rgba(1, 1, 1, 0.35 * ring_pulse[NB]); ctx.set_line_width(8)
                ctx.new_path(); ctx.arc(CX, CY, R0, 0, 2 * math.pi); ctx.stroke()
    ctx.set_source_surface(rings_layer(alive, hp), 0, 0); ctx.paint()
    for k in range(NB):
        if alive[k] and ring_pulse[k] > 0.05:
            ctx.set_source_rgba(1, 1, 1, 0.45 * ring_pulse[k]); ctx.set_line_width(7)
            ctx.new_path(); ctx.arc(CX, CY, RB[k], 0, math.pi); ctx.stroke()
        if alive[k]:
            # hit counter at the left tip of each ring
            ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL); ctx.set_font_size(24)
            lab = str(hp[k]); e = ctx.text_extents(lab)
            x = CX - e.width / 2 - e.x_bearing; y = CY + RB[k] + e.height / 2 - 1
            ctx.set_source_rgba(0.03, 0.02, 0.08, 0.92); ctx.new_path()
            ctx.arc(CX - e.width / 2, CY + RB[k], 17, math.pi / 2, 3 * math.pi / 2)
            ctx.arc(CX + e.width / 2, CY + RB[k], 17, -math.pi / 2, math.pi / 2); ctx.close_path(); ctx.fill()
            ctx.new_path(); ctx.move_to(x, y); ctx.text_path(lab)
            ctx.set_source_rgba(0, 0, 0, 0.8); ctx.set_line_width(5); ctx.stroke_preserve()
            ctx.set_source_rgba(1, 1, 1, 0.95); ctx.fill()
    # orbs
    for k in range(NB):
        if not orb_alive[k]:
            continue
        ox, oy = orb_pos(k, gt)
        s, o = orb_sprite(k, MULTS[k])
        sc = 1 + 0.35 * max(0.0, 1 - (gt - orb_flash[k]) / 0.25) + 0.04 * math.sin(gt * 5 + k)
        ctx.save(); ctx.translate(ox, oy); ctx.scale(sc, sc)
        ctx.set_source_surface(s, -o, -o); ctx.paint(); ctx.restore()
    # trails then balls
    if n < 400 and f >= 4:
        P4 = frames[f - 4][0]
        ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        for i in range(min(n, len(P4))):
            ctx.set_source_rgba(*hue_rgb(HU[i]), 0.35); ctx.set_line_width(BR * 1.1)
            ctx.new_path(); ctx.move_to(float(P4[i, 0]), float(P4[i, 1])); ctx.line_to(float(P[i, 0]), float(P[i, 1])); ctx.stroke()
    many = n > 500
    for i in range(n):
        x, y = float(P[i, 0]), float(P[i, 1])
        if y < H + 40:
            ball(ctx, x, y, BR, hue_rgb(HU[i]), glow=1.5 if many else 2.0)
    parts.draw(ctx, gt)
    draw_shards(ctx, gt)
    keep = []
    for (t0, x, y, lab) in pops:
        age = gt - t0
        if age < 0.7:
            keep.append((t0, x, y, lab))
            ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL); ctx.set_font_size(40)
            e = ctx.text_extents(lab)
            ctx.new_path(); ctx.move_to(x - e.width / 2, y - 90 * age); ctx.text_path(lab)
            ctx.set_source_rgba(0, 0, 0, 0.8 * (1 - age / 0.7)); ctx.set_line_width(7); ctx.stroke_preserve()
            ctx.set_source_rgba(1, 0.95, 0.5, 1 - age / 0.7); ctx.fill()
    pops = keep[-12:]
    ctx.restore()
    if t_fin_v is not None and gt - t_fin_v < 0.25:
        flash(ctx, 0.5 * (1 - (gt - t_fin_v) / 0.25))
    # big milestone and ring-down callouts in the empty top half of the circle
    keepb = []
    for (t0, lab, col) in big:
        age = gt - t0
        if age < 1.0:
            keepb.append((t0, lab, col))
            a = min(1.0, (1 - age) / 0.3)
            ftext(ctx, lab, CY - 250 - 60 * age, 120 * pop_scale(age, 0.25, 0.5), col, a, maxw=820)
    big = keepb[-2:]

    # text
    ftext(ctx, "Will The Ball", 215, 92)
    ftext(ctx, "Multiply?", 318, 92, (1, 0.9, 0.35))
    shown = n if t_fin_v is None else FINAL_N
    ftext(ctx, f"{fmt(shown)} BALL" + ("" if shown == 1 else "S"), 470, 88 * pop_scale(gt - count_t, 0.15, 0.15),
          hsv(HUE0 + 0.1, 0.3, 1))
    left = sum(alive)
    if t_fin_v is None:
        if left:
            ftext(ctx, f"{left} RING" + ("" if left == 1 else "S") + " LEFT", CY + R0 + 115, 58)
            hk = "Guess the final number!" if gt < 7 else ("Each bounce = 1 hit" if gt < 14 else ("Orbs multiply the ball" if gt < 21 else
                 ("How many at the end?" if left > 1 else "Last ring...")))
            ftext(ctx, hk, CY + R0 + 200, 46, (1, 1, 1), 0.85)
        else:
            ftext(ctx, "NO RINGS LEFT", CY + R0 + 115, 58, (1, 0.9, 0.35))
            ftext(ctx, "The circle is cracking...", CY + R0 + 200, 46, (1, 1, 1), 0.85)
    else:
        a = min(1, (gt - t_fin_v) / 0.25)
        ftext(ctx, f"{fmt(FINAL_N)} BALLS!", CY + R0 + 130, 100 * pop_scale(gt - t_fin_v, 0.35, 0.4), (1, 0.88, 0.3), a)
        ftext(ctx, "Guess right? Watch again", CY + R0 + 220, 46, (1, 1, 1), a)
    if gt < 1.8:
        a = 1 if gt < 1.4 else 1 - (gt - 1.4) / 0.4
        ctx.set_source_rgba(0.02, 0.02, 0.06, 0.6 * a); ctx.rectangle(0, CY - 130, W, 230); ctx.fill()
        ftext(ctx, "1 ball. 5 rings.", CY + 25, 96, (1, 1, 1), a)

    if prev:
        for s in prev:
            if abs(float(s) - gt) < 0.5 / FPS:
                surf.write_to_png(f"prev_v5_{s}.png")
        if gt > max(map(float, prev)):
            break
    else:
        enc.write(surf)

dur = NF / FPS
print("duration", round(dur, 1), "balls", FINAL_N, flush=True)
write_climax(res["t_fin"], "WILL IT MULTIPLY?", "watch till the end", cover=(CY + R0 + 40, CY + R0 + 260, "???"), top_h=400)
if not prev:
    enc.close()
    PENTA = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91, 93]
    au = []
    last_b = -1; last_o = -1; no = 0
    MS2 = [10, 50, 100, 250, 500, 1000, 1500, 2000]
    for e in events:
        at = e[1]
        if e[0] == "bounce":
            if at - last_b >= 0.06:
                last_b = at
                k = e[5]
                m = PENTA[(NB - k) * 2 % 10 + int((e[2] - CX + 500) / 250) % 3]
                au.append((at, midi_hz(m), "pluck", 0.3, pan_of(e[2])))
        elif e[0] == "orb":
            while MS2 and e[6] >= MS2[0]:
                MS2.pop(0)
                for j, mm in enumerate([79, 84, 88, 91]):
                    au.append((at + j * 0.045, midi_hz(mm), "bell", 0.55, -0.3 + j * 0.2))
            no += 1
            if at - last_o >= 0.05:
                last_o = at
                base = PENTA[min(len(PENTA) - 1, 4 + no % 10)]
                for j, mm in enumerate([0, 4, 7]):
                    au.append((at + j * 0.035, midi_hz(base + mm), "bell", 0.34, pan_of(e[2])))
        elif e[0] == "break":
            au.append((at, 50, "boom", 1.0, 0))
            for j, mm in enumerate([72, 76, 79, 84]):
                au.append((at + 0.05 + j * 0.06, midi_hz(mm), "bell", 0.5, -0.4 + j * 0.27))
        elif e[0] == "finale":
            au.append((at, 45, "boom", 1.5, 0))
            for j, mm in enumerate([60, 64, 67, 72, 76, 79, 84, 88]):
                au.append((at + 0.08 + j * 0.07, midi_hz(mm), "bell", 0.8, -0.6 + j / 6))
    from scene import bed_for
    bed = pad(bed_for(dur), dur, 0)
    render_audio(au, dur, "v5_audio.wav", bed=bed)
    mux("v5_video.mp4", "v5_audio.wav", os.environ.get("OUT", "out.mp4"))
