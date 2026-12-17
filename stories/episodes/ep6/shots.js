// Episode 6: "The Nap Queen" — every time Nora yawns, everyone around her falls asleep.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng } = K;
const { CAST } = S;

// ---------- cast ----------
const NS = .9, MS = .66;
const MK = {
  nora: () => K.person({ top: '#8e5cd9', pants: '#263a5e', hair: 'curly', hairColor: '#2b1a10', skin: K.SKIN.tan, lashes: true, shoes: '#ffd54f', seed: .5 }),
  max: () => K.person({ style: 'hoodie', top: '#4fc3f7', topDark: '#29a0d8', pants: '#5d4037', hair: 'spiky', hairColor: '#2b1a10', skin: K.SKIN.tan, shoes: '#ff7043', seed: 2.1 }),
  dad: () => K.person({ top: '#43a047', pants: '#37474f', hair: 'default', hairColor: '#2b1a10', skin: K.SKIN.tan, glasses: true, shoes: '#3e2723', seed: 1.6 }),
  mom: () => K.person({ style: 'cardigan', top: '#ef5350', inner: '#fff8e1', pants: '#4a148c', hair: 'bun', hairColor: '#2b1a10', skin: K.SKIN.tan, lashes: true, shoes: '#ad1457', seed: 1.2 }),
};

// ---------- helpers ----------
const YEL = '#ffd84a', LIL = '#c3a6ff', ZC = '#bfe3ff';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
const face2 = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
function nora(c, x, y, z, ry = 0) { return add(c, MK.nora(), x, y, z, ry, NS); }
function popAt(c, text, color, world, t0, t, dx = 0, size = 130) { if (t < t0) return; const [x, y] = c.project(...world); c.ov.pops.push({ text, color, x: clamp(x + dx, .3, .7), y: clamp(y, .24, .5), age: t - t0, size }); }
function handWorld(p, side = 'R') { p.updateMatrixWorld(true); const v = new THREE.Vector3(); (side === 'R' ? p.userData.armR : p.userData.armL).children[1].getWorldPosition(v); return v; }
function headWorld(p) { p.updateMatrixWorld(true); const v = new THREE.Vector3(); p.userData.head.children[1].getWorldPosition(v); return v; }
function chair(c, x, z, ry = 0, col = '#ff7043') { const g = new THREE.Group(); const s = box(3, .3, 2.6, mat(col), .08); s.position.y = 2.05; g.add(s); const b = box(3, 3, .3, mat(col), .08); b.position.set(0, 3.5, -1.2); g.add(b); for (const [lx, lz] of [[-1.3, -1.1], [1.3, -1.1], [-1.3, 1.1], [1.3, 1.1]]) { const l = box(.22, 2, .22, mat('#90a4ae')); l.position.set(lx, 1, lz); g.add(l); } g.position.set(x, 0, z); g.rotation.y = ry; c.scene.add(g); return g; }
// yawn: arms stretch up, head tips back, big open mouth; returns 0..1 strength
function yawnK(t, t0, len) { return smooth(t0 - .22, t0 + .12, t) * (1 - smooth(t0 + len - .25, t0 + len, t)); }
function yawnPose(p, t, t0, len = 1.1, base = 'smile', arms = true) {
  const k = yawnK(t, t0, len), u = p.userData;
  if (arms) { u.armL.rotation.z += -2.45 * k; u.armR.rotation.z += 2.45 * k; u.armL.rotation.x += -.2 * k; u.armR.rotation.x += -.2 * k; }
  u.head.rotation.x += -.26 * k; u.torso.rotation.x += -.05 * k; p.setFace(k > .3 ? 'yawn' : base); return k;
}
// sleepy wave: two lilac rings spreading over the floor from the yawner
function yawnWave(c, color = LIL) {
  const rs = [0, 1].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 72), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.visible = false; c.scene.add(r); return r; });
  return (t, t0, x, y, z, R = 14) => rs.forEach((r, i) => { const a = t - t0 - i * .3; r.visible = a > 0 && a < 1.4; if (!r.visible) return; r.position.set(x, y + .06, z); r.scale.setScalar(.6 + a / 1.4 * R); r.material.opacity = .8 * (1 - a / 1.4); });
}
// asleep: head droops, shoulders sag; k 0..1
function sleepPose(p, k, face = 'sleep', side = 0, droop = .5) { const u = p.userData; u.head.rotation.x += droop * k; u.head.rotation.z += side * .28 * k; u.torso.rotation.x += .13 * k; u.armL.rotation.z *= (1 - k); u.armR.rotation.z *= (1 - k); if (k > .5) p.setFace(face); }
// floating Z letters above a sleeper (screen overlay)
function zzz(c, p, t, t0 = 0, n = 2, size = 80, dx = .7) { if (t < t0) return; const h = headWorld(p); const [x, y] = c.project(h.x + dx, h.y + 1.6 * p.scale.x, h.z); if (x < .08 || x > .92 || y < .08 || y > .52) return;
  for (let i = 0; i < n; i++) { const a = t - t0 - i * .45; if (a < 0) continue; c.ov.pops.push({ text: 'Z', color: ZC, x: x + .025 * i, y, age: a % 1.05, size: size * (1 - .2 * i), rot: -.2 }); } }
// seated on the floor (legs forward)
function floorSit(p) { p.reset(); p.sit(); }
const FLOOR_Y = s => .45 * s - 2 * s;
function kid(c, i, x, y, z, ry, s = .95) { return add(c, CAST.kid(i), x, y, z, ry, s); }
function crown() { const g = new THREE.Group(); const gm = mat('#ffd54f', { metal: .7, rough: .25, emissive: '#5a3c00', ei: .25 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .36, 24, 1, true), gm); b.material.side = THREE.DoubleSide; g.add(b);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; const sp = new THREE.Mesh(new THREE.ConeGeometry(.16, .42, 8), gm); sp.position.set(Math.sin(a) * .6, .36, Math.cos(a) * .6); g.add(sp); const gem = sphere(.07, mat(['#e53935', '#1e88e5', '#43a047'][i % 3], { rough: .2 }), 8); gem.position.set(Math.sin(a) * .63, .62, Math.cos(a) * .63); g.add(gem); }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function wearCrown(p) { const cr = crown(); cr.position.set(0, 2.18, 0); p.userData.head.add(cr); return cr; }
function bill(text = '$5') { const b = K.sign(text, 1.5, .75, { bg: '#81c784', color: '#1b5e20', size: 150, border: '#2e7d32' }); b.material.side = THREE.DoubleSide; return b; }
function fork() { const g = new THREE.Group(); const m = mat('#cfd8dc', { metal: .85, rough: .2 }); const h = box(.12, 1.1, .06, m, .02); h.position.y = .2; g.add(h); const hd = box(.36, .14, .06, m, .02); hd.position.y = .8; g.add(hd); for (const x of [-.14, 0, .14]) { const tn = box(.05, .36, .05, m); tn.position.set(x, 1.0, 0); g.add(tn); } return g; }
function holdIn(p, obj, side = 'L', off = [0, -2.0, .2]) { const a = side === 'L' ? p.userData.armL : p.userData.armR; obj.position.set(...off); a.add(obj); return () => { obj.rotation.set(-a.rotation.x - p.userData.torso.rotation.x, 0, -a.rotation.z); }; }
function plate(c, x, y, z) { const g = new THREE.Group(); const pl = cyl(1.0, .8, .12, mat('#ffffff', { rough: .3 }), 28); g.add(pl); const fd = sphere(.42, mat('#ffb74d'), 12); fd.scale.y = .5; fd.position.set(.2, .12, 0); g.add(fd); const pe = sphere(.3, mat('#66bb6a'), 10); pe.scale.y = .5; pe.position.set(-.35, .1, .2); g.add(pe); g.position.set(x, y, z); c.scene.add(g); return g; }
function mic(c, x, y, z) { const g = new THREE.Group(); const bm = mat('#37474f', { metal: .6, rough: .3 }); const base = cyl(.7, .8, .15, bm, 20); base.position.y = .08; g.add(base); const pole = cyl(.08, .08, 2.8, bm, 8); pole.position.y = 1.45; g.add(pole); const hd = sphere(.32, mat('#90a4ae', { metal: .7, rough: .35 }), 14); hd.scale.y = 1.3; hd.position.set(0, 3.0, .12); g.add(hd); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.position.set(x, y, z); c.scene.add(g); return g; }
function book() { const g = new THREE.Group(); const cv = mat('#1e88e5', { rough: .5 }); const pg = mat('#fffde7', { rough: .9 }); for (const s of [-1, 1]) { const c1 = box(.8, .06, 1.1, cv, .02); c1.position.set(s * .42, 0, 0); c1.rotation.z = -s * .25; g.add(c1); const p1 = box(.72, .08, 1.0, pg, .02); p1.position.set(s * .42, .05, 0); p1.rotation.z = -s * .25; g.add(p1); } return g; }
function teddy() { const g = new THREE.Group(); const bm = mat('#a1887f', { rough: .9 }); const b = sphere(.5, bm, 14); b.scale.y = 1.15; g.add(b); const h = sphere(.38, bm, 14); h.position.y = .72; g.add(h); for (const s of [-1, 1]) { const e = sphere(.14, bm, 8); e.position.set(s * .28, 1.02, 0); g.add(e); } const n = sphere(.1, mat('#3e2723'), 8); n.position.set(0, .68, .36); g.add(n); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }

function noSchoolSign(c) { c.scene.traverse(o => { if (o.isMesh && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 22) o.visible = false; }); }
// ---------- sets ----------
// classroom with a back wall banner (cameras look from the board toward the kids)
const SEAT = (col, row) => [-11 + col * 7.4, .6, .8 + row * 7.5];
function classroom(c, o = {}) {
  S.classroom(c, { board: 'MATH', board2: ' ' });
  const wall = box(40, 14, .5, mat('#ffe7a8', { rough: .9 })); wall.position.set(0, 7, 17.0); c.scene.add(wall);
  const sg = K.sign('MATH TEST TODAY', 10, 1.8, { bg: '#ffffff', color: '#1e88e5', size: 120, border: '#1e88e5' }); sg.position.set(-9.0, 10.4, 16.7); sg.rotation.y = Math.PI; c.scene.add(sg);
  const papers = []; for (let row = 0; row < 2; row++) for (let col = 0; col < 4; col++) { const pp = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.0), mat('#ffffff', { rough: .9 })); pp.rotation.x = -Math.PI / 2; pp.position.set(-11 + col * 7.4, 3.17, -2 + row * 7.5 + .6); c.scene.add(pp); papers.push(pp); }
  const nr = nora(c, ...SEAT(1, 0), Math.PI);
  const ks = [[0, 1, 6], [1, 1, 8], [0, 2, 3], [1, 2, 9], [2, 0, 5], [2, 1, 10], [2, 2, 12]].map(([cl, rw, i]) => kid(c, i, ...SEAT(cl, rw), Math.PI));
  const tc = add(c, CAST.teacher(), .6, 0, -10.5, -.1, 1.08);
  return { nr, ks, tc };
}
function seatedWrite(k, t, i) { k.reset(); k.sit(); k.idle(t + i, .4); k.userData.head.rotation.x = .3; k.userData.armR.rotation.x = -.9 + Math.sin(t * 9 + i) * .08; }
function deskSleep(k, t, i, kk) { k.reset(); k.sit(); k.idle(t + i, .2); const u = k.userData; u.head.rotation.x = .3 + .45 * kk; u.torso.rotation.x = .3 * kk; u.armL.rotation.x = u.armR.rotation.x = -1.0 * kk - .9 * (1 - kk); if (kk > .5) k.setFace('sleep'); else k.setFace('smile'); }

function kitchenScene(c) {
  S.kitchen(c); const r = []; c.scene.traverse(o => { if (o.isMesh && Math.abs(o.position.x - 1.8) < .01 && Math.abs(o.position.y - 4.7) < .01) r.push(o); }); r.forEach(o => o.parent.remove(o));
  chair(c, 0, -4.7, 0, '#ff7043'); chair(c, -5.4, 1.0, Math.PI / 2, '#26a69a');
  const nr = nora(c, 0, .8, -4.4, 0); const dad = add(c, MK.dad(), -5.1, .68, 1.0, Math.PI / 2, 1);
  plate(c, 0, 3.78, -2.2); plate(c, -2.5, 3.78, 1.0);
  const fk = fork(); fk.scale.setScalar(1.35); const fix = holdIn(dad, fk, 'L', [0, -1.95, .25]);
  return { nr, dad, fix };
}
function dadPose(d, t, kk) { d.reset(); d.sit(); d.idle(t, .3); const u = d.userData; u.armL.rotation.x = -.55 + .08 * kk; sleepPose(d, kk, 'sleep', 0, .6); if (kk <= .5) d.blinkAt(t, 'smile'); }

function bedroomDay(c) { return S.bedroom(c); }
function bedroomNight(c) { return S.bedroom(c, { night: true }); }
// bed at (6,0,-5): mattress top 2.45. A thick blanket so sitters are tucked in.
function tuck(c) { const b = box(6.9, 1.0, 6.6, mat('#ff8a65', { rough: .85 }), .3); b.position.set(6, 2.95, -3.0); c.scene.add(b); return b; }
const BED_SIT_Y = s => 2.45 + .475 * s - 2 * s;
function bedSit(p) { p.reset(); p.sit(); }

function window_flash(c, t, times) { let f = 0; for (const t0 of times) { const a = t - t0; if (a >= 0 && a < .5) f = Math.max(f, (a < .06 ? 1 : a < .14 ? .3 : a < .2 ? .8 : Math.exp(-(a - .2) * 10) * .6)); } return f; }
function nightWindow(c) { const m = new THREE.Mesh(new THREE.PlaneGeometry(7, 4), new THREE.MeshBasicMaterial({ color: '#e8f0ff', transparent: true, opacity: 0, depthWrite: false })); m.position.set(6, 8.6, -10.7); c.scene.add(m); return m; }
function rainOn(c, ctr, size = [60, 30, 60], n = 900) { const r = rng(3), base = []; for (let i = 0; i < n; i++) base.push([(r() - .5) * size[0], r() * size[1], (r() - .5) * size[2]]);
  const pos = new Float32Array(n * 6); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const ln = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#cfe0ff', transparent: true, opacity: .8 })); c.scene.add(ln);
  return t => { base.forEach(([x, y, z], i) => { const yy = ((y - t * 40) % size[1] + size[1]) % size[1]; pos.set([ctr[0] + x, ctr[1] + yy, ctr[2] + z, ctr[0] + x - .15, ctr[1] + yy + 1.4, ctr[2] + z], i * 6); }); geo.attributes.position.needsUpdate = true; }; }
function bolt(c, x, y, z, s = 1) { const pts = [[0, 0], [-1.5, -5], [1, -6], [-1, -12], [2, -12.5], [-.5, -20]]; const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: '#fff9c4', fog: false });
  for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1]; const L = Math.hypot(x2 - x1, y2 - y1); const b = new THREE.Mesh(new THREE.BoxGeometry(.7, L, .7), m); b.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0); b.rotation.z = Math.atan2(-(x2 - x1), y2 - y1); g.add(b); }
  g.position.set(x, y, z); g.scale.setScalar(s); g.visible = false; c.scene.add(g); return g; }

function homeYard(c) { const R = S.homeYard(c); return R; }
const NAP = 'NO NAPS';

// fair ground: wooden stage x -7..7, z -10..-2, top y 1 (same layout as episode 5) plus a talent show sign
function tent(c, x, z, a, b, rad = 4) { const t = new THREE.Group();
  const tex = K.canvasTex(512, 64, (x2, W, H) => { for (let i = 0; i < 16; i++) { x2.fillStyle = i % 2 ? a : b; x2.fillRect(i * W / 16, 0, W / 16, H); } });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 4, 32, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: .7, side: THREE.DoubleSide })); wall.position.y = 2; t.add(wall);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(rad + 1, 3.6, 32), new THREE.MeshStandardMaterial({ map: tex, roughness: .7 })); roof.position.y = 5.8; t.add(roof);
  t.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); t.position.set(x, 0, z); c.scene.add(t); return t; }
function fair(c) {
  const { scene } = c;
  scene.add(K.skyDome('#3aa0ff', '#9ad7ff', '#d8f1ff', { clouds: 14 })); scene.add(K.mountains(14, 420));
  const L = K.dayLook(scene, { focus: [0, 0, -4], shadow: 40 }); scene.add(K.ground(1400, '#7bd35a'));
  const st = box(14, 1, 8, mat('#c8956a', { map: K.plankTex('#c8956a'), rough: .6 }), .08); st.position.set(0, .5, -6); scene.add(st);
  const skirt = box(14.2, .5, 8.2, mat('#e53935', { rough: .7 })); skirt.position.set(0, .75, -6); scene.add(skirt);
  const back = box(14, 9, .4, mat('#7e57c2', { rough: .8 })); back.position.set(0, 5.5, -9.9); scene.add(back);
  for (const x of [-6.2, 6.2]) { const pole = cyl(.22, .22, 13.5, mat('#8d6e63'), 10); pole.position.set(x, 6.75, -9.6); scene.add(pole); }
  const bn = K.sign('TOWN FAIR', 12, 2.4, { bg: '#ffffff', color: '#e53935', size: 150, border: '#e53935' }); bn.position.set(0, 12, -9.5); scene.add(bn);
  const ts = K.sign('TALENT SHOW', 6.2, 1.4, { bg: '#ffd54f', color: '#6a1b9a', size: 140, border: '#6a1b9a' }); ts.position.set(0, 9.3, -9.6); scene.add(ts);
  scene.add(K.stringLights([-6.2, 13.2, -9.6], [-16, 9, 4], 14, 1.2)); scene.add(K.stringLights([6.2, 13.2, -9.6], [16, 9, 4], 14, 1.2));
  tent(c, -15, -10, '#e53935', '#ffffff'); tent(c, 15, -10, '#1e88e5', '#ffffff'); tent(c, -24, 4, '#43a047', '#ffffff'); tent(c, 24, 4, '#ffb300', '#ffffff');
  ['#ff5252', '#40c4ff', '#ffd740', '#69f0ae', '#e040fb', '#ff6e40'].forEach((cc, i) => { const b = K.balloon(cc, 6 + (i % 3)); b.position.set(i < 3 ? -8.5 - i * .9 : 8.5 + (i - 3) * .9, 0, -3 + (i % 2)); scene.add(b); });
  return { L };
}
// audience sitting on the grass facing the stage
const CROWD = [[-4.5, 3.5], [-1.5, 3.2], [1.5, 3.6], [4.5, 3.3], [-6, 7], [-3, 6.8], [0, 7.2], [3, 6.9], [6, 7.1], [-4.5, 10.5], [-1.5, 10.3], [1.5, 10.6], [4.5, 10.4]];
function crowd(c, list = CROWD, s = .95, off = 0) { return list.map(([x, z], i) => kid(c, 70 + i + off, x, FLOOR_Y(s), z, Math.PI + (x * -.03), s)); }

export const SHOTS = {
  // ---------------- L0 ----------------
  hook_yawn(c) {
    const { nr, ks, tc } = classroom(c); const ty = w(c, 'yawned', 0, .9); const wave = yawnWave(c);
    return t => { c.cam([{ t: 0, p: [-3.4, 9.0, -8.4], l: [-3.6, 3.9, 1.6], fov: 42 }, { t: c.I.dur, p: [-3.4, 8.8, -7.6], l: [-3.6, 4.0, 1.6], fov: 42 }], t);
      nr.reset(); nr.sit(); nr.idle(t, .4); yawnPose(nr, t, ty, 1.2, 'smile'); wave(t, ty, -3.6, 0, .8, 16);
      ks.forEach((k, i) => seatedWrite(k, t, i)); tc.reset(); tc.idle(t); tc.blinkAt(t, 'smile'); };
  },
  hook_sleep(c) {
    const { nr, ks, tc } = classroom(c); ks.forEach(k => { if (k.position.x > 0) k.visible = false; }); tc.visible = false;
    return t => { c.cam([{ t: 0, p: [8.5, 11.5, -13.5], l: [-5.3, 3.0, 6.0], fov: 50 }, { t: c.I.dur, p: [7.9, 11.2, -12.4], l: [-5.3, 3.0, 6.0], fov: 50 }], t);
      nr.reset(); nr.sit(); nr.idle(t, .4); nr.userData.head.rotation.y = Math.sin(t * 3) * .4; nr.setFace('shock');
      ks.forEach((k, i) => deskSleep(k, t, i, smooth(.05 + i * .08, .35 + i * .08, t)));
      tc.reset(); tc.idle(t, .3); sleepPose(tc, smooth(.3, .7, t)); if (t < .5) tc.setFace('smile'); zzz(c, ks[0], t, .6); zzz(c, ks[1], t, .8); };
  },
  // ---------------- L1 ----------------
  nora_intro(c) {
    bedroomDay(c); const p = nora(c, -3, 0, 1, .15);
    return t => { c.cam([{ t: 0, p: [-1.8, 4.8, 11.5], l: [-3, 4.0, 0.5], fov: 40 }, { t: c.I.dur, p: [-1.9, 4.8, 10.6], l: [-3, 4.1, 0.5], fov: 40 }], t);
      p.reset(); p.idle(t); p.wave(t, 'R'); p.blinkAt(t, 'happy'); };
  },
  nora_yawn(c) {
    bedroomDay(c); const p = nora(c, -3, 0, 1, .15); const ty = w(c, 'yawn', 0, .3); const wave = yawnWave(c);
    return t => { c.cam([{ t: 0, p: [-1.9, 5.4, 13.0], l: [-3, 4.2, 0.5], fov: 40 }, { t: c.I.dur, p: [-2.0, 5.4, 12.2], l: [-3, 4.3, 0.5], fov: 40 }], t);
      p.reset(); p.idle(t); yawnPose(p, t, ty, 1.3, 'smile'); wave(t, ty, -3, 0, 1, 10); };
  },
  // ---------------- L2 ----------------
  math_test(c) {
    const { nr, ks, tc } = classroom(c); const ty = w(c, 'yawned', 0, .9); const wave = yawnWave(c); ks.forEach(k => { if (k.position.z > 12 || Math.abs(k.position.x + 3.6) > 1) k.visible = false; });
    return t => { c.cam([{ t: 0, p: [.8, 9.2, -8.6], l: [-3.6, 3.8, 1.8], fov: 42 }, { t: c.I.dur, p: [.4, 9.0, -7.8], l: [-3.6, 3.9, 1.8], fov: 42 }], t);
      nr.reset(); nr.sit(); nr.idle(t, .4); nr.userData.head.rotation.x = .3 * (1 - yawnK(t, ty, 1.2)); nr.userData.armR.rotation.x = -.9; yawnPose(nr, t, ty, 1.2, 'smile'); wave(t, ty, -3.6, 0, .8, 16);
      ks.forEach((k, i) => seatedWrite(k, t, i)); tc.reset(); tc.idle(t); tc.blinkAt(t, 'smile'); };
  },
  // ---------------- L3 ----------------
  class_asleep(c) {
    const { nr, ks, tc } = classroom(c); ks.forEach(k => { if (k.position.x > 0) k.visible = false; }); tc.visible = false;
    return t => { c.cam([{ t: 0, p: [8.0, 11.2, -12.8], l: [-5.3, 3.0, 6.0], fov: 50 }, { t: c.I.dur, p: [7.4, 10.9, -11.7], l: [-5.3, 3.0, 6.0], fov: 50 }], t);
      nr.reset(); nr.sit(); nr.idle(t, .4); nr.userData.head.rotation.y = Math.sin(t * 2.4) * .35; nr.setFace('nervous');
      ks.forEach((k, i) => deskSleep(k, t, i, 1)); tc.reset(); sleepPose(tc, 1);
      zzz(c, ks[0], t, 0); zzz(c, ks[1], t, .3); zzz(c, ks[4], t, .15); };
  },
  teacher_snore(c) {
    const { nr, ks, tc } = classroom(c);
    return t => { c.cam([{ t: 0, p: [.4, 7.6, 3.6], l: [.6, 5.0, -10.5], fov: 40 }, { t: c.I.dur, p: [.4, 7.5, 2.6], l: [.6, 5.1, -10.5], fov: 40 }], t);
      tc.reset(); tc.idle(t, .3); sleepPose(tc, 1, 'sleep', 0, .45); tc.userData.torso.position.y = Math.sin(t * 3) * .06; tc.userData.head.rotation.x += Math.sin(t * 3) * .05; zzz(c, tc, t, .05, 3, 100, .9);
      nr.reset(); nr.sit(); ks.forEach((k, i) => deskSleep(k, t, i, 1)); };
  },
  // ---------------- L4 ----------------
  dinner_yawn(c) {
    const { nr, dad, fix } = kitchenScene(c); const ty = w(c, 'yawned', 0, .5); const wave = yawnWave(c);
    return t => { c.cam([{ t: 0, p: [1.4, 8.0, 7.6], l: [0, 4.2, -4.4], fov: 42 }, { t: c.I.dur, p: [1.3, 7.8, 6.8], l: [0, 4.3, -4.4], fov: 42 }], t);
      nr.reset(); nr.sit(); nr.idle(t, .4); yawnPose(nr, t, ty, 1.2, 'smile'); wave(t, ty, 0, 0, -4.4, 16);
      dadPose(dad, t, 0); fix(); };
  },
  dad_fork(c) {
    const { nr, dad, fix } = kitchenScene(c); const td = w(c, 'dad', 0, .3);
    return t => { c.cam([{ t: 0, p: [3.4, 7.8, 11.6], l: [-4.6, 4.0, .8], fov: 40 }, { t: c.I.dur, p: [3.0, 7.7, 10.8], l: [-4.6, 4.1, .8], fov: 40 }], t);
      const kk = smooth(td, td + .45, t); dadPose(dad, t, kk); fix(); zzz(c, dad, t, td + .4, 3, 95, .8);
      nr.reset(); nr.sit(); nr.idle(t, .4); nr.setFace('shock'); };
  },
  // ---------------- L5 ----------------
  tested_yawn(c) {
    S.schoolyard(c); noSchoolSign(c); const p = nora(c, 4, 0, 6, 0); const ty = w(c, 'yawn', 0, .9); const wave = yawnWave(c);
    const ks = [[2.0, 2.4, .7, 21], [6.1, 2.0, -.7, 22], [2.4, -2.2, .5, 23], [5.8, -2.6, -.5, 24]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry));
    return t => { c.cam([{ t: 0, p: [4.6, 5.6, 19.0], l: [4, 3.8, 4.5], fov: 44 }, { t: c.I.dur, p: [4.6, 5.5, 17.8], l: [4, 3.9, 4.5], fov: 44 }], t);
      p.reset(); p.idle(t); if (t < ty - .3) p.setFace('determined'); yawnPose(p, t, ty, 1.2, 'determined'); wave(t, ty, 4, 0, 6, 22);
      ks.forEach((k, i) => { k.reset(); k.cheer(t + i * .3); k.setFace('happy'); }); };
  },
  playground_sleep(c) {
    S.schoolyard(c); noSchoolSign(c); const p = nora(c, 4, 0, 6, 0); const s = .95;
    const ks = [[1.8, 3.0, .7, 21, 1], [6.3, 3.2, -.7, 22, -1], [2.2, -1.8, .5, 23, 1], [5.9, -2.2, -.5, 24, -1], [3.0, -5.2, .3, 25, 1], [5.2, -5.6, -.3, 26, -1]].map(([x, z, ry, i, sd]) => { const k = kid(c, i, x, FLOOR_Y(s), z, ry, s); k.sd = sd; return k; });
    return t => { c.cam([{ t: 0, p: [4.6, 6.4, 21.0], l: [4, 2.8, 4.0], fov: 44 }, { t: c.I.dur, p: [4.6, 6.2, 19.6], l: [4, 2.9, 4.0], fov: 44 }], t);
      p.reset(); p.idle(t); p.setFace('smug'); ks.forEach((k, i) => { floorSit(k); k.idle(t + i, .2); sleepPose(k, 1, 'sleep', k.sd, .55); });
      zzz(c, ks[0], t, 0); zzz(c, ks[1], t, .2); zzz(c, ks[4], t, .4); zzz(c, ks[5], t, .1); };
  },
  // ---------------- L6 ----------------
  max_bounce(c) {
    bedroomNight(c); const m = add(c, MK.max(), 6, 2.85, -3.4, -.15, MS);
    return t => { c.cam([{ t: 0, p: [3.4, 6.2, 9.0], l: [5.8, 4.6, -3.4], fov: 40 }, { t: c.I.dur, p: [3.6, 6.1, 8.2], l: [5.8, 4.6, -3.4], fov: 40 }], t);
      m.reset(); m.cheer(t); m.position.y = 2.85 + Math.abs(Math.sin(t * 5.5)) * 1.1; m.setFace('happy'); };
  },
  // ---------------- L7 ----------------
  yawn_at_max(c) {
    const R = bedroomNight(c); tuck(c); const m = add(c, MK.max(), 7.0, BED_SIT_Y(MS), -6.6, -.2, MS); const p = nora(c, 3.5, 0, 4.0, .1); const ty = w(c, 'yawn', 0, .25); const wave = yawnWave(c);
    return t => { c.cam([{ t: 0, p: [4.8, 6.0, 18.5], l: [4.8, 3.4, -2.0], fov: 42 }, { t: c.I.dur, p: [4.8, 6.0, 17.6], l: [4.8, 3.4, -2.0], fov: 42 }], t);
      p.reset(); p.idle(t); yawnPose(p, t, ty, 1.0, 'smug', false); wave(t, ty, 3.5, 0, 4.0, 16);
      bedSit(m); m.idle(t, .5); m.userData.armL.rotation.z = -.5; m.userData.armR.rotation.z = .5; m.setFace(t > ty + .5 ? 'blink' : 'happy'); };
  },
  max_out(c) {
    const R = bedroomNight(c); tuck(c); const m = add(c, MK.max(), 7.0, BED_SIT_Y(MS), -6.6, -.2, MS);
    return t => { c.cam([{ t: 0, p: [5.2, 5.9, 3.4], l: [6.9, 3.9, -6.6], fov: 40 }, { t: c.I.dur, p: [5.3, 5.8, 2.8], l: [6.9, 3.9, -6.6], fov: 40 }], t);
      bedSit(m); const kk = smooth(.05, .4, t); m.userData.torso.rotation.x = -.18 * kk; sleepPose(m, kk, 'sleep', 1, .25); if (kk < .5) m.setFace('blink'); zzz(c, m, t, .4, 3, 85, .55);
      R.L.lamp.intensity = lerp(40, 22, smooth(.3, .8, t)); };
  },
  // ---------------- L8 ----------------
  parents_line(c) {
    homeYard(c); const p = nora(c, 0, .5, -15.0, .35);
    const ads = [[CAST.mom, -.9, -6.4], [() => K.person({ top: '#5c6bc0', pants: '#263238', hair: 'cap', capColor: '#ff7043', skin: K.SKIN.dark, shoes: '#111', seed: 3.1 }), 1.0, -2.8], [CAST.reporter, -1.1, .8], [() => K.person({ style: 'cardigan', top: '#26a69a', inner: '#fff', pants: '#37474f', hair: 'ponytail', hairColor: '#d9a441', skin: K.SKIN.light, lashes: true, shoes: '#00695c', seed: 2.4 }), 1.1, 4.4]].map(([f, x, z]) => add(c, f(), x, 0, z, Math.PI, 1.0)); p.visible = false;
    return t => { c.cam([{ t: 0, p: [.2, 7.6, -15.8], l: [0, 3.4, -1.0], fov: 42 }, { t: c.I.dur, p: [.2, 7.5, -15.2], l: [0, 3.5, -1.0], fov: 42 }], t);
      p.reset(); p.idle(t); p.blinkAt(t, 'smug'); ads.forEach((a, i) => { a.reset(); a.idle(t + i); if (i % 2) a.wave(t + i, 'R'); a.blinkAt(t + i, i % 2 ? 'happy' : 'smile'); }); };
  },
  // ---------------- L9 ----------------
  paid_five(c) {
    homeYard(c); const p = nora(c, 0, .5, -15.0, 1.0); const a = add(c, CAST.mom(), .8, 0, -11.6, 1.9, 1.0);
    const b = bill('$5'); b.scale.setScalar(1.35); const fix = holdIn(a, b, 'R', [0, -2.3, .55]); const tb = w(c, 'paid', 0, .2);
    return t => { c.cam([{ t: 0, p: [11.4, 7.2, -5.6], l: [.4, 4.2, -13.3], fov: 42 }, { t: c.I.dur, p: [10.8, 7.1, -6.2], l: [.4, 4.2, -13.3], fov: 42 }], t);
      a.reset(); a.idle(t); const ka = smooth(0, .35, t); a.userData.armR.rotation.x = -1.0 * ka; a.userData.armR.rotation.z = .45 * ka; fix(); a.blinkAt(t, 'smile');
      p.reset(); p.idle(t); p.blinkAt(t, t > tb + .3 ? 'happy' : 'smile'); popAt(c, '+$5', '#7dff7a', [0, 9.2, -15], tb + .25, t);
      c.ov.counter = { value: t > tb + .25 ? 5 : 0, dir: 1, pop: Math.max(0, 1 - (t - tb - .25) / .2) * (t > tb + .25 ? 1 : 0) }; };
  },
  // ---------------- L10 ----------------
  saved_500(c) {
    bedroomDay(c); const p = nora(c, -3, 0, 1, .15); const sp = K.sparkles(60, '#b9f6ca', 12); c.scene.add(sp);
    const stacks = [0, 1, 2].map(i => { const s = box(1.6, 1, .8, mat('#ffffff', { rough: .6, map: K.signTex('$ $ $', { bg: '#81c784', color: '#1b5e20', size: 110, border: '#2e7d32', w: 512, h: 256 }) }), .05); s.position.set(-.2 + i * 1.75 - 1.75, 0, 3.3); c.scene.add(s); return s; });
    return t => { c.cam([{ t: 0, p: [-1.9, 5.2, 12.6], l: [-3, 4.0, 1.0], fov: 42 }, { t: c.I.dur, p: [-2.0, 5.1, 11.8], l: [-3, 4.1, 1.0], fov: 42 }], t);
      const u = smooth(.05, c.I.dur - .35, t); const n = Math.round(lerp(1, 100, u)); const v = n * 5;
      p.reset(); if (n >= 100) p.cheer(t); else p.idle(t); p.setFace(n >= 100 ? 'happy' : 'smug');
      stacks.forEach((s, i) => { const h = .1 + 1.6 * clamp(u * 3 - i); s.scale.y = h; s.position.y = h / 2; });
      if (n >= 100) { sp.position.set(-3, 7.5, 1); sp.burst((t - (c.I.dur - .35)) + .05, 5); } sp.visible = n >= 100;
      c.ov.counter = { value: v, dir: 1, pop: n >= 100 ? Math.max(0, 1 - (t - (c.I.dur - .35)) / .2) : 0 }; };
  },
  // ---------------- L11 ----------------
  nap_queen(c) {
    S.schoolyard(c); noSchoolSign(c); const p = nora(c, 4, 0, 6, 0); wearCrown(p); const sp = K.sparkles(70, '#ffe08a', 12); c.scene.add(sp); const tq = w(c, 'nap', 0, .5);
    const ks = [[2.0, 3.0, .7, 31], [6.0, 3.2, -.7, 32], [2.2, -0.8, .6, 33], [5.9, -0.6, -.6, 34], [3.0, -3.6, .3, 35], [5.1, -3.8, -.3, 36]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry));
    return t => { c.cam([{ t: 0, p: [4.8, 5.6, 22], l: [4, 3.0, 4], fov: 44 }, { t: c.I.dur, p: [4.7, 5.5, 20.4], l: [4, 3.1, 4], fov: 44 }], t);
      p.reset(); p.cheer(t); p.setFace('happy'); ks.forEach((k, i) => { k.reset(); k.cheer(t + i * .3); k.setFace('happy'); }); sp.position.set(4, 7.5, 6); sp.burst((t % 1.1) + .1, 6);
      popAt(c, 'NAP QUEEN', YEL, [4, 9.6, 6], tq, t, 0, 120); };
  },
  // ---------------- L12 ----------------
  fair_show(c) {
    c.wide = true; fair(c); const ks = crowd(c);
    return t => { c.cam([{ t: 0, p: [2, 17, 46], l: [0, -2.5, -1], fov: 44 }, { t: c.I.dur, p: [1.8, 16.4, 43], l: [0, -2.5, -1], fov: 44 }], t);
      ks.forEach((k, i) => { floorSit(k); k.idle(t + i, .4); k.blinkAt(t + i, 'happy'); }); };
  },
  // ---------------- L13 ----------------
  nora_stage(c) {
    fair(c); mic(c, 0, 1, -3.0); const p = nora(c, -4, 1, -4.4, 0);
    return t => { c.cam([{ t: 0, p: [.6, 6.6, 9.8], l: [-.6, 4.6, -4.4], fov: 42 }, { t: c.I.dur, p: [.6, 6.5, 8.8], l: [-.3, 4.7, -4.4], fov: 42 }], t);
      const u = smooth(0, c.I.dur * .7, t); p.position.x = lerp(-4.5, -.2, u); p.rotation.y = lerp(1.2, 0, smooth(c.I.dur * .55, c.I.dur * .85, t)); p.reset(); if (u < .98) p.walk(t, .9, .55); else p.idle(t); p.blinkAt(t, 'happy'); };
  },
  // ---------------- L14 ----------------
  stage_yawn(c) {
    fair(c); mic(c, 1.5, 1, -3.4); const p = nora(c, -.2, 1, -4.4, 0); const ty = w(c, 'yawned', 0, 1.0); const wave = yawnWave(c);
    return t => { c.cam([{ t: 0, p: [.3, 6.0, 5.6], l: [-.2, 4.8, -4.4], fov: 42 }, { t: c.I.dur, p: [.3, 6.0, 4.6], l: [-.2, 4.9, -4.4], fov: 42 }], t);
      p.reset(); p.idle(t); if (t < ty - .3) { p.userData.armL.rotation.x = p.userData.armR.rotation.x = -.5; p.setFace('happy'); } yawnPose(p, t, ty, 1.1, 'happy'); wave(t, ty, -.2, 1, -4.4, 26); };
  },
  // ---------------- L15 ----------------
  crowd_asleep(c) {
    fair(c); const ks = crowd(c, [[0, 7.5], [-1.9, 12.0], [1.9, 11.8], [-3.4, 16.5], [0, 16.6], [3.4, 16.4], [-1.7, 21.0], [1.7, 21.2]], .95, 5); ks.forEach((k, i) => k.sd = i % 2 ? 1 : -1);
    return t => { c.cam([{ t: 0, p: [.2, 8.2, -6.4], l: [0, 0.2, 12.5], fov: 46 }, { t: c.I.dur, p: [.2, 8.1, -5.8], l: [0, 0.2, 12.5], fov: 46 }], t);
      ks.forEach((k, i) => { floorSit(k); k.idle(t + i, .2); sleepPose(k, smooth(i * .05, .3 + i * .05, t), 'sleep', k.sd, .25); });
      zzz(c, ks[0], t, .4); zzz(c, ks[2], t, .6); zzz(c, ks[3], t, .5); };
  },
  stage_sad(c) {
    fair(c); mic(c, 0, 1, -3.0); const p = nora(c, -.2, 1, -4.4, 0); const ks = crowd(c, [[-4.5, 3.5], [4.5, 3.3]]); const tn = w(c, 'nobody', 0, .3);
    return t => { c.cam([{ t: 0, p: [.4, 5.4, 9.4], l: [-.2, 4.1, -4.4], fov: 44 }, { t: c.I.dur, p: [.4, 5.4, 8.4], l: [-.2, 4.2, -4.4], fov: 44 }], t);
      p.reset(); p.idle(t, .3); p.userData.head.rotation.x = .15; p.userData.armL.rotation.x = p.userData.armR.rotation.x = -.4; p.blinkAt(t, 'sad');
      ks.forEach((k, i) => { floorSit(k); k.idle(t + i, .2); sleepPose(k, 1, 'sleep', i ? 1 : -1, .55); }); };
  },
  // ---------------- L16 ----------------
  hold_in(c) {
    bedroomDay(c); const p = nora(c, -3, 0, 1, .15);
    return t => { c.cam([{ t: 0, p: [-1.8, 5.2, 11.4], l: [-3, 4.0, 0.5], fov: 40 }, { t: c.I.dur, p: [-1.9, 5.2, 10.6], l: [-3, 4.1, 0.5], fov: 40 }], t);
      p.reset(); p.idle(t, .4); const u = p.userData; const k = smooth(.1, .4, t); u.armR.rotation.z = -.62 * k; u.armR.rotation.x = -2.28 * k; u.head.rotation.x = .04 * Math.sin(t * 7); p.setFace(k > .5 ? 'determined' : 'nervous'); };
  },
  hold_class(c) {
    const { nr, ks, tc } = classroom(c);
    return t => { c.cam([{ t: 0, p: [-3.4, 9.0, -8.4], l: [-3.6, 3.9, 1.6], fov: 42 }, { t: c.I.dur, p: [-3.4, 8.8, -7.6], l: [-3.6, 4.0, 1.6], fov: 42 }], t);
      nr.reset(); nr.sit(); nr.idle(t, .4); const u = nr.userData; u.armR.rotation.z = -.62; u.armR.rotation.x = -2.28; u.head.rotation.x = .04 * Math.sin(t * 9); nr.setFace('nervous');
      ks.forEach((k, i) => seatedWrite(k, t, i)); tc.reset(); tc.idle(t); tc.blinkAt(t, 'smile'); };
  },
  // ---------------- L17 ----------------
  no_naps(c) {
    homeYard(c); const p = nora(c, 0, .5, -15.0, 1.0); const a = add(c, CAST.mom(), .8, 0, -11.6, 1.9, 1.0);
    const sg = K.sign(NAP, 3.8, 1.2, { bg: '#ffffff', color: '#e53935', size: 130, border: '#e53935' }); sg.position.set(-2.6, 9.0, -16.8); c.scene.add(sg);
    return t => { c.cam([{ t: 0, p: [11.4, 7.2, -5.6], l: [.4, 4.3, -13.3], fov: 42 }, { t: c.I.dur, p: [10.8, 7.1, -6.2], l: [.4, 4.3, -13.3], fov: 42 }], t);
      p.reset(); p.idle(t, .3); p.userData.head.rotation.y = Math.sin(t * 9) * .3 * (1 - smooth(.6, 1.0, t)); p.setFace('sad');
      a.reset(); a.idle(t); a.userData.armL.rotation.z = -.3; a.userData.armR.rotation.z = .3; a.setFace('sad'); };
  },
  crown_off(c) {
    bedroomDay(c); const cr = crown(); cr.position.set(6.9, 3.03, -3.4); cr.rotation.z = .2; c.scene.add(cr); const p = nora(c, 4.6, 2.85 + .475 * NS - 2 * NS, -5.6, .1);
    return t => { c.cam([{ t: 0, p: [5.6, 8.4, 6.6], l: [5.6, 3.6, -4.6], fov: 42 }, { t: c.I.dur, p: [5.6, 8.2, 5.8], l: [5.6, 3.7, -4.6], fov: 42 }], t);
      p.reset(); p.sit(); p.idle(t, .3); p.userData.head.rotation.y = -.35; p.userData.head.rotation.x = .3; p.blinkAt(t, 'sad'); };
  },
  // ---------------- L18 ----------------
  storm(c) {
    const R = S.homeYard(c, { night: true }); const rain = rainOn(c, [0, 0, 0], [70, 34, 60], 1100); const b = bolt(c, 14, 40, -60, 1.5); const tf = [.35, 1.5];
    return t => { c.cam([{ t: 0, p: [10, 6.5, 30], l: [0, 8.5, -20], fov: 46 }, { t: c.I.dur, p: [9.2, 6.3, 27.5], l: [0, 8.5, -20], fov: 46 }], t, .04);
      rain(t); const f = window_flash(c, t, tf); b.visible = f > .5; c.ov.flash = Math.max(c.ov.flash, f * .4); };
  },
  // ---------------- L19 ----------------
  max_scared(c) {
    const R = bedroomNight(c); tuck(c); const m = add(c, MK.max(), 7.0, BED_SIT_Y(MS), -6.6, -.2, MS); const win = nightWindow(c); const tf = [.25, 1.3];
    return t => { c.cam([{ t: 0, p: [5.6, 6.4, 5.2], l: [6.9, 4.6, -6.6], fov: 42 }, { t: c.I.dur, p: [5.7, 6.3, 4.5], l: [6.9, 4.6, -6.6], fov: 42 }], t);
      bedSit(m); const u = m.userData; u.torso.rotation.z = Math.sin(t * 40) * .03; u.armL.rotation.x = u.armR.rotation.x = -1.2; u.armL.rotation.z = .35; u.armR.rotation.z = -.35; m.setFace('nervous');
      const f = window_flash(c, t, tf); win.material.opacity = f; c.ov.flash = Math.max(c.ov.flash, f * .25); };
  },
  // ---------------- L20 ----------------
  parents_try(c) {
    const R = bedroomNight(c); tuck(c); const m = add(c, MK.max(), 7.0, BED_SIT_Y(MS), -6.6, -.2, MS); const mo = add(c, MK.mom(), -1.3, 0, -3.4, .75, 1.0); const da = add(c, MK.dad(), 1.4, 0, -2.8, .95, 1.0);
    const bk = book(); const fb = holdIn(mo, bk, 'L', [0, -2.05, .35]); const td = teddy(); const ft = holdIn(da, td, 'R', [0, -2.15, .45]);
    return t => { c.cam([{ t: 0, p: [-.6, 6.8, 10.4], l: [0.4, 4.3, -3.4], fov: 44 }, { t: c.I.dur, p: [-.6, 6.7, 9.6], l: [0.4, 4.4, -3.4], fov: 44 }], t);
      bedSit(m); m.idle(t, .3); m.setFace('nervous');
      mo.reset(); mo.idle(t); mo.userData.armL.rotation.x = -1.2; fb(); bk.rotation.x += .9; mo.talk(t, 'smile');
      da.reset(); da.idle(t); da.userData.armR.rotation.x = -1.1; ft(); da.blinkAt(t, 'smile'); };
  },
  nothing_worked(c) {
    const R = bedroomNight(c); tuck(c); const m = add(c, MK.max(), 7.0, BED_SIT_Y(MS), -6.6, -.2, MS); const mo = add(c, MK.mom(), -1.3, 0, -3.4, .75, 1.0); const da = add(c, MK.dad(), 1.4, 0, -2.8, .95, 1.0); const win = nightWindow(c);
    return t => { c.cam([{ t: 0, p: [6.0, 6.0, 4.4], l: [6.9, 4.8, -6.6], fov: 42 }, { t: c.I.dur, p: [6.1, 5.9, 3.7], l: [6.9, 4.8, -6.6], fov: 42 }], t);
      bedSit(m); m.idle(t, .3); m.userData.armL.rotation.x = m.userData.armR.rotation.x = -1.2; m.setFace(t > .2 ? 'shock' : 'nervous');
      mo.reset(); mo.shrug(t); mo.setFace('nervous'); da.reset(); da.shrug(t); da.setFace('nervous');
      const f = window_flash(c, t, [.15]); win.material.opacity = f; c.ov.flash = Math.max(c.ov.flash, f * .25); };
  },
  // ---------------- L21 ----------------
  nora_sits(c) {
    const R = bedroomNight(c); tuck(c); const m = add(c, MK.max(), 7.6, BED_SIT_Y(MS), -6.6, -.25, MS); const p = add(c, MK.nora(), 5.0, BED_SIT_Y(NS), -6.4, .15, NS);
    return t => { c.cam([{ t: 0, p: [6.0, 8.6, 6.8], l: [6.2, 4.0, -6.5], fov: 44 }, { t: c.I.dur, p: [6.0, 8.4, 6.0], l: [6.2, 4.0, -6.5], fov: 44 }], t);
      bedSit(m); m.idle(t, .3); m.userData.head.rotation.y = -.5; m.blinkAt(t, 'nervous'); bedSit(p); p.idle(t, .3); p.userData.head.rotation.y = .45; p.userData.armR.rotation.z = .5; p.blinkAt(t, 'smile'); };
  },
  biggest_yawn(c) {
    const R = bedroomNight(c); tuck(c); const m = add(c, MK.max(), 7.6, BED_SIT_Y(MS), -6.6, -.25, MS); const p = add(c, MK.nora(), 5.0, BED_SIT_Y(NS), -6.4, .15, NS); const ty = w(c, 'yawn', 0, .9); const wave = yawnWave(c);
    return t => { c.cam([{ t: 0, p: [5.8, 7.8, 5.8], l: [6.2, 4.3, -6.4], fov: 42 }, { t: c.I.dur, p: [5.8, 7.7, 5.0], l: [6.2, 4.4, -6.4], fov: 42 }], t);
      bedSit(m); m.idle(t, .3); m.setFace('nervous'); bedSit(p); p.idle(t, .3); yawnPose(p, t, ty, 1.4, 'determined'); wave(t, ty, 5.0, 3.45, -6.4, 14); };
  },
  // ---------------- L22 ----------------
  max_smile(c) {
    const R = bedroomNight(c); tuck(c); const m = add(c, MK.max(), 7.6, BED_SIT_Y(MS), -6.6, -.25, MS); const p = add(c, MK.nora(), 5.0, BED_SIT_Y(NS), -6.4, .15, NS);
    return t => { c.cam([{ t: 0, p: [6.3, 8.0, 7.2], l: [6.3, 4.0, -6.6], fov: 42 }, { t: c.I.dur, p: [6.3, 7.9, 6.4], l: [6.3, 4.0, -6.6], fov: 42 }], t);
      bedSit(m); m.userData.torso.rotation.x = -.18; sleepPose(m, 1, 'dream', -1, .2); zzz(c, m, t, .1, 3, 85, .6);
      bedSit(p); p.idle(t, .3); p.userData.head.rotation.y = .5; p.blinkAt(t, 'smile'); };
  },
  parents_asleep(c) {
    const R = bedroomNight(c); tuck(c); const m = add(c, MK.max(), 7.6, BED_SIT_Y(MS), -6.6, -.25, MS); const p = add(c, MK.nora(), 5.0, BED_SIT_Y(NS), -6.4, .15, NS); const mo = add(c, MK.mom(), -1.3, 0, -3.4, .75, 1.0); const da = add(c, MK.dad(), 1.4, 0, -2.8, .95, 1.0); m.visible = p.visible = false;
    return t => { c.cam([{ t: 0, p: [-.6, 6.8, 10.4], l: [0.4, 4.3, -3.4], fov: 44 }, { t: c.I.dur, p: [-.6, 6.7, 9.6], l: [0.4, 4.4, -3.4], fov: 44 }], t);
      bedSit(m); m.userData.torso.rotation.x = -.18; sleepPose(m, 1, 'dream', -1, .2); bedSit(p); p.idle(t, .3); p.blinkAt(t, 'happy');
      const k1 = smooth(.1, .5, t), k2 = smooth(.35, .75, t); mo.reset(); mo.idle(t, .3); sleepPose(mo, k1, 'sleep', 1); if (k1 < .5) mo.setFace('blink'); da.reset(); da.idle(t, .3); sleepPose(da, k2, 'sleep', 0, .4); if (k2 < .5) da.setFace('blink');
      zzz(c, mo, t, .5); zzz(c, da, t, .8); };
  },
  // ---------------- L23 ----------------
  nora_proud(c) {
    const R = bedroomNight(c); tuck(c); const m = add(c, MK.max(), 7.6, BED_SIT_Y(MS), -6.6, -.25, MS); const p = add(c, MK.nora(), 5.0, BED_SIT_Y(NS), -6.4, .15, NS); const sp = K.sparkles(50, '#e0c8ff', 13); c.scene.add(sp);
    return t => { c.cam([{ t: 0, p: [5.6, 7.8, 5.0], l: [5.9, 4.2, -6.4], fov: 42 }, { t: c.I.dur, p: [5.6, 7.7, 4.2], l: [5.9, 4.3, -6.4], fov: 42 }], t);
      bedSit(m); m.userData.torso.rotation.x = -.18; sleepPose(m, 1, 'dream', -1, .2); bedSit(p); p.idle(t, .4); p.blinkAt(t, 'happy');
      const h = headWorld(p); sp.position.set(h.x, h.y + .8, h.z); sp.burst((t * .8) % 1.05 + .05, 3); };
  },
  // ---------------- L24 ----------------
  nora_ask(c) {
    const R = bedroomNight(c); tuck(c); const m = add(c, MK.max(), 7.6, BED_SIT_Y(MS), -6.6, -.25, MS); const p = add(c, MK.nora(), 5.0, BED_SIT_Y(NS), -6.4, .15, NS);
    return t => { c.cam([{ t: 0, p: [5.8, 7.6, 5.4], l: [6.0, 4.2, -6.4], fov: 42 }, { t: c.I.dur, p: [5.8, 7.5, 4.6], l: [6.0, 4.3, -6.4], fov: 42 }], t);
      bedSit(m); m.userData.torso.rotation.x = -.18; sleepPose(m, 1, 'dream', -1, .2); bedSit(p); p.idle(t, .4); p.point('R'); p.blinkAt(t, 'smug');
      c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); };
  },
};
