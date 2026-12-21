// Episode 12: "Shrink Kid" — everything Leo whistles at shrinks to half its size.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
import { bed as bed1 } from '/web/kit.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng, canvasTex } = K;

// ---------- cast ----------
const KS = .9;
const MK = {
  leo: () => K.person({ style: 'hoodie', top: '#ef6c00', topDark: '#e65100', pants: '#37474f', hair: 'curly', hairColor: '#3e2723', skin: K.SKIN.light, shoes: '#29b6f6', seed: .4 }),
  grandpa: () => K.person({ style: 'cardigan', top: '#8d6e63', inner: '#fff8e1', pants: '#455a64', hair: 'gray', hairColor: '#e0e0e0', skin: K.SKIN.light, glasses: true, shoes: '#3e2723', seed: 1.9 }),
  mom: () => K.person({ style: 'cardigan', top: '#5c6bc0', inner: '#ffffff', pants: '#3e2723', hair: 'bun', hairColor: '#3e2723', skin: K.SKIN.light, lashes: true, shoes: '#ad1457', seed: 3.1 }),
  neighbor: () => K.person({ top: '#26a69a', pants: '#5d4037', hair: 'default', hairColor: '#212121', skin: K.SKIN.dark, shoes: '#212121', seed: 2.6 }),
};

// ---------- helpers ----------
const YEL = '#ffd84a', GRN = '#7dff7a', PNK = '#ff9ad5', RED = '#ff8a80', BLU = '#8fd3ff';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
const leo = (c, x, y, z, ry = 0) => add(c, MK.leo(), x, y, z, ry, KS);
const gpa = (c, x, y, z, ry = 0) => add(c, MK.grandpa(), x, y, z, ry, 1.0);
const mom = (c, x, y, z, ry = 0) => add(c, MK.mom(), x, y, z, ry, 1.0);
const kid = (c, i, x, y, z, ry, s = .9) => add(c, S.CAST.kid(i), x, y, z, ry, s);
function popAt(c, text, color, world, t0, t, dx = 0, size = 130) { if (t < t0) return; const [x, y] = c.project(...world); c.ov.pops.push({ text, color, x: clamp(x + dx, .3, .7), y: clamp(y, .2, .5), age: t - t0, size }); }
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
function burstAt(c, pos, color = '#fff3a0', seed = 3, n = 50) { const sp = K.sparkles(n, color, seed); sp.position.set(...pos); c.scene.add(sp); sp.visible = false; return (t, t0, spread = 4) => { sp.visible = t > t0 && t < t0 + 1.1; if (sp.visible) sp.burst(t - t0 + .02, spread); }; }
// scale factor after halving at each of the given times
function halves(t, times, d = .22) { let n = 0; times.forEach(ti => n += smooth(ti, ti + d, t)); return Math.pow(.5, n); }

// ---------- whistling ----------
// puckered-lips face drawn on the face canvas (eyes open, or closed with o.closed)
function whistleFace(p, closed = false) {
  const u = p.userData, key = closed ? 'whistleC' : 'whistle'; if (u._f === key) return; u._f = key;
  const cv = u.faceTex.userData.canvas, x = cv.getContext('2d'), W = cv.width, H = cv.height;
  K.drawFace2(x, W, H, closed ? 'blink' : 'smile', u.o); x.clearRect(W / 2 - 90, H * .7 - 44, 180, 110);
  const my = H * .7 - 4; x.fillStyle = '#d9576f'; x.beginPath(); x.ellipse(W / 2, my, 30, 34, 0, 0, 7); x.fill(); x.fillStyle = '#4a1019'; x.beginPath(); x.ellipse(W / 2, my, 13, 16, 0, 0, 7); x.fill();
  u.faceTex.needsUpdate = true;
}
// zipped lips face for "kept my lips shut tight"
function zipFace(p) {
  const u = p.userData; if (u._f === 'zip') return; u._f = 'zip';
  const cv = u.faceTex.userData.canvas, x = cv.getContext('2d'), W = cv.width, H = cv.height;
  K.drawFace2(x, W, H, 'determined', u.o); x.clearRect(W / 2 - 90, H * .7 - 44, 180, 110);
  const my = H * .7 - 6; x.strokeStyle = '#1b1416'; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(W / 2 - 70, my); x.lineTo(W / 2 + 70, my); x.stroke();
  x.lineWidth = 7; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(W / 2 + i * 19, my - 13); x.lineTo(W / 2 + i * 19, my + 13); x.stroke(); }
  u.faceTex.needsUpdate = true;
}
let NOTE = null;
function noteTex() { if (NOTE) return NOTE; NOTE = canvasTex(128, 128, (x, W, H) => {
  x.lineJoin = 'round'; const path = () => { x.beginPath(); x.ellipse(44, 96, 22, 16, -.4, 0, 7); x.moveTo(62, 92); x.lineTo(62, 18); x.lineTo(70, 18); x.quadraticCurveTo(80, 40, 104, 48); x.quadraticCurveTo(84, 44, 70, 34); x.lineTo(70, 92); x.closePath(); };
  path(); x.strokeStyle = '#3a2a40'; x.lineWidth = 12; x.stroke(); path(); x.fillStyle = '#ffffff'; x.fill(); }); return NOTE; }
function mouthPos(p) { p.updateMatrixWorld(true); const v = new THREE.Vector3(0, .55, .9); return p.userData.head.localToWorld(v); }
// little music notes floating out of the mouth in direction dir (world xz)
function notesFx(c, n = 4, cols = ['#ffd84a', '#8fd3ff', '#ff9ad5', '#9cff8a']) {
  // Points (not Sprites) so the ambient-occlusion pass skips them
  const sp = []; for (let i = 0; i < n; i++) { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
    const m = new THREE.Points(geo, new THREE.PointsMaterial({ map: noteTex(), color: cols[i % cols.length], size: 1, transparent: true, depthWrite: false, alphaTest: .02 })); m.visible = false; m.frustumCulled = false; c.scene.add(m); sp.push(m); }
  return (t, on, p, dir = [0, 1], reach = 2.6, sz = .75) => { const o = mouthPos(p); sp.forEach((m, i) => { const k = ((t * .85 + i / n) % 1); m.visible = on; if (!on) return;
    m.position.set(o.x + dir[0] * (.5 + k * reach) + Math.sin((t + i) * 5) * .18, o.y + .3 + k * 1.6, o.z + dir[1] * (.5 + k * reach)); m.material.opacity = Math.min(1, (1 - k) * 4, k * 8); m.material.size = 1.3 * sz * (.75 + .45 * k); }); };
}

// ---------- props ----------
function broccoli(seed = 4) { const g = new THREE.Group(), r = rng(seed); const cols = ['#2e7d32', '#388e3c', '#43a047', '#558b2f'].map(c => mat(c, { rough: .85 }));
  const stem = mat('#9ccc65', { rough: .7 });
  for (let i = 0; i < 16; i++) { const a = r() * 6.28, rr = Math.sqrt(r()) * .8, h = .55 + (1 - rr) * .55 + r() * .15; const f = new THREE.Group();
    const st = cyl(.09, .13, h, stem, 8); st.position.y = h / 2; f.add(st);
    for (let j = 0; j < 4; j++) { const b = sphere(.2 + r() * .08, cols[(i + j) % 4], 10); b.position.set((r() - .5) * .3, h + (r() - .2) * .15, (r() - .5) * .3); f.add(b); }
    f.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr); f.rotation.set((r() - .5) * .5, 0, (r() - .5) * .5); g.add(f); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function plate(r = 1.3) { const p = cyl(r, r * .85, .12, mat('#ffffff', { rough: .3 }), 32); p.position.y = .06; p.castShadow = true; p.receiveShadow = true; return p; }
function suitcase(color = '#8e24aa') { const g = new THREE.Group(); const m = mat(color, { rough: .45 });
  const b = box(3, 4, 1.5, m, .25); b.position.y = 2.25; g.add(b);
  for (const x of [-.8, 0, .8]) { const rib = box(.12, 3.6, 1.56, mat('#6a1b9a', { rough: .5 }), .04); rib.position.set(x, 2.25, 0); g.add(rib); }
  const hm = mat('#263238', { rough: .4 }); for (const x of [-.45, .45]) { const p = box(.14, .6, .14, hm); p.position.set(x, 4.55, 0); g.add(p); } const hb = box(1.05, .16, .2, hm, .05); hb.position.set(0, 4.9, 0); g.add(hb);
  for (const x of [-1.2, 1.2]) { const wh = cyl(.2, .2, .2, hm, 12); wh.rotation.x = Math.PI / 2; wh.position.set(x, .2, .55); g.add(wh); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function couch(color = '#e57373') { const g = new THREE.Group(); const m = mat(color, { rough: .85 }); const leg = mat('#5d4037');
  const base = box(6, 1.2, 2.6, m, .2); base.position.y = 1.2; g.add(base); const back = box(6, 2.2, .7, m, .3); back.position.set(0, 2.6, -1.0); g.add(back);
  for (const x of [-2.75, 2.75]) { const a = box(.7, 1.9, 2.6, m, .3); a.position.set(x, 1.9, 0); g.add(a); }
  for (const x of [-1.2, 1.2]) { const cu = box(2.3, .5, 2.0, mat('#ef9a9a', { rough: .9 }), .2); cu.position.set(x, 2.0, .25); g.add(cu); }
  for (const x of [-2.6, 2.6]) for (const z of [-1, 1]) { const l = cyl(.15, .12, .6, leg, 8); l.position.set(x, .3, z); g.add(l); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function boat() { const g = new THREE.Group();
  const sh = new THREE.Shape(); sh.moveTo(-6, 2.6); sh.lineTo(6.6, 2.6); sh.quadraticCurveTo(6.2, .9, 4.2, 0); sh.lineTo(-5.4, 0); sh.lineTo(-6, 2.6);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: true, bevelSize: .25, bevelThickness: .25, bevelSegments: 3 }); geo.translate(0, 0, -2);
  const hull = new THREE.Mesh(geo, mat('#ffffff', { rough: .35 })); hull.position.y = 1.0; g.add(hull);
  const stripe = box(11.4, .45, 4.6, mat('#1e88e5', { rough: .4 })); stripe.position.set(.3, 3.0, 0); g.add(stripe);
  const cab = box(4, 2.2, 3.2, mat('#fafafa', { rough: .4 }), .3); cab.position.set(-1.6, 4.7, 0); g.add(cab);
  const win = box(.15, 1.0, 2.6, mat('#4fc3f7', { rough: .1, metal: .2 })); win.position.set(.45, 5.0, 0); g.add(win);
  for (const x of [-3.5, 2.5]) { const b = box(1.2, 1.1, 3.2, mat('#8d6e63', { rough: .9 })); b.position.set(x, .55, 0); g.add(b); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function bus() { const g = new THREE.Group(); const y = mat('#ffc107', { rough: .4 });
  const b = box(14, 5, 4.6, y, .4); b.position.y = 3.4; g.add(b);
  const strip = box(12.4, 1.5, 4.7, mat('#263238', { rough: .15, metal: .3 })); strip.position.set(-.2, 4.4, 0); g.add(strip);
  for (let i = 0; i < 6; i++) { const p = box(.22, 1.6, 4.75, y); p.position.set(-5.6 + i * 2.2, 4.4, 0); g.add(p); }
  const ws = box(.2, 1.9, 4.0, mat('#263238', { rough: .1, metal: .3 })); ws.position.set(7.0, 4.3, 0); g.add(ws);
  const blk = mat('#212121', { rough: .5 }); const bump = box(.4, .6, 4.7, blk, .1); bump.position.set(7.1, 1.4, 0); g.add(bump);
  const lbl = K.sign('SCHOOL BUS', 7, 1.1, { bg: '#ffc107', color: '#212121', size: 150 }); lbl.position.set(-.8, 2.6, 2.33); g.add(lbl);
  for (const x of [-4.4, 4.4]) for (const z of [-2.1, 2.1]) { const wh = cyl(1.0, 1.0, .7, blk, 20); wh.rotation.x = Math.PI / 2; wh.position.set(x, 1.0, z); g.add(wh); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function flowerPot() { const g = new THREE.Group(); const pm = mat('#d4703a', { rough: .8 });
  const p = cyl(.55, .4, .8, pm, 24); p.position.y = .4; g.add(p); const rim = cyl(.62, .62, .18, pm, 24); rim.position.y = .78; g.add(rim);
  const dirt = cyl(.52, .52, .05, mat('#4e342e', { rough: 1 }), 24); dirt.position.y = .82; g.add(dirt);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
// tiny tree growing out of the pot: same look as the giant tree
function potTree(seed = 21) { const g = flowerPot(); const tr = K.roundTree(.075, '#5cb85c', rng(seed)); tr.position.y = .82; g.add(tr); return g; }
function wateringCan() { const g = new THREE.Group(); const m = mat('#43a047', { rough: .4, metal: .2 });
  const b = cyl(.55, .6, 1.1, m, 20); b.position.y = .55; g.add(b);
  const sp = cyl(.08, .12, 1.4, m, 10); sp.position.set(.85, .85, 0); sp.rotation.z = -1.0; g.add(sp);
  const rose = cyl(.2, .1, .2, m, 10); rose.position.set(1.45, 1.22, 0); rose.rotation.z = -1.0; g.add(rose);
  const h = new THREE.Mesh(new THREE.TorusGeometry(.4, .07, 8, 16, Math.PI), m); h.position.set(-.2, 1.1, 0); g.add(h);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function holdIn(p, obj, side = 'R', off = [0, -2.0, .2]) { const a = side === 'L' ? p.userData.armL : p.userData.armR; obj.position.set(...off); a.add(obj); return () => { obj.rotation.set(-a.rotation.x - p.userData.torso.rotation.x, 0, -a.rotation.z); }; }

// ---------- sets ----------
// kitchen with a kid-height table (the stock round table is hidden)
const TB = { x: 0, z: 0, w: 9, d: 5, top: 2.7 };
function kitchenB(c) { const r = S.kitchen(c);
  c.scene.children.forEach(o => { if (o.isMesh && o.position.y > 3.7 && o.position.y < 5.2 && Math.abs(o.position.z - .8) < 1.6 && Math.abs(o.position.x) < 3) o.visible = false; }); r.table.visible = false;
  const ceil = box(30, .4, 24, mat('#fffaf0', { rough: .9 })); ceil.position.set(0, 13.2, 0); ceil.castShadow = false; ceil.receiveShadow = false; c.scene.add(ceil);
  const tbl = new THREE.Group(); const top = box(TB.w, .3, TB.d, mat('#ffcc80', { rough: .5, map: K.plankTex('#ffcc80') }), .08); top.position.y = TB.top - .15; tbl.add(top);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(.35, TB.top - .3, .35, mat('#8d6e63')); l.position.set(x * (TB.w / 2 - .5), (TB.top - .3) / 2, z * (TB.d / 2 - .5)); tbl.add(l); }
  tbl.position.set(TB.x, 0, TB.z); c.scene.add(tbl);
  return { ...r, tbl };
}
const Z_K = [-.8, 0, -3.05];                 // Leo standing behind the table, facing the camera
const BR = [1.3, TB.top, -1.2];              // broccoli plate
const M_K = [-5.6, 0, -.6];                  // Mom at the end of the table
function lunch(c, s = 1.3) { const pl = plate(1.5); pl.position.set(BR[0], BR[1], BR[2]); c.scene.add(pl); const b = broccoli(); b.position.set(BR[0], BR[1] + .12, BR[2]); b.scale.setScalar(s); c.scene.add(b); return b; }

const YARD = [2.0, 0, 6.0];
function yard(c) { const r = S.homeYard(c); c.scene.children.forEach(o => { if (o.isMesh && Math.abs(o.position.z - 22) < .01) o.visible = false; }); return r; }
const TREE = [-13, 0, -1], TREE_S = 2.4;     // Grandpa's giant tree in the front yard
function bigTree(c, s = TREE_S) { const t = K.roundTree(1, '#5cb85c', rng(21)); t.position.set(...TREE); t.scale.setScalar(s); c.scene.add(t); return t; }
function noticeSign(c) { const g = new THREE.Group(); const post = box(.3, 4.2, .3, mat('#8d6e63')); post.position.y = 2.1; g.add(post);
  const tx = canvasTex(1280, 720, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.strokeStyle = '#d32f2f'; x.lineWidth = 22; x.strokeRect(14, 14, W - 28, H - 28);
    x.fillStyle = '#d32f2f'; x.font = '700 130px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('THIS TREE', W / 2, H * .32); x.fillText('MUST COME DOWN', W / 2, H * .68); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.5), new THREE.MeshStandardMaterial({ map: tx, roughness: .6 })); sg.position.y = 4.6; g.add(sg); g.position.set(NS[0], 0, NS[1]); g.rotation.y = .3; c.scene.add(g); return g; }
const NS = [TREE[0] + 5.2, TREE[2] + 5.0];   // notice sign spot (in front of the tree)

export const SHOTS = {
  // ---------------- L0 ----------------
  hook_whistle(c) {
    kitchenB(c); const o = leo(c, ...Z_K, 0); lunch(c, 1.3); const nf = notesFx(c);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [BR[0], BR[2]]], { az: .1, fy: .34, tilt: .22, margin: 1.6 });
      o.reset(); o.idle(t); o.userData.head.rotation.y = .3; whistleFace(o); nf(t, t > .15, o, [1, .15], 2.0); };
  },
  hook_shrink(c) {
    kitchenB(c); const o = leo(c, ...Z_K, 0); const b = lunch(c, 1.3); const bu = burstAt(c, [BR[0], BR[1] + 1.2, BR[2]], '#e8ffb0', 3, 50);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [BR[0], BR[2]]], { az: .1, fy: .34, tilt: .22, margin: 1.6 });
      b.scale.setScalar(1.3 * halves(t, [.12])); bu(t, .12, 3);
      o.reset(); o.idle(t); o.userData.head.rotation.y = .3; o.setFace(t > .9 ? 'happy' : 'shock'); popAt(c, 'HALF SIZE!', GRN, [BR[0], 6.4, BR[2]], .15, t, 0, 125); };
  },
  // ---------------- L1 ----------------
  leo_intro(c) {
    yard(c); const P = YARD; const o = leo(c, ...P, .15);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .18 }); o.reset(); o.idle(t); o.wave(t, 'R'); o.blinkAt(t, 'happy'); };
  },
  grandpa_teach(c) {
    yard(c); const g = gpa(c, -1.0, 0, 4.6, .55), o = leo(c, 2.4, 0, 6.4, -.5); const nf = notesFx(c, 3), nf2 = notesFx(c, 3, ['#ffd84a', '#ff9ad5', '#8fd3ff']);
    return t => { frame(c, t, [[-1.0, 4.6], [2.4, 6.4]], { az: .1, hy: 4.8, margin: 1.5 });
      g.reset(); g.idle(t); whistleFace(g, true); nf(t, true, g, [.3, .4], 2.0, .6);
      o.reset(); o.idle(t); o.userData.head.rotation.y = -.25; if (t > .6) { whistleFace(o); nf2(t + .4, true, o, [-.2, .5], 1.6, .5); } else { o.blinkAt(t, 'happy'); nf2(t, false, o); } };
  },
  // ---------------- L2 ----------------
  whistle_broccoli(c) {
    kitchenB(c); const o = leo(c, ...Z_K, 0); lunch(c, 1.3); const nf = notesFx(c); const tw = w(c, 'whistled', 0, .9);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [BR[0], BR[2]]], { az: -.3, fy: .35, tilt: .2, margin: 2.0 });
      o.reset(); o.idle(t); o.userData.head.rotation.y = .3; if (t > tw) whistleFace(o); else o.blinkAt(t, 'sad'); nf(t, t > tw, o, [1, .15], 2.0, .7);
      popAt(c, 'GIANT PILE', GRN, [BR[0], 6.0, BR[2]], w(c, 'giant', 0, 1.6), t, .05, 110); };
  },
  // ---------------- L3 ----------------
  broccoli_half(c) {
    kitchenB(c); const o = leo(c, ...Z_K, 0); const b = lunch(c, 1.3); const ts = w(c, 'shrank', 0, .2); const bu = burstAt(c, [BR[0], BR[1] + 1.2, BR[2]], '#e8ffb0', 5, 50);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [BR[0], BR[2]]], { az: -.12, fy: .34, tilt: .24, margin: 1.5 });
      b.scale.setScalar(1.3 * halves(t, [ts])); bu(t, ts, 3);
      o.reset(); o.idle(t); o.userData.head.rotation.y = .3; o.userData.head.rotation.x = .15; o.setFace(t > ts + .5 ? 'happy' : 'shock'); popAt(c, 'HALF!', GRN, [BR[0], 5.6, BR[2]], ts + .1, t, 0, 130); };
  },
  // ---------------- L4 ----------------
  broccoli_tiny(c) {
    kitchenB(c); const o = leo(c, ...Z_K, 0); const b = lunch(c, .65); const nf = notesFx(c); const ta = w(c, 'again', 0, .5), tsm = w(c, 'smaller', 0, 1.2);
    const bu = burstAt(c, [BR[0], BR[1] + .6, BR[2]], '#e8ffb0', 7, 40);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [BR[0], BR[2]]], { az: .2, fy: .34, tilt: .26, margin: 1.4 });
      b.scale.setScalar(.65 * halves(t, [ta + .25, tsm - .1])); bu(t, ta + .25, 2.5);
      o.reset(); o.idle(t); o.userData.head.rotation.y = .3; o.userData.head.rotation.x = .15; if (t < ta + .5) whistleFace(o); else o.setFace('smug'); nf(t, t < ta + .5, o, [1, .15], 1.8, .65);
      popAt(c, 'TINY!', GRN, [BR[0], 5.4, BR[2]], tsm, t, 0, 130); };
  },
  // ---------------- L5 ----------------
  mom_proud(c) {
    kitchenB(c); const m = mom(c, ...M_K, .7); const o = leo(c, ...Z_K, -.5); lunch(c, .16); const ta = w(c, 'ate', 0, .6);
    return t => { frame(c, t, [[M_K[0], M_K[2]], [Z_K[0], Z_K[2]], [BR[0], BR[2]]], { az: .5, hy: 4.8, margin: 1.8 });
      m.reset(); if (t > ta) m.cheer(t); else m.idle(t); m.setFace('happy'); o.reset(); o.idle(t); o.setFace('smug'); popAt(c, 'ALL GONE?!', YEL, [-3.0, 8.2, -1.6], ta, t, 0, 115); };
  },
  // ---------------- L6 ----------------
  suitcase_job(c) {
    yard(c); const n = add(c, MK.neighbor(), -1.6, 0, 3.2, .4); const sc = suitcase(); sc.position.set(-5.4, 0, 2.2); sc.rotation.y = .3; sc.scale.setScalar(1.25); c.scene.add(sc);
    const o = leo(c, 2.8, 0, 6.2, -.5); const tf = w(c, 'five', 0, 1.0);
    const bill = K.sign('$5', 1.6, .8, { bg: '#81c784', color: '#1b5e20', size: 140, border: '#2e7d32' }); bill.material.side = THREE.DoubleSide; const fixB = holdIn(n, bill, 'R', [0, -2.25, .35]);
    return t => { frame(c, t, [[-1.6, 3.2], [2.8, 6.2], [-5.4, 2.2]], { az: .3, hy: 4.8, margin: 1.9 });
      n.reset(); n.idle(t); n.userData.armR.rotation.x = -1.4 * smooth(tf - .4, tf, t); fixB(); bill.visible = t > tf - .3; n.blinkAt(t, 'smile');
      o.reset(); o.idle(t); o.userData.head.rotation.y = -.3; o.blinkAt(t, t > tf ? 'happy' : 'smile'); popAt(c, '+$5', GRN, [-1.6, 7.0, 3.2], tf, t, 0, 140); if (t > tf) setCounter(c, 5, tf, t); };
  },
  suitcase_shrink(c) {
    yard(c); const n = add(c, MK.neighbor(), -1.6, 0, 3.2, .4); const sc = suitcase(); sc.position.set(-5.4, 0, 2.2); sc.rotation.y = .3; c.scene.add(sc);
    const o = leo(c, 2.8, 0, 6.2, -.7); const nf = notesFx(c); const bu = burstAt(c, [-5.4, 2.2, 2.2], '#fff3a0', 9, 50);
    return t => { frame(c, t, [[-1.6, 3.2], [2.8, 6.2], [-5.4, 2.2]], { az: .3, hy: 4.8, margin: 1.9 });
      sc.scale.setScalar(1.25 * halves(t, [.35, .75])); bu(t, .35, 3.5);
      n.reset(); n.idle(t); n.setFace(t > 1.0 ? 'happy' : 'shock'); o.reset(); o.idle(t); whistleFace(o); nf(t, true, o, [-1, -.2], 2.4, .7); setCounter(c, 5, -1, t); };
  },
  // ---------------- L7 ----------------
  shrink_couch(c) {
    yard(c); const cu = couch(); cu.position.set(-5.2, 0, 1.4); cu.rotation.y = .35; c.scene.add(cu); const bd = bed1('#64b5f6'); bd.position.set(4.6, 0, -.6); bd.rotation.y = -.5; bd.scale.setScalar(.8); c.scene.add(bd);
    const o = leo(c, 0, 0, 6.4, 0); const nf = notesFx(c); const tc = w(c, 'couches', 0, .4), tb = w(c, 'beds', 0, .9);
    const b1 = burstAt(c, [-5.2, 2, 1.4], '#fff3a0', 3, 40), b2 = burstAt(c, [4.6, 2, -.6], '#fff3a0', 4, 40);
    return t => { frame(c, t, [[0, 6.4], [-5.2, 1.4], [4.6, -.6]], { az: 0, hy: 4.6, margin: 1.2 });
      cu.scale.setScalar(halves(t, [tc, tc + .3])); bd.scale.setScalar(.8 * halves(t, [tb, tb + .3])); b1(t, tc, 3); b2(t, tb, 3);
      o.reset(); o.idle(t); o.userData.head.rotation.y = t < tb - .2 ? .4 : -.4; whistleFace(o); nf(t, true, o, [t < tb - .2 ? -1 : 1, -.4], 2.4, .7); };
  },
  shrink_boat(c) {
    yard(c); const bt = boat(); bt.position.set(-4.2, 0, -1.5); bt.rotation.y = .25; c.scene.add(bt); const o = leo(c, 3.2, 0, 6.0, -.4); const nf = notesFx(c);
    const tb = w(c, 'boat', 0, 1.0); const bu = burstAt(c, [-4.2, 3.0, -1.5], '#fff3a0', 6, 60);
    return t => { frame(c, t, [[3.2, 6.0], [-4.2, -1.5], [-10.0, -1.5]], { az: .15, hy: 5.0, margin: 2.2, dx: .8 });
      bt.scale.setScalar(halves(t, [tb, tb + .3])); bu(t, tb, 4.5);
      o.reset(); o.idle(t); o.userData.head.rotation.y = -.2; if (t < tb + .4) whistleFace(o); else o.setFace('happy'); nf(t, t < tb + .4, o, [-1, -.4], 2.6, .7); popAt(c, 'A WHOLE BOAT!', YEL, [-1.0, 9.0, 2.0], tb, t, 0, 110); };
  },
  // ---------------- L8 ----------------
  money_300(c) {
    kitchenB(c); const o = leo(c, ...Z_K, 0); const m = mom(c, ...M_K, .8);
    const stacks = [0, 1, 2].map(i => { const s = box(1.6, 1, .8, mat('#ffffff', { rough: .6, map: K.signTex('$ $ $', { bg: '#81c784', color: '#1b5e20', size: 110, border: '#2e7d32', w: 512, h: 256 }) }), .05); s.position.set(1.2 + i * 1.25, 0, -1.2); s.rotation.y = -.2; c.scene.add(s); return s; });
    const sp = K.sparkles(60, '#b9f6ca', 12); c.scene.add(sp); const td = w(c, 'dollars', 0, c.I.dur - .4); const tend = Math.min(c.I.dur - .3, td + .1);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [M_K[0], M_K[2]]], { az: .12, hy: 4.8, margin: 1.5 });
      const u = smooth(.05, tend, t); const v = 5 + Math.round(u * 59) * 5; const done = v >= 300;
      o.reset(); if (done) o.cheer(t); else o.idle(t); o.setFace(done ? 'happy' : 'smug'); m.reset(); if (done) m.cheer(t + .2); else m.idle(t); m.setFace(done ? 'happy' : 'shock');
      stacks.forEach((s, i) => { const h = .1 + 1.4 * clamp(u * 3 - i); s.scale.y = h; s.position.y = TB.top + h / 2; });
      sp.visible = done; if (done) { sp.position.set(0, 6.5, -1); sp.burst((t - tend) + .05, 5); }
      c.ov.counter = { value: v, dir: 1, pop: done ? Math.max(0, 1 - (t - tend) / .2) : 0 }; };
  },
  // ---------------- L9 ----------------
  shrink_kid(c) {
    S.schoolyard(c); const P = [4.0, 0, 6.0]; const o = leo(c, ...P, 0);
    const ks = [[1.6, 3.4, .5, 51], [6.4, 3.4, -.5, 52], [.6, .6, .4, 53], [7.4, .6, -.4, 54]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry)); const tg = w(c, 'shrink', 0, 1.0);
    const sp = K.sparkles(60, '#fff3a0', 11); c.scene.add(sp);
    return t => { frame(c, t, [[P[0], P[2]]], { az: 0, margin: 4.4 }); setCounter(c, 300, -1, t);
      o.reset(); o.cheer(t); o.setFace('happy'); ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .7); q.setFace('happy'); });
      sp.visible = t > tg; sp.position.set(4, 7.5, 6); sp.burst(((t - tg) % 1.0 + 1) % 1.0 + .05, 5);
      popAt(c, 'SHRINK KID', GRN, [4.0, 10.6, 6.0], tg, t, 0, 120); };
  },
  // ---------------- L10 ----------------
  recess_whistle(c) {
    S.schoolyard(c); const P = [4.0, 0, 6.0]; const o = leo(c, ...P, -.15); const bs = bus(); bs.position.set(-7.0, 0, -4.0); bs.rotation.y = .1; c.scene.add(bs);
    const ks = [[8.6, 2.6, -.5, 61], [10.4, 5.0, -.7, 62]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry, .85)); const nf = notesFx(c, 5); const tw = w(c, 'whistled', 0, .7);
    return t => { frame(c, t, [[P[0], P[2]], [-7.0, -4.0]], { az: .3, hy: 5.0, margin: 1.8, dx: 1.6 });
      o.reset(); o.idle(t); o.userData.torso.rotation.y = Math.sin(t * 3) * .08; if (t > tw) whistleFace(o, true); else o.blinkAt(t, 'happy'); nf(t, t > tw, o, [-1, .1], 2.6, .75);
      ks.forEach((q, i) => { q.reset(); q.idle(t + i); q.blinkAt(t + i, 'smile'); }); };
  },
  // ---------------- L11 ----------------
  bus_tiny(c) {
    S.schoolyard(c); const P = [4.0, 0, 6.0]; const o = leo(c, ...P, -.6);
    // pivot at the bus's front corner next to Leo's feet, so it shrinks down beside his shoe
    const piv = new THREE.Group(); piv.position.set(2.3, 0, 7.2); c.scene.add(piv); const bs = bus(); bs.position.set(-7.2, 0, -2.4); bs.rotation.y = 0; piv.add(bs);
    const ts = w(c, 'shrank', 0, .3), tsh = w(c, 'shoe', 0, 1.2); const steps = [ts, ts + .2, ts + .4, ts + .6]; const bu = burstAt(c, [0, 1.5, 6.0], '#fff3a0', 8, 70);
    return t => { const s = halves(t, steps, .16); piv.scale.setScalar(s); bu(t, ts, 5);
      const k = smooth(ts, ts + .9, t); frame(c, t, [[P[0], P[2]], [lerp(-4.0, 2.0, k), lerp(4.0, 6.8, k)]], { az: lerp(.25, .55, k), hy: lerp(5.0, 3.6, k), fy: .34, margin: lerp(2.2, 1.6, k), push: 0, tilt: lerp(.09, .3, k) });
      o.reset(); o.idle(t); o.userData.head.rotation.x = .35 * k; o.userData.head.rotation.y = .5 * k; o.setFace(t > ts + .2 ? 'shock' : 'smile'); popAt(c, 'TINY BUS!', YEL, [P[0], 7.2, P[2]], tsh, t, 0, 125); };
  },
  // ---------------- L12 ----------------
  walk_home(c) {
    S.town(c); const z0 = 4, v = -1.7; const o = leo(c, 10.6, .35, z0, Math.PI); const ks = [[12.4, .9, 71], [9.0, 2.2, 72], [11.6, 3.4, 73]].map(([x, dz, i]) => ({ p: kid(c, i, x, .35, z0 + dz, Math.PI, .85), dz }));
    const tm = w(c, 'miles', 0, 1.2);
    return t => { const z = z0 + v * t; o.position.z = z; ks.forEach(q => q.p.position.z = z + q.dz);
      frame(c, t, [[10.6, z], [11.6, z + 3.4], [9.0, z + 2.2], [12.4, z + .9]], { az: Math.PI + .5, hy: 4.2, margin: 2.2, minD: 16, push: 0 });
      o.reset(); o.walk(t, .8, .5); o.setFace('sad'); o.userData.head.rotation.x = .2; ks.forEach((q, i) => { q.p.reset(); q.p.walk(t + i * .3, .8, .5); q.p.setFace(i === 1 ? 'angry' : 'sad'); });
      popAt(c, '2 MILES', RED, [11.0, 7.6, z + 1.5], tm, t, 0, 130); };
  },
  // ---------------- L13 ----------------
  lips_shut(c) {
    S.bedroom(c); const P = [-3.0, 0, 2.6]; const o = leo(c, ...P, .25); const tl = w(c, 'kept', 0, 1.0) - .1;
    return t => { frame(c, t, [[P[0], P[2]]], { az: .15 });
      o.reset(); o.idle(t); if (t > tl) zipFace(o); else o.setFace('sad'); popAt(c, 'NO MORE WHISTLING', RED, [P[0], 7.6, P[2]], .2, t, 0, 95); };
  },
  // ---------------- L14 ----------------
  grandpa_tree(c) {
    yard(c); c.dof = false; bigTree(c); noticeSign(c); const g = gpa(c, -3.2, 0, 3.6, -.7);
    return t => { frame(c, t, [[-3.2, 3.6], [TREE[0], TREE[2]], [NS[0], NS[1]]], { az: .35, hy: 6.5, fy: .44, margin: 2.0, tilt: -.05 });
      g.reset(); g.idle(t); g.userData.head.rotation.x = -.35; g.setFace('sad'); };
  },
  tree_sad(c) {
    yard(c); bigTree(c); const g = gpa(c, -3.2, 0, 3.6, -.5), o = leo(c, -.2, 0, 5.8, -.4);
    return t => { frame(c, t, [[-3.2, 3.6], [-.2, 5.8], [-9.5, 0]], { az: .2, hy: 5.4, fy: .36, margin: 2.0 });
      g.reset(); g.idle(t); g.userData.head.rotation.x = .2; g.setFace('sad'); o.reset(); o.idle(t); o.userData.head.rotation.y = -.4; o.setFace('sad'); };
  },
  // ---------------- L15 ----------------
  grandpa_memory(c) {
    yard(c); bigTree(c); const g = gpa(c, -9.6, 0, 1.6, -1.1);
    return t => { frame(c, t, [[-9.6, 1.6]], { az: -.45, hy: 5.2, margin: 3.0 });
      g.reset(); g.idle(t, .5); const u = g.userData; u.head.rotation.x = -.1; u.head.rotation.y = -.25 + .15 * Math.sin(t * .8); g.blinkAt(t, 'smile'); };
  },
  // ---------------- L16 ----------------
  last_whistle(c) {
    yard(c); bigTree(c); const o = leo(c, -4.0, 0, 7.6, -.75); const g = gpa(c, -.6, 0, 5.0, -.7); const nf = notesFx(c, 5); const tw = w(c, 'whistled', 0, 1.0), tb = w(c, 'breath', 0, .5);
    return t => { frame(c, t, [[-4.0, 7.6], [-.6, 5.0], [TREE[0], TREE[2]]], { az: .3, hy: 6.0, fy: .42, margin: 1.4 });
      o.reset(); o.idle(t); const u = o.userData; const br = smooth(tb - .2, tb + .2, t) * (1 - smooth(tw - .3, tw, t)); u.torso.position.y = .1 * br; u.armL.rotation.z = -.25 * br; u.armR.rotation.z = .25 * br;
      if (t > tw) whistleFace(o, true); else o.setFace('determined'); nf(t, t > tw, o, [-.9, -.4], 3.0, .75);
      g.reset(); g.idle(t); g.userData.head.rotation.y = -.5; g.blinkAt(t, t > tw + .3 ? 'smile' : 'sad'); };
  },
  // ---------------- L17 ----------------
  tree_shrink(c) {
    yard(c); const tr = bigTree(c); const o = leo(c, -4.0, 0, 7.6, -.75); const g = gpa(c, -.6, 0, 5.0, -.7); const nf = notesFx(c, 5);
    const T = [0, 1, 2].map(i => w(c, 'shrank', i, .2 + i * .45)); const bu = [0, 1, 2].map(i => burstAt(c, [TREE[0], 4, TREE[2]], '#e8ffb0', 3 + i, 60));
    return t => { const s = TREE_S * halves(t, T); tr.scale.setScalar(s);
      frame(c, t, [[-4.0, 7.6], [-.6, 5.0], [TREE[0], TREE[2]]], { az: .3, hy: lerp(8.5, 5.0, smooth(T[0], T[2] + .3, t)), margin: 1.6 + 2.8 * s / TREE_S, push: 0 });
      bu.forEach((b, i) => b(t, T[i], 5 * s / TREE_S + 1));
      o.reset(); o.idle(t); whistleFace(o, true); nf(t, true, o, [-.9, -.4], 3.0, .75); g.reset(); g.idle(t); g.userData.head.rotation.y = -.5; g.setFace('shock'); };
  },
  // ---------------- L18 ----------------
  tree_pot(c) {
    yard(c); c.dof = false; const g = gpa(c, -4.0, 0, 6.0, -.1); const pt = potTree(); const fix = holdIn(g, pt, 'R', [0, -2.25, .5]);
    const o = leo(c, .6, 0, 4.6, -.5); const sp = K.sparkles(50, '#fff3a0', 9); c.scene.add(sp); const tp = w(c, 'pot', 0, 1.0);
    return t => { frame(c, t, [[-4.0, 6.0], [.6, 4.6]], { az: -.1, hy: 4.2, margin: 1.5 });
      g.reset(); g.idle(t); const u = g.userData; u.armR.rotation.x = -1.3; fix(); g.setFace(t > .5 ? 'happy' : 'shock'); u.head.rotation.x = .2;
      o.reset(); o.idle(t); o.userData.head.rotation.y = -.4; o.blinkAt(t, 'happy'); sp.visible = t > tp - .3; sp.position.set(-2.5, 4.0, 7.6); sp.burst(((t - tp) % 1.0 + 1) % 1.0 + .05, 3);
      popAt(c, 'TINY TREE!', GRN, [-4.0, 8.2, 6.0], tp, t, 0, 120); };
  },
  // ---------------- L19 ----------------
  grandpa_table(c) {
    kitchenB(c); const g = gpa(c, ...Z_K, 0); const pt = potTree(); pt.position.set(BR[0] - .4, TB.top, BR[2] + .2); pt.scale.setScalar(1.3); c.scene.add(pt); const o = leo(c, 4.2, 0, -.4, -.7);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [4.2, -.4]], { az: .15, hy: 4.8, margin: 1.4 });
      g.reset(); g.idle(t); g.userData.head.rotation.x = .25; g.userData.head.rotation.y = .3; g.blinkAt(t, 'happy'); o.reset(); o.idle(t); o.userData.head.rotation.y = -.3; o.blinkAt(t, 'smile'); };
  },
  // ---------------- L20 ----------------
  grandpa_water(c) {
    kitchenB(c); const g = gpa(c, ...Z_K, .15); const u = g.userData; const ARM = -1.85;
    const can = wateringCan(); can.scale.setScalar(.75); c.scene.add(can);
    const place = () => { g.updateMatrixWorld(true); const hp = new THREE.Vector3(0, -1.7, 0); u.armR.localToWorld(hp); can.position.set(hp.x, hp.y - .35, hp.z); can.rotation.set(0, 0, -.5); can.updateMatrixWorld(true); const tip = new THREE.Vector3(1.45, 1.22, 0); can.localToWorld(tip); return tip; };
    g.reset(); u.armR.rotation.x = ARM; const tip0 = place();
    const pt = potTree(); pt.scale.setScalar(1.3); pt.position.set(tip0.x + .3, TB.top, tip0.z); c.scene.add(pt);
    const dm = mat('#64b5f6', { emissive: '#1e88e5', ei: .5, rough: .2 }); const drops = [0, 1, 2, 3, 4, 5].map(() => { const d = sphere(.07, dm, 8); c.scene.add(d); return d; });
    const fall = Math.max(.3, tip0.y - (TB.top + 1.07));
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [pt.position.x, pt.position.z]], { az: .1, fy: .34, tilt: .2, margin: 2.0 });
      g.reset(); g.idle(t, .3); u.armR.rotation.x = ARM; u.head.rotation.x = .3; u.head.rotation.y = .35; g.blinkAt(t, 'smile'); const tip = place();
      drops.forEach((d, i) => { const ph = (t * 1.8 + i / drops.length) % 1; d.position.set(tip.x + Math.sin(i * 2) * .06, tip.y - ph * fall, tip.z + Math.cos(i * 3) * .06); d.visible = ph < .95; }); };
  },
  // ---------------- L21 ----------------
  best_small(c) {
    yard(c); const g = gpa(c, -1.6, 0, 6.4, .1), o = leo(c, 2.2, 0, 4.4, -.4); const pt = potTree(); const fix = holdIn(g, pt, 'R', [0, -2.25, .5]);
    const sp = K.sparkles(60, '#fff3a0', 9); c.scene.add(sp); const tp = w(c, 'love', 0, .8);
    return t => { frame(c, t, [[-1.6, 6.4], [2.2, 4.4]], { az: -.05, hy: 4.6, margin: 1.6 });
      g.reset(); g.idle(t); const u = g.userData; u.armR.rotation.x = -1.3; fix(); g.blinkAt(t, 'happy');
      o.reset(); o.idle(t); o.userData.head.rotation.y = -.35; o.blinkAt(t, 'happy');
      sp.position.set(0, 6.8, 6.0); sp.visible = t > tp; sp.burst(((t - tp) % 1.0 + 1) % 1.0 + .05, 5); };
  },
  // ---------------- L22 ----------------
  leo_ask(c) {
    yard(c); const P = YARD; const o = leo(c, ...P, -.1);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.1 }); o.reset(); o.idle(t); o.point('R'); o.blinkAt(t, 'smug'); c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); };
  },
};
