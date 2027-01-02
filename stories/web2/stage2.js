import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { clamp, smooth, ease, lerp } from './kit2.js';

const EP = new URLSearchParams(location.search).get('ep');
const { SHOTS, CAPTION_MODE } = await import(`/${EP}/shots.js`);
const W = 1080, H = 1920;
const glc = document.getElementById('gl'), out = document.getElementById('out');
glc.width = W; glc.height = H; out.width = W; out.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
const envTex = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), .04).texture;
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt); composer.setPixelRatio(1); composer.setSize(W, H);
const renderPass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera()); composer.addPass(renderPass);
// HQ look: soft contact shadows (GTAO) and depth of field focused on what the camera looks at
const gtao = new GTAOPass(new THREE.Scene(), new THREE.PerspectiveCamera(), W, H); gtao.blendIntensity = .85; composer.addPass(gtao);
const bokeh = new BokehPass(new THREE.Scene(), new THREE.PerspectiveCamera(), { focus: 10, aperture: .0008, maxblur: .007 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .25, .45, 1.0); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, vig: { value: .16 }, grain: { value: .012 }, fade: { value: 0 }, flash: { value: 0 }, sat: { value: 1.14 }, contrast: { value: 1.03 }, warm: { value: .0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time,vig,grain,fade,flash,sat,contrast,warm; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+time*7.31)*43758.5453); }
  void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,sat); c=(c-.5)*contrast+.5;
    c.r+=warm*.04; c.b-=warm*.04;
    vec2 d=vUv-.5; d.x*=.75; c*=1.-vig*smoothstep(.25,.9,length(d)*1.25); c+=(h(vUv*vec2(1080.,1920.))-.5)*grain;
    c=mix(c,vec3(1.),flash); c*=1.-fade; gl_FragColor=vec4(clamp(c,0.,1.),1.); }`
});
composer.addPass(grade);
const ctx2 = out.getContext('2d');
let cur = null, words = [], lineEnds = [];
const RED = new Set(); const GREEN = new Set();
window.setWords = (w, le, red = [], green = []) => { words = w; lineEnds = le; red.forEach(x => RED.add(x)); green.forEach(x => GREEN.add(x)); };

window.setupShot = async (set, shot, seg) => {
  await document.fonts.ready;
  const scene = new THREE.Scene(); scene.environment = envTex; scene.background = new THREE.Color('#87cefa');
  const camera = new THREE.PerspectiveCamera(45, W / H, .1, 3000);
  bloom.strength = .25; bloom.radius = .45; bloom.threshold = 1.0; renderer.toneMappingExposure = .92;
  const g = grade.uniforms; g.vig.value = .16; g.grain.value = .012; g.fade.value = 0; g.flash.value = 0; g.sat.value = 1.18; g.contrast.value = 1.07; g.warm.value = .3; g.vig.value = .22;
  const I = makeInfo(seg);
  const ov = { counter: null, pops: [], speed: 0, flash: 0, bubbles: [] };
  const c = { project: (x, y, z) => window.project(x, y, z), scene, camera, fx: { bloom, grade: g, renderer }, I, THREE, ov, cam: (keys, t, shake = 0) => camKeys(camera, keys, t, shake) };
  const update = SHOTS[shot](c);
  // HQ lighting: less flat fill, stronger key, so shapes get real light and shade (auto-exposure rebalances brightness)
  if (c.hq !== false && c.relight !== false) scene.traverse(o => { if (o.isHemisphereLight) o.intensity *= .62; else if (o.isDirectionalLight && o.castShadow) { o.intensity *= 1.25; o.shadow.radius = 4; o.shadow.mapSize.set(4096, 4096); } });
  const hq = c.hq !== false; gtao.enabled = hq; bokeh.enabled = hq && c.dof !== false; gtao.scene = scene; gtao.camera = camera; bokeh.scene = scene; bokeh.camera = camera;
  gtao.updateGtaoMaterial({ radius: c.aoRadius ?? .9, distanceExponent: 1.4, thickness: 1.2, scale: 1.0, samples: 12 }); gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
  bokeh.uniforms.aperture.value = c.aperture ?? .0022; bokeh.uniforms.maxblur.value = c.maxblur ?? .011;
  renderPass.scene = scene; renderPass.camera = camera;
  cur = { scene, camera, update, seg, ov, c };
  cur.exposure = autoExpose(c);
  return true;
};

function makeInfo(seg) {
  const ws = seg.words.map(w => ({ w: w.w.toLowerCase().replace(/[^a-z0-9']/g, ''), t: w.t - seg.start }));
  return { dur: seg.end - seg.start, words: ws, lineStart: seg.lineStart - seg.start, lineEnd: seg.lineEnd - seg.start,
    word(text, n = 0) { const m = ws.filter(w => w.w === text); return m.length ? m[Math.min(n, m.length - 1)].t : null; },
    allWords(text) { return ws.filter(w => w.w === text).map(w => w.t); } };
}

function camKeys(camera, keys, t, shake) {
  let a = keys[0], b = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i].t && t <= keys[i + 1].t) { a = keys[i]; b = keys[i + 1]; break; }
  if (t < keys[0].t) a = b = keys[0]; if (t > keys[keys.length - 1].t) a = b = keys[keys.length - 1];
  const raw = a === b ? 0 : clamp((t - a.t) / (b.t - a.t));
  const u = b.e === 'lin' ? raw : b.e === 'out' ? 1 - Math.pow(1 - raw, 3) : ease(raw);
  const P = a.p.map((v, i) => lerp(v, b.p[i], u)), L = a.l.map((v, i) => lerp(v, b.l[i], u));
  const n = k => Math.sin(t * 1.9 + k) * .6 + Math.sin(t * 3.7 + k * 2.3) * .3 + Math.sin(t * 9.1 + k * 4.1) * .1;
  camera.position.set(P[0] + n(1) * shake, P[1] + n(2) * shake, P[2] + n(3) * shake);
  camera.lookAt(L[0] + n(4) * shake * .4, L[1] + n(5) * shake * .4, L[2]); camera.userData.target = L;
  if (a.roll || b.roll) camera.rotateZ(lerp(a.roll || 0, b.roll || 0, u));
  const fov = lerp(a.fov ?? 45, b.fov ?? 45, u); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
}

const fmt = v => (v < 0 ? '-' : '') + '$' + Math.abs(Math.round(v)).toLocaleString('en-US');
function stroked(txt, x, y, size, fill, sw = 18) {
  ctx2.font = `700 ${size}px Fredoka`; ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle'; ctx2.lineJoin = 'round';
  ctx2.lineWidth = sw; ctx2.strokeStyle = '#000'; ctx2.strokeText(txt, x, y); ctx2.fillStyle = fill; ctx2.fillText(txt, x, y);
}
function drawOverlay(ov, absT) {
  // floating dust motes or falling snow in front of the camera (In this town look); ov.dust = { n, snow, color, seed }
  if (ov.dust) { const D = ov.dust, n = D.n || 60; let s = (D.seed || 7) * 7919; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    ctx2.save(); ctx2.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const x0 = r(), y0 = r(), z = .35 + r() * .65, ph = r() * 6.28, sp = D.snow ? .05 + .06 * z : .006 + .01 * r();
      let x = x0 + (D.snow ? Math.sin(absT * .7 + ph) * .02 + absT * .01 : Math.sin(absT * .35 + ph) * .03), y = y0 + (D.snow ? absT * sp : -absT * sp + Math.sin(absT * .5 + ph * 2) * .01);
      x = ((x % 1) + 1) % 1; y = ((y % 1) + 1) % 1; const rad = (D.snow ? 4 + 9 * z : 2.5 + 7 * z * z) * (D.size || 1); const tw = D.snow ? 1 : .55 + .45 * Math.sin(absT * 1.7 + ph);
      const g = ctx2.createRadialGradient(x * W, y * H, 0, x * W, y * H, rad * 2.2); const col = D.color || (D.snow ? '255,255,255' : '255,228,180');
      g.addColorStop(0, `rgba(${col},${(D.snow ? .85 : .7) * tw * z})`); g.addColorStop(.45, `rgba(${col},${(D.snow ? .55 : .35) * tw * z})`); g.addColorStop(1, `rgba(${col},0)`);
      ctx2.fillStyle = g; ctx2.beginPath(); ctx2.arc(x * W, y * H, rad * 2.2, 0, 6.29); ctx2.fill(); }
    ctx2.restore(); }
  if (ov.speed > 0) {
    let s = Math.floor(absT * 20) * 7.13; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    ctx2.save(); ctx2.translate(W / 2, H / 2); ctx2.fillStyle = `rgba(255,255,255,${.75 * ov.speed})`;
    for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, r0 = 520 + r() * 260, r1 = 1300, wdt = .004 + r() * .01; ctx2.beginPath(); ctx2.moveTo(Math.cos(a - wdt) * r1, Math.sin(a - wdt) * r1); ctx2.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx2.lineTo(Math.cos(a + wdt) * r1, Math.sin(a + wdt) * r1); ctx2.fill(); }
    ctx2.restore();
  }
  if (ov.counter) {
    const { value, dir = 0, pop = 0, text = null } = ov.counter; const s = 1 + .25 * pop;
    ctx2.save(); ctx2.translate(W / 2, H * .13); ctx2.scale(s, s);
    const txt = text ?? fmt(value); ctx2.font = '700 104px Fredoka'; const tw = ctx2.measureText(txt).width;
    ctx2.fillStyle = 'rgba(20,16,40,.55)'; ctx2.beginPath(); ctx2.roundRect(-tw / 2 - 50, -78, tw + 100, 156, 78); ctx2.fill();
    stroked(txt, 0, 6, 104, dir > 0 ? '#7dff7a' : dir < 0 ? '#ff5a4f' : '#ffd84a', 16);
    ctx2.restore();
  }
  // speech bubbles: { text, x, y (tail tip, 0..1), age } - white rounded bubble, dark text, soft pop in
  for (const b of ov.bubbles || []) { if (b.age < 0) continue; const s = b.age < .18 ? lerp(.6, 1.04, b.age / .18) : b.age < .26 ? lerp(1.04, 1, (b.age - .18) / .08) : 1;
    ctx2.save(); ctx2.globalAlpha = smooth(0, .12, b.age); ctx2.font = `700 ${b.size || 64}px Fredoka`; const lines = b.text.split('\n'); const tw = Math.max(...lines.map(l => ctx2.measureText(l).width)); const lh = (b.size || 64) * 1.15;
    const bw = tw + 80, bh = lines.length * lh + 50; let cx = clamp(b.x * W, bw / 2 + 30, W - bw / 2 - 30); const ty = b.y * H, by = ty - 46 - bh;
    ctx2.translate(b.x * W, ty); ctx2.scale(s, s); ctx2.translate(-b.x * W, -ty);
    ctx2.shadowColor = 'rgba(40,20,30,.35)'; ctx2.shadowBlur = 24; ctx2.shadowOffsetY = 8; ctx2.fillStyle = '#fffdf7';
    ctx2.beginPath(); ctx2.roundRect(cx - bw / 2, by, bw, bh, 40); ctx2.fill();
    ctx2.beginPath(); const tx = clamp(b.x * W, cx - bw / 2 + 50, cx + bw / 2 - 50); ctx2.moveTo(tx - 26, by + bh - 2); ctx2.lineTo(b.x * W, ty); ctx2.lineTo(tx + 22, by + bh - 2); ctx2.fill();
    ctx2.shadowColor = 'transparent'; ctx2.fillStyle = '#2a1c24'; ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle';
    lines.forEach((l, i) => ctx2.fillText(l, cx, by + 25 + lh * (i + .5))); ctx2.restore(); }
  for (const p of ov.pops) {
    const a = p.age; if (a < 0 || a > 1.1) continue;
    const s = a < .12 ? lerp(.3, 1.15, a / .12) : a < .2 ? lerp(1.15, 1, (a - .12) / .08) : 1;
    const y = p.y * H - a * 130, al = a > .8 ? 1 - (a - .8) / .3 : 1;
    ctx2.save(); ctx2.globalAlpha = clamp(al); ctx2.translate(p.x * W, y); ctx2.scale(s, s); ctx2.rotate(p.rot || 0);
    stroked(p.text, 0, 0, p.size || 130, p.color || '#7dff7a', 18); ctx2.restore();
  }
}
function drawCaption(absT) {
  if (CAPTION_MODE === 'line') return drawLineCaption(absT);
  if (CAPTION_MODE === 'soft') return drawSoftCaption(absT);
  let i = -1; for (let k = 0; k < words.length; k++) if (words[k].t <= absT) i = k;
  if (i < 0) return; const w = words[i], next = words[i + 1];
  const end = next && next.line === w.line ? next.t : lineEnds[w.line] + .2; if (absT > end) return;
  const txt = w.w.replace(/[.,!?;:]+$/g, '').replace(/^[.,]+/, ''); const key = txt.toLowerCase().replace(/[^a-z0-9']/g, '');
  const age = absT - w.t, s = 1 + .18 * (1 - smooth(0, .08, age));
  ctx2.save(); ctx2.translate(W / 2, H * .62); ctx2.scale(s, s);
  let size = 128; ctx2.font = `700 ${size}px Fredoka`; while (ctx2.measureText(txt).width > W * .82) { size -= 6; ctx2.font = `700 ${size}px Fredoka`; }
  ctx2.shadowColor = 'rgba(0,0,0,.35)'; ctx2.shadowBlur = 16; ctx2.shadowOffsetY = 6;
  ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle'; ctx2.lineJoin = 'round'; ctx2.lineWidth = 22; ctx2.strokeStyle = '#000'; ctx2.strokeText(txt, 0, 0);
  ctx2.shadowColor = 'transparent'; ctx2.fillStyle = RED.has(key) ? '#ff5a4f' : GREEN.has(key) ? '#7dff7a' : '#d8ec32'; ctx2.fillText(txt, 0, 0);
  ctx2.restore();
}
// In this town captions: one word at a time, clean white with a dark outline, a soft fade in, no colors or bounce
function drawSoftCaption(absT) {
  let i = -1; for (let k = 0; k < words.length; k++) if (words[k].t <= absT) i = k;
  if (i < 0) return; const w = words[i], next = words[i + 1];
  const end = next && next.line === w.line ? next.t : lineEnds[w.line] + .25; if (absT > end) return;
  const txt = w.w.replace(/[.,!?;:"]+$/g, '').replace(/^["]+/, ''); const age = absT - w.t;
  ctx2.save(); ctx2.globalAlpha = smooth(0, .06, age); ctx2.translate(W / 2, H * .62);
  let size = 104; ctx2.font = `700 ${size}px Fredoka`; while (ctx2.measureText(txt).width > W * .8) { size -= 6; ctx2.font = `700 ${size}px Fredoka`; }
  ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle'; ctx2.lineJoin = 'round';
  ctx2.shadowColor = 'rgba(0,0,0,.45)'; ctx2.shadowBlur = 18; ctx2.shadowOffsetY = 4; ctx2.lineWidth = 14; ctx2.strokeStyle = '#1a1216'; ctx2.strokeText(txt, 0, 0);
  ctx2.shadowColor = 'transparent'; ctx2.fillStyle = '#ffffff'; ctx2.fillText(txt, 0, 0); ctx2.restore();
}
// whole-sentence captions (pet series): the full line appears at its start, wrapped to fit, emphasis words in gold
function drawLineCaption(absT) {
  let i = -1; for (let k = 0; k < words.length; k++) if (words[k].t <= absT) i = k;
  if (i < 0) return; const line = words[i].line; if (absT > lineEnds[line] + .25) return;
  const ws = words.filter(w => w.line === line); const t0 = ws[0].t, age = absT - t0, s = 1 + .12 * (1 - smooth(0, .1, age));
  let size = 92; const fit = () => { ctx2.font = `700 ${size}px Fredoka`; const rows = [[]]; let wd = 0; const sp = ctx2.measureText(' ').width;
    for (const w of ws) { const m = ctx2.measureText(w.w).width; if (rows[rows.length - 1].length && wd + sp + m > W * .84) { rows.push([]); wd = 0; } const r = rows[rows.length - 1]; wd += (r.length ? sp : 0) + m; r.push(w); } return rows; };
  let rows = fit(); while (rows.length > 2 && size > 60) { size -= 6; rows = fit(); }
  ctx2.save(); ctx2.translate(W / 2, H * .62); ctx2.scale(s, s); ctx2.textBaseline = 'middle'; ctx2.lineJoin = 'round'; ctx2.textAlign = 'left';
  const lh = size * 1.12, sp = ctx2.measureText(' ').width;
  rows.forEach((r, ri) => { const tw = r.reduce((a, w, j) => a + ctx2.measureText(w.w).width + (j ? sp : 0), 0); let x = -tw / 2; const y = (ri - (rows.length - 1) / 2) * lh;
    for (const w of r) { const key = w.w.toLowerCase().replace(/[^a-z0-9']/g, ''); ctx2.lineWidth = 16; ctx2.strokeStyle = '#141414'; ctx2.strokeText(w.w, x, y);
      ctx2.fillStyle = RED.has(key) ? '#ff6a5c' : GREEN.has(key) ? '#ffd23f' : '#ffffff'; ctx2.fillText(w.w, x, y); x += ctx2.measureText(w.w).width + sp; } });
  ctx2.restore();
}
const v3 = new THREE.Vector3();
window.project = (x, y, z) => { v3.set(x, y, z).project(cur.camera); return [(v3.x + 1) / 2, (1 - v3.y) / 2]; };
window.renderFrame = (lt, absT, q = .92) => {
  grade.uniforms.time.value = absT;
  const ov = cur.ov; ov.counter = null; ov.pops = []; ov.speed = 0; ov.flash = 0; ov.bubbles = [];
  cur.update(lt); setFocus();
  grade.uniforms.flash.value = Math.max(grade.uniforms.flash.value * 0, ov.flash);
  composer.render(); ctx2.drawImage(glc, 0, 0); drawOverlay(ov, absT); drawCaption(absT);
  return out.toDataURL('image/jpeg', q);
};
// ---------- auto exposure ----------
// Renders the shot at 25% and 75% of its length (no flash, no fade), measures the picture and lowers the
// exposure until highlights stop clipping and the image is not washed out; lifts murky shots a little.
// A shot opts out with c.autoExposure = false (e.g. a deliberately dark night scene).
const meas = document.createElement('canvas'); meas.width = 108; meas.height = 192; const mctx = meas.getContext('2d', { willReadFrequently: true });
function lumaStats() {
  mctx.drawImage(glc, 0, 0, 108, 192); const d = mctx.getImageData(0, 0, 108, 192).data; const L = [];
  for (let i = 0; i < d.length; i += 4) { const y = (i / 4 / 108) | 0; if (y > 192 * .55 && y < 192 * .69) continue; L.push((.299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]) / 255); }
  L.sort((a, b) => a - b); const n = L.length; let m = 0, clip = 0; for (const v of L) { m += v; if (v > .96) clip++; }
  return { mean: m / n, clip: clip / n, p5: L[(n * .05) | 0], p95: L[(n * .95) | 0] };
}
const _tv = new THREE.Vector3();
function setFocus() { const cam = cur.camera, T = cam.userData.target; if (!T) return; const d = cur.c.focusDist ?? cam.position.distanceTo(_tv.set(T[0], T[1], T[2])); bokeh.uniforms.focus.value = d; }
function renderAt(c, t) { const g = c.fx.grade; cur.ov.counter = null; cur.ov.pops = []; cur.ov.speed = 0; cur.ov.flash = 0; cur.ov.bubbles = []; cur.update(t); setFocus(); g.flash.value = 0; const f = g.fade.value; g.fade.value = 0; composer.render(); g.fade.value = f; return lumaStats(); }
function autoExpose(c) {
  if (c.autoExposure === false) return renderer.toneMappingExposure;
  let e = renderer.toneMappingExposure; const ts = [c.I.dur * .25, c.I.dur * .75];
  for (let k = 0; k < 6; k++) {
    renderer.toneMappingExposure = e; const S = ts.map(t => renderAt(c, t));
    const clip = Math.max(...S.map(s => s.clip)), mean = Math.max(...S.map(s => s.mean)), p5 = Math.max(...S.map(s => s.p5)), lo = Math.min(...S.map(s => s.mean));
    if (clip > .03 || mean > .74 || p5 > .52) e *= .88; else if (lo < .38 && e < 1.15) e *= 1.1; else break;
    if (e < .45) { e = .45; break; }
  }
  renderer.toneMappingExposure = e; return e;
}
// ---------- framing meter ----------
// For every visible character: projected face box (skull) in 0..1 frame units. Used by check_stills.py.
const corner = new THREE.Vector3();
window.frameInfo = () => {
  const out = []; if (!cur) return out; cur.scene.updateMatrixWorld(true);
  cur.scene.traverse(o => {
    if (!o.setFace || !o.userData || !o.userData.head) return; let vis = true; for (let q = o; q; q = q.parent) if (!q.visible) vis = false; if (!vis || o.scale.x < .05) return;
    const sk = o.userData.head.children[1]; if (!sk || !sk.geometry) return; sk.geometry.computeBoundingBox(); const bb = sk.geometry.boundingBox;
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9, behind = false;
    for (const X of [bb.min.x, bb.max.x]) for (const Y of [bb.min.y, bb.max.y]) for (const Z of [bb.min.z, bb.max.z]) { corner.set(X, Y, Z).applyMatrix4(sk.matrixWorld).project(cur.camera); if (corner.z > 1 || corner.z < -1) behind = true; const px = (corner.x + 1) / 2, py = (1 - corner.y) / 2; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
    if (behind) return; if (x1 < 0 || x0 > 1 || y1 < 0 || y0 > 1) return;
    out.push({ x0: +x0.toFixed(3), x1: +x1.toFixed(3), y0: +y0.toFixed(3), y1: +y1.toFixed(3), h: +(y1 - y0).toFixed(3) });
  });
  out.sort((a, b) => b.h - a.h);
  const c = cur.c; return { people: out, exposure: +renderer.toneMappingExposure.toFixed(3), closeup: !!c.closeup, wide: !!c.wide, night: c.autoExposure === false };
};
window.camInfo = () => [cur.camera.position.toArray().map(v=>+v.toFixed(2)), cur.camera.fov];
window.stageReady = true;
