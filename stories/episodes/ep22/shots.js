// Episode 22: "The Jelly Queen" — everything Juno pokes turns into wobbly jelly, until the whole planet is a jelly in a giant's bowl.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
import { house as house1, car as car1 } from '/web/kit.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng } = K;

// ---------- cast ----------
const KS = .78;
const MK = {
  juno: () => K.person({ style: 'hoodie', top: '#ff4f9a', topDark: '#d6337a', pants: '#3b4cc0', hair: 'ponytail', hairColor: '#3a2212', bowColor: '#7dff7a', skin: K.SKIN.tan, lashes: true, shoes: '#ffffff', seed: .7 }),
  dad: () => K.person({ top: '#ffb300', pants: '#37474f', hair: 'default', hairColor: '#3a2212', skin: K.SKIN.tan, glasses: true, shoes: '#3e2723', seed: 1.4 }),
  plum: () => K.person({ style: 'suit', top: '#7b1fa2', pants: '#311b92', hair: 'gray', hairColor: '#d8d8d8', skin: K.SKIN.dark, glasses: true, tie: '#ffeb3b', shoes: '#212121', seed: 2.3 }),
  giant: () => K.person({ style: 'hoodie', top: '#00bfa5', topDark: '#00897b', pants: '#37474f', hair: 'spiky', hairColor: '#ff7043', skin: K.SKIN.light, shoes: '#ffffff', seed: 4.2 }),
};

// ---------- helpers ----------
const YEL = '#ffd84a', GRN = '#7dff7a', RED = '#ff8a80', BLU = '#8fd8ff', ORG = '#ffb74d', PNK = '#ff9ad5', PUR = '#d1b3ff';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
function whiteSole(p) { p.traverse(m => { if (m.isMesh && m.material?.color && m.material.color.getHexString() === '3a3a3a' && Math.abs(m.position.y + 1.98) < .01) { m.material = m.material.clone(); m.material.color.set('#f2f2f2'); } }); return p; }
function fingerOn(p) { const a = p.userData.armR; const sk = a.children[1].material; const f = cyl(.15, .17, .62, sk, 12); f.position.set(0, -2.2, .18); f.castShadow = true; f.visible = false; a.add(f); p.userData.finger = f; const tip = new THREE.Object3D(); tip.position.set(0, -2.55, .18); a.add(tip); p.userData.tip = tip; return p; }
const juno = (c, x, y, z, ry = 0) => add(c, fingerOn(whiteSole(MK.juno())), x, y, z, ry, KS);
const dad = (c, x, y, z, ry = 0) => add(c, MK.dad(), x, y, z, ry, 1.0);
const plum = (c, x, y, z, ry = 0) => add(c, MK.plum(), x, y, z, ry, 1.0);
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
function sitDown(p, s, y = 0) { p.sit(); p.position.y = y - 1.52 * s; }
const shadowAll = g => { g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return g; };
function sparks(c, seed = 1, color = '#fff3a0', n = 44) { const sp = K.sparkles(n, color, seed); sp.visible = false; c.scene.add(sp);
  return (t, t0, pos, spread = 4) => { const a = t - t0; if (a < 0 || a > 1.0) { sp.visible = false; return; } sp.visible = true; sp.position.set(...pos); sp.burst(a + .03, spread); }; }
const V = new THREE.Vector3();
const tipPos = p => { p.updateMatrixWorld(true); p.userData.tip.getWorldPosition(V); return [V.x, V.y, V.z]; };
// poke pose: arm swings forward, jabs at tp, stays out
function poke(p, t, tp, o = {}) { const u = p.userData; u.finger.visible = true; const reach = smooth(tp - .35, tp - .05, t); const jab = t > tp - .05 ? Math.exp(-(t - tp) * 9) * Math.max(0, Math.sin((t - tp + .05) * 20)) : 0;
  u.armR.rotation.x = -(o.up ?? 1.5) * reach - .12 * jab; u.armR.rotation.z = .08; u.torso.rotation.x = (o.lean ?? .06) * reach + .05 * jab; u.armL.rotation.z = -.25 * reach; }
function tipTo(o, tx, tz, up = 1.5, lean = .06) { o.reset(); o.userData.armR.rotation.x = -up; o.userData.armR.rotation.z = .08; o.userData.torso.rotation.x = lean; const p = tipPos(o); o.position.x += tx - p[0]; o.position.z += tz - p[2]; o.reset(); o.updateMatrixWorld(true); }
// ---------- jelly ----------
const JM = new Map();
function jellyMat(col, o = {}) { const op = o.op ?? 1; const key = col + '|' + op + '|' + (o.map ? o.map.uuid : '') + (o.glow ?? ''); if (!o.fresh && JM.has(key)) return JM.get(key);
  const m = new THREE.MeshPhysicalMaterial({ color: col, map: o.map || null, roughness: .08, metalness: 0, clearcoat: 1, clearcoatRoughness: .03, emissive: new THREE.Color(col), emissiveIntensity: o.glow ?? .07, envMapIntensity: 1.4, transparent: op < 1, opacity: op, depthWrite: op >= 1, side: o.side ?? THREE.FrontSide });
  if (!o.fresh) JM.set(key, m); return m; }
const HSL = {};
function jellyCol(col) { const c = new THREE.Color(col); c.getHSL(HSL); if (HSL.s < .12) { return '#5fd3ff'; } c.setHSL(HSL.h, Math.min(1, HSL.s * 1.2 + .12), clamp(HSL.l, .38, .66)); return '#' + c.getHexString(); }
// swap every plain mesh under root to jelly (keeps sign textures); returns set(on)
function jellify(root, o = {}) { const list = []; root.traverse(m => { if (!m.isMesh || m.isInstancedMesh || Array.isArray(m.material) || !m.material?.color) return; if (m.material.transparent && m.material.map) return; if (o.skip && o.skip(m)) return;
    const col = o.col || jellyCol('#' + m.material.color.getHexString()); list.push([m, m.material, jellyMat(col, { op: o.op, map: o.keepMap ? m.material.map : null, glow: o.glow, side: o.side })]); });
  let st = null; return on => { if (on === st) return; st = on; list.forEach(([m, a, b]) => { m.material = on ? b : a; }); }; }
// jelly wobble: squash/stretch around the base, big ring-down then a lazy jiggle that never stops
function wob(o, t, t0, amp = .22, hold = .04, f = 13) { const s0 = o.userData.s0 || (o.userData.s0 = o.scale.clone()); if (t < t0) { o.scale.copy(s0); return 0; } const a = t - t0;
  const k = amp * Math.sin(a * f) * Math.exp(-a * 2.3) + hold * Math.sin(a * 7.1 + o.id); o.scale.set(s0.x * (1 - k * .55), s0.y * (1 + k), s0.z * (1 - k * .55)); return k; }
// pink ripple rings (camera-facing or flat on the ground)
function ripple(c, col = '#ffd1ea', flat = false) { const g = new THREE.Group(); const rm = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide });
  const rs = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, flat ? .05 : .07, 10, 72), rm.clone()); if (flat) r.rotation.x = Math.PI / 2; g.add(r); return r; }); g.visible = false; c.scene.add(g);
  return (t, t0, pos, size = 4) => { const a = t - t0; if (a < 0 || a > .95) { g.visible = false; return; } g.visible = true; g.position.set(...pos); if (!flat) g.quaternion.copy(c.camera.quaternion);
    rs.forEach((r, i) => { const k = clamp((a - i * .13) / .62); r.scale.setScalar(.2 + size * Math.pow(k, .6)); r.material.opacity = .9 * (1 - k); r.visible = k > 0 && k < 1; }); }; }
// tiny bubbles suspended inside a jelly block
function bubbles(parent, wdt, h, d, n = 18, seed = 1) { const r = rng(seed); const bm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .05, transparent: true, opacity: .55, emissive: '#ffffff', emissiveIntensity: .25 });
  for (let i = 0; i < n; i++) { const b = sphere(.05 + r() * .1, bm, 8); b.position.set((r() - .5) * wdt * .8, .1 * h + r() * h * .8, (r() - .5) * d * .8); parent.add(b); } }
// ---------- props ----------
function plate() { const p = cyl(1.3, 1.1, .12, mat('#4fc3f7', { rough: .25 }), 32); p.castShadow = true; p.receiveShadow = true; return p; }
function toast() { const g = new THREE.Group(); const crust = box(1.5, .42, 1.5, mat('#b86b2c', { rough: .7 }), .22); crust.position.y = .21; g.add(crust); const top = box(1.3, .06, 1.3, mat('#f2c27a', { rough: .8 }), .04); top.position.y = .44; g.add(top);
  const but = box(.5, .12, .4, mat('#fff176', { rough: .35 }), .05); but.position.set(.1, .5, -.1); but.rotation.y = .4; g.add(but); return shadowAll(g); }
function jellyCube(col, wdt = 1.5, h = 1.0, d = 1.5, op = .8) { const g = new THREE.Group(); const b = box(wdt, h, d, jellyMat(col, { op, fresh: true, glow: .1 }), Math.min(wdt, h, d) * .22); b.position.y = h / 2; g.add(b); bubbles(g, wdt, h, d, 14, wdt * 7); return g; }
function egg() { const g = new THREE.Group(); const wh = sphere(.75, mat('#ffffff', { rough: .35 }), 20); wh.scale.set(1.2, .16, 1); g.add(wh); const yk = sphere(.3, mat('#ffb300', { rough: .2 }), 16); yk.scale.y = .6; yk.position.set(.1, .1, .05); g.add(yk); return shadowAll(g); }
function chair(col = '#ff7043', big = 1) { const g = new THREE.Group(); const m = mat(col, { rough: .45 }); const st = box(2.4 * big, .4, 2.4 * big, m, .12); st.position.y = 2.2; g.add(st); const bk = box(2.4 * big, 3.0 * big, .35, m, .12); bk.position.set(0, 2.2 + 1.5 * big, -1.1 * big); g.add(bk);
  for (const [x, z] of [[-.95, -.95], [.95, -.95], [-.95, .95], [.95, .95]]) { const l = box(.24, 2.1, .24, mat('#5d4037')); l.position.set(x * big, 1.05, z * big); g.add(l); } return shadowAll(g); }
function schoolBus() { const g = new THREE.Group(); const Y = mat('#ffc21a', { rough: .35 }), B = mat('#1c1c22', { rough: .5 }), G = mat('#9fd9ff', { rough: .05, metal: .2 });
  const body = box(5.2, 4.4, 17, Y, .55); body.position.set(0, 3.4, -1); g.add(body); const hood = box(4.8, 2.4, 3.2, Y, .45); hood.position.set(0, 2.4, 8.9); g.add(hood);
  for (const y of [2.3, 3.6]) { const s = box(5.3, .22, 17.05, B); s.position.set(0, y, -1); g.add(s); }
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) { const wd = box(.12, 1.6, 2.0, G, .05); wd.position.set(sx * 2.62, 4.55, -8 + i * 2.55); g.add(wd); }
  const ws = box(4.4, 1.9, .12, G, .05); ws.position.set(0, 4.5, 7.52); g.add(ws); const bump = box(5.2, .6, .5, B, .15); bump.position.set(0, 1.3, 10.6); g.add(bump);
  for (const sx of [-1.7, 1.7]) { const hl = cyl(.38, .38, .2, mat('#ffffff', { emissive: '#fff8d0', ei: .8 }), 16); hl.rotation.x = Math.PI / 2; hl.position.set(sx, 2.6, 10.55); g.add(hl); }
  for (const [x, z] of [[-2.5, 6.8], [2.5, 6.8], [-2.5, -6.5], [2.5, -6.5]]) { const wh = cyl(1.15, 1.15, .7, B, 24); wh.rotation.z = Math.PI / 2; wh.position.set(x, 1.15, z); g.add(wh); const hub = cyl(.5, .5, .74, mat('#cfd8dc', { metal: .7, rough: .3 }), 16); hub.rotation.z = Math.PI / 2; hub.position.copy(wh.position); g.add(hub); }
  for (const sx of [-1, 1]) { const sg = K.sign('SCHOOL BUS', 7.5, 1.0, { bg: '#ffc21a', color: '#1c1c22', size: 120 }); sg.position.set(sx * 2.64, 5.95, -1); sg.rotation.y = sx * Math.PI / 2; g.add(sg); }
  const stop = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, .1, 8), mat('#e53935', { rough: .4 })); stop.rotation.z = Math.PI / 2; stop.position.set(-2.75, 4.0, 5.6); g.add(stop);
  return shadowAll(g); }
function fridgeBox(s) { return null; }
function crown(col = '#ffd84a') { const g = new THREE.Group(); const m = jellyMat(col, { op: .85, glow: .35 }); const band = cyl(.82, .78, .55, m, 28); g.add(band);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; const sp = new THREE.Mesh(new THREE.ConeGeometry(.2, .6, 10), m); sp.position.set(Math.cos(a) * .72, .52, Math.sin(a) * .72); g.add(sp); const gm = sphere(.12, jellyMat(['#ff4f9a', '#7dff7a', '#5fd3ff'][i % 3], { glow: .4 }), 10); gm.position.set(Math.cos(a) * .82, .05, Math.sin(a) * .82); g.add(gm); } return g; }
function bill() { const b = K.sign('$1', 1.6, .8, { bg: '#81c784', color: '#1b5e20', size: 140, border: '#2e7d32' }); b.material.side = THREE.DoubleSide; return b; }
function scarf(p, col = '#e53935') { const m = mat(col, { rough: .8 }); const s = box(1.6, .42, 1.2, m, .15); s.position.set(0, 2.05, 0); p.userData.torso.add(s); const tail = box(.45, 1.2, .16, m, .08); tail.position.set(.45, 1.5, .62); tail.rotation.z = .12; p.userData.torso.add(tail);
  const hat = new THREE.Group(); const hb = cyl(.82, .86, .9, mat('#3b4cc0', { rough: .85 }), 20); hb.position.y = 1.75; hat.add(hb); const pom = sphere(.32, mat('#ffffff', { rough: 1 }), 12); pom.position.y = 2.35; hat.add(pom); p.userData.head.add(hat); shadowAll(hat); }
// ---------- kitchen (low table so a kid can reach) ----------
const TOPY = 2.24;
function kitchenLow(c) { const r = S.kitchen(c); r.table.scale.y = .6; c.scene.children.forEach(o => { if (o.isMesh && o !== r.table && o.position.y > 3.6 && o.position.y < 5.2 && Math.hypot(o.position.x, o.position.z - 1) < 3.2) o.visible = false; });
  const ceil = box(30, .4, 24, mat('#fffaf0', { rough: .9 })); ceil.position.set(0, 13.2, 0); ceil.castShadow = false; c.scene.add(ceil);
  const lampC = cyl(1.6, 1.2, .5, mat('#ffffff', { emissive: '#fff3c0', ei: .6 }), 24); lampC.position.set(0, 12.75, 1); c.scene.add(lampC);
  const tiles = new THREE.Mesh(new THREE.PlaneGeometry(22, 3.2), new THREE.MeshStandardMaterial({ map: K.tileTex('#ffe0ec', '#ffffff', 16), roughness: .3 })); tiles.position.set(-2, 6.0, -11.7); c.scene.add(tiles);
  const P = [[-1.8, 0], [1.8, -.6]].map(([x, z]) => { const p = plate(); p.position.set(x, TOPY + .06, z + 1); c.scene.add(p); return p; });
  const jug = cyl(.5, .55, 1.6, mat('#ffffff', { rough: .2 }), 20); jug.position.set(.2, TOPY + .8, -.9); c.scene.add(jug);
  return { ...r, plates: P, jug }; }
// ---------- town ----------
function townBits(c) { const R = S.town(c); const H = [], T = [], C = [], grass = []; R.g.children.forEach(o => { const ax = Math.abs(o.position.x); if (o.isInstancedMesh || o.type === 'Points') grass.push(o); else if (Math.abs(ax - 28) < .2) H.push(o); else if (Math.abs(ax - 15.5) < .2) T.push(o); else if (Math.abs(ax - 5.5) < .2) C.push(o); });
  R.g.traverse(o => { if (o.isInstancedMesh) grass.push(o); }); return { ...R, H, T, C, grass }; }
function clearTrees(c, x0, x1, z0, z1) { c.scene.children.forEach(o => { if (o.isGroup && o.position.x > x0 && o.position.x < x1 && o.position.z > z0 && o.position.z < z1 && o.position.y === 0 && !(Math.abs(o.position.z + 32) < .1)) o.visible = false; }); }
const V2 = new THREE.Vector3();
function townJelly(R) { R.g.updateMatrixWorld(true); return jellify(R.g, { keepMap: true, glow: .05, skip: m => { m.getWorldPosition(V2); return Math.hypot(V2.x, V2.z) > 240 || (m.geometry.parameters?.width >= 1000); } }); }
function roadWaves(R) { const roads = [], lines = []; R.g.children.forEach(o => { const p = o.geometry?.parameters; if (!p) return; if (p.width === 16 && p.height === 600) roads.push(o); else if (p.width === .4 && p.height === 4.5) lines.push(o); });
  const geo = new THREE.PlaneGeometry(16, 600, 10, 400); roads.forEach(o => { o.geometry = geo; o.material = jellyMat('#2fb8ff', { glow: .05 }); o.position.y = .3; }); lines.forEach(o => o.visible = false); const pa = geo.attributes.position, base = pa.array.slice();
  return t => { for (let i = 0; i < pa.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; pa.array[i * 3 + 2] = Math.sin(y * .22 + t * 7) * .32 + Math.sin(x * .5 + y * .05 - t * 4) * .12; } pa.needsUpdate = true; geo.computeVertexNormals(); }; }
// ---------- space ----------
function earthTex() { return K.canvasTex(2048, 1024, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1b5fc4'); gr.addColorStop(.5, '#2a86e8'); gr.addColorStop(1, '#1b5fc4'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
  const r = rng(21); const blob = (cx, cy, s, col) => { x.fillStyle = col; x.beginPath(); const n = 22; for (let k = 0; k <= n; k++) { const a = k / n * 6.28, rr = s * (.7 + .5 * Math.sin(a * 3 + cx) * .5 + r() * .35); x.lineTo(cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr); } x.fill(); };
  const lands = [[300, 330, 150], [470, 560, 120], [860, 300, 170], [980, 520, 150], [1180, 380, 120], [1500, 300, 190], [1640, 520, 120], [1420, 690, 100], [700, 760, 90], [1850, 420, 80]];
  lands.forEach(([cx, cy, s]) => { blob(cx, cy, s * 1.08, '#e8d38c'); blob(cx, cy, s, '#3fae4a'); for (let i = 0; i < 4; i++) blob(cx + (r() - .5) * s, cy + (r() - .5) * s * .6, s * .32, i % 2 ? '#2f8f3c' : '#5cc65a'); });
  x.fillStyle = '#f4fbff'; x.fillRect(0, 0, W, 60); x.fillRect(0, H - 70, W, 70); }); }
let ETEX = null;
function earth(c, R, pos, jelly = 0) { const g = new THREE.Group(); ETEX = ETEX || earthTex(); const e = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshStandardMaterial({ map: ETEX, roughness: .55, metalness: 0 })); g.add(e);
  const jm = jellyMat('#ff3f9e', { op: .6, fresh: true, glow: .05 }); const j = new THREE.Mesh(new THREE.SphereGeometry(R * 1.03, 96, 64, 0, Math.PI * 2, 0, Math.PI), jm); j.visible = jelly > 0; g.add(j);
  const at = new THREE.Mesh(new THREE.SphereGeometry(R * 1.08, 64, 48), new THREE.MeshBasicMaterial({ color: '#ff9ad5', transparent: true, opacity: .2, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })); g.add(at);
  g.position.set(...pos); c.scene.add(g); g.userData = { e, j, R, jm,
    spread(k) { j.visible = k > .001; if (!j.visible) return; j.geometry.dispose(); j.geometry = new THREE.SphereGeometry(R * 1.03, 96, 64, 0, Math.PI * 2, 0, Math.PI * Math.min(1, k)); } };
  return g; }
function spaceSet(c, o = {}) { const { scene } = c; scene.background = new THREE.Color('#03040c'); scene.fog = null;
  const r = rng(o.seed || 5), pos = [], col = []; for (let i = 0; i < 4500; i++) { const th = r() * 6.28, ph = Math.acos(2 * r() - 1); pos.push(Math.sin(ph) * Math.cos(th) * 850, Math.cos(ph) * 850, Math.sin(ph) * Math.sin(th) * 850); const b = .6 + r() * .4; col.push(b, b, b * (.9 + r() * .1)); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false })));
  const hemi = new THREE.HemisphereLight('#bcd8ff', '#2a3a6a', .45); scene.add(hemi); const sun = new THREE.DirectionalLight('#fff4e0', 2.3); sun.position.set(60, 50, 80); sun.target.position.set(0, 0, 0); sun.castShadow = true; K.setShadow(sun, 20); scene.add(sun, sun.target);
  const neb = new THREE.Mesh(new THREE.PlaneGeometry(900, 500), new THREE.MeshBasicMaterial({ map: K.canvasTex(512, 256, (x, W, H) => { for (let i = 0; i < 6; i++) { const g = x.createRadialGradient(80 + i * 70, 128 + Math.sin(i) * 40, 0, 80 + i * 70, 128, 120); g.addColorStop(0, i % 2 ? 'rgba(255,90,200,.35)' : 'rgba(80,160,255,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); } }), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  neb.position.set(0, 260, -700); scene.add(neb); c.autoExposure = false; c.fx.renderer.toneMappingExposure = .85; c.relight = false; return { sun }; }
function floatPose(p, t, a = 1, seed = 0, face = 'shock') { const u = p.userData; p.reset();
  u.armL.rotation.z = -(.4 + 1.8 * a) - Math.sin(t * 5 + seed) * .35 * a; u.armR.rotation.z = (.4 + 1.8 * a) + Math.sin(t * 5.3 + seed) * .35 * a;
  u.legL.rotation.x = Math.sin(t * 4 + seed) * .55 * a; u.legR.rotation.x = -Math.sin(t * 4 + seed) * .55 * a; u.torso.rotation.z = Math.sin(t * 1.3 + seed) * .12 * a; if (face) p.setFace(face); }
function puffCloud(s = 1, seed = 1) { const g = new THREE.Group(); const m = mat('#ffffff', { rough: 1, emissive: '#ffffff', ei: .25 }); const r = rng(seed); for (let i = 0; i < 6; i++) { const sp = sphere(2.4 + r() * 1.6, m, 18); sp.position.set((i - 2.5) * 2.6, r() * 1.4, (r() - .5) * 2.4); sp.scale.y = .72; g.add(sp); } g.scale.setScalar(s); return g; }
function skySet(c, o = {}) { const { scene } = c; scene.add(K.skyDome(o.top || '#2f8fff', o.mid || '#8fd0ff', o.bot || '#e8f6ff', { clouds: 20 })); return K.dayLook(scene, { focus: [0, 0, 0], shadow: 40, near: 200, far: 900, hemi: 1.0 }); }
// glass dessert bowl (lathe), opening up
function glassBowl(R) { const pts = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * .5; pts.push(new THREE.Vector2(Math.sin(a) * R * 1.15 + .01, -Math.cos(a) * R * .85)); } pts.push(new THREE.Vector2(R * 1.2, .02 * R));
  const g = new THREE.Group(); const gm = new THREE.MeshPhysicalMaterial({ color: '#e8f8ff', roughness: .03, metalness: 0, clearcoat: 1, transparent: true, opacity: .26, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 2 });
  const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 96), gm); g.add(b); const rim = new THREE.Mesh(new THREE.TorusGeometry(R * 1.2, R * .025, 12, 120), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .05, clearcoat: 1, transparent: true, opacity: .6, envMapIntensity: 2 })); rim.rotation.x = Math.PI / 2; rim.position.y = .02 * R; g.add(rim);
  const foot = cyl(R * .4, R * .5, R * .12, gm, 48); foot.position.y = -R * .9; g.add(foot); return g; }
function spoonMesh(s = 1) { const g = new THREE.Group(); const m = mat('#dfe6ee', { metal: .95, rough: .12, env: 1.6 }); const bowl = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#dfe6ee', metalness: .95, roughness: .12, side: THREE.DoubleSide, envMapIntensity: 1.6 }));
  bowl.scale.set(1, .35, 1.4); g.add(bowl); const h = box(.32, .14, 6, m, .06); h.position.set(0, .25, 4.2); h.rotation.x = -.12; g.add(h); const end = cyl(.45, .45, .14, m, 24); end.position.set(0, .6, 7.2); g.add(end); g.scale.setScalar(s); return g; }
// snowy yard
function snowYard(c) { const { scene } = c; scene.add(K.skyDome('#8fb8e8', '#cfe2f7', '#f1f6fc', { clouds: 8 })); const L = K.dayLook(scene, { focus: [0, 0, -6], shadow: 42, sun: 2.0, sunColor: '#fff3e6', sky: '#e6f0ff', gnd: '#d8e4f0', fog: '#dfe9f5' });
  const gr = K.ground(1400, '#f4f8fc'); gr.material = mat('#f7fbff', { rough: .85 }); scene.add(gr);
  const hs = house1({ color: '#ffd6a5', roof: '#f2f6fb', door: '#e53935', w: 16, h: 8, trim: '#ffffff' }); hs.position.set(0, 0, -22); scene.add(shadowAll(hs)); hs.userData.windows?.forEach(wd => { wd.material.emissiveIntensity = .6; });
  for (const [x, z, s] of [[-14, -12, 1.2], [15, -10, 1.4], [-20, 2, 1.0], [21, 4, 1.1], [-9, -26, 1.3]]) { const t = new THREE.Group(); for (let i = 0; i < 3; i++) { const cn = new THREE.Mesh(new THREE.ConeGeometry(3.4 - i * .9, 3.6, 14), mat('#2e7d4f', { rough: .8 })); cn.position.y = 3 + i * 2.2; t.add(cn); const sn = new THREE.Mesh(new THREE.ConeGeometry(2.6 - i * .8, 1.2, 14), mat('#ffffff', { rough: .9 })); sn.position.y = 4.4 + i * 2.2; t.add(sn); } const tr = cyl(.5, .6, 2, mat('#6d4c41')); tr.position.y = 1; t.add(tr); t.position.set(x, 0, z); t.scale.setScalar(s); scene.add(shadowAll(t)); }
  for (let i = 0; i < 14; i++) { const r = rng(i + 40); const d = sphere(1.5 + r() * 2, mat('#ffffff', { rough: .9 }), 16); d.scale.y = .35; d.position.set((r() - .5) * 50, 0, -30 + r() * 40); scene.add(d); }
  const sm = new THREE.Group(); [[1.5, 1.4], [1.1, 3.6], [.8, 5.3]].forEach(([r, y]) => { const b = sphere(r, mat('#ffffff', { rough: .8 }), 20); b.position.y = y; sm.add(b); }); const nose = new THREE.Mesh(new THREE.ConeGeometry(.16, .8, 10), mat('#ff7a1a')); nose.rotation.x = Math.PI / 2; nose.position.set(0, 5.3, .9); sm.add(nose);
  for (const sx of [-.28, .28]) { const e = sphere(.1, mat('#111'), 8); e.position.set(sx, 5.55, .72); sm.add(e); } sm.position.set(-7, 0, -8); sm.rotation.y = .4; scene.add(shadowAll(sm));
  const N = 2600, pos = new Float32Array(N * 3), r = rng(9); for (let i = 0; i < N; i++) { pos[i * 3] = (r() - .5) * 60; pos[i * 3 + 1] = r() * 30; pos[i * 3 + 2] = -30 + r() * 48; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const snow = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffffff', size: .16, transparent: true, opacity: .95 })); scene.add(snow);
  const base = pos.slice(); return { L, fall(t) { for (let i = 0; i < N; i++) { pos[i * 3 + 1] = ((base[i * 3 + 1] - t * 2.2) % 30 + 30) % 30; pos[i * 3] = base[i * 3] + Math.sin(t + i) * .4; } geo.attributes.position.needsUpdate = true; } }; }

export const SHOTS = {
  // ---------------- L0 ----------------
  hook_poke(c) {
    S.schoolyard(c); const school = c.scene.children.find(x => x.isGroup && Math.abs(x.position.z + 32) < .1 && Math.abs(x.position.x - 4) < .1); clearTrees(c, -45, -20, -45, -10);
    const o = juno(c, -33, 0, -29, 1.12); tipTo(o, -31.05, -27.4); const P = [o.position.x, 0, o.position.z];
    const J = jellify(school, { keepMap: true, col: '#ff4fa8', glow: .06 }); const rp = ripple(c, '#ffd1ea'); const tp = .3;
    return t => { frame(c, t, [[P[0], P[2]], [-31, -27]], { az: -.15, margin: 2.6, hy: 5.4, fy: .35, push: .08, shake: t > tp ? .3 * clamp(1 - (t - tp) * 1.6) : 0 });
      o.reset(); o.idle(t); poke(o, t, tp); o.setFace(t > tp + .15 ? 'shock' : 'determined'); J(t > tp); const k = wob(school, t, tp, .2, .05, 10); school.rotation.z = k * .1;
      if (t > tp - .05) rp(t, tp, tipPos(o), 4.5); popAt(c, 'BOING!', PNK, [-31, 12, -30], tp + .05, t, 0, 140); };
  },

  hook_wave(c) {
    const R = townBits(c); const t0 = .05; const items = [...R.H, ...R.T, ...R.C].map(o => [o, jellify(o, { keepMap: true }), t0 + clamp((30 - o.position.z) / 240, 0, 1) * .9]);
    return t => { c.wide = true; cam(c, t, [0, 17, 52], [0, 4, -30], 52, .1, .06);
      items.forEach(([o, J, tj]) => { J(t > tj); wob(o, t, tj, .2, .035, 10 + (o.id % 5)); }); popAt(c, 'WOBBLE!', GRN, [0, 16, -10], .2, t, 0, 130); };
  },
  // ---------------- L1 ----------------
  juno_intro(c) {
    S.homeYard(c); const P = [0, 0, -6]; const o = juno(c, ...P, .1); const gn = jellyCube('#ff4f9a', 1.4, 1.4, 1.4, .82); gn.position.set(3.4, 0, -4.8); c.scene.add(gn);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .12, margin: 2.6, hy: 3.9 }); o.reset(); o.idle(t); o.wave(t, 'L'); o.blinkAt(t, 'happy'); wob(gn, t, 0, .06, .05, 8); popAt(c, 'JUNO', PNK, [P[0], 6.2, P[2]], .3, t, 0, 140); };
  },
  poke_lamp(c) {
    S.bedroom(c); const P = [4.2, 0, 3.2]; const ry = -.55; const o = juno(c, ...P, ry); o.reset(); o.userData.armR.rotation.x = -1.5; const tp0 = tipPos(o);
    const fx = Math.sin(ry), fz = Math.cos(ry); const tw = new THREE.Group(); const cols = ['#ef5350', '#42a5f5', '#66bb6a', '#ffca28', '#ab47bc', '#26c6da'];
    const blocks = cols.map((cc, i) => { const b = box(1.05, 1.05, 1.05, mat(cc, { rough: .5 }), .16); b.position.set((i % 2) * .12, .53 + i * 1.05, 0); b.rotation.y = i * .3; tw.add(b); return b; }); tw.position.set(tp0[0] + fx * .55, 0, tp0[2] + fz * .55); c.scene.add(shadowAll(tw));
    const J = jellify(tw, { op: .86 }); const tp = w(c, 'poke', 0, .2) + .12; const rp = ripple(c);
    return t => { frame(c, t, [[P[0], P[2]], [tw.position.x, tw.position.z]], { az: ry - 1.3, margin: 1.7, hy: 4.0 });
      o.reset(); o.idle(t); poke(o, t, tp); o.setFace(t > tp + .1 ? 'happy' : 'smug'); J(t > tp); const k = wob(tw, t, tp, .3, .05, 11); tw.rotation.z = k * .6;
      if (t > tp - .05) rp(t, tp, tipPos(o), 3); popAt(c, 'JIGGLE!', YEL, [tw.position.x, 7.6, tw.position.z], tp + .05, t, 0, 120); };
  },
  // ---------------- L2 ----------------
  break_poke(c) {
    const R = kitchenLow(c); const o = juno(c, -.9, 0, 6.6, Math.PI + .25); tipTo(o, -.2, 4.6, 1.3, .12); const P = [o.position.x, 0, o.position.z]; const TP = [-.35, 4.0]; const tst = toast(); tst.position.set(TP[0], TOPY + .12, TP[1]); c.scene.add(tst); const pl = plate(); pl.position.set(TP[0], TOPY + .06, TP[1]); c.scene.add(pl);
    const tp = w(c, 'poked', 0, .5);
    return t => { frame(c, t, [[P[0], P[2]], TP], { az: Math.PI - .35, margin: 1.9, hy: 4.0, minD: 10.5 });
      o.reset(); o.idle(t); poke(o, t, tp, { up: 1.3, lean: .12 }); o.setFace(t > tp ? 'smug' : 'smile'); popAt(c, 'POKE', PNK, [TP[0], 5.0, TP[1]], tp, t, 0, 110); };
  },
  toast_jelly(c) {
    const R = kitchenLow(c); const o = juno(c, -.9, 0, 6.6, Math.PI + .25); tipTo(o, -.2, 4.6, 1.3, .12); const TP = [-.35, 4.0]; const pl = plate(); pl.position.set(TP[0], TOPY + .06, TP[1]); c.scene.add(pl);
    const tst = toast(); tst.position.set(TP[0], TOPY + .12, TP[1]); c.scene.add(tst); const jc = jellyCube('#ff2a55', 1.5, .95, 1.5, .78); jc.position.copy(tst.position); c.scene.add(jc); const tj = .12; const rp = ripple(c, '#ff9ab8'); const sp = sparks(c, 3, '#ffd6e6', 30);
    return t => { c.closeup = false; cam(c, t, [2.2, 4.6, -.6], [TP[0], 2.9, TP[1]], 40, .2); o.reset(); o.idle(t); o.userData.finger.visible = true; o.userData.armR.rotation.x = -1.3; o.userData.armR.rotation.z = .08; o.userData.torso.rotation.x = .12; o.setFace('happy');
      tst.visible = t < tj; jc.visible = t >= tj; wob(jc, t, tj, .45, .08, 14); rp(t, tj, [TP[0], TOPY + 1, TP[1]], 2.2); sp(t, tj, [TP[0], TOPY + 1.2, TP[1]], 2); popAt(c, 'WOBBLE WOBBLE', PNK, [TP[0], 6.0, TP[1]], .3, t, 0, 96); };
  },
  // ---------------- L3 ----------------
  table_poke(c) {
    const R = kitchenLow(c); const o = juno(c, 2.0, 0, 5.8, Math.PI - .35); tipTo(o, 1.25, 4.6, 1.15, .22); const P = [o.position.x, 0, o.position.z]; const d = dad(c, -3.6, 0, -2.6, 1.1); const E = R.plates.map(p => { const e = egg(); e.position.set(p.position.x, TOPY + .22, p.position.z); c.scene.add(e); return e; });
    const J = jellify(R.table, { col: '#3ee6a0', op: .82 }); const tp = w(c, 'poked', 0, .4); const rp = ripple(c, '#b9ffe0');
    return t => { cam(c, t, [8.5, 5.8, -6.0], [2.4, 3.7, 5.6], 46, .06);
      o.reset(); o.idle(t); poke(o, t, tp, { up: 1.2, lean: .22 }); o.setFace(t > tp ? 'happy' : 'determined'); J(t > tp); const k = wob(R.table, t, tp, .28, .04, 12);
      [...R.plates, ...E, R.jug].forEach((q, i) => { q.userData.y0 ??= q.position.y; q.position.y = q.userData.y0 + k * 3.2; });
      d.reset(); d.idle(t); d.userData.armR.rotation.x = -1.0; d.setFace(t > tp + .2 ? 'shock' : 'talkA'); if (t > tp) rp(t, tp, tipPos(o), 2.0); popAt(c, 'SPLOOSH!', GRN, [0, 6.8, 1], tp + .05, t, 0, 120); };
  },
  eggs_bounce(c) {
    const R = kitchenLow(c); const J = jellify(R.table, { col: '#3ee6a0', op: .82 }); J(true); const d = dad(c, -3.0, 0, -3.2, .55);
    const E = [[-1.8, 1], [1.8, .4]].map(([x, z], i) => { const e = egg(); e.scale.setScalar(1.3); e.userData.p = [x, z, i]; c.scene.add(e); return e; }); const P2 = R.plates.map((p, i) => { p.userData.p = [p.position.x, p.position.z, i + 2]; return p; });
    const sp = sparks(c, 5, '#fff3b0'); const tl = .75;
    return t => { cam(c, t, [4.0, 5.6, 19.0], [-1.6, 5.0, -2.5], 50, .03); wob(R.table, t, -.6, .25, .05, 12);
      [...E, ...P2].forEach(q => { const [x, z, i] = q.userData.p; const k = smooth(0, tl + i * .05, t); const yy = lerp(TOPY + .3, 12.75 - (i > 1 ? .1 : .2), k * k * (3 - 2 * k)); q.position.set(x * (1 - k * .3), yy, z - k * 1.2); q.rotation.x = (i > 1 ? Math.PI : Math.PI) * k; });
      d.reset(); d.idle(t); d.userData.head.rotation.x = -.55 * smooth(.2, .8, t); d.setFace(t > .35 ? 'shock' : 'talkA'); d.userData.armL.rotation.z = -1.2 * smooth(.3, .7, t); d.userData.armR.rotation.z = 1.2 * smooth(.3, .7, t);
      sp(t, tl, [0, 12.4, 0], 4); popAt(c, 'SPLAT!', YEL, [0, 11.2, 0], tl, t, 0, 130); };
  },
  // ---------------- L4 ----------------
  bus_poke(c) {
    const R = townBits(c); const bs = schoolBus(); bs.position.set(-5.2, 0, -2); c.scene.add(bs); const o = juno(c, -10.6, .35, 3.8, Math.PI / 2 - .5); tipTo(o, -7.9, 4.6); const P = [o.position.x, .35, o.position.z];
    const sg = K.sign('BUS STOP', 2.8, 1.0, { bg: '#1e88e5', color: '#ffffff', size: 120 }); sg.position.set(-11.6, 6.8, .8); c.scene.add(sg); const pole = cyl(.1, .1, 6.8, mat('#b0bec5', { metal: .6 }), 8); pole.position.set(-11.6, 3.4, .75); c.scene.add(pole);
    const bp = box(1.4, 1.6, .7, mat('#7c4dff', { rough: .6 }), .25); bp.position.set(0, 1.1, -.85); o.userData.torso.add(bp); const tp = w(c, 'poked', 0, .9);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .15, margin: 3.2, hy: 4.6, fy: .36 }); o.reset(); o.idle(t); poke(o, t, tp); o.setFace(t > tp ? 'smug' : 'determined'); popAt(c, 'POKE!', PNK, [-7, 6.6, 3], tp, t, 0, 120); };
  },
  // ---------------- L5 ----------------
  bus_jelly(c) {
    const R = townBits(c); const bs = schoolBus(); bs.position.set(-5.2, 0, -2); c.scene.add(bs); const J = jellify(bs, { col: '#35e05a', op: .58, skip: m => m.material.map }); const o = juno(c, -5.0, 1.2, 1.5, .5);
    const ks = [[-5.4, -2.6, .3]].map(([x, z, r], i) => kid(c, 90 + i, x, 1.2, z, r)); const rp = ripple(c, '#c8ffd0'); const tj = .08;
    return t => { cam(c, t, [8.5, 6.2, 14], [-6.0, 4.2, 0.0], 44, .06, .06); J(t > tj); const k = wob(bs, t, tj, .2, .06, 10); const lift = k * 4.5;
      o.reset(); o.idle(t); o.position.y = 1.2 + lift * .7; o.setFace(t > .35 ? 'happy' : 'shock'); if (t > .35) o.cheer(t); ks.forEach((q, i) => { q.reset(); q.cheer(t + i); q.setFace('happy'); q.position.y = 1.2 + lift * .7; });
      popAt(c, 'GREEN JELLY!', GRN, [-5, 9.5, -1], .25, t, 0, 110); };
  },
  bus_bounce(c) {
    const R = townBits(c); const bs = schoolBus(); c.scene.add(bs); const J = jellify(bs, { col: '#35e05a', op: .62, skip: m => m.material.map }); J(true); const o = juno(c, 0, 0, 0, 0); bs.add(o); o.position.set(1.0, 1.2, 4.5); o.rotation.y = .9; o.scale.setScalar(KS);
    const sp = sparks(c, 7, '#d6ffd8', 40);
    return t => { const z = 20 - t * 16; const ph = (t * 1.45) % 1; const hop = Math.sin(ph * Math.PI) * 9; const sq = ph < .12 ? 1 - .25 * (1 - ph / .12) : 1;
      bs.position.set(-4.2, hop, z); bs.scale.set(1 + (1 - sq) * .6, sq, 1 + (1 - sq) * .4); bs.rotation.x = -Math.cos(ph * Math.PI) * .12;
      cam(c, t, [1.5, 8 + hop * .6, z + 32], [-4.2, 4.5 + hop, z - 2], 50, 0);
      o.reset(); o.cheer(t); o.setFace('happy'); const land = Math.floor(t * 1.45) / 1.45; sp(t, land, [-4.2, .4, z], 6); popAt(c, 'BOING!', GRN, [-4.2, hop + 10, z], .05, t, 0, 140); };
  },
  // ---------------- L6 ----------------
  class_poke(c) {
    const R = S.classroom(c, { board: 'Jelly Facts', board2: 'Jelly wobbles!' }); const ch = chair('#8e24aa', 1.15); ch.position.set(-3.2, 0, -7.4); ch.rotation.y = .35; c.scene.add(ch);
    const o = juno(c, -1.0, 0, -4.2, -2.35); tipTo(o, -2.55, -6.3, 1.3, .15); const P = [o.position.x, 0, o.position.z]; const J = jellify(ch, { op: .8 }); const tp = w(c, 'poked', 0, .5); const rp = ripple(c, '#f3c6ff');
    return t => { frame(c, t, [[P[0], P[2]], [-3.2, -7.4]], { az: -1.35, margin: 1.7, hy: 4.3, fy: .36 }); o.reset(); o.idle(t); poke(o, t, tp, { up: 1.3, lean: .15 }); o.setFace(t > tp ? 'smug' : 'nervous'); o.userData.head.rotation.y = t > tp + .3 ? .6 : 0;
      J(t > tp); wob(ch, t, tp, .25, .05, 12); if (t > tp - .05) rp(t, tp, tipPos(o), 3); popAt(c, 'HEE HEE', PNK, [P[0], 6.4, P[2]], tp + .2, t, 0, 110); };
  },
  // ---------------- L7 ----------------
  plum_bounce(c) {
    const R = S.classroom(c, { board: 'Jelly Facts', board2: 'Jelly wobbles!' }); const ceil = box(44, .4, 36, mat('#fff8e6', { rough: .9 })); ceil.position.set(0, 14.2, 0); c.scene.add(ceil);
    const ch = chair('#8e24aa', 1.15); ch.position.set(-3.2, 0, -7.4); ch.rotation.y = .35; c.scene.add(ch); const J = jellify(ch, { op: .8 }); J(true); const pm = plum(c, -3.2, 0, -7.4, .35);
    const pp = Array.from({ length: 10 }, (_, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, roughness: .8 })); c.scene.add(p); return p; });
    const ts = .35, tu = ts + .22, tc = tu + .55; const sp = sparks(c, 9, '#fff3b0');
    return t => { cam(c, t, [4.5, 6.5, 12.0], [-2.8, 7.6, -7.4], 50, .04, t > tc ? .25 * clamp(1 - (t - tc) * 2) : 0);
      const up = smooth(tu, tc, t) - smooth(tc + .1, tc + .9, t) * .8; const sink = t > ts && t < tu ? Math.sin((t - ts) / (tu - ts) * Math.PI) : 0;
      wob(ch, t, ts, .35, .05, 12); pm.reset(); if (t < tu) { sitDown(pm, 1, 2.6 - sink * .9); pm.position.y = Math.max(pm.position.y, 0); pm.setFace('smile'); } else { floatPose(pm, t, 1, 2, 'shock'); pm.position.y = 1.2 + up * 8.2; pm.rotation.z = Math.sin(t * 5) * .2; }
      pp.forEach((p, i) => { const r = rng(i + 31); const a = Math.max(0, t - tu); p.visible = t > tu; p.position.set(-3.2 + (r() - .5) * 8 * a, 3.5 + a * (4 + r() * 4), -7 + (r() - .5) * 5 * a); p.rotation.set(a * (2 + r() * 3), a * 2 + i, r()); });
      sp(t, tc, [-3.2, 13.6, -7.4], 4); popAt(c, 'BONK!', YEL, [-3.2, 12.4, -7.4], tc, t, 0, 140); };
  },
  // ---------------- L8 ----------------
  sandbox_poke(c) {
    S.schoolyard(c); clearTrees(c, -45, 0, -12, 34); const o = juno(c, -24, 0, 12.5, Math.PI); o.reset(); o.userData.armR.rotation.x = -.85; o.userData.torso.rotation.x = .55; const tp0 = tipPos(o); o.reset();
    const SB = [tp0[0], 0, tp0[2] - 3.0]; const sb = new THREE.Group(); const wood = mat('#c98a4b', { rough: .7 }); for (const [x, z, w2, d2] of [[0, -4.2, 9, .6], [0, 4.2, 9, .6], [-4.2, 0, .6, 9], [4.2, 0, .6, 9]]) { const b = box(w2, 1.2, d2, wood, .1); b.position.set(x, .6, z); sb.add(b); }
    const sand = box(7.9, .8, 7.9, mat('#f2d48a', { rough: .95 }), .1); sand.position.y = .5; sb.add(sand); const bk = box(1, .9, 1, mat('#e53935', { rough: .4 }), .2); bk.position.set(-2, 1.3, -1.5); sb.add(bk); const sh = new THREE.Mesh(new THREE.ConeGeometry(.7, 1.2, 12), mat('#29b6f6', { rough: .4 })); sh.position.set(2.2, 1.5, -2); sb.add(sh); sb.position.set(...SB); c.scene.add(shadowAll(sb));
    const P = [o.position.x, 0, o.position.z]; const rp = ripple(c, '#ffd1ea', true); const tp = w(c, 'poked', 0, .5);
    return t => { frame(c, t, [[P[0], P[2]], [SB[0], SB[2] + 2]], { az: Math.PI - .8, margin: 1.8, hy: 3.9, fy: .35 }); o.reset(); o.idle(t); poke(o, t, tp, { up: .85, lean: .55 });
      o.setFace(t > tp ? 'happy' : 'determined'); if (t > tp - .05) rp(t, tp, [tp0[0], 1.0, tp0[2]], 4); popAt(c, 'POKE', PNK, [SB[0], 5.6, SB[2]], tp, t, 0, 110); };
  },

  trampoline(c) {
    S.schoolyard(c); const SB = [-24, 0, 4]; clearTrees(c, -45, 0, -12, 34); const tr = new THREE.Group(); const jb = box(16, 2.2, 16, jellyMat('#ff4fa8', { op: .8, fresh: true, glow: .1 }), 1.0); jb.position.y = 1.1; tr.add(jb); bubbles(tr, 16, 2.2, 16, 40, 5); tr.position.set(...SB); c.scene.add(tr);
    const o = juno(c, SB[0] - 1.5, 2.2, SB[2] + 2.5, .3); const ks = [[-5, -3], [4.5, -4], [3.5, 3.5], [-4.2, 4.6], [0, -6]].map(([x, z], i) => [kid(c, 100 + i, SB[0] + x, 2.2, SB[2] + z, (i - 2) * .6), i]);
    return t => { cam(c, t, [SB[0] + 9, 8.5, SB[2] + 25], [SB[0], 7.0, SB[2]], 50, .06); const k = Math.sin(t * 7) * .05; tr.scale.set(1 - k, 1 + k * 1.5, 1 - k);
      const hopY = (ph, hgt) => Math.abs(Math.sin(ph)) * hgt; o.reset(); floatPose(o, t, .7, 0, 'happy'); o.position.y = 2.2 + hopY(t * 3.2, 5.5);
      ks.forEach(([q, i]) => { floatPose(q, t, .8, i, i % 2 ? 'happy' : 'smile'); q.position.y = 2.2 + hopY(t * 3.0 + i * 1.3, 4 + (i % 3) * 1.5); q.rotation.z = Math.sin(t * 2 + i) * .3; });
      popAt(c, 'JELLY TRAMPOLINE!', PNK, [SB[0], 14, SB[2]], .25, t, 0, 88); };
  },
  // ---------------- L9 ----------------
  pay_bounce(c) {
    S.schoolyard(c); clearTrees(c, -45, 0, -12, 34); const k1 = kid(c, 111, -14.0, 0, 20.4, .8); const P = [-10.4, 0, 19.0]; const o = juno(c, ...P, -.8); const b = bill(); holdIn(k1, b, 'R', [0, -2.25, .35]);
    const tr = new THREE.Group(); const jb = box(16, 2.2, 16, jellyMat('#ff4fa8', { op: .8, fresh: true, glow: .1 }), 1.0); jb.position.y = 1.1; tr.add(jb); tr.position.set(-24, 0, 4); c.scene.add(tr); const tf = w(c, 'dollar', 0, .5);
    const ks = [[-28, 2], [-21, 6]].map(([x, z], i) => [kid(c, 140 + i, x, 2.2, z, .4), i]);
    return t => { frame(c, t, [[-14.0, 20.4], [P[0], P[2]]], { az: .45, hy: 4.0, margin: 1.9 }); tr.scale.y = 1 + Math.sin(t * 7) * .06; ks.forEach(([q, i]) => { floatPose(q, t, .8, i, 'happy'); q.position.y = 2.2 + Math.abs(Math.sin(t * 3 + i * 1.4)) * 5; });
      k1.reset(); k1.idle(t); k1.userData.armR.rotation.x = -1.4 * smooth(tf - .4, tf, t); b.rotation.x = -k1.userData.armR.rotation.x; b.visible = t > tf - .3; k1.blinkAt(t, 'happy');
      o.reset(); o.idle(t); o.blinkAt(t, t > tf ? 'happy' : 'smug'); popAt(c, '+$1', GRN, [-14.0, 6.2, 20.4], tf, t, 0, 140); if (t > tf) setCounter(c, 1, tf, t); };
  },

  money_500(c) {
    S.schoolyard(c); clearTrees(c, -45, 0, -12, 34); const tr = new THREE.Group(); const jb = box(16, 2.2, 16, jellyMat('#ff4fa8', { op: .8, fresh: true, glow: .1 }), 1.0); jb.position.y = 1.1; tr.add(jb); tr.position.set(-24, 0, 4); c.scene.add(tr);
    const P = [-15.0, 0, 17.0]; const o = juno(c, ...P, .5); const ks = [[-4, -2], [4, -3], [0, 2]].map(([x, z], i) => [kid(c, 120 + i, -24 + x, 2.2, 4 + z, i - 1), i]);
    const td = w(c, 'dollars', 0, c.I.dur - .5); const tend = Math.min(c.I.dur - .3, td + .1); const sp = K.sparkles(60, '#b9f6ca', 12); c.scene.add(sp);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .75, hy: 4.6, margin: 2.6, fy: .38 }); const u = smooth(.05, tend, t); const v = Math.max(1, Math.round(u * 100) * 5); const done = v >= 500;
      o.reset(); if (done) o.cheer(t); else o.idle(t); o.setFace(done ? 'happy' : 'smug'); tr.scale.y = 1 + Math.sin(t * 7) * .06;
      ks.forEach(([q, i]) => { floatPose(q, t, .8, i, 'happy'); q.position.y = 2.2 + Math.abs(Math.sin(t * 3 + i * 1.4)) * 5; });
      sp.visible = done; if (done) { sp.position.set(P[0], 6.5, P[2]); sp.burst((t - tend) + .05, 5); } c.ov.counter = { value: v, dir: 1, pop: done ? Math.max(0, 1 - (t - tend) / .2) : 0 }; };
  },
  // ---------------- L10 ----------------
  queen(c) {
    S.schoolyard(c); const P = [4, 0, -4]; const o = juno(c, ...P, 0); const cr = crown(); cr.position.set(0, 1.7, 0); o.userData.head.add(cr); const tk = w(c, 'jelly', 0, .5);
    const ks = [[-3.4, -.4], [3.4, -.4], [-5.6, 1.8], [5.6, 1.8]].map(([x, z], i) => kid(c, 130 + i, P[0] + x, 0, P[2] + z, 0, .78)); const sp = K.sparkles(60, '#fff3a0', 11); c.scene.add(sp);
    return t => { frame(c, t, [[P[0], P[2]], [P[0] - 3.4, P[2] - .4], [P[0] + 3.4, P[2] - .4]], { az: 0, margin: 1.6, hy: 5.0, fy: .36, push: .08 }); wob(cr, t, tk, .25, .05, 14);
      o.reset(); o.position.y = Math.abs(Math.sin(t * 3)) * .6; o.raise('L', .95); o.userData.armR.rotation.z = .5; o.setFace('happy');
      ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .7); q.setFace('happy'); q.rotation.y = Math.atan2(P[0] - q.position.x, P[2] + 3 - q.position.z); });
      sp.visible = t > tk; sp.position.set(P[0], 7.5, P[2]); sp.burst(((t - tk) % 1.0 + 1) % 1.0 + .05, 5); setCounter(c, 500, -1, t); popAt(c, 'JELLY QUEEN', YEL, [P[0], 8.8, P[2]], tk, t, 0, 112); };
  },
  // ---------------- L11 ----------------
  trip(c) {
    const R = townBits(c); const o = juno(c, -10.5, .35, 14, Math.PI); const tt = w(c, 'tripped', 0, .35); const rock = sphere(.45, mat('#9e9e9e', { rough: .9 }), 10); rock.scale.y = .6; rock.position.set(-10.2, .5, 6); c.scene.add(rock);
    return t => { const z = 14 - Math.min(t, tt) * 9 - Math.max(0, t - tt) * 4 * Math.exp(-(t - tt) * 2); o.position.z = z; const fall = smooth(tt, tt + .35, t);
      frame(c, t, [[-10.5, z]], { az: Math.PI - .6, margin: 2.8, hy: 4.0 - fall * 2.2, fy: .36, minD: 12, push: 0 });
      o.reset(); if (t < tt) { o.run(t); o.setFace('happy'); } else { o.rotation.x = -fall * 1.25; o.position.y = .35 + fall * .4; o.userData.armR.rotation.x = -2.9 * fall; o.userData.armL.rotation.x = -2.6 * fall; o.userData.legL.rotation.x = .5 * fall; o.setFace('shock'); }
      popAt(c, 'WHOA!', ORG, [-10.5, 6.4, z], tt, t, 0, 130); };
  },
  ground_poke(c) {
    const R = townBits(c); const o = juno(c, -10.5, .35, 5.2, Math.PI); const u = o.userData; const pose = () => { o.reset(); o.rotation.x = -1.15; o.position.y = 1.15; u.armR.rotation.x = -2.75; u.armL.rotation.x = -2.2; u.armL.rotation.z = -.4; u.legL.rotation.x = .4; u.head.rotation.x = -1.0; u.finger.visible = true; };
    pose(); const F = tipPos(o); const jm = jellyMat('#39e46a', { op: .88, fresh: true, glow: .06 }); const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 96), jm); disc.rotation.x = -Math.PI / 2; disc.position.set(F[0], .4, F[2]); c.scene.add(disc); const rp = ripple(c, '#c8ffd0', true); const tp = w(c, 'poked', 0, .6);
    return t => { c.closeup = false; cam(c, t, [F[0] + 3.5, 2.6, F[2] - 8.5], [F[0] - .3, 1.7, F[2] + 1.0], 44, .1, t > tp ? .2 * clamp(1 - (t - tp)) : 0); pose(); o.position.y = 1.15 + (t < tp ? (1 - smooth(tp - .4, tp, t)) * .5 : 0); o.setFace(t > tp ? 'shock' : 'nervous');
      const a = Math.max(0, t - tp); disc.visible = a > 0; disc.scale.setScalar(.01 + a * a * 50 + a * 5); disc.position.y = .4 + Math.sin(a * 14) * .04 * Math.exp(-a); rp(t, tp, [F[0], .45, F[2]], 6);
      popAt(c, 'OOPS', RED, [F[0], 4.6, F[2]], tp + .15, t, 0, 140); };
  },

  // ---------------- L12 ----------------
  street_jelly(c) {
    const R = townBits(c); const all = townJelly(R); all(true);
    const wob1 = [...R.H, ...R.T, ...R.C]; const o = juno(c, -4.2, .35, 21, .25); const RW = roadWaves(R);
    return t => { c.aperture = .0008; RW(t); cam(c, t, [-2, 6.5, 33], [-4.5, 3.6, 12], 50, .08, .1); wob(R.g, t, -.3, .05, .02, 6); wob1.forEach((q, i) => wob(q, t, -.1 - (i % 7) * .08, .2, .05, 9 + i % 4));
      floatPose(o, t, .6, 0, 'shock'); o.position.y = .35 + Math.abs(Math.sin(t * 4)) * 1.5; popAt(c, 'JELLY STREET!', GRN, [-2, 12, -6], .2, t, 0, 110); };
  },
  cars_pop(c) {
    const R = townBits(c); const all = townJelly(R); all(true); const cs = Array.from({ length: 9 }, (_, i) => { const k = car1(['#ff595e', '#1982c4', '#ffca3a', '#8ac926', '#6a4c93'][i % 5]); k.scale.setScalar(.85); c.scene.add(k); jellify(k, { glow: .05 })(true); k.userData.q = [(i % 2 ? 5.5 : -5.5), -6 - i * 7, i]; return k; }); const RW = roadWaves(R);
    return t => { c.aperture = .0008; RW(t); cam(c, t, [12, 5, 18], [0, 8, -18], 50, .05, .08); cs.forEach(k => { const [x, z, i] = k.userData.q; const ph = (t * 1.6 + i * .37) % 1; k.position.set(x, Math.sin(ph * Math.PI) * (7 + (i % 3) * 3), z); k.rotation.set(Math.sin(ph * 6.28) * .5, i, ph * 3.14 * (i % 2 ? 1 : -1)); }); popAt(c, 'POP POP POP!', YEL, [0, 14, -14], .15, t, 0, 110); };
  },
  // ---------------- L13 ----------------
  houses_jiggle(c) {
    const R = townBits(c); const all = townJelly(R); all(true); const RW = roadWaves(R); const o = juno(c, 8.4, .35, 10, -.9);
    return t => { RW(t); frame(c, t, [[8.4, 10]], { az: -1.15, margin: 6.0, hy: 5.0, fy: .33, minD: 18 }); [...R.H, ...R.T].forEach((q, i) => { const k = wob(q, t, -(i % 5) * .12, .22, .12, 7 + i % 3); q.rotation.z = k * .3; });
      floatPose(o, t, .5, 1, 'happy'); o.position.y = .35 + Math.abs(Math.sin(t * 4.5)) * 1.2; popAt(c, 'JIGGLE JIGGLE', PNK, [16, 9, 4], .3, t, 0, 100); };
  },
  hall_jiggle(c) {
    const R = townBits(c); const all = townJelly(R); all(true); const hall = R.g.children.find(o => o.isGroup && Math.abs(o.position.z + 95) < .1);
    return t => { c.wide = true; c.aperture = .0008; cam(c, t, [12, 7, -40], [0, 12, -95], 46, .1, .06); const k = wob(hall, t, 0, .2, .1, 6); hall.rotation.z = k * .15; popAt(c, 'TOWN HALL!', YEL, [0, 30, -95], .25, t, 0, 120); };
  },
  // ---------------- L14 ----------------
  planet_jelly(c) {
    spaceSet(c); const E = earth(c, 30, [0, -2, 0], 1); E.rotation.set(1.2, 0, -.2);
    return t => { c.wide = true; cam(c, t, [0, 8, 150], [0, -1, 0], 44, .1); E.userData.e.rotation.y = .3 + t * .12; const k = smooth(.05, c.I.dur - .2, t); E.userData.spread(.04 + k * .5); const q = Math.sin(t * 9) * .02 * k; E.scale.set(1 + q, 1 - q, 1 + q); popAt(c, 'UH OH', RED, [0, 40, 0], .3, t, 0, 130); };
  },
  // ---------------- L15 ----------------
  mountains_wobble(c) {
    const { scene } = c; skySet(c); scene.fog = null; c.dof = false; const gr = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), jellyMat('#2fbf5a', { glow: .03 })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; scene.add(gr);
    const M = [[-40, -120, 60, '#ff7ab8'], [30, -150, 75, '#ffb74d'], [95, -200, 90, '#7c4dff'], [-110, -210, 85, '#4fc3f7'], [0, -260, 110, '#ff5252']].map(([x, z, h, col], i) => { const g = new THREE.Group(); const cn = new THREE.Mesh(new THREE.ConeGeometry(h * .75, h, 48, 1), jellyMat(col, { op: .92, glow: .05 })); cn.position.y = h / 2; g.add(cn);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(h * .26, h * .35, 48, 1), jellyMat('#f4f8ff', { glow: .02 })); cap.position.y = h * .83; g.add(cap); g.position.set(x, 0, z); scene.add(g); return g; });
    for (let i = 0; i < 8; i++) { const r = rng(i + 3); const h = house1({ color: ['#ffd6a5', '#caffbf', '#9bf6ff', '#ffc6ff'][i % 4], roof: ['#ef476f', '#118ab2', '#06d6a0'][i % 3], w: 10, h: 6, trim: '#ffffff' }); h.position.set(-50 + i * 14, 0, -40 - r() * 20); scene.add(h); jellify(h)(true); h.userData.wb = i; M.push(h); }
    return t => { c.wide = true; c.aperture = .0006; cam(c, t, [0, 10, 70], [0, 34, -150], 52, .06, .05); M.forEach((g, i) => { const k = wob(g, t, -i * .17, .0, .16, 5 + i % 3); g.rotation.z = k * .4; }); popAt(c, 'WOBBLE!', PUR, [0, 90, -150], .2, t, 0, 130); };
  },
  grape_ocean(c) {
    const { scene } = c; skySet(c, { top: '#5a4fe0', mid: '#b59bff', bot: '#ffe3f5' }); scene.fog = null; c.dof = false; const geo = new THREE.PlaneGeometry(600, 600, 200, 200); geo.rotateX(-Math.PI / 2); const sea = new THREE.Mesh(geo, jellyMat('#5a12c8', { glow: .04 })); sea.receiveShadow = true; scene.add(sea);
    const pa = geo.attributes.position, base = pa.array.slice(); const boats = [[-10, -30, '#ffffff'], [14, -55, '#ffd84a'], [-24, -90, '#ff5252']].map(([x, z, col], i) => { const g = new THREE.Group(); const hull = box(6, 2, 12, mat(col, { rough: .4 }), .8); hull.position.y = 1; g.add(hull); const mast = cyl(.2, .2, 9, mat('#8d6e63'), 8); mast.position.y = 6; g.add(mast);
      const sail = new THREE.Mesh(new THREE.PlaneGeometry(5, 6), new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, roughness: .7 })); sail.position.set(0, 6.5, .2); sail.rotation.y = Math.PI / 2; g.add(sail); g.position.set(x, 0, z); scene.add(shadowAll(g)); return [g, i]; });
    const H = (x, z, t) => Math.sin(x * .12 + t * 3) * 1.6 + Math.sin(z * .16 - t * 2.4) * 1.4 + Math.sin((x + z) * .3 + t * 5) * .4;
    return t => { c.wide = true; for (let i = 0; i < pa.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; pa.array[i * 3 + 1] = H(x, z, t); } pa.needsUpdate = true; geo.computeVertexNormals();
      boats.forEach(([g, i]) => { const x = g.position.x, z = g.position.z; g.position.y = H(x, z, t) + Math.abs(Math.sin(t * 4 + i)) * 5; g.rotation.set(Math.sin(t * 2 + i) * .3, i, Math.cos(t * 2.3 + i) * .3); });
      cam(c, t, [8, 9, 30], [-4, 1, -45], 50, .08); popAt(c, 'GRAPE JELLY!', PUR, [-2, 16, -40], .2, t, 0, 115); };
  },
  // ---------------- L16 ----------------
  launch(c) {
    skySet(c); const gr = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400, 100, 100), jellyMat('#2fbf5a', { glow: .03 })); gr.geometry.rotateX(-Math.PI / 2); gr.receiveShadow = true; c.scene.add(gr); const pa = gr.geometry.attributes.position, base = pa.array.slice();
    for (let i = 0; i < 6; i++) { const h = house1({ color: ['#ffd6a5', '#caffbf', '#9bf6ff'][i % 3], roof: ['#ef476f', '#118ab2', '#06d6a0'][i % 3], w: 11, h: 7, trim: '#ffffff' }); h.position.set(-40 + i * 16, 0, -30 - (i % 2) * 14); c.scene.add(h); jellify(h)(true); }
    const cl = [[-14, 30, -20], [12, 55, -14], [-6, 80, -26], [16, 105, -18]].map(([x, y, z], i) => { const p = puffCloud(1.2, i + 4); p.position.set(x, y, z); c.scene.add(p); return p; }); const o = juno(c, 0, 0, 0, .2); const tl = .3; const rp = ripple(c, '#c8ffd0', true);
    return t => { const a = Math.max(0, t - tl); const y = a * a * 30 + a * 14; for (let i = 0; i < pa.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; const d = Math.hypot(x, z); pa.array[i * 3 + 1] = (t > tl ? Math.sin(d * .25 - a * 14) * 1.6 * Math.exp(-d * .02) * Math.exp(-a * .8) : -Math.exp(-d * d * .02) * 1.2 * smooth(0, tl, t)); } pa.needsUpdate = true; gr.geometry.computeVertexNormals();
      o.reset(); if (t < tl) { o.idle(t); o.setFace('shock'); o.position.y = -1.0 * smooth(0, tl, t); } else { o.position.y = y; o.raise('R', 1); o.raise('L', 1); o.userData.legL.rotation.x = .3; o.userData.legR.rotation.x = -.2; o.setFace('shock'); }
      cam(c, t, [3, 3.5 + y * .82, 17], [0, 3.2 + y * .95, 0], 46, 0, .08); c.ov.speed = t > tl ? .8 : 0; rp(t, tl, [0, .3, 0], 10); popAt(c, 'BOOOING!', GRN, [0, y + 7, 0], tl, t, 0, 140); };
  },
  space_juno(c) {
    spaceSet(c); const E = earth(c, 80, [0, -98, -40], 1); E.rotation.x = 1.25; const o = juno(c, 0, 0, 0, .15);
    return t => { cam(c, t, [3.2, 4.0, 16.5], [0, 2.6, -2], 42, .12); E.userData.e.rotation.y = .5 + t * .03; const q = Math.sin(t * 8) * .012; E.scale.set(1 + q, 1 - q, 1 + q);
      floatPose(o, t, .6, 0, t > .6 ? 'happy' : 'shock'); o.position.y = Math.sin(t * 1.5) * .3; o.rotation.z = Math.sin(t * .7) * .2; popAt(c, 'SPACE!', BLU, [0, 6.6, 0], .4, t, 0, 120); };
  },
  // ---------------- L17 ----------------
  saw_it(c) {
    spaceSet(c); const E = earth(c, 80, [0, -98, -60], 1); E.rotation.x = 1.25; const o = juno(c, 0, 0, 0, -.1);
    return t => { c.closeup = true; cam(c, t, [.3, 4.3, 8.4], [0, 3.35, 0], 40, .15); floatPose(o, t, .3, 1, t > .35 ? 'shock' : 'nervous'); o.userData.head.rotation.x = .05; popAt(c, '!!!', RED, [0, 6.3, 0], .35, t, 0, 150); };
  },
  // ---------------- L18 ----------------
  bowl_reveal(c) {
    spaceSet(c); const E = earth(c, 30, [0, 0, 0], 1); E.userData.spread(1); E.rotation.x = .4; const bw = glassBowl(36); bw.position.set(0, 0, 0); c.scene.add(bw);
    const cream = new THREE.Group(); for (let i = 0; i < 9; i++) { const s = sphere(5 + (i % 3), mat('#f1e6d6', { rough: .7 }), 20); const a = i / 9 * 6.28; s.position.set(Math.cos(a) * 9, 30 + (i % 2) * 2, Math.sin(a) * 9); cream.add(s); } const top = sphere(6, mat('#f1e6d6', { rough: .7 }), 20); top.position.y = 36; cream.add(top); const cherry = sphere(3.2, mat('#e0102f', { rough: .15, env: 1.4 }), 24); cherry.position.y = 43; cream.add(cherry); c.scene.add(cream);
    return t => { c.wide = true; const k = smooth(0, c.I.dur * .8, t); c.cam([{ t: 0, p: [0, 20, 70], l: [0, 8, 0], fov: 46 }, { t: c.I.dur, p: [0, 60, 190], l: [0, 6, 0], fov: 46, e: 'out' }], t, 0);
      E.userData.e.rotation.y = t * .1; const q = Math.sin(t * 8) * .02; E.scale.set(1 + q, 1 - q, 1 + q); cream.position.y = -q * 30; popAt(c, 'A BOWL?!', YEL, [0, 60, 0], .5, t, 0, 130); };
  },
  // ---------------- L19 ----------------
  spoon(c) {
    spaceSet(c); const E = earth(c, 30, [0, -40, -70], 1); E.userData.spread(1); const bw = glassBowl(36); bw.position.set(0, -40, -70); c.scene.add(bw); const sp = spoonMesh(14); sp.rotation.set(.9, .3, 0); c.scene.add(sp); sp.traverse(m => { if (m.material) m.material.envMapIntensity = .9; }); const o = juno(c, 0, 5, 0, .25);
    return t => { const k = smooth(0, c.I.dur, t); sp.position.set(14 - k * 8, 46 - k * 22, -50 + k * 8); cam(c, t, [3, 3.6, 17], [1, 9.5, -8], 50, .06, .05 + k * .1);
      floatPose(o, t, .5, 2, 'shock'); o.userData.head.rotation.x = -.35; o.userData.head.rotation.y = .3; o.position.y = 5 + Math.sin(t * 1.5) * .2; popAt(c, 'SPOON!', RED, [4, 13, -4], .4, t, 0, 130); };
  },
  // ---------------- L20 ----------------
  giant_kid(c) {
    const { scene } = c; scene.background = new THREE.Color('#2a1f4a'); const sh = K.shell({ w: 400, d: 300, h: 260, wall: '#ffcf8a', floor: '#c98a4b', floorMap: K.plankTex('#c98a4b') }); scene.add(sh);
    K.interiorLook(scene, { focus: [0, 60, -40], kx: -120, kz: 160, key: 2.2, hemi: 1.0, shadow: 160 });
    const win = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), new THREE.MeshBasicMaterial({ map: K.canvasTex(512, 340, (x, W, H) => { x.fillStyle = '#0b1238'; x.fillRect(0, 0, W, H); const r = rng(4); x.fillStyle = '#fff'; for (let i = 0; i < 160; i++) { x.globalAlpha = .4 + r() * .6; x.fillRect(r() * W, r() * H, 2, 2); } x.globalAlpha = 1; x.fillStyle = '#fff4c2'; x.beginPath(); x.arc(400, 80, 30, 0, 7); x.fill(); }) })); win.position.set(70, 170, -148); scene.add(win);
    const tbl = box(260, 6, 120, mat('#ffffff', { rough: .45 }), 2); tbl.position.set(0, 60, 10); scene.add(tbl); const g = add(c, MK.giant(), 0, 0, -62, 0, 24); const E = earth(c, 6, [0, 69.8, 40], 1); E.userData.spread(1); const bw = glassBowl(7.2); bw.position.set(0, 69.9, 40); scene.add(bw);
    const sp = spoonMesh(5.5); holdIn(g, sp, 'R', [0, -2.1, .4]); sp.rotation.set(Math.PI / 2, 0, 0); sp.scale.setScalar(.25);
    return t => { c.closeup = true; cam(c, t, [8, 80, 92], [0, 104, -40], 50, .05); g.reset(); g.idle(t); sitDown(g, 24, 48); g.userData.armR.rotation.x = -1.1; g.userData.armL.rotation.x = -.9; g.userData.head.rotation.x = .2; g.talk(t, 'angry');
      const q = Math.sin(t * 9) * .03; E.scale.set(1 + q, 1 - q, 1 + q); popAt(c, 'TOO WOBBLY!', RED, [0, 150, -40], .6, t, 0, 110); };
  },
  // ---------------- L21 ----------------
  fridge_shelf(c) {
    const { scene } = c; scene.background = new THREE.Color('#2a1f4a'); const sh = K.shell({ w: 60, d: 40, h: 60, wall: '#bfe2f5', floor: '#a9d3ea' }); scene.add(sh); K.interiorLook(scene, { focus: [0, 10, 0], kx: 20, kz: 30, key: 1.6, hemi: .7, sky: '#eaf6ff', gnd: '#6f9bb8', shadow: 30 });
    const lamp = new THREE.PointLight('#e6f4ff', 120, 80, 1.2); lamp.position.set(0, 40, 8); scene.add(lamp);
    const glass = new THREE.MeshPhysicalMaterial({ color: '#dff4ff', roughness: .05, transparent: true, opacity: .35, clearcoat: 1 }); for (const y of [0, 22]) { const s = box(58, .6, 38, glass); s.position.set(0, y, 0); scene.add(s); }
    const milk = box(9, 18, 9, mat('#ffffff', { rough: .5, map: K.signTex('MILK', { bg: '#ffffff', color: '#1e88e5', size: 150, w: 256, h: 512 }) }), .6); milk.position.set(-17, 9.3, -6); scene.add(milk); const mt = new THREE.Mesh(new THREE.ConeGeometry(6.4, 4, 4), mat('#1e88e5')); mt.rotation.y = Math.PI / 4; mt.position.set(-17, 20.3, -6); scene.add(mt);
    for (let i = 0; i < 4; i++) { const e = sphere(2.2, mat('#fff3e0', { rough: .4 }), 20); e.scale.y = 1.3; e.position.set(16 + (i % 2) * 5, 3, -10 + Math.floor(i / 2) * 5); scene.add(e); }
    const jar = cyl(4, 4, 10, mat('#7cb342', { rough: .3 }), 28); jar.position.set(19, 5.3, 6); scene.add(jar); const jl = cyl(4.2, 4.2, 1.2, mat('#e53935'), 28); jl.position.set(19, 10.9, 6); scene.add(jl);
    const E = earth(c, 6, [0, 0, 0], 1); E.userData.spread(1); const bw = glassBowl(7.2); const grp = new THREE.Group(); grp.add(E, bw); E.position.set(0, 1.1, 0); bw.position.set(0, 1.2, 0); scene.add(grp); scene.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    return t => { c.wide = false; const k = smooth(0, c.I.dur * .85, t); grp.position.set(0, 6.0, 26 - k * 24); cam(c, t, [10, 22, 48], [0, 7, 0], 46, .06); const q = Math.sin(t * 8) * .03 * (1 - k * .6); E.scale.set(1 + q, 1 - q, 1 + q); popAt(c, 'FOR LATER', BLU, [0, 20, 0], .5, t, 0, 110); };
  },
  fridge_close(c) {
    const { scene } = c; scene.background = new THREE.Color('#2a1f4a'); const sh = K.shell({ w: 60, d: 40, h: 60, wall: '#f2f8fc', floor: '#e6eef5' }); scene.add(sh); const ceil = box(60, .5, 40, mat('#f2f8fc')); ceil.position.set(0, 60, 0); scene.add(ceil);
    K.interiorLook(scene, { focus: [0, 20, 10], kx: 10, kz: -30, key: 1.5, hemi: 1.2, sky: '#eaf6ff', shadow: 40 }); const lamp = new THREE.PointLight('#e6f4ff', 160, 90, 1.2); lamp.position.set(0, 50, -6); scene.add(lamp);
    const kw = new THREE.Mesh(new THREE.PlaneGeometry(900, 600), mat('#ffcf8a', { rough: .9 })); kw.position.set(0, 100, 400); kw.rotation.y = Math.PI; scene.add(kw); const kf = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat('#c98a4b', { rough: .8 })); kf.rotation.x = -Math.PI / 2; kf.position.set(0, -.2, 300); scene.add(kf);
    const warm = new THREE.PointLight('#ffd6a0', 900, 500, 1.1); warm.position.set(0, 120, 180); scene.add(warm);
    const g = add(c, MK.giant(), 6, -34, 95, Math.PI, 16); const E = earth(c, 6, [-8, 6.8, -4], 1); E.userData.spread(1); const bw = glassBowl(7.2); bw.position.set(-8, 6.9, -4); scene.add(bw);
    const s = box(58, .6, 38, new THREE.MeshPhysicalMaterial({ color: '#dff4ff', roughness: .05, transparent: true, opacity: .35 })); scene.add(s);
    const door = new THREE.Group(); const dp = box(60, 60, 2, mat('#eceff1', { rough: .3 }), .5); dp.position.set(30, 30, 0); door.add(dp); const inner = box(56, 56, .4, mat('#dfe8ef', { rough: .4 })); inner.position.set(30, 30, -1.2); door.add(inner); door.position.set(-30, 0, 21); scene.add(shadowAll(door));
    const frost = sparks(c, 21, '#dff6ff', 60); const tc = c.I.dur - .15; const inL = [lamp], outL = [warm];
    return t => { c.wide = false; c.closeup = true; const k = smooth(tc - .4, tc, t) * 0 + smooth(c.I.dur - .5, c.I.dur - .12, t); door.rotation.y = -(1 - k) * 1.75; const dim = 1 - smooth(tc - .1, tc + .25, t) * .8; scene.traverse(o => { if (o.isLight) { o.userData.i0 ??= o.intensity; o.intensity = o.userData.i0 * (o === warm ? 1 - smooth(tc - .3, tc, t) : dim); } });
      g.reset(); g.idle(t); g.userData.head.rotation.x = .25; g.userData.armR.rotation.x = -1.2 * (1 - k * .3); g.setFace(t > tc - .3 ? 'smug' : 'smile');
      c.dof = false; cam(c, t, [8, 13, -18], [0, 30, 60], 68, .04, t > tc ? .25 * clamp(1 - (t - tc) * 2) : 0); frost(t, tc + .05, [-8, 14, -2], 6); popAt(c, 'SLAM!', BLU, [0, 30, 18], tc, t, 0, 140); };
  },
  // ---------------- L22 ----------------
  winter(c) {
    const Y = snowYard(c); const P = [1.5, 0, -4]; const o = juno(c, ...P, -.15); scarf(o); const breath = new THREE.Mesh(new THREE.SphereGeometry(.5, 16, 12), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .6, depthWrite: false, roughness: 1 })); c.scene.add(breath);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.15, margin: 2.6, hy: 4.0 }); Y.fall(t); o.reset(); o.userData.armL.rotation.z = -.35; o.userData.armR.rotation.z = .35; o.userData.armL.rotation.x = o.userData.armR.rotation.x = -.9; o.position.x = P[0] + Math.sin(t * 40) * .03; o.setFace('nervous');
      const bp = (t * 1.1) % 1; breath.position.set(P[0] + .3 + bp * 1.5, 4.1 + bp * .8, P[2] + 1.2 + bp * .6); breath.scale.setScalar(.4 + bp * 1.4); breath.material.opacity = .55 * (1 - bp); popAt(c, 'BRRR!', BLU, [P[0], 6.6, P[2]], .5, t, 0, 140); };
  },
  // ---------------- L23 ----------------
  juno_ask(c) {
    S.homeYard(c); const P = [0, 0, -6]; const o = juno(c, ...P, 0); const gn = jellyCube('#35e05a', 1.4, 1.4, 1.4, .82); gn.position.set(-3.4, 0, -4.8); c.scene.add(gn);
    return t => { frame(c, t, [[P[0], P[2]]], { az: 0, margin: 2.6, hy: 4.0, push: .1 }); o.reset(); o.idle(t); o.userData.armR.rotation.x = -1.5 * smooth(.2, .6, t); o.userData.armR.rotation.y = -.25; o.talk(t, 'smile'); wob(gn, t, 0, .06, .05, 8); popAt(c, '?', YEL, [P[0] + 1.6, 6.4, P[2]], 1.0, t, 0, 160); };
  },
};
