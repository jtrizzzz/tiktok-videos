"""Every escape = 2 more balls. Race to the goal, 60+ seconds."""
import sys, os, math
from common import *
from sim import run_ring, find_run, const_gap
from scene import RingScene, sound_events, bed_for, pad

prev = sys.argv[1:]
SEED = int(os.environ.get("SEED", "5"))
CAP = int(os.environ.get("CAP", "1000"))
SPAWN = int(os.environ.get("SPAWN", "2"))
HUE0 = (SEED % 1000) / 1000
SPIN = 0.9 + (SEED % 7) * 0.08

# gap fraction tuned to the goal so the race lands between 60 and 74 seconds
base = 1.3 * {300: 0.07, 500: 0.085, 777: 0.095, 1000: 0.105}.get(CAP, 0.11) * (2 / SPAWN) ** 0.5
gaps = [const_gap(base), const_gap(base * 1.12), const_gap(base * 0.9), const_gap(base * 1.25)]
found = find_run("escape", CAP, 40.0, 50.0, gaps, SEED * 100, tries=120, start_n=2, spawn=SPAWN, spin=SPIN, hue0=HUE0)
if not found:
    sys.exit("no run found")
seed, gi, r = found
print("seed", seed, "gap", gi, "reach", round(r["reach"], 1), flush=True)
res = run_ring("escape", CAP, seed, gaps[gi], start_n=2, spawn=SPAWN, spin=SPIN, hue0=HUE0, maxt=90, tail=3.2)

surf, ctx = new_ctx()
enc = None if prev else Encoder("v3_video.mp4")
sc = RingScene(ctx, res, "escape", CAP, seed=seed, ring_hue=HUE0)
N = sc.nframes()
for f in range(N):
    t = f / FPS
    clear(ctx)
    st = sc.draw(f, t)
    text(ctx, f"Every escape =", 215, 78)
    text(ctx, f"{SPAWN} more balls", 310, 78, (1, 0.92, 0.45))
    n = st["n_in"]
    text(ctx, f"{n}", CY - 440 - 70, 120 * st["pop"], hsv(HUE0 + n / 900, 0.35, 1))
    progress_bar(ctx, n / CAP, CY + 440 + 70, st["ring_rgb"],
                 label=f"Escaped {st['escaped']}   Goal {CAP}")
    if not st["reached"]:
        hk = rehook(t / res["reach"], [(0, f"Will it reach {CAP}?"), (0.5, "Halfway there..."), (0.8, "Almost there..."),
                              (0.93, "Here it comes...")])
        text(ctx, hk, CY + 440 + 215, 54, (1, 1, 1), 0.9)
    else:
        a = min(1, st["since_goal"] / 0.25)
        ctx.set_source_rgba(0.02, 0.02, 0.05, 0.6 * a); ctx.rectangle(0, CY + 440 + 140, W, 220); ctx.fill()
        text(ctx, f"{CAP}! IT BROKE!", CY + 440 + 225, 92 * pop_scale(st["since_goal"], 0.3, 0.4), (1, 0.88, 0.3), a)
        text(ctx, "Watch it again?", CY + 440 + 315, 48, (1, 1, 1), a, bold=False)
    if t < 1.6:   # hook
        a = 1 if t < 1.2 else 1 - (t - 1.2) / 0.4
        ctx.set_source_rgba(0.02, 0.02, 0.05, 0.55 * a); ctx.rectangle(0, CY - 120, W, 210); ctx.fill()
        text(ctx, f"Race to {CAP}", CY + 25, 110, (1, 1, 1), a)
    if prev:
        for s in prev:
            if abs(float(s) - t) < 0.5 / FPS:
                surf.write_to_png(f"prev_v3_{s}.png")
        if t > max(map(float, prev)):
            break
    else:
        enc.write(surf)

dur = N / FPS
print("duration", dur, "reach", res["reach"])
write_climax(res["reach"], f"WAIT FOR {CAP}", "watch till the end")
if not prev:
    enc.close()
    ev = sound_events(res["events"], 0.0, "escape", CAP)
    bed = pad(bed_for(dur), dur, 0)
    render_audio(ev, dur, "v3_audio.wav", bed=bed)
    mux("v3_video.mp4", "v3_audio.wav", os.environ.get("OUT", "out.mp4"))
