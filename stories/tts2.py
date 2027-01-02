# Narration: Adam/Liam blend, played back 1.3x (tempo+pitch up), word times from forced alignment.
import json, sys, re, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
from pocketsphinx import Decoder
ep = sys.argv[1]; SR = 24000; PLAY = 1.3
k = Kokoro('models/kokoro-v1.0.onnx', 'models/voices-v1.0.bin')
STYLE = .7 * k.get_voice_style('am_adam') + .3 * k.get_voice_style('am_liam')
lines = json.load(open(f'{ep}/script.json'))
dec = Decoder(samprate=16000, bestpath=False)
for _w, _ph in {'hummed': 'HH AH M D', 'priya': 'P R IY Y AH', 'waddled': 'W AA D AH L D', 'jiggled': 'JH IH G AH L D', 'otis': 'OW T IH S', 'chalkboard': 'CH AO K B AO R D'}.items():  # words missing from the aligner dictionary
    if dec.lookup_word(_w) is None: dec.add_word(_w, _ph, True)
def norm(w): return re.sub(r"[^a-z']", '', w.lower())
def syl(w):
    w = norm(w) or 'a'; return max(1, len(re.findall('[aeiouy]+', w)) - (1 if w.endswith('e') and len(w) > 3 else 0))
def align(y16, toks):
    words = [norm(t) for t in toks]
    if any(w and dec.lookup_word(w) is None for w in words): return None
    try:
        dec.set_align_text(' '.join(w for w in words if w)); dec.start_utt(); dec.process_raw((y16 * 32767).astype(np.int16).tobytes(), full_utt=True); dec.end_utt()
        segs = [s for s in dec.seg() if s.word not in ('<s>', '</s>', '<sil>') and not s.word.startswith('[')]
        if len(segs) != len([w for w in words if w]): return None
        return [s.start_frame / 100 for s in segs]
    except Exception as e:
        return None
audio = [np.zeros(int(SR * .25))]; t = .25; words = []; out = []; nal = 0
for i, l in enumerate(lines):
    if l.get('lead'): audio.append(np.zeros(int(SR * l['lead']))); t += l['lead']   # optional silence before a line (e.g. a spinning intro)
    a, sr = k.create(l['text'], voice=STYLE, speed=l.get('speed', 1.05), lang='en-us')
    a = librosa.resample(a, orig_sr=int(sr * PLAY), target_sr=SR)
    idx = np.where(np.abs(a) > .01)[0]; a = a[max(0, idx[0] - 120):idx[-1] + 360]
    dur = len(a) / SR; toks = l['text'].split()
    st = align(librosa.resample(a, orig_sr=SR, target_sr=16000), toks)
    if st is None:
        wts = [syl(w) + (1.2 if re.search(r'[.,?!]$', w) else 0) for w in toks]; acc = .03; st = []
        for wt in wts: st.append(acc); acc += (dur - .08) * wt / sum(wts)
    else: nal += 1
    for w, s in zip(toks, st): words.append({'w': w, 't': round(t + s, 3), 'line': i})
    out.append({'scene': l.get('scene', ''), 'start': round(t, 3), 'end': round(t + dur, 3), 'text': l['text']})
    gap = l.get('gap', .34) if i < len(lines) - 1 else 1.6
    audio += [a, np.zeros(int(SR * gap))]; t += dur + gap
sf.write(f'{ep}/voice.wav', np.concatenate(audio), SR)
json.dump({'lines': out, 'words': words, 'total': round(t, 3)}, open(f'{ep}/timing.json', 'w'), indent=1)
print('total', round(t, 2), 'aligned lines', nal, '/', len(lines))
