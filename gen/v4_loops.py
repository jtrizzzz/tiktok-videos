"""3 levels, each rule exactly as written on screen.
L1: every escape = 2 more balls (goal 60)
L2: every escape = 3 more balls (goal 300)
L3: every bounce = 1 more ball, closed ring (goal 1000)
"""
import sys, os, math
from common import *
from sim import run_ring, find_run, const_gap
from scene import RingScene, sound_events, bed_for, pad

prev = sys.argv[1:]
SEED = int(os.environ.get("SEED", "11"))
HUE0 = (SEED * 0.618) % 1

LEVELS = [
    dict(rule="escape", spawn=2, goal=60, lo=20, hi=26, gaps=[0.16, 0.19, 0.14, 0.22], start=1,
         l1="Every escape =", l2="2 more balls"),
    dict(rule="escape", spawn=3, goal=300, lo=25, hi=31, gaps=[0.08, 0.095, 0.07, 0.11], start=1,
         l1="Every escape =", l2="3 more balls"),
    dict(rule="bounce", spawn=1, goal=1000, lo=0, hi=99, gaps=[0.0], start=1,
         l1="Every bounce =", l2="1 more ball"),
]

runs = []
for li, L in enumerate(LEVELS):
    hue = HUE0 + li * 0.33
    spin = 1.0 + li * 0.25
    gfs = [const_gap(g) for g in L["gaps"]]
    if L["rule"] == "escape":
        found = find_run("escape", L["goal"], L["lo"], L["hi"], gfs, SEED * 1000 + li * 300, tries=150,
                         start_n=L["start"], spawn=L["spawn"], spin=spin, hue0=hue)
        seed, gi, _ = found
    else:
        seed, gi = SEED * 1000 + 900, 0
    res = run_ring(L["rule"], L["goal"], seed, gfs[gi], start_n=L["start"], spawn=L["spawn"], spin=spin,
                   hue0=hue, maxt=60, tail=2.6)
    print("level", li + 1, "seed", seed, "reach", round(res["reach"], 1), flush=True)
    runs.append(res)

surf, ctx = new_ctx()
enc = None if prev else Encoder("v4_video.mp4")
gf = 0
audio = []
offsets = []
stop = False
for li, (L, res) in enumerate(zip(LEVELS, runs)):
    sc = RingScene(ctx, res, L["rule"], L["goal"], seed=li + 1, ring_hue=HUE0 + li * 0.33)
    t0 = gf / FPS; offsets.append(t0)
    audio += sound_events(res["events"], t0, L["rule"], L["goal"])
    for f in range(sc.nframes()):
        gt = gf / FPS; lt = f / FPS
        clear(ctx)
        st = sc.draw(f, gt)
        # level dots
        for k in range(3):
            x = CX + (k - 1) * 70
            ctx.set_source_rgba(1, 1, 1, 0.95 if k <= li else 0.25)
            ctx.new_path(); ctx.arc(x, 120, 14 if k == li else 10, 0, 2 * math.pi); ctx.fill()
        text(ctx, L["l1"], 240, 76)
        text(ctx, L["l2"], 332, 76, (1, 0.92, 0.45))
        n = st["n_in"]
        text(ctx, f"{n}", CY - 440 - 70, 118 * st["pop"], hsv(HUE0 + li * 0.33 + n / 900, 0.35, 1))
        progress_bar(ctx, n / L["goal"], CY + 440 + 70, st["ring_rgb"], label=f"Goal {L['goal']}")
        if st["reached"]:
            a = min(1, st["since_goal"] / 0.25)
            ctx.set_source_rgba(0.02, 0.02, 0.05, 0.6 * a); ctx.rectangle(0, CY + 440 + 140, W, 220); ctx.fill()
            msg = f"{L['goal']}! IT BROKE!" if li < 2 else "1000! IT BROKE!"
            text(ctx, msg, CY + 440 + 225, 88 * pop_scale(st["since_goal"], 0.3, 0.4), (1, 0.88, 0.3), a)
            sub = f"Level {li + 2} is harder..." if li < 2 else "Which level was best?"
            text(ctx, sub, CY + 440 + 310, 46, (1, 1, 1), a, bold=False)
        else:
            fr = lt / res["reach"] if res["reach"] else n / L["goal"]
            if li == 0:
                hk = rehook(fr, [(0, "Wait for level 3..."), (0.6, "Level 3 gets crazy")])
            elif li == 1:
                hk = rehook(fr, [(0, "Harder than level 1"), (0.5, "Halfway there..."), (0.8, "Almost there...")])
            else:
                hk = rehook(fr, [(0, "Can it reach 1000?"), (0.5, "Keep watching..."), (0.85, "Almost there...")])
            text(ctx, hk, CY + 440 + 215, 52, (1, 1, 1), 0.9)
        if lt < 1.3:   # level banner
            a = 1 if lt < 0.95 else 1 - (lt - 0.95) / 0.35
            ctx.set_source_rgba(0.02, 0.02, 0.05, 0.6 * a); ctx.rectangle(0, CY - 120, W, 210); ctx.fill()
            text(ctx, f"LEVEL {li + 1}" if li < 2 else "FINAL LEVEL", CY + 28, 112, (1, 1, 1), a)
        if prev:
            for s in prev:
                if abs(float(s) - gt) < 0.5 / FPS:
                    surf.write_to_png(f"prev_v4_{s}.png")
            if gt > max(map(float, prev)):
                stop = True; break
        else:
            enc.write(surf)
        gf += 1
    if stop:
        break

dur = gf / FPS
print("duration", dur, "levels start", [round(o, 1) for o in offsets])
write_climax(offsets[2] + runs[2]["reach"], "WAIT FOR LEVEL 3", "it gets crazy")
if not prev:
    enc.close()
    bed = pad(bed_for(dur, 2.2), dur, 0)
    render_audio(audio, dur, "v4_audio.wav", bed=bed)
    mux("v4_video.mp4", "v4_audio.wav", os.environ.get("OUT", "out.mp4"))
