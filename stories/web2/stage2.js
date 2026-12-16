import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { clamp, smooth, ease, lerp } from './kit2.js';

const EP = new URLSearchParams(location.search).get('ep');
const { SHOTS } = await import(`/${EP}/shots.js`);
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
  const g = grade.uniforms; g.vig.value = .16; g.grain.value = .012; g.fade.value = 0; g.flash.value = 0; g.sat.value = 1.22; g.contrast.value = 1.1; g.warm.value = 0;
  const I = makeInfo(seg);
  const ov = { counter: null, pops: [], speed: 0, flash: 0 };
  const c = { project: (x, y, z) => window.project(x, y, z), scene, camera, fx: { bloom, grade: g, renderer }, I, THREE, ov, cam: (keys, t, shake = 0) => camKeys(camera, keys, t, shake) };
  const update = SHOTS[shot](c);
  renderPass.scene = scene; renderPass.camera = camera;
  cur = { scene, camera, update, seg, ov };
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
  camera.lookAt(L[0] + n(4) * shake * .4, L[1] + n(5) * shake * .4, L[2]);
  if (a.roll || b.roll) camera.rotateZ(lerp(a.roll || 0, b.roll || 0, u));
  const fov = lerp(a.fov ?? 45, b.fov ?? 45, u); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
}

const fmt = v => (v < 0 ? '-' : '') + '$' + Math.abs(Math.round(v)).toLocaleString('en-US');
function stroked(txt, x, y, size, fill, sw = 18) {
  ctx2.font = `700 ${size}px Fredoka`; ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle'; ctx2.lineJoin = 'round';
  ctx2.lineWidth = sw; ctx2.strokeStyle = '#000'; ctx2.strokeText(txt, x, y); ctx2.fillStyle = fill; ctx2.fillText(txt, x, y);
}
function drawOverlay(ov, absT) {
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
  for (const p of ov.pops) {
    const a = p.age; if (a < 0 || a > 1.1) continue;
    const s = a < .12 ? lerp(.3, 1.15, a / .12) : a < .2 ? lerp(1.15, 1, (a - .12) / .08) : 1;
    const y = p.y * H - a * 130, al = a > .8 ? 1 - (a - .8) / .3 : 1;
    ctx2.save(); ctx2.globalAlpha = clamp(al); ctx2.translate(p.x * W, y); ctx2.scale(s, s); ctx2.rotate(p.rot || 0);
    stroked(p.text, 0, 0, p.size || 130, p.color || '#7dff7a', 18); ctx2.restore();
  }
}
function drawCaption(absT) {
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
const v3 = new THREE.Vector3();
window.project = (x, y, z) => { v3.set(x, y, z).project(cur.camera); return [(v3.x + 1) / 2, (1 - v3.y) / 2]; };
window.renderFrame = (lt, absT, q = .92) => {
  grade.uniforms.time.value = absT;
  const ov = cur.ov; ov.counter = null; ov.pops = []; ov.speed = 0; ov.flash = 0;
  cur.update(lt);
  grade.uniforms.flash.value = Math.max(grade.uniforms.flash.value * 0, ov.flash);
  composer.render(); ctx2.drawImage(glc, 0, 0); drawOverlay(ov, absT); drawCaption(absT);
  return out.toDataURL('image/jpeg', q);
};
window.camInfo = () => [cur.camera.position.toArray().map(v=>+v.toFixed(2)), cur.camera.fov];
window.stageReady = true;
