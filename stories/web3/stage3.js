// 2D illustrated stage for the history niche ("When will you be born this time?").
// Same window API as web2/stage2.js so render2.js can drive it with --stage web3.
// A shot module exports SHOTS: name(c) -> (t) => draw. c.ctx is a 1080x1920 2D context; c.view(x, y, zoom) sets a camera.
import { clamp, smooth, lerp } from './draw.js';

const EP = new URLSearchParams(location.search).get('ep');
const { SHOTS } = await import(`/${EP}/shots.js`);
const W = 1080, H = 1920;
const out = document.getElementById('out'); out.width = W; out.height = H;
const ctx = out.getContext('2d');
let cur = null, words = [], lineEnds = [];
const GOLD = new Set();
window.setWords = (w, le, red = [], green = []) => { words = w; lineEnds = le; [...red, ...green].forEach(x => GOLD.add(x)); };

function makeInfo(seg) {
  const ws = seg.words.map(w => ({ w: w.w.toLowerCase().replace(/[^a-z0-9']/g, ''), t: w.t - seg.start }));
  return { dur: seg.end - seg.start, words: ws, lineStart: seg.lineStart - seg.start, lineEnd: seg.lineEnd - seg.start,
    word(text, n = 0) { const m = ws.filter(w => w.w === text); return m.length ? m[Math.min(n, m.length - 1)].t : null; } };
}
window.setupShot = async (set, shot, seg) => {
  await document.fonts.ready;
  const I = makeInfo(seg);
  const c = { ctx, W, H, I, seg, caption: true, fade: 0, vig: .32, grain: .05,
    // camera: world units are canvas pixels of a 1080x1920 painting; zoom > 1 pushes in on (x, y)
    view(x = W / 2, y = H / 2, z = 1, rot = 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(W / 2, H / 2); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-x, -y); },
    screen() { ctx.setTransform(1, 0, 0, 1, 0, 0); } };
  const draw = SHOTS[shot](c);
  cur = { c, draw, seg };
  return true;
};
// paper grain, computed once
const grainC = document.createElement('canvas'); grainC.width = 540; grainC.height = 960;
{ const g = grainC.getContext('2d'), d = g.createImageData(540, 960); let s = 12345; for (let i = 0; i < d.data.length; i += 4) { s = (s * 1103515245 + 12345) & 0x7fffffff; const v = (s >> 8) & 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }
function finish(c, absT) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (c.grain) { ctx.save(); ctx.globalAlpha = c.grain; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(grainC, 0, 0, W, H); ctx.restore(); }
  if (c.vig) { const g = ctx.createRadialGradient(W / 2, H * .45, H * .25, W / 2, H * .5, H * .78); g.addColorStop(0, 'rgba(20,10,8,0)'); g.addColorStop(1, `rgba(20,10,8,${c.vig})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (c.caption) drawCaption(absT);
  if (c.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${clamp(c.fade)})`; ctx.fillRect(0, 0, W, H); }
}
// serif captions: up to three words at a time, white with a dark outline, gold for key words
function drawCaption(absT) {
  let i = -1; for (let k = 0; k < words.length; k++) if (words[k].t <= absT) i = k;
  if (i < 0) return; const w = words[i]; if (absT > lineEnds[w.line] + .25) return;
  const line = words.filter(x => x.line === w.line); const j = line.indexOf(w); const g0 = Math.floor(j / 3) * 3; const grp = line.slice(g0, g0 + 3).filter(x => x.t <= absT);
  ctx.save(); ctx.translate(W / 2, H * .6); ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  let size = 88; const txt = grp.map(x => x.w).join(' '); ctx.font = `800 ${size}px Alegreya`; while (ctx.measureText(txt).width > W * .86) { size -= 4; ctx.font = `800 ${size}px Alegreya`; }
  const sp = ctx.measureText(' ').width; const tw = ctx.measureText(txt).width; let x = -tw / 2;
  for (const q of grp) { const key = q.w.toLowerCase().replace(/[^a-z0-9']/g, ''); const a = smooth(0, .07, absT - q.t); ctx.globalAlpha = a;
    ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5; ctx.lineWidth = 13; ctx.strokeStyle = '#1c120e'; ctx.textAlign = 'left'; ctx.strokeText(q.w, x, 0);
    ctx.shadowColor = 'transparent'; ctx.fillStyle = GOLD.has(key) ? '#ffcc3d' : '#ffffff'; ctx.fillText(q.w, x, 0); x += ctx.measureText(q.w).width + sp; }
  ctx.restore();
}
window.project = (x, y) => [x / W, y / H];
window.renderFrame = (lt, absT, q = .93) => {
  const c = cur.c; c.fade = 0; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
  cur.draw(lt); finish(c, absT); return out.toDataURL('image/jpeg', q);
};
window.frameInfo = () => ({ people: (cur.c.faces || []).slice(), exposure: 1, closeup: !!cur.c.closeup, wide: !!cur.c.wide, night: true });
window.camInfo = () => [[0, 0, 0], 0];
window.stageReady = true;
