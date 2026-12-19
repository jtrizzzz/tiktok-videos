// Episode 8: "Shadow Boss" — Milo's shadow, Dusk, stands up and helps with anything.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
import { car as car1 } from '/web/kit.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng } = K;

// ---------- cast ----------
const KS = .9;
const DK = '#2e2a48';
const MK = {
  milo: () => K.person({ style: 'hoodie', top: '#29b6f6', topDark: '#0288d1', pants: '#5d4037', hair: 'curly', hairColor: '#3b2416', skin: K.SKIN.tan, shoes: '#ffffff', seed: .5 }),
  mom: () => K.person({ style: 'cardigan', top: '#ffb74d', inner: '#ffffff', pants: '#4e342e', hair: 'bun', hairColor: '#3b2416', skin: K.SKIN.tan, lashes: true, shoes: '#e65100', seed: 1.4 }),
  june: () => K.person({ style: 'cardigan', top: '#9575cd', inner: '#ffffff', pants: '#6d4c41', hair: 'gray', hairColor: '#d7d7d7', skin: K.SKIN.light, lashes: true, glasses: true, shoes: '#5e35b1', seed: 2.3 }),
  teacher: () => K.person({ style: 'suit', top: '#00897b', pants: '#263238', hair: 'bun', hairColor: '#1a1a1a', skin: K.SKIN.dark, tie: '#ffca28', lashes: true, glasses: true, shoes: '#111111', seed: 2.7 }),
};
// Dusk: Milo's shadow. Same shape as Milo, all deep indigo, glowing face lines, can fade.
function makeDusk() {
  const g = K.person({ style: 'hoodie', top: DK, topDark: '#26223d', pants: DK, shoes: DK, hair: 'curly', hairColor: '#262238', skin: '#34305a', seed: .9 });
  g.traverse(m => { if (m.isMesh) m.material = m.material.clone(); });
  const u = g.userData; const fm = u.face.material; fm.emissive = new THREE.Color('#ffffff'); fm.emissiveMap = u.faceTex; fm.emissiveIntensity = .9;
  u._f = null;
  g.setFace = k => { if (u._f === k) return; u._f = k; const cv = u.faceTex.userData.canvas, x = cv.getContext('2d'); K.drawFace2(x, cv.width, cv.height, k, {}); x.save(); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#eef8ff'; x.fillRect(0, 0, cv.width, cv.height); x.restore(); u.faceTex.needsUpdate = true; };
  g.setFace('smile');
  g.fade = a => g.traverse(m => { if (m.isMesh) { m.material.transparent = a < .999; m.material.opacity = a; m.material.depthWrite = a > .6; m.castShadow = a > .5; } });
  // lying flat on the floor like a normal shadow (on = 1) or standing (on = 0)
  g.flat = on => { g.rotation.x = -Math.PI / 2 * on; g.scale.z = KS * lerp(1, .04, on); g.position.y = .03 * on; u.face.visible = on < .9; };
  return g;
}

// ---------- helpers ----------
const YEL = '#ffd84a', GRN = '#7dff7a', LAV = '#d9c8ff';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
const face2 = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const milo = (c, x, y, z, ry = 0) => add(c, MK.milo(), x, y, z, ry, KS);
const dusk = (c, x, y, z, ry = 0) => add(c, makeDusk(), x, y, z, ry, KS);
const kid = (c, i, x, y, z, ry, s = .95) => add(c, S.CAST.kid(i), x, y, z, ry, s);
function popAt(c, text, color, world, t0, t, dx = 0, size = 130) { if (t < t0) return; const [x, y] = c.project(...world); c.ov.pops.push({ text, color, x: clamp(x + dx, .3, .7), y: clamp(y, .22, .5), age: t - t0, size }); }
function handWorld(p, side = 'R') { p.updateMatrixWorld(true); const v = new THREE.Vector3(); (side === 'R' ? p.userData.armR : p.userData.armL).children[1].getWorldPosition(v); return v; }
function holdIn(p, obj, side = 'R', off = [0, -2.0, .2]) { const a = side === 'L' ? p.userData.armL : p.userData.armR; obj.position.set(...off); a.add(obj); return () => { obj.rotation.set(-a.rotation.x - p.userData.torso.rotation.x, 0, -a.rotation.z); }; }
// camera: slow push from p toward l
function cam(c, t, p, l, fov = 42, push = .07, shake = 0) { const q = p.map((v, i) => v + (l[i] - v) * push); c.cam([{ t: 0, p, l, fov }, { t: c.I.dur, p: q, l: [l[0], l[1] + .1, l[2]], fov }], t, shake); }
// auto framing: pts = ground [x,z] of the people that must be in frame; camera from angle az (0 = from +z)
function frame(c, t, pts, o = {}) {
  const az = o.az ?? 0, fov = o.fov ?? 40, fy = o.fy ?? .37, hy = o.hy ?? 4.4, m = o.margin ?? 1.9;
  let cx = 0, cz = 0; pts.forEach(p => { cx += p[0]; cz += p[1]; }); cx = cx / pts.length + (o.dx || 0); cz = cz / pts.length + (o.dz || 0);
  const rx = Math.cos(az), rz = -Math.sin(az), fx = Math.sin(az), fz = Math.cos(az); const tv = Math.tan(fov * Math.PI / 360), th = tv * .5625;
  let d = o.minD ?? 11.5; pts.forEach(p => { const lat = Math.abs((p[0] - cx) * rx + (p[1] - cz) * rz), dd = (p[0] - cx) * fx + (p[1] - cz) * fz; d = Math.max(d, (lat + m) / th + dd); });
  d = d * (o.zoom ?? 1); const ly = hy - (.5 - fy) * 2 * d * tv; const cy = ly + d * (o.tilt ?? .09);
  cam(c, t, [cx + fx * d, cy, cz + fz * d], [cx, ly, cz], fov, o.push ?? .05, o.shake || 0);
}
function noSchoolSign(c) { c.scene.traverse(o => { if (o.isMesh && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 22) o.visible = false; }); }
function bill(text = '$5') { const b = K.sign(text, 1.6, .8, { bg: '#81c784', color: '#1b5e20', size: 140, border: '#2e7d32' }); b.material.side = THREE.DoubleSide; return b; }
function setCounter(c, v, tp, t) { c.ov.counter = { value: v, dir: 1, pop: t > tp ? Math.max(0, 1 - (t - tp) / .2) : 0 }; }
// both arms forward holding something
function carryPose(p, a = 1) { const u = p.userData; u.armL.rotation.x = u.armR.rotation.x = -1.25 * a; u.armL.rotation.z = .28 * a; u.armR.rotation.z = -.28 * a; }

// ---------- props ----------
function toyBox() { const g = new THREE.Group(); const m = mat('#ef5350', { rough: .5 }); const b = box(4.2, 2.4, 3, m, .12); b.position.y = 1.2; g.add(b); const inn = box(3.7, .1, 2.5, mat('#7f1d1d')); inn.position.y = 2.42; g.add(inn); const st = box(4.3, .3, 3.1, mat('#ffeb3b'), .08); st.position.y = 1.2; g.add(st); g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return g; }
function toys() { const cs = ['#42a5f5', '#66bb6a', '#ffca28', '#ab47bc', '#ff7043', '#26c6da', '#ec407a']; return cs.map((cc, i) => { const t = i % 3 === 2 ? sphere(.55, mat(cc, { rough: .4 }), 16) : box(.95, .95, .95, mat(cc, { rough: .5 }), .14); t.castShadow = true; return t; }); }
function bag() { const g = new THREE.Group(); const b = box(1.5, 1.7, 1.1, mat('#c8a26b', { rough: .9 }), .06); b.position.y = .85; g.add(b); const v1 = sphere(.35, mat('#66bb6a'), 10); v1.position.set(-.3, 1.85, 0); g.add(v1); const v2 = cyl(.12, .2, .9, mat('#ff9800'), 8); v2.position.set(.35, 1.95, .1); v2.rotation.z = -.3; g.add(v2); const v3 = sphere(.3, mat('#e53935'), 10); v3.position.set(.05, 1.8, -.25); g.add(v3); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function stand(c, text, x, z, o = {}) { const g = new THREE.Group(); const tp = box(5.6, .3, 2.4, mat('#ffffff', { rough: .5 }), .06); tp.position.y = 3.2; g.add(tp); const fr = box(5.4, 3.0, .2, mat('#8d6e63', { rough: .7 })); fr.position.set(0, 1.6, 1.05); g.add(fr);
  for (const sx of [-2.5, 2.5]) { const l = box(.3, 3.2, .3, mat('#8d6e63')); l.position.set(sx, 1.6, -.9); g.add(l); }
  for (const sx of [-2.9, 2.9]) { const p = cyl(.16, .16, 8.0, mat('#8d6e63'), 8); p.position.set(sx, 4.0, 1.0); g.add(p); }
  const sg = K.sign(text, 5.6, 1.5, { bg: o.bg || '#ffeb3b', color: o.color || '#3949ab', size: o.size || 92, border: o.color || '#3949ab' }); sg.position.set(0, 7.3, 1.12); g.add(sg);
  const st = box(5.6, .5, .22, mat(o.color || '#3949ab')); st.position.set(0, 2.6, 1.17); g.add(st);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.position.set(x, 0, z); c.scene.add(g); return g; }
function rake() { const g = new THREE.Group(); const h = box(.2, 6.0, .2, mat('#a1887f')); h.position.y = -1.0; g.add(h); const hd = box(2.0, .25, .35, mat('#90a4ae', { metal: .5, rough: .4 })); hd.position.y = -4.0; g.add(hd); for (let i = 0; i < 6; i++) { const tn = box(.08, .5, .08, mat('#90a4ae')); tn.position.set(-.9 + i * .36, -4.3, .1); g.add(tn); } g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function leafPile(c, x, z, r = 2.2, seed = 3, n = 46) { const g = new THREE.Group(); const R = rng(seed); const cols = ['#ff7043', '#ffb300', '#e53935', '#f4511e', '#ffca28'];
  for (let i = 0; i < n; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * r; const hgt = Math.max(.15, (1 - d / r) * r * .6); const l = box(.7, .1, .55, mat(cols[i % 5], { rough: .8 })); l.position.set(Math.cos(a) * d, R() * hgt, Math.sin(a) * d); l.rotation.set(R() * 1.5, R() * 6, R() * 1.5); l.castShadow = true; g.add(l); }
  g.position.set(x, 0, z); c.scene.add(g); return g; }
function sponge() { const s = box(.9, .55, .6, mat('#ffeb3b', { rough: .9 }), .12); s.castShadow = true; return s; }
function bubbles(c, pts) { return pts.map(([x, y, z, r]) => { const b = sphere(r, mat('#ffffff', { rough: .1, env: 1.2, extra: { transparent: true, opacity: .85 } }), 12); b.position.set(x, y, z); c.scene.add(b); return b; }); }
function cookieJar() { const g = new THREE.Group(); const glass = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 2.2, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#e1f5fe', transparent: true, opacity: .4, roughness: .05, side: THREE.DoubleSide })); glass.position.y = 1.1; g.add(glass);
  const bot = cyl(1, 1, .08, mat('#e1f5fe', { rough: .1 }), 28); bot.position.y = .04; g.add(bot); const lid = cyl(1.1, 1.1, .3, mat('#ef5350'), 28); lid.position.y = 2.3; g.add(lid);
  const lbl = K.sign('COOKIES', 1.7, .5, { bg: '#fff8e1', color: '#6d4c41', size: 150, border: '#6d4c41' }); lbl.position.set(0, 1.1, 1.02); g.add(lbl);
  for (let i = 0; i < 5; i++) { const ck = cyl(.42, .42, .14, mat('#c68642', { rough: .8 }), 16); ck.position.set((i % 2 ? .3 : -.3), .2 + i * .17, (i % 3 - 1) * .3); ck.rotation.x = .2 * (i % 2 ? 1 : -1); g.add(ck); }
  return g; }
function cookies(c, x, z, n = 6, seed = 4) { const R = rng(seed); const g = new THREE.Group(); for (let i = 0; i < n; i++) { const ck = cyl(.42, .42, .14, mat('#c68642', { rough: .8 }), 16); ck.position.set((R() - .5) * 3, .08, (R() - .5) * 2); for (let j = 0; j < 3; j++) { const ch = sphere(.07, mat('#4e342e'), 6); ch.position.set((R() - .5) * .5, .08, (R() - .5) * .5); ck.add(ch); } g.add(ck); } g.position.set(x, 0, z); c.scene.add(g); return g; }
function flashlight() { const g = new THREE.Group(); const b = cyl(.24, .24, 1.5, mat('#37474f', { rough: .4, metal: .3 }), 16); b.position.y = -.2; g.add(b); const h = cyl(.24, .4, .55, mat('#ffca28', { rough: .3 }), 18); h.position.y = -1.2; g.add(h);
  const lens = cyl(.36, .36, .05, mat('#fffde7', { emissive: '#fff59d', ei: 2.5 }), 18); lens.position.y = -1.5; g.add(lens); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
// light beam from a to b with a bright pool on the ground
function beam(c) { const cone = new THREE.Mesh(new THREE.CylinderGeometry(.25, 2.4, 1, 28, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: .22, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); c.scene.add(cone);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(2.6, 36), new THREE.MeshBasicMaterial({ color: '#fff1a8', transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending })); pool.rotation.x = -Math.PI / 2; c.scene.add(pool);
  const sl = new THREE.SpotLight('#fff4c2', 0, 40, .42, .5, 1.2); c.scene.add(sl, sl.target); const up = new THREE.Vector3(0, 1, 0);
  return (a, b, on) => { cone.visible = pool.visible = on > .01; sl.intensity = 260 * on; if (!cone.visible) return; const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const d = B.clone().sub(A); const L = d.length();
    cone.scale.set(1, L, 1); cone.position.copy(A).add(B).multiplyScalar(.5); cone.quaternion.setFromUnitVectors(up, d.normalize().multiplyScalar(-1)); cone.material.opacity = .22 * on; pool.position.set(B.x, .06, B.z); pool.material.opacity = .5 * on; sl.position.copy(A); sl.target.position.copy(B); }; }

// ---------- sets ----------
// bedroom: Milo on the rug, Dusk to his right and a little behind
const M_B = [-3.2, 0, 2.6], D_B = [.6, 0, 1.0], TOYBOX = [-8.2, 0, -5.4];
function bedroom(c, o = {}) { const r = S.bedroom(c, o); const tb = toyBox(); tb.position.set(...TOYBOX); tb.rotation.y = .3; c.scene.add(tb); return r; }
// front yard: help stand on the lawn to the right of the path
const STAND = [7.2, 0, -1.0];
function yard(c) { const r = S.homeYard(c); return r; }
// classroom
function room(c, noDesks = false) { const rc = S.classroom(c, { board: 'READING', board2: 'a b c d e' }); const wall = box(40, 14, .5, mat('#ffe7a8', { rough: .9 })); wall.position.set(0, 7, 17.0); c.scene.add(wall);
  c.scene.traverse(o => { if (o.isMesh && o.geometry.type === 'CylinderGeometry' && o.position.y === 1.1 && o.parent && o.parent.position.x === -8 && o.parent.position.z === -10) o.parent.visible = false; }); if (noDesks) rc.desks.forEach(d => d.visible = false); }
const SEAT = (col, row) => [-11 + col * 7.4, .6, .8 + row * 7.5];
// park: slide at origin, open lawn to the right (x 5..12, z 4..12)
const SLIDE_TOP = 7;
function park(c, mode = 'day') {
  const { scene } = c, r = rng(21);
  if (mode === 'day') scene.add(K.skyDome('#3aa0ff', '#9ad7ff', '#d8f1ff', { clouds: 16 }));
  else if (mode === 'sunset') scene.add(K.skyDome('#ff7eb3', '#ffb88c', '#ffe3b3', { clouds: 10 }));
  else scene.add(K.skyDome('#2b2f7a', '#7a5aa8', '#ff9f7a', { stars: 300 }));
  scene.add(K.mountains(14, 420, mode === 'day' ? undefined : mode === 'sunset' ? ['#8e6bbf', '#a77bca', '#7e57c2'] : ['#4a3d80', '#3f3570', '#55458c']));
  const L = mode === 'day' ? K.dayLook(scene, { focus: [6, 0, 6], shadow: 40 })
    : mode === 'sunset' ? K.dayLook(scene, { focus: [6, 0, 6], shadow: 40, sunColor: '#ffc08a', sun: 2.4, sky: '#ffd6c0', gnd: '#b39a6a', fog: '#ffc9a8', hemi: 1.0 })
    : K.dayLook(scene, { focus: [6, 0, 6], shadow: 40, sunColor: '#ffa070', sun: 1.1, sky: '#a898ff', gnd: '#6a5a7a', fog: '#6f5a9a', hemi: 1.25 });
  if (mode !== 'day') { L.sun.position.set(6 - 70, 22, 6 - 30); }
  scene.add(K.ground(1400, mode === 'twilight' ? '#5fae52' : '#7bd35a'));
  const sand = new THREE.Mesh(new THREE.CircleGeometry(9, 48), mat('#f3dcaa', { rough: 1 })); sand.rotation.x = -Math.PI / 2; sand.position.set(0, .03, 2); sand.receiveShadow = true; scene.add(sand);
  const red = mat('#e53935', { rough: .5 }), yel = mat('#ffca28', { rough: .4 }), blu = mat('#1e88e5', { rough: .5 });
  const plat = box(3.4, .4, 3.4, blu, .08); plat.position.set(0, SLIDE_TOP - .2, 0); scene.add(plat);
  for (const [x, z] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) { const p = cyl(.18, .18, SLIDE_TOP + 4.8, red, 10); p.position.set(x, (SLIDE_TOP + 4.8) / 2, z); scene.add(p); }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.8, 4), yel); roof.position.set(0, SLIDE_TOP + 5.7, 0); roof.rotation.y = Math.PI / 4; roof.castShadow = true; scene.add(roof);
  const len = Math.hypot(SLIDE_TOP - .8, 9); const ch = box(2.4, .25, len, yel, .08); ch.position.set(0, (SLIDE_TOP + .8) / 2 - .1, 1.7 + 4.5); ch.rotation.x = Math.atan2(SLIDE_TOP - .8, 9); scene.add(ch);
  for (const s of [-1, 1]) { const sd = box(.2, .7, len, yel, .05); sd.position.set(s * 1.2, (SLIDE_TOP + .8) / 2 + .25, 1.7 + 4.5); sd.rotation.x = ch.rotation.x; scene.add(sd); }
  for (const s of [-1, 1]) { const rl = box(.2, SLIDE_TOP + .6, .2, red); rl.position.set(s * .9, (SLIDE_TOP + .6) / 2, -2.2); scene.add(rl); }
  for (let i = 1; i < 7; i++) { const rg = box(1.8, .14, .18, mat('#fafafa')); rg.position.set(0, i * SLIDE_TOP / 7, -2.2); scene.add(rg); }
  const sw = new THREE.Group(); const sm = mat('#8e24aa', { rough: .5 }); for (const x of [-4, 4]) for (const z of [-1, 1]) { const l = box(.25, 8.6, .25, sm); l.position.set(x, 4.1, z * 1.6); l.rotation.x = z * .18; sw.add(l); } const bar = box(8.4, .3, .3, sm); bar.position.y = 8.2; sw.add(bar);
  for (const x of [-1.8, 1.8]) { const seat = box(1.6, .2, .8, mat('#263238')); seat.position.set(x, 2, 0); sw.add(seat); for (const s of [-.7, .7]) { const rp = box(.06, 6.2, .06, mat('#9e9e9e')); rp.position.set(x + s, 5.1, 0); sw.add(rp); } }
  sw.traverse(m => { if (m.isMesh) m.castShadow = true; }); sw.position.set(-14, 0, -2); scene.add(sw);
  scene.add(K.grass({ cx: 6, cz: 6, r: 40, n: 48000, colors: mode === 'twilight' ? ['#3f7d36', '#4a8c3e', '#356d2e'] : undefined, exclude: (x, z) => Math.hypot(x, z - 2) < 9.3 || (Math.abs(x + 14) < 4.6 && Math.abs(z + 2) < 2.4) }));
  scene.add(K.flowers({ x: 14, z: -4, w: 8, d: 2, n: 260 })); scene.add(K.flowers({ x: -6, z: 12, w: 6, d: 2, n: 200, seed: 9 }));
  for (let i = 0; i < 7; i++) { const t = K.roundTree(1.1 + r() * .3, ['#5cb85c', '#4caf50', '#7cc94a'][i % 3], r); t.position.set((i % 2 ? 1 : -1) * (20 + r() * 8), 0, -20 + i * 5); scene.add(t); }
  return { L };
}
const M_P = [6.0, 0, 8.0], D_P = [9.2, 0, 6.2];

export const SHOTS = {
  // ---------------- L0 ----------------
  hook_peel(c) {
    S.schoolyard(c); noSchoolSign(c); const m = milo(c, 3.0, 0, 6.4, .25); const d = dusk(c, 5.6, 0, 5.0, -.25);
    return t => { frame(c, t, [[3.0, 6.4], [5.6, 5.0]], { az: .1 });
      const u = smooth(.15, c.I.dur * .9, t); d.flat(1 - u); d.reset(); d.idle(t); d.setFace(u > .9 ? 'happy' : 'smile');
      m.reset(); m.idle(t); m.setFace(u > .4 ? 'shock' : 'smile'); };
  },
  hook_help(c) {
    S.schoolyard(c); noSchoolSign(c); const m = milo(c, 3.0, 0, 6.4, .25); const d = dusk(c, 5.6, 0, 5.0, -.25); const bg = bag(); const fix = holdIn(d, bg, 'R', [0, -2.2, .5]);
    return t => { frame(c, t, [[3.0, 6.4], [5.6, 5.0]], { az: -.1 });
      d.reset(); d.idle(t); const u = d.userData; u.armR.rotation.x = -1.0; u.armL.rotation.z = -2.4 - Math.sin(t * 9) * .2; fix(); d.setFace('happy');
      m.reset(); m.idle(t); m.cheer(t); m.setFace('happy'); };
  },
  // ---------------- L1 ----------------
  milo_intro(c) {
    bedroom(c); const m = milo(c, ...M_B, .15);
    return t => { frame(c, t, [[M_B[0], M_B[2]]], { az: .12 });
      m.reset(); m.idle(t); m.wave(t, 'R'); m.blinkAt(t, 'happy'); };
  },
  shadow_peel(c) {
    bedroom(c); const m = milo(c, ...M_B, .35); const d = dusk(c, ...D_B, -.3); const sp = K.sparkles(40, LAV, 5); c.scene.add(sp);
    const tp = w(c, 'peeled', 0, .4);
    return t => { frame(c, t, [[M_B[0], M_B[2]], [D_B[0], D_B[2]]], { az: .15 });
      const u = smooth(tp - .1, c.I.dur - .15, t); d.flat(1 - u); d.reset(); d.setFace(u > .95 ? 'happy' : 'smile');
      m.reset(); m.idle(t); m.userData.head.rotation.y = .5; m.setFace(u > .2 ? 'shock' : 'smile'); m.userData.armL.rotation.z = -.6 * smooth(tp, tp + .4, t);
      sp.position.set(D_B[0], 2, D_B[2]); sp.visible = t > tp; sp.burst((t - tp) * .8 + .05, 5); };
  },
  // ---------------- L2 ----------------
  dusk_wave(c) {
    bedroom(c); const m = milo(c, ...M_B, .35); const d = dusk(c, ...D_B, -.3); const tn = w(c, 'dusk', 0, 1.0);
    return t => { frame(c, t, [[M_B[0], M_B[2]], [D_B[0], D_B[2]]], { az: .1 });
      d.reset(); d.idle(t); d.wave(t, 'R'); d.setFace('happy');
      m.reset(); m.idle(t); m.userData.head.rotation.y = .45; m.setFace(t > tn ? 'happy' : 'shock');
      popAt(c, 'DUSK', LAV, [D_B[0], 8.4, D_B[2]], tn, t, 0, 140); };
  },
  // ---------------- L3 ----------------
  clean_fly(c) {
    bedroom(c); const m = milo(c, .4, 0, 3.6, -.6); const d = dusk(c, -4, 0, 0, 0); const ts = toys(); const R = rng(9);
    const from = ts.map((o, i) => [-8.4 + i * 1.0 + R() * .4, o.geometry.type === 'SphereGeometry' ? .55 : .48, -2.6 + (i % 3) * 2.0 + R()]);
    ts.forEach((o, i) => { c.scene.add(o); o.position.set(...from[i]); o.rotation.y = R() * 3; });
    const BX = [TOYBOX[0], 3.0, TOYBOX[2]];
    return t => { frame(c, t, [[.4, 3.6], [-8.2, -5.4], [-6, 0]], { az: .45, margin: 1.0, fy: .42 });
      c.ov.speed = .5;
      ts.forEach((o, i) => { const t0 = .05 + i * .14, k = smooth(t0, t0 + .32, t); const f = from[i]; o.visible = k < .97; o.position.set(lerp(f[0], BX[0], k), lerp(f[1], BX[1], k) + Math.sin(k * Math.PI) * 3.0, lerp(f[2], BX[2], k)); o.rotation.x = k * 6; });
      const ci = Math.min(ts.length - 1, Math.floor(t / .14)); const tg = from[ci]; d.position.x = lerp(d.position.x, tg[0] + .8, .35); d.position.z = lerp(d.position.z, tg[2] + 1.4, .35); d.rotation.y = -.6 + Math.sin(t * 9) * .6;
      d.reset(); d.run(t * 1.6); d.setFace('determined');
      m.reset(); m.idle(t); m.setFace('shock'); m.userData.head.rotation.y = -.3; };
  },
  clean_done(c) {
    bedroom(c); const m = milo(c, ...M_B, .35); const d = dusk(c, ...D_B, -.3); const sp = K.sparkles(60, '#fff3a0', 7); c.scene.add(sp); const ts = w(c, 'seconds', 0, .5);
    return t => { frame(c, t, [[M_B[0], M_B[2]], [D_B[0], D_B[2]]], { az: .1 });
      d.reset(); d.idle(t); d.raise('R', .8); d.setFace('smug'); m.reset(); m.idle(t); m.cheer(t); m.setFace('happy');
      sp.position.set(-2, 5.5, 1); sp.burst((t % 1.0) + .05, 7); popAt(c, '10 SECONDS!', YEL, [-1.2, 9.4, 1.6], ts, t, 0, 110); };
  },
  // ---------------- L4 ----------------
  mom_pay(c) {
    bedroom(c); const m = milo(c, -2.4, 0, 3.2, .55); const mo = add(c, MK.mom(), 1.4, 0, .4, -.9, 1.0); const d = dusk(c, -2.4, 0, 2.6, .55); d.flat(1); d.position.x += -.6;
    const bl = bill('$5'); bl.scale.setScalar(1.3); const fix = holdIn(m, bl, 'R', [0, -2.35, 0]); const tp = w(c, 'gave', 0, 1.4);
    return t => { frame(c, t, [[-2.4, 3.2], [1.4, .4]], { az: .3 });
      mo.reset(); mo.idle(t); const give = smooth(tp - .4, tp, t) * (1 - smooth(tp + .5, tp + .9, t)); mo.userData.armR.rotation.x = -1.3 * give; mo.talk(t, 'happy');
      const r = smooth(tp + .1, tp + .45, t); m.reset(); m.idle(t); m.userData.armR.rotation.x = -2.75 * r; m.userData.armR.rotation.z = .25 * r; fix(); bl.visible = t > tp; m.blinkAt(t, t > tp ? 'happy' : 'smug');
      d.reset(); popAt(c, '+$5', GRN, [-2.4, 7.4, 3.2], tp + .2, t, .1); if (t > tp + .2) setCounter(c, 5, tp + .2, t); };
  },
  // ---------------- L5 ----------------
  idea(c) {
    bedroom(c); const m = milo(c, ...M_B, .35); const d = dusk(c, ...D_B, -.3); const ti = w(c, 'idea', 0, .6);
    return t => { frame(c, t, [[M_B[0], M_B[2]], [D_B[0], D_B[2]]], { az: -.05 });
      m.reset(); m.idle(t); m.raise('R', smooth(ti - .3, ti, t) * .7); m.setFace(t > ti ? 'happy' : 'smug'); d.reset(); d.idle(t); d.setFace('smile'); d.userData.head.rotation.y = -.4;
      popAt(c, 'IDEA!', YEL, [-3.2, 8.6, 2.6], ti, t, 0, 130); setCounter(c, 5, -1, t); };
  },
  help_sign(c) {
    yard(c); stand(c, 'SHADOW HELP $5', STAND[0], STAND[2], { size: 96 }); const m = milo(c, STAND[0] - 1.3, 0, STAND[2] - 1.9, .1); const d = dusk(c, STAND[0] + 1.4, 0, STAND[2] - 2.6, -.2);
    return t => { frame(c, t, [[STAND[0] - 3.0, STAND[2]], [STAND[0] + 3.0, STAND[2]]], { az: 0, fy: .44, margin: .9 });
      m.reset(); m.idle(t); m.point('R'); m.userData.armR.rotation.x = -.9; m.blinkAt(t, 'happy'); d.reset(); d.idle(t); d.wave(t, 'R'); d.setFace('happy'); };
  },
  // ---------------- L6 ----------------
  groceries(c) {
    yard(c); const j = add(c, MK.june(), -2.6, 0, 2, .15, 1.0); const d = dusk(c, 1.0, 0, 1.0, -.1); const bg = bag(); const fix = holdIn(d, bg, 'R', [-.75, -2.0, .75]);
    return t => { frame(c, t, [[-2.6, 2.6], [1.0, 1.6]], { az: .15 });
      const z = 1.0 + t * 1.3; d.position.z = z; j.position.z = 2 + t * 1.3; d.reset(); d.walk(t, .9, .45); carryPose(d); fix(); bg.rotation.set(1.25, 0, 0); d.setFace('happy');
      j.reset(); j.walk(t + .5, .9, .4); j.talk(t, 'happy'); setCounter(c, 5, -1, t); };
  },
  june_pay(c) {
    yard(c); const j = add(c, MK.june(), -2.0, 0, 4.6, .7, 1.0); const m = milo(c, 2.0, 0, 6.4, -.45); const d = dusk(c, -.6, 0, 1.6, .2); const bg = bag(); const fix = holdIn(d, bg, 'R', [-.75, -2.0, .75]);
    const bl = bill('$5'); bl.scale.setScalar(1.3); const fixB = holdIn(m, bl, 'R', [0, -2.35, 0]); const tp = w(c, 'june', 0, .3) + .25;
    return t => { frame(c, t, [[-2.0, 4.6], [2.0, 6.4], [-.6, 1.6]], { az: .2 });
      j.reset(); j.idle(t); j.userData.armL.rotation.x = -1.3 * (1 - smooth(tp + .3, tp + .7, t)); j.blinkAt(t, 'happy');
      const r = smooth(tp, tp + .35, t); m.reset(); m.idle(t); m.userData.armR.rotation.x = -2.75 * r; m.userData.armR.rotation.z = .25 * r; fixB(); bl.visible = t > tp; m.setFace(t > tp ? 'happy' : 'smile');
      d.reset(); d.idle(t); carryPose(d); fix(); bg.rotation.set(1.25, 0, 0); d.setFace('smile');
      popAt(c, '+$5', GRN, [2.0, 7.6, 6.4], tp + .15, t, .1); setCounter(c, t > tp + .15 ? 10 : 5, tp + .15, t); };
  },
  // ---------------- L7 ----------------
  wash_car(c) {
    yard(c); const cr = car1('#ef5350'); cr.position.set(-9, 0, 2); c.scene.add(cr); const d = dusk(c, -5.4, 0, 3.4, -Math.PI / 2 + .35); const sg = sponge(); holdIn(d, sg, 'R', [0, -2.0, .3]);
    bubbles(c, [[-6.85, 2.2, 4.4, .35], [-6.8, 2.8, 3.2, .3], [-6.85, 1.6, 2.5, .4], [-6.9, 2.6, 1.4, .28], [-6.8, 1.4, 5.2, .3], [-6.85, 3.2, 4.8, .22]]);
    const tc = w(c, 'cars', 0, .3) - .05;
    return t => { frame(c, t, [[-5.4, 3.4], [-8.0, 5.5]], { az: .75 });
      d.reset(); d.idle(t); const u = d.userData; u.armR.rotation.x = -1.35 + Math.sin(t * 14) * .25; u.armR.rotation.z = Math.cos(t * 14) * .3; d.setFace('determined');
      popAt(c, '+$5', GRN, [-5.4, 7.6, 3.4], tc, t, .1); setCounter(c, t > tc ? 15 : 10, tc, t); };
  },
  rake_leaves(c) {
    yard(c); leafPile(c, 4.0, -2.0, 2.6, 3, 60); leafPile(c, 9.6, -3.4, 1.8, 5, 34); const d = dusk(c, 6.8, 0, 1.0, -.55); const rk = rake(); d.userData.armR.add(rk); rk.position.set(0, -1.6, .4);
    const m = milo(c, 1.2, 0, 1.6, .5); const tl = w(c, 'leaves', 0, 1.2);
    return t => { frame(c, t, [[6.8, 1.0], [1.2, 1.6], [4.0, -2.0]], { az: .15 });
      d.reset(); d.idle(t); const s = Math.sin(t * 7); d.userData.armR.rotation.x = -.55 + s * .3; d.userData.armL.rotation.x = -.6 + s * .3; rk.rotation.x = .35 + s * .2; d.setFace('happy');
      m.reset(); m.idle(t); m.cheer(t); m.setFace('happy');
      popAt(c, '+$5', GRN, [6.8, 7.8, 1.0], tl, t, .1); setCounter(c, t > tl ? 20 : 15, tl, t); };
  },
  // ---------------- L8 ----------------
  money_200(c) {
    bedroom(c); const m = milo(c, ...M_B, .35); const d = dusk(c, ...D_B, -.3); const sp = K.sparkles(60, '#b9f6ca', 12); c.scene.add(sp);
    const stacks = [0, 1, 2].map(i => { const s = box(1.6, 1, .8, mat('#ffffff', { rough: .6, map: K.signTex('$ $ $', { bg: '#81c784', color: '#1b5e20', size: 110, border: '#2e7d32', w: 512, h: 256 }) }), .05); s.position.set(-3.9 + i * 1.75, 0, 5.0); s.rotation.y = .15; c.scene.add(s); return s; });
    const td = w(c, 'dollars', 0, c.I.dur - .4); const tend = Math.min(c.I.dur - .3, td + .1);
    return t => { frame(c, t, [[M_B[0], M_B[2]], [D_B[0], D_B[2]]], { az: .1 });
      const u = smooth(.05, tend, t); const v = 20 + Math.round(u * 36) * 5; const done = v >= 200;
      m.reset(); if (done) m.cheer(t); else m.idle(t); m.setFace(done ? 'happy' : 'smug'); d.reset(); d.idle(t); if (done) d.cheer(t + .3); d.setFace(done ? 'happy' : 'smile');
      stacks.forEach((s, i) => { const h = .1 + 1.6 * clamp(u * 3 - i); s.scale.y = h; s.position.y = h / 2; });
      sp.visible = done; if (done) { sp.position.set(-2.2, 6.5, 3); sp.burst((t - tend) + .05, 5); }
      c.ov.counter = { value: v, dir: 1, pop: done ? Math.max(0, 1 - (t - tend) / .2) : 0 }; };
  },
  // ---------------- L9 ----------------
  shadow_boss(c) {
    S.schoolyard(c); noSchoolSign(c); const m = milo(c, 3.2, 0, 6.2, .2); const d = dusk(c, 5.8, 0, 4.8, -.2); const sp = K.sparkles(70, '#fff3a0', 12); c.scene.add(sp); const tb = w(c, 'shadow', 0, .5);
    const ks = [[1.8, 1.6, .6, 31], [7.0, 1.2, -.6, 32], [2.8, -1.8, .4, 33], [6.0, -2.2, -.4, 34], [4.4, -4.4, 0, 35]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry));
    return t => { frame(c, t, [[3.2, 6.2], [5.8, 4.8]], { az: 0, margin: 2.6 });
      m.reset(); m.cheer(t); m.setFace('happy'); d.reset(); d.cheer(t + .4); d.setFace('happy');
      ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .7); q.setFace('happy'); }); sp.position.set(4.4, 7.5, 5.6); sp.burst((t % 1.1) + .1, 6);
      popAt(c, 'SHADOW BOSS', YEL, [4.4, 9.8, 5.6], tb, t, 0, 115); setCounter(c, 200, -1, t); };
  },
  // ---------------- L10 ----------------
  dusk_own(c) {
    room(c);
    const m = milo(c, ...SEAT(0, 0), Math.PI); const d = dusk(c, -8.6, 0, 2.6, Math.PI);
    const ks = [[0, 1, 3], [1, 1, 8]].map(([cl, rw, i]) => kid(c, i, ...SEAT(cl, rw), Math.PI));
    return t => { cam(c, t, [-1.6, 8.6, -15.3], [-7.8, 3.4, -2.6], 42, .04);
      const u = smooth(.2, c.I.dur, t); d.position.set(lerp(-7.4, -6.0, u), 0, lerp(-2.4, -3.9, u)); d.rotation.y = 2.45; d.reset(); if (u > 0 && u < 1) d.walk(t, .9, .5); else d.idle(t); d.setFace('smug');
      m.reset(); m.sit(); m.idle(t, .3); m.userData.head.rotation.y = .5 * smooth(.3, 1.0, t); m.setFace('shock'); ks.forEach((q, i) => { q.reset(); q.sit(); q.idle(t + i, .3); q.blinkAt(t + i, 'smile'); }); };
  },
  // ---------------- L11 ----------------
  jar_knock(c) {
    room(c, true); const jar = cookieJar(); const piv = new THREE.Group(); piv.position.set(-5.2, 3.4, -9.0); jar.position.set(0, 0, -1.0); piv.add(jar); c.scene.add(piv);
    const d = dusk(c, -3.0, 0, -9.4, -1.25); const ck = cookies(c, -5.2, -6.0, 7); const tk = w(c, 'knocked', 0, .3) + .1, tf = w(c, 'jar', 0, .9);
    return t => { frame(c, t, [[-5.6, -10], [-3.0, -9.4], [-5.2, -6]], { az: .3, hy: 4.0, fy: .4 });
      d.reset(); d.idle(t); const sw = smooth(tk - .25, tk, t); d.userData.armR.rotation.x = -1.4 * sw; d.userData.armR.rotation.z = .6 * sw; d.setFace(t > tf ? 'shock' : 'smug');
      const k = smooth(tk, tf, t); piv.rotation.x = 1.5 * k; piv.position.y = 3.4 - 3.3 * smooth(tf - .25, tf, t); piv.position.z = -9.0 + 2.0 * smooth(tk, tf, t); ck.visible = t > tf; };
  },
  blamed(c) {
    room(c, true); const T = add(c, MK.teacher(), -10.0, 0, -5.4, 1.1, 1.05); const m = milo(c, -4.6, 0, -3.4, -.55); const d = dusk(c, -4.6, 0, -3.7, -.55); d.flat(1);
    const jar = cookieJar(); jar.rotation.x = Math.PI / 2; jar.position.set(-5.4, 1.0, -7.0); c.scene.add(jar); cookies(c, -5.2, -6.0, 7);
    const ks = [[-7.6, -13.4, .3, 6], [-2.4, -11.0, -.4, 5]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry));
    return t => { frame(c, t, [[-10.0, -5.4], [-4.6, -3.4]], { az: .3 });
      T.reset(); T.idle(t); T.point('R'); T.setFace('angry'); m.reset(); m.idle(t); m.setFace('nervous'); m.shrug(t); d.reset();
      ks.forEach((q, i) => { q.reset(); q.idle(t + i); q.setFace('shock'); }); };
  },
  // ---------------- L12 ----------------
  dusk_sulk(c) {
    bedroom(c, { night: true }); const m = milo(c, 1.2, 0, 4.4, -.5); const d = dusk(c, -4.4, 0, -1.4, -2.6);
    return t => { frame(c, t, [[1.2, 4.4], [-4.4, -1.4]], { az: .35 });
      d.reset(); d.sit(); d.position.y = -1.1 * KS; d.userData.head.rotation.x = .35; d.userData.armL.rotation.x = d.userData.armR.rotation.x = -1.0; d.setFace('sad');
      m.reset(); m.idle(t); m.userData.head.rotation.y = -.3; m.blinkAt(t, 'sad'); };
  },
  // ---------------- L13 ----------------
  milo_realize(c) {
    bedroom(c, { night: true }); const m = milo(c, 1.2, 0, 4.4, -.3); const tg = w(c, 'got', 0, .2);
    return t => { frame(c, t, [[1.2, 4.4]], { az: .1 });
      m.reset(); m.idle(t); m.setFace(t > tg ? 'shock' : 'sad'); popAt(c, '!', YEL, [1.2, 8.2, 4.4], tg, t, 0, 150); };
  },
  dusk_tired(c) {
    bedroom(c, { night: true }); const d = dusk(c, -4.4, 0, -1.4, .9); const te = w(c, 'every', 0, .6), tt = w(c, 'tired', 0, 1.6);
    return t => { frame(c, t, [[-4.4, -1.4]], { az: .2, hy: 3.4, minD: 10.5 });
      d.reset(); d.sit(); d.position.y = -1.1 * KS; d.userData.head.rotation.x = .2; d.userData.torso.rotation.x = .12; d.userData.armL.rotation.x = d.userData.armR.rotation.x = -.9;
      d.setFace(t > tt - .1 ? 'yawn' : (Math.sin(t * 2) > .9 ? 'blink' : 'sad')); popAt(c, 'EVERY DAY', LAV, [-4.4, 6.6, -1.4], te, t, 0, 110); };
  },
  // ---------------- L14 ----------------
  closed_sign(c) {
    yard(c); stand(c, 'CLOSED', STAND[0], STAND[2], { bg: '#ffffff', color: '#e53935', size: 130 }); const m = milo(c, STAND[0] - 1.3, 0, STAND[2] - 1.9, .1); const d = dusk(c, STAND[0] + 1.4, 0, STAND[2] - 2.6, -.2);
    return t => { frame(c, t, [[STAND[0] - 3.0, STAND[2]], [STAND[0] + 3.0, STAND[2]]], { az: 0, fy: .44, margin: .9 });
      m.reset(); m.idle(t); m.point('R'); m.userData.armR.rotation.x = -.9; m.setFace('smile'); d.reset(); d.idle(t); d.setFace(Math.sin(t * 3) > .95 ? 'blink' : 'shock'); };
  },
  day_off(c) {
    yard(c); const m = milo(c, 5.2, 0, 3.6, .45); const d = dusk(c, 8.4, 0, 2.6, -.5); const sp = K.sparkles(50, LAV, 3); c.scene.add(sp); const tg = w(c, 'day', 0, .4);
    return t => { frame(c, t, [[5.2, 3.6], [8.4, 2.6]], { az: .1 });
      m.reset(); m.idle(t); m.point('R'); m.userData.armR.rotation.y = -.4; m.setFace('happy'); d.reset(); if (t > tg) d.cheer(t); else d.idle(t); d.setFace(t > tg ? 'happy' : 'shock');
      sp.position.set(8.4, 6, 2.6); sp.visible = t > tg; sp.burst((t - tg) + .05, 5); popAt(c, 'DAY OFF!', YEL, [7.0, 9.4, 3.0], tg, t, 0, 120); };
  },
  // ---------------- L15 ----------------
  play_tag(c) {
    park(c); const m = milo(c, ...M_P, 0); const d = dusk(c, ...D_P, 0); const tt = w(c, 'tag', 0, .6);
    return t => { frame(c, t, [[4.6, 7.0], [10.6, 7.0]], { az: 0, margin: 1.4 });
      const a = t * 2.2; d.position.set(7.6 + Math.cos(a) * 3.0, 0, 7.0 + Math.sin(a) * 1.6); d.rotation.y = Math.atan2(-Math.sin(a) * 3.0, Math.cos(a) * 1.6);
      const b = a - .9; m.position.set(7.6 + Math.cos(b) * 3.0, 0, 7.0 + Math.sin(b) * 1.6); m.rotation.y = Math.atan2(-Math.sin(b) * 3.0, Math.cos(b) * 1.6);
      d.reset(); d.run(t); d.setFace('happy'); m.reset(); m.run(t + .3); m.userData.armR.rotation.x = -1.5; m.setFace('happy'); popAt(c, 'TAG!', YEL, [7.6, 9.2, 7.0], tt, t, 0, 130); };
  },
  // ---------------- L16 ----------------
  dusk_laugh(c) {
    park(c); const d = dusk(c, ...D_P, -.35); const m = milo(c, 5.8, 0, 8.6, .55);
    return t => { frame(c, t, [[D_P[0], D_P[2]], [5.8, 8.6]], { az: .1 });
      d.reset(); d.idle(t); d.userData.hips.position.y = 2 + Math.abs(Math.sin(t * 8)) * .18; d.userData.torso.rotation.x = -.15 + Math.sin(t * 16) * .05; d.userData.armL.rotation.z = -.5; d.userData.armR.rotation.z = .5; d.setFace(Math.sin(t * 16) > 0 ? 'happy' : 'talkA');
      m.reset(); m.idle(t); m.setFace('happy'); m.userData.head.rotation.y = .4; };
  },
  // ---------------- L17 ----------------
  sunset(c) {
    park(c, 'sunset'); const m = milo(c, ...M_P, .35); const d = dusk(c, ...D_P, -.25);
    return t => { frame(c, t, [[M_P[0], M_P[2]], [D_P[0], D_P[2]]], { az: .2, fy: .4 });
      m.reset(); m.idle(t); m.blinkAt(t, 'smile'); d.reset(); d.idle(t); d.blinkAt(t, 'smile'); };
  },
  dusk_fade(c) {
    park(c, 'sunset'); const m = milo(c, ...M_P, .55); const d = dusk(c, ...D_P, -.25); const tf = w(c, 'fade', 0, .9);
    return t => { frame(c, t, [[M_P[0], M_P[2]], [D_P[0], D_P[2]]], { az: .2 });
      const a = 1 - .78 * smooth(.2, c.I.dur - .1, t); d.fade(a); d.reset(); d.idle(t); d.setFace('shock'); d.userData.armL.rotation.z = -.4; m.reset(); m.idle(t); m.setFace(t > .4 ? 'shock' : 'smile'); m.userData.head.rotation.y = .4; };
  },
  // ---------------- L18 ----------------
  milo_worry(c) {
    park(c, 'twilight'); const m = milo(c, ...M_P, .3); const d = dusk(c, ...D_P, -.25); d.fade(.18);
    return t => { frame(c, t, [[M_P[0], M_P[2]], [D_P[0], D_P[2]]], { az: .15 });
      m.reset(); m.idle(t); m.setFace('nervous'); m.userData.head.rotation.y = .35 + Math.sin(t * 3) * .1; d.reset(); d.idle(t); d.setFace('sad'); };
  },
  // ---------------- L19 ----------------
  grab_light(c) {
    park(c, 'twilight'); const m = milo(c, ...M_P, .3); const fl = flashlight(); m.userData.armR.add(fl); fl.position.set(0, -1.95, .2); const tg = w(c, 'grabbed', 0, .2);
    return t => { frame(c, t, [[M_P[0], M_P[2]], [M_P[0] + 1.4, M_P[2] + 2]], { az: .9, minD: 12 });
      m.reset(); m.idle(t); const r = smooth(tg, tg + .4, t); m.userData.armR.rotation.x = -.3 - 1.6 * r; m.userData.armR.rotation.z = .35 * r; m.setFace('determined'); };
  },
  point_light(c) {
    park(c, 'twilight'); const m = milo(c, ...M_P, .55); const fl = flashlight(); m.userData.armR.add(fl); fl.position.set(0, -1.95, .2); const d = dusk(c, ...D_P, -.6); const bm = beam(c);
    const tp = w(c, 'pointed', 0, .1), tg = w(c, 'ground', 0, .8);
    return t => { frame(c, t, [[M_P[0], M_P[2]], [D_P[0], D_P[2]], [8.9, 7.1]], { az: .3 });
      m.reset(); m.idle(t); m.userData.armR.rotation.x = -1.15; m.setFace('determined');
      const on = smooth(tp, tp + .1, t); m.updateMatrixWorld(true); const lp = new THREE.Vector3(0, -1.52, 0); fl.localToWorld(lp); bm(lp.toArray(), [D_P[0] - .3, 0, D_P[2] + .9], on);
      const a = .18 + .55 * smooth(tg - .2, c.I.dur, t); d.fade(a); d.reset(); d.idle(t); d.setFace('sad'); };
  },
  // ---------------- L20 ----------------
  dusk_back(c) {
    park(c, 'twilight'); const m = milo(c, ...M_P, .55); const fl = flashlight(); m.userData.armR.add(fl); fl.position.set(0, -1.95, .2); const d = dusk(c, ...D_P, -.6); const bm = beam(c); const sp = K.sparkles(60, LAV, 4); c.scene.add(sp);
    const tf = w(c, 'friend', 0, 1.2);
    return t => { frame(c, t, [[M_P[0], M_P[2]], [D_P[0], D_P[2]]], { az: .3 });
      const hug = smooth(tf - .5, tf, t); const dx = lerp(D_P[0], M_P[0] + 1.6, hug), dz = lerp(D_P[2], M_P[2] - .8, hug); d.position.set(dx, 0, dz); d.rotation.y = lerp(-.6, face2(dx, dz, M_P[0], M_P[2]), hug);
      d.fade(Math.min(1, .73 + t * .6)); d.reset(); if (hug > 0 && hug < 1) d.walk(t, 1, .5); else d.idle(t); d.setFace('happy');
      m.reset(); m.idle(t); m.userData.armR.rotation.x = -1.15 * (1 - hug) - .4 * hug; m.userData.armL.rotation.x = -1.2 * hug; m.userData.armL.rotation.z = -.4 * hug; m.setFace(hug > .3 ? 'happy' : 'smile');
      if (hug > .5) { d.userData.armL.rotation.x = d.userData.armR.rotation.x = -1.2; d.userData.armR.rotation.z = -.4; }
      m.updateMatrixWorld(true); const lp = new THREE.Vector3(0, -1.52, 0); fl.localToWorld(lp); bm(lp.toArray(), [lerp(D_P[0] - .3, M_P[0] + 1.6, hug), 0, lerp(D_P[2] + .9, M_P[2] + .3, hug)], 1 - .5 * hug);
      sp.position.set(dx, 3, dz); sp.visible = t < 1.0; sp.burst(t * .8 + .05, 5); };
  },
  // ---------------- L21 ----------------
  now_work(c) {
    yard(c); stand(c, 'OPEN SUNDAYS', STAND[0], STAND[2], { size: 100 }); leafPile(c, 4.6, 4.4, 2.2, 7, 46); const d = dusk(c, 6.8, 0, 6.8, -.6); const rk = rake(); d.userData.armR.add(rk); rk.position.set(0, -1.6, .4);
    return t => { frame(c, t, [[6.8, 6.8], [STAND[0], STAND[2]], [4.6, 4.4]], { az: .05, fy: .42 });
      d.reset(); d.idle(t); const s = Math.sin(t * 7); d.userData.armR.rotation.x = -.55 + s * .3; d.userData.armL.rotation.x = -.6 + s * .3; rk.rotation.x = .35 + s * .2; d.setFace('smile'); };
  },
  now_play(c) {
    park(c); const m = milo(c, ...M_P, .3); const d = dusk(c, ...D_P, -.3);
    return t => { frame(c, t, [[M_P[0], M_P[2]], [D_P[0], D_P[2]]], { az: .1 });
      m.reset(); m.cheer(t); m.setFace('happy'); d.reset(); d.cheer(t + .35); d.setFace('happy'); };
  },
  // ---------------- L22 ----------------
  milo_ask(c) {
    park(c); const m = milo(c, ...M_P, .1); const d = dusk(c, ...D_P, -.35);
    return t => { frame(c, t, [[M_P[0], M_P[2]], [D_P[0], D_P[2]]], { az: .1 });
      m.reset(); m.idle(t); m.point('R'); m.blinkAt(t, 'smug'); d.reset(); d.idle(t); d.wave(t, 'L'); d.blinkAt(t, 'happy');
      c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); };
  },
};
