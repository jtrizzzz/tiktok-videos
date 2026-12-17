# Lighting + framing gate for episode stills.
# usage: python3 check_stills.py episodes/epN      (after: node render2.js episodes/epN --stills mid)
# Prints one line per still and a FAIL line for each problem; exits 1 if anything fails.
#
# Lighting (caption band ignored):
#   clip  > 0.05  blown-out white      mean > 0.80  too bright / washed out
#   p5    > 0.58  no real shadows, hazy  mean < 0.30  murky (unless the shot set c.autoExposure = false)
# Framing (the biggest face on screen is the subject; sizes are fractions of frame height):
#   face height > 0.26  too zoomed in      (allowed only if the shot sets c.closeup = true)
#   face height < 0.035 too far away       (allowed only if the shot sets c.wide = true)
#   face top < 0.05     head cut off / no headroom
#   face centre below 0.52  face sits under the caption
#   face centre x outside 0.12..0.88  subject pushed to the edge
#   any other face (height >= 0.04) partly outside the frame  -> person cut at the edge
#   no face visible at all -> NOTE only (fine for establishing shots, check by eye)
import sys, json, glob, os
import numpy as np
from PIL import Image

ep = sys.argv[1].rstrip('/'); sd = os.path.join(ep, 'stills')
FI = json.load(open(os.path.join(sd, 'frames.json'))) if os.path.exists(os.path.join(sd, 'frames.json')) else {}
files = sorted(glob.glob(os.path.join(sd, 'st_*.jpg')), key=lambda f: float(os.path.basename(f).split('_')[1]))
bad = 0
for f in files:
    name = os.path.basename(f); info = FI.get(name, {})
    a = np.asarray(Image.open(f).convert('L').resize((270, 480)), dtype=float) / 255
    m = np.ones_like(a, bool); m[int(.55 * 480):int(.69 * 480), :] = False; v = a[m]
    mean, clip, p5 = v.mean(), (v > .96).mean(), np.percentile(v, 5)
    fails = []
    if clip > .05: fails.append('blown-out highlights %.0f%%' % (clip * 100))
    if mean > .80: fails.append('too bright %.2f' % mean)
    if p5 > .58: fails.append('washed out, no shadows (p5 %.2f)' % p5)
    if mean < .30 and not info.get('night'): fails.append('too dark %.2f' % mean)
    ppl = info.get('people', [])
    if ppl:
        s = ppl[0]; cx = (s['x0'] + s['x1']) / 2; cy = (s['y0'] + s['y1']) / 2
        if s['h'] > .26 and not info.get('closeup'): fails.append('too zoomed in, face %.2f of frame' % s['h'])
        if s['h'] < .035 and not info.get('wide'): fails.append('too far away, face %.3f of frame' % s['h'])
        if s['y0'] < .05: fails.append('head cut off / no headroom')
        if cy > .52: fails.append('face under the caption (y %.2f)' % cy)
        if not .12 <= cx <= .88: fails.append('subject at the edge (x %.2f)' % cx)
        for o in ppl[1:]:
            if o['h'] >= .04 and (o['x0'] < 0 or o['x1'] > 1 or o['y0'] < 0):
                fails.append('a person is cut at the frame edge'); break
        frame = 'face %.3f at (%.2f, %.2f)' % (s['h'], cx, cy)
    else:
        frame = 'NOTE no face visible'
    print('%-36s mean %.2f clip %.3f p5 %.2f exp %s | %s%s' % (name[3:-4], mean, clip, p5, info.get('exposure', '?'), frame, '' if not fails else '  <-- FAIL: ' + '; '.join(fails)))
    bad += bool(fails)
print('CHECK_STILLS', 'PASS' if not bad else 'FAIL %d of %d stills' % (bad, len(files)))
sys.exit(1 if bad else 0)
