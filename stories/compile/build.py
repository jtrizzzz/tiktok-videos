# Build a "What If... (Part N)" compilation from finished episodes.
# usage: python3 compile/build.py N      (run from stories/; reads compilations.json part N)
# Output: /home/claude/compwork/whatif_partN.mp4 (16:9 1920x1080, under 95 MB) and chapters.txt next to it.
# Each vertical story sits in the centre over a blurred copy of itself; the side panels show the series name,
# part number, story title, "Story i / n" and "Subscribe for Part N+1!".
import json, subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
PART = int(sys.argv[1]); C = json.load(open('compilations.json'))[f'part{PART}']; L = C['episodes']
WD = '/home/claude/compwork'; os.makedirs(WD, exist_ok=True)
F = f'{WD}/Fredoka-Bold.ttf'
if not os.path.exists(F): t = TTFont('node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff'); t.flavor = None; t.save(F)
W, H, FW = 1920, 1080, 608
def font(s): return ImageFont.truetype(F, s)
def wrap(d, text, f, maxw):
    lines, cur = [], ''
    for wd in text.split():
        t = (cur + ' ' + wd).strip()
        if d.textlength(t, font=f) <= maxw: cur = t
        else: lines.append(cur); cur = wd
    return lines + ([cur] if cur else [])
def outlined(d, xy, text, f, fill, sw=8): d.text(xy, text, font=f, fill=fill, anchor='mm', stroke_width=sw, stroke_fill='#1a1030')
def overlay(i, n, title, path):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); px = (W - FW) // 2; cxL = px // 2; cxR = W - px // 2
    outlined(d, (cxL, 250), 'WHAT IF...', font(112), '#ffd84a', 10); outlined(d, (cxL, 370), f'PART {PART}', font(78), '#ffffff')
    f = font(58); lines = wrap(d, title, f, px - 90); y = 560 - (len(lines) - 1) * 36
    for ln in lines: outlined(d, (cxL, y), ln, f, '#7dff7a', 7); y += 72
    outlined(d, (cxR, 300), 'STORY', font(70), '#ffffff'); outlined(d, (cxR, 420), f'{i} / {n}', font(120), '#ff9ad5', 10)
    outlined(d, (cxR, 700), 'SUBSCRIBE', font(70), '#ffd84a'); outlined(d, (cxR, 790), f'for Part {PART + 1}!', font(56), '#ffffff')
    im.save(path)
def dur(p): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))
segs, chap, t = [], [], 0.0; n = len(L)
for i, e in enumerate(L, 1):
    meta = json.load(open(f"episodes/{e['ep']}/meta.json"))
    full = ' '.join(''.join(ch for ch in meta['yt_title'] if ord(ch) < 0x2000).split()); short = full[8:] if full.lower().startswith('what if ') else full
    src = f"{WD}/src_{i:02d}.mp4"
    if not os.path.exists(src): subprocess.run(['curl', '-sfL', '-o', src, e['url']], check=True)
    ov = f'{WD}/ov_{i:02d}.png'; overlay(i, n, short, ov); seg = f'{WD}/seg_{i:02d}.mp4'
    vf = (f"[0:v]split=2[a][b];[a]scale={W}:-2,crop={W}:{H},boxblur=28:2,eq=brightness=-0.13:saturation=1.15[bg];"
          f"[b]scale={FW}:{H}[fg];[bg][fg]overlay=(W-w)/2:0[v1];[v1][1:v]overlay=0:0,format=yuv420p[v]")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-i', ov, '-filter_complex', vf, '-map', '[v]', '-map', '0:a', '-r', '30',
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', seg], check=True)
    segs.append(seg); chap.append(f"{int(t // 60)}:{int(t % 60):02d} {full}"); t += dur(seg); print('seg', i, full, flush=True)
open(f'{WD}/list.txt', 'w').write(''.join(f"file '{p}'\n" for p in segs))
joined = f'{WD}/joined.mp4'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{WD}/list.txt', '-c', 'copy', joined], check=True)
D = dur(joined); vb = int((93e6 * 8 / D - 128e3) / 1000)   # aim at ~93 MB so the file stays under GitHub's and Buffer's 100 MB limits
out = f'{WD}/whatif_part{PART}.mp4'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', joined, '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-b:v', f'{vb}k',
                '-maxrate', f'{int(vb * 1.8)}k', '-bufsize', f'{int(vb * 3.6)}k', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out], check=True)
open(f'{WD}/chapters.txt', 'w').write('\n'.join(chap) + '\n')
print('OUT', out, 'duration', round(dur(out), 1), 'MB', round(os.path.getsize(out) / 1e6, 1))
