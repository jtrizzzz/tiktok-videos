// Episode 19: "Tess the Magnificent" — every time Tess hums, she turns invisible.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
import { house as house1 } from '/web/kit.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng, ease } = K;

// ---------- cast ----------
const KS = .78;
const MK = {
  tess: () => K.person({ style: 'hoodie', top: '#8e5cf7', topDark: '#6a3fd6', pants: '#263238', hair: 'curly', hairColor: '#d9692e', skin: K.SKIN.light, lashes: true, shoes: '#ffca28', seed: .6 }),
  mom: () => K.person({ style: 'cardigan', top: '#ef5350', inner: '#ffffff', pants: '#37474f', hair: 'bun', hairColor: '#c05a26', skin: K.SKIN.light, lashes: true, shoes: '#4e342e', seed: 1.4 }),
  finn: () => K.person({ style: 'cardigan', top: '#8d6e63', inner: '#fff8e1', pants: '#455a64', hair: 'gray', hairColor: '#e6e6e6', skin: K.SKIN.tan, glasses: true, shoes: '#3e2723', seed: 2.4 }),
  teach: () => K.person({ style: 'cardigan', top: '#43a047', inner: '#ffffff', pants: '#3e2723', hair: 'bun', hairColor: '#1a1110', skin: K.SKIN.dark, lashes: true, glasses: true, shoes: '#212121', seed: 2.2 }),
};

// ---------- helpers ----------
const YEL = '#ffd84a', GRN = '#7dff7a', RED = '#ff8a80', BLU = '#8fd8ff', ORG = '#ffb74d', PNK = '#ff9ad5', PUR = '#d1b3ff';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
function whiteSole(p) { p.traverse(m => { if (m.isMesh && m.material?.color && m.material.color.getHexString() === '3a3a3a' && Math.abs(m.position.y + 1.98) < .01) { m.material = m.material.clone(); m.material.color.set('#f2f2f2'); } }); return p; }
// every person gets its own materials so it can fade to "invisible" (a faint see-through shimmer)
function ghostable(p) { const ms = []; p.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); ms.push([m, m.material, m.material.transparent]); } });
  p.setAlpha = a => { ms.forEach(([m, mt, tr]) => { mt.transparent = tr || a < .999; mt.opacity = a; mt.depthWrite = a > .9 || tr && false; m.castShadow = a > .6 && m !== p.userData.face; }); p.visible = a > .01; }; return p; }
const GA = .2; // how see-through "invisible" Tess is
const tess = (c, x, y, z, ry = 0) => add(c, ghostable(whiteSole(MK.tess())), x, y, z, ry, KS);
const mom = (c, x, y, z, ry = 0) => add(c, MK.mom(), x, y, z, ry, 1.0);
const finn = (c, x, y, z, ry = 0) => add(c, MK.finn(), x, y, z, ry, 1.0);
const teach = (c, x, y, z, ry = 0) => add(c, MK.teach(), x, y, z, ry, 1.0);
const kid = (c, i, x, y, z, ry, s = KS) => add(c, S.CAST.kid(i), x, y, z, ry, s);
function popAt(c, text, color, world, t0, t, dx = 0, size = 130) { if (t < t0) return; const [x, y] = c.project(...world); c.ov.pops.push({ text, color, x: clamp(x + dx, .3, .7), y: clamp(y, .24, .5), age: t - t0, size }); }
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
function sitDown(p, s, y = 0) { p.sit(); p.position.y = y - 1.52 * s; }
function sparks(c, seed = 1, color = '#e9dcff') { const sp = K.sparkles(44, color, seed); sp.visible = false; c.scene.add(sp);
  return (t, t0, pos, spread = 4) => { const a = t - t0; if (a < 0 || a > 1.0) { sp.visible = false; return; } sp.visible = true; sp.position.set(...pos); sp.burst(a + .03, spread); }; }
// a slow shimmer that loops around an invisible person so the viewer can still follow her
function shimmer(c, seed = 2) { const sp = K.sparkles(30, '#e3d4ff', seed); sp.visible = false; c.scene.add(sp);
  return (t, pos, on = true) => { sp.visible = on; if (!on) return; sp.position.set(...pos); sp.burst(.35 + .3 * ((t * .7) % 1), 2.2); }; }
// floating music notes coming from a hummer's mouth
function notes(c, n = 5, seed = 1) { const cols = ['#ff6fb5', '#ffd54f', '#4fc3f7', '#b388ff'];
  const g = Array.from({ length: n }, (_, i) => { const o = new THREE.Group(); const m = mat(cols[i % 4], { emissive: cols[i % 4], ei: .35, rough: .4 }); const h = sphere(.26, m, 12); h.scale.set(1.25, .9, .7); o.add(h);
    const s = box(.07, .95, .07, m); s.position.set(.27, .47, 0); o.add(s); const f = box(.34, .09, .07, m); f.position.set(.42, .9, 0); f.rotation.z = -.4; o.add(f); c.scene.add(o); return o; });
  return (t, pos, on = true, sc = 1) => g.forEach((o, i) => { const k = (t * .55 + i / n + seed * .13) % 1; o.visible = on; if (!on) return; o.position.set(pos[0] + .5 * sc + Math.sin(k * 5 + i * 2) * .7 * sc, pos[1] + k * 3.0 * sc, pos[2] + Math.cos(k * 4 + i) * .3);
    o.scale.setScalar(sc * (.4 + .7 * Math.sin(Math.PI * k))); o.rotation.z = Math.sin(t * 3 + i) * .3; }); }
const humFace = (p, t) => p.setFace(((t * 1.7) % 1) < .5 ? 'happy' : 'smile');
const headWorld = (p, y = 5.0) => [p.position.x, p.position.y + y * p.scale.x, p.position.z];
function present(col, rib, sz = [1.4, 1.2, 1.4]) { const g = new THREE.Group(); const b = box(...sz, mat(col, { rough: .5 }), .06); b.position.y = sz[1] / 2; g.add(b); const rm = mat(rib, { rough: .4 });
  const r1 = box(sz[0] + .04, sz[1] + .04, .24, rm); r1.position.y = sz[1] / 2; g.add(r1); const r2 = box(.24, sz[1] + .04, sz[2] + .04, rm); r2.position.y = sz[1] / 2; g.add(r2);
  for (const s of [-1, 1]) { const bw = sphere(.24, rm, 10); bw.scale.set(1.3, .7, .7); bw.position.set(s * .25, sz[1] + .12, 0); g.add(bw); } g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function smallTree(s = 1) { const g = new THREE.Group(); const tr = cyl(.35, .45, 1.2, mat('#6d4c41'), 10); tr.position.y = .6; g.add(tr); const gm = mat('#2e7d32', { rough: .8 });
  [[2.6, 3, 1.1], [2.0, 2.6, 2.6], [1.3, 2.2, 3.9]].forEach(([r, h, y]) => { const cn = new THREE.Mesh(new THREE.ConeGeometry(r, h, 24), gm); cn.position.y = y + h / 2 - .4; g.add(cn); });
  const om = ['#e53935', '#ffd54f', '#42a5f5', '#ffffff']; const rr = rng(4); for (let i = 0; i < 18; i++) { const y = 1.2 + rr() * 4.2, rad = (1 - (y - 1) / 5.6) * 2.4 + .1, a = rr() * 6.28; const sp = sphere(.2, mat(om[i % 4], { metal: .3, rough: .3, emissive: om[i % 4], ei: .25 }), 8); sp.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad); g.add(sp); }
  const star = sphere(.35, mat('#ffd54f', { emissive: '#ffb300', ei: .8 }), 10); star.position.y = 6.3; g.add(star); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.scale.setScalar(s); return g; }
function cookiePlate() { const g = new THREE.Group(); const p = cyl(1.0, .8, .12, mat('#ffffff', { rough: .3 }), 24); g.add(p); const cm = mat('#c68642', { rough: .8 }), ch = mat('#4e342e');
  [[0, 0], [.45, .2], [-.4, .25], [.1, -.45]].forEach(([x, z], i) => { const ck = cyl(.36, .36, .12, cm, 16); ck.position.set(x, .14 + (i ? 0 : .12), z); g.add(ck); for (let j = 0; j < 3; j++) { const d = sphere(.06, ch, 6); d.position.set(x + Math.cos(j * 2.1) * .18, .22 + (i ? 0 : .12), z + Math.sin(j * 2.1) * .18); g.add(d); } });
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function card() { const g = new THREE.Group(); const b = box(3.6, 1.5, .08, mat('#ffffff', { rough: .7 })); g.add(b);
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.3), new THREE.MeshStandardMaterial({ map: K.signTex('MERRY CHRISTMAS', { bg: '#ffffff', color: '#c62828', size: 104, border: '#2e7d32' }), roughness: .7 })); lb.position.z = .05; g.add(lb);
  const back = lb.clone(); back.rotation.y = Math.PI; back.position.z = -.05; g.add(back); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function toothbrush() { const g = new THREE.Group(); const h = box(.2, 2.2, .2, mat('#42a5f5', { rough: .3 }), .07); g.add(h); const br = box(.28, .5, .3, mat('#ffffff', { rough: .9 })); br.position.set(0, 1.25, .12); g.add(br);
  const pa = box(.2, .2, .2, mat('#80deea', { rough: .6 })); pa.position.set(0, 1.25, .34); g.add(pa); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function phone() { const p = box(.45, .9, .12, mat('#212121', { rough: .3 }), .05); p.castShadow = true; return p; }
function paperSheet() { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .8, side: THREE.DoubleSide })); p.castShadow = true;
  const ln = new THREE.MeshBasicMaterial({ color: '#90caf9', side: THREE.DoubleSide }); for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .05), ln); l.position.set(0, .6 - i * .3, .005); p.add(l); } return p; }
function pencil() { const g = new THREE.Group(); const b = cyl(.08, .08, 1.2, mat('#ffca28'), 8); g.add(b); const tip = new THREE.Mesh(new THREE.ConeGeometry(.08, .25, 8), mat('#f5d6a0')); tip.position.y = -.72; tip.rotation.x = Math.PI; g.add(tip); return g; }

// classroom: camera on the board side looking at Tess's desk over the front row
function classCam(c, t, D, dx = 0) { cam(c, t, [D[0] + 1.6 + dx, 7.0, -5.0], [D[0] + .6 + dx, 4.2, D[2] + 2.0], 42, .06); }
// ---------- sets ----------
const TB = { w: 9, d: 5, top: 2.7 };
function kitchenB(c) { const r = S.kitchen(c);
  c.scene.children.forEach(o => { if (o.isMesh && o.position.y > 3.7 && o.position.y < 5.2 && Math.abs(o.position.z - .8) < 1.6 && Math.abs(o.position.x) < 3) o.visible = false; }); r.table.visible = false;
  const ceil = box(30, .4, 24, mat('#fffaf0', { rough: .9 })); ceil.position.set(0, 13.2, 0); ceil.castShadow = false; ceil.receiveShadow = false; c.scene.add(ceil);
  const tbl = new THREE.Group(); const top = box(TB.w, .3, TB.d, mat('#ffcc80', { rough: .5, map: K.plankTex('#ffcc80') }), .08); top.position.y = TB.top - .15; tbl.add(top);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(.35, TB.top - .3, .35, mat('#8d6e63')); l.position.set(x * (TB.w / 2 - .5), (TB.top - .3) / 2, z * (TB.d / 2 - .5)); tbl.add(l); }
  c.scene.add(tbl); return r; }
// street: houses at z -10, sidewalk at z 12, road at z 20.5
const HX = [-30, -13, 4, 21], HZ = -10, HC = ['#ffd6a5', '#caffbf', '#9bf6ff', '#ffc6ff'], RC = ['#ef476f', '#118ab2', '#06d6a0', '#8338ec'];
const WZ = 12, RZ = 20.5;
function street(c) {
  const { scene } = c; const r = rng(12);
  scene.add(K.skyDome('#3aa0ff', '#9ad7ff', '#d8f1ff', { clouds: 16 })); scene.add(K.mountains(14, 420)); K.dayLook(scene, { focus: [4, 0, 6], shadow: 46 }); scene.add(K.ground(1400, '#7bd35a'));
  const hxs = [-98, -81, -64, -47, ...HX, 38, 55, 72, 89];
  hxs.forEach((x, i) => { const h = house1({ color: HC[(i + 4) % 4], roof: RC[(i + 4) % 4], door: RC[(i + 5) % 4], w: 14, h: 7.5, trim: '#ffffff' }); h.userData.windows?.forEach(wd => { wd.material.emissiveIntensity = 0; wd.material.color.set('#a9dcff'); }); if (h.userData.porchLight) h.userData.porchLight.visible = false; h.position.set(x, 0, HZ); scene.add(h);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 13), mat('#e9e4da', { rough: .9 })); p.rotation.x = -Math.PI / 2; p.position.set(x, .04, 3); p.receiveShadow = true; scene.add(p); });
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(260, 5), mat('#8a8680', { rough: .95 })); walk.rotation.x = -Math.PI / 2; walk.position.set(0, .04, WZ); walk.receiveShadow = true; scene.add(walk);
  for (let i = -26; i <= 26; i++) { const j = box(.08, .02, 5, mat('#6f6b66')); j.position.set(i * 5, .05, WZ); scene.add(j); }
  const curb = box(260, .35, .5, mat('#cfcac0', { rough: .9 })); curb.position.set(0, .17, WZ + 2.7); scene.add(curb);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(260, 11), mat('#5f6368', { rough: .95 })); road.rotation.x = -Math.PI / 2; road.position.set(0, .03, RZ); road.receiveShadow = true; scene.add(road);
  for (let i = -26; i <= 26; i++) { const d = box(3, .02, .3, mat('#ffffff', { rough: .8 })); d.position.set(i * 5, .05, RZ); scene.add(d); }
  scene.add(K.grass({ cx: 0, cz: 0, r: 52, n: 46000, exclude: (x, z) => (z < -4.5 && z > -16.5 && hxs.some(hx => Math.abs(x - hx) < 8)) || z > WZ - 2.7 || (z > -4.5 && z < 10 && hxs.some(hx => Math.abs(x - hx) < 1.5)) }));
  HX.forEach((x, i) => scene.add(K.flowers({ x: x - 4.6, z: -3.4, w: 4, d: 1.1, n: 140, seed: i + 2 })));
  for (let i = 0; i < 9; i++) { const t = K.roundTree(1.2 + r() * .3, ['#5cb85c', '#4caf50', '#7cc94a'][i % 3], r); t.position.set(-76 + i * 19, 0, -24); scene.add(t); }
}
// backyard magic show: a little stage in front of the house with a MAGIC SHOW sign
const ST = [0, 0, -9]; // stage centre (top at y .8)
function showYard(c) { const R = S.homeYard(c);
  const st = box(10, .8, 5, mat('#8e5cf7', { rough: .6 }), .1); st.position.set(ST[0], .4, ST[2]); c.scene.add(st);
  const top = box(10.2, .1, 5.2, mat('#ffd54f', { rough: .5 })); top.position.set(ST[0], .82, ST[2]); c.scene.add(top);
  for (const x of [-4.6, 4.6]) { const p = cyl(.2, .2, 8.4, mat('#eceff1'), 8); p.position.set(ST[0] + x, 4.2, ST[2] - 2.2); c.scene.add(p); }
  const sg = K.sign('MAGIC SHOW', 9, 1.8, { bg: '#2a1b5e', color: '#ffd54f', size: 130, border: '#ffd54f' }); sg.position.set(ST[0], 8.0, ST[2] - 2.2); c.scene.add(sg);
  c.scene.traverse(m => { if (m.isMesh) m.castShadow = m.castShadow; }); st.castShadow = st.receiveShadow = true; top.receiveShadow = true; return R; }
// opens Mister Finn's front door (homeYard house, door at x 0, z -16.9)
function openDoor(R) { R.house.children.forEach(m => { if (m.isMesh && Math.abs(m.position.z - 7.1) < .01 && Math.abs(m.position.y - 3.75) < .01) m.visible = false; });
  const inside = box(4, 7.5, .2, mat('#ffcf8a', { emissive: '#ffb860', ei: .5, rough: .9 })); inside.position.set(0, 3.75, 6.85); R.house.add(inside); }
const STEP = .5, DOOR_Z = -16.9;

export const SHOTS = {
  // ---------------- L0 ----------------
  hook_hum(c) {
    S.homeYard(c); const P = [0, 0, -6]; const o = tess(c, ...P, .1); const nt = notes(c, 5, 1);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .1, margin: 2.2, hy: 4.0, push: .1 });
      o.reset(); o.idle(t); o.userData.head.rotation.z = Math.sin(t * 3) * .08; humFace(o, t); o.setAlpha(1); nt(t, headWorld(o, 4.6)); popAt(c, 'HMM HMM', PNK, [P[0] + 1.6, 6.3, P[2]], .4, t, 0, 100); };
  },
  hook_vanish(c) {
    S.homeYard(c); const P = [0, 0, -6]; const o = tess(c, ...P, .1); const sp = sparks(c, 3); const sh = shimmer(c, 4); const ti = w(c, 'turned', 0, .2) + .1;
    return t => { frame(c, t, [[P[0], P[2]]], { az: .1, margin: 2.2, hy: 4.0, push: .1 });
      const a = 1 - (1 - GA) * smooth(ti - .1, ti + .35, t); o.reset(); o.idle(t); o.userData.armL.rotation.z = -.5; o.userData.armR.rotation.z = .5; o.setFace(t > ti ? 'shock' : 'happy'); o.setAlpha(a);
      sp(t, ti - .05, [P[0], 3.4, P[2]], 4); sh(t, [P[0], 3.2, P[2]], t > ti + .4); popAt(c, 'INVISIBLE!', PUR, [P[0], 6.4, P[2]], ti, t, 0, 120); };
  },
  // ---------------- L1 ----------------
  tess_intro(c) {
    S.schoolyard(c); const P = [4, 0, 6]; const o = tess(c, ...P, -.1);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.1, margin: 2.6, hy: 3.9 });
      o.reset(); o.idle(t); o.wave(t, 'R'); o.blinkAt(t, 'happy'); o.setAlpha(1); popAt(c, 'TESS', PUR, [P[0], 6.4, P[2]], .4, t, 0, 130); };
  },
  ignored(c) {
    S.schoolyard(c); const o = tess(c, 4.2, 0, 4.5, 0); const ks = [0, 1, 2].map(i => kid(c, 20 + i, 0, 0, 0, 0)); const tn = w(c, 'nobody', 0, .2);
    return t => { frame(c, t, [[4.2, 4.5], [4.2, -3]], { az: -.2, margin: 3.2, hy: 4.0 });
      ks.forEach((q, i) => { const z = -6 + t * 2.2 + i * 1.6; q.position.set(4.2 + [-1.7, 1.7, -.3][i], 0, z - 2); q.rotation.y = 0; q.reset(); q.walk(t + i * .4, .8, .6); q.userData.head.rotation.y = [.6, -.6, .5][i]; q.talk(t, 'happy', i * 2); });
      o.reset(); o.idle(t); o.wave(t, 'R'); o.setAlpha(1); o.setFace(t > tn + .6 ? 'sad' : 'smile'); popAt(c, 'NOBODY NOTICED', RED, [4.2, 6.2, 4.5], tn + .3, t, 0, 90); };
  },
  // ---------------- L2 ----------------
  hum_brush(c) {
    S.bathSink(c); const stool = box(3, 1.2, 2.4, mat('#ffca28', { rough: .5 }), .1); stool.position.set(2.2, .6, 3.0); stool.castShadow = stool.receiveShadow = true; c.scene.add(stool);
    const o = tess(c, 2.2, 1.2, 3.0, -.55); const tb = toothbrush(); holdIn(o, tb, 'R', [0, -2.0, .5]); const nt = notes(c, 4, 2);
    return t => { frame(c, t, [[1.4, 2.4]], { az: -.35, margin: 2.6, hy: 4.9 });
      o.reset(); o.idle(t); o.userData.armR.rotation.x = -1.95 + Math.sin(t * 14) * .08; o.userData.armR.rotation.z = .35; tb.rotation.x = 0; o.setAlpha(1); humFace(o, t); nt(t, headWorld(o, 4.6), true, .8); popAt(c, 'HMM HMM', PNK, [3.2, 6.8, 3], .5, t, 0, 95); };
  },
  // ---------------- L3 ----------------
  brush_float(c) {
    S.bathSink(c); const stool = box(3, 1.2, 2.4, mat('#ffca28', { rough: .5 }), .1); stool.position.set(2.2, .6, 3.0); stool.castShadow = stool.receiveShadow = true; c.scene.add(stool);
    const o = tess(c, 2.2, 1.2, 3.0, -.55); const tb = toothbrush(); c.scene.add(tb); const sp = sparks(c, 5); const sh = shimmer(c, 6); const tf = w(c, 'floated', 0, 1.6);
    return t => { frame(c, t, [[1.4, 2.4]], { az: -.35, margin: 2.6, hy: 4.9 });
      const a = 1 - (1 - GA) * smooth(.0, .3, t); o.reset(); o.idle(t); o.userData.armR.rotation.x = -1.95; o.userData.armR.rotation.z = .35; o.setFace('shock'); o.setAlpha(a);
      const hand = new THREE.Vector3(); o.userData.armR.updateWorldMatrix(true, false); o.userData.armR.localToWorld(hand.set(0, -2.0, .5));
      const k = smooth(.3, 1.1, t); tb.scale.setScalar(1.2); tb.position.set(lerp(hand.x, .8, k), lerp(hand.y, 5.3, k) + Math.sin(t * 3) * .2 * k, lerp(hand.z, 3.6, k)); tb.rotation.set(0, -.35, .9 * k + Math.sin(t * 2.6) * .25 * k);
      sp(t, .0, [2.2, 4.4, 3.0], 3.5); sh(t, [2.2, 4.4, 3.0], t > .4); popAt(c, 'POOF!', PUR, [2.2, 6.6, 3.0], .05, t, 0, 130); popAt(c, 'FLOATING!', BLU, [tb.position.x, tb.position.y + 1.6, tb.position.z], tf, t, 0, 95); };
  },
  // ---------------- L4 ----------------
  pop_back(c) {
    S.bathSink(c); const stool = box(3, 1.2, 2.4, mat('#ffca28', { rough: .5 }), .1); stool.position.set(2.2, .6, 3.0); stool.castShadow = stool.receiveShadow = true; c.scene.add(stool);
    const o = tess(c, 2.2, 1.2, 3.0, -.55); const tb = toothbrush(); holdIn(o, tb, 'R', [0, -2.0, .5]); const sp = sparks(c, 7, '#fff3a0'); const tb2 = w(c, 'popped', 0, 1.3);
    return t => { frame(c, t, [[1.4, 2.4]], { az: -.35, margin: 2.6, hy: 4.9 });
      const a = GA + (1 - GA) * smooth(tb2 - .1, tb2 + .2, t); o.reset(); o.idle(t); o.userData.armR.rotation.x = -.9; o.setAlpha(a); o.setFace(t > tb2 ? 'happy' : 'nervous');
      sp(t, tb2 - .05, [2.2, 4.4, 3.0], 4); popAt(c, "I'M BACK!", GRN, [2.2, 6.8, 3.0], tb2, t, 0, 115); };
  },
  // ---------------- L5 ----------------
  magic_show(c) {
    showYard(c); const o = tess(c, ST[0], .8, ST[2], 0); const hat = new THREE.Group(); const hm = mat('#212121', { rough: .5 }); const br = cyl(1.0, 1.0, .1, hm, 24); hat.add(br); const tp = cyl(.7, .7, 1.3, hm, 20); tp.position.y = .7; hat.add(tp); const bd = cyl(.72, .72, .25, mat('#e53935'), 20); bd.position.y = .22; hat.add(bd);
    holdIn(o, hat, 'R', [0, -2.3, .3]); const ks = [[-2.8, -2.5], [2.8, -2.5]].map(([x, z], i) => kid(c, 30 + i, x, 0, z, Math.PI + (x > 0 ? .3 : -.3)));
    return t => { frame(c, t, [[ST[0], ST[2]], [-2.8, -2.5], [2.8, -2.5]], { az: .05, margin: 1.6, hy: 4.8, fy: .36 });
      o.reset(); o.idle(t); o.userData.armR.rotation.z = 1.6 + Math.sin(t * 4) * .15; hat.rotation.z = -1.6; o.setAlpha(1); o.blinkAt(t, 'happy'); ks.forEach((q, i) => { q.reset(); q.idle(t + i); q.setFace('smile'); }); };
  },
  // ---------------- L6 ----------------
  pay_five(c) {
    showYard(c); const k1 = kid(c, 33, -1.6, 0, -1.4, .7); const o = tess(c, 1.8, 0, -3.2, -.7); const b = bill(); holdIn(k1, b, 'R', [0, -2.25, .35]); const tf = w(c, 'five', 0, .5);
    return t => { frame(c, t, [[-1.6, -1.4], [1.8, -3.2]], { az: .15, hy: 4.0, margin: 1.9 });
      k1.reset(); k1.idle(t); k1.userData.armR.rotation.x = -1.4 * smooth(tf - .4, tf, t); b.rotation.x = -k1.userData.armR.rotation.x; b.visible = t > tf - .3; k1.blinkAt(t, 'happy');
      o.reset(); o.idle(t); o.setAlpha(1); o.blinkAt(t, t > tf ? 'happy' : 'smile'); popAt(c, '+$5', GRN, [-1.6, 6.2, -1.4], tf, t, 0, 140); if (t > tf) setCounter(c, 5, tf, t); };
  },
  show_vanish(c) {
    showYard(c); const o = tess(c, ST[0], .8, ST[2], 0); const ks = [[-3.2, -1], [3.2, -1]].map(([x, z], i) => kid(c, 34 + i, x, 0, z, Math.PI + (x > 0 ? .3 : -.3))); const sp = sparks(c, 9); const sh = shimmer(c, 10); const td = w(c, 'me', 0, .3);
    return t => { frame(c, t, [[ST[0], ST[2]]], { az: .0, margin: 3.0, hy: 4.7, fy: .36 });
      const a = 1 - (1 - GA) * smooth(td - .1, td + .25, t); o.reset(); o.idle(t); o.userData.armL.rotation.z = -2.4; o.userData.armR.rotation.z = 2.4; o.setFace('happy'); o.setAlpha(a);
      sp(t, td - .05, [ST[0], 4.2, ST[2]], 4); sh(t, [ST[0], 4.0, ST[2]], t > td + .3); setCounter(c, 5, -1, t);
      ks.forEach((q, i) => { q.reset(); if (t > td + .2) q.cheer(t + i * .4); else q.idle(t); q.setFace(t > td + .1 ? 'shock' : 'smile'); }); popAt(c, 'TA-DA!', YEL, [ST[0], 7.4, ST[2]], td, t, 0, 125); };
  },
  // ---------------- L7 ----------------
  money_400(c) {
    kitchenB(c); const Z = [-1.2, 0, -3.05], M = [-5.6, 0, -.6]; const o = tess(c, ...Z, 0); const m = mom(c, ...M, .9);
    const stacks = [0, 1, 2].map(i => { const s = box(1.6, 1, .8, mat('#ffffff', { rough: .6, map: K.signTex('$ $ $', { bg: '#81c784', color: '#1b5e20', size: 110, border: '#2e7d32', w: 512, h: 256 }) }), .05); s.position.set(.9 + i * 1.25, 0, -1.2); s.rotation.y = -.2; c.scene.add(s); return s; });
    const sp = K.sparkles(60, '#b9f6ca', 12); c.scene.add(sp); const td = w(c, 'dollars', 0, c.I.dur - .4); const tend = Math.min(c.I.dur - .3, td + .1);
    return t => { frame(c, t, [[Z[0], Z[2]], [M[0], M[2]]], { az: .12, hy: 4.6, margin: 2.4, dx: .7 });
      const u = smooth(.05, tend, t); const v = 5 + Math.round(u * 79) * 5; const done = v >= 400;
      o.reset(); if (done) o.cheer(t); else o.idle(t); o.setAlpha(1); o.setFace(done ? 'happy' : 'smug'); m.reset(); if (done) m.cheer(t + .2); else m.idle(t); m.setFace(done ? 'happy' : 'shock');
      stacks.forEach((s, i) => { const h = .1 + 1.4 * clamp(u * 3 - i); s.scale.y = h; s.position.y = TB.top + h / 2; });
      sp.visible = done; if (done) { sp.position.set(0, 6.5, -1); sp.burst((t - tend) + .05, 5); }
      c.ov.counter = { value: v, dir: 1, pop: done ? Math.max(0, 1 - (t - tend) / .2) : 0 }; };
  },
  // ---------------- L8 ----------------
  magnificent(c) {
    showYard(c); const o = tess(c, ST[0], .8, ST[2], 0); const tk = w(c, 'magnificent', 0, .8);
    const ks = [[-3.4, -1.2, Math.PI - .3], [3.4, -1.2, Math.PI + .3], [-5.4, 1.2, Math.PI - .4], [5.4, 1.2, Math.PI + .4]].map(([x, z, ry], i) => kid(c, 36 + i, x, 0, z, ry, .8));
    const sp = K.sparkles(60, '#fff3a0', 11); c.scene.add(sp);
    return t => { frame(c, t, [[ST[0], ST[2]], [-3.4, -1.2], [3.4, -1.2]], { az: 0, margin: 1.8, hy: 4.8, fy: .36 });
      o.reset(); o.idle(t); o.raise('R', .9); o.raise('L', .9); o.setAlpha(1); o.setFace('happy'); ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .7); q.setFace('happy'); });
      sp.visible = t > tk; sp.position.set(ST[0], 7.5, ST[2]); sp.burst(((t - tk) % 1.0 + 1) % 1.0 + .05, 5); setCounter(c, 400, -1, t); popAt(c, 'TESS THE MAGNIFICENT', YEL, [0, 8.6, ST[2]], .3, t, 0, 76); };
  },
  // ---------------- L9 ----------------
  hum_accident(c) {
    street(c); const o = tess(c, 0, 0, WZ, Math.PI / 2 - .5); const nt = notes(c, 5, 3); const sh = shimmer(c, 12); const tt = w(c, 'trying', 0, 1.5);
    return t => { const x = -2 + t * 1.6; o.position.x = x; frame(c, t, [[x, WZ]], { az: .2, margin: 2.6, hy: 3.8, push: .03 });
      o.reset(); o.walk(t, .8, .5); humFace(o, t); const fl = Math.sin(t * 9) > .3 && t > .6 ? GA + .2 : 1; o.setAlpha(fl); if (t > tt) o.setFace('nervous'); nt(t, headWorld(o, 4.6), true, .9); sh(t, [x, 3.0, WZ], fl < 1);
      popAt(c, 'UH OH', RED, [x, 6.4, WZ], tt, t, 0, 115); };
  },
  // ---------------- L10 ----------------
  class_test(c) {
    S.classroom(c, { board: 'Spelling Test', board2: 'Good luck!' }); const D = [-3.6, 0, 5.5]; const o = tess(c, D[0], 0, D[2] + 2.6, Math.PI); const pp = paperSheet(); pp.rotation.x = -Math.PI / 2; pp.position.set(D[0], 3.17, D[2] + .4); c.scene.add(pp);
    const pc = pencil(); holdIn(o, pc, 'R', [0, -2.05, .3]); const k1 = kid(c, 40, D[0] + 7.4, 0, D[2] + 2.6, Math.PI);
    return t => { classCam(c, t, D);
      o.reset(); sitDown(o, KS, 2.05); o.userData.armR.rotation.x = -1.1 + Math.sin(t * 10) * .06; o.userData.armL.rotation.x = -1.0; o.userData.head.rotation.x = .12; o.setAlpha(1); o.setFace('determined');
      k1.reset(); sitDown(k1, KS, 2.05); k1.userData.armR.rotation.x = -1.1; k1.userData.head.rotation.x = .3; k1.setFace('determined'); popAt(c, 'SPELLING TEST', BLU, [D[0], 7.4, D[2] + 2.6], .2, t, 0, 95); };
  },
  class_vanish(c) {
    S.classroom(c, { board: 'Spelling Test', board2: 'Good luck!' }); const D = [-3.6, 0, 5.5]; const o = tess(c, D[0], 0, D[2] + 2.6, Math.PI); const pp = paperSheet(); pp.rotation.x = -Math.PI / 2; pp.position.set(D[0], 3.17, D[2] + .4); c.scene.add(pp);
    const pc = pencil(); c.scene.add(pc); const k1 = kid(c, 40, D[0] + 7.4, 0, D[2] + 10.1, Math.PI); const nt = notes(c, 4, 4); const sp = sparks(c, 13); const sh = shimmer(c, 14); const tv = w(c, 'hummed', 0, .1) + .25;
    return t => { classCam(c, t, D);
      const a = 1 - (1 - GA) * smooth(tv - .1, tv + .25, t); o.reset(); sitDown(o, KS, 2.05); o.userData.armR.rotation.x = -1.1; o.userData.armL.rotation.x = -1.0; o.setAlpha(a); humFace(o, t); if (t > tv) o.setFace('shock');
      const hand = new THREE.Vector3(); o.userData.armR.updateWorldMatrix(true, false); o.userData.armR.localToWorld(hand.set(0, -2.05, .3)); pc.position.copy(hand); pc.position.y += Math.sin(t * 6) * .1 * smooth(tv, tv + .3, t); pc.rotation.set(o.userData.armR.rotation.x, Math.PI, 0);
      nt(t, headWorld(o, 3.6), t < tv + .2, .8); sp(t, tv - .05, [D[0], 4.2, D[2] + 2.6], 3.5); sh(t, [D[0], 4.0, D[2] + 2.6], t > tv + .3);
      k1.reset(); sitDown(k1, KS, 2.05); k1.userData.armR.rotation.x = -1.1; k1.userData.head.rotation.y = t > tv ? -.7 : 0; k1.setFace(t > tv + .1 ? 'shock' : 'determined'); popAt(c, 'VANISHED!', PUR, [D[0], 7.0, D[2] + 2.6], tv, t, 0, 115); };
  },
  // ---------------- L11 ----------------
  absent(c) {
    S.classroom(c, { board: 'Spelling Test', board2: 'Good luck!' }); const D = [-3.6, 0, 5.5]; const o = tess(c, D[0], 0, D[2] + 2.6, Math.PI); const te = teach(c, 0, 0, 9.0, -Math.PI / 2 - .55);
    const clip = box(1.2, 1.6, .1, mat('#8d6e63'), .05); const pg = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.3), new THREE.MeshStandardMaterial({ color: '#ffffff' })); pg.position.z = .06; clip.add(pg); holdIn(te, clip, 'L', [0, -2.1, .5]); const pc = pencil(); holdIn(te, pc, 'R', [0, -2.1, .4]);
    const sh = shimmer(c, 15); const ta = w(c, 'absent', 0, 1.0);
    return t => { cam(c, t, [-1.0, 7.6, -5.0], [-1.7, 4.9, 8.6], 42, .05);
      o.reset(); sitDown(o, KS, 2.05); o.userData.armL.rotation.z = -2.5; o.userData.armR.rotation.z = 2.5 + Math.sin(t * 8) * .2; o.setAlpha(GA); o.setFace('nervous'); sh(t, [D[0], 4.0, D[2] + 2.6]);
      te.reset(); te.idle(t); te.userData.armL.rotation.x = -1.3; clip.rotation.x = 1.3; te.userData.armR.rotation.x = -1.2 + Math.sin(t * 8) * .1; te.userData.head.rotation.x = .25; te.setFace(t > ta ? 'sad' : 'smile'); popAt(c, 'ABSENT', RED, [0, 7.8, 9.0], ta, t, 0, 120); };
  },
  mom_phone(c) {
    kitchenB(c); const P = [-1.0, 0, 2.6]; const m = mom(c, ...P, .25); const ph = phone(); holdIn(m, ph, 'R', [0, -1.95, .4]); const tm = w(c, 'mom', 0, .4);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .25, margin: 2.6, hy: 5.0 });
      m.reset(); m.idle(t); m.userData.armR.rotation.x = -.25; m.userData.armR.rotation.z = 3.45; ph.rotation.set(0, 0, 0); m.userData.armL.rotation.z = -.4; m.setFace(t > tm + .3 ? 'shock' : 'nervous'); popAt(c, 'RING RING', YEL, [P[0] + 1.6, 7.6, P[2]], .1, t, 0, 100); };
  },
  // ---------------- L12 ----------------
  mom_search(c) {
    street(c); const m = mom(c, 0, 0, WZ, -Math.PI / 2 + .6); const o = tess(c, 0, 0, WZ, 0); const sh = shimmer(c, 16);
    return t => { const x = 6 - t * 2.4; m.position.x = x; o.position.set(x - 3.4, 0, WZ - 1.2); o.rotation.y = -Math.PI / 2 + .3; frame(c, t, [[x, WZ]], { az: -.15, margin: 2.4, hy: 4.8, push: .02 });
      m.reset(); m.walk(t, .9, .6); m.userData.armR.rotation.x = -2.6; m.userData.armR.rotation.z = .6; m.userData.head.rotation.y = Math.sin(t * 2.2) * .6; m.setFace('nervous');
      o.reset(); o.walk(t, .9, .5); o.userData.armL.rotation.z = -2.6; o.setAlpha(GA); o.setFace('sad'); sh(t, [x - 3.4, 3.0, WZ - 1.2]); popAt(c, 'TESS?!', RED, [x, 7.6, WZ], .3, t, 0, 120); };
  },
  // ---------------- L13 ----------------
  mom_hug(c) {
    S.homeYard(c); const M = [0, 0, -9.2], T = [0, 0, -7.4]; const m = mom(c, ...M, 0); const o = tess(c, ...T, Math.PI); const sp = sparks(c, 17, '#fff3a0'); const tc = w(c, 'came', 0, .2);
    return t => { frame(c, t, [[M[0], M[2]], [T[0], T[2]]], { az: 1.57, margin: 2.3, hy: 4.4, dz: -.0 });
      const a = GA + (1 - GA) * smooth(tc, tc + .3, t); o.reset(); o.setAlpha(a); o.userData.armL.rotation.x = o.userData.armR.rotation.x = -1.3; o.userData.armL.rotation.z = .5; o.userData.armR.rotation.z = -.5; o.setFace('happy');
      const k = smooth(tc + .3, tc + .7, t); m.reset(); m.idle(t); m.userData.armL.rotation.x = m.userData.armR.rotation.x = -1.4 * k; m.userData.armL.rotation.z = .55 * k; m.userData.armR.rotation.z = -.55 * k; m.userData.head.rotation.x = .3 * k; m.setFace(t > tc + .3 ? 'happy' : 'shock');
      sp(t, tc - .05, [T[0], 3.8, T[2]], 3.5); popAt(c, 'HUG!', PNK, [-.2, 7.6, -8.3], tc + .5, t, 0, 120); };
  },
  // ---------------- L14 ----------------
  zip_lips(c) {
    S.bedroom(c); const P = [-2.4, 0, 2.0]; const o = tess(c, ...P, .25); const tz = w(c, 'zipped', 0, .3), ts = w(c, 'stopped', 0, 1.2);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .25, margin: 2.5, hy: 3.9 });
      const k = smooth(tz - .2, tz + .1, t); o.reset(); o.idle(t); o.userData.armR.rotation.x = -.7 * k; o.userData.armR.rotation.z = 3.3 * k + Math.sin(smooth(tz, tz + .4, t) * Math.PI) * .25; o.setAlpha(1); o.setFace(t > tz ? 'determined' : 'nervous');
      popAt(c, 'ZIP!', YEL, [P[0] + 1.2, 6.0, P[2]], tz, t, 0, 110); popAt(c, 'NO MORE HUMMING', RED, [P[0], 6.6, P[2]], ts, t, 0, 85); };
  },
  // ---------------- L15 ----------------
  sad_alone(c) {
    S.homeYard(c); const P = [-.6, 0, -15.2]; const o = tess(c, ...P, .8);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .1, margin: 2.4, hy: 3.0, fy: .38, tilt: .3 });
      o.reset(); sitDown(o, KS, .5); o.idle(t, .4); o.setAlpha(1); o.userData.head.rotation.x = .25; o.userData.head.rotation.y = -.5; o.userData.armL.rotation.x = o.userData.armR.rotation.x = -.6; o.setFace('sad'); };
  },
  // ---------------- L16 ----------------
  finn_alone(c) {
    const R = S.homeYard(c, { night: true }); const P = [1.2, 0, -15.0]; const f = finn(c, ...P, -.2); const tr = smallTree(.45); tr.position.set(-3.6, 0, -14.6); c.scene.add(tr);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.15, margin: 2.6, hy: 3.6, fy: .38, tilt: .2 });
      f.reset(); sitDown(f, 1, STEP); f.idle(t, .4); f.userData.head.rotation.x = .2; f.userData.armL.rotation.x = f.userData.armR.rotation.x = -.7; f.setFace('sad'); popAt(c, 'CHRISTMAS EVE', BLU, [P[0], 6.6, P[2]], .15, t, 0, 95); };
  },
  // ---------------- L17 ----------------
  finn_talk(c) {
    S.homeYard(c, { night: true }); const P = [1.2, 0, -15.0], T = [-2.6, 0, -11.2]; const f = finn(c, ...P, -.45); const o = tess(c, ...T, 2.5); const ty = w(c, 'years', 0, 1.5);
    return t => { frame(c, t, [[P[0], P[2]], [T[0], T[2]]], { az: .35, margin: 1.8, hy: 3.8 });
      f.reset(); sitDown(f, 1, STEP); f.idle(t, .4); f.userData.armL.rotation.x = f.userData.armR.rotation.x = -.7; if (t < ty) f.talk(t, 'sad', 1); else f.setFace('sad');
      o.reset(); o.idle(t); o.setAlpha(1); o.setFace('sad'); popAt(c, 'NO VISITORS', RED, [P[0], 6.4, P[2]], ty - .2, t, 0, 95); };
  },
  // ---------------- L18 ----------------
  hum_again(c) {
    S.bedroom(c, { night: true }); const P = [-2.4, 0, 2.0]; const o = tess(c, ...P, .25); const nt = notes(c, 5, 5); const sp = sparks(c, 19); const sh = shimmer(c, 20); const tt = w(c, 'one', 0, .9);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .25, margin: 2.5, hy: 3.9 });
      const a = 1 - (1 - GA) * smooth(tt - .1, tt + .25, t); o.reset(); o.idle(t); o.setAlpha(a); humFace(o, t); if (t < .5) o.setFace('determined'); nt(t, headWorld(o, 4.6), true, .9);
      sp(t, tt - .05, [P[0], 3.4, P[2]], 4); sh(t, [P[0], 3.2, P[2]], t > tt + .3); popAt(c, 'ONE MORE TIME', ORG, [P[0], 6.6, P[2]], .3, t, 0, 95); };
  },
  // ---------------- L19 ----------------
  sneak_gifts(c) {
    S.homeYard(c, { night: true }); const o = tess(c, 0, 0, 0, Math.PI); const p1 = present('#e53935', '#ffd54f'), p2 = present('#43a047', '#ffffff', [1.2, 1.0, 1.2]); const cp = cookiePlate();
    [p1, p2, cp].forEach(m => c.scene.add(m)); const sh = shimmer(c, 21);
    return t => { const z = -4 - t * 2.2; o.position.set(-.6, 0, z); frame(c, t, [[-.6, z]], { az: .55, margin: 2.6, hy: 4.0, push: .02 });
      o.reset(); o.walk(t, .7, .45); o.userData.armL.rotation.x = o.userData.armR.rotation.x = -1.45; o.setAlpha(GA); o.setFace('happy'); sh(t, [-.6, 3.0, z]);
      const hz = z - 1.6; p1.position.set(-.6, 2.25 + Math.sin(t * 7) * .05, hz); p2.position.set(-.6, 3.45 + Math.sin(t * 7) * .05, hz); cp.position.set(-.6, 4.6 + Math.sin(t * 7) * .05, hz);
      popAt(c, 'SHHH!', PUR, [-.6, 7.0, z], .3, t, 0, 120); };
  },
  gift_door(c) {
    const R = S.homeYard(c, { night: true }); const o = tess(c, 1.6, STEP, -13.6, Math.PI + .3); const p1 = present('#e53935', '#ffd54f'), p2 = present('#43a047', '#ffffff', [1.2, 1.0, 1.2]); const cp = cookiePlate(); const tr = smallTree(.32);
    p1.position.set(-1.0, STEP, -15.6); p2.position.set(.5, STEP, -15.4); cp.position.set(-1.0, STEP + 1.2, -15.6); c.scene.add(p1, p2, cp, tr); const sh = shimmer(c, 22); const tt = w(c, 'tree', 0, 1.0);
    return t => { frame(c, t, [[0, -15.2], [1.6, -13.6]], { az: .3, margin: 2.4, hy: 3.4, fy: .38 });
      const k = smooth(tt - .5, tt, t); tr.position.set(1.4 + (1 - k) * .4, STEP + (1 - k) * 2.4, -15.6 + (1 - k) * 1.6);
      o.reset(); o.idle(t); o.userData.armL.rotation.x = o.userData.armR.rotation.x = -1.4 * (1 - k * .8); o.setAlpha(GA); o.setFace('happy'); sh(t, [1.6, 3.4, -13.6]);
      popAt(c, 'TINY TREE', GRN, [1.4, 5.6, -15.6], tt, t, 0, 100); };
  },
  // ---------------- L20 ----------------
  knock(c) {
    S.homeYard(c, { night: true }); const o = tess(c, 1.2, STEP, -15.0, Math.PI + .15); const p1 = present('#e53935', '#ffd54f'), p2 = present('#43a047', '#ffffff', [1.2, 1.0, 1.2]); const cp = cookiePlate(); const tr = smallTree(.32);
    p1.position.set(-1.6, STEP, -15.8); p2.position.set(-.3, STEP, -15.7); cp.position.set(-1.6, STEP + 1.2, -15.8); tr.position.set(2.8, STEP, -15.8); c.scene.add(p1, p2, cp, tr); const sh = shimmer(c, 23); const tk = w(c, 'knocked', 0, .2);
    return t => { frame(c, t, [[.4, -15.2]], { az: .45, margin: 2.6, hy: 3.6, fy: .38 });
      o.reset(); o.setAlpha(GA); o.userData.armR.rotation.x = -1.6 + (t > tk - .1 && t < tk + .6 ? Math.abs(Math.sin((t - tk) * 18)) * .35 : 0); o.setFace('happy'); sh(t, [1.2, 3.4, -15.0]);
      popAt(c, 'KNOCK KNOCK', YEL, [0, 6.8, -16.4], tk, t, 0, 100); };
  },
  finn_open(c) {
    const R = S.homeYard(c, { night: true }); openDoor(R); const f = finn(c, 0, STEP, -16.5, 0); const p1 = present('#e53935', '#ffd54f'), p2 = present('#43a047', '#ffffff', [1.2, 1.0, 1.2]); const cp = cookiePlate(); const tr = smallTree(.32);
    p1.position.set(-1.6, STEP, -15.0); p2.position.set(-.3, STEP, -14.9); cp.position.set(-1.6, STEP + 1.2, -15.0); tr.position.set(1.9, STEP, -15.0); c.scene.add(p1, p2, cp, tr); const tn = w(c, 'nobody', 0, 1.0);
    return t => { frame(c, t, [[0, -16.3]], { az: .2, margin: 2.6, hy: 4.4 });
      f.reset(); f.idle(t); f.userData.head.rotation.y = Math.sin(t * 2.5) * .7; f.setFace(t > tn ? 'shock' : 'smile'); popAt(c, 'NOBODY?', BLU, [0, 7.6, -16.3], tn, t, 0, 115); };
  },
  // ---------------- L21 ----------------
  gifts_card(c) {
    const R = S.homeYard(c, { night: true }); openDoor(R); const f = finn(c, 0, STEP, -16.5, 0); const p1 = present('#e53935', '#ffd54f'), p2 = present('#43a047', '#ffffff', [1.2, 1.0, 1.2]); const cp = cookiePlate(); const tr = smallTree(.32); const cd = card();
    p1.position.set(-1.6, STEP, -15.0); p2.position.set(-.3, STEP, -14.9); cp.position.set(-1.6, STEP + 1.2, -15.0); tr.position.set(1.9, STEP, -15.0); c.scene.add(p1, p2, cp, tr, cd); const tm = w(c, 'merry', 0, 1.0); c.dof = false;
    return t => { frame(c, t, [[0, -16.0]], { az: .05, margin: 2.6, hy: 4.6, fy: .40 });
      const k = smooth(.0, .6, t); f.reset(); f.idle(t); f.userData.armL.rotation.x = f.userData.armR.rotation.x = -1.1 * k; f.userData.armL.rotation.z = .25 * k; f.userData.armR.rotation.z = -.25 * k; f.setFace(t > tm ? 'happy' : 'shock');
      f.userData.torso.updateWorldMatrix(true, false); const cpos = new THREE.Vector3(0, 1.0, 1.7); f.userData.torso.localToWorld(cpos); cd.position.set(lerp(-.3, cpos.x, k), lerp(STEP + 1.75, cpos.y, k), lerp(-14.9, cpos.z, k)); cd.rotation.set(lerp(-1.2, 0, k), 0, 0); cd.scale.setScalar(.8); };
  },
  // ---------------- L22 ----------------
  finn_laugh(c) {
    const R = S.homeYard(c, { night: true }); openDoor(R); const f = finn(c, 0, STEP, -15.6, 0); const cd = card(); cd.scale.setScalar(.8); c.scene.add(cd); const sp = K.sparkles(50, '#fff3a0', 24); c.scene.add(sp); const tl = w(c, 'laughed', 0, .9);
    return t => { frame(c, t, [[0, -15.6]], { az: -.1, margin: 2.3, hy: 4.6 });
      f.reset(); f.idle(t); f.userData.armL.rotation.x = f.userData.armR.rotation.x = -1.1; f.userData.armL.rotation.z = .25; f.userData.armR.rotation.z = -.25; f.userData.hips.position.y = 2 + (t > tl ? Math.abs(Math.sin(t * 9)) * .12 : 0);
      f.userData.torso.updateWorldMatrix(true, false); const cpos = new THREE.Vector3(0, 1.0, 1.7); f.userData.torso.localToWorld(cpos); cd.position.copy(cpos); cd.rotation.set(0, 0, 0);
      f.setFace(t > tl ? (((t * 4) % 1) < .5 ? 'happy' : 'talkA') : 'happy'); sp.position.set(0, 6.5, -15.2); sp.burst(((t % 1.2) / 1.2) + .05, 4); popAt(c, 'HA HA!', YEL, [1.4, 7.8, -15.6], tl, t, 0, 120); };
  },
  // ---------------- L23 ----------------
  finn_hum(c) {
    const R = S.homeYard(c, { night: true }); openDoor(R); const f = finn(c, 0, STEP, -15.6, .55); const o = tess(c, 4.2, 0, -11.4, -2.4); const nt = notes(c, 5, 6); const sh = shimmer(c, 25); const th = w(c, 'hummed', 0, .9);
    return t => { frame(c, t, [[0, -15.6], [4.2, -11.4]], { az: -.35, margin: 1.8, hy: 4.4 });
      f.reset(); f.idle(t); f.userData.armR.rotation.x = -.4; if (t > th) humFace(f, t); else f.setFace('smug'); nt(t, headWorld(f, 5.0 + STEP), t > th - .1, 1.0);
      o.reset(); o.idle(t); o.setAlpha(GA); o.setFace(t > th + .3 ? 'shock' : 'smile'); sh(t, [4.2, 3.0, -11.4]); popAt(c, 'MY SONG?!', PUR, [4.2, 6.2, -11.4], th + .4, t, 0, 105); };
  },
  // ---------------- L24 ----------------
  secret(c) {
    const R = S.homeYard(c, { night: true }); openDoor(R); const f = finn(c, -1.2, STEP, -15.4, .35); const o = tess(c, 2.4, 0, -12.6, -.6); const sp = sparks(c, 26, '#fff3a0'); const ts = w(c, 'secret', 0, 1.2);
    return t => { frame(c, t, [[-1.2, -15.4], [2.4, -12.6]], { az: .1, margin: 1.9, hy: 4.2 });
      const a = GA + (1 - GA) * smooth(.1, .5, t); o.reset(); o.idle(t); o.setAlpha(a); o.setFace(t > .5 ? 'happy' : 'shock'); sp(t, .1, [2.4, 3.6, -12.6], 3.5);
      f.reset(); f.idle(t); f.wave(t, 'R'); f.setFace('happy'); popAt(c, 'HE KNEW!', GRN, [.6, 7.6, -14], ts, t, 0, 115); };
  },
  // ---------------- L25 ----------------
  tess_ask(c) {
    S.homeYard(c); const P = [.6, 0, -2]; const o = tess(c, ...P, -.05);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.05, margin: 1.9, hy: 4.0 }); o.reset(); o.idle(t); o.point('R'); o.setAlpha(1); o.blinkAt(t, 'smug'); c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); };
  },
};
