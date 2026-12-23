// Episode 17: "Chalk Queen" — everything Ivy draws with chalk comes to life.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
import { house as house1 } from '/web/kit.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng, canvasTex, ease } = K;

// ---------- cast ----------
const KS = .78;
const MK = {
  ivy: () => K.person({ top: '#8e44ff', pants: '#283593', hair: 'ponytail', hairColor: '#5b3a1e', bowColor: '#ffeb3b', skin: K.SKIN.tan, lashes: true, shoes: '#ff6fb5', seed: .9 }),
  mom: () => K.person({ style: 'cardigan', top: '#ff8a65', inner: '#ffffff', pants: '#37474f', hair: 'bun', hairColor: '#5b3a1e', skin: K.SKIN.tan, lashes: true, shoes: '#bf360c', seed: 1.4 }),
  neigh: () => K.person({ style: 'cardigan', top: '#4db6ac', inner: '#ffffff', pants: '#455a64', hair: 'gray', hairColor: '#d0d0d0', skin: K.SKIN.brown, glasses: true, shoes: '#3e2723', seed: 2.4 }),
  teach: () => K.person({ style: 'suit', top: '#6d4c41', pants: '#3e2723', hair: 'gray', hairColor: '#cfcfcf', skin: K.SKIN.light, glasses: true, tie: '#1e88e5', shoes: '#212121', seed: 2.2 }),
  org: () => K.person({ style: 'cardigan', top: '#c62828', inner: '#ffffff', pants: '#263238', hair: 'curly', hairColor: '#1a1110', skin: K.SKIN.dark, lashes: true, shoes: '#111111', seed: 3.1 }),
};

// ---------- helpers ----------
const YEL = '#ffd84a', GRN = '#7dff7a', RED = '#ff8a80', BLU = '#8fd8ff', ORG = '#ffb74d', PNK = '#ff9ad5';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
const ivy = (c, x, y, z, ry = 0) => add(c, MK.ivy(), x, y, z, ry, KS);
const mom = (c, x, y, z, ry = 0) => add(c, MK.mom(), x, y, z, ry, 1.0);
const neigh = (c, x, y, z, ry = 0) => add(c, MK.neigh(), x, y, z, ry, 1.0);
const teach = (c, x, y, z, ry = 0) => add(c, MK.teach(), x, y, z, ry, 1.0);
const org = (c, x, y, z, ry = 0) => add(c, MK.org(), x, y, z, ry, 1.0);
const kid = (c, i, x, y, z, ry, s = KS) => add(c, S.CAST.kid(i), x, y, z, ry, s);
function popAt(c, text, color, world, t0, t, dx = 0, size = 130) { if (t < t0) return; const [x, y] = c.project(...world); c.ov.pops.push({ text, color, x: clamp(x + dx, .3, .7), y: clamp(y, .22, .5), age: t - t0, size }); }
function cam(c, t, p, l, fov = 42, push = .07, shake = 0) { const q = p.map((v, i) => v + (l[i] - v) * push); c.cam([{ t: 0, p, l, fov }, { t: c.I.dur, p: q, l: [l[0], l[1] + .1, l[2]], fov }], t, shake); }
function frame(c, t, pts, o = {}) {
  const az = o.az ?? 0, fov = o.fov ?? 40, fy = o.fy ?? .37, hy = o.hy ?? 4.4, m = o.margin ?? 1.9;
  let cx = 0, cz = 0; pts.forEach(p => { cx += p[0]; cz += p[1]; }); cx = cx / pts.length + (o.dx || 0); cz = cz / pts.length + (o.dz || 0);
  const rx = Math.cos(az), rz = -Math.sin(az), fx = Math.sin(az), fz = Math.cos(az); const tv = Math.tan(fov * Math.PI / 360), th = tv * .5625;
  let d = o.minD ?? 11.5; pts.forEach(p => { const lat = Math.abs((p[0] - cx) * rx + (p[1] - cz) * rz), dd = (p[0] - cx) * fx + (p[1] - cz) * fz; d = Math.max(d, (lat + m) / th + dd); });
  d = d * (o.zoom ?? 1); const ly = hy - (.5 - fy) * 2 * d * tv; const cy = ly + d * (o.tilt ?? .09);
  cam(c, t, [cx + fx * d, cy, cz + fz * d], [cx, ly, cz], fov, o.push ?? .05, o.shake || 0);
}
function setCounter(c, v, tp, t) { c.ov.counter = { value: v, dir: 1, pop: t > tp ? Math.max(0, 1 - (t - tp) / .2) : 0 }; }
function holdIn(p, obj, side = 'R', off = [0, -2.0, .2]) { const a = side === 'L' ? p.userData.armL : p.userData.armR; obj.position.set(...off); a.add(obj); return obj; }
function bill() { const b = K.sign('$5', 1.6, .8, { bg: '#81c784', color: '#1b5e20', size: 140, border: '#2e7d32' }); b.material.side = THREE.DoubleSide; return b; }
const lookUp = (p, a = .4) => { p.userData.head.rotation.x = -a; };
function sitDown(p, s, y = 0) { p.sit(); p.position.y = y - 1.52 * s; }
// kneel on the ground and draw in front: k 0..1 blend, t for the scribble motion
function crouch(p, k, t = 0) { const u = p.userData; u.hips.position.y = 2 - 1.0 * k; u.legL.rotation.x = u.legR.rotation.x = 1.25 * k; u.torso.rotation.x = .3 * k; u.head.rotation.x = -.2 * k;
  u.armR.rotation.x = -1.0 * k + Math.sin(t * 9) * .12 * k; u.armR.rotation.z = .15 * k + Math.sin(t * 6) * .1 * k; u.armL.rotation.x = -.5 * k; }
function sparks(c, seed = 1, color = '#fff3a0') { const sp = K.sparkles(44, color, seed); sp.visible = false; c.scene.add(sp);
  return (t, t0, pos, spread = 4) => { const a = t - t0; if (a < 0 || a > 1.0) { sp.visible = false; return; } sp.visible = true; sp.position.set(...pos); sp.burst(a + .03, spread); }; }
const pop01 = (t, t0, d = .35) => { const u = clamp((t - t0) / d); return u <= 0 ? 0 : u < 1 ? ease(u) * (1 + .25 * Math.sin(u * Math.PI)) : 1; };

// ---------- chalk ----------
// strokes: [color, [[x,y],...]] in 0..1 canvas units; drawn up to fraction p of total length
const circ = (cx, cy, rx, ry = rx, n = 36, a0 = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + i / n * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
const DRAW = {
  flower: () => [['#7ee07e', [[.5, .95], [.5, .5]]], ['#7ee07e', [[.5, .78], [.36, .68], [.5, .72]]], ['#7ee07e', [[.5, .72], [.64, .62], [.5, .66]]],
    ...[0, 1, 2, 3, 4, 5].map(i => ['#ff8fc8', circ(.5 + Math.cos(i * 1.047) * .14, .33 + Math.sin(i * 1.047) * .14, .09)]), ['#ffe066', circ(.5, .33, .07)]],
  balloon: () => [['#ff5a5a', circ(.5, .34, .22, .27)], ['#ff5a5a', [[.47, .62], [.53, .62], [.5, .6]]], ['#ffffff', [[.5, .62], [.46, .7], [.54, .78], [.46, .86], [.52, .95]]]],
  cone: () => [['#e0a860', [[.3, .42], [.5, .95], [.7, .42], [.3, .42]]], ['#e0a860', [[.38, .55], [.6, .55]]], ['#e0a860', [[.43, .7], [.56, .7]]], ['#ff9ad5', circ(.5, .32, .21, .17)]],
  doodles: () => [['#ffffff', Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .07 : .16; return [.2 + Math.cos(a) * r, .5 + Math.sin(a) * r]; })],
    ['#ffe066', Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 5, r = .015 + i / 40 * .13; return [.52 + Math.cos(a) * r, .5 + Math.sin(a) * r]; })],
    ['#8fd8ff', circ(.82, .5, .13)], ['#8fd8ff', [[.77, .46], [.77, .47]]], ['#8fd8ff', [[.87, .46], [.87, .47]]], ['#8fd8ff', circ(.82, .5, .07, .06, 12, .3).slice(0, 6)]],
  cloud: () => [['#ffffff', [...circ(.3, .42, .12, .11, 14, Math.PI * .5).slice(0, 10), ...circ(.47, .3, .16, .14, 14, Math.PI).slice(0, 10), ...circ(.67, .38, .13, .12, 14, Math.PI * 1.25).slice(0, 10), [.78, .5], [.22, .5], [.2, .44]]],
    ...[[.3, .6], [.45, .64], [.6, .6], [.72, .66], [.38, .78], [.55, .8], [.68, .82]].map(([x, y]) => ['#8fd8ff', [[x, y], [x - .03, y + .08]]])],
  presents: () => [['#ff6b6b', rect(.06, .45, .38, .9)], ['#ffe066', [[.22, .45], [.22, .9]]], ['#ffe066', [[.06, .67], [.38, .67]]], ['#ffe066', [...circ(.18, .4, .05), ...circ(.26, .4, .05)]],
    ['#6bd8ff', rect(.4, .3, .68, .9)], ['#ffffff', [[.54, .3], [.54, .9]]], ['#ffffff', [[.4, .58], [.68, .58]]], ['#ffffff', [...circ(.5, .25, .05), ...circ(.58, .25, .05)]],
    ['#9bff6b', rect(.7, .55, .95, .9)], ['#ff8fc8', [[.825, .55], [.825, .9]]], ['#ff8fc8', [[.7, .72], [.95, .72]]], ['#ff8fc8', [...circ(.79, .5, .04), ...circ(.86, .5, .04)]]],
};
function chalk(kind, W = 512) {
  const strokes = DRAW[kind](); const lens = strokes.map(([, p]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0)); const tot = lens.reduce((a, b) => a + b, 0);
  const tex = canvasTex(W, W, () => { }); const cv = tex.userData?.canvas || tex.image; let last = -1;
  const set = p => { p = clamp(p); if (Math.abs(p - last) < .015 && p < 1) return; last = p; const x = cv.getContext('2d'); x.clearRect(0, 0, W, W); x.lineCap = x.lineJoin = 'round';
    let left = p * tot; for (let s = 0; s < strokes.length && left > 0; s++) { const [col, pts] = strokes[s]; x.strokeStyle = col; x.globalAlpha = .92; x.lineWidth = W * .028; x.beginPath(); x.moveTo(pts[0][0] * W, pts[0][1] * W);
      for (let i = 1; i < pts.length && left > 0; i++) { const a = pts[i - 1], b = pts[i]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const f = Math.min(1, left / Math.max(l, 1e-6)); x.lineTo((a[0] + (b[0] - a[0]) * f) * W, (a[1] + (b[1] - a[1]) * f) * W); left -= l; }
      x.stroke(); }
    // chalky grain: knock random specks out of the strokes
    x.globalCompositeOperation = 'destination-out'; const r = rng(7); for (let i = 0; i < 900; i++) { x.globalAlpha = .5; x.fillRect(r() * W, r() * W, 2 + r() * 3, 2 + r() * 3); } x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; tex.needsUpdate = true; };
  set(1); return { tex, set };
}
// a chalk drawing lying on the ground (or on a board when vertical)
function decal(c, kind, size, pos, o = {}) { const ch = chalk(kind); const m = new THREE.MeshStandardMaterial({ map: ch.tex, transparent: true, roughness: .95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  const d = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m); if (!o.vertical) d.rotation.x = -Math.PI / 2; d.rotation.z = o.rz || 0; d.position.set(...pos); d.receiveShadow = true; c.scene.add(d);
  d.userData.set = ch.set; d.userData.fade = k => { m.opacity = clamp(k); d.visible = k > .01; }; return d; }
function stick(col = '#ffffff') { const s = cyl(.13, .13, .75, mat(col, { rough: 1 }), 10); s.rotation.x = Math.PI / 2; s.castShadow = true; return s; }
function chalkBox(o = {}) { const g = new THREE.Group(); const wd = mat('#a1887f', { rough: .7, map: K.plankTex('#a1887f') });
  const b = box(2.2, 1.0, 1.3, wd, .08); b.position.y = .5; g.add(b);
  const lb = K.sign('CHALK', 1.6, .5, { bg: '#fff8e1', color: '#6a1b9a', size: 150, border: '#6a1b9a' }); lb.position.set(0, .52, .66); g.add(lb);
  const lid = new THREE.Group(); const lp = box(2.3, .16, 1.4, wd, .05); lp.position.set(0, .08, .7); lid.add(lp); lid.position.set(0, 1.0, -.7); g.add(lid);
  const sticks = ['#ffffff', '#ff8fc8', '#8fd8ff', '#ffe066', '#9bff6b'].map((col, i) => { const s = cyl(.13, .13, .9, mat(col, { rough: 1 }), 8); s.position.set(-.7 + i * .35, .85, 0); s.rotation.z = (i - 2) * .08; g.add(s); return s; });
  const lock = new THREE.Group(); const lb2 = box(.5, .45, .18, mat('#ffca28', { metal: .7, rough: .3 }), .06); lock.add(lb2); const sh = new THREE.Mesh(new THREE.TorusGeometry(.17, .05, 8, 16, Math.PI), mat('#cfd8dc', { metal: .8, rough: .3 })); sh.position.y = .22; lock.add(sh); lock.position.set(0, .95, .76); g.add(lock);
  lock.visible = !!o.lock; lid.rotation.x = o.open ? -1.9 : 0; sticks.forEach(s => s.visible = !!o.open);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.userData = { lid, lock, sticks }; return g; }
function flowerBig() { const g = new THREE.Group(); const st = cyl(.22, .3, 7, mat('#43a047'), 10); st.position.y = 3.5; g.add(st);
  for (const s of [-1, 1]) { const lf = sphere(.8, mat('#66bb6a'), 12); lf.scale.set(1.2, .25, .6); lf.position.set(s * .9, 2.8 + (s > 0 ? .8 : 0), 0); lf.rotation.z = s * .4; g.add(lf); }
  const head = new THREE.Group(); head.position.y = 7.4; g.add(head); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; const p = sphere(1.0, mat('#ff6fb5', { rough: .5 }), 14); p.scale.set(1, 1, .35); p.position.set(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0); head.add(p); }
  const ce = sphere(.85, mat('#ffd54f', { rough: .5 }), 16); ce.scale.z = .6; ce.position.z = .25; head.add(ce); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function iceCream(s = 1) { const g = new THREE.Group(); const cn = new THREE.Mesh(new THREE.ConeGeometry(.42 * s, 1.3 * s, 16), mat('#e0a860', { rough: .7 })); cn.rotation.x = Math.PI; cn.position.y = .65 * s; g.add(cn);
  const sc = sphere(.5 * s, mat('#ff8fc8', { rough: .45 }), 16); sc.position.y = 1.4 * s; g.add(sc); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function crown() { const g = new THREE.Group(); const gm = mat('#ffd54f', { metal: .6, rough: .3, emissive: '#7a5a00', ei: .3 }); const ring = cyl(.85, .85, .35, gm, 20, true); g.add(ring);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const sp = new THREE.Mesh(new THREE.ConeGeometry(.18, .45, 6), gm); sp.position.set(Math.cos(a) * .8, .38, Math.sin(a) * .8); g.add(sp); }
  const gem = sphere(.13, mat('#e91e63', { rough: .2 }), 10); gem.position.set(0, 0, .86); g.add(gem); return g; }
function wearCrown(p) { const cr = crown(); cr.position.set(0, 2.05, -.05); p.userData.head.add(cr); return cr; }
function present(col, rib, sz = [1.4, 1.2, 1.4]) { const g = new THREE.Group(); const b = box(...sz, mat(col, { rough: .5 }), .06); b.position.y = sz[1] / 2; g.add(b); const rm = mat(rib, { rough: .4 });
  const r1 = box(sz[0] + .04, sz[1] + .04, .24, rm); r1.position.y = sz[1] / 2; g.add(r1); const r2 = box(.24, sz[1] + .04, sz[2] + .04, rm); r2.position.y = sz[1] / 2; g.add(r2);
  for (const s of [-1, 1]) { const bw = sphere(.24, rm, 10); bw.scale.set(1.3, .7, .7); bw.position.set(s * .25, sz[1] + .12, 0); g.add(bw); } g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
const PCOL = [['#e53935', '#ffd54f'], ['#1e88e5', '#ffffff'], ['#43a047', '#e53935'], ['#8e24aa', '#ffd54f'], ['#fb8c00', '#ffffff'], ['#ec407a', '#ffffff'], ['#00acc1', '#ffd54f']];
function rainCloud(c, n = 260) { const g = new THREE.Group(); const cm = mat('#9fb0c4', { rough: 1 });
  [[0, 0, 0, 1.6], [1.6, -.2, .2, 1.3], [-1.6, -.2, .1, 1.3], [.8, .7, -.2, 1.3], [-.8, .6, .1, 1.2], [2.8, -.4, 0, .9], [-2.8, -.4, 0, .9]].forEach(([x, y, z, r]) => { const s = sphere(r, cm, 16); s.position.set(x, y, z); g.add(s); });
  c.scene.add(g); const rm = new THREE.MeshBasicMaterial({ color: '#a8d8ff', transparent: true, opacity: .75 }); const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.06, .8, .06), rm, n); im.frustumCulled = false; c.scene.add(im);
  const r = rng(3); const P = Array.from({ length: n }, () => [r() - .5, r() - .5, r()]); const M = new THREE.Matrix4();
  g.userData.rain = (t, on, w = 7, d = 4, H = 7) => { im.visible = on; if (!on) return; const p = g.position; for (let i = 0; i < n; i++) { const [a, b, ph] = P[i]; const y = p.y - 1 - ((t * 13 + ph * H) % H); M.makeTranslation(p.x + a * w * g.scale.x, y, p.z + b * d * g.scale.x); im.setMatrixAt(i, M); } im.instanceMatrix.needsUpdate = true; };
  return g; }
function skyAndLight(c, focus) { const { scene } = c; scene.add(K.skyDome('#3aa0ff', '#9ad7ff', '#d8f1ff', { clouds: 16 })); scene.add(K.mountains(14, 420)); const L = K.dayLook(scene, { focus, shadow: 42 }); scene.add(K.ground(1400, '#7bd35a')); return L; }

const DRY = -.1;
const dpos = (P, r = 2.3) => [P[0] + r, .07, P[2] - .8];
// kneel facing the camera and draw on the ground at the right-hand side
function crouchSide(p, t) { const u = p.userData; u.hips.position.y = 1.0; u.legL.rotation.x = u.legR.rotation.x = 1.25; u.torso.rotation.x = .15; u.torso.rotation.z = -.32; u.head.rotation.z = .15; u.head.rotation.x = -.35;
  u.armR.rotation.z = .95 + Math.sin(t * 9) * .12; u.armR.rotation.x = -.35 + Math.sin(t * 6) * .1; u.armL.rotation.z = -.3; }
function drawCam(c, t, P, D, o = {}) { const d = o.dist ?? 21, e = o.e ?? .96; const mx = (P[0] + D[0]) / 2, lz = P[2] - .6; cam(c, t, [mx, 1 + d * Math.sin(e), lz + d * Math.cos(e)], [mx, 1, lz], 40, .05); }
// ---------- sets ----------
// street of houses with a wide sidewalk at z 12 (chalk lives here)
const HX = [-30, -13, 4, 21], HZ = -10, HC = ['#ffd6a5', '#caffbf', '#9bf6ff', '#ffc6ff'], RC = ['#ef476f', '#118ab2', '#06d6a0', '#8338ec'];
const WZ = 12;
function street(c, o = {}) {
  const { scene } = c; const r = rng(12); skyAndLight(c, [4, 0, 4]);
  const H = HX.map((x, i) => { const h = house1({ color: HC[i], roof: RC[i], door: RC[(i + 1) % 4], w: 14, h: 7.5, trim: '#ffffff' }); h.userData.windows?.forEach(wd => { wd.material.emissiveIntensity = 0; wd.material.color.set('#a9dcff'); }); if (h.userData.porchLight) h.userData.porchLight.visible = false; h.position.set(x, 0, HZ); scene.add(h); return h; });
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(120, 5), mat('#8a8680', { rough: .95 })); walk.rotation.x = -Math.PI / 2; walk.position.set(0, .04, WZ); walk.receiveShadow = true; scene.add(walk);
  for (let i = -12; i <= 12; i++) { const j = box(.08, .02, 5, mat('#6f6b66')); j.position.set(i * 5, .05, WZ); scene.add(j); }
  HX.forEach(x => { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 13), mat('#e9e4da', { rough: .9 })); p.rotation.x = -Math.PI / 2; p.position.set(x, .04, 3); p.receiveShadow = true; scene.add(p); });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(120, 10), mat('#5f6368', { rough: .95 })); road.rotation.x = -Math.PI / 2; road.position.set(0, .03, WZ + 8.5); road.receiveShadow = true; scene.add(road);
  scene.add(K.grass({ cx: 0, cz: 2, r: 48, n: 46000, exclude: (x, z) => (z < -4.5 && z > -16.5 && HX.some(hx => Math.abs(x - hx) < 8)) || z > WZ - 2.7 || (z > -4.5 && z < 10 && HX.some(hx => Math.abs(x - hx) < 1.5)) || (o.noGrass && o.noGrass(x, z)) }));
  HX.forEach((x, i) => { if (!(o.noFlowers || []).includes(i)) scene.add(K.flowers({ x: x - 4.6, z: -3.4, w: 4, d: 1.1, n: 140, seed: i + 2 })); });
  for (let i = 0; i < 5; i++) { const t = K.roundTree(1.2 + r() * .3, ['#5cb85c', '#4caf50', '#7cc94a'][i % 3], r); t.position.set(-38 + i * 17, 0, -24); scene.add(t); }
  return { H };
}
// classroom with a lower chalkboard a kid can reach (board face at z -15.4, y 3..9)
const BZ = -15.38;
function classB(c) {
  const R = S.classroom(c, { board: ' ', board2: ' ' });
  c.scene.children.forEach(o => { if (o.isMesh && Math.abs(o.position.y - 8) < .01 && o.position.z < -15.5 && o.position.z > -15.8) o.visible = false; });
  const tx = canvasTex(1024, 384, (x, W, H) => { x.fillStyle = '#2e6b4a'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.92)'; x.font = '700 92px Fredoka'; x.textAlign = 'left'; x.fillText('MATH', 60, 110); x.font = '700 78px Fredoka'; x.fillText('12 + 8 = 20', 60, 220); });
  const bd = box(16, 6, .3, mat('#2e6b4a', { rough: .95, map: tx })); bd.position.set(0, 6, BZ - .15); c.scene.add(bd);
  const fr = box(16.8, 6.8, .2, mat('#8d6e63')); fr.position.set(0, 6, BZ - .35); c.scene.add(fr);
  const tray = box(16, .25, .6, mat('#8d6e63')); tray.position.set(0, 2.95, BZ + .15); c.scene.add(tray);
  return R; }
// desks: row 0 at z -2 (chairs at z .8), columns x -11, -3.6, 3.8, 11.2
const DX = [-11, -3.6, 3.8, 11.2], DZ = [-2, 5.5, 13];
function seatKid(c, p, col, row, s = KS) { add(c, p, DX[col], 0, DZ[row] + 2.6, Math.PI, s); return p; }
function seatPose(p, s = KS) { p.sit(); p.position.y = 2.05 - 1.52 * s; }
// kitchen with a big table (money count)
const TB = { w: 9, d: 5, top: 2.7 };
function kitchenB(c) { const r = S.kitchen(c);
  c.scene.children.forEach(o => { if (o.isMesh && o.position.y > 3.7 && o.position.y < 5.2 && Math.abs(o.position.z - .8) < 1.6 && Math.abs(o.position.x) < 3) o.visible = false; }); r.table.visible = false;
  const ceil = box(30, .4, 24, mat('#fffaf0', { rough: .9 })); ceil.position.set(0, 13.2, 0); ceil.castShadow = false; ceil.receiveShadow = false; c.scene.add(ceil);
  const tbl = new THREE.Group(); const top = box(TB.w, .3, TB.d, mat('#ffcc80', { rough: .5, map: K.plankTex('#ffcc80') }), .08); top.position.y = TB.top - .15; tbl.add(top);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(.35, TB.top - .3, .35, mat('#8d6e63')); l.position.set(x * (TB.w / 2 - .5), (TB.top - .3) / 2, z * (TB.d / 2 - .5)); tbl.add(l); }
  c.scene.add(tbl); return r; }
const Z_K = [-1.2, 0, -3.05], M_K = [-5.6, 0, -.6];
// town square at night: lit Christmas tree, toy drive table
const T = [0, 0, -22];
function xmasTree(c) {
  const g = new THREE.Group(); const gm = mat('#1f7a3a', { rough: .8 }); const r = rng(77);
  const tr = cyl(1.4, 1.9, 4, mat('#5d4037'), 12); tr.position.y = 2; g.add(tr);
  const tiers = [[11, 10, 3], [9.2, 9, 9], [7.4, 8, 14.5], [5.6, 7, 19.5], [3.8, 6, 24], [2.2, 5, 28]];
  tiers.forEach(([rr, h, y]) => { const cn = new THREE.Mesh(new THREE.ConeGeometry(rr, h, 30), gm); cn.position.y = y + h / 2; g.add(cn); });
  const onTree = (f0 = .05, f1 = .8) => { const [rr, h, y] = tiers[Math.floor(r() * tiers.length)]; const f = f0 + r() * (f1 - f0); const th = r() * 6.28; const rad = rr * (1 - f) + .15; return [Math.cos(th) * rad, y + h * f, Math.sin(th) * rad]; };
  const om = ['#e53935', '#ffd54f', '#42a5f5', '#ffffff'].map(cc => mat(cc, { metal: .4, rough: .3 }));
  for (let i = 0; i < 60; i++) { const s = sphere(.45, om[i % 4], 12); s.position.set(...onTree(.1, .85)); g.add(s); }
  ['#ffd36b', '#ff5c8a', '#6bd8ff', '#9bff6b'].forEach(cc => { const m = new THREE.MeshStandardMaterial({ color: cc, emissive: cc, emissiveIntensity: 3.2 }); const im = new THREE.InstancedMesh(new THREE.SphereGeometry(.26, 8, 6), m, 90); const M = new THREE.Matrix4(); for (let i = 0; i < 90; i++) { M.makeTranslation(...onTree(.02, .92)); im.setMatrixAt(i, M); } im.castShadow = false; g.add(im); });
  g.traverse(o => { if (o.isMesh && !o.isInstancedMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? .7 : 1.6; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .4, bevelEnabled: false }), mat('#ffd54f', { metal: .5, rough: .3, emissive: '#ffb300', ei: .9 })); star.position.y = 34.3; g.add(star);
  const glow = new THREE.PointLight('#ffd9a0', 200, 60, 1.3); glow.position.set(0, 12, 14); g.add(glow);
  g.position.set(...T); g.scale.setScalar(.6); c.scene.add(g); return g;
}
const TBL = [-7, 0, -4];
function toyTable(c, o = {}) { const g = new THREE.Group(); const top = box(8, .3, 3, mat('#ffffff', { rough: .6 }), .05); top.position.y = 2.9; g.add(top);
  const cloth = box(8.1, 2.4, 3.1, mat('#c62828', { rough: .8 }), .05); cloth.position.y = 1.65; g.add(cloth);
  const sg = K.sign('TOY DRIVE', 6.4, 1.5, { bg: '#ffffff', color: '#2e7d32', size: 120, border: '#2e7d32' }); sg.position.set(0, 1.8, 1.58); g.add(sg);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.position.set(...TBL); c.scene.add(g); return g; }
function square(c, o = {}) {
  const { scene } = c; const r = rng(5);
  scene.add(K.skyDome('#0d1440', '#2a3a8a', '#4a5fb0', { stars: 1200, moon: [300, 330, -560] })); scene.add(K.mountains(14, 420, ['#24305e', '#1d2752', '#2b3a70']));
  K.nightLook(scene, { focus: [0, 0, -6], shadow: 46, hemi: 1.0, moon: 1.3, fog: '#1e2a5a' }); scene.add(K.ground(1400, '#3d8a3a'));
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(40, 80), mat('#ffffff', { rough: .9, map: K.tileTex('#b0aaa0', '#9c958a', 16) })); plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, .03, -8); plaza.receiveShadow = true; scene.add(plaza);
  scene.add(K.grass({ cx: 0, cz: -8, r: 60, n: 40000, exclude: (x, z) => x * x + (z + 8) * (z + 8) < 40.4 * 40.4 || z < -48 }));
  for (let i = 0; i < 7; i++) { const h = house1({ color: HC[i % 4], roof: RC[(i + 2) % 4], door: RC[i % 4], w: 13, h: 7.5, trim: '#ffffff' }); h.position.set(-48 + i * 16, 0, -56); scene.add(h); }
  for (const [x, z] of [[-14, 8], [14, 8], [-20, -6], [20, -6]]) { const lp = new THREE.Group(); const p = cyl(.18, .22, 8, mat('#263238', { metal: .5 }), 8); p.position.y = 4; lp.add(p); const b = sphere(.6, mat('#fff3c4', { emissive: '#ffd27a', ei: 2.5 }), 14); b.position.y = 8.3; lp.add(b); lp.position.set(x, 0, z); scene.add(lp); const pl = new THREE.PointLight('#ffd9a0', 90, 34, 1.4); pl.position.set(x, 8, z); scene.add(pl); }
  scene.add(K.stringLights([-14, 7.6, 8], [14, 7.6, 8], 30, 1.4)); scene.add(K.stringLights([-20, 7.6, -6], [-14, 7.6, 8], 16, .8)); scene.add(K.stringLights([14, 7.6, 8], [20, 7.6, -6], 16, .8));
  const fill = new THREE.PointLight('#fff1d6', 120, 60, 1.2); fill.position.set(0, 12, 26); scene.add(fill);
  const tree = xmasTree(c); const table = toyTable(c);
  return { tree, table };
}
// the line of kids at the toy drive
const LINE = [[1.5, -1.0, -.5], [4.0, -2.2, -.6], [6.6, -3.6, -.7], [9.0, -5.2, -.8], [11.2, -7.0, -.9], [13.2, -9.0, -1.0]];
function kidLine(c, start = 20) { return LINE.map(([x, z, ry], i) => kid(c, start + i, x, 0, z, ry, .82)); }
const PILE = [0, 0, -1];
function presentPile(c, pos = PILE) { const g = new THREE.Group(); const r = rng(9); const out = [];
  const spots = [[-2.2, 0, .8], [0, 0, 1.2], [2.2, 0, .6], [-1.2, 0, -1.2], [1.2, 0, -1.0], [-1.0, 1.25, .2], [1.0, 1.25, 0], [0, 2.5, -.1], [-3.3, 0, -.6], [3.3, 0, -.6]];
  spots.forEach(([x, y, z], i) => { const [a, b] = PCOL[i % PCOL.length]; const s = 1.1 + r() * .5; const p = present(a, b, [1.5 * s, 1.15 * s, 1.5 * s]); p.position.set(x, y * s * .95, z); p.rotation.y = (r() - .5) * .8; g.add(p); out.push(p); });
  g.position.set(...pos); c.scene.add(g); g.userData.items = out; return g; }

export const SHOTS = {
  // ---------------- L0 ----------------
  hook_draw(c) {
    street(c); const P = [-.4, 0, 14.0]; const o = ivy(c, ...P, DRY); const st = stick('#ff8fc8'); holdIn(o, st, 'R', [0, -2.0, .2]); const D = dpos(P, 3.4); const d = decal(c, 'flower', 3.4, D);
    return t => { drawCam(c, t, P, D);
      o.reset(); crouchSide(o, t); o.setFace('determined'); d.userData.set(smooth(.1, c.I.dur - .05, t)); };
  },
  hook_pop(c) {
    street(c); const F = [3, 0, 13.2]; const fl = flowerBig(); c.scene.add(fl); fl.position.set(...F); const d = decal(c, 'flower', 3.4, [3, .07, 13.2]); const o = ivy(c, 6.4, 0, 10.6, -.75); const sp = sparks(c, 3, '#ffd6f0'); const tl = w(c, 'life', 0, .3);
    return t => { const k = pop01(t, .02, .45); fl.scale.set(Math.max(.01, k), Math.max(.01, k), Math.max(.01, k)); fl.rotation.y = .3 + Math.sin(t * 2) * .05; d.userData.fade(1 - k);
      frame(c, t, [[F[0], F[2]], [6.4, 10.6]], { az: .3, margin: 2.6, hy: 5.2 });
      o.reset(); o.idle(t); o.userData.armL.rotation.z = -.9; o.userData.armR.rotation.z = .9; lookUp(o, .25); o.setFace(t < .5 ? 'shock' : 'happy'); sp(t, .02, [F[0], 4, F[2]], 5); popAt(c, 'IT CAME TO LIFE!', GRN, [F[0], 9.8, F[2]], tl, t, 0, 100); };
  },
  // ---------------- L1 ----------------
  ivy_intro(c) {
    street(c); const P = [1.5, 0, 11]; const o = ivy(c, ...P, -.15); const bx = chalkBox({ open: true }); holdIn(o, bx, 'R', [-.3, -2.2, .9]); bx.scale.setScalar(.9); const tb = w(c, 'box', 0, 1.6);
    const d1 = decal(c, 'balloon', 2.6, [-3.5, .07, 12.6]); const d2 = decal(c, 'doodles', 2.8, [6.5, .07, 12.8]);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .12, margin: 2.6, hy: 3.9 });
      o.reset(); o.idle(t); o.userData.armR.rotation.x = -1.0; bx.rotation.x = 1.0; if (t < tb - .2) o.wave(t, 'L'); o.blinkAt(t, 'happy'); popAt(c, 'ONE OLD BOX', ORG, [P[0], 6.4, P[2]], tb, t, 0, 105); };
  },
  // ---------------- L2 ----------------
  draw_balloon(c) {
    street(c); const P = [-5.7, 0, 12.0]; const o = ivy(c, ...P, DRY); const st = stick('#ff5a5a'); holdIn(o, st, 'R'); const D = dpos(P, 3.4); const d = decal(c, 'balloon', 3.2, D); const td = w(c, 'drew', 0, .4);
    return t => { drawCam(c, t, P, D);
      o.reset(); crouchSide(o, t); o.setFace('happy'); d.userData.set(smooth(td, c.I.dur - .1, t)); popAt(c, 'RED BALLOON', RED, [D[0] + .4, 3.6, D[2] - 1.6], w(c, 'balloon', 0, 1), t, 0, 95); };
  },
  // ---------------- L3 ----------------
  balloon_up(c) {
    street(c); const D = dpos([-4.6, 0, 12.0]); const B = [D[0], 0, D[2]]; const bl = K.balloon('#e53935', 4); c.scene.add(bl); const d = decal(c, 'balloon', 3.2, D); const o = ivy(c, -4.6, 0, 10.6, .7); const sp = sparks(c, 5, '#ffcdd2');
    return t => { const k = pop01(t, .02, .3); const y = -3.0 + 7.5 * smooth(.1, c.I.dur, t); bl.position.set(B[0] + Math.sin(t * 2) * .15, y, B[2]); bl.scale.setScalar(Math.max(.01, k)); d.userData.fade(1 - k);
      cam(c, t, [3.4, 4.2 + y * .25, 25], [-2.8, 3.6 + y * .4, 11.5], 42, .05);
      o.reset(); o.idle(t); lookUp(o, .2 + .2 * smooth(.3, c.I.dur, t)); o.userData.armL.rotation.z = -.9; o.userData.armR.rotation.z = .9; o.setFace(t < .35 ? 'shock' : 'happy'); sp(t, .02, [B[0], 1, B[2]], 4); popAt(c, 'POP!', YEL, [B[0], 2.2, B[2]], .03, t, 0, 140); };
  },
  // ---------------- L4 ----------------
  draw_cone(c) {
    street(c); const P = [5.1, 0, 12.0]; const o = ivy(c, ...P, DRY); const st = stick('#e0a860'); holdIn(o, st, 'R'); const D = dpos(P, 3.4); const d = decal(c, 'cone', 3.0, D);
    return t => { drawCam(c, t, P, D);
      o.reset(); crouchSide(o, t); o.setFace('determined'); d.userData.set(smooth(.1, c.I.dur - .05, t)); popAt(c, 'ICE CREAM', PNK, [D[0] + .4, 3.6, D[2] - 1.6], w(c, 'ice', 0, .8), t, 0, 100); };
  },
  eat_cone(c) {
    street(c); const P = [8, 0, 11.5]; const o = ivy(c, ...P, -.2); const ic = iceCream(1.15); holdIn(o, ic, 'R', [.2, -1.9, .1]); const ts = w(c, 'strawberry', 0, 1.0);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .1, margin: 2.6, hy: 4.0 });
      o.reset(); o.idle(t); o.userData.armR.rotation.x = -1.95; o.userData.armR.rotation.z = -.15; ic.rotation.x = 1.95; o.setFace(((t * 3) % 1) < .5 ? 'chew' : 'happy'); popAt(c, 'STRAWBERRY!', PNK, [P[0], 6.6, P[2]], ts, t, 0, 105); };
  },
  // ---------------- L5 ----------------
  pay_five(c) {
    street(c); const n = neigh(c, 2.2, 0, 8.6, .5); const o = ivy(c, 5.8, 0, 11.6, -.6); const tf = w(c, 'five', 0, .8); const b = bill(); holdIn(n, b, 'R', [0, -2.25, .35]);
    return t => { frame(c, t, [[2.2, 8.6], [5.8, 11.6]], { az: .25, hy: 4.6, margin: 1.9 });
      n.reset(); n.idle(t); n.userData.armR.rotation.x = -1.4 * smooth(tf - .4, tf, t); b.rotation.x = -n.userData.armR.rotation.x; b.visible = t > tf - .3; n.blinkAt(t, 'smile');
      o.reset(); o.idle(t); o.userData.head.rotation.y = -.25; o.blinkAt(t, t > tf ? 'happy' : 'smile'); popAt(c, '+$5', GRN, [2.2, 7.4, 8.6], tf, t, 0, 140); if (t > tf) setCounter(c, 5, tf, t); };
  },
  // ---------------- L6 ----------------
  yard_tree(c) {
    street(c); const hx = HX[1]; const TR = [hx + 5.5, 0, 4.5]; const tr = K.roundTree(1.0, '#5cb85c', rng(4)); c.scene.add(tr); tr.position.set(...TR); const o = ivy(c, hx + 1.2, 0, 8.6, .55); const st = stick('#9bff6b'); holdIn(o, st, 'R');
    const n = neigh(c, hx - 2.6, 0, 6.2, .45); const sp = sparks(c, 6, '#c8ffb0'); const tt = w(c, 'trees', 0, .6);
    return t => { const tp = .12; const k = pop01(t, tp, .5); tr.scale.setScalar(Math.max(.01, k)); frame(c, t, [[hx + 1.2, 8.6], [hx - 2.6, 6.2], [TR[0], TR[2]]], { az: .2, margin: 1.9, hy: 4.8 });
      o.reset(); o.idle(t); o.point('R'); o.setFace(t > tt ? 'happy' : 'determined'); n.reset(); n.idle(t); n.setFace(t > tt ? 'happy' : 'smile'); if (t > tt + .3) n.cheer(t);
      sp(t, tp, [TR[0], 3, TR[2]], 5); setCounter(c, t > tt ? 10 : 5, tt, t); popAt(c, '+$5', GRN, [hx - 2.6, 7.4, 6.2], tt, t, 0, 120); };
  },
  yard_flowers(c) {
    street(c, { noFlowers: [2] }); const hx = HX[2]; const fl = K.flowers({ x: hx - 3.6, z: 5.2, w: 4.0, d: 1.6, n: 200, seed: 11 }); c.scene.add(fl); const fl2 = K.flowers({ x: hx + 3.6, z: 5.2, w: 4.0, d: 1.6, n: 200, seed: 12 }); c.scene.add(fl2);
    const o = ivy(c, hx + 1.2, 0, 7.4, -.2); const m = mom(c, hx - 2.2, 0, 2.2, .3); const sp = sparks(c, 7, '#ffd6f0'); const tb = w(c, 'flower', 0, .4); const st = stick('#ff8fc8'); holdIn(o, st, 'R');
    return t => { const k = pop01(t, tb - .2, .5); [fl, fl2].forEach(f => f.scale.set(1, Math.max(.01, k), 1)); frame(c, t, [[hx + 1.2, 7.4], [hx - 2.2, 2.2], [hx - 3.6, 5.2], [hx + 3.6, 5.2]], { az: .1, margin: 1.2, hy: 4.2 });
      o.reset(); o.idle(t); o.raise('R', .7); o.setFace('happy'); m.reset(); m.idle(t); m.setFace(t > tb ? 'happy' : 'smile'); sp(t, tb - .15, [hx - 3.6, 1.5, 5.2], 5); setCounter(c, t > tb ? 15 : 10, tb, t); popAt(c, '+$5', GRN, [hx - 2.2, 7.6, 2.2], tb, t, 0, 120); };
  },
  // ---------------- L7 ----------------
  money_400(c) {
    kitchenB(c); const o = ivy(c, ...Z_K, 0); const m = mom(c, ...M_K, .9);
    const stacks = [0, 1, 2].map(i => { const s = box(1.6, 1, .8, mat('#ffffff', { rough: .6, map: K.signTex('$ $ $', { bg: '#81c784', color: '#1b5e20', size: 110, border: '#2e7d32', w: 512, h: 256 }) }), .05); s.position.set(.9 + i * 1.25, 0, -1.2); s.rotation.y = -.2; c.scene.add(s); return s; });
    const sp = K.sparkles(60, '#b9f6ca', 12); c.scene.add(sp); const td = w(c, 'dollars', 0, c.I.dur - .4); const tend = Math.min(c.I.dur - .3, td + .1);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [M_K[0], M_K[2]]], { az: .12, hy: 4.6, margin: 2.4, dx: .7 });
      const u = smooth(.05, tend, t); const v = 15 + Math.round(u * 77) * 5; const done = v >= 400;
      o.reset(); if (done) o.cheer(t); else o.idle(t); o.setFace(done ? 'happy' : 'smug'); m.reset(); if (done) m.cheer(t + .2); else m.idle(t); m.setFace(done ? 'happy' : 'shock');
      stacks.forEach((s, i) => { const h = .1 + 1.4 * clamp(u * 3 - i); s.scale.y = h; s.position.y = TB.top + h / 2; });
      sp.visible = done; if (done) { sp.position.set(0, 6.5, -1); sp.burst((t - tend) + .05, 5); }
      c.ov.counter = { value: v, dir: 1, pop: done ? Math.max(0, 1 - (t - tend) / .2) : 0 }; };
  },
  // ---------------- L8 ----------------
  chalk_queen(c) {
    street(c); const P = [0, 0, 11.6]; const o = ivy(c, ...P, 0); wearCrown(o); const tq = w(c, 'queen', 0, .8);
    const ks = [[-3.4, 9.4, .5, 7], [3.4, 9.4, -.5, 8], [-5.6, 7.4, .4, 9], [5.6, 7.4, -.4, 10]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry, .8));
    decal(c, 'flower', 2.6, [-6.5, .07, 13]); decal(c, 'cone', 2.4, [6.2, .07, 13.2]);
    const sp = K.sparkles(60, '#fff3a0', 11); c.scene.add(sp);
    return t => { frame(c, t, [[P[0], P[2]], [-5.6, 7.4], [5.6, 7.4]], { az: 0, margin: 1.6, hy: 4.4 });
      o.reset(); o.idle(t); o.raise('R', .9); o.setFace('happy'); ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .7); q.setFace('happy'); });
      sp.visible = t > tq; sp.position.set(0, 7.5, 10.5); sp.burst(((t - tq) % 1.0 + 1) % 1.0 + .05, 5); popAt(c, 'CHALK QUEEN', GRN, [0, 7.0, 10.5], tq, t, 0, 115); };
  },
  // ---------------- L9 ----------------
  doodle(c) {
    classB(c); const o = ivy(c, DX[1], 0, DZ[0] + 2.6, Math.PI); const st = stick(); holdIn(o, st, 'R');
    const sl = box(3.0, .08, 2.1, mat('#2e6b4a', { rough: .95 }), .03); sl.position.set(DX[1], 3.2, DZ[0] + .3); c.scene.add(sl); const d = decal(c, 'doodles', 2.4, [DX[1], 3.25, DZ[0] + .3], { rz: Math.PI }); const k1 = kid(c, 30, DX[2], 0, DZ[0] + 2.6, Math.PI);
    return t => { cam(c, t, [DX[1] - 3.5, 7.8, DZ[0] - 8.5], [DX[1], 3.9, DZ[0] + 1.6], 42, .06);
      o.reset(); seatPose(o); o.userData.armR.rotation.x = -1.2 + Math.sin(t * 8) * .12; o.userData.armR.rotation.z = -.2; o.userData.head.rotation.x = .35; o.blinkAt(t, 'smug');
      k1.reset(); seatPose(k1); k1.idle(t); k1.setFace('smile'); d.userData.set(smooth(.1, c.I.dur - .1, t)); popAt(c, 'DOODLE DOODLE', BLU, [DX[1], 4.2, DZ[0] + .2], w(c, 'doodling', 0, .5), t, 0, 90); };
  },
  // ---------------- L10 ----------------
  math_class(c) {
    classB(c); const o = ivy(c, 2.4, 0, BZ + 2.3, Math.PI / 2); const st = stick(); holdIn(o, st, 'R'); const te = teach(c, -3.2, 0, BZ + 4.6, .5);
    const ks = [[0, 0], [1, 0], [3, 0]].map(([cl, rw], i) => kid(c, 31 + i, DX[cl], 0, DZ[rw] + 2.6, Math.PI));
    return t => { cam(c, t, [3.2, 8.4, 8.5], [-.8, 4.4, BZ + 2.5], 46, .05);
      o.reset(); o.idle(t); o.userData.armR.rotation.z = 2.2 + Math.sin(t * 9) * .08; o.setFace('smile');
      te.reset(); te.idle(t); te.point('R'); te.blinkAt(t, 'smile'); ks.forEach((q, i) => { q.reset(); seatPose(q); q.idle(t + i); q.blinkAt(t + i * .3, 'smile'); }); popAt(c, 'MATH CLASS', BLU, [-3, 8.6, BZ + 1], .15, t, 0, 100); };
  },
  cloud_doodle(c) {
    classB(c); const P = [1.3, 0, BZ + 2.4]; const o = ivy(c, ...P, Math.PI / 2); const st = stick(); holdIn(o, st, 'R'); const d = decal(c, 'cloud', 3.2, [-.9, 4.9, BZ + .03], { vertical: true }); const tc = w(c, 'cloud', 0, .5);
    return t => { cam(c, t, [8.0, 5.0, BZ + 10.5], [-.1, 3.5, BZ + 1.2], 42, .06);
      o.reset(); o.idle(t); o.userData.armR.rotation.z = 2.15 + Math.sin(t * 9) * .1; o.userData.armR.rotation.y = Math.sin(t * 5) * .15; o.userData.head.rotation.y = -.5; o.setFace('smug'); d.userData.set(smooth(.05, c.I.dur - .1, t));
      popAt(c, 'RAIN CLOUD', BLU, [-.9, 7.2, BZ + .5], tc, t, 0, 100); };
  },
  // ---------------- L11 ----------------
  cloud_out(c) {
    classB(c); const o = ivy(c, 2.0, 0, BZ + 5.4, .5); const d = decal(c, 'cloud', 3.2, [-.9, 4.9, BZ + .03], { vertical: true }); const cl = rainCloud(c); const sp = sparks(c, 8, '#e0f2ff');
    return t => { const u = smooth(.05, c.I.dur, t); const k = pop01(t, .02, .4); cl.position.set(lerp(-.9, -1.4, u), lerp(4.9, 7.6, u), lerp(BZ + .8, BZ + 4.5, u)); cl.scale.setScalar(Math.max(.01, k * .9)); cl.userData.rain(t, false); d.userData.fade(1 - k);
      cam(c, t, [4.2, 4.9, BZ + 18], [.4, 3.3, BZ + 3.5], 46, .04);
      o.reset(); o.idle(t); o.userData.head.rotation.y = -.55; lookUp(o, .2); o.userData.armL.rotation.z = -.9; o.userData.armR.rotation.z = .9; o.setFace('shock'); sp(t, .02, [-.9, 4.9, BZ + 1], 4); popAt(c, 'UH OH!', RED, [2, 8.0, BZ + 5], .35, t, 0, 115); };
  },
  class_rain(c) {
    classB(c); const ks = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]].map(([cl, rw], i) => [kid(c, 31 + i, DX[cl], 0, DZ[rw] + 2.6, Math.PI), cl, rw]); const cl = rainCloud(c, 420);
    return t => { cl.position.set(-3.2 + t * .6, 11.2, 4.5); cl.scale.setScalar(1.6); cl.userData.rain(t, true, 12, 9, 11);
      cam(c, t, [-1, 8.6, -13.5], [-3.6, 3.7, 3.2], 46, .05);
      ks.forEach(([q], i) => { q.reset(); seatPose(q); q.userData.armL.rotation.z = -2.6; q.userData.armR.rotation.z = 2.6; q.setFace(i % 2 ? 'shock' : 'angry'); }); popAt(c, 'RAIN!', BLU, [-3.6, 9.8, 3], w(c, 'rained', 0, .1), t, 0, 120); };
  },
  // ---------------- L12 ----------------
  soaked(c) {
    classB(c); const te = teach(c, -4, 0, -7.6, .35); const ks = [[-9.2, -4.4, .6], [1.2, -5.0, -.5]].map(([x, z, ry], i) => kid(c, 31 + i, x, 0, z, ry)); const cl = rainCloud(c, 300); const tt = w(c, 'teacher', 0, 1.2), ts = w(c, 'soaked', 0, .5);
    return t => { const cx = lerp(-7.4, -4, smooth(0, Math.max(.4, tt - .1), t)); cl.position.set(cx, 9.4, -7.6 + (t < tt ? 5 : 0) * (1 - smooth(0, tt, t))); cl.scale.setScalar(1.15); cl.userData.rain(t, true, 7, 4, 10);
      cam(c, t, [1.0, 6.6, 6.0], [-4.0, 4.6, -7.6], 44, .05);
      te.reset(); te.idle(t); te.userData.armL.rotation.z = -.5; te.userData.armR.rotation.z = .5; te.setFace(t > tt ? 'angry' : 'shock'); ks.forEach((q, i) => { q.reset(); q.idle(t + i); q.userData.armL.rotation.z = -.6; q.userData.armR.rotation.z = .6; q.setFace('angry'); });
      popAt(c, 'SOAKED!', BLU, [-4, 7.4, -6.6], ts, t, 0, 125); };
  },
  // ---------------- L13 ----------------
  lock_box(c) {
    S.bedroom(c); const P = [-3, 0, 2]; const o = ivy(c, ...P, .2); const bx = chalkBox({ lock: true }); holdIn(o, bx, 'R', [-.7, -2.1, .9]); const tl = w(c, 'locked', 0, .5), ts = w(c, 'stopped', 0, 1.6);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .15, margin: 2.6, hy: 3.7, fy: .36 });
      o.reset(); o.idle(t); o.userData.armR.rotation.x = -.55; o.userData.armR.rotation.z = -.25; bx.rotation.x = .55; o.userData.head.rotation.x = .3; o.setFace(t > ts ? 'sad' : 'nervous');
      bx.userData.lock.visible = t > tl; popAt(c, 'LOCKED', RED, [P[0] + .5, 1.2, P[2] + 1.6], tl, t, 0, 105); popAt(c, 'NO MORE DRAWING', RED, [P[0], 6.4, P[2]], ts, t, 0, 95); };
  },
  // ---------------- L14 ----------------
  sad_alone(c) {
    S.homeYard(c); const P = [-.6, 0, -15.2]; const o = ivy(c, ...P, .1); const bx = chalkBox({ lock: true }); bx.position.set(1.9, .5, -14.6); bx.rotation.y = -.3; bx.scale.setScalar(.8); c.scene.add(bx);
    return t => { frame(c, t, [[P[0], P[2]], [1.9, -14.6]], { az: .1, margin: 2.2, hy: 3.0, fy: .38, tilt: .3 });
      o.reset(); sitDown(o, KS, .5); o.idle(t, .4); o.userData.head.rotation.x = .25; o.userData.armL.rotation.x = o.userData.armR.rotation.x = -.6; o.setFace('sad'); };
  },
  // ---------------- L15 ----------------
  square_wide(c) {
    square(c); c.wide = true;
    return t => { cam(c, t, [2, 9, 34], [0, 8.5, -10], 50, .05); };
  },
  toy_table(c) {
    square(c); const P = [TBL[0] + 3.4, 0, TBL[2] + 3.0]; const o = ivy(c, ...P, -.35); const g = org(c, TBL[0] - .6, 0, TBL[2] - 2.4, .15); const th = w(c, 'toy', 0, .6);
    return t => { frame(c, t, [[P[0], P[2]], [TBL[0] - .6, TBL[2] - 2.4], [TBL[0] - 3, TBL[2] + 1.5]], { az: .05, margin: 1.4, hy: 4.6 });
      o.reset(); o.idle(t); o.wave(t, 'R'); o.setFace('happy'); g.reset(); g.idle(t); g.blinkAt(t, 'smile'); popAt(c, 'CHRISTMAS EVE', BLU, [TBL[0] + 1, 9.6, TBL[2] + 3], .15, t, 0, 100); };
  },
  // ---------------- L16 ----------------
  empty_table(c) {
    square(c); const g = org(c, TBL[0] + .8, 0, TBL[2] - 2.4, .1); const o = ivy(c, TBL[0] + 4.4, 0, TBL[2] + 3.2, -.5); const tn = w(c, 'never', 0, .7);
    return t => { frame(c, t, [[TBL[0] + .8, TBL[2] - 2.4], [TBL[0] + 4.4, TBL[2] + 3.2], [TBL[0] - 3, TBL[2] + 1.5]], { az: .1, margin: 1.4, hy: 4.6 });
      g.reset(); g.shrug(t); g.setFace('nervous'); o.reset(); o.idle(t); o.setFace(t > tn ? 'sad' : 'nervous'); popAt(c, 'NO TOY TRUCK', RED, [TBL[0] + 1, 8.6, TBL[2] + 2], tn - .2, t, 0, 100); };
  },
  // ---------------- L17 ----------------
  sad_kids(c) {
    square(c); const ks = kidLine(c); ks.forEach((q, i) => q.visible = i < 4); const tn = w(c, 'nothing', 0, 1.2);
    return t => { frame(c, t, LINE.slice(0, 4).map(p => [p[0], p[1]]), { az: .2, margin: 2.2, hy: 3.9 });
      ks.forEach((q, i) => { q.reset(); q.idle(t + i, .5); q.userData.head.rotation.x = .25; q.setFace('sad'); }); popAt(c, 'NOTHING', RED, [5, 7.2, -3], tn, t, 0, 115); };
  },
  // ---------------- L18 ----------------
  run_box(c) {
    S.homeYard(c, { night: true }); const o = ivy(c, 0, 0, 0, 0); const bx = chalkBox({ lock: false }); holdIn(o, bx, 'R', [-.4, -2.2, .9]); bx.scale.setScalar(.85); const tb = w(c, 'box', 0, 1.0);
    return t => { const z = lerp(-14.5, 4.5, clamp(t / c.I.dur)); o.position.z = z; cam(c, t, [3.4, 4.6, z + 11], [0, 3.4, z], 42, 0);
      o.reset(); o.run(t); o.userData.armR.rotation.x = -1.0; o.userData.armL.rotation.x = -1.0; bx.rotation.x = 1.0; o.setFace('determined'); popAt(c, 'MY CHALK BOX', ORG, [0, 6.2, z], tb, t, 0, 100); };
  },
  // ---------------- L19 ----------------
  draw_presents(c) {
    square(c); const D = [PILE[0], .07, PILE[2] + .4]; const P = [D[0] - 3.4, 0, D[2] + .8]; const o = ivy(c, ...P, DRY); const st = stick('#ffe066'); holdIn(o, st, 'R'); const d = decal(c, 'presents', 5, D);
    return t => { drawCam(c, t, P, D, { dist: 22, e: .7 });
      o.reset(); crouchSide(o, t); o.setFace('determined'); d.userData.set(smooth(.05, c.I.dur - .05, t)); };
  },
  presents_pop(c) {
    square(c); const pl = presentPile(c); const d = decal(c, 'presents', 5, [PILE[0], .07, PILE[2] + .4]); const o = ivy(c, PILE[0] - 4.2, 0, PILE[2] + 2.6, .7); const sp = sparks(c, 10, '#fff3a0'); const tp = w(c, 'presents', 0, .7);
    return t => { pl.userData.items.forEach((p, i) => { const k = pop01(t, .02 + i * .05, .3); p.scale.setScalar(Math.max(.01, k)); }); d.userData.fade(1 - pop01(t, .02, .4));
      frame(c, t, [[PILE[0], PILE[2]], [PILE[0] - 4.2, PILE[2] + 2.6]], { az: .15, margin: 2.4, hy: 3.6 });
      o.reset(); o.idle(t); o.userData.armL.rotation.z = -.9; o.userData.armR.rotation.z = .9; o.setFace(t < .5 ? 'shock' : 'happy'); sp(t, .05, [PILE[0], 2.5, PILE[2]], 6); popAt(c, 'PRESENTS!', GRN, [PILE[0], 6.4, PILE[2]], tp, t, 0, 120); };
  },
  // ---------------- L20 ----------------
  presents_give(c) {
    square(c); const P = [0, 0, 3.6]; const o = ivy(c, ...P, 0);
    const L = [[-2.6, 1.6, .4], [2.6, 1.4, -.4], [-4.0, -.8, .5], [4.0, -1.0, -.5], [-1.3, -1.8, .2], [1.3, -2.0, -.2]];
    const ks = L.map(([x, z, ry], i) => { const k = kid(c, 20 + i, x, 0, z, ry, .82); const [a, b] = PCOL[i % PCOL.length]; const p = present(a, b, [1.3, 1.0, 1.3]); holdIn(k, p, 'R', [-.8, -2.0, .9]); k.userData.gift = p; return k; });
    const te = w(c, 'every', 0, .5);
    return t => { frame(c, t, [[P[0], P[2]], ...L.slice(0, 4).map(q => [q[0], q[1]])], { az: 0, margin: 1.3, hy: 4.3 });
      o.reset(); o.cheer(t); o.setFace('happy'); ks.forEach((q, i) => { q.reset(); q.userData.armR.rotation.x = -1.1; q.userData.gift.rotation.x = 1.1; q.userData.armL.rotation.z = -2.5 - Math.sin(t * 9 + i) * .2; q.setFace('happy'); });
      popAt(c, 'ONE FOR EVERY KID', GRN, [0, 8.6, 0], te, t, 0, 95); };
  },
  // ---------------- L21 ----------------
  kids_happy(c) {
    square(c); const L = [[-1.9, 3.0, .35, 20], [.2, 4.2, 0, 21], [2.3, 2.8, -.35, 22]];
    const ks = L.map(([x, z, ry, i]) => { const k = kid(c, i, x, 0, z, ry, .82); const [a, b] = PCOL[i % PCOL.length]; const p = present(a, b, [1.3, 1.0, 1.3]); holdIn(k, p, 'R', [-.8, -2.0, .9]); k.userData.gift = p; return k; }); const sp = K.sparkles(60, '#fff3a0', 21); c.scene.add(sp); const tl = w(c, 'lit', 0, .5);
    return t => { cam(c, t, [.8, 4.7, 18.5], [.2, 3.5, 0], 42, .06);
      ks.forEach((q, i) => { q.reset(); q.idle(t + i); q.userData.armR.rotation.x = -1.1; q.userData.gift.rotation.x = 1.1; q.setFace(t > tl ? 'happy' : 'smile'); });
      sp.visible = t > tl; sp.position.set(.3, 7.0, 3.2); sp.burst(((t - tl) % 1.1 + 1.1) % 1.1 + .05, 4); };
  },
  // ---------------- L22 ----------------
  last_chalk(c) {
    square(c); const P = [0, 0, 7.4]; const o = ivy(c, ...P, -.1); const nub = cyl(.17, .17, .34, mat('#ffffff', { rough: 1 }), 8); nub.castShadow = true; holdIn(o, nub, 'R', [0, -2.0, .35]); const bx = chalkBox({ open: true }); bx.userData.sticks.forEach(s => s.visible = false); holdIn(o, bx, 'L', [.4, -2.2, .9]); bx.scale.setScalar(.8);
    const tl = w(c, 'last', 0, 1.2);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .1, margin: 2.6, hy: 4.1 });
      o.reset(); o.idle(t); o.userData.armR.rotation.x = -1.9 * smooth(.1, .6, t); nub.rotation.x = -o.userData.armR.rotation.x; o.userData.armL.rotation.x = -.9; bx.rotation.x = .9; o.blinkAt(t, 'smile'); popAt(c, 'LAST PIECE', ORG, [P[0] + .8, 6.6, P[2]], tl, t, 0, 105); };
  },
  // ---------------- L23 ----------------
  best_drawing(c) {
    square(c); presentPile(c, [3, 0, -2]).userData.items.forEach((p, i) => { if (i > 6) p.visible = false; }); const m = mom(c, -2.4, 0, 7.4, .4); const o = ivy(c, 1.2, 0, 9.0, -.35); const sp = K.sparkles(60, '#fff3a0', 27); c.scene.add(sp); const tb = w(c, 'best', 0, .9);
    return t => { frame(c, t, [[-2.4, 7.4], [1.2, 9.0]], { az: .1, margin: 1.7, hy: 4.6 });
      m.reset(); m.idle(t); m.userData.head.rotation.y = .3; m.userData.armR.rotation.z = .5; m.blinkAt(t, 'happy'); o.reset(); o.idle(t); o.userData.head.rotation.y = -.25; o.blinkAt(t + .5, 'happy');
      sp.visible = t > tb - .2; sp.position.set(-.6, 7.4, 8.2); sp.burst(((t - tb) % 1.0 + 1) % 1.0 + .05, 4); popAt(c, 'BEST DRAWING EVER', GRN, [-.6, 8.2, 8.2], tb, t, 0, 95); };
  },
  // ---------------- L24 ----------------
  ivy_ask(c) {
    square(c); const P = [.6, 0, 9.6]; const o = ivy(c, ...P, -.05); const st = stick('#ff8fc8'); holdIn(o, st, 'R', [0, -2.0, .3]);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.05, margin: 1.9, hy: 4.0 }); o.reset(); o.idle(t); o.point('R'); st.rotation.x = 0; o.blinkAt(t, 'smug'); c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); };
  },
};
