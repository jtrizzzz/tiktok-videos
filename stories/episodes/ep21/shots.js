// Episode 21: "The Penguin Queen" — every number Priya says out loud turns into that many penguins.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
import { car as car1 } from '/web/kit.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng } = K;

// ---------- cast ----------
const KS = .78;
const MK = {
  priya: () => K.person({ style: 'hoodie', top: '#ffc928', topDark: '#e0a800', pants: '#5e35b1', hair: 'ponytail', hairColor: '#1a1110', bowColor: '#ff4fa0', skin: K.SKIN.brown, lashes: true, shoes: '#ffffff', seed: .45 }),
  dad: () => K.person({ top: '#1e88e5', pants: '#37474f', hair: 'default', hairColor: '#1a1110', skin: K.SKIN.brown, glasses: true, shoes: '#3e2723', seed: 1.9 }),
  mom: () => K.person({ style: 'cardigan', top: '#26a69a', inner: '#ffffff', pants: '#4e342e', hair: 'bun', hairColor: '#1a1110', skin: K.SKIN.brown, lashes: true, shoes: '#00695c', seed: 1.2 }),
  teach: () => K.person({ style: 'suit', top: '#6d4c41', pants: '#3e2723', hair: 'gray', hairColor: '#cfcfcf', skin: K.SKIN.light, glasses: true, tie: '#e53935', shoes: '#212121', seed: 2.2 }),
  host: () => K.person({ style: 'suit', top: '#7b1fa2', pants: '#212121', hair: 'spiky', hairColor: '#ffca28', skin: K.SKIN.tan, tie: '#ffeb3b', shoes: '#111', seed: 3.4 }),
  anchor: () => K.person({ style: 'suit', top: '#c62828', pants: '#263238', hair: 'default', hairColor: '#d9a441', skin: K.SKIN.light, lashes: true, tie: '#ffffff', shoes: '#111', seed: 3.1 }),
};

// ---------- helpers ----------
const YEL = '#ffd84a', GRN = '#7dff7a', RED = '#ff8a80', BLU = '#8fd8ff', ORG = '#ffb74d', PNK = '#ff9ad5';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
function whiteSole(p) { p.traverse(m => { if (m.isMesh && m.material?.color && m.material.color.getHexString() === '3a3a3a' && Math.abs(m.position.y + 1.98) < .01) { m.material = m.material.clone(); m.material.color.set('#f2f2f2'); } }); return p; }
const priya = (c, x, y, z, ry = 0) => add(c, whiteSole(MK.priya()), x, y, z, ry, KS);
const dad = (c, x, y, z, ry = 0) => add(c, MK.dad(), x, y, z, ry, 1.0);
const mom = (c, x, y, z, ry = 0) => add(c, MK.mom(), x, y, z, ry, 1.0);
const kid = (c, i, x, y, z, ry, s = KS) => add(c, S.CAST.kid(i), x, y, z, ry, s);
function popAt(c, text, color, world, t0, t, dx = 0, size = 130) { if (t < t0) return; const [x, y] = c.project(...world); c.ov.pops.push({ text, color, x: clamp(x + dx, .3, .7), y: clamp(y, .33, .5), age: t - t0, size }); }
function cam(c, t, p, l, fov = 42, push = .07, shake = 0) { const q = p.map((v, i) => v + (l[i] - v) * push); c.cam([{ t: 0, p, l, fov }, { t: c.I.dur, p: q, l: [l[0], l[1] + .1, l[2]], fov }], t, shake); }
function frame(c, t, pts, o = {}) {
  const az = o.az ?? 0, fov = o.fov ?? 40, fy = o.fy ?? .37, hy = o.hy ?? 4.4, m = o.margin ?? 1.9;
  let cx = 0, cz = 0; pts.forEach(p => { cx += p[0]; cz += p[1]; }); cx = cx / pts.length + (o.dx || 0); cz = cz / pts.length + (o.dz || 0);
  const rx = Math.cos(az), rz = -Math.sin(az), fx = Math.sin(az), fz = Math.cos(az); const tv = Math.tan(fov * Math.PI / 360), th = tv * .5625;
  let d = o.minD ?? 11.5; pts.forEach(p => { const lat = Math.abs((p[0] - cx) * rx + (p[1] - cz) * rz), dd = (p[0] - cx) * fx + (p[1] - cz) * fz; d = Math.max(d, (lat + m) / th + dd); });
  d = d * (o.zoom ?? 1); const ly = hy - (.5 - fy) * 2 * d * tv; const cy = ly + d * (o.tilt ?? .09);
  cam(c, t, [cx + fx * d, cy, cz + fz * d], [cx, ly, cz], fov, o.push ?? .05, o.shake || 0);
}
const counter = (c, text, tp = -9, t = 0) => { c.ov.counter = { value: 0, text, dir: 1, pop: t > tp ? Math.max(0, 1 - (t - tp) / .2) : 0 }; };
function holdIn(p, obj, side = 'R', off = [0, -2.0, .2]) { const a = side === 'L' ? p.userData.armL : p.userData.armR; obj.position.set(...off); a.add(obj); return obj; }
function sitDown(p, s, y = 0) { p.sit(); p.position.y = y - 1.52 * s; }
const shadowAll = g => { g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return g; };
function ring(c, col = '#ffffff') { const g = new THREE.Group(); const rm = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide });
  const rs = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, .08, 10, 64), rm.clone()); g.add(r); return r; }); g.visible = false; c.scene.add(g);
  return (t, t0, pos, size = 5) => { const a = t - t0; if (a < 0 || a > .9) { g.visible = false; return; } g.visible = true; g.position.set(...pos); g.quaternion.copy(c.camera.quaternion);
    rs.forEach((r, i) => { const k = clamp((a - i * .12) / .6); r.scale.setScalar(.3 + size * Math.pow(k, .6)); r.material.opacity = .85 * (1 - k); r.visible = k > 0 && k < 1; }); }; }
// pop-in puff: a quick white cloud ball
const PUFFM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: .9, emissive: '#ffffff', emissiveIntensity: .3, depthWrite: false });
function puffs(c, n) { const arr = Array.from({ length: n }, () => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.5, 14, 10), PUFFM); const a = i / 5 * 6.28; s.position.set(Math.cos(a) * .55, Math.sin(a) * .35, 0); g.add(s); } g.visible = false; c.scene.add(g); return g; });
  return (i, t, t0, pos, s = 1) => { const g = arr[i]; const a = t - t0; if (a < 0 || a > .45) { g.visible = false; return; } g.visible = true; g.position.set(...pos); g.quaternion.copy(c.camera.quaternion); g.scale.setScalar(s * (.6 + 2.2 * a)); g.children.forEach(m => { m.scale.setScalar(1 - a * 1.6); }); }; }
const popS = (t, t0) => { const a = t - t0; if (a <= 0) return 0; if (a > .3) return 1; const k = a / .3; return 1 + Math.sin(k * Math.PI) * .25 - (1 - k) * (1 - k) * 0 ; };
const popIn = (t, t0) => { const a = t - t0; if (a <= 0) return 0.0001; const k = clamp(a / .28); return Math.max(.0001, k < 1 ? Math.sin(k * Math.PI * .5) * (1 + .3 * Math.sin(k * Math.PI)) : 1); };

// ---------- penguins ----------
const PB = '#1b2130', PW = '#fbfbf7', PO = '#ff9820', PY = '#ffd24a';
function penguin(o = {}) {
  const g = new THREE.Group(); const bk = mat(o.body || PB, { rough: .32 }), wh = mat(PW, { rough: .5 }), or = mat(PO, { rough: .4 });
  const root = new THREE.Group(); g.add(root);
  const body = sphere(1, bk, 32); body.scale.set(1, 1.35, .95); body.position.y = 1.35; root.add(body);
  const belly = sphere(.9, wh, 28); belly.scale.set(.82, 1.2, .62); belly.position.set(0, 1.2, .4); root.add(belly);
  const head = new THREE.Group(); head.position.set(0, 2.55, 0); root.add(head);
  const hs = sphere(.74, bk, 28); head.add(hs);
  const face = sphere(.5, wh, 24); face.scale.set(1.08, .82, .72); face.position.set(0, -.02, .36); head.add(face);
  for (const s of [-1, 1]) { const ch = sphere(.24, mat(PY, { rough: .5 }), 14); ch.scale.set(.7, 1.2, .6); ch.position.set(s * .6, -.35, .12); head.add(ch);
    const e = sphere(.11, mat('#101010', { rough: .15 }), 14); e.position.set(s * .2, .1, .66); head.add(e); const hl = sphere(.04, mat('#ffffff', { emissive: '#ffffff', ei: .6 }), 8); hl.position.set(s * .2 + .03, .15, .76); head.add(hl); }
  const beakU = new THREE.Mesh(new THREE.ConeGeometry(.17, .5, 14), or); beakU.rotation.x = Math.PI / 2; beakU.position.set(0, -.06, .86); head.add(beakU);
  const beakL = new THREE.Mesh(new THREE.ConeGeometry(.12, .34, 12), or); beakL.rotation.x = Math.PI / 2; const jaw = new THREE.Group(); jaw.position.set(0, -.16, .68); beakL.position.set(0, 0, .14); jaw.add(beakL); head.add(jaw);
  const fl = [-1, 1].map(s => { const f = new THREE.Group(); f.position.set(s * .92, 1.95, 0); const m = box(.16, 1.2, .5, bk, .08); m.position.y = -.58; f.add(m); f.rotation.z = s * .25; root.add(f); return f; });
  const feet = [-1, 1].map(s => { const f = box(.42, .14, .62, or, .06); f.position.set(s * .35, .07, .32); root.add(f); return f; });
  if (o.hat) { const h = o.hat(); h.position.y = .6; head.add(h); }
  g.userData = { root, head, jaw, fl, feet };
  g.waddle = (t, a = 1, ph = 0) => { root.rotation.z = Math.sin(t * 8 + ph) * .12 * a; root.position.y = Math.abs(Math.sin(t * 8 + ph)) * .12 * a; fl[0].rotation.z = -.25 - .2 * a * (1 + Math.sin(t * 8 + ph)); fl[1].rotation.z = .25 + .2 * a * (1 - Math.sin(t * 8 + ph)); };
  g.flap = (t, a = 1) => { fl[0].rotation.z = -.4 - a * (.9 + Math.sin(t * 22) * .5); fl[1].rotation.z = .4 + a * (.9 + Math.sin(t * 22) * .5); };
  g.talk = (t, a = 1) => { jaw.rotation.x = a * (.25 + .25 * Math.sin(t * 20)); };
  g.still = () => { root.rotation.set(0, 0, 0); root.position.y = 0; fl[0].rotation.z = -.25; fl[1].rotation.z = .25; jaw.rotation.x = 0; head.rotation.set(0, 0, 0); };
  g.scale.setScalar(o.s || 1); return shadowAll(g);
}
const addP = (c, x, y, z, ry = 0, s = 1, o = {}) => { const p = penguin({ ...o, s }); p.position.set(x, y, z); p.rotation.y = ry; c.scene.add(p); return p; };
// instanced flock: every part baked into its own geometry so one matrix per penguin drives them all
let PARTS = null;
function pgParts() { if (PARTS) return PARTS; const M = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), new THREE.Vector3(sx, sy, sz));
  const P = []; const a = (geo, col, m4, rough = .4) => { geo.applyMatrix4(m4); P.push([geo, col, rough]); };
  a(new THREE.SphereGeometry(1, 18, 12), PB, M(0, 1.35, 0, 1, 1.35, .95), .32); a(new THREE.SphereGeometry(.9, 16, 10), PW, M(0, 1.2, .4, .82, 1.2, .62), .5);
  a(new THREE.SphereGeometry(.74, 16, 10), PB, M(0, 2.55, 0), .32); a(new THREE.SphereGeometry(.5, 14, 8), PW, M(0, 2.53, .36, 1.08, .82, .72), .5);
  a(new THREE.ConeGeometry(.17, .5, 10), PO, M(0, 2.49, .86, 1, 1, 1, Math.PI / 2)); a(new THREE.BoxGeometry(1.1, .14, .62), PO, M(0, .07, .32));
  for (const s of [-1, 1]) { a(new THREE.SphereGeometry(.11, 8, 6), '#101010', M(s * .2, 2.65, .66), .15); a(new THREE.BoxGeometry(.16, 1.2, .5), PB, M(s * 1.05, 1.42, 0, 1, 1, 1, 0, s * .3), .32); a(new THREE.SphereGeometry(.24, 8, 6), PY, M(s * .6, 2.2, .12, .7, 1.2, .6), .5); }
  PARTS = P; return P; }
function flock(c, pts) { const P = pgParts(); const n = pts.length; const meshes = P.map(([g, col, rough]) => { const m = new THREE.InstancedMesh(g, mat(col, { rough }), n); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; c.scene.add(m); return m; });
  const d = new THREE.Object3D();
  const upd = (t, fn) => { for (let i = 0; i < n; i++) { const p = pts[i]; d.position.set(p.x, p.y || 0, p.z); d.rotation.set(0, p.ry || 0, 0); d.scale.setScalar(p.s || 1);
      if (fn) fn(d, p, i, t); else { d.rotation.z = Math.sin(t * 8 + p.ph) * .12; d.position.y += Math.abs(Math.sin(t * 8 + p.ph)) * .12 * (p.s || 1); }
      d.updateMatrix(); meshes.forEach(m => m.setMatrixAt(i, d.matrix)); } meshes.forEach(m => { m.instanceMatrix.needsUpdate = true; }); };
  upd(0); return { pts, upd, meshes }; }
function scatter(n, x0, x1, z0, z1, seed = 1, o = {}) { const r = rng(seed); const out = []; let tries = 0; while (out.length < n && tries++ < n * 30) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (o.exclude && o.exclude(x, z)) continue;
    out.push({ x, z, y: o.y || 0, ry: o.ry !== undefined ? o.ry + (r() - .5) * (o.jit ?? .8) : r() * 6.28, s: (o.s || 1) * (.85 + r() * .3), ph: r() * 6.28, r: r() }); } return out; }

// ---------- props ----------
function pancake(s = 1) { const g = new THREE.Group(); const p = cyl(.95 * s, .95 * s, .22 * s, mat('#e0a24a', { rough: .55 }), 28); g.add(p); const tp = cyl(.82 * s, .82 * s, .04, mat('#b8742c', { rough: .6 }), 28); tp.position.y = .12 * s; g.add(tp); return shadowAll(g); }
function pancakeStack(n = 3) { const g = new THREE.Group(); const cakes = []; for (let i = 0; i < n; i++) { const p = pancake(1); p.position.y = i * .24; g.add(p); cakes.push(p); } const bt = box(.5, .25, .5, mat('#fff176', { rough: .3 }), .08); bt.position.y = n * .24 + .05; g.add(bt); g.userData = { cakes, bt }; return shadowAll(g); }
function plate() { const p = cyl(1.5, 1.25, .14, mat('#ffffff', { rough: .22 }), 32); p.castShadow = true; p.receiveShadow = true; return p; }
function chair(col = '#ff7043') { const g = new THREE.Group(); const m = mat(col, { rough: .5 }); const st = box(2.2, .3, 2.2, m, .08); st.position.y = 2.2; g.add(st); const bk = box(2.2, 2.4, .3, m, .08); bk.position.set(0, 3.4, -1.0); g.add(bk);
  for (const [x, z] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) { const l = box(.22, 2.1, .22, mat('#8d6e63')); l.position.set(x, 1.05, z); g.add(l); } return shadowAll(g); }
function mug() { const g = new THREE.Group(); const b = cyl(.42, .38, .9, mat('#ffffff', { rough: .25 }), 24); g.add(b); const cf = cyl(.38, .38, .05, mat('#5d3a1a', { rough: .1 }), 24); cf.position.y = .4; g.add(cf); const h = new THREE.Mesh(new THREE.TorusGeometry(.25, .07, 8, 16), mat('#ffffff', { rough: .25 })); h.position.set(.45, 0, 0); g.add(h); return shadowAll(g); }
function crown() { const g = new THREE.Group(); const gm = mat('#ffd54f', { metal: .85, rough: .2 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(.95, .9, .5, 24, 1, true), gm); b.material.side = THREE.DoubleSide; g.add(b);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; const sp = new THREE.Mesh(new THREE.ConeGeometry(.2, .6, 8), gm); sp.position.set(Math.cos(a) * .9, .5, Math.sin(a) * .9); g.add(sp); const j = sphere(.1, mat(['#e53935', '#42a5f5', '#66bb6a'][i % 3], { rough: .1 }), 8); j.position.set(Math.cos(a) * .93, .05, Math.sin(a) * .93); g.add(j); } return shadowAll(g); }
function wearCrown(p) { const cr = crown(); cr.position.set(0, 1.75, 0); cr.rotation.x = -.08; p.userData.head.add(cr); return cr; }
function numBlock(n, col) { const tex = K.signTex(String(n), { bg: col, color: '#ffffff', size: 200, w: 256, h: 256 }); const m = new THREE.MeshStandardMaterial({ map: tex, roughness: .45 }); const b = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), m); b.castShadow = true; b.receiveShadow = true; return b; }
function helmet() { const g = new THREE.Group(); const m = mat('#e53935', { rough: .3 }); const d = sphere(.8, m, 18); d.scale.set(1, .6, 1.1); g.add(d); const br = cyl(1.0, 1.0, .08, m, 20); br.scale.z = 1.25; br.position.set(0, -.12, .15); g.add(br); const bd = box(.4, .45, .06, mat('#ffd54f', { metal: .6, rough: .3 })); bd.position.set(0, .15, .85); g.add(bd); return g; }
function fireTruck() { const g = new THREE.Group(); const red = mat('#e53935', { rough: .3, metal: .1 }), wh = mat('#f5f5f5', { rough: .4 }), dk = mat('#212121', { rough: .6 });
  const body = box(5, 3.2, 12, red, .3); body.position.set(0, 2.6, -1.5); g.add(body); const cab = box(5, 3.8, 4, red, .4); cab.position.set(0, 2.9, 6.2); g.add(cab);
  const ws = box(4.4, 1.6, .1, mat('#a9dcff', { rough: .05, metal: .2 })); ws.position.set(0, 3.9, 8.22); g.add(ws); const stp = box(5.05, .5, 16.1, wh); stp.position.set(0, 2.2, .5); g.add(stp);
  const lad = new THREE.Group(); for (const s of [-1, 1]) { const r = box(.18, .18, 13, mat('#cfd8dc', { metal: .8, rough: .3 })); r.position.x = s * .8; lad.add(r); } for (let i = 0; i < 13; i++) { const rr = box(1.6, .12, .12, mat('#cfd8dc', { metal: .8, rough: .3 })); rr.position.z = -6 + i; lad.add(rr); } lad.position.set(0, 4.5, -1); g.add(lad);
  for (const [x, z] of [[-2.5, 5.8], [2.5, 5.8], [-2.5, -4.5], [2.5, -4.5], [-2.5, -1.5], [2.5, -1.5]]) { const wh2 = cyl(1.05, 1.05, .7, dk, 20); wh2.rotation.z = Math.PI / 2; wh2.position.set(x, 1.05, z); g.add(wh2); const hub = cyl(.45, .45, .72, mat('#bdbdbd', { metal: .8, rough: .2 }), 14); hub.rotation.z = Math.PI / 2; hub.position.copy(wh2.position); g.add(hub); }
  const lt = box(2.4, .4, .6, mat('#ff1744', { emissive: '#ff1744', ei: .8 }), .15); lt.position.set(0, 5.0, 6.2); g.add(lt); return shadowAll(g); }
function fireStation() { const g = new THREE.Group(); const brick = mat('#c0392b', { rough: .8, map: K.canvasTex(512, 512, (x, W, H) => { x.fillStyle = '#c0392b'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(255,230,220,.35)'; x.lineWidth = 3; for (let r = 0; r < 16; r++) { x.beginPath(); x.moveTo(0, r * 32); x.lineTo(W, r * 32); x.stroke(); for (let k = 0; k < 8; k++) { const xx = k * 64 + (r % 2) * 32; x.beginPath(); x.moveTo(xx, r * 32); x.lineTo(xx, r * 32 + 32); x.stroke(); } } }, [3, 2]) });
  const b = box(34, 16, 18, brick); b.position.y = 8; g.add(b); const rf = box(35, 1, 19, mat('#eceff1')); rf.position.y = 16.5; g.add(rf);
  for (const x of [-9, 9]) { const dr = box(12, 10, .3, mat('#2b2b33', { rough: .6 })); dr.position.set(x, 5, 9.05); g.add(dr); const fr = box(12.8, 10.6, .25, mat('#f5f5f5')); fr.position.set(x, 5.3, 9.0); g.add(fr); }
  const sg = K.sign('FIRE STATION', 20, 2.6, { bg: '#ffffff', color: '#c62828', size: 120, border: '#c62828' }); sg.position.set(0, 13, 9.2); g.add(sg);
  const pole = cyl(.2, .2, 10, mat('#e0e0e0', { metal: .9, rough: .2 }), 12); pole.position.set(-9, 5, 6); g.add(pole);
  const bell = sphere(1, mat('#ffd54f', { metal: .9, rough: .2 }), 18); bell.scale.y = 1.1; bell.position.set(0, 18.4, 0); g.add(bell); return shadowAll(g); }
function iceTex() { return K.canvasTex(1024, 1024, (x, W, H) => { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#e6f7ff'); g.addColorStop(1, '#bfe6fb'); x.fillStyle = g; x.fillRect(0, 0, W, H); const r = rng(9); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 2.5;
  for (let i = 0; i < 60; i++) { x.beginPath(); let px = r() * W, py = r() * H; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - .5) * 120; py += (r() - .5) * 120; x.lineTo(px, py); } x.stroke(); } x.fillStyle = 'rgba(160,210,240,.25)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.ellipse(r() * W, r() * H, 20 + r() * 60, 8 + r() * 20, r() * 3, 0, 7); x.fill(); } }, [8, 8]); }
function snowTex() { return K.canvasTex(1024, 1024, (x, W, H) => { x.fillStyle = '#f4f9ff'; x.fillRect(0, 0, W, H); const r = rng(4); for (let i = 0; i < 900; i++) { x.fillStyle = r() > .5 ? 'rgba(200,222,245,.35)' : 'rgba(255,255,255,.9)'; x.beginPath(); x.ellipse(r() * W, r() * H, 4 + r() * 18, 2 + r() * 6, r() * 3, 0, 7); x.fill(); } }, [30, 30]); }
function snowfall(c, n = 900, box3 = [40, 30, 40], center = [0, 0, 0]) { const pos = new Float32Array(n * 3); const r = rng(77); const base = []; for (let i = 0; i < n; i++) { base.push([(r() - .5) * box3[0], r() * box3[1], (r() - .5) * box3[2], r()]); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffffff', size: .22, transparent: true, opacity: .95, depthWrite: false })); c.scene.add(pts);
  return t => { for (let i = 0; i < n; i++) { const b = base[i]; pos[i * 3] = center[0] + b[0] + Math.sin(t * 1.3 + b[3] * 9) * .6; pos[i * 3 + 1] = center[1] + ((b[1] - t * (2 + b[3] * 2)) % box3[1] + box3[1]) % box3[1]; pos[i * 3 + 2] = center[2] + b[2]; } geo.attributes.position.needsUpdate = true; }; }
// ice sheet laid over the town ground (opacity a = 0..1)
function iceSheet(c, size = 400, y = .42) { const m = new THREE.MeshStandardMaterial({ map: iceTex(), roughness: .12, metalness: .05, transparent: true, opacity: 0, envMapIntensity: 1.3 }); const p = new THREE.Mesh(new THREE.CircleGeometry(size, 64), m); p.rotation.x = -Math.PI / 2; p.position.y = y; p.receiveShadow = true; c.scene.add(p); return p; }
function frostHouses(c, a) { c.scene.traverse(o => { if (o.isMesh && o.userData.frost0 === undefined && o.material?.color && o.geometry?.type === 'ExtrudeGeometry') o.userData.frost0 = o.material.color.clone(); if (o.userData.frost0) { o.material.color.copy(o.userData.frost0).lerp(new THREE.Color('#eaf6ff'), a); } }); }
// kitchen with a ceiling
const TOPY = 3.7;
function kitchenC(c) { const r = S.kitchen(c); c.scene.children.forEach(o => { if (o.isMesh && (Math.abs(o.position.x - 1.8) < .01 && Math.abs(o.position.y - 4.7) < .01)) o.visible = false; if (o.isMesh && Math.abs(o.position.y - 3.9) < .01 && Math.abs(o.position.x + 1) < .01) o.visible = false; if (o.isMesh && Math.abs(o.position.y - 4.25) < .01) o.visible = false; });
  const ceil = box(30, .4, 24, mat('#fffaf0', { rough: .9 })); ceil.position.set(0, 13.2, 0); ceil.castShadow = false; c.scene.add(ceil);
  const tiles = new THREE.Mesh(new THREE.PlaneGeometry(22, 3.2), new THREE.MeshStandardMaterial({ map: K.tileTex('#e0f2f1', '#ffffff', 16), roughness: .3 })); tiles.position.set(-2, 6.0, -11.7); c.scene.add(tiles);
  const clock = new THREE.Group(); const cf = cyl(1.2, 1.2, .2, mat('#ffffff', { rough: .3 }), 32); cf.rotation.x = Math.PI / 2; clock.add(cf); const rim = new THREE.Mesh(new THREE.TorusGeometry(1.2, .12, 8, 32), mat('#ff7043')); clock.add(rim);
  for (const [l, a] of [[.8, .3], [.55, 2.1]]) { const h = box(.08, l, .05, mat('#263238')); h.position.set(Math.sin(a) * l / 2, Math.cos(a) * l / 2, .14); h.rotation.z = -a; clock.add(h); } clock.position.set(6, 9.8, -11.6); c.scene.add(clock);
  return r; }
const PL = [2.3, 2.6];   // Priya's plate on the kitchen table
function breakfast(c) { const p = plate(); p.position.set(PL[0], TOPY + .07, PL[1]); c.scene.add(p); const st = pancakeStack(3); st.position.set(PL[0], TOPY + .26, PL[1]); c.scene.add(st);
  const p2 = plate(); p2.position.set(-1.6, TOPY + .07, -.4); c.scene.add(p2); const s2 = pancakeStack(2); s2.position.set(-1.6, TOPY + .26, -.4); c.scene.add(s2);
  const jug = cyl(.5, .55, 1.6, mat('#ffffff', { rough: .2 }), 20); jug.position.set(.2, TOPY + .8, -.2); c.scene.add(jug); const oj = cyl(.46, .5, 1.0, mat('#ffa726', { rough: .2 }), 20); oj.position.set(.2, TOPY + .55, -.2); c.scene.add(oj);
  const mg = mug(); mg.position.set(1.1, TOPY + .45, -1.6); c.scene.add(mg); return { plate: p, stack: st, mug: mg }; }
// space and earth
function earthTex(ice = 0) { return K.canvasTex(2048, 1024, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, ice ? '#cdebfa' : '#1b5fc4'); gr.addColorStop(.5, ice ? '#e3f5ff' : '#2a86e8'); gr.addColorStop(1, ice ? '#cdebfa' : '#1b5fc4'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
  const r = rng(21); const blob = (cx, cy, s, col) => { x.fillStyle = col; x.beginPath(); const n = 22; for (let k = 0; k <= n; k++) { const a = k / n * 6.28, rr = s * (.7 + .5 * Math.sin(a * 3 + cx) * .5 + r() * .35); x.lineTo(cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr); } x.fill(); };
  const lands = [[300, 330, 150], [470, 560, 120], [860, 300, 170], [980, 520, 150], [1180, 380, 120], [1500, 300, 190], [1640, 520, 120], [1420, 690, 100], [700, 760, 90], [1850, 420, 80]];
  lands.forEach(([cx, cy, s]) => { blob(cx, cy, s * 1.08, ice ? '#ffffff' : '#e8d38c'); blob(cx, cy, s, ice ? '#f7fcff' : '#3fae4a'); for (let i = 0; i < 4; i++) blob(cx + (r() - .5) * s, cy + (r() - .5) * s * .6, s * .32, ice ? (i % 2 ? '#e9f6ff' : '#ffffff') : (i % 2 ? '#2f8f3c' : '#5cc65a')); });
  if (ice) { x.strokeStyle = 'rgba(150,200,235,.6)'; x.lineWidth = 4; for (let i = 0; i < 80; i++) { x.beginPath(); let px = r() * W, py = r() * H; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (r() - .5) * 160; py += (r() - .5) * 90; x.lineTo(px, py); } x.stroke(); } }
  x.fillStyle = '#f4fbff'; x.fillRect(0, 0, W, 60); x.fillRect(0, H - 70, W, 70); }); }
function earth(c, R, pos) { const g = new THREE.Group(); const e = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshStandardMaterial({ map: earthTex(0), roughness: .65 })); g.add(e);
  const ice = new THREE.Mesh(new THREE.SphereGeometry(R * 1.004, 96, 64), new THREE.MeshStandardMaterial({ map: earthTex(1), roughness: .7, metalness: 0, color: '#d6e9f5', transparent: true, opacity: 0, depthWrite: false })); g.add(ice);
  const at = new THREE.Mesh(new THREE.SphereGeometry(R * 1.06, 64, 48), new THREE.MeshBasicMaterial({ color: '#7cc6ff', transparent: true, opacity: .28, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })); g.add(at);
  g.position.set(...pos); c.scene.add(g); g.userData = { e, ice }; return g; }
function spaceSet(c) { const { scene } = c; scene.background = new THREE.Color('#03040c'); scene.fog = null;
  const r = rng(5), pos = [], col = []; for (let i = 0; i < 4000; i++) { const th = r() * 6.28, ph = Math.acos(2 * r() - 1); pos.push(Math.sin(ph) * Math.cos(th) * 850, Math.cos(ph) * 850, Math.sin(ph) * Math.sin(th) * 850); const b = .6 + r() * .4; col.push(b, b, b); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false })));
  scene.add(new THREE.HemisphereLight('#bcd8ff', '#2a3a6a', .4)); const sun = new THREE.DirectionalLight('#fff4e0', 2.2); sun.position.set(60, 50, 80); scene.add(sun);
  c.autoExposure = false; c.fx.renderer.toneMappingExposure = .82; c.relight = false; }
// studio (quiz show or news)
function studio(c, l1, l2, o = {}) { const { scene } = c; scene.background = new THREE.Color('#0d1b3d');
  const sh = K.shell({ w: 40, d: 26, h: 16, wall: o.wall || '#16306b', floor: '#1d2b52', floorMap: K.tileTex(o.t1 || '#22356a', o.t2 || '#1a2a55', 10) }); scene.add(sh);
  K.interiorLook(scene, { focus: [0, 3, -6], kx: -14, kz: 26, key: 2.4, hemi: .9, sky: '#d8e6ff', gnd: '#405080', shadow: 20 });
  const tex = K.canvasTex(1100, 800, (x, W, H) => { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, o.g1 || '#ff7ab8'); g.addColorStop(1, o.g2 || '#7c4dff'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(i * 100, H * .5 + Math.sin(i * 1.7) * 260, 50 + (i % 3) * 25, 0, 7); x.fill(); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const L = l2 ? [[l1, H * .34, 170], [l2, H * .68, 200]] : [[l1, H * .52, 230]];
    for (const [txt, y, sz] of L) { let f = sz; x.font = `700 ${f}px Fredoka`; while (x.measureText(txt).width > W * .9) { f -= 6; x.font = `700 ${f}px Fredoka`; } x.lineWidth = 24; x.strokeStyle = '#2a0a4a'; x.strokeText(txt, W / 2, y); x.fillStyle = '#ffeb3b'; x.fillText(txt, W / 2, y); } });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 6.4), new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: .5, roughness: .4 })); scr.position.set(o.sx ?? -1.3, 8.4, -12.5); scene.add(scr);
  const bz = box(9.6, 7.2, .3, mat('#0a1230', { rough: .3 })); bz.position.set(o.sx ?? -1.3, 8.4, -12.75); scene.add(bz);
  const banner = K.sign(o.banner || 'BREAKING NEWS', 8.8, 1.2, { bg: '#ffeb3b', color: '#c62828', size: 120, border: '#c62828' }); banner.position.set(o.sx ?? -1.3, 4.45, -12.45); scene.add(banner);
  for (const x of [-16, 14]) { const lt = cyl(.6, .9, 1.2, mat('#222', { rough: .4 }), 16); lt.position.set(x, 13, -8); scene.add(lt); }
  if (o.bulbs) { for (let i = 0; i < 26; i++) { const b = sphere(.22, mat('#fff3b0', { emissive: '#ffd54f', ei: 1.2 }), 8); const a = i / 25; b.position.set((o.sx ?? -1.3) - 5 + a * 10, 12.3, -12.4); scene.add(b); const b2 = b.clone(); b2.position.set((o.sx ?? -1.3) - 5 + a * 10, 4.0 + 0 * a, -12.35); if (i % 2) scene.add(b2); } }
  return { scr }; }
function podium(label, col = '#00bcd4') { const g = new THREE.Group(); const b = box(3.6, 3.4, 2.4, mat(col, { rough: .3, metal: .2 }), .25); b.position.y = 1.7; g.add(b); const tp = box(3.9, .3, 2.7, mat('#ffffff', { rough: .3 }), .08); tp.position.y = 3.5; g.add(tp);
  const sg = K.sign(label, 3.2, .9, { bg: '#ffffff', color: col, size: 120 }); sg.position.set(0, 2.2, 1.22); g.add(sg); const bz = cyl(.4, .45, .3, mat('#ff1744', { rough: .2, emissive: '#ff1744', ei: .3 }), 18); bz.position.set(.9, 3.8, .2); g.add(bz); return shadowAll(g); }
// hallway set
function hallSet(c) { const { scene } = c; scene.background = new THREE.Color('#fff3d6');
  const W = 18, D = 110, H = 13; const fm = mat('#f2efe6', { rough: .35, map: K.tileTex('#f4f1e8', '#d9e8f2', 6), unique: true }); fm.map.repeat.set(3, 18); const f = new THREE.Mesh(new THREE.PlaneGeometry(W, D), fm); f.rotation.x = -Math.PI / 2; f.position.z = -D / 2 + 20; f.receiveShadow = true; scene.add(f);
  const wm = mat('#8fd3f4', { rough: .8 }); for (const s of [-1, 1]) { const wl = box(.5, H, D, wm); wl.position.set(s * W / 2, H / 2, -D / 2 + 20); scene.add(wl); }
  const ceil = box(W, .4, D, mat('#ffffff', { rough: .9 })); ceil.position.set(0, H, -D / 2 + 20); ceil.castShadow = false; scene.add(ceil);
  const back = box(W, H, .5, mat('#ffd166', { rough: .8 })); back.position.set(0, H / 2, -D + 20); scene.add(back);
  const cols = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f78c6b']; for (const s of [-1, 1]) for (let i = 0; i < 44; i++) { const z = 18 - i * 2.1; const lk = box(.6, 7, 2.0, mat(cols[(i + (s > 0 ? 2 : 0)) % 5], { rough: .35, metal: .15 }), .06); lk.position.set(s * (W / 2 - .55), 3.5, z); scene.add(lk);
    for (let v = 0; v < 3; v++) { const vent = box(.05, .1, 1.2, mat('#263238')); vent.position.set(s * (W / 2 - .88), 5.6 + v * .3, z); scene.add(vent); } }
  for (let i = 0; i < 9; i++) { const lp = box(5, .2, 1.6, mat('#ffffff', { emissive: '#fff8e1', ei: 1.0 })); lp.position.set(0, H - .3, 14 - i * 11); scene.add(lp); }
  const sg = K.sign('CAFETERIA', 9, 1.6, { bg: '#ffffff', color: '#e53935', size: 120, border: '#e53935' }); sg.position.set(0, 10, -D + 20.4); scene.add(sg);
  K.interiorLook(scene, { focus: [0, 0, -10], kx: -6, kz: 30, key: 1.7, hemi: 1.05, shadow: 40 }); }
// living room with a big TV
function livingRoom(c) { const { scene } = c; scene.background = new THREE.Color('#ffeeda');
  scene.add(K.shell({ w: 32, d: 26, h: 13, wall: '#ffd9b3', floor: '#c98f5a', floorMap: K.plankTex('#c98f5a'), window: [9, 7.5, 6, 4.4] }));
  K.interiorLook(scene, { focus: [0, 0, -3], kx: -12, kz: 28, key: 2.0, hemi: 1.0 });
  const st = box(10, 2.4, 3, mat('#5d4037', { rough: .5 }), .1); st.position.set(-3, 1.2, -11); scene.add(st);
  const tv = box(10, 5.8, .5, mat('#151515', { rough: .25 }), .15); tv.position.set(-3, 5.6, -11.2); scene.add(tv);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 5.0), new THREE.MeshStandardMaterial({ map: K.canvasTex(920, 500, (x, W, H) => { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#7c4dff'); g.addColorStop(1, '#ff7ab8'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.font = '700 150px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 16; x.strokeStyle = '#2a0a4a'; x.strokeText('1,000,000', W / 2, H / 2); x.fillStyle = '#ffeb3b'; x.fillText('1,000,000', W / 2, H / 2); }), emissive: '#ffffff', emissiveIntensity: .45, roughness: .3 }));
  scr.material.emissiveMap = scr.material.map; scr.position.set(-3, 5.6, -10.93); scene.add(scr);
  const couch = new THREE.Group(); const cm = mat('#26a69a', { rough: .8 }); const seat = box(11, 1.6, 4, cm, .4); seat.position.y = 1.6; couch.add(seat); const bk = box(11, 3.6, 1.2, cm, .4); bk.position.set(0, 3, -1.8); couch.add(bk); for (const s of [-1, 1]) { const arm = box(1.2, 2.6, 4, cm, .4); arm.position.set(s * 5.8, 2, 0); couch.add(arm); }
  couch.position.set(3, 0, 6); couch.rotation.y = Math.PI + .25; scene.add(shadowAll(couch));
  const rug = new THREE.Mesh(new THREE.CircleGeometry(6, 40), mat('#ffca28', { rough: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, .03, -1); rug.receiveShadow = true; scene.add(rug);
  const lampP = cyl(.15, .15, 7, mat('#8d6e63'), 8); lampP.position.set(-13, 3.5, -8); scene.add(lampP); const sh2 = cyl(1, 1.5, 1.6, mat('#fff8e1', { emissive: '#ffe082', ei: .5 }), 20); sh2.position.set(-13, 7.5, -8); scene.add(sh2);
  return { tvPos: [-3, 5.6, -10.9] }; }
// frozen sea
function iceSea(c) { const { scene } = c; scene.add(K.skyDome('#2a7de1', '#8fd0ff', '#e8f7ff', { clouds: 12 })); K.dayLook(scene, { focus: [0, 0, 0], shadow: 40, near: 200, far: 1000 });
  const ice = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshStandardMaterial({ map: iceTex(), roughness: .1, metalness: .05, envMapIntensity: 1.4 })); ice.material.map.repeat.set(120, 120); ice.rotation.x = -Math.PI / 2; ice.receiveShadow = true; scene.add(ice);
  const r = rng(12); for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.ConeGeometry(8 + r() * 10, 14 + r() * 18, 6), mat(i % 2 ? '#ffffff' : '#dff3ff', { rough: .3 })); const a = -1.2 + i * .3; b.position.set(Math.sin(a) * (120 + r() * 80), 6, -Math.cos(a) * (120 + r() * 80)); b.rotation.y = r() * 3; b.castShadow = true; scene.add(b); }
  const ship = new THREE.Group(); const hull = box(26, 6, 8, mat('#e53935', { rough: .5 }), .8); hull.position.y = 2.2; ship.add(hull); const deck = box(12, 5, 6, mat('#ffffff', { rough: .4 }), .4); deck.position.set(-3, 7.5, 0); ship.add(deck); const fun = cyl(1.4, 1.4, 5, mat('#ffca28'), 16); fun.position.set(-3, 12.5, 0); ship.add(fun);
  ship.position.set(34, 0, -70); ship.rotation.set(.0, -.6, .08); scene.add(shadowAll(ship)); }
// south pole
function poleSet(c, o = {}) { const { scene } = c; scene.add(K.skyDome('#3f8fe8', '#a6d8ff', '#f0f9ff', { clouds: 8 })); K.dayLook(scene, { focus: [0, 0, 0], shadow: 40, near: 200, far: 900, hemi: .9 });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.MeshStandardMaterial({ map: snowTex(), roughness: .85, color: '#ffffff' })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g);
  const r = rng(8); for (let i = 0; i < 16; i++) { const a = -1.6 + i * .21; const h = 40 + r() * 70; const m = new THREE.Mesh(new THREE.ConeGeometry(30 + r() * 30, h, 7), mat(i % 3 ? '#f4fbff' : '#d7ecfa', { rough: .6 })); m.position.set(Math.sin(a) * (300 + r() * 60), h / 2 - 4, -Math.cos(a) * (300 + r() * 60)); m.rotation.y = r() * 3; scene.add(m); }
  for (let i = 0; i < 14; i++) { const d = sphere(2 + r() * 3, mat('#ffffff', { rough: .9 }), 14); d.scale.y = .35; d.position.set((r() - .5) * 90, 0, -10 - r() * 70); d.receiveShadow = true; scene.add(d); }
  // the striped pole with its shiny ball, and a sign
  const pole = new THREE.Group(); const stripes = K.canvasTex(64, 512, (x, W, H) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#e53935' : '#ffffff'; x.fillRect(0, i * 32, W, 32); } }); const pm = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 6, 20), new THREE.MeshStandardMaterial({ map: stripes, roughness: .35 })); pm.position.y = 3; pole.add(pm);
  const ball = sphere(1.0, mat('#e0e6ee', { metal: 1, rough: .08 }), 32); ball.position.y = 6.9; pole.add(ball); const bs = cyl(.6, .8, .5, mat('#9e9e9e', { metal: .7 }), 16); bs.position.y = .25; pole.add(bs);
  pole.position.set(...(o.pole || [-9, 0, -12])); scene.add(shadowAll(pole));
  const post = box(.3, 5, .3, mat('#8d6e63')); post.position.set(...(o.sign || [7, 0, -14])); post.position.y = 2.5; scene.add(post); const sg = K.sign('SOUTH POLE', 6.4, 1.5, { bg: '#ffffff', color: '#1565c0', size: 120, border: '#1565c0' }); sg.position.set(post.position.x, 5.2, post.position.z + .2); scene.add(sg);
  return { pole }; }
function coldPriya(p, t) { p.userData.armL.rotation.x = -1.2; p.userData.armR.rotation.x = -1.2; p.userData.armL.rotation.z = .5; p.userData.armR.rotation.z = -.5; p.position.x += Math.sin(t * 40) * .02; }
function sled(d, p, t, speed, len, z0) { const z = z0 + ((p.z - z0 + t * speed * (p.s || 1)) % len + len) % len; d.position.set(p.x, .95 * (p.s || 1), z); d.rotation.set(1.35, 0, Math.sin(t * 3 + p.ph) * .08); }

export const SHOTS = {
  // ---------------- L0 ----------------
  hook_say(c) {
    S.town(c); const P = [0, 0, 14]; const o = priya(c, ...P, 0); const rg = ring(c, '#ffffff'); const pf = puffs(c, 14);
    const spots = [[-3.4, 11.5], [3.6, 11.2], [-5.2, 15.5], [5.0, 15.8], [-2.0, 9.0], [2.4, 8.6], [-6.6, 10], [6.8, 10.4], [-4.2, 6.8], [4.6, 6.6], [0.2, 7.2], [-7.4, 14], [7.4, 13.6], [-1.2, 17.6]];
    const pg = spots.map(([x, z]) => [x * .62, 14 + (z - 14) * .62]).map(([x, z], i) => [addP(c, x, 0, z, Math.atan2(P[0] - x, 30 - z) * .6, .78), .05 + i * .075, i]);
    return t => { frame(c, t, [[P[0], P[2]]], { az: 0, margin: 2.7, hy: 4.0, fy: .36, push: .09 });
      o.reset(); o.idle(t); o.talk(t, 'happy'); o.userData.armL.rotation.z = -.9; o.userData.armR.rotation.z = .9; o.userData.armL.rotation.x = -.4; o.userData.armR.rotation.x = -.4;
      let n = 0; pg.forEach(([p, t0, i]) => { const s = popIn(t, t0) * .78; p.scale.setScalar(s); if (t > t0) n++; p.waddle(t, 1, i); p.userData.head.rotation.y = Math.sin(t * 2 + i) * .3; pf(i, t, t0, [p.position.x, 1.6, p.position.z], 1.1); });
      counter(c, n + (n === 1 ? ' PENGUIN' : ' PENGUINS'), 0, t); };
  },
  hook_flood(c) {
    S.town(c); c.wide = true; const o = priya(c, 1.0, 0, 12, .1); const F = flock(c, scatter(2600, -34, 34, -120, 18, 3, { ry: 0, jit: .9, s: .78, exclude: (x, z) => (Math.abs(x) > 19 && Math.abs(x) < 37 && ((z % 26) + 26) % 26 < 10) || (Math.abs(x - 1) < 2.2 && z > 8 && z < 15) }));
    const pf = puffs(c, 6);
    return t => { cam(c, t, [2.5, 8.0, 38], [0, 0.6, -4], 46, .08);
      F.upd(t, (d, p, i, t) => { d.position.z = p.z + t * 2.2; d.rotation.z = Math.sin(t * 8 + p.ph) * .14; d.position.y += Math.abs(Math.sin(t * 8 + p.ph)) * .14; });
      o.reset(); o.idle(t); o.setFace('shock'); o.userData.armL.rotation.z = -2.5; o.userData.armR.rotation.z = 2.5;
      counter(c, '2,600 PENGUINS', 0, t); popAt(c, 'TOO MANY!', RED, [1, 8, 12], .5, t, 0, 110); };
  },
  // ---------------- L1 ----------------
  priya_intro(c) {
    S.homeYard(c); const P = [0, 0, -6]; const o = priya(c, ...P, .1); const pg = addP(c, -5, 0, -9, .6, .8);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .12, margin: 2.6, hy: 3.9 });
      o.reset(); o.idle(t); o.wave(t, 'R'); o.blinkAt(t, 'happy'); pg.position.x = -4.2 + t * .9; pg.position.z = -8.5; pg.rotation.y = Math.PI / 2; pg.waddle(t); popAt(c, 'PRIYA', YEL, [P[0], 6.2, P[2]], .3, t, 0, 140); };
  },
  priya_blocks(c) {
    S.bedroom(c); const P = [-3.2, 0, 2.6]; const o = priya(c, ...P, .35); const cols = ['#ef476f', '#118ab2', '#06d6a0', '#ff8500', '#8338ec', '#ffd166'];
    const bl = [[1, 1.2, 1.0, 0], [2, 3.4, 1.0, 0], [3, 2.3, 1.0, 2], [7, -.6, 3.6, 0], [9, 5.6, .4, 0]].map(([n, x, y, z], i) => { const b = numBlock(n, cols[i]); b.position.set(x, y, z); b.rotation.y = (i - 2) * .2; c.scene.add(b); return b; });
    const pg = [[6, 3.3, -5.2, -.4], [7.6, 3.3, -4.6, -.7], [4.4, 3.3, -4.4, -.2]].map(([x, y, z, ry], i) => addP(c, x, y, z, ry, .6));
    return t => { frame(c, t, [[P[0], P[2]], [2.2, 0]], { az: .22, margin: 1.5, hy: 4.3, fy: .36 });
      o.reset(); o.idle(t); o.talk(t, 'happy'); o.point('R'); bl.forEach((b, i) => { b.position.y = [1, 1, 3, 1, 1][i] + Math.abs(Math.sin(t * 3 + i)) * .3; b.rotation.y = (i - 2) * .2 + Math.sin(t + i) * .1; });
      pg.forEach((p, i) => { p.waddle(t, 1, i * 2); }); popAt(c, '1, 2, 3...', GRN, [1.6, 6.4, 1], .25, t, 0, 110); };
  },
  // ---------------- L2 ----------------
  break_ask(c) {
    kitchenC(c); const B = breakfast(c); const Z = [3.8, 0, 4.6]; const o = priya(c, ...Z, -.7); const d = dad(c, -2.4, 0, -2.1, .35); const m = mom(c, 1.4, 0, -3.0, -.2);
    [[-2.4, -2.9, .35, '#ff7043'], [1.4, -3.8, -.2, '#4fc3f7']].forEach(([x, z, r, col]) => { const k = chair(col); k.position.set(x, 0, z); k.rotation.y = r; c.scene.add(k); });
    const tt = w(c, 'two', 0, 1.2);
    return t => { frame(c, t, [[Z[0], Z[2]]], { az: -.75, margin: 3.2, hy: 4.3, fy: .37, push: .06 });
      o.reset(); o.idle(t); o.talk(t, 'happy'); o.raise('R', .6); d.reset(); sitDown(d, 1, 2.2); d.userData.armR.rotation.x = -1.1; d.blinkAt(t, 'smile'); m.reset(); sitDown(m, 1, 2.2); m.userData.armL.rotation.x = -1.0; m.blinkAt(t, 'smile');
      popAt(c, 'TWO PLEASE!', YEL, [Z[0], 7.2, Z[2]], tt, t, 0, 115); };
  },
  plate_penguins(c) {
    kitchenC(c); const B = breakfast(c); const pg = [[-.55, .4], [.6, -.1]].map(([dx, dz], i) => [addP(c, PL[0] + dx, 9, PL[1] + dz, .4 - i * .6, .5), dx, dz, i]); const pf = puffs(c, 2); const rg = ring(c, '#fff3b0');
    return t => { cam(c, t, [PL[0] + 2.6, 6.4, PL[1] + 7.2], [PL[0], 4.9, PL[1]], 42, .12); c.dof = true; c.aperture = .0015;
      pg.forEach(([p, dx, dz, i]) => { const t0 = .15 + i * .3; const k = smooth(t0, t0 + .35, t); p.position.y = lerp(TOPY + 4.5, TOPY + .9, k * k); p.visible = t > t0 - .05; p.scale.setScalar(.5 * popIn(t, t0 - .05)); if (k >= 1) { p.waddle(t, .6, i); p.flap(t, .3 * clamp(1 - (t - t0 - .35) * 2)); } pf(i, t, t0 - .05, [PL[0] + dx, TOPY + 4.5, PL[1] + dz], .8); });
      B.stack.scale.y = 1 - .3 * smooth(.5, .8, t); rg(t, .85, [PL[0], TOPY + 1.2, PL[1]], 2.5); counter(c, t > .45 ? '2 PENGUINS' : '1 PENGUIN', .15, t); popAt(c, 'PLOP PLOP!', ORG, [PL[0], TOPY + 2.6, PL[1]], .7, t, 0, 110); };
  },
  // ---------------- L3 ----------------
  mom_spill(c) {
    kitchenC(c); const B = breakfast(c); const m = mom(c, 1.4, 0, -3.0, -.2); const k = chair('#4fc3f7'); k.position.set(1.4, 0, -3.8); k.rotation.y = -.2; c.scene.add(k); const mg = mug(); holdIn(m, mg, 'R', [0, -2.1, .4]); B.mug.visible = false;
    const pg = [[-.55, .4], [.6, -.1]].map(([dx, dz], i) => { const p = addP(c, PL[0] + dx, TOPY + .9, PL[1] + dz, .4 - i * .6, .5); return p; });
    const drops = Array.from({ length: 26 }, (_, i) => { const s = sphere(.09 + (i % 3) * .04, mat('#6d4122', { rough: .05 }), 8); c.scene.add(s); return s; }); const ts = w(c, 'spilled', 0, .35);
    return t => { frame(c, t, [[1.4, -3.0]], { az: -.75, margin: 2.8, hy: 5.9, fy: .37, push: .08 });
      m.reset(); sitDown(m, 1, 2.2); const tip = smooth(ts, ts + .3, t); m.userData.armR.rotation.x = -1.6; m.userData.armR.rotation.z = .2; mg.rotation.z = 1.5 * tip; mg.rotation.x = 1.4; m.setFace(t > ts ? 'shock' : 'smile'); m.userData.armL.rotation.z = t > ts ? -1.6 : 0;
      const hand = new THREE.Vector3(); mg.updateWorldMatrix(true, false); mg.localToWorld(hand.set(0, .5, 0));
      drops.forEach((s, i) => { const a = t - ts - .2 - (i % 9) * .03; const r = rng(i + 3); s.visible = a > 0 && a < 1.2; s.position.set(hand.x + (r() - .5) * .8 + a * (r() - .2) * 1.6, Math.max(TOPY + .1, hand.y + a * 2.2 - 7 * a * a), hand.z + (r() - .3) * .8 + a * .8); });
      pg.forEach((p, i) => { p.waddle(t, .5, i); p.userData.head.rotation.y = -.5; }); counter(c, '2 PENGUINS', -1, t); popAt(c, 'SPLASH!', ORG, [1.4, 7.6, -3.0], ts + .25, t, 0, 115); };
  },
  peng_eat(c) {
    kitchenC(c); const B = breakfast(c); const pg = [[-.55, .35], [.6, -.15]].map(([dx, dz], i) => addP(c, PL[0] + dx, TOPY + .25, PL[1] + dz, i ? -.9 : .9, .5)); B.stack.position.x = PL[0] + .05;
    return t => { cam(c, t, [PL[0] + 1.2, 6.0, PL[1] + 6.8], [PL[0], 4.7, PL[1]], 40, .1);
      const k = smooth(.2, c.I.dur - .2, t); B.stack.userData.cakes.forEach((ck, i) => { ck.visible = k < 1 - i * .32; }); B.stack.userData.bt.visible = k < .2;
      pg.forEach((p, i) => { p.still(); const peck = Math.max(0, Math.sin(t * 14 + i * 1.6)); p.userData.root.rotation.x = .55 * peck; p.userData.jaw.rotation.x = .4 * peck; p.flap(t, .25); });
      counter(c, '2 PENGUINS', -1, t); popAt(c, 'GULP!', GRN, [PL[0], TOPY + 3.2, PL[1]], .35, t, 0, 120); };
  },
  // ---------------- L4 ----------------
  math_q(c) {
    S.classroom(c, { board: 'Math Time', board2: '10 x 10 = ?' }); const te = add(c, MK.teach(), 3.0, 0, -11.2, -.35, 1.0);
    return t => { c.aperture = .0012; frame(c, t, [[-2.6, -14.5], [3.0, -11.2]], { az: 0, margin: 1.6, hy: 6.2, fy: .4, push: .06 });
      te.reset(); te.idle(t); te.point('R'); te.userData.armR.rotation.z = 1.6; te.userData.head.rotation.y = .3; te.talk(t, 'smile'); };
  },
  // ---------------- L5 ----------------
  hundred_say(c) {
    const R = S.classroom(c, { board: 'Math Time', board2: '10 x 10 = ?' }); const D = [-3.6, 0, 5.5]; const o = priya(c, D[0], 0, D[2] + 2.6, Math.PI); const k1 = kid(c, 40, D[0] + 7.4, 0, D[2] + 2.6, Math.PI); const rg = ring(c); const th = w(c, 'one', 0, .4);
    return t => { cam(c, t, [D[0] + .4, 6.8, -5.0], [D[0] + .2, 4.4, D[2] + 2.0], 42, .07);
      o.reset(); sitDown(o, KS, 2.05); o.raise('R', .95); o.talk(t, 'happy'); k1.reset(); sitDown(k1, KS, 2.05); k1.userData.armR.rotation.x = -1.1; k1.setFace(t > th + .3 ? 'shock' : 'smile'); k1.userData.head.rotation.y = t > th + .3 ? -.7 : 0;
       popAt(c, '100!', GRN, [D[0], 7.4, D[2] + 2.6], th, t, 0, 150); };
  },
  class_flood(c) {
    const R = S.classroom(c, { board: 'Math Time', board2: '10 x 10 = ?' }); const te = add(c, MK.teach(), -8, 3.4, -10, .5, 1.0); const o = priya(c, -3.6, 0, 8.1, Math.PI);
    const onDesk = R.desks.map(d => ({ x: d.position.x + .6, z: d.position.z - .3, y: 3.15, ry: Math.PI + .3, s: .62, ph: d.position.x })); const floor = scatter(88, -18, 18, -13, 14, 7, { s: .62, ry: Math.PI, jit: 3 });
    const all = [...onDesk, ...floor]; const F = flock(c, all); const pf = puffs(c, 10);
    return t => { cam(c, t, [-1.0, 10.0, -14.5], [-1.5, 3.0, 5.0], 52, .06, .03);
      F.upd(t, (d, p, i, t) => { const t0 = (p.r ?? (i / all.length)) * .6; const s = popIn(t, t0) * p.s; d.scale.setScalar(s); d.rotation.z = Math.sin(t * 8 + p.ph) * .12; d.position.y += Math.abs(Math.sin(t * 8 + p.ph)) * .1; });
      o.reset(); sitDown(o, KS, 2.05); o.setFace('happy'); o.userData.armL.rotation.z = -2.2; o.userData.armR.rotation.z = 2.2;
      te.reset(); te.idle(t); te.setFace('shock'); te.userData.armL.rotation.z = -2.6; te.userData.armR.rotation.z = 2.6;
      for (let i = 0; i < 10; i++) pf(i, t, i * .06, [-15 + i * 3.3, 2, -8 + (i % 3) * 6], 1.6); counter(c, '100 PENGUINS', .3, t); };
  },
  // ---------------- L6 ----------------
  hallway(c) {
    hallSet(c); const F = flock(c, scatter(280, -7.6, 7.6, -80, 3, 11, { s: .8, ry: 0, jit: .3, exclude: (x, z) => Math.abs(x) < 2.6 && z > -4 })); const o = priya(c, 0, 1.55, 4, 0); const bd = addP(c, 0, 0, 4, 0, .95);
    return t => { frame(c, t, [[0, 4]], { az: .08, margin: 2.4, hy: 5.2, fy: .36, push: .05, shake: .05 });
      F.upd(t, (d, p, i, t) => { sled(d, p, t, 11, 83, -80); if (d.position.z > -3 && Math.abs(p.x) < 2.6) d.scale.setScalar(.0001); });
      bd.still(); bd.rotation.x = 1.35; bd.position.y = .95 * .95 + Math.sin(t * 9) * .05; bd.userData.fl[0].rotation.z = -1.2; bd.userData.fl[1].rotation.z = 1.2;
      o.reset(); o.position.y = 1.55 + Math.sin(t * 9) * .05; o.userData.armL.rotation.z = -1.5; o.userData.armR.rotation.z = 1.5; o.userData.legL.rotation.x = -.4; o.userData.legR.rotation.x = .3; o.userData.torso.rotation.z = Math.sin(t * 2) * .1; o.setFace('happy');
      popAt(c, 'WHEEE!', BLU, [0, 8.4, 4], .3, t, 0, 130); counter(c, '100 PENGUINS', -1, t); };
  },
  // ---------------- L7 ----------------
  recess_ride(c) {
    S.schoolyard(c); const C = [-22, 0]; const OFF = [[0, 0], [-2.9, -5], [2.9, -5], [-5.0, -10.5], [5.0, -10.5]]; const riders = OFF.map((o, i) => { const pg = penguin({ s: 1.5 }); c.scene.add(pg); const r = i === 0 ? priya(c, 0, 0, 0, 0) : kid(c, 20 + i, 0, 0, 0, 0); return [pg, r, o, i]; });
    return t => { riders.forEach(([pg, r, o, i]) => { const x = C[0] + o[0] + Math.sin(t * 2 + i) * .4, z = C[1] + o[1] + t * 1.6; const yaw = Math.cos(t * 2 + i) * .15;
        pg.position.set(x, .95 * 1.5, z); pg.rotation.order = 'YXZ'; pg.rotation.set(1.05, yaw, Math.sin(t * 3 + i) * .06); pg.still(); pg.userData.fl[0].rotation.z = -1.1 - Math.sin(t * 9 + i) * .2; pg.userData.fl[1].rotation.z = 1.1 + Math.sin(t * 9 + i) * .2;
        r.reset(); sitDown(r, KS, 1.9 * 1.5 + .45); r.position.x = x; r.position.z = z - 1.0; r.rotation.y = yaw; r.userData.armL.rotation.z = -1.7 - Math.sin(t * 6 + i) * .3; r.userData.armR.rotation.z = 1.7 + Math.sin(t * 6 + i) * .3; r.setFace('happy'); });
      c.dof = false; cam(c, t, [-22, 10.5, C[1] + 21], [-22, 3.4, C[1] - 3], 44, .05); popAt(c, 'PENGUIN RIDES!', GRN, [C[0], 9, C[1]], .3, t, 0, 100); };
  },
  // ---------------- L8 ----------------
  queen(c) {
    S.schoolyard(c); const P = [4, 0, -4]; const stand = box(4, 1.2, 3, mat('#ff4081', { rough: .4 }), .2); stand.position.set(P[0], .6, P[2]); c.scene.add(stand); const o = priya(c, P[0], 1.2, P[2], 0); wearCrown(o);
    const row = [-4.4, -2.2, 2.2, 4.4].map((dx, i) => addP(c, P[0] + dx, 0, P[2] + 3.2, Math.PI + (dx > 0 ? .3 : -.3), .75)); const ks = [[-5.5, -7.5], [12.5, -7], [-7, -2], [14.5, -2.5]].map(([x, z], i) => kid(c, 60 + i, x, 0, z, Math.atan2(P[0] - x, P[2] - z), .78));
    const sp = K.sparkles(50, '#fff3a0', 11); c.scene.add(sp); const tq = w(c, 'queen', 0, 1.0);
    return t => { frame(c, t, [[P[0], P[2]], [P[0], P[2] + 3.2]], { az: 0, margin: 2.4, hy: 5.2, fy: .36, push: .08 });
      o.reset(); o.position.y = 1.2; o.raise('R', .95); o.userData.armL.rotation.z = -.5; o.blinkAt(t, 'happy');
      row.forEach((p, i) => { p.still(); p.userData.root.rotation.x = .45 * (.5 + .5 * Math.sin(t * 4 + i)); p.flap(t, .2); });
      ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .7); q.setFace('happy'); });
      sp.visible = t > tq; sp.position.set(P[0], 8.6, P[2]); sp.burst(((t - tq) % 1 + 1) % 1 + .05, 4); popAt(c, 'PENGUIN QUEEN', YEL, [P[0], 9.6, P[2]], tq, t, 0, 105); };
  },
  // ---------------- L9 ----------------
  quiz(c) {
    studio(c, 'QUIZ BLAST', 'GRAND PRIZE', { banner: 'QUIZ BLAST', g1: '#00c6ff', g2: '#7c4dff', bulbs: true, sx: 2 }); const pd = podium('PRIYA'); pd.position.set(-3, 0, -4); pd.rotation.y = .35; c.scene.add(pd); const o = priya(c, -3.9, 0, -6.2, .35); const pl = new THREE.PointLight('#fff2d0', 90, 40, 1.2); pl.position.set(0, 10, 4); c.scene.add(pl);
    const h = add(c, MK.host(), 3.2, 0, -6.0, -.5, 1.0);
    return t => { frame(c, t, [[-3.9, -5.6], [3.2, -6.0]], { az: .05, margin: 1.3, hy: 5.2, fy: .37, push: .06 });
      o.reset(); o.idle(t); o.blinkAt(t, 'determined'); o.position.y = .8; h.reset(); h.idle(t); h.wave(t, 'L'); h.talk(t, 'happy'); popAt(c, 'QUIZ TIME!', YEL, [0, 11, -8], .3, t, 0, 110); };
  },
  // ---------------- L10 ----------------
  host_read(c) {
    studio(c, 'READ IT!', '1,000,000', { banner: 'QUIZ BLAST', g1: '#00c6ff', g2: '#7c4dff', bulbs: true, sx: -1.3 }); const h = add(c, MK.host(), 4.4, 0, -6.5, -.5, 1.0);
    return t => { c.aperture = .0008; frame(c, t, [[4.4, -6.5], [-1.3, -12]], { az: .05, margin: 2.2, hy: 6.6, fy: .42, push: .05, dx: -.9 });
      h.reset(); h.idle(t); h.point('R'); h.userData.armR.rotation.z = 1.5; h.userData.armR.rotation.y = .4; h.userData.head.rotation.y = .25; h.talk(t, 'happy'); };
  },
  // ---------------- L11 ----------------
  million_say(c) {
    studio(c, 'QUIZ BLAST', 'GRAND PRIZE', { banner: 'QUIZ BLAST', g1: '#00c6ff', g2: '#7c4dff', bulbs: true, sx: 2 }); const pd = podium('PRIYA'); pd.position.set(-5, 0, -4); pd.rotation.y = .35; c.scene.add(pd); const o = priya(c, -5.9, .8, -6.2, .35); const to = w(c, 'oops', 0, .8); const rg = ring(c);
    return t => { frame(c, t, [[-5.9, -6.2]], { az: .35, margin: 2.0, hy: 5.2, fy: .36, push: .12, shake: t > to ? .08 : 0 });
      o.reset(); o.idle(t); o.position.y = .8; if (t < to) { o.talk(t, 'happy'); } else { o.setFace('shock'); o.userData.armL.rotation.x = -2.6; o.userData.armR.rotation.x = -2.6; o.userData.armL.rotation.z = .5; o.userData.armR.rotation.z = -.5; }
      popAt(c, '1,000,000', GRN, [-5.9, 8.6, -6.2], .1, t, 0, 115); if (t > to) popAt(c, 'OOPS!', RED, [-3.5, 6.2, -6.2], to, t, 0, 120); };
  },
  // ---------------- L12 ----------------
  tv_burst(c) {
    const R = livingRoom(c); const d = dad(c, 3.6, 0, 6.6, Math.PI + .25); const n = 70; const pts = Array.from({ length: n }, (_, i) => { const r = rng(i + 30); return { x: 0, z: 0, s: .5 + r() * .25, ph: r() * 6, vx: (r() - .5) * 18, vy: 4 + r() * 6, vz: 6 + r() * 10, t0: r() * 1.4, r: r() }; });
    const F = flock(c, pts); const tv = R.tvPos;
    return t => { cam(c, t, [12.5, 7.0, 0.5], [-2.0, 4.6, -4.5], 48, .06, .06);
      F.upd(t, (dd, p, i, t) => { const a = t - p.t0; if (a < 0) { dd.scale.setScalar(.0001); dd.position.set(...tv); return; } const land = Math.min(a, 1.1); let x = tv[0] + p.vx * land * .5, z = tv[2] + .4 + p.vz * land * .9, y = Math.max(.0, tv[1] + p.vy * land - 9 * land * land * .9);
        x = clamp(x, -14, 14); z = clamp(z, -10, 11); dd.position.set(x, y, z); dd.rotation.set(a < 1.1 ? a * 5 * (p.r - .5) : 0, p.r * 6, a < 1.1 ? a * 4 : Math.sin(t * 8 + p.ph) * .12); });
      d.reset(); sitDown(d, 1, 3.0); d.setFace('shock'); d.userData.armL.rotation.z = -2.4; d.userData.armR.rotation.z = 2.4; popAt(c, 'WHOOSH!', YEL, [-3, 9.5, -8], .2, t, 0, 120); counter(c, '1 MILLION!', 0, t); };
  },
  town_flood(c) {
    S.town(c); c.wide = true; const F = flock(c, scatter(5200, -40, 40, -170, 30, 21, { s: .85, exclude: (x, z) => Math.abs(x) > 21.5 && Math.abs(x) < 35 && (((z + 7) % 26) + 26) % 26 < 14 }));
    return t => { cam(c, t, [14, 38, 58], [0, 0, -30], 48, .08, .04);
      F.upd(t, (d, p, i, t) => { const a = t - p.r * .8; d.scale.setScalar(popIn(t, p.r * .8) * p.s); d.position.z = p.z + Math.max(0, a) * 1.6; d.rotation.z = Math.sin(t * 8 + p.ph) * .14; });
      counter(c, '1 MILLION!', -1, t); popAt(c, 'EVERYWHERE!', ORG, [0, 14, -20], .4, t, 0, 110); };
  },
  // ---------------- L13 ----------------
  street_flood(c) {
    S.town(c); const P = [1.2, 0, 14]; const o = priya(c, ...P, .15); const F = flock(c, scatter(900, -20, 20, -40, 30, 31, { s: .62, exclude: (x, z) => Math.hypot(x - P[0], z - P[2]) < 2.2 || (Math.abs(x) > 19) })); const pk = addP(c, 3.6, 0, 15.6, -.6, .62);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .15, margin: 2.6, hy: 4.0, fy: .35, push: .08 });
      F.upd(t, (d, p, i, t) => { d.position.z = p.z + t * 1.2; d.rotation.z = Math.sin(t * 8 + p.ph) * .14; d.position.y += Math.abs(Math.sin(t * 8 + p.ph)) * .1; });
      o.reset(); o.idle(t); o.setFace('nervous'); o.userData.armL.rotation.z = -1.2; o.userData.armR.rotation.z = 1.2; pk.waddle(t); pk.userData.head.rotation.y = -.6; pk.userData.head.rotation.x = -.3;
      counter(c, '1 MILLION!', -1, t); popAt(c, 'HONK!', YEL, [5, 6.6, 12], .5, t, 0, 110); };
  },
  fire_station(c) {
    S.town(c); const fs = fireStation(); fs.position.set(-24, 0, -62); fs.rotation.y = Math.PI / 2; c.scene.add(fs); const tr = fireTruck(); tr.position.set(-6, 0, -56); tr.rotation.y = -.35; c.scene.add(tr);
    const onTruck = [[-6.4, 4.2, -56.5], [-5, 4.2, -59.5], [-6.6, 4.2, -53.4], [-4.9, 4.9, -50.4]].map(([x, y, z], i) => addP(c, x, y, z, .8 + i * .3, .7, i === 3 ? { hat: helmet } : {}));
    const F = flock(c, scatter(520, -20, 10, -90, -34, 41, { s: .7, exclude: (x, z) => (x < -14) || (Math.abs(x + 6) < 4.5 && Math.abs(z + 55) < 9) })); const bell = fs.children.find(m => m.position.y > 18);
    return t => { c.aperture = .0012; cam(c, t, [12, 9.5, -30], [-9, 5.5, -58], 46, .06);
      F.upd(t); onTruck.forEach((p, i) => { p.waddle(t, .8, i); if (i === 3) { p.flap(t, 1); p.talk(t); } });
      popAt(c, 'WEE-OOO!', RED, [-5, 10, -50], .3, t, 0, 115); counter(c, '1 MILLION!', -1, t); };
  },
  // ---------------- L14 ----------------
  town_freeze(c) {
    S.town(c); const P = [0, 0, 12]; const o = priya(c, ...P, .1); const ice = iceSheet(c, 1, .45); const F = flock(c, scatter(700, -19, 19, -60, 26, 51, { s: .62, exclude: (x, z) => Math.hypot(x - P[0], z - P[2]) < 2.6 })); const sf = snowfall(c, 1200, [50, 30, 60], [0, 0, 0]);
    const icic = []; for (let i = 0; i < 40; i++) { const r = rng(i + 200); const ic = new THREE.Mesh(new THREE.ConeGeometry(.3, 1.4 + r() * 1.2, 6), mat('#e3f6ff', { rough: .05, metal: .1 })); ic.rotation.x = Math.PI; c.scene.add(ic); icic.push([ic, r()]); }
    return t => { const k = smooth(0, c.I.dur * .8, t); frame(c, t, [[P[0], P[2]]], { az: .1, margin: 2.8, hy: 4.1, fy: .35, push: .06 });
      ice.scale.setScalar(2 + k * 120); ice.material.opacity = .92; frostHouses(c, k * .9); sf(t);
      F.upd(t, (d, p, i, t) => { d.rotation.z = Math.sin(t * 5 + p.ph) * .1; d.position.x += Math.sin(t * 1.5 + p.ph) * .3; });
      icic.forEach(([ic, r], i) => { const s = i % 2 ? 1 : -1; ic.position.set(s * 21.2, 7.3 - smooth(0, 1, k * 1.2 - r * .3) * .7, -40 + i * 2.6); ic.scale.setScalar(smooth(.1, 1, k * 1.3 - r * .3) + .001); });
      o.reset(); o.idle(t); coldPriya(o, t); o.setFace('nervous'); popAt(c, 'BRRRR!', BLU, [P[0], 7.2, P[2]], .3, t, 0, 125); counter(c, '1 MILLION!', -1, t); };
  },
  // ---------------- L15 ----------------
  news_spread(c) {
    studio(c, 'PENGUINS', 'EVERYWHERE', {}); const a = add(c, MK.anchor(), 2.4, 0, -5.0, -.3, 1.0); const p = addP(c, -.4, 0, -3.4, .4, .8);
    return t => { frame(c, t, [[2.4, -5.0], [-1.3, -12]], { az: .05, margin: 2.3, hy: 6.4, fy: .42, push: .05, dx: -.9 }); c.aperture = .0009;
      a.reset(); a.idle(t); a.userData.armL.rotation.z = -1.9; a.talk(t, 'nervous'); p.waddle(t); p.userData.head.rotation.y = .5; };
  },
  earth_ice(c) {
    spaceSet(c); c.fx.renderer.toneMappingExposure = .7; const E = earth(c, 30, [0, -2, 0]); E.rotation.z = .35; const tt = w(c, 'earth', 0, c.I.dur * .6);
    return t => { cam(c, t, [0, 8, 118], [0, 0, 0], 48, .12); E.userData.e.rotation.y = .2 + t * .12; E.userData.ice.rotation.y = .2 + t * .12; E.userData.ice.material.opacity = .8 * smooth(.15, c.I.dur - .2, t);
      counter(c, 'EVERY COUNTRY!', 0, t); popAt(c, 'UH OH', RED, [0, 40, 0], .3, t, 0, 130); };
  },
  // ---------------- L16 ----------------
  ice_rink(c) {
    iceSea(c); const o = priya(c, 0, 0, 0, 0); const n = 260; const pts = Array.from({ length: n }, (_, i) => { const r = rng(i + 90); return { x: 0, z: 0, R: 6 + r() * 20, a0: r() * 6.28, sp: (.35 + r() * .3) * (i % 5 ? 1 : -1), s: .7 + r() * .2, ph: r() * 6 }; }); const F = flock(c, pts);
    return t => { const a = t * .6; const px = Math.sin(a) * 3, pz = Math.cos(a) * 1.5; o.position.set(px, 0, pz);
      o.reset(); o.position.set(px, 0, pz); o.rotation.y = .6 + Math.sin(t) * .3; o.userData.armL.rotation.z = -1.4; o.userData.armR.rotation.z = 1.4; o.userData.legL.rotation.x = -.6; o.userData.torso.rotation.x = .2; o.setFace('happy');
      F.upd(t, (d, p, i, t) => { const aa = p.a0 + t * p.sp * 12 / p.R; d.position.set(Math.cos(aa) * p.R, 0, Math.sin(aa) * p.R - 30); d.rotation.set(0, -aa + (p.sp > 0 ? Math.PI : 0), Math.sin(t * 3 + p.ph) * .25); });
      frame(c, t, [[px, pz]], { az: -.2, margin: 3.2, hy: 4.2, fy: .36, push: .04, minD: 17 }); popAt(c, 'ICE RINK EARTH!', BLU, [0, 8.5, -2], .3, t, 0, 100); counter(c, 'EVERY COUNTRY!', -1, t); };
  },
  // ---------------- L17 ----------------
  dad_zero(c) {
    S.homeYard(c); const ice = iceSheet(c, 200, .2); ice.material.opacity = .9; const P = [1.6, 0, -4]; const o = priya(c, ...P, -.5); const d = dad(c, -1.6, 0, -5.2, .7); const F = flock(c, scatter(300, -24, 24, -16, 20, 61, { s: .62, exclude: (x, z) => Math.abs(x) < 5 && z > -8 && z < -1 })); const sf = snowfall(c, 900, [40, 24, 40], [0, 0, -4]);
    return t => { frame(c, t, [[P[0], P[2]], [-1.6, -5.2]], { az: .05, margin: 1.5, hy: 4.8, fy: .38, push: .09 });
      d.reset(); d.idle(t); d.position.y = -.7; d.userData.torso.rotation.x = .3; d.userData.head.rotation.y = .3; d.userData.armR.rotation.x = -2.0; d.userData.armR.rotation.z = .9; d.talk(t, 'nervous');
      o.reset(); o.idle(t); coldPriya(o, t); o.userData.head.rotation.y = -.4; o.setFace('nervous'); F.upd(t); sf(t); popAt(c, 'psst... zero!', PNK, [-1.6, 7.2, -5.2], .3, t, 0, 95); };
  },
  // ---------------- L18 ----------------
  breath(c) {
    S.homeYard(c); const ice = iceSheet(c, 200, .2); ice.material.opacity = .9; const P = [0, 0, -4]; const o = priya(c, ...P, 0); const F = flock(c, scatter(260, -24, 24, -16, 14, 71, { s: .62, exclude: (x, z) => Math.abs(x) < 3.2 && z > -7 && z < 2 }));
    const ring2 = [[-3.2, -1.6], [3.2, -1.8], [-4.4, -5.2], [4.4, -5.6]].map(([x, z], i) => addP(c, x, 0, z, Math.atan2(-x, -4 - z), .62)); const sf = snowfall(c, 700, [30, 20, 30], [0, 0, -4]);
    return t => { frame(c, t, [[P[0], P[2]]], { az: 0, margin: 2.1, hy: 4.5, fy: .36, push: .12 });
      o.reset(); o.idle(t); const br = smooth(.1, c.I.dur * .8, t); o.userData.torso.scale.set(1 + .08 * br, 1 + .05 * br, 1 + .12 * br); o.userData.head.rotation.x = -.2 * br; o.setFace(br > .3 ? 'sleep' : 'determined'); o.userData.armL.rotation.z = -.4 * br; o.userData.armR.rotation.z = .4 * br;
      ring2.forEach((p, i) => { p.still(); p.userData.head.rotation.x = -.35; p.userData.root.position.y = 0; }); F.upd(t); sf(t); popAt(c, 'HHHHH...', BLU, [P[0] + 1.5, 7.0, P[2]], .2, t, 0, 100); };
  },
  zero_say(c) {
    S.homeYard(c); const ice = iceSheet(c, 200, .2); ice.material.opacity = .9; const P = [0, 0, -4]; const o = priya(c, ...P, 0); const rg = ring(c, '#ffffff'); const rg2 = ring(c, '#ffe066');
    const F = flock(c, scatter(260, -24, 24, -16, 14, 71, { s: .62, exclude: (x, z) => Math.abs(x) < 3.2 && z > -7 && z < 2 }));
    return t => { frame(c, t, [[P[0], P[2]]], { az: 0, margin: 2.3, hy: 4.5, fy: .36, push: .16, shake: .25 * clamp(1 - t * 1.5) });
      o.reset(); o.idle(t); o.setFace('talkA'); o.userData.armL.rotation.z = -.9; o.userData.armR.rotation.z = .9; o.userData.armL.rotation.x = .3; o.userData.armR.rotation.x = .3; o.userData.head.rotation.x = -.15;
      F.upd(t); rg(t, .05, [P[0], 4.5, P[2] + .8], 7); rg2(t, .2, [P[0], 4.5, P[2] + .8], 11); c.ov.speed = .6 * clamp(1 - t * 1.2); popAt(c, 'ZERO!', RED, [P[0], 7.4, P[2]], .05, t, 0, 160); };
  },
  // ---------------- L19 ----------------
  poof(c) {
    S.town(c); const P = [0, 0, 12]; const o = priya(c, ...P, .1); const ice = iceSheet(c, 300, .45); const pts = scatter(500, -19, 19, -50, 26, 81, { s: .62, exclude: (x, z) => Math.hypot(x - P[0], z - P[2]) < 2.6 }); const F = flock(c, pts);
    const pf = puffs(c, 40); const near = pts.map((p, i) => [p, i]).filter(([p]) => p.z > -6 && Math.abs(p.x) < 12).slice(0, 40); const tp = w(c, 'poof', 0, .1);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .1, margin: 2.8, hy: 4.1, fy: .35, push: .06 }); ice.material.opacity = .92 * (1 - smooth(.6, c.I.dur, t));
      F.upd(t, (d, p, i, t) => { const t0 = tp + p.r * .6; const s = t < t0 ? p.s : Math.max(.0001, p.s * (1 - (t - t0) / .12)); d.scale.setScalar(s); d.rotation.z = Math.sin(t * 8 + p.ph) * .12; });
      near.forEach(([p, i], j) => { pf(j, t, tp + p.r * .6, [p.x, 1.2, p.z], 1.3); });
      o.reset(); o.idle(t); o.setFace(t > tp + .7 ? 'happy' : 'shock'); if (t > tp + .7) o.cheer(t); counter(c, t > tp + .6 ? '0 PENGUINS' : '1 MILLION!', tp + .6, t); popAt(c, 'POOF!', PNK, [P[0], 7.6, P[2]], tp, t, 0, 150); };
  },
  // ---------------- L20 ----------------
  south_pole(c) {
    poleSet(c); c.wide = true; const F = flock(c, scatter(420, -40, 40, -60, 2, 91, { s: .85, ry: .2, jit: 1.2, exclude: (x, z) => Math.hypot(x + 9, z + 12) < 3 || Math.hypot(x - 7, z + 14) < 3 })); const sf = snowfall(c, 1400, [90, 40, 80], [0, 0, -20]);
    return t => { cam(c, t, [4, 12, 34], [0, 3, -20], 46, .1); F.upd(t); sf(t); popAt(c, 'FAR AWAY...', BLU, [0, 14, -20], .3, t, 0, 105); };
  },
  peng_one(c) {
    poleSet(c); const p = addP(c, 0, 0, 0, .1, .9); const bg = flock(c, scatter(120, -26, 26, -40, -8, 93, { s: .85 })); const sf = snowfall(c, 700, [30, 20, 30], [0, 0, 0]); const to = w(c, 'one', 0, c.I.dur * .6);
    return t => { cam(c, t, [1.0, 2.9, 7.6], [0, 2.3, 0], 42, .12); c.aperture = .0016;
      p.still(); p.waddle(t, .3); p.userData.head.rotation.x = -.15; if (t > to - .05) { p.talk(t, 1.3); p.flap(t, .5); } bg.upd(t); sf(t); popAt(c, 'ONE!', GRN, [0, 4.2, 0], to, t, 0, 150); };
  },
  // ---------------- L21 ----------------
  priya_pole(c) {
    poleSet(c, { pole: [-5, 0, -6] }); const P = [1.6, 0, 0]; const o = priya(c, ...P, -.25); const p = addP(c, -1.6, 0, .6, .6, .9); const pf = puffs(c, 1); const sf = snowfall(c, 800, [30, 20, 30], [0, 0, 0]); const bg = flock(c, scatter(90, -26, 26, -40, -10, 95, { s: .85 }));
    return t => { frame(c, t, [[P[0], P[2]], [-1.6, .6]], { az: .1, margin: 1.8, hy: 4.2, fy: .37, push: .07 });
      const s = popIn(t, .1) * KS; o.reset(); o.idle(t); o.scale.setScalar(s); o.setFace('shock'); coldPriya(o, t); pf(0, t, .08, [P[0], 3.2, P[2]], 2.2);
      p.still(); p.userData.head.rotation.y = .5; p.flap(t, .4 * clamp(1 - t)); bg.upd(t); sf(t); counter(c, '1 KID', .1, t); popAt(c, 'WHAT?!', RED, [P[0], 7.0, P[2]], .4, t, 0, 125); };
  },
  // ---------------- L22 ----------------
  peng_power(c) {
    poleSet(c, { pole: [-8, 0, -10] }); const P = [0, 0, 2]; const o = priya(c, ...P, 0); const pts = scatter(140, -22, 22, -30, -1, 97, { s: .8 }); const F = flock(c, pts); const sf = snowfall(c, 800, [40, 20, 40], [0, 0, -6]);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.1, margin: 3.0, hy: 4.0, fy: .35, push: .05 }); sf(t);
      F.upd(t, (d, p, i, t) => { const k = smooth(.1 + p.r * .6, .4 + p.r * .6, t); d.rotation.y = lerp(p.ry, Math.atan2(P[0] - p.x, P[2] - p.z), k); });
      o.reset(); o.idle(t); coldPriya(o, t); o.setFace('nervous'); o.userData.head.rotation.y = Math.sin(t * 2) * .4; popAt(c, 'THEY HAVE IT TOO', PNK, [0, 7.4, 2], .35, t, 0, 95); counter(c, '1 KID', -1, t); };
  },
  // ---------------- L23 ----------------
  counting(c) {
    poleSet(c, { pole: [-8, 0, -12] }); const P = [0, 0, 0]; const o = priya(c, ...P, .1); const p = addP(c, -2.8, 0, 2.2, .7, .9); const sf = snowfall(c, 800, [40, 20, 40], [0, 0, -4]);
    const spots = [[2.6, -2.0], [-2.6, -3.0], [3.0, -6.0], [-1.4, -5.5], [1.2, -8.0], [-3.0, -8.5], [3.0, -10.5], [-2.0, -11.5], [0.4, -12.5]];
    const ks = spots.map(([x, z], i) => [kid(c, 70 + i, x, 0, z, Math.atan2(-x, 12 - z) * .5), i]); const pf = puffs(c, 9); const step = (c.I.dur - .2) / 9;
    return t => { frame(c, t, [[P[0], P[2]], [-2.8, 2.2]], { az: .05, margin: 3.4, hy: 4.4, fy: .36, push: .05 }); sf(t);
      let n = 1; ks.forEach(([k, i]) => { const t0 = .15 + i * step; k.reset(); k.idle(t); k.scale.setScalar(popIn(t, t0) * KS); k.setFace('shock'); coldPriya(k, t); pf(i, t, t0, [k.position.x, 3, k.position.z], 2); if (t > t0) n++; });
      o.reset(); o.idle(t); o.setFace('shock'); o.userData.armL.rotation.z = -1.2; o.userData.armR.rotation.z = 1.2; p.still(); p.talk(t, 1); p.flap(t, .3);
      counter(c, n + ' KIDS', .15 + (n - 2) * step, t); popAt(c, String(Math.min(10, n)) + '!', GRN, [-2.8, 4.6, 2.2], .15, t, 0, 120); };
  },
  // ---------------- L24 ----------------
  priya_ask(c) {
    poleSet(c, { pole: [-7, 0, -10], sign: [7, 0, -12] }); const P = [0, 0, 0]; const o = priya(c, ...P, 0); const p = addP(c, -3.0, 0, -1.2, .6, .85); const bg = flock(c, scatter(100, -26, 26, -40, -6, 99, { s: .85 })); const sf = snowfall(c, 800, [30, 20, 30], [0, 0, 0]);
    return t => { frame(c, t, [[P[0], P[2]]], { az: 0, margin: 2.6, hy: 4.0, push: .1 });
      o.reset(); o.idle(t); o.userData.armR.rotation.z = .6; o.userData.armR.rotation.x = -.8; o.talk(t, 'smile'); p.waddle(t, .4); bg.upd(t); sf(t); popAt(c, '?', YEL, [P[0] + 1.8, 6.4, P[2]], .6, t, 0, 160); };
  },
};
