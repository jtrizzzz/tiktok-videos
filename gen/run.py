"""Render one unique physics video.

Usage: python3 run.py
Writes out.mp4 and caption.txt in this folder and updates ../state.json.
Rotates through the four formats and randomizes everything else.
"""
import json, os, random, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
STATE = os.path.join(HERE, "..", "state.json")

MIN_LEN = 60.0  # seconds, every video must be at least this long
MODES = ["levels", "notes", "escape", "multiply"]
SONGS = ["mountain", "ode", "elise", "twinkle", "turca"]
TAGS = {
    "notes": "#fyp #satisfying #music #classical #oddlysatisfying",
    "escape": "#fyp #satisfying #challenge #physics #oddlysatisfying",
    "multiply": "#fyp #satisfying #oddlysatisfying #physics #asmr",
    "levels": "#fyp #satisfying #oddlysatisfying #physics #asmr",
}

state = {"count": 0, "history": []}
if os.path.exists(STATE):
    state = json.load(open(STATE))

# Two posts a day. Stepping by 1 then 2 means back-to-back videos always differ,
# and each daily slot (afternoon and evening) still cycles through all four ideas.
n = state["count"]
mode = MODES[(n + n // 2) % len(MODES)]
if state["history"] and state["history"][-1].get("mode") == mode:
    mode = MODES[(MODES.index(mode) + 1) % len(MODES)]
seed = int(time.time()) % 100000
rnd = random.Random(seed)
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
    env["GAPW"] = params["gapw"] = "80" if env["RINGS"] == "8" else "85"
    env["SEED"] = str(seed % 997)
    cmd = ["python3", "v2_escape.py", "auto"]
elif mode == "multiply":
    env["CAP"] = params["cap"] = str(rnd.choice([500, 777, 1000, 1000]))
    cmd = ["python3", "v3_multiply.py"]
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

def probe(path):
    o = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                        "stream=width,height,r_frame_rate:format=duration", "-of", "default=nw=1", path],
                       capture_output=True, text=True).stdout
    d = dict(l.split("=", 1) for l in o.split())
    n, m = d["r_frame_rate"].split("/")
    return int(d["width"]), int(d["height"]), float(n) / float(m), float(d["duration"])

# Hard quality gate: 1080x1920, at least 60 fps, at least 60 seconds.
w, h, fps, dur = probe(out)
if dur < MIN_LEN:
    # hold the final frame and let the audio ring out so the video is never under the minimum
    hold = MIN_LEN - dur + 1.0
    tmp = out + ".pad.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", out,
                    "-vf", f"tpad=stop_mode=clone:stop_duration={hold:.2f}", "-af", f"apad=pad_dur={hold:.2f}",
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-r", "60", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-b:a", "192k", tmp], check=True)
    os.replace(tmp, out)
    w, h, fps, dur = probe(out)
    print("padded to", round(dur, 1), flush=True)
if (w, h) != (1080, 1920) or fps < 59.9 or dur < MIN_LEN:
    sys.exit(f"quality gate failed: {w}x{h} {fps:.1f}fps {dur:.1f}s")
print(f"quality ok: {w}x{h} {fps:.0f}fps {dur:.1f}s", flush=True)
params["dur"] = round(dur, 1)

open(os.path.join(HERE, "caption.txt"), "w").write(TAGS[mode])

# YouTube Shorts title and description
if mode == "notes":
    title = rnd.choice(["Can You Guess the Song? \U0001F3B5", "Every Bounce Plays the Next Note \U0001F3B6",
                        "Guess the Song From the Bounces \U0001F3B5"])
elif mode == "escape":
    b, r = params["balls"], params["rings"]
    title = rnd.choice([f"Can {b} Balls Escape {r} Rings? \U0001F534", f"{b} Balls vs {r} Rings, Who Escapes First? \U0001F3C6",
                        f"Which Ball Escapes {r} Rings First? \U0001F440"])
elif mode == "multiply":
    title = rnd.choice([f"Every Bounce Adds a Ball Until {params['cap']} \U0001F92F", f"1 Ball Becomes {params['cap']} \U0001F92F",
                        "Every Bounce Makes More Balls \U0001F92F"])
else:
    title = rnd.choice(["3 Levels of Satisfying Loops \U0001F300", "Oddly Satisfying 3-Level Loop \U0001F300",
                        "Watch Until the Last Level \U0001F300"])
yt_tags = "#shorts " + " ".join(t for t in TAGS[mode].split() if t != "#fyp")
open(os.path.join(HERE, "title.txt"), "w", encoding="utf-8").write(title)
open(os.path.join(HERE, "yt_caption.txt"), "w").write(yt_tags)
state["count"] += 1
params["time"] = time.strftime("%Y-%m-%d %H:%M")
state["history"] = (state["history"] + [params])[-40:]
json.dump(state, open(STATE, "w"), indent=1)
print("done", params)
