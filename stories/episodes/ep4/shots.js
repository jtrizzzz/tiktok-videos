// Episode 4: "The Green Touch" — every plant Felix touches grows ten times bigger.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
import { car as car1 } from '/web/kit.js';
const { box, cyl, sphere, mat, smooth, clamp, ease, lerp, rng } = K;
const { CAST } = S;

// ---------- cast ----------
const FS = .9;
const MK = {
  felix: () => K.person({ style: 'hoodie', top: '#26c6da', topDark: '#00838f', pants: '#6d4c41', hair: 'cap', capColor: '#43a047', skin: K.SKIN.tan, shoes: '#ffffff', seed: .6 }),
  mom: () => K.person({ style: 'cardigan', top: '#ab47bc', inner: '#fff59d', pants: '#37474f', hair: 'curly', hairColor: '#3e2723', skin: K.SKIN.tan, lashes: true, shoes: '#6a1b9a', seed: 1.4 }),
  farmer1: () => K.person({ top: '#d32f2f', pants: '#1565c0', hair: 'cap', capColor: '#fbc02d', skin: K.SKIN.light, shoes: '#5d4037', seed: 2.1 }),
  farmer2: () => K.person({ style: 'cardigan', top: '#6d4c41', inner: '#ffe0b2', pants: '#33691e', hair: 'gray', hairColor: '#d7d7d7', skin: K.SKIN.dark, glasses: true, shoes: '#3e2723', seed: 2.6 }),
  farmer3: () => K.person({ top: '#7cb342', pants: '#4e342e', hair: 'bun', hairColor: '#5d4037', skin: K.SKIN.brown, lashes: true, shoes: '#3e2723', seed: 3.1 }),
  judge: () => K.person({ style: 'suit', top: '#1e88e5', pants: '#263238', hair: 'default', hairColor: '#212121', skin: K.SKIN.light, tie: '#e53935', shoes: '#111111', glasses: true, seed: 2.8 }),
};

// ---------- helpers ----------
const GREEN = '#7dff7a';
const SOIL = 1.85;
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
function felix(c, x, y, z, ry = 0, o = {}) { const p = MK.felix(); add(c, p, x, y, z, ry, FS); if (o.gloves) gloveOn(p); if (o.crown) p.userData.head.add(crown()); return p; }
function popAt(c, text, color, world, t0, t, dx = 0, size = 130) { if (t < t0) return; const [x, y] = c.project(...world); c.ov.pops.push({ text, color, x: clamp(x + dx, .2, .8), y: clamp(y, .27, .8), age: t - t0, size }); }
function sparkleFx(c, color = '#fff3a0', n = 40, seed = 3) { const sp = K.sparkles(n, color, seed); sp.visible = false; c.scene.add(sp); return (t, t0, pos, spread = 5) => { const a = t - t0; sp.visible = a >= 0 && a < 1.1; if (a < 0) return; sp.position.set(...pos); sp.burst(a, spread); }; }
function handWorld(p, side = 'R') { p.updateMatrixWorld(true); const v = new THREE.Vector3(); (side === 'R' ? p.userData.armR : p.userData.armL).children[1].getWorldPosition(v); return v; }
function headWorld(p) { p.updateMatrixWorld(true); const v = new THREE.Vector3(); p.userData.head.getWorldPosition(v); return v; }
const face2 = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
// tiny (0.1) -> full (1.0) growth with a springy settle
function growK(t, t0, d = .55, from = .1, to = 1) { if (t < t0) return from; const a = clamp((t - t0) / d); let k = lerp(from, to, 1 - Math.pow(1 - a, 3)); if (a >= 1) { const b = t - t0 - d; k *= 1 + .06 * Math.exp(-b * 6) * Math.sin(b * 20); } return k; }
// arm angle so the hand reaches height y (lean = forward torso bend); call after p.reset()
function solveArm(p, side, y, lean = 0, zr = 0) { const u = p.userData, arm = side === 'R' ? u.armR : u.armL; u.torso.rotation.x = lean; arm.rotation.z = zr; let lo = -Math.PI - lean, hi = -lean; for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; arm.rotation.x = m; if (handWorld(p, side).y < y) hi = m; else lo = m; } arm.rotation.x = (lo + hi) / 2; return arm.rotation.x; }
// move p in xz so its posed hand sits on target
function reachTo(p, side, target, lean = 0, zr = 0) { p.reset(); const a = solveArm(p, side, target[1], lean, zr); const h = handWorld(p, side); p.position.x += target[0] - h.x; p.position.z += target[2] - h.z; return a; }

// ---------- props ----------
const LEAF = '#43a047', LEAF2 = '#66bb6a', STEM = '#558b2f';
function tomatoPlant() { const g = new THREE.Group(); const st = cyl(.22, .32, 6.2, mat(STEM), 10); st.position.y = 3.1; g.add(st);
  const r = rng(21); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 1.4 + i * .6; const l = sphere(.8 + r() * .3, mat(i % 2 ? LEAF : LEAF2, { rough: .7 }), 12); l.scale.y = .6; l.position.set(Math.cos(a) * .95, y, Math.sin(a) * .95); g.add(l); }
  const top = sphere(1.0, mat(LEAF, { rough: .7 }), 12); top.position.y = 6.5; top.scale.y = .7; g.add(top);
  g.userData.fruits = []; for (let i = 0; i < 6; i++) { const a = i * 2.1 + .6, y = 1.9 + i * .66; const f = sphere(.95, mat('#e53935', { rough: .35 }), 20); f.scale.y = .9; f.position.set(Math.cos(a) * 1.45, y, Math.sin(a) * 1.45); g.add(f); const cap = cyl(.35, .45, .15, mat('#2e7d32'), 8); cap.position.set(f.position.x, y + .84, f.position.z); g.add(cap); g.userData.fruits.push(f, cap); }
  g.userData.h = 7.2; return g; }
function tomato() { const g = new THREE.Group(); const f = sphere(.95, mat('#e53935', { rough: .35 }), 24); f.scale.y = .9; g.add(f); const cap = cyl(.35, .45, .15, mat('#2e7d32'), 8); cap.position.y = .84; g.add(cap); const st = cyl(.06, .08, .35, mat('#2e7d32'), 6); st.position.y = 1.0; g.add(st); return g; }
function sunflower(seed = 1) { const g = new THREE.Group(); const st = cyl(.26, .36, 12.4, mat(STEM), 10); st.position.y = 6.2; g.add(st);
  for (let i = 0; i < 4; i++) { const l = sphere(1, mat(LEAF, { rough: .7 }), 12); l.scale.set(1.7, .14, .8); const s = i % 2 ? 1 : -1; l.position.set(s * 1.35, 3 + i * 2.1, 0); l.rotation.z = s * .35; g.add(l); }
  const head = new THREE.Group(); head.position.set(0, 12.6, .3); head.rotation.x = -.18; g.add(head);
  const disc = cyl(1.45, 1.45, .55, mat('#5d4037', { rough: .9 }), 28); disc.rotation.x = Math.PI / 2; head.add(disc);
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; const pt = sphere(.62, mat(i % 2 ? '#ffca28' : '#ffb300', { rough: .55 }), 10); pt.scale.set(.75, 1.7, .22); pt.position.set(Math.cos(a) * 2.25, Math.sin(a) * 2.25, -.05); pt.rotation.z = a - Math.PI / 2; head.add(pt); }
  g.userData.h = 15.2; return g; }
function carrot() { const g = new THREE.Group(); const root = new THREE.Mesh(new THREE.ConeGeometry(1.4, 9, 20), mat('#fb8c00', { rough: .55 })); root.rotation.x = Math.PI; root.position.y = -4.5; root.castShadow = true; g.add(root);
  const dome = sphere(1.4, mat('#fb8c00', { rough: .55 }), 20); dome.scale.y = .35; g.add(dome);
  for (let i = 0; i < 4; i++) { const ln = box(.5, .06, .06, mat('#e65100')); ln.position.set(Math.cos(i * 1.7) * (1.2 - i * .22), -1.4 - i * 1.6, Math.sin(i * 1.7) * (1.2 - i * .22)); ln.rotation.y = -i * 1.7 + Math.PI / 2; g.add(ln); }
  for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 1.1; const lf = box(.32, 5, .6, mat(i % 2 ? LEAF : '#2e7d32', { rough: .7 }), .12); const pv = new THREE.Group(); pv.rotation.set((i % 3 - 1) * .25, i * .9, a); lf.position.y = 2.5; pv.add(lf); g.add(pv); }
  g.userData.h = 5; return g; }
function pumpkin() { const geo = new THREE.SphereGeometry(4.5, 56, 36); const pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const ph = Math.atan2(v.z, v.x); const k = 1 - .08 * Math.pow(Math.abs(Math.sin(5 * ph)), .6); v.x *= k; v.z *= k; v.y *= .78; pos.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals(); const g = new THREE.Group(); const m = new THREE.Mesh(geo, mat('#ff8f00', { rough: .45 })); m.position.y = 3.51; m.castShadow = m.receiveShadow = true; g.add(m);
  const st = cyl(.42, .6, 1.6, mat('#7c8b3a', { rough: .8 }), 10); st.position.set(0, 7.3, 0); st.rotation.z = .15; g.add(st);
  g.userData.top = 7.02; return g; }
function daisy(col = '#ffffff', seed = 1) { const g = new THREE.Group(); const st = cyl(.12, .16, 4.3, mat(STEM), 8); st.position.y = 2.15; g.add(st);
  const l = sphere(.7, mat(LEAF, { rough: .7 }), 10); l.scale.set(1.3, .15, .6); l.position.set(.6, 1.6, 0); l.rotation.z = .4; g.add(l);
  const head = new THREE.Group(); head.position.y = 4.45; g.add(head);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const pt = sphere(.4, mat(col, { rough: .5 }), 10); pt.scale.set(.6, 1.35, .2); pt.position.set(Math.cos(a) * .85, Math.sin(a) * .85, 0); pt.rotation.z = a - Math.PI / 2; head.add(pt); }
  const ctr = sphere(.48, mat('#ffc107', { rough: .6 }), 14); ctr.scale.z = .5; ctr.position.z = .08; head.add(ctr);
  g.userData.h = 5.3; return g; }
function sprout() { const g = new THREE.Group(); const sm = mat('#7cb342', { unique: true }), lm = mat('#8bc34a', { unique: true });
  const low = cyl(.05, .06, .5, sm, 6); low.position.y = .25; g.add(low);
  const pv = new THREE.Group(); pv.position.y = .5; g.add(pv); const up = cyl(.045, .05, .45, sm, 6); up.position.y = .22; pv.add(up);
  const lf = [-1, 1].map(s => { const l = sphere(.17, lm, 8); l.scale.set(1.3, .25, .6); l.position.set(s * .16, .45, 0); pv.add(l); return l; });
  g.setDroop = k => { pv.rotation.z = k * 1.45; pv.rotation.x = k * .25; sm.color.set('#7cb342').lerp(new THREE.Color('#9e8a4a'), k); lm.color.set('#8bc34a').lerp(new THREE.Color('#a1887f'), k); lf.forEach((l, i) => { l.rotation.z = (i ? 1 : -1) * (.4 + k * .7); }); };
  g.setDroop(0); return g; }
function crown() { const g = new THREE.Group(); const gm = new THREE.MeshStandardMaterial({ color: '#ffc107', metalness: .7, roughness: .25, side: THREE.DoubleSide, emissive: '#5a3a00', emissiveIntensity: .35 });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.92, .92, .5, 24, 1, true), gm); g.add(band);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const sp = new THREE.Mesh(new THREE.ConeGeometry(.22, .55, 4), gm); sp.position.set(Math.cos(a) * .88, .52, Math.sin(a) * .88); g.add(sp); const gem = sphere(.11, mat(i % 2 ? '#e53935' : '#1e88e5', { rough: .2 }), 8); gem.position.set(Math.cos(a) * .93, 0, Math.sin(a) * .93); g.add(gem); }
  g.position.y = 2.1; g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function gloveOn(p) { const gm = mat('#ffd600', { rough: .6 }), cm = mat('#ff8f00', { rough: .6 });
  p.gl = [p.userData.armL, p.userData.armR].map(a => { const g = box(.96, .64, .96, gm, .2); g.position.y = -1.67; a.add(g); const cf = box(1.02, .22, 1.02, cm, .06); cf.position.y = -1.33; a.add(cf); g.castShadow = cf.castShadow = true; g.userData.cuff = cf; return g; }); }
function looseGlove() { const g = new THREE.Group(); const a = box(.96, .64, .96, mat('#ffd600', { rough: .6 }), .2); g.add(a); const cf = box(1.02, .22, 1.02, mat('#ff8f00', { rough: .6 }), .06); cf.position.y = .34; g.add(cf); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.scale.setScalar(FS); return g; }
// instanced grass blades; o.skip(x,z) excludes; returns {setH(k)} where k scales height (1 = short lawn)
function grassField(c, n, x0, x1, z0, z1, o = {}) {
  const geo = new THREE.ConeGeometry(.16, 1, 4); geo.translate(0, .5, 0);
  const inst = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .95 }), n); inst.castShadow = !!o.shadow; inst.receiveShadow = true;
  const r = rng(o.seed || 5), P = []; const col = new THREE.Color();
  while (P.length < n) { const x = lerp(x0, x1, r()), z = lerp(z0, z1, r()); if (o.skip && o.skip(x, z)) continue; P.push([x, z, r() * 6.28, (r() - .5) * .3, (r() - .5) * .3, 1.0 + r() * .35]); col.setHSL(.27 + r() * .07, .6 + r() * .2, .22 + r() * .1); inst.setColorAt(P.length - 1, col); }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sv = new THREE.Vector3(), pv = new THREE.Vector3();
  inst.setH = (k, wk = 1) => { const h0 = o.h || .6; for (let i = 0; i < n; i++) { const [x, z, ry, lx, lz, hs] = P[i]; e.set(lx, ry, lz); q.setFromEuler(e); pv.set(x, 0, z); sv.set(wk, h0 * hs * k, wk); m4.compose(pv, q, sv); inst.setMatrixAt(i, m4); } inst.instanceMatrix.needsUpdate = true; };
  inst.setH(1); c.scene.add(inst); return inst; }

// ---------- sets ----------
// home front yard + raised garden bed (x 5..15, z .4..3.6, soil top 1.85) + pumpkin patch at (-10, 2)
function garden(c, o = {}) {
  const R = S.homeYard(c);
  const pl = box(10, 1.8, 3.2, mat('#c68a4e', { rough: .75 }), .12); pl.position.set(10, .9, 2); c.scene.add(pl);
  const trim = box(10.3, .22, 3.5, mat('#a86a35', { rough: .7 }), .06); trim.position.set(10, 1.8, 2); c.scene.add(trim);
  const soil = box(9.4, .2, 2.6, mat('#5d4037', { rough: 1 }), .05); soil.position.set(10, 1.75, 2); c.scene.add(soil);
  const patch = new THREE.Mesh(new THREE.CircleGeometry(3.4, 36), mat('#6d4c41', { rough: 1 })); patch.rotation.x = -Math.PI / 2; patch.position.set(-10, .05, 2); patch.receiveShadow = true; c.scene.add(patch);
  const sprouts = (o.wilted || []).map(([x, k]) => { const s = sprout(); s.position.set(x, SOIL, 1.6); s.setDroop(k); c.scene.add(s); return s; });
  return { ...R, sprouts };
}
function tent(c, x, z, a, b, rad = 4) { const t = new THREE.Group();
  const tex = K.canvasTex(512, 64, (x2, W, H) => { for (let i = 0; i < 16; i++) { x2.fillStyle = i % 2 ? a : b; x2.fillRect(i * W / 16, 0, W / 16, H); } });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 4, 32, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: .7, side: THREE.DoubleSide })); wall.position.y = 2; t.add(wall);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(rad + 1, 3.6, 32), new THREE.MeshStandardMaterial({ map: tex, roughness: .7 })); roof.position.y = 5.8; t.add(roof);
  const fl = box(.1, 1.2, .9, mat(a)); fl.position.set(0, 8.1, .4); t.add(fl); const fp = cyl(.06, .06, 1.6, mat('#eeeeee'), 6); fp.position.y = 8.2; t.add(fp);
  t.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); t.position.set(x, 0, z); c.scene.add(t); return t; }
// fair ground: wooden stage x -7..7, z -10..-2, top y 1; banner text over the stage
function fair(c, banner = 'TOWN FAIR', o = {}) {
  const { scene } = c, r = rng(41);
  scene.add(K.skyDome('#3aa0ff', '#9ad7ff', '#d8f1ff', { clouds: 14 })); scene.add(K.mountains(14, 420));
  const L = K.dayLook(scene, { focus: [0, 0, -4], shadow: 40 }); scene.add(K.ground(1400, '#7bd35a'));
  const st = box(14, 1, 8, mat('#c8956a', { map: K.plankTex('#c8956a'), rough: .6 }), .08); st.position.set(0, .5, -6); scene.add(st);
  const skirt = box(14.2, .5, 8.2, mat('#e53935', { rough: .7 })); skirt.position.set(0, .75, -6); scene.add(skirt);
  for (const x of [-6.2, 6.2]) { const pole = cyl(.22, .22, 13.5, mat('#8d6e63'), 10); pole.position.set(x, 6.75, -9.6); scene.add(pole); }
  const bn = K.sign(banner, 12, 2.4, { bg: '#ffffff', color: '#e53935', size: 150, border: '#e53935' }); bn.position.set(0, 12, -9.5); scene.add(bn);
  scene.add(K.stringLights([-6.2, 13.2, -9.6], [-16, 9, 4], 14, 1.2)); scene.add(K.stringLights([6.2, 13.2, -9.6], [16, 9, 4], 14, 1.2));
  tent(c, -15, -10, '#e53935', '#ffffff'); tent(c, 15, -10, '#1e88e5', '#ffffff'); tent(c, -24, 4, '#43a047', '#ffffff'); tent(c, 24, 4, '#ffb300', '#ffffff');
  ['#ff5252', '#40c4ff', '#ffd740', '#69f0ae', '#e040fb', '#ff6e40'].forEach((cc, i) => { const b = K.balloon(cc, 6 + (i % 3)); b.position.set(i < 3 ? -8.5 - i * .9 : 8.5 + (i - 3) * .9, 0, -3 + (i % 2)); scene.add(b); });
  return { L };
}
function crackTex() { return K.canvasTex(512, 512, (x, W, H) => { const r = rng(17); x.fillStyle = '#d9b77a'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(110,75,35,.55)'; x.lineWidth = 3;
  for (let i = 0; i < 26; i++) { let px = r() * W, py = r() * H; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - .5) * 90; py += (r() - .5) * 90; x.lineTo(px, py); } x.stroke(); } }, [70, 70]); }
// apple tree with its own materials: alive(k) 0 = dry brown, 1 = green with apples
function appleTree(seed = 1) { const g = new THREE.Group(), r = rng(seed); const t = cyl(.45, .7, 8, mat('#8b5a2b', { rough: .9 }), 12); t.position.y = 4; g.add(t);
  const lm = mat('#b59a62', { rough: .8, unique: true }); const blobs = [];
  for (let i = 0; i < 5; i++) { const s = sphere(1.9 + r() * .8, lm, 18); s.position.set((r() - .5) * 2.4, 9.0 + r() * 1.4, (r() - .5) * 2.4); g.add(s); blobs.push(s); }
  const apples = []; for (let i = 0; i < 12; i++) { const b = blobs[i % 5]; const th = r() * 6.28, ph = (r() - .3) * 1.2; const rad = b.geometry.parameters.radius; const a = sphere(.32, mat('#e53935', { rough: .35 }), 12); a.position.set(b.position.x + Math.cos(th) * Math.cos(ph) * rad, b.position.y + Math.sin(ph) * rad, b.position.z + Math.sin(th) * Math.cos(ph) * rad); g.add(a); apples.push(a); }
  const dry = new THREE.Color('#b59a62'), green = new THREE.Color('#4caf50');
  g.alive = k => { lm.color.copy(dry).lerp(green, k); apples.forEach((a, i) => { const s = clamp(k * 1.6 - i * .05); a.scale.setScalar(s); a.visible = s > .01; }); };
  g.alive(0); g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); g.userData.lm = lm; return g; }
// dry orchard: first tree T0 at origin, others at least 9 away; fruit stand at (11, 0, 7)
function orchard(c) {
  const { scene } = c;
  scene.add(K.skyDome('#ff9f43', '#ffd27a', '#fff0c8', { clouds: 3 })); scene.add(K.mountains(12, 420, ['#c8a165', '#b98f52', '#d4ae72']));
  const L = K.dayLook(scene, { focus: [0, 0, 0], shadow: 50, sunColor: '#ffd9a0', sun: 2.7, sky: '#ffe2b0', gnd: '#c2a06a', fog: '#ffdca8', near: 150, far: 650 });
  const gr = K.ground(1400, '#ffffff', crackTex()); scene.add(gr);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(40, 40), new THREE.MeshBasicMaterial({ color: '#fff6d0', fog: false })); sun.position.set(-260, 330, -560); sun.lookAt(0, 0, 0); scene.add(sun);
  const T0 = appleTree(3); scene.add(T0);
  const trees = []; for (let i = -3; i <= 3; i++) for (let j = 1; j <= 5; j++) { const x = i * 9 + (j % 2) * 2, z = -j * 9; const t = appleTree(10 + i * 7 + j); t.position.set(x, 0, z); scene.add(t); trees.push(t); }
  for (const [x, z] of [[-14, 2], [-22, 6], [24, -2]]) { const t = appleTree(50 + x); t.position.set(x, 0, z); scene.add(t); trees.push(t); }
  const barn = new THREE.Group(); const bw = box(16, 10, 12, mat('#c62828', { rough: .8 })); bw.position.y = 5; barn.add(bw);
  const sh = new THREE.Shape(); sh.moveTo(-8.6, 0); sh.lineTo(8.6, 0); sh.lineTo(0, 5.5); sh.lineTo(-8.6, 0); const rg = new THREE.ExtrudeGeometry(sh, { depth: 12.8, bevelEnabled: false }); rg.translate(0, 0, -6.4);
  const rf = new THREE.Mesh(rg, mat('#5d4037', { rough: .8 })); rf.position.y = 10; barn.add(rf); const bd = box(6, 7, .3, mat('#ffffff')); bd.position.set(0, 3.5, 6.1); barn.add(bd); const bd2 = box(5.4, 6.4, .32, mat('#c62828')); bd2.position.set(0, 3.5, 6.12); barn.add(bd2);
  barn.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); barn.position.set(-34, 0, -58); barn.rotation.y = .3; scene.add(barn);
  // fruit stand
  const fs = new THREE.Group(); const ctr = box(7, 3, 2.4, mat('#a1662f', { map: K.plankTex('#a1662f'), rough: .7 }), .08); ctr.position.y = 1.5; fs.add(ctr);
  for (const x of [-3.3, 3.3]) { const p = cyl(.15, .15, 6.6, mat('#8d6e63'), 8); p.position.set(x, 3.3, -.9); fs.add(p); }
  const aw = box(7.6, .3, 3.4, mat('#ffffff'), .05); aw.position.set(0, 6.6, -.2); aw.rotation.x = .2; fs.add(aw);
  const sg = K.sign('APPLES', 5, 1.3, { bg: '#fff8e1', color: '#c62828', size: 160, border: '#c62828' }); sg.position.set(0, 1.7, 1.23); fs.add(sg);
  for (const x of [-2.2, 0, 2.2]) { const cr = new THREE.Group(); const cm = mat('#d7a86e', { rough: .8 }); const bt = box(1.8, .12, 1.4, cm); bt.position.y = .06; cr.add(bt);
    for (const [px, pz, sx, sz] of [[0, -.65, 1.8, .1], [0, .65, 1.8, .1], [-.85, 0, .1, 1.4], [.85, 0, .1, 1.4]]) { const s = box(sx, .8, sz, cm); s.position.set(px, .4, pz); cr.add(s); }
    cr.position.set(x, 3.0, .1); fs.add(cr); }
  fs.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); fs.position.set(11, 0, 7); scene.add(fs);
  return { L, T0, trees, stand: fs };
}
function farmers(c, list) { const mk = [MK.farmer1, MK.farmer2, MK.farmer3]; return list.map(([x, z, ry], i) => add(c, mk[i % 3](), x, 0, z, ry, 1.08)); }
function kidsAt(c, list) { return list.map(([x, z, ry, i]) => add(c, CAST.kid(i), x, 0, z, ry, .95)); }

export const SHOTS = {
  // ---------------- L0 ----------------
  town_open(c) { S.town(c); c.fx.grade.fade.value = 0; return t => { c.fx.grade.fade.value = 1 - smooth(0, .25, t); c.cam([{ t: 0, p: [26, 78, 170], l: [0, 0, 30], fov: 46 }, { t: c.I.dur, p: [14, 44, 92], l: [0, 4, -50], fov: 44 }], t); }; },
  hook_grow(c) {
    garden(c); const sf = sunflower(); sf.position.set(7.5, SOIL, 1.6); sf.scale.setScalar(.1); c.scene.add(sf);
    const p = felix(c, 7.5, 0, -1, 0); const a = reachTo(p, 'R', [7.5, SOIL + 15.2 * .1 - .2, 1.15], .1); const tg = w(c, 'grew', 0, .3); const sp = sparkleFx(c);
    return t => { const k = growK(t, tg, .6); sf.scale.setScalar(k);
      p.reset(); p.idle(t, .4); p.userData.torso.rotation.x = t < tg ? .1 : 0; const u = smooth(tg + .05, tg + .35, t); p.userData.armR.rotation.x = lerp(a, -.2, u); p.userData.head.rotation.x = -.55 * u; p.setFace(t < tg ? 'smile' : t < tg + .5 ? 'shock' : 'happy');
      sp(t, tg, [7.5, SOIL + 1.4, 1.6]);
      c.cam([{ t: 0, p: [3.2, 4.0, 11], l: [7.0, 3.3, 0.8], fov: 40 }, { t: tg, p: [3.2, 4.0, 11], l: [7.0, 3.4, 0.8], fov: 40 }, { t: tg + .7, p: [1.5, 4.6, 23], l: [7.2, 8.6, 0.8], fov: 46, e: 'out' }, { t: c.I.dur + .2, p: [1.4, 4.6, 23.5], l: [7.2, 8.8, 0.8], fov: 46 }], t);
      popAt(c, 'x10', GREEN, [7.5, 17.8, 1.6], tg + .45, t, .08); c.ov.speed = t > tg ? .6 * Math.exp(-(t - tg) * 2.5) : 0; };
  },
  // ---------------- L1 ----------------
  felix_intro(c) {
    garden(c, { wilted: [[6.5, .9], [8.2, 1], [9.9, .85], [11.6, 1], [13.3, .95]] }); const p = felix(c, 2.8, 0, 5.6, .35);
    return t => { p.reset(); p.idle(t); p.wave(t, 'R'); p.blinkAt(t, 'happy');
      c.cam([{ t: 0, p: [0.2, 4.2, 18.5], l: [3.6, 3.3, 4.5], fov: 40 }, { t: c.I.dur, p: [0.4, 4.2, 17.2], l: [3.6, 3.3, 4.5], fov: 40 }], t); };
  },
  sad_garden(c) {
    const G = garden(c, { wilted: [[6.5, .9], [8.2, 1], [9.9, .85], [11.6, 1], [13.3, .95]] }); const p = felix(c, 9.6, 0, -1.4, 0);
    return t => { p.reset(); p.idle(t, .3); p.userData.head.rotation.x = .35; p.setFace('sad');
      c.cam([{ t: 0, p: [14.2, 3.1, 8.6], l: [9.8, 2.9, 1.2], fov: 42 }, { t: c.I.dur, p: [13.8, 3.1, 8.0], l: [9.8, 2.9, 1.2], fov: 42 }], t); };
  },
  // ---------------- L2 ----------------
  wilt_close(c) {
    garden(c, { wilted: [[7.6, 1], [12.4, 1]] }); const s = sprout(); s.scale.setScalar(1.5); s.position.set(10, SOIL, 2); c.scene.add(s); const p = felix(c, 10.2, 0, -1.3, 0);
    return t => { s.setDroop(smooth(.1, c.I.dur - .1, t)); p.reset(); p.idle(t, .3); p.userData.head.rotation.x = .4; p.setFace('sad');
      c.cam([{ t: 0, p: [11.2, 3.5, 6.6], l: [10.1, 3.1, 1.4], fov: 38 }, { t: c.I.dur, p: [10.9, 3.4, 5.8], l: [10.1, 3.0, 1.4], fov: 38 }], t); };
  },
  // ---------------- L3 ----------------
  morning_walk(c) {
    garden(c); const p = felix(c, 0, 0, -15.4, 0);
    return t => { p.position.z = lerp(-15.4, -12.6, t / c.I.dur); p.reset(); p.walk(t, 1, .6); p.blinkAt(t, 'smile');
      c.cam([{ t: 0, p: [3.2, 4.6, -3.5], l: [0, 3.6, -14.5], fov: 42 }, { t: c.I.dur, p: [3.0, 4.5, -3.0], l: [0, 3.6, -13], fov: 42, e: 'lin' }], t); };
  },
  touch_tomato(c) {
    garden(c); const tp = tomatoPlant(); tp.position.set(7.5, SOIL, 1.6); tp.scale.setScalar(.1); c.scene.add(tp);
    const p = felix(c, 7.5, 0, -1, 0); const a = reachTo(p, 'R', [7.5, SOIL + .72 + .2, 1.6], .3); const tt = w(c, 'touched', 0, .06); const sp = sparkleFx(c, '#c6ff9a', 26, 4);
    return t => { p.reset(); p.idle(t, .2); p.userData.torso.rotation.x = .3; p.userData.armR.rotation.x = a - .35 * (1 - smooth(-.05, tt + .05, t)); p.setFace(t < tt + .1 ? 'smile' : 'happy');
      sp(t, tt + .05, [7.5, SOIL + .8, 1.6], 1.4);
      c.cam([{ t: 0, p: [12.4, 5.0, 8.6], l: [7.4, 3.6, 0.4], fov: 42 }, { t: c.I.dur, p: [11.9, 4.9, 7.9], l: [7.4, 3.5, 0.4], fov: 42 }], t); };
  },
  // ---------------- L4 ----------------
  tomato_grow(c) {
    garden(c); const tp = tomatoPlant(); tp.position.set(7.5, SOIL, 1.6); c.scene.add(tp);
    const p = felix(c, 7.5, 0, -1, 0); const a = reachTo(p, 'R', [7.5, SOIL + .72 + .2, 1.6], .3); const z0 = p.position.z, x0 = p.position.x; const tg = .04;
    return t => { tp.scale.setScalar(growK(t, tg, .5)); const u = smooth(.05, .5, t);
      p.reset(); p.position.z = z0 - 2.0 * u; p.position.x = x0 - .9 * u; p.rotation.y = .3 * u; p.userData.torso.rotation.x = .3 * (1 - u) - .1 * u; p.userData.armR.rotation.x = lerp(a, -.3, u); p.userData.armL.rotation.x = -.6 * u; p.userData.head.rotation.x = -.5 * u; p.setFace(t < .7 ? 'shock' : 'happy');
      c.cam([{ t: 0, p: [3.8, 4.0, 11.0], l: [6.8, 3.6, 0.6], fov: 44 }, { t: .55, p: [2.6, 4.8, 17.5], l: [6.8, 5.0, 0.4], fov: 46, e: 'out' }, { t: c.I.dur + .3, p: [2.5, 4.9, 18], l: [6.8, 5.1, 0.4], fov: 46 }], t, t > tg ? .05 * Math.exp(-(t - tg) * 3) : 0);
      popAt(c, 'x10', GREEN, [8.6, 10.2, 1.6], tg + .35, t); c.ov.speed = .7 * Math.exp(-t * 2.2); };
  },
  // ---------------- L5 ----------------
  big_tomato(c) {
    garden(c); const tp = tomatoPlant(); tp.position.set(7.5, SOIL, 1.6); c.scene.add(tp); const tm = tomato(); c.scene.add(tm);
    const p = felix(c, 9.2, 0, 5.6, -.2);
    return t => { p.reset(); p.idle(t, .5); const u = p.userData; u.armL.rotation.x = u.armR.rotation.x = -1.0; u.armL.rotation.z = .12; u.armR.rotation.z = -.12; p.blinkAt(t, 'happy');
      const hl = handWorld(p, 'L'), hr = handWorld(p, 'R'); tm.position.set((hl.x + hr.x) / 2, (hl.y + hr.y) / 2 + .15, (hl.z + hr.z) / 2 + .15);
      c.cam([{ t: 0, p: [11.2, 4.6, 16.5], l: [8.6, 4.2, 3.4], fov: 44 }, { t: c.I.dur, p: [10.9, 4.5, 15.2], l: [8.6, 4.2, 3.4], fov: 44 }], t); };
  },
  // ---------------- L6 ----------------
  touch_run(c) {
    garden(c); const cols = ['#ffffff', '#f8bbd0', '#ce93d8', '#ffffff', '#fff59d', '#f8bbd0'];
    const fl = [6, 7.6, 9.2, 10.8, 12.4, 14].map((x, i) => { const d = daisy(cols[i]); d.position.set(x, SOIL, 1.6); d.scale.setScalar(.1); c.scene.add(d); return d; });
    const p = felix(c, 3, 0, -.65, Math.PI / 2); const X0 = 3.2, X1 = 15.6; const sp = fl.map((_, i) => sparkleFx(c, '#fff3a0', 18, 20 + i));
    return t => { const x = lerp(X0, X1, t / (c.I.dur + .05)); p.position.x = x; p.reset(); p.run(t); const u = p.userData; u.armL.rotation.x = 0; u.armL.rotation.z = -.55; u.torso.rotation.x = .12; p.setFace('happy');
      fl.forEach((d, i) => { const tx = (d.position.x - X0 + .1) / (X1 - X0) * (c.I.dur + .05); d.scale.setScalar(growK(t, tx, .35)); sp[i](t, tx, [d.position.x, SOIL + .6, 1.6], 2); });
      c.cam([{ t: 0, p: [X0 + 6.0, 4.4, 11.0], l: [X0 + .6, 3.4, 0.6], fov: 46 }, { t: c.I.dur, p: [X1 + 4.0, 4.4, 11.0], l: [X1 - .8, 3.6, 0.6], fov: 46, e: 'lin' }], t); };
  },
  // ---------------- L7 ----------------
  sunflowers(c) {
    garden(c); const sfs = [8.2, 10.6, 13].map(x => { const s = sunflower(); s.position.set(x, SOIL, 1.6); s.scale.setScalar(.1); c.scene.add(s); return s; });
    const p = felix(c, 10.4, 0, 6.4, Math.PI);
    return t => { sfs.forEach((s, i) => s.scale.setScalar(growK(t, .02 + i * .07, .45))); p.reset(); p.idle(t); p.userData.head.rotation.x = -.6; p.cheer(t);
      c.cam([{ t: 0, p: [12.4, 2.2, 17.5], l: [10.6, 7.8, 1.6], fov: 52 }, { t: c.I.dur, p: [12.6, 2.2, 18.5], l: [10.6, 8.4, 1.6], fov: 52 }], t); };
  },
  carrots(c) {
    garden(c); const cs = [7.4, 10, 12.6].map((x, i) => { const k = carrot(); k.position.set(x, SOIL, 2); k.rotation.y = i; k.scale.setScalar(.1); c.scene.add(k); return k; });
    const p = felix(c, 3.2, 0, 4.6, .9); const dirt = sparkleFx(c, '#8d6e63', 40, 8);
    return t => { cs.forEach((k, i) => { const g = growK(t, .02 + i * .05, .4); k.scale.setScalar(g); k.position.y = SOIL + 4.2 * clamp((g - .1) / .9); });
      p.reset(); p.cheer(t); p.setFace('happy'); dirt(t, .02, [10, SOIL + .3, 2], 6);
      c.cam([{ t: 0, p: [8.6, 6.0, 19.5], l: [9.4, 6.2, 2], fov: 48 }, { t: c.I.dur, p: [8.6, 6.0, 18.6], l: [9.4, 6.3, 2], fov: 48 }], t); };
  },
  pumpkin_touch(c) {
    garden(c); const pk = pumpkin(); pk.scale.setScalar(.1); pk.position.set(-10, .05, 2); c.scene.add(pk);
    const p = felix(c, -10, 0, 0, 0); const a = reachTo(p, 'R', [-10, .05 + .75 + .22, 2], .75); const tp = w(c, 'pumpkin', 0, .45); const sp = sparkleFx(c, '#c6ff9a', 26, 6);
    return t => { p.reset(); p.userData.torso.rotation.x = .75; p.userData.armR.rotation.x = a - .3 * Math.max(0, Math.sin(t * 9)) * (t < tp ? 1 : 0); p.setFace(t < tp ? 'smile' : 'happy');
      sp(t, tp, [-10, .9, 2], 1.4);
      c.cam([{ t: 0, p: [-3.2, 4.4, 7.8], l: [-10.9, 2.6, 1.0], fov: 44 }, { t: c.I.dur, p: [-3.7, 4.3, 7.4], l: [-10.9, 2.6, 1.0], fov: 44 }], t); };
  },
  // ---------------- L8 ----------------
  pumpkin_top(c) {
    garden(c); const pk = pumpkin(); pk.position.set(-10, .05, 2); c.scene.add(pk); const p = felix(c, -10 + 1.25, 6.62, 2 + 1.05, .25);
    return t => { p.reset(); p.cheer(t * .8); p.userData.hips.position.y = 2; p.setFace('happy');
      c.cam([{ t: 0, p: [-4.5, 1.6, 17], l: [-10, 6.4, 2], fov: 50 }, { t: c.I.dur, p: [-5, 1.8, 15.8], l: [-10, 6.6, 2], fov: 50 }], t); };
  },
  pumpkin_car(c) {
    garden(c); const pk = pumpkin(); pk.position.set(-10, .05, 2); c.scene.add(pk); const p = felix(c, -10 + 1.25, 6.62, 2 + 1.05, .25);
    const cr = car1('#1982c4'); cr.position.set(-2.6, 0, 4); c.scene.add(cr);
    return t => { p.reset(); p.cheer(t * .8); p.userData.hips.position.y = 2; p.setFace('happy');
      c.cam([{ t: 0, p: [-7.4, 9.5, 38.5], l: [-7.6, 4.6, 3], fov: 46 }, { t: c.I.dur, p: [-7.4, 9.4, 37.2], l: [-7.6, 4.6, 3], fov: 46 }], t); };
  },
  // ---------------- L9 ----------------
  fair_prize(c) {
    fair(c); const pk = pumpkin(); pk.position.set(0, 1, -6.2); c.scene.add(pk);
    const p = felix(c, -5.6, 1, -3.4, .5); const jd = add(c, MK.judge(), 5.8, 1, -3.2, -Math.PI / 2 + .2, 1.08);
    const ros = rosette(); c.scene.add(ros); const tf = w(c, 'first', 0, .2); const pin = new THREE.Vector3(1.3, 4.6, -1.5);
    const ks = kidsAt(c, [[-6.6, 2.4, Math.PI - .3, 1], [-4.6, 5.6, Math.PI - .4, 2], [5.4, 2.0, Math.PI + .3, 3], [7.0, 5.0, Math.PI + .4, 4], [-8, 8, Math.PI - .4, 5], [8.6, 8.4, Math.PI + .4, 6]]);
    return t => { jd.reset(); jd.idle(t); jd.blinkAt(t, 'smile'); const u = smooth(tf - .4, tf, t); jd.userData.armR.rotation.x = -1.3 * u; jd.userData.armR.rotation.z = -.3 * u;
      if (t < tf) { const h = handWorld(jd, 'R'); ros.position.set(h.x - .2, h.y + .2, h.z + .3); } else ros.position.copy(pin); ros.rotation.y = 0;
      p.reset(); if (t > tf) p.cheer(t); else p.idle(t); p.setFace(t > tf ? 'happy' : 'smile');
      ks.forEach((k, i) => { k.reset(); if (t > tf) k.cheer(t + i * .3); else k.idle(t + i); });
      c.cam([{ t: 0, p: [0, 6.5, 25], l: [0, 6, -5], fov: 50 }, { t: tf + .1, p: [0.3, 6.2, 21], l: [0.3, 5.4, -4], fov: 50 }, { t: c.I.dur + .3, p: [1.6, 5.2, 8.5], l: [1.1, 4.6, -2], fov: 46, e: 'out' }], t); };
  },
  // ---------------- L10 ----------------
  carrot_school(c) {
    S.schoolyard(c); lyingCarrot(c, 4, 0); const p = felix(c, 7.4, 0, 6.2, -.5);
    const ks = kidsAt(c, [[0.4, -5.5, 1.2, 11], [0.6, -1.2, 1.4, 12], [1.2, 2.6, 1.6, 13], [7.6, -6.5, -1.0, 14], [7.8, -2.6, -1.3, 15], [-1.6, -8.5, .9, 16], [5.6, -9.5, -.4, 17], [9.6, 1.0, -1.6, 18]]);
    return t => { p.reset(); p.idle(t); p.wave(t, 'R'); p.blinkAt(t, 'happy'); ks.forEach((k, i) => { k.reset(); k.cheer(t + i * .35); k.setFace('happy'); });
      c.cam([{ t: 0, p: [5.2, 16, 16.5], l: [3.6, 0, -3], fov: 46 }, { t: c.I.dur, p: [5.2, 15.4, 15.6], l: [3.6, 0, -3], fov: 46 }], t); };
  },
  kids_eat(c) {
    S.schoolyard(c); lyingCarrot(c, 4, 0);
    const ks = kidsAt(c, [[1.0, 4.0, .3, 21], [5.2, 6.4, -.1, 22]]); const sl = ks.map(() => carrotSlice(c));
    return t => { ks.forEach((k, i) => { k.reset(); k.idle(t + i); const u = k.userData; u.armR.rotation.x = -1.55 + Math.sin(t * 6 + i) * .1; u.armR.rotation.z = -.35; const h = handWorld(k, 'R'); sl[i].position.set(h.x, h.y + .55, h.z + .25); sl[i].rotation.set(Math.PI / 2 - .2, 0, 0); k.setFace(Math.sin(t * 9 + i * 2) > 0 ? 'chew' : 'happy'); });
      c.cam([{ t: 0, p: [4.0, 5.4, 17.5], l: [3.2, 4.3, 4.6], fov: 44 }, { t: c.I.dur, p: [4.0, 5.3, 16.6], l: [3.2, 4.3, 4.6], fov: 44 }], t); };
  },
  // ---------------- L11 ----------------
  garden_king(c) {
    fair(c, 'GARDEN KING'); const p = felix(c, 0, 1, -4.2, 0, { crown: true }); const sp = K.sparkles(70, '#ffe08a', 12); c.scene.add(sp);
    const ks = kidsAt(c, [[-6.4, 2.6, Math.PI - .4, 31], [-4.6, 5.6, Math.PI - .3, 32], [4.8, 2.4, Math.PI + .4, 33], [6.6, 5.4, Math.PI + .3, 34], [-8.2, 7.6, Math.PI - .4, 35], [8.4, 8, Math.PI + .4, 36]]);
    return t => { p.reset(); p.idle(t); p.wave(t, 'R'); p.blinkAt(t, 'happy'); ks.forEach((k, i) => { k.reset(); k.cheer(t + i * .3); k.setFace('happy'); }); sp.position.set(0, 8, -4); sp.burst((t % 1.1) + .1, 6);
      c.cam([{ t: 0, p: [0, 6.2, 19], l: [0, 6.4, -6], fov: 48 }, { t: c.I.dur, p: [0, 6.0, 17.5], l: [0, 6.4, -6], fov: 48 }], t); };
  },
  // ---------------- L12 ----------------
  trip(c) {
    garden(c); const p = felix(c, -6, 0, 2.2, 0); const F = fallPose(p); F(1, 0); lawn(c, false, handSkip(p)); const tt = w(c, 'tripped', 0, .5);
    return t => { const u = smooth(tt, tt + .45, t); const fz = lerp(-1, 2.2, smooth(0, tt + .2, t)); p.position.set(-6, 0, fz); F(u, t);
      if (u === 0) { p.walk(t, 1, .6); p.blinkAt(t, 'smile'); }
      c.cam([{ t: 0, p: [-2.4, 3.8, 13.5], l: [-6, 2.6, 1.6], fov: 44 }, { t: c.I.dur, p: [-2.6, 3.6, 12.6], l: [-6, 2.0, 2.4], fov: 44 }], t, u > .9 && t < tt + .8 ? .04 : 0); };
  },
  // ---------------- L13 ----------------
  hands_grass(c) {
    garden(c); const p = felix(c, -6, 0, 2.2, 0); const F = fallPose(p); F(1, 0); lawn(c, false, handSkip(p)); const hl = handWorld(p, 'L'), hr = handWorld(p, 'R'); const mid = [(hl.x + hr.x) / 2, 0, (hl.z + hr.z) / 2];
    const tl = w(c, 'landed', 0, .6); const sp = sparkleFx(c, '#c6ff9a', 40, 9);
    return t => { F(1, t); sp(t, tl, [mid[0], .4, mid[2]], 3);
      c.cam([{ t: 0, p: [mid[0] + 7.0, 5.2, mid[2] + 3.6], l: [mid[0], 1.0, mid[2] - .6], fov: 40 }, { t: c.I.dur, p: [mid[0] + 6.4, 4.9, mid[2] + 3.3], l: [mid[0], 1.0, mid[2] - .6], fov: 40 }], t); };
  },
  // ---------------- L14 ----------------
  lawn_up(c) {
    garden(c); const p = felix(c, -6, 0, 2.2, 0); const F = fallPose(p); F(1, 0); const L = lawn(c, true, handSkip(p)); const ts = w(c, 'shot', 0, .45);
    return t => { const g = growK(t, ts, .45, 1, 10); L.setH(g, 1 + (g - 1) / 9 * 2.5); F(1, t); p.setFace(t > ts ? 'shock' : 'nervous');
      c.cam([{ t: 0, p: [0.5, 6.5, 13], l: [-6, 2.2, 2.0], fov: 46 }, { t: ts, p: [0.5, 6.5, 13], l: [-6, 2.2, 2.0], fov: 46 }, { t: c.I.dur + .2, p: [2.5, 13.5, 21], l: [-6, 5.0, 1.0], fov: 48, e: 'out' }], t, t > ts ? .05 * Math.exp(-(t - ts) * 3) : 0);
      c.ov.speed = t > ts ? .6 * Math.exp(-(t - ts) * 2.5) : 0; };
  },
  lawn_door(c) {
    garden(c); const L = lawn(c, true); L.setH(10, 3.5);
    return t => { c.cam([{ t: 0, p: [4.5, 14.5, 9], l: [0, 8.5, -17], fov: 46 }, { t: c.I.dur, p: [4.8, 15.2, 12], l: [0, 8.5, -17], fov: 46 }], t);
      popAt(c, 'x10', GREEN, [-5, 13, -12], .15, t); };
  },
  // ---------------- L15 ----------------
  mom_lost(c) {
    const cam = [-1.6, 6.4, -3.2], mp = [-4.4, -9.2];
    garden(c); const L = lawn(c, true, (x, z) => { const ax = cam[0] - mp[0], az = cam[2] - mp[1]; const k = clamp(((x - mp[0]) * ax + (z - mp[1]) * az) / (ax * ax + az * az)); const dx = x - (mp[0] + ax * k), dz = z - (mp[1] + az * k); return dx * dx + dz * dz < 2.2 * 2.2; }); L.setH(10, 3.5);
    const m = add(c, MK.mom(), mp[0], 0, mp[1], face2(mp[0], mp[1], cam[0], cam[2]) + .3, 1.05);
    return t => { m.reset(); m.idle(t); const u = m.userData; u.armL.rotation.x = u.armR.rotation.x = -1.25; u.armL.rotation.z = -.5 - Math.sin(t * 5) * .15; u.armR.rotation.z = .5 + Math.sin(t * 5) * .15; u.head.rotation.y = Math.sin(t * 2.6) * .45; m.setFace('nervous');
      c.cam([{ t: 0, p: cam, l: [mp[0], 5.0, mp[1]], fov: 50 }, { t: c.I.dur, p: [cam[0] + .3, cam[1], cam[2] + .4], l: [mp[0], 5.0, mp[1]], fov: 50 }], t); };
  },
  // ---------------- L16 ----------------
  gloves(c) {
    S.bedroom(c); const p = felix(c, -3, 0, -1, .1, { gloves: true });
    return t => { p.reset(); p.idle(t, .4); const u = smooth(0, .3, t); const s = p.userData; s.armL.rotation.x = s.armR.rotation.x = -1.75 * u; s.armL.rotation.z = .25 * u; s.armR.rotation.z = -.25 * u; p.setFace('determined');
      c.cam([{ t: 0, p: [-2, 4.6, 9.6], l: [-3, 4.0, -1], fov: 40 }, { t: c.I.dur, p: [-2.1, 4.5, 8.6], l: [-3, 4.0, -1], fov: 40 }], t); };
  },
  gloves_school(c) {
    S.schoolyard(c); const p = felix(c, 4, 0, 6, 0, { gloves: true }); const ks = kidsAt(c, [[-2, -6, .5, 41], [10.5, -4, -.6, 42], [9, 2, -1.2, 43]]);
    return t => { p.position.z = lerp(5, 8.5, t / c.I.dur); p.reset(); p.walk(t, 1, .55); p.blinkAt(t, 'smile'); ks.forEach((k, i) => { k.reset(); k.idle(t + i); k.blinkAt(t + i, 'smile'); });
      c.cam([{ t: 0, p: [6.5, 4.6, 19], l: [4, 3.4, 5], fov: 42 }, { t: c.I.dur, p: [6.5, 4.6, 21], l: [4, 3.4, 8.5], fov: 42, e: 'lin' }], t); };
  },
  // ---------------- L17 ----------------
  no_giant(c) {
    S.schoolyard(c); const bed = box(7, 1.2, 2.6, mat('#c68a4e', { rough: .75 }), .1); bed.position.set(11, .6, 10); c.scene.add(bed); const so = box(6.4, .2, 2.1, mat('#5d4037', { rough: 1 })); so.position.set(11, 1.15, 10); c.scene.add(so);
    const dz = [9, 11, 13].map((x, i) => { const d = daisy(['#ffffff', '#f8bbd0', '#fff59d'][i]); d.position.set(x, 1.25, 9.8); d.scale.setScalar(.12); c.scene.add(d); return d; });
    const p = felix(c, 11, 0, 7.4, 0, { gloves: true }); const a = reachTo(p, 'R', [11, 1.25 + 5.3 * .12 + .22, 9.8], .35); const ts = .25;
    return t => { p.reset(); const u = smooth(0, ts, t), v = smooth(ts + .45, ts + .75, t); p.userData.torso.rotation.x = .35 * (1 - v); p.userData.armR.rotation.x = lerp(0, a, u) * (1 - v); if (v > 0) { p.shrug(t); p.userData.armL.rotation.x = p.userData.armR.rotation.x = -.6 * v; }
      p.setFace(t < ts + .4 ? 'smile' : 'sad');
      c.cam([{ t: 0, p: [12.2, 4.6, 19.5], l: [11, 3.2, 8.8], fov: 42 }, { t: c.I.dur, p: [12.1, 4.5, 18.7], l: [11, 3.2, 8.8], fov: 42 }], t); };
  },
  no_king(c) {
    S.schoolyard(c); const p = felix(c, 13.7, .8, -6.6, -Math.PI / 2, { gloves: true }); const cw = crown(); cw.scale.setScalar(FS); cw.position.set(14, 2.45, -4.2); cw.rotation.z = .25; c.scene.add(cw);
    return t => { p.reset(); p.sit(); p.userData.head.rotation.x = .4; p.userData.armL.rotation.x = p.userData.armR.rotation.x = -.5; p.blinkAt(t, 'sad');
      c.cam([{ t: 0, p: [4.6, 4.6, -.6], l: [14, 3.0, -5.4], fov: 42 }, { t: c.I.dur, p: [5.2, 4.5, -1.1], l: [14, 3.0, -5.4], fov: 42 }], t); };
  },
  // ---------------- L18 ----------------
  dry_summer(c) {
    orchard(c); c.fx.grade.warm.value = 1.2;
    return t => { c.cam([{ t: 0, p: [30, 12, 42], l: [0, 4, -12], fov: 46 }, { t: c.I.dur, p: [27, 11, 38], l: [0, 4, -12], fov: 46 }], t); };
  },
  // ---------------- L19 ----------------
  orchard_dying(c) {
    const O = orchard(c); c.fx.grade.warm.value = 1.2; const T = O.T0; const lm = T.userData.lm; const from = new THREE.Color('#9e9d24'), to = new THREE.Color('#a1887f');
    const r = rng(77); const lv = []; for (let i = 0; i < 30; i++) { const l = box(.4, .05, .3, mat(i % 2 ? '#8d6e63' : '#b59a62', { rough: .8 })); l.userData.d = [(r() - .5) * 6, 7.5 + r() * 3.5, (r() - .5) * 6, r() * 1.2, r() * 6]; c.scene.add(l); lv.push(l); }
    return t => { lm.color.copy(from).lerp(to, smooth(0, c.I.dur * .8, t));
      lv.forEach(l => { const [x, y, z, d, ph] = l.userData.d; const a = Math.max(0, t - d * .6); const yy = Math.max(.05, y - a * 2.6); l.position.set(x + Math.sin(a * 3 + ph) * .5, yy, z + Math.cos(a * 2 + ph) * .3); l.rotation.set(a * 4 + ph, ph, a * 3); });
      c.cam([{ t: 0, p: [7.5, 4.6, 17], l: [0, 7.0, 0], fov: 46 }, { t: c.I.dur, p: [7.0, 4.5, 15.8], l: [0, 7.2, 0], fov: 46 }], t); };
  },
  // ---------------- L20 ----------------
  farmers_sad(c) {
    orchard(c); c.fx.grade.warm.value = 1.2; const fm = farmers(c, [[8.4, 4.6, .3], [11, 4.4, 0], [13.6, 4.6, -.3]]);
    return t => { fm.forEach((f, i) => { f.reset(); f.idle(t + i, .3); f.userData.head.rotation.x = .3; f.blinkAt(t + i * .4, 'sad'); });
      c.cam([{ t: 0, p: [12.6, 5.6, 20.5], l: [11, 4.4, 6], fov: 44 }, { t: c.I.dur, p: [12.4, 5.5, 19.2], l: [11, 4.4, 6], fov: 44 }], t); };
  },
  // ---------------- L21 ----------------
  farmers_look(c) {
    orchard(c); c.fx.grade.warm.value = 1.2; const F = [8.4, 4.6, .3], G = [11, 4.4, 0], H = [13.6, 4.6, -.3]; const fm = farmers(c, [F, G, H]);
    const p = felix(c, 10.2, 0, 15.5, Math.PI, { gloves: true }); const tt = w(c, 'turned', 0, .3);
    const r0 = [Math.PI / 2 - .3, Math.PI * .1, -Math.PI / 2 + .3];
    return t => { const u = smooth(tt, tt + .35, t); fm.forEach((f, i) => { f.reset(); f.idle(t + i, .3); const r1 = face2(f.position.x, f.position.z, 10.2, 15.5); f.rotation.y = lerp(r0[i], r1, u); f.userData.head.rotation.x = .3 * (1 - u); f.setFace(u > .5 ? 'shock' : 'sad'); });
      p.reset(); p.idle(t, .3);
      c.cam([{ t: 0, p: [12.6, 6.4, 22.5], l: [10.6, 4.4, 6], fov: 42 }, { t: c.I.dur + .4, p: [12.2, 6.2, 21], l: [10.6, 4.4, 6], fov: 42 }], t); };
  },
  // ---------------- L22 ----------------
  gloves_off(c) {
    orchard(c); c.fx.grade.warm.value = 1.2; const p = felix(c, 6, 0, 14, .5, { gloves: true }); const G1 = looseGlove(), G2 = looseGlove(); c.scene.add(G1, G2); G1.visible = G2.visible = false;
    const t1 = w(c, 'off', 0, .32), t2 = t1 + .4;
    const pose = t => { p.reset(); p.idle(t, .3); const s = p.userData; const a = smooth(0, .2, t);
      s.armL.rotation.x = -1.25 * a; s.armL.rotation.z = .2 * a; s.armR.rotation.x = -1.3 * a; s.armR.rotation.z = -.55 * a;
      const pull = smooth(t1 - .05, t1 + .25, t); s.armR.rotation.z = lerp(-.55 * a, .5, pull); s.armR.rotation.x = lerp(-1.3 * a, -.7, pull);
      const sh = smooth(t2, t2 + .2, t); s.armL.rotation.x = lerp(-1.25 * a, -.3, sh); s.armR.rotation.x = lerp(s.armR.rotation.x, -.2, sh); p.setFace('determined'); };
    pose(t2); const h2 = handWorld(p, 'R');
    return t => { pose(t); const [gL, gR] = p.gl; gL.visible = gL.userData.cuff.visible = t < t1; gR.visible = gR.userData.cuff.visible = t < t2;
      if (t >= t1 && t < t2) { const h = handWorld(p, 'R'); G1.visible = true; G1.position.set(h.x, h.y - .45, h.z + .2); G1.rotation.set(0, .5, .3); }
      if (t >= t2) { const a = t - t2; G1.visible = G2.visible = true; G1.position.set(h2.x + a * 1.2, Math.max(.3, h2.y - .45 - 9 * a * a), h2.z + a * .8); G1.rotation.set(a * 5, .5, .3 + a * 3); G2.position.set(h2.x + a * 1.6 + .3, Math.max(.3, h2.y - 9 * a * a), h2.z + a * .4); G2.rotation.set(a * 6, 1, a * 4); }
      c.cam([{ t: 0, p: [10.4, 4.6, 24.5], l: [6.4, 3.6, 14], fov: 42 }, { t: c.I.dur, p: [10.1, 4.5, 23.4], l: [6.4, 3.6, 14], fov: 42 }], t); };
  },
  // ---------------- L23 ----------------
  touch_tree(c) {
    const O = orchard(c); c.fx.grade.warm.value = 1.2; const T = O.T0; const p = felix(c, 0, 0, 2, Math.PI); const a = reachTo(p, 'R', [-.15, 3.1, .86], .05);
    const tt = w(c, 'touched', 0, .1); const sp = sparkleFx(c, '#c6ff9a', 50, 11);
    return t => { const k = smooth(tt + .1, tt + .5, t); T.alive(k); c.fx.grade.warm.value = 1.2 * (1 - k * .6); p.reset(); p.userData.torso.rotation.x = .05; p.userData.armR.rotation.x = lerp(0, a, smooth(0, tt, t)); p.setFace(t > tt + .2 ? 'happy' : 'determined');
      sp(t, tt + .05, [0, 8.5, 0], 6);
      c.cam([{ t: 0, p: [-8.8, 4.0, -0.6], l: [0.3, 4.9, 1.0], fov: 52 }, { t: c.I.dur, p: [-8.3, 4.0, -0.5], l: [0.3, 5.0, 1.0], fov: 52 }], t); };
  },
  tree_giant(c) {
    const O = orchard(c); const T = O.T0; T.alive(1); c.fx.grade.warm.value = .5; const p = felix(c, 0, 0, 1.6, Math.PI);
    const fm = farmers(c, [[-7, 7, .6], [6.5, 8.5, -.5], [10, 2, -1.2]]);
    return t => { const s = growK(t, .02, 1.0, 1, 10); T.scale.setScalar(s); const rt = .7 * s; p.reset(); p.position.z = Math.max(1.6, rt + 1.3); p.cheer(t); p.setFace('shock');
      fm.forEach((f, i) => { f.reset(); f.cheer(t + i * .3); f.setFace('happy'); });
      c.cam([{ t: 0, p: [10, 5, 30], l: [0, 9, 0], fov: 50 }, { t: 1.0, p: [55, 12, 175], l: [0, 64, 0], fov: 50, e: 'out' }, { t: c.I.dur + .5, p: [56, 12, 180], l: [0, 65, 0], fov: 50 }], t, .04 * Math.exp(-t * 2));
      popAt(c, 'x10', GREEN, [0, 140, 0], .7, t); c.ov.speed = .7 * Math.exp(-t * 2); };
  },
  // ---------------- L24 ----------------
  felix_ask(c) {
    const O = orchard(c); const T = O.T0; T.alive(1); T.scale.setScalar(10); c.fx.grade.warm.value = .5; const p = felix(c, 4, 0, 90, .1);
    const fm = farmers(c, [[-3, 80, .3], [11, 79, -.4]]);
    return t => { p.reset(); p.idle(t, .4); p.blinkAt(t, 'smile'); fm.forEach((f, i) => { f.reset(); f.cheer(t + i * .4); f.setFace('happy'); });
      c.cam([{ t: 0, p: [5.6, 3.0, 102], l: [3.4, 30, 40], fov: 60 }, { t: c.I.dur, p: [5.4, 3.1, 100.5], l: [3.4, 30.5, 40], fov: 60 }], t);
      c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); };
  },
};

// fall forward onto both hands; F(u) with u 0..1, keeps feet on the ground
function fallPose(p) {
  const pose = () => { const s = p.userData; s.armL.rotation.x = s.armR.rotation.x = -1.35; s.armL.rotation.z = .1; s.armR.rotation.z = -.1; s.torso.rotation.x = .25; };
  // find the tilt where the lower hand touches the ground
  let lo = 0, hi = 1.5; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; p.reset(); pose(); p.rotation.x = m; const h = Math.min(handWorld(p, 'L').y, handWorld(p, 'R').y) - .22; if (h > 0) lo = m; else hi = m; }
  const TH = (lo + hi) / 2; p.rotation.x = 0;
  return (u, t) => { p.reset(); const e = u * u; p.rotation.x = TH * e; if (u > 0) { const s = p.userData; s.armL.rotation.x = s.armR.rotation.x = lerp(-.3, -1.35, smooth(0, .5, u)); s.armL.rotation.z = .1; s.armR.rotation.z = -.1; s.torso.rotation.x = .25 * u; s.head.rotation.x = -.5 * u; p.setFace(u < 1 ? 'shock' : 'nervous'); } };
}
// short lawn around the yard; tall=true covers the whole yard (for the growth shots)
function handSkip(p) { const hs = ['L', 'R'].map(s => handWorld(p, s)); return (x, z) => hs.some(h => (x - h.x) ** 2 + (z - h.z) ** 2 < .5); }
function lawn(c, tall = false, skip2 = null) {
  const planter = (x, z) => x > 4.6 && x < 15.4 && z > .2 && z < 3.8;
  if (!tall) return grassField(c, 4200, -16, 4, -8, 14, { seed: 3, h: .8, skip: (x, z) => planter(x, z) || (skip2 && skip2(x, z)) });
  return grassField(c, 6500, -21, 21, -16.6, 21.5, { seed: 4, h: .8, shadow: true, skip: (x, z) => planter(x, z) || (skip2 && skip2(x, z)) });
}
// giant carrot lying on a picnic cloth, leaves toward +z (camera), tip toward -z
function lyingCarrot(c, x0, z0) { const G = new THREE.Group(); const ck = carrot(); const d = .154; ck.rotation.z = -Math.PI / 2 + d; ck.position.set(0, 1.4 * Math.cos(d), 0); G.add(ck);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(18, 6), mat('#ef5350', { map: K.canvasTex(256, 128, (x, W, H) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#ef5350' : '#ffffff'; x.fillRect(i * 32, j * 32, 32, 32); } }) })); cloth.rotation.x = -Math.PI / 2; cloth.position.set(-2, .05, 0); cloth.receiveShadow = true; G.add(cloth);
  G.rotation.y = -Math.PI / 2 + .25; G.position.set(x0, 0, z0); c.scene.add(G); return G; }
function carrotSlice(c) { const g = new THREE.Group(); const s = cyl(.7, .7, .18, mat('#ef6c00', { rough: .5 }), 24); g.add(s); const core = cyl(.36, .36, .2, mat('#ffa726', { rough: .5 }), 18); g.add(core); c.scene.add(g); return g; }
function rosette() { const g = new THREE.Group(); const tex = K.canvasTex(256, 256, (x, W, H) => { x.fillStyle = '#1e5bd6'; x.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r = i % 2 ? 118 : 128; x.lineTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); } x.fill();
    x.fillStyle = '#ffd54f'; x.beginPath(); x.arc(W / 2, H / 2, 86, 0, 7); x.fill(); x.fillStyle = '#1e3a8a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 72px Fredoka'; x.fillText('1ST', W / 2, H / 2 - 18); x.font = '700 38px Fredoka'; x.fillText('PRIZE', W / 2, H / 2 + 36); });
  const d = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: .5, roughness: .5, side: THREE.DoubleSide })); d.position.z = .05; g.add(d);
  for (const s of [-1, 1]) { const tl = box(.38, 1.4, .04, mat('#1e5bd6')); tl.position.set(s * .25, -1.2, 0); tl.rotation.z = s * .18; g.add(tl); }
  return g; }
