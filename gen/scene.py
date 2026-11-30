"""Draws a run from sim.run_ring and turns its events into sound."""
import math
import numpy as np
from common import *

PENTA = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91, 93]
CHORDS = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]]   # C  Am  F  G


def bed_for(duration, sec_per_chord=2.4, start=0.0):
    ch = []
    t = start; k = 0
    while t < duration:
        ch.append((t, CHORDS[k % 4])); t += sec_per_chord; k += 1
    return ch


def sound_events(events, t_off, rule, goal, hue_note=True):
    """Convert simulator events into audio events, keeping the mix clean when there are hundreds of balls."""
    out = []
    last_b = -1.0; last_e = -1.0; nesc = 0
    for kind, t, x, y, hu in events:
        at = t + t_off
        if kind == "bounce":
            gap = 0.028 if rule == "bounce" else 0.05
            if at - last_b >= gap:
                last_b = at
                ang = (math.atan2(y - CY, x - CX) + math.pi) / (2 * math.pi)
                m = PENTA[int(ang * 10) % 10]
                out.append((at, midi_hz(m), "pluck", 0.32 if rule == "escape" else 0.26, pan_of(x)))
        elif kind == "esc":
            nesc += 1
            if at - last_e >= 0.045:
                last_e = at
                m = PENTA[nesc % len(PENTA)] + (12 if (nesc // len(PENTA)) % 2 else 0)
                out.append((at, midi_hz(min(m, 96)), "bell", 0.42, pan_of(x)))
        elif kind == "goal":
            out.append((at, 50, "boom", 1.4, 0))
            for k, m in enumerate([60, 64, 67, 72, 76, 79, 84]):
                out.append((at + 0.08 + k * 0.075, midi_hz(m), "bell", 0.8, -0.5 + k / 6))
    return out


class RingScene:
    def __init__(self, ctx, res, rule, goal, R=440.0, BR=12.0, seed=1, ring_hue=0.0):
        self.ctx = ctx; self.res = res; self.rule = rule; self.goal = goal
        self.R = R; self.BR = BR; self.ring_hue = ring_hue
        self.parts = Particles(seed)
        # index events by frame
        self.by_frame = {}
        for e in res["events"]:
            f = int(e[1] * FPS)
            self.by_frame.setdefault(f, []).append(e)
        self.ripples = []
        self.last_count = None; self.count_change_t = -9
        self.pulse = 0.0

    def nframes(self):
        return len(self.res["frames"])

    def draw(self, f, gt):
        """Draw frame f of the run. gt is the global video time (for particles)."""
        ctx = self.ctx
        P, HU, OP, OH, rot, gap, n_in, added, escaped = self.res["frames"][f]
        lt = f / FPS
        reach = self.res["reach"]
        evs = self.by_frame.get(f, [])
        nb = 0
        for kind, t, x, y, hu in evs:
            if kind == "bounce":
                nb += 1
                if len(self.ripples) < 26:
                    self.ripples.append((gt, x, y, hu))
            elif kind == "esc":
                if len(self.parts.p) < 500:
                    self.parts.burst(x, y, hue_rgb(hu), n=6, sp=(80, 260), t=gt, life=0.6, size=4)
            elif kind == "spawn":
                if len(self.ripples) < 40:
                    self.ripples.append((gt, CX, CY, hu))
            elif kind == "goal":
                self.parts.burst(CX, CY, (1, 0.9, 0.4), n=120, sp=(300, 1300), t=gt, life=1.4, size=7)
        self.pulse = max(self.pulse * 0.82, min(1.0, nb * (0.35 if self.rule == "escape" else 0.05)))
        rh = self.ring_hue + n_in / 900
        # screen shake on goal
        shake = 0.0
        if reach is not None and 0 <= lt - reach < 0.5:
            shake = 18 * (1 - (lt - reach) / 0.5)
        ctx.save()
        if shake:
            ctx.translate(math.sin(gt * 90) * shake, math.cos(gt * 77) * shake)
        if reach is None or lt < reach:
            ring(ctx, self.R + self.BR * 0.4, hsv(rh, 0.55, 1), rot=rot, gap=gap, width=12, pulse=self.pulse)
        else:
            shards(ctx, self.R, lt - reach, seed=3, n=48, hue0=rh)
        # ripples
        keep = []
        for (t0, x, y, hu) in self.ripples:
            a = 1 - (gt - t0) / 0.35
            if a > 0:
                keep.append((t0, x, y, hu))
                ctx.set_source_rgba(*hue_rgb(hu), a * 0.7); ctx.set_line_width(3)
                ctx.new_path(); ctx.arc(x, y, 8 + (1 - a) * 46, 0, 2 * math.pi); ctx.stroke()
        self.ripples = keep
        for i in range(len(OP)):
            ball(ctx, OP[i, 0], OP[i, 1], self.BR, hue_rgb(OH[i]), 0.7)
        many = len(P) > 400
        for i in range(len(P)):
            ball(ctx, P[i, 0], P[i, 1], self.BR, hue_rgb(HU[i]), glow=1.6 if many else 2.1)
        self.parts.draw(ctx, gt)
        ctx.restore()
        if reach is not None and 0 <= lt - reach < 0.25:
            flash(ctx, 0.45 * (1 - (lt - reach) / 0.25))
        if n_in != self.last_count:
            if self.last_count is not None and n_in > self.last_count:
                self.count_change_t = gt
            self.last_count = n_in
        return dict(n_in=n_in, added=added, escaped=escaped, reached=reach is not None and lt >= reach,
                    since_goal=(lt - reach) if reach is not None else None, ring_rgb=hsv(rh, 0.5, 1),
                    pop=pop_scale(gt - self.count_change_t, 0.18, 0.18))
