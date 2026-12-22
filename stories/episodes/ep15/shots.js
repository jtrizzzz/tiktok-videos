// Episode 15: "The Vanish Kid" — everything Rafi snaps his fingers at disappears forever.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
import { house as house1, car as car1 } from '/web/kit.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng, canvasTex, ease } = K;

// ---------- cast ----------
const KS = .9;
const MK = {
  rafi: () => K.person({ style: 'hoodie', top: '#ff7043', topDark: '#e64a19', pants: '#3949ab', hair: 'curly', hairColor: '#2b1a10', skin: K.SKIN.tan, shoes: '#ffffff', seed: .4 }),
  mom: () => K.person({ style: 'cardigan', top: '#ab47bc', inner: '#ffffff', pants: '#37474f', hair: 'ponytail', hairColor: '#2b1a10', bowColor: '#ab47bc', skin: K.SKIN.tan, lashes: true, shoes: '#6a1b9a', seed: 1.3 }),
  neigh: () => K.person({ style: 'cardigan', top: '#5c6bc0', inner: '#ffffff', pants: '#455a64', hair: 'gray', hairColor: '#cfcfcf', skin: K.SKIN.light, glasses: true, shoes: '#3e2723', seed: 2.4 }),
  mayor: () => K.person({ style: 'suit', top: '#263238', pants: '#263238', hair: 'default', hairColor: '#111111', skin: K.SKIN.dark, tie: '#e53935', shoes: '#111111', seed: 3.1 }),
  worker: () => K.person({ top: '#ff9800', pants: '#1565c0', hair: 'cap', capColor: '#fdd835', skin: K.SKIN.brown, shoes: '#4e342e', seed: 1.9 }),
};

// ---------- helpers ----------
const YEL = '#ffd84a', GRN = '#7dff7a', PNK = '#ff9ad5', RED = '#ff8a80', BLU = '#8fd8ff';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
const rafi = (c, x, y, z, ry = 0) => add(c, MK.rafi(), x, y, z, ry, KS);
const mom = (c, x, y, z, ry = 0) => add(c, MK.mom(), x, y, z, ry, 1.0);
const neigh = (c, x, y, z, ry = 0) => add(c, MK.neigh(), x, y, z, ry, 1.0);
const mayor = (c, x, y, z, ry = 0) => add(c, MK.mayor(), x, y, z, ry, 1.0);
const worker = (c, x, y, z, ry = 0) => add(c, MK.worker(), x, y, z, ry, 1.0);
const kid = (c, i, x, y, z, ry, s = .86) => add(c, S.CAST.kid(i), x, y, z, ry, s);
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
function handWorld(p, side = 'R') { p.updateMatrixWorld(true); const v = new THREE.Vector3(); (side === 'R' ? p.userData.armR : p.userData.armL).children[1].getWorldPosition(v); return v; }
function holdIn(p, obj, side = 'R', off = [0, -2.0, .2]) { const a = side === 'L' ? p.userData.armL : p.userData.armR; obj.position.set(...off); a.add(obj); return obj; }
function bill() { const b = K.sign('$5', 1.6, .8, { bg: '#81c784', color: '#1b5e20', size: 140, border: '#2e7d32' }); b.material.side = THREE.DoubleSide; return b; }
const lookUp = (p, a = .4) => { p.userData.head.rotation.x = -a; };

// snap pose: right arm comes up and forward, little flick at the snap
function snapPose(p, t, t0, hold = 99) {
  const u = p.userData; const k = smooth(t0 - .4, t0 - .12, t) * (1 - smooth(t0 + hold, t0 + hold + .3, t));
  u.armR.rotation.x = -1.65 * k - (t > t0 ? .22 * Math.exp(-(t - t0) * 9) * k : 0); u.armR.rotation.z = .18 * k;
}
// hands-in-pockets pose (arms tucked in front of the hoodie pocket)
function pocketPose(p, k = 1) { const u = p.userData; u.armL.rotation.x = u.armR.rotation.x = -.42 * k; u.armL.rotation.z = .32 * k; u.armR.rotation.z = -.32 * k; }
// snap spark at the hand + small white flash
function snapFx(c, seed = 1) { const sp = K.sparkles(30, '#fff3a0', seed); sp.visible = false; c.scene.add(sp);
  return (t, t0, p) => { const a = t - t0; if (a < 0 || a > 1.0) { sp.visible = false; return; } sp.position.copy(handWorld(p, 'R')); sp.visible = true; sp.burst(a + .03, 2.4); c.ov.flash = Math.max(c.ov.flash, .16 * Math.exp(-a * 16)); }; }
// puff of soft cloud + sparkles where something vanishes
function poofFx(c, seed = 1, color = '#efe9ff') {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color, roughness: 1, transparent: true, opacity: 1, depthWrite: false }); const r = rng(seed); const P = [];
  for (let i = 0; i < 11; i++) { const s = sphere(1, m, 14); s.castShadow = false; s.receiveShadow = false; const o = [(r() - .5) * 1.6, r() * .9, (r() - .5) * 1.6]; P.push([s, o, .55 + r() * .5]); g.add(s); }
  const sp = K.sparkles(50, '#fff6b0', seed + 7); g.add(sp); g.visible = false; c.scene.add(g);
  return (t, t0, pos, size = 1) => { const a = t - t0; if (a < 0 || a > .95) { g.visible = false; return; } g.visible = true; g.position.set(...pos);
    const e = ease(clamp(a / .45)); P.forEach(([s, o, k]) => { s.scale.setScalar(size * k * (.35 + .75 * e)); s.position.set(o[0] * size * (.5 + e), o[1] * size * (.6 + e), o[2] * size * (.5 + e)); });
    m.opacity = Math.pow(clamp(1 - a / .9), 1.4) * .92; sp.scale.setScalar(Math.max(.6, size * .6)); sp.burst(a + .03, 4); };
}
// shrink an object away quickly
function vanish(obj, t, t0) { if (obj.userData.bs === undefined) obj.userData.bs = obj.scale.x; const s = 1 - smooth(t0, t0 + .14, t); obj.scale.setScalar(obj.userData.bs * Math.max(s, 1e-4)); obj.visible = s > .002; }

// ---------- props ----------
const SOCK = ['#f5f5f5', '#9e9e9e', '#3949ab', '#e53935', '#fdd835', '#d7ccc8', '#8d6e63', '#43a047', '#ffffff', '#ff7043'];
function socks(c, cx, cz, rad, hgt, n = 160, seed = 3, scatter = 14) {
  const g = new THREE.Group(); const r = rng(seed); const g1 = new THREE.BoxGeometry(.55, .24, 1.25); g1.translate(0, 0, -.25); const g2 = new THREE.BoxGeometry(.95, .24, .55); g2.translate(.2, 0, .62); const geo = mergeGeometries([g1, g2]); const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: .95 }), n + scatter); im.castShadow = true; im.receiveShadow = true;
  const col = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  for (let i = 0; i < n + scatter; i++) { let x, y, z; if (i < n) { const rr = Math.sqrt(r()) * rad, th = r() * 6.28; x = Math.cos(th) * rr; z = Math.sin(th) * rr; y = Math.max(0, hgt * (1 - rr / rad)) * (.55 + r() * .45) + .12; E.set((r() - .5) * 1.4, r() * 6.28, (r() - .5) * 1.4); }
    else { const th = r() * 6.28, rr = rad + 1 + r() * 3.2; x = Math.cos(th) * rr; z = Math.sin(th) * rr; y = .12; E.set(0, r() * 6.28, 0); }
    col.set(SOCK[i % SOCK.length]); im.setColorAt(i, col); Q.setFromEuler(E); M.compose(new THREE.Vector3(x, y, z), Q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i, M); }
  g.add(im);
  const sm = mat('#9ccc65', { rough: .6, emissive: '#33691e', ei: .25 }); g.userData.stink = [];
  for (let i = 0; i < 3; i++) { const pts = []; for (let k = 0; k <= 12; k++) pts.push(new THREE.Vector3(Math.sin(k * .9 + i) * .28, k * .16, 0)); const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .07, 6), sm); tb.position.set((i - 1) * .9, hgt + .5, (i % 2) * .4); tb.castShadow = false; g.add(tb); g.userData.stink.push(tb); }
  g.position.set(cx, 0, cz); c.scene.add(g); return g;
}
function stinkAnim(g, t) { if (!g) return; g.userData.stink.forEach((s, i) => { s.position.y = 2.4 + ((t * .6 + i * .33) % 1) * .5; s.scale.setScalar(.8 + .25 * Math.sin(t * 3 + i)); }); }
function couch(col = '#8d9a6a') { const g = new THREE.Group(); const m = mat(col, { rough: .95 });
  const seat = box(5.2, 1.3, 2.4, m, .25); seat.position.y = 1.05; g.add(seat); const back = box(5.2, 2.0, .7, m, .25); back.position.set(0, 2.2, -.95); g.add(back);
  for (const s of [-1, 1]) { const arm = box(.7, 1.6, 2.4, m, .25); arm.position.set(s * 2.6, 1.6, 0); g.add(arm); }
  const patch = box(1.0, .05, .8, mat('#6d4c41', { rough: 1 })); patch.position.set(-1.1, 1.72, .3); g.add(patch); const rip = box(.8, .6, .05, mat('#fff3e0', { rough: 1 })); rip.position.set(1.2, 2.3, -.58); g.add(rip);
  for (const [x, z] of [[-2.3, -.9], [2.3, -.9], [-2.3, .9], [2.3, .9]]) { const l = box(.3, .45, .3, mat('#4e342e')); l.position.set(x, .22, z); g.add(l); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; }
const crackTex = () => canvasTex(256, 192, (x, W, H) => { x.fillStyle = '#1c2026'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(230,240,255,.75)'; x.lineWidth = 3; x.beginPath(); x.moveTo(60, 20); x.lineTo(110, 90); x.lineTo(90, 150); x.moveTo(110, 90); x.lineTo(200, 120); x.moveTo(110, 90); x.lineTo(170, 30); x.stroke(); });
function tv() { const g = new THREE.Group(); const b = box(2.6, 2.0, 1.9, mat('#6d6d6d', { rough: .7 }), .2); b.position.y = 1.0; g.add(b);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.45), new THREE.MeshStandardMaterial({ map: crackTex(), roughness: .2 })); s.position.set(-.1, 1.05, .96); g.add(s);
  for (const x of [-.5, .5]) { const a = cyl(.04, .04, 1.2, mat('#9e9e9e', { metal: .6 }), 6); a.position.set(x * .8, 2.5, -.3); a.rotation.z = x * 1.1; g.add(a); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function rustyCar() { const g = car1('#b5642e'); const rt = canvasTex(256, 256, (x, W, H) => { const r = rng(9); x.fillStyle = '#b5642e'; x.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { x.fillStyle = ['#7a3b16', '#8d4a20', '#c98a4b', '#5d2e12'][i % 4]; x.beginPath(); x.arc(r() * W, r() * H, 6 + r() * 22, 0, 7); x.fill(); } });
  const rm = new THREE.MeshStandardMaterial({ color: '#ffffff', map: rt, roughness: .95, metalness: .05 });
  g.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHexString() === new THREE.Color('#b5642e').getHexString()) o.material = rm; if (o.isMesh) o.castShadow = true; }); return g; }
function junkBits(c, cx, cz, seed = 4) { const g = new THREE.Group(); const r = rng(seed);
  for (let i = 0; i < 3; i++) { const tr = new THREE.Mesh(new THREE.TorusGeometry(.75, .32, 10, 20), mat('#263238', { rough: .9 })); tr.rotation.x = Math.PI / 2; tr.position.set(-.9, .32 + i * .62, .2); g.add(tr); }
  [[1.2, .5, '#a1887f', 1.4], [1.0, 1.6, '#bcaaa4', 1.1], [2.4, .4, '#8d6e63', 1.2]].forEach(([x, y, cc, s]) => { const b = box(s, s * .8, s, mat(cc, { rough: 1 }), .05); b.position.set(x - .4, y, (r() - .5) * .8); b.rotation.y = r(); g.add(b); });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.position.set(cx, 0, cz); c.scene.add(g); return g; }
function shovel() { const g = new THREE.Group(); const h = cyl(.08, .08, 3.4, mat('#8d6e63'), 6); h.position.y = 0; g.add(h); const bl = box(.8, .9, .1, mat('#9e9e9e', { metal: .6, rough: .4 }), .03); bl.position.y = -1.9; g.add(bl); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }

// ---------- sets ----------
// bedroom with Rafi's sock mountain
const P_B = [2.6, 0, 1.2], R_B = [-3.2, 0, -.4];
function room(c, messy = true) { S.bedroom(c); const g = messy ? socks(c, P_B[0], P_B[2], 2.3, 1.9, 170, 3, 16) : null; return g; }
// neighbor's front yard full of junk
const Y_R = [-1.2, 0, -3.6], C1 = [4.6, 0, -1.2], C2 = [6.4, 0, -6.4], TVS = [8.4, 0, -2.6], CAR = [-8.6, 0, -1.4], JB = [1.0, 0, 3.0];
function yard(c, o = {}) { const r = S.homeYard(c); c.scene.children.forEach(m => { if (m.isMesh && Math.abs(m.position.z - 22) < .01) m.visible = false; });
  const R = {};
  if (o.couch !== false) { R.c1 = add(c, couch('#8d9a6a'), C1[0], 0, C1[2], -.5); R.c2 = add(c, couch('#a1887f'), C2[0], 0, C2[2], -.7); }
  if (o.tv !== false) { const g = new THREE.Group(); const a = tv(); g.add(a); const b = tv(); b.position.set(.2, 2.05, 0); b.rotation.y = .25; g.add(b); R.tv = add(c, g, TVS[0], 0, TVS[2], -.9); }
  if (o.car !== false) R.car = add(c, rustyCar(), CAR[0], 0, CAR[2], .35);
  if (o.bits !== false) R.bits = junkBits(c, JB[0], JB[2]);
  return R; }
const TB = { w: 9, d: 5, top: 2.7 };
function kitchenB(c) { const r = S.kitchen(c);
  c.scene.children.forEach(o => { if (o.isMesh && o.position.y > 3.7 && o.position.y < 5.2 && Math.abs(o.position.z - .8) < 1.6 && Math.abs(o.position.x) < 3) o.visible = false; }); r.table.visible = false;
  const ceil = box(30, .4, 24, mat('#fffaf0', { rough: .9 })); ceil.position.set(0, 13.2, 0); ceil.castShadow = false; ceil.receiveShadow = false; c.scene.add(ceil);
  const tbl = new THREE.Group(); const top = box(TB.w, .3, TB.d, mat('#ffcc80', { rough: .5, map: K.plankTex('#ffcc80') }), .08); top.position.y = TB.top - .15; tbl.add(top);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(.35, TB.top - .3, .35, mat('#8d6e63')); l.position.set(x * (TB.w / 2 - .5), (TB.top - .3) / 2, z * (TB.d / 2 - .5)); tbl.add(l); }
  c.scene.add(tbl); return r; }
const Z_K = [-1.2, 0, -3.05], M_K = [-5.6, 0, -.6];

// playground pieces around (cx, cz); returns groups so shots can make them vanish
function playground(c, cx, cz, o = {}) {
  const R = {}; const red = mat(o.red || '#e53935', { rough: .5 }), yel = mat(o.yel || '#ffca28', { rough: .4 }), blu = mat(o.blu || '#1e88e5', { rough: .5 }), pur = mat(o.pur || '#8e24aa', { rough: .5 });
  // slide: platform top 6, chute toward +z
  const sl = new THREE.Group(); const TOP = 6;
  const plat = box(3.2, .4, 3.2, blu, .08); plat.position.set(0, TOP - .2, 0); sl.add(plat);
  for (const [x, z] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) { const p = cyl(.18, .18, TOP + 4.2, red, 10); p.position.set(x, (TOP + 4.2) / 2, z); sl.add(p); }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.7, 1.7, 4), yel); roof.position.set(0, TOP + 5.0, 0); roof.rotation.y = Math.PI / 4; sl.add(roof);
  for (const s of [-1, 1]) { const rl = box(.16, .16, 3.0, red); rl.position.set(s * 1.4, TOP + 1.3, 0); sl.add(rl); }
  const len = Math.hypot(TOP - .8, 8); const ch = box(2.3, .25, len, yel, .08); ch.position.set(0, (TOP + .8) / 2 - .1, 1.6 + 4); ch.rotation.x = Math.atan2(TOP - .8, 8); sl.add(ch);
  for (const s of [-1, 1]) { const sd = box(.2, .7, len, yel, .05); sd.position.set(s * 1.15, (TOP + .8) / 2 + .25, 1.6 + 4); sd.rotation.x = ch.rotation.x; sl.add(sd); }
  for (const s of [-1, 1]) { const rl = box(.2, TOP + .6, .2, red); rl.position.set(s * .9, (TOP + .6) / 2, -2.1); sl.add(rl); }
  for (let i = 1; i < 6; i++) { const rg = box(1.8, .14, .18, mat('#fafafa')); rg.position.set(0, i * TOP / 6, -2.1); sl.add(rg); }
  R.slide = sl; R.slideTop = TOP;
  // swings: two seats on pivots
  const sw = new THREE.Group(); for (const x of [-4, 4]) for (const z of [-1, 1]) { const l = box(.25, 8.6, .25, pur); l.position.set(x, 4.1, z * 1.6); l.rotation.x = z * .18; sw.add(l); } const bar = box(8.4, .3, .3, pur); bar.position.y = 8.2; sw.add(bar);
  R.pivots = [-1.8, 1.8].map(x => { const pv = new THREE.Group(); pv.position.set(x, 8.1, 0); const seat = box(1.6, .2, .8, mat('#263238')); seat.position.set(0, -6.1, 0); pv.add(seat); for (const s of [-.7, .7]) { const rp = box(.06, 6.1, .06, mat('#9e9e9e')); rp.position.set(s, -3.05, 0); pv.add(rp); } sw.add(pv); return pv; });
  R.swings = sw;
  // monkey bars
  const mb = new THREE.Group(); for (const x of [-4, 4]) for (const z of [-.9, .9]) { const p = cyl(.16, .16, 6, mat('#43a047', { rough: .5 }), 8); p.position.set(x, 3, z); mb.add(p); }
  for (const z of [-.9, .9]) { const rl = cyl(.13, .13, 8, mat('#43a047', { rough: .5 }), 8); rl.rotation.z = Math.PI / 2; rl.position.set(0, 6, z); mb.add(rl); }
  for (let i = 0; i < 8; i++) { const rg = cyl(.08, .08, 1.8, mat('#fdd835'), 6); rg.rotation.x = Math.PI / 2; rg.position.set(-3.5 + i, 6, 0); mb.add(rg); }
  R.bars = mb;
  // merry-go-round
  const mg = new THREE.Group(); const disc = cyl(3, 3, .35, mat('#ffffff', { rough: .5, map: canvasTex(256, 256, (x, W, H) => { const cs = ['#e53935', '#fdd835', '#1e88e5', '#43a047']; for (let i = 0; i < 8; i++) { x.fillStyle = cs[i % 4]; x.beginPath(); x.moveTo(W / 2, H / 2); x.arc(W / 2, H / 2, W / 2, i * Math.PI / 4, (i + 1) * Math.PI / 4); x.fill(); } }) }), 32); disc.position.y = .7; mg.add(disc);
  const pole = cyl(.2, .2, 2.4, mat('#9e9e9e', { metal: .6 }), 8); pole.position.y = 1.9; mg.add(pole);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const h = cyl(.09, .09, 2.6, mat('#9e9e9e', { metal: .6 }), 6); h.rotation.z = Math.PI / 2; h.rotation.y = a; h.position.set(Math.cos(a) * 1.3, 2.4, -Math.sin(a) * 1.3); mg.add(h); }
  R.round = mg;
  for (const g of [sl, sw, mb, mg]) g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  const L = o.layout || { slide: [5, -3], swings: [-6.5, -3.5], bars: [.5, -10], round: [-1.5, 5.5] };
  for (const k of ['slide', 'swings', 'bars', 'round']) { const [x, z] = L[k]; R[k].position.set(cx + x, 0, cz + z); c.scene.add(R[k]); }
  R.L = L; return R;
}
function skyAndLight(c, focus) { const { scene } = c; scene.add(K.skyDome('#3aa0ff', '#9ad7ff', '#d8f1ff', { clouds: 16 })); scene.add(K.mountains(14, 420)); const L = K.dayLook(scene, { focus, shadow: 42 }); scene.add(K.ground(1400, '#7bd35a')); return L; }
// school playground; o.gone hides everything (later the area is plain grass)
function park(c, o = {}) {
  const { scene } = c; const r = rng(21); skyAndLight(c, [0, 0, 0]);
  const school = new THREE.Group(); const sb = box(60, 14, 12, mat('#ffcc80', { rough: .8 })); sb.position.y = 7; school.add(sb); const rf = box(62, 1.2, 13, mat('#e53935')); rf.position.y = 14.4; school.add(rf);
  for (let i = 0; i < 12; i++) { if (i === 5 || i === 6) continue; const wd = box(3.4, 3, .2, mat('#a9dcff', { rough: .1, metal: .1 }), .1); wd.position.set(-27.5 + i * 5, 8, 6.05); school.add(wd); }
  const dr = box(6, 6.5, .3, mat('#1e88e5', { rough: .4 })); dr.position.set(0, 3.25, 6.1); school.add(dr);
  const sg = K.sign('SUNNY HILLS SCHOOL', 22, 2.8, { bg: '#ffffff', color: '#e53935', size: 92, border: '#e53935' }); sg.position.set(0, 11.2, 6.2); school.add(sg);
  school.position.set(0, 0, -42); scene.add(school);
  const sand = new THREE.Mesh(new THREE.CircleGeometry(14, 56), mat('#f3dcaa', { rough: 1 })); sand.rotation.x = -Math.PI / 2; sand.position.set(0, .03, 0); sand.receiveShadow = true; scene.add(sand);
  scene.add(K.grass({ cx: 0, cz: 0, r: 46, n: 48000, exclude: (x, z) => x * x + z * z < 14.4 * 14.4 || z < -35 }));
  const fill = K.grass({ cx: 0, cz: 0, r: 14.4, n: 15000 }); fill.visible = false; scene.add(fill);
  const trees = []; for (let i = 0; i < 8; i++) { const t = K.roundTree(1.1 + r() * .3, ['#5cb85c', '#4caf50', '#7cc94a'][i % 3], r); const a = -2.6 + i * .75; t.position.set(Math.cos(a) * 27, 0, Math.sin(a) * 22 - 4); scene.add(t); trees.push(t); }
  const P = playground(c, 0, 0);
  if (o.gone) { ['slide', 'swings', 'bars', 'round'].forEach(k => P[k].visible = false); sand.visible = false; fill.visible = true; }
  return { ...P, sand, fill, trees };
}
// empty lot with the junk mountain at J; o.newPlay builds the new playground there instead
const J = [0, 0, -12];
function lot(c, o = {}) {
  const { scene } = c; const r = rng(44); skyAndLight(c, [0, 0, -6]);
  const HC = ['#ffd6a5', '#caffbf', '#9bf6ff', '#ffc6ff', '#bdb2ff', '#ffadad'], RC = ['#ef476f', '#118ab2', '#06d6a0', '#8338ec', '#ff8500', '#3a86ff'];
  for (let i = 0; i < 7; i++) { const h = house1({ color: HC[i % 6], roof: RC[(i + 2) % 6], door: RC[i % 6], w: 13, h: 7.5, trim: '#ffffff' }); h.userData.windows?.forEach(wd => { wd.material.emissiveIntensity = 0; wd.material.color.set('#a9dcff'); }); if (h.userData.porchLight) h.userData.porchLight.visible = false; h.position.set(-48 + i * 16, 0, -44); scene.add(h); }
  const R = {};
  const dirt = new THREE.Mesh(new THREE.CircleGeometry(15, 56), mat('#b08a5e', { rough: 1 })); dirt.rotation.x = -Math.PI / 2; dirt.position.set(J[0], .03, J[2]); dirt.receiveShadow = true; scene.add(dirt); R.dirt = dirt;
  scene.add(K.grass({ cx: 0, cz: -6, r: 48, n: 50000, exclude: (x, z) => (x - J[0]) ** 2 + (z - J[2]) ** 2 < 15.4 * 15.4 || z < -36 }));
  for (let i = 0; i < 6; i++) { const t = K.roundTree(1.2 + r() * .3, ['#5cb85c', '#4caf50', '#7cc94a'][i % 3], r); t.position.set((i % 2 ? 1 : -1) * (24 + r() * 6), 0, -26 + Math.floor(i / 2) * 12); scene.add(t); }
  if (o.junk !== false) {
    const mt = new THREE.Group(); const N = 900; const geo = new THREE.BoxGeometry(1, 1, 1); const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: .9 }), N); im.castShadow = true; im.receiveShadow = true;
    const JC = ['#8d6e63', '#9e9e9e', '#795548', '#b5642e', '#78909c', '#a1887f', '#607d8b', '#c0a080', '#6d4c41', '#bdbdbd'];
    const col = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
    for (let i = 0; i < N; i++) { const rr = Math.sqrt(r()) * 12, th = r() * 6.28, hh = Math.max(0, 11 * (1 - rr / 12)) * (.8 + r() * .2); const s = .8 + r() * 1.8; E.set(r() * 3, r() * 3, r() * 3); Q.setFromEuler(E); M.compose(new THREE.Vector3(Math.cos(th) * rr, hh, Math.sin(th) * rr), Q, new THREE.Vector3(s, s * (.5 + r() * .6), s * (.6 + r() * .8))); im.setMatrixAt(i, M); col.set(JC[i % JC.length]); im.setColorAt(i, col); }
    mt.add(im);
    const tg = new THREE.TorusGeometry(.8, .34, 10, 20); const ti = new THREE.InstancedMesh(tg, mat('#263238', { rough: .9 }), 60); ti.castShadow = true;
    for (let i = 0; i < 60; i++) { const rr = 3 + r() * 9, th = r() * 6.28, hh = Math.max(0, 11 * (1 - rr / 12)) + .3; E.set(r() * 3, r() * 3, 0); Q.setFromEuler(E); M.compose(new THREE.Vector3(Math.cos(th) * rr, hh, Math.sin(th) * rr), Q, new THREE.Vector3(1, 1, 1)); ti.setMatrixAt(i, M); } mt.add(ti);
    const fr = box(2.2, 4.2, 2, mat('#eceff1', { rough: .6 }), .2); fr.position.set(-2.5, 9.0, 4.2); fr.rotation.set(.3, .4, .25); fr.castShadow = true; mt.add(fr);
    const cc = couch('#9fa86f'); cc.position.set(4.5, 5.6, 5.0); cc.rotation.set(.25, -.6, .15); mt.add(cc);
    const t1 = tv(); t1.position.set(.8, 10.2, 1.5); t1.rotation.set(.2, .3, -.2); mt.add(t1);
    mt.position.set(J[0], 0, J[2]); scene.add(mt); R.mt = mt;
    const sgp = new THREE.Group(); const post = box(.3, 4.6, .3, mat('#8d6e63')); post.position.y = 2.3; sgp.add(post); const s1 = K.sign('FUTURE PLAYGROUND', 5.4, 1.5, { bg: '#ffffff', color: '#1e88e5', size: 72, border: '#1e88e5' }); s1.position.y = 4.6; sgp.add(s1); sgp.traverse(m => { if (m.isMesh) m.castShadow = true; }); sgp.position.set(o.signAt ? o.signAt[0] : -1.6, 0, o.signAt ? o.signAt[1] : 6.6); sgp.rotation.y = .1; sgp.visible = !!o.sign; scene.add(sgp); R.sign = sgp;
  }
  if (o.newPlay) {
    R.dirt.visible = false; const sand = new THREE.Mesh(new THREE.CircleGeometry(15, 56), mat('#f3dcaa', { rough: 1 })); sand.rotation.x = -Math.PI / 2; sand.position.set(J[0], .04, J[2]); sand.receiveShadow = true; scene.add(sand);
    Object.assign(R, playground(c, J[0], J[2], { red: '#ff4081', yel: '#ffeb3b', blu: '#00b0ff', pur: '#7c4dff', layout: { slide: [6, -3], swings: [-6, -4], bars: [0, -10.5], round: [-1, 6] } }));
    for (let i = 0; i < 6; i++) { const b = K.balloon(['#ff5252', '#40c4ff', '#ffd740', '#69f0ae', '#e040fb', '#ff6e40'][i], 6 + (i % 3)); b.position.set((i < 3 ? -16 : 16) + (i % 3) * .6, 0, J[2] + 4 + (i % 3) * 1.2); scene.add(b); }
  }
  return R;
}
// a kid sitting on the ground (or on a seat when y is given)
function sitDown(p, s, y = 0) { p.sit(); p.position.y = y - 1.52 * s; }

export const SHOTS = {
  // ---------------- L0 ----------------
  hook_snap(c) {
    const Y = yard(c, { tv: false, bits: false }); const o = rafi(c, ...Y_R, .95); const sn = snapFx(c, 2); const ts = w(c, 'snapped', 0, .8);
    return t => { frame(c, t, [[Y_R[0], Y_R[2]], [C1[0] + 1.5, C1[2]]], { az: .4, margin: 2.2, hy: 4.4 });
      o.reset(); o.idle(t); snapPose(o, t, ts); sn(t, ts, o); o.setFace(t > ts ? 'smug' : 'determined'); popAt(c, 'SNAP!', YEL, [Y_R[0] + 2.2, 6.6, Y_R[2] + 1.4], ts, t, 0, 130); };
  },
  hook_poof(c) {
    const Y = yard(c, { tv: false, bits: false }); const o = rafi(c, ...Y_R, .95); const pf = poofFx(c, 3); const tp = .12;
    return t => { frame(c, t, [[Y_R[0], Y_R[2]], [C1[0], C1[2]]], { az: .35, margin: 1.5, hy: 4.0, fy: .36 });
      vanish(Y.c1, t, tp); pf(t, tp, [C1[0], 1.4, C1[2]], 2.4);
      o.reset(); o.idle(t); snapPose(o, t, -1, .1); o.setFace(t > tp + .25 ? 'happy' : 'shock'); popAt(c, 'POOF!', GRN, [C1[0], 5.6, C1[2]], tp + .05, t, 0, 140); };
  },
  // ---------------- L1 ----------------
  rafi_intro(c) {
    const g = room(c); const P = [-2.4, 0, 3.2]; const o = rafi(c, ...P, .25);
    return t => { frame(c, t, [[P[0], P[2]], [P_B[0], P_B[2]]], { az: .12, margin: 1.7 }); stinkAnim(g, t); o.reset(); o.idle(t); o.wave(t, 'R'); o.blinkAt(t, 'happy'); popAt(c, 'MESSY ROOM', RED, [P_B[0], 4.8, P_B[2]], w(c, 'mess', 0, 1.6) - .1, t, 0, 105); };
  },
  // ---------------- L2 ----------------
  sock_snap(c) {
    const g = room(c); const o = rafi(c, ...R_B, 1.0); const sn = snapFx(c, 4); const ts = w(c, 'snapped', 0, .9);
    return t => { frame(c, t, [[R_B[0], R_B[2]], [P_B[0], P_B[2]]], { az: .4, margin: 1.6 }); stinkAnim(g, t);
      o.reset(); o.idle(t); snapPose(o, t, ts); sn(t, ts, o); o.setFace(t > ts ? 'smug' : 'determined'); popAt(c, 'SNAP!', YEL, [R_B[0] + 2.2, 6.4, R_B[2] + 1.2], ts, t, 0, 130); popAt(c, 'DIRTY SOCKS', RED, [P_B[0], 4.6, P_B[2]], w(c, 'dirty', 0, 2.0), t, 0, 95); };
  },
  // ---------------- L3 ----------------
  sock_poof(c) {
    const g = room(c); const o = rafi(c, ...R_B, 1.0); const pf = poofFx(c, 5); const tp = Math.max(.05, w(c, 'poof', 0, .1));
    return t => { frame(c, t, [[R_B[0], R_B[2]], [P_B[0], P_B[2]]], { az: .15, margin: 1.6, hy: 4.0 });
      stinkAnim(g, t); vanish(g, t, tp); pf(t, tp, [P_B[0], 1.0, P_B[2]], 2.4);
      o.reset(); o.idle(t); snapPose(o, t, -1, .2); o.setFace(t > tp + .3 ? 'happy' : 'shock'); popAt(c, 'POOF!', GRN, [P_B[0], 5.2, P_B[2]], tp, t, 0, 140); popAt(c, 'GONE!', GRN, [P_B[0], 3.4, P_B[2]], w(c, 'gone', 0, 1.0), t, 0, 110); };
  },
  // ---------------- L4 ----------------
  mom_clean(c) {
    room(c, false); const m = mom(c, -4.2, 0, -1.2, .55); const o = rafi(c, 1.6, 0, 2.8, -.35); const sp = K.sparkles(50, '#ffffff', 6); c.scene.add(sp); const tc = w(c, 'clean', 0, 1.6);
    return t => { frame(c, t, [[-4.2, -1.2], [1.6, 2.8]], { az: .05, margin: 1.7, hy: 4.8 });
      m.reset(); m.idle(t); m.talk(t, 'happy', 1); m.userData.armL.rotation.z = -.9; m.userData.armR.rotation.z = .9; o.reset(); o.idle(t); o.blinkAt(t, 'smug');
      sp.visible = t > tc - .1; sp.position.set(P_B[0], 2.0, P_B[2]); sp.burst(((t - tc) % 1.1 + 1.1) % 1.1 + .05, 4); popAt(c, 'SO CLEAN!', GRN, [-1.3, 7.8, .8], tc - .1, t, 0, 115); };
  },
  // ---------------- L5 ----------------
  pay_five(c) {
    yard(c, { bits: false }); const n = neigh(c, -2.4, 0, 3.0, .55); const o = rafi(c, 1.8, 0, 6.2, -.5); const tf = w(c, 'five', 0, 1.0); const b = bill(); holdIn(n, b, 'R', [0, -2.25, .35]);
    return t => { frame(c, t, [[-2.4, 3.0], [1.8, 6.2]], { az: .25, hy: 4.8, margin: 1.9 });
      n.reset(); n.idle(t); n.userData.armR.rotation.x = -1.4 * smooth(tf - .4, tf, t); b.rotation.x = -n.userData.armR.rotation.x; b.visible = t > tf - .3; n.blinkAt(t, 'smile');
      o.reset(); o.idle(t); o.userData.head.rotation.y = -.25; o.blinkAt(t, t > tf ? 'happy' : 'smile'); popAt(c, '+$5', GRN, [-2.4, 7.2, 3.0], tf, t, 0, 140); if (t > tf) setCounter(c, 5, tf, t); };
  },
  junk_snap(c) {
    const Y = yard(c); const JR = [-3.6, 0, -1.2]; const o = rafi(c, ...JR, .5); const sn = snapFx(c, 7); const pf = poofFx(c, 8); const td = w(c, 'disappear', 0, .6); const ts = Math.max(.25, td - .25);
    return t => { frame(c, t, [[JR[0], JR[2]], [JB[0], JB[2]]], { az: -.2, margin: 2.0, hy: 4.2 }); setCounter(c, 5, -1, t);
      o.reset(); o.idle(t); snapPose(o, t, ts); o.rotation.y = .5 + .35 * smooth(0, ts - .3, t); sn(t, ts, o); o.setFace(t > ts ? 'smug' : 'determined');
      vanish(Y.bits, t, td); pf(t, td, [JB[0], 1.2, JB[2]], 1.8); popAt(c, 'POOF!', GRN, [JB[0], 4.8, JB[2]], td, t, 0, 130); };
  },
  // ---------------- L6 ----------------
  poof_couch(c) {
    const Y = yard(c, { bits: false }); const o = rafi(c, 1.5, 0, 2.5, 1.3); const p1 = poofFx(c, 9, '#ddd6ee'), p2 = poofFx(c, 10, '#ddd6ee'), p3 = poofFx(c, 11, '#ddd6ee');
    const t1 = w(c, 'couches', 0, .3), t2 = t1 + .3, t3 = w(c, 'tvs', 0, 1.0);
    return t => { frame(c, t, [[1.5, 2.5], [C1[0], C1[2]], [TVS[0], TVS[2]]], { az: .15, margin: 2.0, hy: 4.2 }); setCounter(c, 5, -1, t);
      vanish(Y.c1, t, t1); p1(t, t1, [C1[0], 1.4, C1[2]], 1.9); vanish(Y.c2, t, t2); p2(t, t2, [C2[0], 1.4, C2[2]], 1.9); vanish(Y.tv, t, t3); p3(t, t3, [TVS[0], 1.8, TVS[2]], 1.7);
      o.reset(); o.idle(t); snapPose(o, t, t1 - .05); o.blinkAt(t, 'smug'); popAt(c, 'COUCHES', GRN, [5.5, 5.6, -3.8], t1, t, -.06, 100); popAt(c, 'TVS', GRN, [TVS[0], 2.6, TVS[2]], t3, t, .1, 110); };
  },
  poof_car(c) {
    const Y = yard(c, { bits: false, couch: false, tv: false }); const o = rafi(c, -2.0, 0, 3.4, -.9); const sn = snapFx(c, 12); const pf = poofFx(c, 13); const tc = w(c, 'car', 0, .7);
    return t => { frame(c, t, [[-2.0, 3.4], [CAR[0], CAR[2]]], { az: -.55, margin: 1.5, hy: 4.2 }); setCounter(c, 5, -1, t);
      o.reset(); o.idle(t); snapPose(o, t, tc - .08); sn(t, tc - .08, o); o.setFace(t > tc ? 'happy' : 'determined');
      vanish(Y.car, t, tc); pf(t, tc, [CAR[0], 1.8, CAR[2]], 3.4); popAt(c, 'RUSTY CAR', RED, [CAR[0], 5.4, CAR[2]], .1, t, 0, 100); };
  },
  // ---------------- L7 ----------------
  money_400(c) {
    kitchenB(c); const o = rafi(c, ...Z_K, 0); const m = mom(c, ...M_K, .9);
    const stacks = [0, 1, 2].map(i => { const s = box(1.6, 1, .8, mat('#ffffff', { rough: .6, map: K.signTex('$ $ $', { bg: '#81c784', color: '#1b5e20', size: 110, border: '#2e7d32', w: 512, h: 256 }) }), .05); s.position.set(.9 + i * 1.25, 0, -1.2); s.rotation.y = -.2; c.scene.add(s); return s; });
    const sp = K.sparkles(60, '#b9f6ca', 12); c.scene.add(sp); const td = w(c, 'dollars', 0, c.I.dur - .4); const tend = Math.min(c.I.dur - .3, td + .1);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [M_K[0], M_K[2]]], { az: .12, hy: 4.8, margin: 2.4, dx: .7 });
      const u = smooth(.05, tend, t); const v = 5 + Math.round(u * 79) * 5; const done = v >= 400;
      o.reset(); if (done) o.cheer(t); else o.idle(t); o.setFace(done ? 'happy' : 'smug'); m.reset(); if (done) m.cheer(t + .2); else m.idle(t); m.setFace(done ? 'happy' : 'shock');
      stacks.forEach((s, i) => { const h = .1 + 1.4 * clamp(u * 3 - i); s.scale.y = h; s.position.y = TB.top + h / 2; });
      sp.visible = done; if (done) { sp.position.set(0, 6.5, -1); sp.burst((t - tend) + .05, 5); }
      c.ov.counter = { value: v, dir: 1, pop: done ? Math.max(0, 1 - (t - tend) / .2) : 0 }; };
  },
  // ---------------- L8 ----------------
  vanish_kid(c) {
    S.schoolyard(c); const P = [4.0, 0, 6.0]; const o = rafi(c, ...P, 0); const tq = w(c, 'vanish', 0, 1.0);
    const ks = [[1.6, 3.4, .5, 3], [6.4, 3.4, -.5, 4], [.6, .6, .4, 5], [7.4, .6, -.4, 6]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry));
    const sp = K.sparkles(60, '#fff3a0', 11); c.scene.add(sp);
    return t => { frame(c, t, [[P[0], P[2]]], { az: 0, margin: 4.4 });
      o.reset(); o.cheer(t); o.setFace('happy'); ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .7); q.setFace('happy'); });
      sp.visible = t > tq; sp.position.set(4, 7.5, 6); sp.burst(((t - tq) % 1.0 + 1) % 1.0 + .05, 5); popAt(c, 'VANISH KID', GRN, [4.0, 7.8, 6.0], tq, t, 0, 115); };
  },
  // ---------------- L9 ----------------
  recess_snap(c) {
    const P = park(c); const o = rafi(c, 2.0, 0, 9.5, -.3); const sn = snapFx(c, 14); const pf = poofFx(c, 15), pf2 = poofFx(c, 16);
    const ball = sphere(.8, mat('#e53935', { rough: .4 }), 20); ball.position.set(-3.2, .8, 8.6); ball.castShadow = true; c.scene.add(ball);
    const can = cyl(.9, .8, 2.4, mat('#43a047', { rough: .5 }), 16); can.position.set(5.6, 1.2, 6.0); can.castShadow = true; c.scene.add(can);
    const ks = [[-5.0, 2.0, .5, 21], [4.0, 1.0, -.3, 22]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry));
    const tb = w(c, 'bored', 0, 1.0), t1 = w(c, 'snapping', 0, 2.2), t2 = t1 + .9;
    return t => { frame(c, t, [[2.0, 9.5], [-5.0, 2.0], [4.0, 1.0]], { az: .1, margin: 1.6, hy: 4.6 });
      o.reset(); o.idle(t); if (t < t1 - .4) { o.setFace(t > tb ? 'sad' : 'smile'); o.userData.head.rotation.x = .12; } else { snapPose(o, t, t1); o.rotation.y = -.3 + .9 * smooth(t1 + .2, t2 - .2, t); o.setFace('smug'); }
      sn(t, t1, o); sn(t, t2, o); vanish(ball, t, t1); pf(t, t1, [-3.2, 1, 8.6], 1.4); vanish(can, t, t2); pf2(t, t2, [5.6, 1.2, 6.0], 1.6);
      ks.forEach((q, i) => { q.reset(); q.idle(t + i); q.setFace(t > t1 ? 'shock' : 'smile'); });
      popAt(c, 'BORED...', BLU, [2.0, 7.4, 9.5], tb, t, 0, 105); if (t > t1) popAt(c, 'SNAP!', YEL, [0, 6.6, 7], t1, t, -.1, 120); if (t > t2) popAt(c, 'SNAP!', YEL, [4, 6.6, 7], t2, t, .1, 120); };
  },
  // ---------------- L10 ----------------
  swings_gone(c) {
    const P = park(c); P.trees.forEach(tr => { if (tr.position.z > 0) tr.visible = false; }); const sw = P.L.swings; const ks = [[sw[0] - 2.8, sw[1] + 5.0, .3, 23], [sw[0] + 3.0, sw[1] + 5.6, -.3, 24]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry)); const pf = poofFx(c, 17); const td = w(c, 'disappeared', 0, .5);
    return t => { frame(c, t, [[sw[0] - 4, sw[1]], [sw[0] + 4, sw[1]], [sw[0] - 2.8, sw[1] + 5.0], [sw[0] + 3.0, sw[1] + 5.6]], { az: .1, margin: 1.4, hy: 5.0 });
      vanish(P.swings, t, td); pf(t, td, [sw[0], 4, sw[1]], 4.0); P.pivots.forEach((p, i) => p.rotation.x = Math.sin(t * 2.2 + i) * .25);
      ks.forEach((q, i) => { q.reset(); q.idle(t + i); q.setFace(t > td + .1 ? 'shock' : 'smile'); if (t > td + .1) { q.userData.armL.rotation.z = -1.0; q.userData.armR.rotation.z = 1.0; } }); popAt(c, 'POOF!', GRN, [sw[0], 9.5, sw[1]], td, t, 0, 130); };
  },
  slide_gone(c) {
    const P = park(c); P.trees.forEach(tr => { if (tr.position.z > 0) tr.visible = false; }); P.swings.visible = false; const sl = P.L.slide; const o = rafi(c, sl[0] - 3.2, 0, sl[1] + 9.4, .45); const k = kid(c, 25, sl[0] + 3.4, 0, sl[1] + 9.0, -.5); const pf = poofFx(c, 18); const sn = snapFx(c, 19); const ts = w(c, 'slide', 0, .6);
    return t => { frame(c, t, [[sl[0], sl[1]], [sl[0] - 3.2, sl[1] + 9.4], [sl[0] + 3.4, sl[1] + 9.0]], { az: .05, margin: 1.9, hy: 5.2 });
      o.reset(); o.idle(t); snapPose(o, t, ts - .1); sn(t, ts - .1, o); o.setFace('smug'); vanish(P.slide, t, ts); pf(t, ts, [sl[0], 4.5, sl[1] + 2], 4.5);
      k.reset(); k.idle(t); k.setFace(t > ts + .1 ? 'shock' : 'smile'); popAt(c, 'POOF!', GRN, [sl[0], 10.5, sl[1]], ts, t, 0, 130); };
  },
  // ---------------- L11 ----------------
  playground_gone(c) {
    const P = park(c); P.swings.visible = false; P.slide.visible = false; const pf = poofFx(c, 20), pf2 = poofFx(c, 21), pf3 = poofFx(c, 22, '#fff3c4'); const tg = w(c, 'gone', 0, 1.2); const t1 = .1, t2 = .35, t3 = .6;
    c.wide = true; const o = rafi(c, 1.5, 0, -15.5, 0); const ks = [[-5.0, -16.0, .2, 26], [6.0, -16.5, -.2, 27]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry));
    return t => { cam(c, t, [0, 17, 27], [0, 1.5, -5], 44, .04);
      vanish(P.round, t, t1); pf(t, t1, [-1.5, 1.6, 5.5], 3.0); vanish(P.bars, t, t2); pf2(t, t2, [.5, 4, -10], 2.6);
      const ks2 = 1 - smooth(t3, t3 + .14, t); P.sand.scale.setScalar(Math.max(ks2, 1e-4)); P.sand.visible = ks2 > .002; P.fill.visible = t > t3 + .05;
      o.reset(); o.idle(t); o.setFace('nervous'); ks.forEach((q, i) => { q.reset(); q.idle(t + i); q.setFace('shock'); q.userData.armL.rotation.z = -1.0; q.userData.armR.rotation.z = 1.0; }); popAt(c, 'GONE!', RED, [0, 8, 0], tg, t, 0, 140); };
  },
  // ---------------- L12 ----------------
  kids_sad(c) {
    park(c, { gone: true }); const L = [[-3.6, 3.0, .35, 28], [3.2, 1.4, -.35, 29], [-.4, -1.6, 0, 30], [5.0, -3.0, -.4, 31]]; const ks = L.map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry)); const o = rafi(c, -6.4, 0, 6.6, .5);
    return t => { frame(c, t, [...L.map(p => [p[0], p[1]]), [-6.4, 6.6]], { az: .1, margin: 1.5, hy: 4.4 });
      ks.forEach((q, i) => { q.reset(); q.idle(t + i, .5); q.userData.head.rotation.x = .2; q.setFace('sad'); }); o.reset(); o.idle(t); o.setFace('nervous'); popAt(c, 'NOWHERE TO PLAY', RED, [0, 8.4, 1], .3, t, 0, 95); };
  },
  // ---------------- L13 ----------------
  pockets(c) {
    park(c, { gone: true }); const P = [1.0, 0, 6.0]; const o = rafi(c, ...P, .1); const tp = w(c, 'pockets', 0, 1.2);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .1, margin: 1.9 }); o.reset(); o.idle(t); pocketPose(o, smooth(tp - .7, tp - .2, t)); o.setFace('determined'); popAt(c, 'NO MORE SNAPS', RED, [P[0], 7.6, P[2]], tp, t, 0, 100); };
  },
  // ---------------- L14 ----------------
  empty_grass(c) {
    park(c, { gone: true }); const L = [[-3.0, 2.0, .5, 32], [2.6, 1.2, -.4, 33], [-.2, -2.6, .1, 34], [4.6, -3.0, -.5, 35]]; const ks = L.map(([x, z, ry, i]) => { const k = kid(c, i, x, 0, z, ry); return k; }); const o = rafi(c, -5.6, 0, 5.4, .55);
    return t => { frame(c, t, [...L.map(p => [p[0], p[1]]), [-5.6, 5.4]], { az: .15, margin: 1.5, hy: 2.8, fy: .36, tilt: .55 });
      ks.forEach((q, i) => { q.reset(); sitDown(q, .86); q.idle(t + i, .4); q.userData.head.rotation.x = .2; q.setFace(i % 2 ? 'sad' : 'blink'); if (i % 2 === 0) q.blinkAt(t + i, 'sad'); }); o.reset(); sitDown(o, KS); o.idle(t, .4); pocketPose(o); o.setFace('sad'); };
  },
  // ---------------- L15 ----------------
  town_plan(c) {
    lot(c, { sign: true, signAt: [-2.2, 7.0] }); c.dof = false; const my = mayor(c, 1.6, 0, 9.4, -.25); const o = rafi(c, 4.4, 0, 11.4, -.45); const tn = w(c, 'new', 0, 1.6);
    return t => { frame(c, t, [[1.6, 9.4], [4.4, 11.4], [-5.0, 7.0], [.6, 7.0]], { az: .1, margin: 1.5, hy: 5.0 });
      my.reset(); my.idle(t); my.talk(t, 'happy', 2); if (t > tn - .3) { my.userData.armR.rotation.z = 1.3; my.userData.armR.rotation.x = -.5; } my.userData.head.rotation.y = -.35; o.reset(); o.idle(t); pocketPose(o); o.userData.head.rotation.y = -.3; o.blinkAt(t, 'smile'); };
  },
  // ---------------- L16 ----------------
  junk_mountain(c) {
    lot(c); c.dof = false; const my = mayor(c, -1.6, 0, 9.4, -.2); const o = rafi(c, 1.5, 0, 10.0, .2); const tg = w(c, 'giant', 0, .3);
    return t => { const k = smooth(0, c.I.dur, t); cam(c, t, [0, 3.4, 27 + k * 1.5], [0, 4.6, -12], 42, .02, t > tg && t < tg + .4 ? .06 : 0);
      my.reset(); my.idle(t); lookUp(my, .25); my.setFace('nervous'); o.reset(); o.idle(t); pocketPose(o); lookUp(o, .3); o.setFace('shock'); popAt(c, 'JUNK MOUNTAIN', RED, [0, 16, -10], tg, t, 0, 110); };
  },
  // ---------------- L17 ----------------
  year_clean(c) {
    lot(c); const wk = worker(c, 3.6, 0, 6.6, -.45); const my = mayor(c, -2.0, 0, 8.6, .4); const sh = shovel(); holdIn(wk, sh, 'R', [0, -1.9, .3]); const ty = w(c, 'year', 0, 1.6);
    return t => { frame(c, t, [[3.6, 6.6], [-2.0, 8.6]], { az: .05, margin: 1.7, hy: 4.8 });
      wk.reset(); wk.idle(t); wk.userData.armR.rotation.x = -.5; if (t > ty - .5) { wk.userData.armL.rotation.z = -.6; wk.userData.armL.rotation.x = -.6; } wk.setFace(t > ty - .3 ? 'sad' : 'nervous'); sh.rotation.x = .5;
      my.reset(); my.idle(t); if (t > ty - .4) my.shrug(t); my.setFace('sad'); popAt(c, '1 WHOLE YEAR', RED, [.8, 8.4, 7.6], ty - .1, t, 0, 110); };
  },
  // ---------------- L18 ----------------
  hands_out(c) {
    lot(c); const P = [1.2, 0, 9.0]; const o = rafi(c, ...P, .05); const to = w(c, 'out', 0, 1.2);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .05, margin: 1.9, hy: 4.3 }); o.reset(); o.idle(t); const k = smooth(to - .5, to, t); pocketPose(o, 1 - k); if (k > 0) { o.userData.armL.rotation.z -= .5 * k; o.userData.armR.rotation.z += .5 * k; } o.setFace(t > to - .3 ? 'determined' : 'nervous'); };
  },
  // ---------------- L19 ----------------
  big_snap(c) {
    lot(c); const P = [2.2, 0, 8.6]; const o = rafi(c, ...P, 2.75); const sn = snapFx(c, 23); const ts = w(c, 'snap', 0, 1.2);
    return t => { cam(c, t, [9.0, 5.8, 23.5], [-6, 2.2, -8.0], 42, .05);
      o.reset(); o.idle(t); snapPose(o, t, ts); sn(t, ts, o); o.setFace('determined');
      popAt(c, 'SNAP!!!', YEL, [P[0], 7.8, P[2]], ts, t, 0, 140); };
  },
  // ---------------- L20 ----------------
  mountain_poof(c) {
    const R = lot(c); const pf = poofFx(c, 25); const td = w(c, 'disappeared', 0, 1.0); const o = rafi(c, 1.5, 0, 10.0, .15); const my = mayor(c, -1.6, 0, 9.4, -.2); c.dof = false;
    return t => { const k = smooth(0, c.I.dur, t); cam(c, t, [.5, 3.6, 28 - k * 1.5], [0, 4.8, -12], 42, .02, t > td && t < td + .5 ? .08 : 0);
      vanish(R.mt, t, td); pf(t, td, [J[0], 4, J[2]], 10);       o.reset(); if (t > td + .3) { o.cheer(t); o.setFace('happy'); } else { o.idle(t); snapPose(o, t, -1, .1); o.setFace('determined'); } my.reset(); my.idle(t); my.setFace(t > td + .2 ? 'shock' : 'nervous'); if (t > td + .2) { my.userData.armL.rotation.z = -1.1; my.userData.armR.rotation.z = 1.1; }
      popAt(c, 'POOF!!!', GRN, [0, 12, -10], td, t, 0, 150); };
  },
  // ---------------- L21 ----------------
  new_playground(c) {
    const R = lot(c, { junk: false, newPlay: true }); const L = [[-4.0, 4.0, .3, 36], [4.4, 3.4, -.3, 37], [-8.0, -2.0, .5, 38]]; const ks = L.map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry)); const o = rafi(c, .4, 0, 7.4, 0); const sp = K.sparkles(60, '#b9f6ca', 26); c.scene.add(sp); const tp = w(c, 'playground', 0, 1.0);
    return t => { frame(c, t, [[.4, 7.4], [-4.0, 4.0], [4.4, 3.4], [6, -15], [-6, -16]], { az: 0, margin: 1.4, hy: 5.4, fy: .34 });
      R.pivots.forEach((p, i) => p.rotation.x = Math.sin(t * 2.4 + i * 1.7) * .3); R.round.rotation.y = t * 1.2;
      ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .5); q.setFace('happy'); }); o.reset(); o.cheer(t + .3); o.setFace('happy'); sp.visible = t > tp; sp.position.set(0, 9, -6); sp.burst(((t - tp) % 1.1 + 1.1) % 1.1 + .05, 6); popAt(c, 'BEST PLAYGROUND', GRN, [0, 10.5, -4], tp, t, 0, 100); };
  },
  // ---------------- L22 ----------------
  kids_play(c) {
    const R = lot(c, { junk: false, newPlay: true }); const sl = R.L.slide, rd = R.L.round;
    const top = kid(c, 40, J[0] + sl[0], R.slideTop, J[2] + sl[1] + .2, .3, .8);
    const sw = kid(c, 41, 0, 0, 0, 0, .8); R.pivots[1].add(sw); sitDown(sw, .8, -6.0 + .1);
    const rk = [0, 1, 2].map(i => kid(c, 42 + i, 0, 0, 0, 0, .78)); const o = rafi(c, J[0] + rd[0] + 3.8, 0, J[2] + rd[1] + 5.6, -.3);
    return t => { frame(c, t, [[J[0] + sl[0], J[2] + sl[1]], [J[0] + rd[0], J[2] + rd[1]], [J[0] - 6, J[2] - 4], [J[0] + rd[0] + 3.8, J[2] + rd[1] + 5.6]], { az: .05, margin: 2.6, hy: 5.6, fy: .36 });
      R.pivots.forEach((p, i) => p.rotation.x = Math.sin(t * 2.4 + i * 1.7) * .32); R.round.rotation.y = t * 1.3;
      top.reset(); top.cheer(t); top.setFace('happy'); sw.reset(); sw.sit(); sw.userData.armL.rotation.z = -2.9; sw.userData.armR.rotation.z = 2.9; sw.setFace('happy');
      rk.forEach((q, i) => { const a = t * 1.3 + i * 2.09; q.position.set(J[0] + rd[0] + Math.cos(a) * 3.6, 0, J[2] + rd[1] - Math.sin(a) * 3.6); q.rotation.y = a + Math.PI; q.reset(); q.run(t + i); q.setFace('happy'); });
      o.reset(); o.cheer(t); o.setFace('happy'); };
  },
  // ---------------- L23 ----------------
  best_magic(c) {
    lot(c, { junk: false, newPlay: true }); const m = mom(c, -2.6, 0, 9.0, .4); const o = rafi(c, 1.8, 0, 10.6, -.35); const sp = K.sparkles(60, '#fff3a0', 27); c.scene.add(sp); const tm = w(c, 'magic', 0, 1.0);
    return t => { frame(c, t, [[-2.6, 9.0], [1.8, 10.6]], { az: .1, margin: 1.7, hy: 4.8 });
      m.reset(); m.idle(t); m.userData.head.rotation.y = .3; m.blinkAt(t, 'happy'); o.reset(); o.idle(t); o.userData.head.rotation.y = -.25; o.blinkAt(t + .5, 'happy');
      sp.visible = t > tm - .2; sp.position.set(-.4, 7.4, 9.6); sp.burst(((t - tm) % 1.0 + 1) % 1.0 + .05, 4); popAt(c, 'MAGIC', GRN, [-.4, 8.2, 9.6], tm, t, 0, 125); };
  },
  // ---------------- L24 ----------------
  rafi_ask(c) {
    lot(c, { junk: false, newPlay: true }); const P = [.6, 0, 9.6]; const o = rafi(c, ...P, -.05);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.05, margin: 1.9 }); o.reset(); o.idle(t); o.point('R'); o.blinkAt(t, 'smug'); c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); };
  },
};
