# Upbeat original score + sfx for v2 episodes, mixed under narration.
import json, sys, numpy as np, soundfile as sf
from scipy import signal
ep = sys.argv[1]; SR = 44100
T = json.load(open(f'{ep}/timing.json')); SG = json.load(open(f'{ep}/segments.json'))
dur = T['total']; N = int((dur + 1) * SR); t = np.arange(N) / SR
rng = np.random.default_rng(7)
def lp(x, fc, o=2): b, a = signal.butter(o, fc / (SR / 2)); return signal.lfilter(b, a, x)
def hp(x, fc, o=2): b, a = signal.butter(o, fc / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, lo, hi, o=2): b, a = signal.butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def place(buf, x, at, g=1.):
    i = int(at * SR); j = min(len(buf), i + len(x));
    if i < len(buf) and j > i: buf[i:j] += x[:j - i] * g
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def words(name): return [w['t'] for w in T['words'] if w['w'].lower().strip(".,?!") == name]
def shot(name): return [s for s in SG if s['shot'] == name][0]
def line_start(prefix): return [l for l in T['lines'] if l['text'].startswith(prefix)][0]['start']

# ---------- music: 116 bpm bouncy major groove ----------
BPM = 116; beat = 60 / BPM; bar = beat * 4
CFG = json.load(open(f'{ep}/sfx.json')) if __import__('os').path.exists(f'{ep}/sfx.json') else {}
t_dark = line_start(CFG['music_stop']) - .15 if CFG.get('music_stop') else dur + 1   # music stops (record scratch)
t_end_tension = T['lines'][-1]['start']
mus = np.zeros(N)
prog = [(60, [60, 64, 67]), (65, [65, 69, 72]), (67, [67, 71, 74]), (64, [64, 67, 71])]  # C F G Em
def pluck(f, d=.35, bright=1.):
    n = int(d * SR); a = np.arange(n) / SR
    x = (np.sin(2 * np.pi * f * a) + .5 * bright * np.sin(2 * np.pi * 2 * f * a) + .25 * bright * np.sin(2 * np.pi * 3 * f * a)) * np.exp(-a / (d * .3))
    return x * np.minimum(1, a / .004)
def marimba(f, d=.5):
    n = int(d * SR); a = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * a) + .3 * np.sin(2 * np.pi * 4 * f * a) * np.exp(-a / .03)) * np.exp(-a / .18) * np.minimum(1, a / .002)
melody = [72, 74, 76, 79, 76, 74, 72, 67, 69, 72, 74, 72, 76, 74, 72, 71]
k = 0; tt = 0.0; bi = 0
while tt < t_dark:
    root, ch = prog[bi % 4]
    for b in range(4):
        tb = tt + b * beat
        if tb >= t_dark: break
        place(mus, pluck(hz(root - 24), .3, .4), tb, .55)                 # bass on beat
        place(mus, pluck(hz(root - 12), .18, .3), tb + beat / 2, .3)       # off-beat bass
        for n in ch: place(mus, pluck(hz(n), .22, .6), tb + beat / 2, .09)  # chord stabs
        # hats
        hn = int(.05 * SR); hat = hp(rng.standard_normal(hn), 7000) * np.exp(-np.arange(hn) / SR / .012)
        place(mus, hat, tb, .08); place(mus, hat, tb + beat / 2, .05)
        if b in (1, 3):  # clap
            cn = int(.12 * SR); cl = bp(rng.standard_normal(cn), 900, 3000) * np.exp(-np.arange(cn) / SR / .03); place(mus, cl, tb, .18)
        # kick
        kn = int(.25 * SR); ka = np.arange(kn) / SR; kick = np.sin(2 * np.pi * (50 * ka + 60 * (1 - np.exp(-ka * 30)) / 30)) * np.exp(-ka / .12); place(mus, kick, tb, .45)
        # melody (8th notes, sparse)
        if bi >= 1:
            place(mus, marimba(hz(melody[k % 16])), tb, .16); k += 1
    tt += bar; bi += 1
mus *= np.clip(t / .4, 0, 1)
fade_out = np.clip((t_dark - t) / .08, 0, 1); mus *= fade_out
# tension pad after the question
pad = sum(np.sin(2 * np.pi * hz(m) * t + .3 * np.sin(2 * np.pi * .3 * t)) for m in (48, 51, 55, 58))
pad = lp(pad, 1200) * .05 * np.clip((t - t_dark) / 1.2, 0, 1) * (t > t_dark)
sub = np.sin(2 * np.pi * hz(36) * t) * .08 * np.clip((t - t_dark) / 2, 0, 1) * (t > t_dark)
mus += pad + sub
# ---------- tender mode (In this town): soft piano arpeggios and a warm pad, no scratch, no cut whooshes ----------
TENDER = CFG.get('music') == 'tender'
if TENDER:
    mus = np.zeros(N); bt = 60 / 74
    chords = [(57, [57, 60, 64, 69]), (53, [53, 57, 60, 65]), (48, [48, 52, 55, 60]), (55, [55, 59, 62, 67])]  # Am F C G
    def piano(f, d=2.2):
        n = int(d * SR); a = np.arange(n) / SR
        x = sum(np.sin(2 * np.pi * f * k * a) * (.6 ** (k - 1)) * np.exp(-a * (1.6 + k * .9)) for k in (1, 2, 3, 4))
        return x * np.minimum(1, a / .006)
    t_ret = line_start(CFG['music_return']) - .3 if CFG.get('music_return') else dur + 1
    def alive(x): return x < t_dark - .3 or x >= t_ret
    tt = 0.0; bi = 0; mel = [76, 74, 72, 71, 72, 74, 76, 79]
    while tt < dur:
        root, ch = chords[bi % 4]
        if alive(tt): place(mus, piano(hz(root - 12), 3.2), tt, .5)
        for k in range(8):
            tb = tt + k * bt / 2
            if tb < dur and alive(tb): place(mus, piano(hz(ch[[0, 1, 2, 3, 2, 1, 2, 3][k]] + 12), 1.6), tb, .16)
        if bi % 2 == 1 and alive(tt + bt * 2): place(mus, piano(hz(mel[bi % 8]), 2.5), tt + bt * 2, .2)
        tt += bt * 4; bi += 1
    padT = sum(np.sin(2 * np.pi * hz(m) * t + .4 * np.sin(2 * np.pi * .21 * t)) for m in (45, 52, 57, 60, 64))
    mus += lp(padT, 900) * .035 * np.clip(t / 2, 0, 1)
    mus = lp(mus, 5000)
    # gentle dip before the twist, then the piano comes back for the ending
    g = np.ones(N); g[(t > t_dark - .3) & (t < t_ret)] = .25; g = np.convolve(g, np.ones(int(.8 * SR)) / int(.8 * SR), 'same'); mus *= g

# ---------- sfx ----------
fx = np.zeros(N)
def ding(at, g=.5):
    for f, d, gg in ((hz(88), .5, 1), (hz(95), .6, .8)):
        n = int(d * SR); a = np.arange(n) / SR; x = (np.sin(2 * np.pi * f * a) + .3 * np.sin(2 * np.pi * 2.76 * f * a)) * np.exp(-a / .15)
        place(fx, x, at + (0 if gg == 1 else .07), g * gg)
def buzzer(at, g=.45):
    n = int(.55 * SR); a = np.arange(n) / SR; f = 220 * np.exp(-a * 1.2)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-a / .35); place(fx, lp(x, 1800), at, g)
def whoosh(at, d=.3, g=.12):
    n = int(d * SR); a = np.arange(n) / SR; x = rng.standard_normal(n)
    y = np.zeros(n); seg = n // 6
    for i in range(6): y[i * seg:(i + 1) * seg] = bp(x, 500 + i * 500, 1200 + i * 900)[i * seg:(i + 1) * seg]
    place(fx, y * np.sin(np.pi * a / d) ** 2, at, g)
def click(at, g=.3): n = int(.05 * SR); place(fx, hp(rng.standard_normal(n), 2000) * np.exp(-np.arange(n) / SR / .006), at, g)
def scratch(at, g=.4):
    n = int(.45 * SR); a = np.arange(n) / SR; f = 900 * (1 - a / .45) ** 2 + 120
    x = bp(rng.standard_normal(n), 300, 4000) * (.5 + .5 * np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR))) * np.exp(-a / .3); place(fx, x, at, g)
def ticks(t0, t1, g=.12):
    k = t0; dt = .09
    while k < t1: n = int(.03 * SR); place(fx, np.sin(2 * np.pi * 2400 * np.arange(n) / SR) * np.exp(-np.arange(n) / SR / .008), k, g); dt = max(.035, dt * .95); k += dt
def boing(at, g=.25):
    n = int(.5 * SR); a = np.arange(n) / SR; f = 180 + 260 * np.exp(-a * 6) * (1 + .3 * np.sin(2 * np.pi * 18 * a)); place(fx, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-a / .2), at, g)
def boom(at, g=.6):
    n = int(1.8 * SR); a = np.arange(n) / SR; place(fx, np.sin(2 * np.pi * (45 * a)) * np.exp(-a / .5) + lp(rng.standard_normal(n), 250) * np.exp(-a / .2) * .5, at, g)

def poof(at, g=.45):
    n = int(.32 * SR); a = np.arange(n) / SR; f = 300 + 1500 * (a / .32) ** .6
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-a / .09); nz = bp(rng.standard_normal(n), 1500, 7000) * np.exp(-a / .05)
    place(fx, (.7 * tone + .5 * nz) * np.minimum(1, a / .003), at, g)
for s in SG[1:]:
    if not TENDER: whoosh(s['start'] - .12)
# episode sound events from sfx.json:
#  {"type": "ding|buzzer|boing|click|scratch|boom|ticks|clicks", "word": "plus", "occ": "all" or index, "shot": "name", "offset": 0, "gain": 0.5}
#  word events fire at that word's time (limited to the shot's time range if "shot" is given);
#  shot-only events fire at shot start + offset; "ticks" and "clicks" fill the whole shot.
def chime(at, g=.3):
    for f, dl in ((hz(84), 0), (hz(91), .09), (hz(96), .18)):
        n = int(1.6 * SR); a = np.arange(n) / SR; place(fx, (np.sin(2 * np.pi * f * a) + .2 * np.sin(2 * np.pi * 2.01 * f * a)) * np.exp(-a / .5) * np.minimum(1, a / .004), at + dl, g * .6)
FX = {'chime': chime, 'poof': poof, 'ding': ding, 'buzzer': buzzer, 'boing': boing, 'click': click, 'scratch': scratch, 'boom': boom}
for e in CFG.get('events', []):
    s = shot(e['shot']) if e.get('shot') else None
    g = e.get('gain')
    if e['type'] == 'ticks': ticks(s['start'] + .1, s['end'] - .2); continue
    if e['type'] == 'clicks':
        for i in range(int((s['end'] - s['start']) / .8) + 1): click(s['start'] + i * .8, .35)
        continue
    if e.get('word'):
        ts = words(e['word'])
        if s: ts = [x for x in ts if s['start'] - .05 <= x < s['end'] + .1]
        occ = e.get('occ', 'all'); ts = ts if occ == 'all' else ts[occ:occ + 1]
    else: ts = [s['start']]
    for x in ts:
        at = x + e.get('offset', 0)
        FX[e['type']](at, g) if g is not None else FX[e['type']](at)
if t_dark < dur and not TENDER: scratch(t_dark)
if not TENDER: boom(T['lines'][-1]['end'] + .15, .5)

# ---------- voice & mix ----------
import librosa
v, vsr = sf.read(f'{ep}/voice.wav'); v = librosa.resample(v, orig_sr=vsr, target_sr=SR) if vsr != SR else v
v = hp(v, 90); v = v / np.max(np.abs(v)) * .9
# gentle presence boost
v = v + .25 * bp(v, 2500, 6000)
vo = np.zeros(N); vo[:min(N, len(v))] = v[:N]
env = np.convolve(np.abs(vo), np.ones(int(.1 * SR)) / int(.1 * SR), 'same'); duck = 1 - .45 * np.clip(env / .07, 0, 1)
mix = vo + mus * duck * (.55 if TENDER else .42) + fx * .5
mix = np.tanh(mix * 1.05) / np.tanh(1.05)
mix *= np.clip((dur + .4 - t) / .5, 0, 1)
sf.write(f'{ep}/mix.wav', np.stack([mix, mix], 1)[:int((dur + .2) * SR)], SR)
print('ok rms voice %.3f music %.3f fx %.3f' % (np.sqrt(np.mean(vo ** 2)), np.sqrt(np.mean((mus * duck * .42) ** 2)), np.sqrt(np.mean((fx * .5) ** 2))))
