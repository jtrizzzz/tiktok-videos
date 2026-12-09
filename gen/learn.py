"""Learn from past YouTube Shorts and decide what to make next and when to post it.

Usage from the repo root:
  python3 gen/learn.py update metrics.json   merge Buffer metrics into perf.json
  python3 gen/learn.py slot                  print DUE_AT=... for this run's post time
  python3 gen/learn.py report                print the weekly summary for James
run.py imports pick_mode and pick_title from here.

metrics.json is a list of objects written by the scheduled task from Buffer list_posts:
  [{"id": "...", "video": "video_20261204_1710.mp4", "dueAt": "2026-12-04T17:11:07Z",
    "views": 0, "likes": 0, "comments": 0, "title": "..."}]
"""
import json, math, os, random, sys
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
STATE = os.path.join(ROOT, "state.json")
PERF = os.path.join(ROOT, "perf.json")
TRENDS = os.path.join(ROOT, "trends.json")
ET = ZoneInfo("America/New_York")

# "notes" was dropped: its only post got 4 views, likely a music match on the classical tune.
MODES = ["levels", "escape", "multiply", "rings"]
ALL_MODES = MODES + ["notes"]  # still listed in reports for old posts
NAMES = {"levels": "3-level loop", "notes": "bouncing ball notes", "escape": "escape the circle",
         "multiply": "every bounce more balls", "rings": "will the ball multiply rings"}
# Posting slots in New York time. The morning run picks from the first group,
# the afternoon run from the second, so there are always two posts a day.
# Evening slots after 6pm got 4 to 519 views against about 1,200 for daytime, so the
# afternoon run now posts in the early evening only. Old slots stay known for matching past posts.
SLOTS = {"am": ["08:00", "10:30", "12:30", "14:30"], "pm": ["16:30", "17:30"]}
ALL_SLOTS = SLOTS["am"] + SLOTS["pm"] + ["18:30", "20:30", "22:30"]
EXPLORE = 0.3       # share of picks that try something other than the current best
MIN_SAMPLES = 3     # each option is tried this many times before the data decides
MATURE_H = 24       # views are only compared once a post is at least a day old


def load(path, default):
    try:
        return json.load(open(path))
    except Exception:
        return default


def parse_iso(s):
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


def nearest_slot(dt):
    m = dt.astimezone(ET)
    mins = m.hour * 60 + m.minute
    def dist(s):
        h, mm = map(int, s.split(":"))
        return abs(h * 60 + mm - mins)
    return min(ALL_SLOTS, key=dist)


def video_time(name):
    # video_YYYYMMDD_HHMM.mp4 is stamped in UTC
    try:
        return datetime.strptime(name[6:19], "%Y%m%d_%H%M").replace(tzinfo=timezone.utc)
    except Exception:
        return None


def match_history(video, history):
    for h in history:
        if h.get("video") == video:
            return h
    vt = video_time(video)
    if not vt:
        return None
    best, bd = None, timedelta(minutes=8)
    for h in history:
        try:
            ht = datetime.strptime(h["time"], "%Y-%m-%d %H:%M")
        except Exception:
            continue
        for tz in (ET, timezone.utc):  # history time is container local, normally New York
            d = abs(ht.replace(tzinfo=tz) - vt)
            if d < bd:
                best, bd = h, d
    return best


def update(path):
    rows = load(path, [])
    state = load(STATE, {"history": []})
    perf = load(PERF, {"posts": {}})
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    for r in rows:
        p = perf["posts"].setdefault(r["id"], {})
        h = match_history(r.get("video", ""), state.get("history", [])) or {}
        due = r.get("dueAt") or p.get("due")
        p.update({k: v for k, v in {
            "video": r.get("video"), "due": due, "slot": nearest_slot(parse_iso(due)) if due else None,
            "mode": h.get("mode", p.get("mode")), "title": r.get("title") or h.get("title") or p.get("title"),
            "teaser": h.get("teaser", p.get("teaser")), "dur": h.get("dur", p.get("dur")),
            "views": r.get("views"), "likes": r.get("likes"), "comments": r.get("comments"),
            "metrics_at": now}.items() if v is not None})
    json.dump(perf, open(PERF, "w"), indent=1, ensure_ascii=False)
    print(f"perf.json now has {len(perf['posts'])} posts")


def mature(perf):
    cut = datetime.now(timezone.utc) - timedelta(hours=MATURE_H)
    return [p for p in perf.get("posts", {}).values()
            if p.get("due") and parse_iso(p["due"]) < cut and p.get("views") is not None]


def score(posts):
    # mean of log views, so one lucky video does not decide everything; likes break ties
    if not posts:
        return None
    return sum(math.log1p(p["views"]) + 0.02 * p.get("likes", 0) for p in posts) / len(posts)


def choose(options, key, perf, pending, rnd, avoid=None):
    """Explore until every option has MIN_SAMPLES tries, then mostly exploit the best scorer."""
    data = mature(perf)
    tried = {o: sum(1 for p in data if p.get(key) == o) + pending.count(o) for o in options}
    pool = [o for o in options if o != avoid] or options
    under = [o for o in pool if tried[o] < MIN_SAMPLES]
    if under:
        low = min(tried[o] for o in under)
        return rnd.choice([o for o in under if tried[o] == low]), "testing"
    if rnd.random() < EXPLORE:
        return rnd.choice(pool), "exploring"
    scores = {o: score([p for p in data if p.get(key) == o]) for o in pool}
    return max(pool, key=lambda o: scores[o] if scores[o] is not None else -1), "best so far"


def pending_modes(state, perf):
    # recent videos whose views are not counted yet still count as tries, so testing spreads out
    counted = {p.get("video") for p in mature(perf)}
    cut = datetime.now() - timedelta(hours=MATURE_H + 6)
    out = []
    for h in state.get("history", []):
        try:
            if datetime.strptime(h["time"], "%Y-%m-%d %H:%M") > cut and h.get("video") not in counted:
                out.append(h.get("mode"))
        except Exception:
            pass
    return out


def pick_mode(state, rnd):
    perf = load(PERF, {"posts": {}})
    last = state["history"][-1].get("mode") if state.get("history") else None
    mode, why = choose(MODES, "mode", perf, pending_modes(state, perf), rnd, avoid=last)
    print("mode", mode, "-", why, flush=True)
    return mode


def pick_title(mode, defaults, rnd):
    # titles found by the weekly trend check are mixed in with the built-in ones
    extra = load(TRENDS, {}).get("titles", {}).get(mode, [])
    pool = defaults + extra
    return rnd.choice(extra) if extra and rnd.random() < 0.5 else rnd.choice(pool)


def slot():
    now = datetime.now(ET)
    group = "am" if now.hour < 15 else "pm"
    perf = load(PERF, {"posts": {}})
    rnd = random.Random()
    soon = now + timedelta(minutes=20)

    def at(s):
        h, m = map(int, s.split(":"))
        return now.replace(hour=h, minute=m, second=0, microsecond=0)
    options = [s for s in SLOTS[group] if at(s) > soon]
    if not options:  # run started late, post as soon as allowed
        due = soon.replace(second=0, microsecond=0)
        print(f"SLOT=late\nDUE_AT={due.isoformat()}")
        return
    s, why = choose(options, "slot", perf, [], rnd)
    print(f"slot {s} - {why}", file=sys.stderr)
    print(f"SLOT={s}\nDUE_AT={at(s).isoformat()}")


def report():
    perf = load(PERF, {"posts": {}})
    data = mature(perf)
    week = [p for p in data if parse_iso(p["due"]) > datetime.now(timezone.utc) - timedelta(days=8)]
    if not week:
        print("No Shorts old enough to measure this week yet.")
        return
    best = max(week, key=lambda p: p["views"]); worst = min(week, key=lambda p: p["views"])
    tot = sum(p["views"] for p in week)
    print(f"This week {len(week)} Shorts, {tot} views total, {tot // len(week)} average")
    print(f"Best: {best.get("title") or "untitled"} - {NAMES.get(best.get('mode'), best.get('mode'))} - {best['views']} views")
    print(f"Worst: {worst.get("title") or "untitled"} - {NAMES.get(worst.get('mode'), worst.get('mode'))} - {worst['views']} views")

    def rank(key, labels):
        rows = []
        for o in labels:
            ps = [p for p in data if p.get(key) == o]
            if ps:
                rows.append((sum(p["views"] for p in ps) / len(ps), o, len(ps)))
        rows.sort(reverse=True)
        return ", ".join(f"{NAMES.get(o, o)} {avg:.0f} avg over {n}" for avg, o, n in rows)
    print("Types: " + rank("mode", ALL_MODES))
    print("Times: " + rank("slot", ALL_SLOTS))


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "update":
        update(sys.argv[2])
    elif cmd == "slot":
        slot()
    elif cmd == "report":
        report()
    else:
        sys.exit(__doc__)
