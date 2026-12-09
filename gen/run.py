"""Render one unique physics video.

Usage: python3 run.py
Writes out.mp4 and caption.txt in this folder and updates ../state.json.
Rotates through the four formats and randomizes everything else.
"""
import json, os, random, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
STATE = os.path.join(HERE, "..", "state.json")

MIN_LEN = 40.0  # seconds of raw simulation each format renders before it is condensed
# Final Short length. Views stalled near 1,200 on 43 to 76 second videos, so the slow middle is
# now sped up and the video ends soon after the payoff, aiming for about 25 seconds.
TARGET_LEN = 24.0   # main part, the 1.25 second cold open comes on top
SLOW_LEAD = 5.0     # seconds before the payoff that stay at normal speed
TAIL = 2.5          # seconds kept after the payoff
MAX_SPEED = 3.0
FINAL_MIN, FINAL_MAX = 15.0, 40.0
MODES = ["levels", "notes", "escape", "multiply", "rings"]
SONGS = ["mountain", "ode", "elise", "twinkle", "turca"]
TAGS = {
    "notes": "#fyp #satisfying #music #classical #oddlysatisfying",
    "escape": "#fyp #satisfying #challenge #physics #oddlysatisfying",
    "multiply": "#fyp #satisfying #oddlysatisfying #physics #asmr",
    "levels": "#fyp #satisfying #oddlysatisfying #physics #asmr",
    "rings": "#fyp #satisfying #oddlysatisfying #physics #asmr",
}

state = {"count": 0, "history": []}
if os.path.exists(STATE):
    state = json.load(open(STATE))

# Two posts a day. Stepping by 1 then 2 means back-to-back videos always differ,
# and each daily slot (afternoon and evening) still cycles through all four ideas.
# YouTube only now. Every other video is the new multiplier rings mode,
# the ones between cycle through the four older ideas.
n = state["count"]
# The video type is now learned from YouTube views (see learn.py): every type is tested
# a few times, then the best performer is picked most often while others still get tries.
sys.path.insert(0, HERE)
from learn import pick_mode, pick_title
seed = int(time.time()) % 100000
rnd = random.Random(seed)
mode = pick_mode(state, random.Random())
mode = os.environ.get("FORCE_MODE", mode)  # for testing only
env = dict(os.environ, SEED=str(seed), BGHUE=f"{rnd.random():.3f}", OUT="out.mp4")
params = {"mode": mode, "seed": seed, "bghue": env["BGHUE"]}

if mode == "notes":
    used = [h.get("song") for h in state["history"] if h.get("mode") == "notes"]
    choices = [s for s in SONGS if s not in used[-(len(SONGS) - 1):]] or SONGS
    env["SONG"] = params["song"] = rnd.choice(choices)
    cmd = ["python3", "v1_notes.py"]
elif mode == "escape":
    env["BALLS"] = params["balls"] = str(rnd.choice([3, 4, 4, 5]))
    env["RINGS"] = params["rings"] = str(rnd.choice([6, 7, 7, 8]))
    env["GAPW"] = params["gapw"] = "95" if env["RINGS"] == "8" else "100"
    env["SEED"] = str(seed % 997)
    cmd = ["python3", "v2_escape.py", "auto"]
elif mode == "multiply":
    env["CAP"] = params["cap"] = str(rnd.choice([500, 777, 1000, 1000]))
    cmd = ["python3", "v3_multiply.py"]
elif mode == "rings":
    cmd = ["python3", "v5_bowls.py"]
else:
    cmd = ["python3", "v4_loops.py"]

print("rendering", params, flush=True)
for attempt in range(4):
    r = subprocess.run(cmd, cwd=HERE, env=env)
    out = os.path.join(HERE, "out.mp4")
    if r.returncode == 0 and os.path.exists(out):
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                    "-of", "csv=p=0", out], capture_output=True, text=True).stdout or 0)
        print("video length", round(dur, 1), flush=True)
        if dur >= MIN_LEN or attempt == 3:
            break
    env["SEED"] = str(int(env["SEED"]) + 1)
else:
    sys.exit("render failed")

# Condense: speed up everything before the last few seconds of build-up, keep the payoff at
# normal speed, and cut the video shortly after it so viewers reach the end and replay.
CLIMAX0 = os.path.join(HERE, "climax.json")
if os.path.exists(CLIMAX0):
    cj = json.load(open(CLIMAX0))
    full = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                 "-of", "csv=p=0", out], capture_output=True, text=True).stdout)
    c = min(cj["t"], full)
    end = min(full, c + TAIL)
    s0 = max(0.0, c - SLOW_LEAD)
    slow = end - s0
    f = 1.0
    if end > TARGET_LEN and s0 > 0.5:
        f = min(MAX_SPEED, max(1.0, s0 / max(1.0, TARGET_LEN - slow)))
    a = f ** 0.5
    fc = (f"[0:v]trim=0:{s0:.3f},setpts=(PTS-STARTPTS)/{f:.4f}[v1];"
          f"[0:a]atrim=0:{s0:.3f},asetpts=PTS-STARTPTS,atempo={a:.4f},atempo={a:.4f}[a1];"
          f"[0:v]trim={s0:.3f}:{end:.3f},setpts=PTS-STARTPTS[v2];"
          f"[0:a]atrim={s0:.3f}:{end:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={max(0, slow - 0.6):.3f}:d=0.6[a2];"
          f"[v1][a1][v2][a2]concat=n=2:v=1:a=1[vc][ac];[vc]fps=60[v]")
    if s0 <= 0.5:
        fc = (f"[0:v]trim=0:{end:.3f},setpts=PTS-STARTPTS,fps=60[v];"
              f"[0:a]atrim=0:{end:.3f},asetpts=PTS-STARTPTS[ac]")
    tmp = out + ".cond.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", out, "-filter_complex", fc,
                    "-map", "[v]", "-map", "[ac]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "17",
                    "-tune", "animation", "-r", "60", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
                    "-ar", "44100", "-movflags", "+faststart", tmp], check=True)
    os.replace(tmp, out)
    cj["t"] = (s0 / f + (c - s0)) if s0 > 0.5 else c
    json.dump(cj, open(CLIMAX0, "w"))
    params["speed"] = round(f, 2)
    print(f"condensed {full:.1f}s to {cj['t'] + TAIL:.1f}s, intro sped up {f:.2f}x", flush=True)

def probe(path):
    o = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                        "stream=width,height,r_frame_rate:format=duration", "-of", "default=nw=1", path],
                       capture_output=True, text=True).stdout
    d = dict(l.split("=", 1) for l in o.split())
    n, m = d["r_frame_rate"].split("/")
    return int(d["width"]), int(d["height"]), float(n) / float(m), float(d["duration"])

# Cold open: show the payoff for about a second first, with a "wait for it" line,
# so viewers know what they are waiting for and stay to the end. Spoilers are covered.
CLIMAX = os.path.join(HERE, "climax.json")
if os.path.exists(CLIMAX) and mode != "notes":
    # drums and bass that build up to the payoff, mixed under the physics sounds
    from beat import make_beat
    cj0 = json.load(open(CLIMAX))
    full = probe(out)[3]
    bw = os.path.join(HERE, "beat.wav")
    make_beat(full, cj0["t"], bw)
    tmp = out + ".beat.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", out, "-i", bw, "-filter_complex",
                    "[0:a][1:a]amix=inputs=2:weights=1 0.75:normalize=0,alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
                    "-movflags", "+faststart", tmp], check=True)
    os.replace(tmp, out); os.remove(bw)
    print("beat added, drop at", round(cj0["t"], 1), flush=True)
if os.path.exists(CLIMAX):
    cj = json.load(open(CLIMAX)); os.remove(CLIMAX)
    full = probe(out)[3]
    t0 = max(0.0, min(cj["t"] - 0.35, full - 1.3)); t1 = t0 + 1.25
    font = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    esc = lambda x: x.replace("\\", "\\\\").replace(":", "\\:").replace("'", "\u2019").replace("%", "\\%")
    vf = []
    if cj.get("cover"):
        y0, y1, ct = cj["cover"]
        vf.append(f"drawbox=x=0:y={int(y0)}:w=iw:h={int(y1 - y0)}:color=0x05050c@1.0:t=fill")
        vf.append(f"drawtext=fontfile={font}:text='{esc(ct)}':fontsize=110:fontcolor=0xffe14d:borderw=8:bordercolor=black"
                  f":x=(w-text_w)/2:y={int((y0 + y1) / 2)}-text_h/2")
    vf.append(f"drawbox=x=0:y=120:w=iw:h={int(cj.get('top_h', 310))}:color=0x05050c@1.0:t=fill")
    vf.append(f"drawtext=fontfile={font}:text='{esc(cj['label'])}':fontsize={min(104, int(1400 / len(cj['label'])))}:fontcolor=white:borderw=8:bordercolor=black"
              f":x=(w-text_w)/2:y=170")
    if cj.get("sub"):
        vf.append(f"drawtext=fontfile={font}:text='{esc(cj['sub'])}':fontsize=54:fontcolor=0xffe14d:borderw=5:bordercolor=black"
                  f":x=(w-text_w)/2:y=312")
    # teaser is a separate seeked input, so ffmpeg never has to buffer the whole video in memory
    fc = (f"[0:v]setpts=PTS-STARTPTS,{','.join(vf)},fade=t=out:st={t1 - t0 - 0.08:.3f}:d=0.08:color=white[tv];"
          f"[0:a]asetpts=PTS-STARTPTS,afade=t=out:st={t1 - t0 - 0.1:.3f}:d=0.1[ta];"
          f"[1:v]setpts=PTS-STARTPTS[mv];[1:a]asetpts=PTS-STARTPTS[ma];"
          f"[tv][ta][mv][ma]concat=n=2:v=1:a=1[v][a]")
    tmp = out + ".teaser.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t0:.3f}", "-t", f"{t1 - t0:.3f}", "-i", out,
                    "-i", out, "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-tune", "animation", "-r", "60",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-movflags", "+faststart", tmp],
                   check=True)
    os.replace(tmp, out)
    params["teaser"] = cj["label"]
    print("cold open added:", cj["label"], f"from {t0:.1f}s", flush=True)

# Hard quality gate: 1080x1920, at least 60 fps, between FINAL_MIN and FINAL_MAX seconds.
w, h, fps, dur = probe(out)
if dur < FINAL_MIN:
    # hold the final frame and let the audio ring out so the video is never under the minimum
    hold = FINAL_MIN - dur + 1.0
    tmp = out + ".pad.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", out,
                    "-vf", f"tpad=stop_mode=clone:stop_duration={hold:.2f}", "-af", f"apad=pad_dur={hold:.2f}",
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-r", "60", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-b:a", "192k", tmp], check=True)
    os.replace(tmp, out)
    w, h, fps, dur = probe(out)
    print("padded to", round(dur, 1), flush=True)
if (w, h) != (1080, 1920) or fps < 59.9 or not FINAL_MIN <= dur <= FINAL_MAX:
    sys.exit(f"quality gate failed: {w}x{h} {fps:.1f}fps {dur:.1f}s")
print(f"quality ok: {w}x{h} {fps:.0f}fps {dur:.1f}s", flush=True)
params["dur"] = round(dur, 1)

open(os.path.join(HERE, "caption.txt"), "w").write(TAGS[mode])

# YouTube Shorts title and description
if mode == "notes":
    title = pick_title(mode, ["Can You Guess the Song? \U0001F3B5", "Every Bounce Plays the Next Note \U0001F3B6",
                        "Guess the Song From the Bounces \U0001F3B5"], rnd)
elif mode == "escape":
    b, r = params["balls"], params["rings"]
    title = pick_title(mode, [f"Can {b} Balls Escape {r} Rings? \U0001F534", f"{b} Balls vs {r} Rings, Who Escapes First? \U0001F3C6",
                        f"Which Ball Escapes {r} Rings First? \U0001F440"], rnd)
elif mode == "multiply":
    title = pick_title(mode, [f"Every Bounce Adds a Ball Until {params['cap']} \U0001F92F", f"1 Ball Becomes {params['cap']} \U0001F92F",
                        "Every Bounce Makes More Balls \U0001F92F"], rnd)
elif mode == "rings":
    title = pick_title(mode, ["Will The Ball Multiply? \U0001F92F", "1 Ball, 5 Rings, How Many at the End? \U0001F92F",
                        "Guess How Many Balls at the End \U0001F440", "Every Orb Multiplies the Ball \U0001F92F"], rnd)
else:
    title = pick_title(mode, ["3 Levels of Satisfying Loops \U0001F300", "Oddly Satisfying 3-Level Loop \U0001F300",
                        "Watch Until the Last Level \U0001F300"], rnd)
yt_tags = "#shorts " + " ".join(t for t in TAGS[mode].split() if t != "#fyp")
open(os.path.join(HERE, "title.txt"), "w", encoding="utf-8").write(title)
open(os.path.join(HERE, "yt_caption.txt"), "w").write(yt_tags)
state["count"] += 1
params["time"] = time.strftime("%Y-%m-%d %H:%M")
params["title"] = title
if os.environ.get("VIDEO_NAME"):
    params["video"] = os.environ["VIDEO_NAME"]
state["history"] = (state["history"] + [params])[-40:]
json.dump(state, open(STATE, "w"), indent=1)
print("done", params)
