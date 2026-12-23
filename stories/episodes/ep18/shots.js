// Episode 18: "Zoom Kid" — every time Dev ties his shoes, he runs faster than a car.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
import { house as house1, car as car1 } from '/web/kit.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng, ease } = K;

// ---------- cast ----------
const KS = .78, MS = .62;
const MK = {
  dev: () => K.person({ style: 'hoodie', top: '#ff7043', topDark: '#e64a19', pants: '#1e3a8a', hair: 'default', hairColor: '#1a1110', skin: K.SKIN.brown, shoes: '#e53935', seed: .5 }),
  mia: (shoes = '#ffffff') => K.person({ top: '#ff6fb5', pants: '#7e57c2', hair: 'ponytail', hairColor: '#1a1110', bowColor: '#ffeb3b', skin: K.SKIN.brown, lashes: true, shoes, seed: 1.9 }),
  mom: () => K.person({ style: 'cardigan', top: '#26a69a', inner: '#ffffff', pants: '#37474f', hair: 'bun', hairColor: '#1a1110', skin: K.SKIN.brown, lashes: true, shoes: '#4e342e', seed: 1.4 }),
  neigh: () => K.person({ style: 'cardigan', top: '#9575cd', inner: '#ffffff', pants: '#455a64', hair: 'gray', hairColor: '#d0d0d0', skin: K.SKIN.light, glasses: true, shoes: '#3e2723', seed: 2.4 }),
  teach: () => K.person({ style: 'cardigan', top: '#ef5350', inner: '#ffffff', pants: '#3e2723', hair: 'bun', hairColor: '#8a4b22', skin: K.SKIN.light, lashes: true, glasses: true, shoes: '#212121', seed: 2.2 }),
  mail: () => K.person({ top: '#1565c0', pants: '#0d47a1', hair: 'cap', capColor: '#1565c0', skin: K.SKIN.tan, shoes: '#111111', seed: 3.1 }),
};

// ---------- helpers ----------
const YEL = '#ffd84a', GRN = '#7dff7a', RED = '#ff8a80', BLU = '#8fd8ff', ORG = '#ffb74d', PNK = '#ff9ad5';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
// sneakers get white soles (the default dark sole reads as a black box when the feet face the camera)
function whiteSole(p) { p.traverse(m => { if (m.isMesh && m.material?.color && m.material.color.getHexString() === '3a3a3a' && Math.abs(m.position.y + 1.98) < .01) { m.material = m.material.clone(); m.material.color.set('#f2f2f2'); } }); return p; }
const dev = (c, x, y, z, ry = 0) => add(c, whiteSole(MK.dev()), x, y, z, ry, KS);
const mia = (c, x, y, z, ry = 0, shoes) => add(c, whiteSole(MK.mia(shoes)), x, y, z, ry, MS);
const mom = (c, x, y, z, ry = 0) => add(c, MK.mom(), x, y, z, ry, 1.0);
const neigh = (c, x, y, z, ry = 0) => add(c, MK.neigh(), x, y, z, ry, 1.0);
const teach = (c, x, y, z, ry = 0) => add(c, MK.teach(), x, y, z, ry, 1.0);
const mailer = (c, x, y, z, ry = 0) => add(c, MK.mail(), x, y, z, ry, 1.0);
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
function sparks(c, seed = 1, color = '#fff3a0') { const sp = K.sparkles(44, color, seed); sp.visible = false; c.scene.add(sp);
  return (t, t0, pos, spread = 4) => { const a = t - t0; if (a < 0 || a > 1.0) { sp.visible = false; return; } sp.visible = true; sp.position.set(...pos); sp.burst(a + .03, spread); }; }
const pop01 = (t, t0, d = .35) => { const u = clamp((t - t0) / d); return u <= 0 ? 0 : u < 1 ? ease(u) * (1 + .25 * Math.sin(u * Math.PI)) : 1; };
// sit on the floor, lean over the feet and tie the laces
function tiePose(p, s, t, y = 0) { sitDown(p, s, y); const u = p.userData; u.torso.rotation.x = .3; u.head.rotation.x = .12;
  u.head.rotation.y = -.55; u.armR.rotation.x = -1.05 + Math.sin(t * 11) * .1; u.armL.rotation.x = -1.05 + Math.cos(t * 11) * .1; u.armR.rotation.z = -.18; u.armL.rotation.z = .18; }
// super-speed run: big lean, fast legs
function zoomPose(p, t) { p.walk(t, 3.2, 1.15); p.userData.torso.rotation.x = .38; p.userData.armL.rotation.x *= 1.2; }
// a puff trail of dust behind a runner
function dustTrail(c, n = 14, col = '#e8e0d0') { const m = new THREE.MeshStandardMaterial({ color: col, roughness: 1, transparent: true, opacity: .7 }); const ps = Array.from({ length: n }, () => { const s = sphere(.6, m, 10); c.scene.add(s); return s; });
  return (x, z, dir, t) => ps.forEach((s, i) => { const k = (i + (t * 9) % 1) / n; s.position.set(x - dir * (1 + k * 9), .5 + k * 1.4, z + Math.sin(i * 2.3) * .5); s.scale.setScalar(.4 + k * 1.3); m.opacity = .55; s.visible = true; }); }
// wind streaks (thin white lines) flying past
function streaks(c, n = 18, seed = 3) { const r = rng(seed); const m = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .65 }); const L = Array.from({ length: n }, () => { const s = box(3 + r() * 3, .07, .07, m); c.scene.add(s); return [s, r(), r(), r()]; });
  return (x, z, dir, t, on = true) => L.forEach(([s, a, b, ph]) => { s.visible = on; if (!on) return; const k = ((t * 3 + ph) % 1); s.position.set(x - dir * (k * 14 - 2), 1 + a * 4.5, z + (b - .5) * 3); }); }

// ---------- props ----------
function van(o = {}) { // body along x, side faces +z; front at +x
  const g = new THREE.Group(); const L = o.len ?? 13, H = o.h ?? 5.4, W = o.w ?? 4.6; const bm = mat(o.color ?? '#ffca28', { rough: .4 });
  const b = box(L, H, W, bm, .35); b.position.y = 1.3 + H / 2; g.add(b);
  if (o.cab) { const cb = box(3.2, H * .62, W, bm, .3); cb.position.set(L / 2 + 1.5, 1.3 + H * .31, 0); g.add(cb); const ws = box(.12, H * .3, W * .85, mat('#1a2233', { rough: .05, metal: .4 })); ws.position.set(L / 2 + 3.12, 1.3 + H * .45, 0); g.add(ws); }
  if (o.stripe) { const st = box(L + .04, .5, W + .04, mat(o.stripe, { rough: .4 })); st.position.y = 1.3 + H * .33; g.add(st); }
  if (o.windows) for (let i = 0; i < o.windows; i++) { const wd = box(1.5, 1.4, .1, mat('#1a2233', { rough: .05, metal: .4 }), .1); wd.position.set(-L / 2 + 1.6 + i * (L - 2.6) / (o.windows - 1), 1.3 + H * .72, W / 2 + .02); g.add(wd); const w2 = wd.clone(); w2.position.z = -W / 2 - .02; g.add(w2); }
  if (o.label) { const sg = K.sign(o.label, o.lw ?? 7, o.lh ?? 1.5, { bg: o.lbg ?? '#ffffff', color: o.lcol ?? '#111111', size: 120, border: o.lcol ?? '#111111' }); sg.position.set(o.lx ?? 0, 1.3 + H * .42, W / 2 + .05); g.add(sg); const s2 = sg.clone(); s2.rotation.y = Math.PI; s2.position.set(-(o.lx ?? 0), 1.3 + H * .42, -W / 2 - .05); g.add(s2); }
  const wm = mat('#212121', { rough: .8 }), hm = mat('#bdbdbd', { metal: .6, rough: .3 }); const wheels = [];
  for (const x of [-L / 2 + 2.2, L / 2 - 1.6 + (o.cab ? 2.4 : 0)]) for (const z of [-W / 2, W / 2]) { const wh = cyl(1.15, 1.15, .7, wm, 20); wh.rotation.x = Math.PI / 2; wh.position.set(x, 1.15, z); g.add(wh); const hb = cyl(.5, .5, .74, hm, 12); hb.rotation.x = Math.PI / 2; hb.position.copy(wh.position); g.add(hb); wheels.push(wh); }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.userData.wheels = wheels; return g; }
const bus = () => van({ color: '#ffc107', label: 'SCHOOL BUS', lw: 6.4, lh: 1.3, lbg: '#ffc107', lcol: '#212121', windows: 6, len: 15, h: 5.6, stripe: '#212121', lx: -.6 });
const mailTruck = () => van({ color: '#fafafa', label: 'MAIL', lw: 3.6, lh: 1.6, lbg: '#ffffff', lcol: '#1565c0', stripe: '#1565c0', cab: true, len: 10, h: 5.6, lx: -1 });
function lunchBag() { const g = new THREE.Group(); const b = box(.9, 1.2, .6, mat('#c8a26b', { rough: .9 }), .05); g.add(b); const f = box(.92, .3, .62, mat('#b38b55', { rough: .9 }), .03); f.position.y = .65; g.add(f); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function paper(col = '#ffffff') { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.3), new THREE.MeshStandardMaterial({ color: col, roughness: .8, side: THREE.DoubleSide })); p.castShadow = true;
  const ln = new THREE.MeshBasicMaterial({ color: '#90caf9', side: THREE.DoubleSide }); for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.75, .04), ln); l.position.set(0, .35 - i * .22, .005); p.add(l); } return p; }
function pizzaBox() { const g = new THREE.Group(); const b = box(2.0, .35, 2.0, mat('#ffffff', { rough: .8 }), .03); g.add(b); const lb = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshStandardMaterial({ map: K.signTex('PIZZA', { bg: '#ffffff', color: '#e53935', size: 130, border: '#e53935', w: 512, h: 512 }), roughness: .8 }));
  lb.rotation.x = -Math.PI / 2; lb.position.y = .18; g.add(lb); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function envelope() { const g = new THREE.Group(); const e = box(1.8, 1.2, .06, mat('#ffffff', { rough: .8 })); g.add(e);
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .8), new THREE.MeshStandardMaterial({ map: K.signTex('TO SANTA', { bg: '#ffffff', color: '#c62828', size: 110, w: 512, h: 256 }), roughness: .8 })); lb.position.z = .04; g.add(lb);
  const st = box(.32, .38, .02, mat('#e53935')); st.position.set(.66, .36, .045); g.add(st); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function shoe(col = '#e53935') { const g = new THREE.Group(); const so = box(.75, .28, 1.7, mat('#ffffff', { rough: .6 }), .1); so.position.y = .14; g.add(so); const up = box(.7, .55, 1.2, mat(col, { rough: .5 }), .2); up.position.set(0, .55, -.2); g.add(up);
  const toe = sphere(.37, mat(col, { rough: .5 }), 12); toe.scale.set(1, .7, 1.1); toe.position.set(0, .42, .42); g.add(toe);
  for (let i = 0; i < 3; i++) { const l = box(.5, .05, .07, mat('#ffffff')); l.position.set(0, .72, .1 - i * .22); g.add(l); } g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function laces() { const g = new THREE.Group(); const m = mat('#ffffff', { rough: .7 }); for (let i = 0; i < 2; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.35 + i * .08, .06, 8, 30, Math.PI * 1.8), m); t.rotation.x = Math.PI / 2; t.position.set(i * .4 - .2, 0, 0); g.add(t); } return g; }
function sunHat(col) { const g = new THREE.Group(); const hm = mat(col, { rough: .7 }); const br = cyl(1.5, 1.5, .1, hm, 24); g.add(br); const tp = cyl(.85, .95, .8, hm, 20); tp.position.y = .42; g.add(tp); const bd = cyl(.97, .97, .22, mat('#ffffff'), 20); bd.position.y = .18; g.add(bd); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function cupcake(col) { const g = new THREE.Group(); const cp = cyl(.38, .3, .45, mat('#ffffff', { rough: .6 }), 12); cp.position.y = .22; g.add(cp); const fr = sphere(.42, mat(col, { rough: .5 }), 12); fr.scale.y = .8; fr.position.y = .55; g.add(fr); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function present(col, rib, sz = [1.4, 1.2, 1.4]) { const g = new THREE.Group(); const b = box(...sz, mat(col, { rough: .5 }), .06); b.position.y = sz[1] / 2; g.add(b); const rm = mat(rib, { rough: .4 });
  const r1 = box(sz[0] + .04, sz[1] + .04, .24, rm); r1.position.y = sz[1] / 2; g.add(r1); const r2 = box(.24, sz[1] + .04, sz[2] + .04, rm); r2.position.y = sz[1] / 2; g.add(r2);
  for (const s of [-1, 1]) { const bw = sphere(.24, rm, 10); bw.scale.set(1.3, .7, .7); bw.position.set(s * .25, sz[1] + .12, 0); g.add(bw); } g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function smallTree() { const g = new THREE.Group(); const tr = cyl(.35, .45, 1.2, mat('#6d4c41'), 10); tr.position.y = .6; g.add(tr); const gm = mat('#2e7d32', { rough: .8 });
  [[2.6, 3, 1.1], [2.0, 2.6, 2.6], [1.3, 2.2, 3.9]].forEach(([r, h, y]) => { const cn = new THREE.Mesh(new THREE.ConeGeometry(r, h, 24), gm); cn.position.y = y + h / 2 - .4; g.add(cn); });
  const om = ['#e53935', '#ffd54f', '#42a5f5', '#ffffff']; const rr = rng(4); for (let i = 0; i < 18; i++) { const y = 1.2 + rr() * 4.2, rad = (1 - (y - 1) / 5.6) * 2.4 + .1, a = rr() * 6.28; const s = sphere(.2, mat(om[i % 4], { metal: .3, rough: .3, emissive: om[i % 4], ei: .25 }), 8); s.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad); g.add(s); }
  const star = sphere(.35, mat('#ffd54f', { emissive: '#ffb300', ei: .8 }), 10); star.position.y = 6.3; g.add(star); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function tears(c, p) { const m = new THREE.MeshStandardMaterial({ color: '#7fd0ff', roughness: .1, transparent: true, opacity: .85 }); const ds = [0, 1, 2, 3].map(i => { const s = sphere(.12, m, 8); s.scale.y = 1.4; p.userData.head.add(s); return s; });
  return t => ds.forEach((s, i) => { const k = ((t * 1.4 + i * .5) % 1); s.position.set(i % 2 ? .36 : -.36, .8 - k * 1.1, .8); s.visible = k < .9; }); }

// ---------- sets ----------
// street: houses at z -10, front paths, sidewalk at z 12, road at z 20.5
const HX = [-30, -13, 4, 21], HZ = -10, HC = ['#ffd6a5', '#caffbf', '#9bf6ff', '#ffc6ff'], RC = ['#ef476f', '#118ab2', '#06d6a0', '#8338ec'];
const WZ = 12, RZ = 20.5;
function street(c, o = {}) {
  const { scene } = c; const r = rng(12);
  scene.add(K.skyDome('#3aa0ff', '#9ad7ff', '#d8f1ff', { clouds: 16 })); scene.add(K.mountains(14, 420)); K.dayLook(scene, { focus: o.focus ?? [4, 0, 6], shadow: 46 }); scene.add(K.ground(1400, '#7bd35a'));
  const hxs = o.far ? [] : [-98, -81, -64, -47, ...HX, 38, 55, 72, 89];
  if (o.far) { for (let i = 0; i < 11; i++) { const x = -80 + i * 17; const h = house1({ color: HC[i % 4], roof: RC[i % 4], door: RC[(i + 1) % 4], w: 14, h: 7.5, trim: '#ffffff' }); h.userData.windows?.forEach(wd => { wd.material.emissiveIntensity = 0; wd.material.color.set('#a9dcff'); }); if (h.userData.porchLight) h.userData.porchLight.visible = false; h.position.set(x, 0, 44); h.rotation.y = Math.PI; scene.add(h); }
    for (let i = 0; i < 12; i++) { const t = K.roundTree(1.0, ['#5cb85c', '#4caf50', '#7cc94a'][i % 3], r); t.position.set(-90 + i * 17 + 8.5, 0, 31); scene.add(t); } }
  hxs.forEach((x, i) => { const h = house1({ color: HC[(i + 4) % 4], roof: RC[(i + 4) % 4], door: RC[(i + 5) % 4], w: 14, h: 7.5, trim: '#ffffff' }); h.userData.windows?.forEach(wd => { wd.material.emissiveIntensity = 0; wd.material.color.set('#a9dcff'); }); if (h.userData.porchLight) h.userData.porchLight.visible = false; h.position.set(x, 0, HZ); scene.add(h);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 13), mat('#e9e4da', { rough: .9 })); p.rotation.x = -Math.PI / 2; p.position.set(x, .04, 3); p.receiveShadow = true; scene.add(p); });
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(260, 5), mat('#8a8680', { rough: .95 })); walk.rotation.x = -Math.PI / 2; walk.position.set(0, .04, WZ); walk.receiveShadow = true; scene.add(walk);
  for (let i = -26; i <= 26; i++) { const j = box(.08, .02, 5, mat('#6f6b66')); j.position.set(i * 5, .05, WZ); scene.add(j); }
  const curb = box(260, .35, .5, mat('#cfcac0', { rough: .9 })); curb.position.set(0, .17, WZ + 2.7); scene.add(curb);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(260, 11), mat('#5f6368', { rough: .95 })); road.rotation.x = -Math.PI / 2; road.position.set(0, .03, RZ); road.receiveShadow = true; scene.add(road);
  for (let i = -26; i <= 26; i++) { const d = box(3, .02, .3, mat('#ffffff', { rough: .8 })); d.position.set(i * 5, .05, RZ); scene.add(d); }
  scene.add(K.grass({ cx: o.gx ?? 0, cz: o.far ? 10 : 0, r: 52, n: 46000, exclude: (x, z) => (o.far && z > WZ - 2.7 && z < 26.5) || (o.far && z > 36) || (z < -4.5 && z > -16.5 && hxs.some(hx => Math.abs(x - hx) < 8)) || z > WZ - 2.7 || (z > -4.5 && z < 10 && hxs.some(hx => Math.abs(x - hx) < 1.5)) }));
  if (!o.far) HX.forEach((x, i) => scene.add(K.flowers({ x: x - 4.6, z: -3.4, w: 4, d: 1.1, n: 140, seed: i + 2 })));
  if (!o.far) { for (let i = 0; i < 9; i++) { const t = K.roundTree(1.2 + r() * .3, ['#5cb85c', '#4caf50', '#7cc94a'][i % 3], r); t.position.set(-76 + i * 19, 0, -24); scene.add(t); }
    for (let i = 0; i < 12; i++) { const t = K.roundTree(.9, '#5cb85c', r); t.position.set(-99 + i * 17 + 8.5, 0, 6.5); scene.add(t); } }
}
// schoolyard with a sports day banner
function yard(c, o = {}) { const R = S.schoolyard(c);
  if (o.banner) { const bn = K.sign('SPORTS DAY', 12, 2.2, { bg: '#ffffff', color: '#1e88e5', size: 120, border: '#1e88e5' }); bn.position.set(4, 7.6, -14); c.scene.add(bn); for (const x of [-2.2, 10.2]) { const p = cyl(.18, .18, 8.6, mat('#eceff1'), 8); p.position.set(x, 4.3, -14.05); c.scene.add(p); } }
  return R; }
// kitchen with a rectangular table (top at 2.7)
const TB = { w: 9, d: 5, top: 2.7 };
function kitchenB(c) { const r = S.kitchen(c);
  c.scene.children.forEach(o => { if (o.isMesh && o.position.y > 3.7 && o.position.y < 5.2 && Math.abs(o.position.z - .8) < 1.6 && Math.abs(o.position.x) < 3) o.visible = false; }); r.table.visible = false;
  const ceil = box(30, .4, 24, mat('#fffaf0', { rough: .9 })); ceil.position.set(0, 13.2, 0); ceil.castShadow = false; ceil.receiveShadow = false; c.scene.add(ceil);
  const tbl = new THREE.Group(); const top = box(TB.w, .3, TB.d, mat('#ffcc80', { rough: .5, map: K.plankTex('#ffcc80') }), .08); top.position.y = TB.top - .15; tbl.add(top);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(.35, TB.top - .3, .35, mat('#8d6e63')); l.position.set(x * (TB.w / 2 - .5), (TB.top - .3) / 2, z * (TB.d / 2 - .5)); tbl.add(l); }
  c.scene.add(tbl); return r; }
// bedroom with a dresser (drawer slides along +z)
const DR = [-6, 0, -8.6];
function bedroomD(c) { const R = S.bedroom(c); const g = new THREE.Group(); const wd = mat('#ffffff', { rough: .5 });
  const body = box(5, 4.2, 2.6, wd, .1); body.position.y = 2.1; g.add(body);
  const dr = new THREE.Group(); const front = box(4.4, 1.5, .25, mat('#4fc3f7', { rough: .5 }), .06); front.position.z = 1.35; dr.add(front); const inner = box(4.2, 1.2, 2.4, mat('#e0e0e0', { rough: .8 })); inner.position.set(0, -.1, .1); dr.add(inner);
  const knob = sphere(.18, mat('#ffd54f', { metal: .7, rough: .3 }), 10); knob.position.set(0, 0, 1.55); dr.add(knob); dr.position.set(0, 3.1, 0); g.add(dr);
  const dr2 = box(4.4, 1.5, .25, mat('#4fc3f7', { rough: .5 }), .06); dr2.position.set(0, 1.2, 1.35); g.add(dr2);
  g.position.set(...DR); c.scene.add(g); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return { ...R, drawer: dr }; }

export const SHOTS = {
  // ---------------- L0 ----------------
  hook_tie(c) {
    street(c); const P = [0, 0, 11.4]; const o = dev(c, ...P, 1.85);
    return t => { frame(c, t, [[P[0] + .5, P[2]]], { az: .45, margin: 2.6, hy: 2.6, fy: .4, tilt: .1, push: .1 });
      o.reset(); tiePose(o, KS, t); o.setFace('determined'); };
  },
  hook_zoom(c) {
    street(c, { gx: 8, far: true }); const o = dev(c, 0, 0, WZ, Math.PI / 2); const cr = car1('#1e88e5'); cr.rotation.y = Math.PI / 2; c.scene.add(cr); const tr = streaks(c); const du = dustTrail(c); const tf = w(c, 'faster', 0, .2);
    return t => { const x = -6 + t * 26; o.position.x = x; cr.position.set(-2 + t * 12, 0, RZ - 2.5); c.ov.speed = .9;
      cam(c, t, [x - 1, 6.4, WZ - 18], [x - 1.5, 3.4, WZ + 2], 44, 0, .05);
      o.reset(); zoomPose(o, t); o.setFace('happy'); tr(x, WZ, 1, t); du(x, WZ, 1, t); popAt(c, 'FASTER THAN A CAR!', GRN, [x, 7.2, WZ], tf, t, .28, 80); };
  },
  // ---------------- L1 ----------------
  dev_intro(c) {
    yard(c); const P = [4, 0, 6]; const o = dev(c, ...P, -.1);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.1, margin: 2.6, hy: 3.9 });
      o.reset(); o.idle(t); o.wave(t, 'R'); o.blinkAt(t, 'happy'); popAt(c, 'DEV', ORG, [P[0], 6.4, P[2]], .5, t, 0, 130); };
  },
  slow_race(c) {
    yard(c); const ks = [0, 1, 2].map(i => kid(c, 40 + i, 0, 0, 0, 0)); const o = dev(c, 0, 0, 0, 0); const ts = w(c, 'slowest', 0, .3);
    return t => { const base = -6 + t * 3.2; ks.forEach((q, i) => { q.position.set(4.4 + [-1.9, 1.9, -.6][i], 0, base + 3 + i * 1.2); q.reset(); q.run(t + i * .3); q.setFace('happy'); });
      o.position.set(4.4, 0, base - 3.4); o.reset(); o.walk(t, .9, .6); o.userData.torso.rotation.x = .25; o.setFace('nervous');
      cam(c, t, [6.0, 5.8, base + 21], [4.4, 3.2, base], 42, 0);
      popAt(c, 'SLOWEST', RED, [4.4, 6.0, base - 3.4], ts, t, 0, 115); };
  },
  // ---------------- L2 ----------------
  tie_tight(c) {
    bedroomD(c); const P = [-2.6, 0, 2.2]; const o = dev(c, ...P, 1.95); const tt = w(c, 'tight', 0, 1.4);
    return t => { frame(c, t, [[P[0] + .5, P[2]]], { az: .55, margin: 2.6, hy: 2.6, fy: .4, tilt: .1 });
      o.reset(); tiePose(o, KS, t); if (t > tt) { o.userData.armR.rotation.z = -.6; o.userData.armL.rotation.z = .6; } o.setFace(t > tt ? 'smug' : 'determined'); popAt(c, 'EXTRA TIGHT!', ORG, [P[0] + .5, 5.0, P[2]], tt, t, 0, 105); };
  },
  // ---------------- L3 ----------------
  zoom_street(c) {
    street(c); const o = dev(c, 0, 0, WZ, Math.PI / 2); const tr = streaks(c, 18, 5); const du = dustTrail(c); const t2 = w(c, 'two', 0, 1.3);
    return t => { const x = -60 + t * 46; o.position.x = x; c.ov.speed = 1;
      cam(c, t, [x + 1.5, 5.0, WZ + 18], [x + .5, 3.1, WZ], 42, 0, .06);
      o.reset(); zoomPose(o, t); o.setFace('happy'); tr(x, WZ, 1, t); du(x, WZ, 1, t); popAt(c, 'WHOOSH!', YEL, [x, 6.8, WZ], .05, t, 0, 130); popAt(c, '2 SECONDS', GRN, [x, 5.0, WZ], t2, t, 0, 110); };
  },
  // ---------------- L4 ----------------
  beat_bus(c) {
    street(c, { gx: 5, far: true }); const o = dev(c, 0, 0, WZ, Math.PI / 2); const b = bus(); c.scene.add(b); const tr = streaks(c, 14, 7); const tb = w(c, 'beat', 0, .3);
    return t => { const x = -10 + t * 22; o.position.x = x; b.position.set(-4 + t * 9, 0, RZ - 2.6); b.userData.wheels.forEach(wh => wh.rotation.y = -t * 8); c.ov.speed = .7;
      cam(c, t, [x - 2, 6.4, WZ - 20], [x - 2.5, 3.6, WZ + 2], 46, 0, .04);
      o.reset(); zoomPose(o, t); o.setFace('happy'); tr(x, WZ, 1, t); popAt(c, 'BEAT THE BUS!', GRN, [x, 6.6, WZ], tb, t, .32, 100); };
  },
  // ---------------- L5 ----------------
  pay_five(c) {
    street(c); const hx = HX[1]; const n = neigh(c, hx + .4, 0, 7.4, .5); const o = dev(c, hx + 4.0, 0, 10.2, -.6); const tf = w(c, 'five', 0, .8); const b = bill(); holdIn(n, b, 'R', [0, -2.25, .35]); const bg = lunchBag(); holdIn(n, bg, 'L', [0, -2.4, .4]);
    return t => { frame(c, t, [[hx + .4, 7.4], [hx + 4.0, 10.2]], { az: .25, hy: 4.6, margin: 1.9 });
      n.reset(); n.idle(t); n.userData.armR.rotation.x = -1.4 * smooth(tf - .4, tf, t); b.rotation.x = -n.userData.armR.rotation.x; b.visible = t > tf - .3; n.userData.armL.rotation.x = -.6; bg.rotation.x = .6; n.blinkAt(t, 'smile');
      o.reset(); o.idle(t); o.userData.head.rotation.y = -.25; o.blinkAt(t, t > tf ? 'happy' : 'smile'); popAt(c, '+$5', GRN, [hx + .4, 7.4, 7.4], tf, t, 0, 140); if (t > tf) setCounter(c, 5, tf, t); };
  },
  // ---------------- L6 ----------------
  deliver_lunch(c) {
    yard(c); const P = [5.4, 0, 2]; const o = dev(c, ...P, -.35); const bg = lunchBag(); holdIn(o, bg, 'R', [0, -2.2, .5]); const k1 = kid(c, 44, 1.8, 0, -.6, .55); const hw = paper(); holdIn(k1, hw, 'L', [0, -2.1, .5]);
    const tl = w(c, 'lunches', 0, .4), th = w(c, 'homework', 0, 1.2);
    return t => { frame(c, t, [[P[0], P[2]], [1.8, -.6]], { az: -.15, hy: 4.0, margin: 2.0 });
      o.reset(); o.idle(t); o.userData.armR.rotation.x = -1.2; bg.rotation.x = 1.2; o.blinkAt(t, 'happy'); k1.reset(); k1.idle(t); k1.userData.armL.rotation.x = -1.2 * smooth(th - .3, th, t); hw.rotation.x = -k1.userData.armL.rotation.x; hw.visible = t > th - .3; k1.setFace(t > tl ? 'happy' : 'shock');
      setCounter(c, t > th ? 15 : t > tl ? 10 : 5, t > th ? th : tl, t); popAt(c, 'LUNCH', ORG, [P[0], 5.6, P[2]], tl, t, 0, 105); popAt(c, 'HOMEWORK', BLU, [1.8, 7.0, -.6], th, t, 0, 100); };
  },
  deliver_pizza(c) {
    street(c); const hx = HX[2]; const n = neigh(c, hx - .6, 0, 4.4, .45); const o = dev(c, hx + 2.6, 0, 7.4, -.6); const pz = pizzaBox(); holdIn(o, pz, 'R', [0, -2.1, .9]); const tp = w(c, 'pizza', 0, .6);
    return t => { frame(c, t, [[hx - .6, 4.4], [hx + 2.6, 7.4]], { az: .2, hy: 4.6, margin: 1.9 });
      o.reset(); o.idle(t); o.userData.armR.rotation.x = -1.35; pz.rotation.x = 1.35; o.blinkAt(t, 'happy'); n.reset(); n.idle(t); n.userData.armL.rotation.z = -.4; n.setFace(t > tp ? 'happy' : 'smile');
      setCounter(c, t > tp ? 20 : 15, tp, t); popAt(c, 'HOT PIZZA', RED, [hx + 2.6, 6.0, 7.4], tp, t, 0, 110); };
  },
  // ---------------- L7 ----------------
  money_300(c) {
    kitchenB(c); const Z = [-1.2, 0, -3.05], M = [-5.6, 0, -.6]; const o = dev(c, ...Z, 0); const m = mom(c, ...M, .9);
    const stacks = [0, 1, 2].map(i => { const s = box(1.6, 1, .8, mat('#ffffff', { rough: .6, map: K.signTex('$ $ $', { bg: '#81c784', color: '#1b5e20', size: 110, border: '#2e7d32', w: 512, h: 256 }) }), .05); s.position.set(.9 + i * 1.25, 0, -1.2); s.rotation.y = -.2; c.scene.add(s); return s; });
    const sp = K.sparkles(60, '#b9f6ca', 12); c.scene.add(sp); const td = w(c, 'dollars', 0, c.I.dur - .4); const tend = Math.min(c.I.dur - .3, td + .1);
    return t => { frame(c, t, [[Z[0], Z[2]], [M[0], M[2]]], { az: .12, hy: 4.6, margin: 2.4, dx: .7 });
      const u = smooth(.05, tend, t); const v = 20 + Math.round(u * 56) * 5; const done = v >= 300;
      o.reset(); if (done) o.cheer(t); else o.idle(t); o.setFace(done ? 'happy' : 'smug'); m.reset(); if (done) m.cheer(t + .2); else m.idle(t); m.setFace(done ? 'happy' : 'shock');
      stacks.forEach((s, i) => { const h = .1 + 1.4 * clamp(u * 3 - i); s.scale.y = h; s.position.y = TB.top + h / 2; });
      sp.visible = done; if (done) { sp.position.set(0, 6.5, -1); sp.burst((t - tend) + .05, 5); }
      c.ov.counter = { value: v, dir: 1, pop: done ? Math.max(0, 1 - (t - tend) / .2) : 0 }; };
  },
  // ---------------- L8 ----------------
  zoom_kid(c) {
    street(c); const P = [0, 0, 11.6]; const o = dev(c, ...P, 0); const tk = w(c, 'kid', 0, .8);
    const ks = [[-3.4, 9.4, .5, 7], [3.4, 9.4, -.5, 8], [-5.6, 7.4, .4, 9], [5.6, 7.4, -.4, 10]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry, .8));
    const sp = K.sparkles(60, '#fff3a0', 11); c.scene.add(sp);
    return t => { frame(c, t, [[P[0], P[2]], [-5.6, 7.4], [5.6, 7.4]], { az: 0, margin: 1.6, hy: 4.4 });
      o.reset(); o.idle(t); o.raise('R', .9); o.setFace('happy'); ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .7); q.setFace('happy'); });
      sp.visible = t > tk; sp.position.set(0, 7.5, 10.5); sp.burst(((t - tk) % 1.0 + 1) % 1.0 + .05, 5); popAt(c, 'ZOOM KID', GRN, [0, 7.0, 10.5], tk, t, 0, 120); };
  },
  // ---------------- L9 ----------------
  too_fast(c) {
    street(c); const o = dev(c, 0, 0, WZ, Math.PI / 2); const tr = streaks(c, 22, 9); const du = dustTrail(c, 18); const tf = w(c, 'fast', 0, .8);
    return t => { const x = -20 + t * 40; o.position.x = x; c.ov.speed = 1;
      cam(c, t, [x + 1.5, 5.0, WZ + 18], [x + .5, 3.1, WZ], 42, 0, .12);
      o.reset(); zoomPose(o, t); o.setFace('nervous'); tr(x, WZ, 1, t); du(x, WZ, 1, t); popAt(c, 'TOO FAST!', RED, [x, 6.6, WZ], tf, t, 0, 120); };
  },
  // ---------------- L10 ----------------
  sports_day(c) {
    yard(c, { banner: true }); const L = [[0, 0], [2.6, .3], [5.4, 0], [8.2, .3]]; const ks = L.map(([x, z], i) => i === 2 ? dev(c, x, 0, z - 2, 0) : kid(c, 50 + i, x, 0, z - 2, 0));
    const ln = box(14, .03, .4, mat('#ffffff')); ln.position.set(4, .06, -.6); c.scene.add(ln);
    return t => { frame(c, t, [[0, -2], [8.2, -2]], { az: 0, margin: 1.4, hy: 4.0 });
      ks.forEach((q, i) => { q.reset(); q.idle(t + i); q.userData.torso.rotation.x = .2; q.userData.armL.rotation.x = .5; q.userData.armR.rotation.x = -.5; q.setFace(i === 2 ? 'determined' : 'smile'); }); popAt(c, 'SPORTS DAY', BLU, [4, 8.4, -2], .2, t, 0, 110); };
  },
  gust(c) {
    yard(c, { banner: true }); const o = dev(c, 0, 0, 0, -Math.PI / 2); const ks = [[2.0, -3.5], [-1.0, -5.5], [4.2, -6.0]].map(([x, z], i) => kid(c, 50 + i, x, 0, z, .2)); const tr = streaks(c, 26, 11); const du = dustTrail(c, 18); const tg = w(c, 'gust', 0, .6);
    return t => { const x = 9 - t * 12; o.position.set(x, 0, 2); c.ov.speed = 1;
      cam(c, t, [3, 5.2, 17], [2, 3.4, -2], 46, .04, .25);
      o.reset(); zoomPose(o, t); o.setFace('happy'); tr(x, 2, -1, t); du(x, 2, -1, t);
      ks.forEach((q, i) => { q.reset(); const k = smooth(tg - .3, tg, t); q.userData.armL.rotation.z = -2.4 * k; q.userData.armR.rotation.z = 2.4 * k; q.rotation.y = .2 + k * .4 * Math.sin(t * 8 + i); q.setFace(k > .5 ? 'shock' : 'smile'); });
      popAt(c, 'GUST OF WIND!', BLU, [2, 8.2, -4], tg, t, 0, 105); };
  },
  // ---------------- L11 ----------------
  hats_fly(c) {
    yard(c, { banner: true }); const L = [[1.4, -1.0, .3], [5.2, -1.6, -.2], [3.2, -4.6, .1]]; const cols = ['#ffd54f', '#ff8a65', '#81d4fa'];
    const ks = L.map(([x, z, ry], i) => kid(c, 60 + i, x, 0, z, ry, .82)); const hats = ks.map((q, i) => { const h = sunHat(cols[i]); h.scale.setScalar(.75); c.scene.add(h); return h; }); const tb = w(c, 'blew', 0, .1); const tr = streaks(c, 22, 13);
    return t => { frame(c, t, L.map(p => [p[0], p[1]]), { az: 0, margin: 1.8, hy: 4.6 }); tr(3, 0, -1, t);
      ks.forEach((q, i) => { q.reset(); const k = smooth(tb, tb + .25, t); q.userData.armL.rotation.z = -2.6 * k; q.userData.armR.rotation.z = 2.6 * k; q.setFace(k > .3 ? 'shock' : 'smile');
        const a = Math.max(0, t - tb - i * .08); const [x, z] = [L[i][0], L[i][1]]; hats[i].position.set(x - a * a * 2 - a * 1.5, 4.95 + a * 3.2, z - a * 1.5); hats[i].rotation.set(a * 3, a * 2, a * 5); });
      popAt(c, 'WHOOSH!', BLU, [3.2, 8.6, -2], tb, t, 0, 115); };
  },
  bake_fly(c) {
    yard(c, { banner: true }); const T = [4, 0, -2]; const tb = new THREE.Group(); const top = box(7, .3, 2.6, mat('#ffffff', { rough: .6 }), .05); top.position.y = 2.9; tb.add(top); const cl = box(7.1, 2.4, 2.7, mat('#ec407a', { rough: .8 }), .05); cl.position.y = 1.65; tb.add(cl);
    const sg = K.sign('BAKE SALE', 5.6, 1.4, { bg: '#ffffff', color: '#ad1457', size: 120, border: '#ad1457' }); sg.position.set(0, 1.8, 1.38); tb.add(sg); tb.position.set(...T); tb.traverse(m => { if (m.isMesh) m.castShadow = true; }); c.scene.add(tb);
    const cols = ['#ff80ab', '#fff176', '#80deea', '#b39ddb', '#ffab91', '#a5d6a7']; const cakes = Array.from({ length: 10 }, (_, i) => { const k = cupcake(cols[i % 6]); c.scene.add(k); return [k, (i % 5) * 1.3 - 2.6 + T[0], T[2] + (i < 5 ? -.5 : .5)]; });
    const m = mom(c, T[0] + .6, 0, T[2] - 3.4, 0); const ts = w(c, 'sale', 0, .7); const tr = streaks(c, 20, 15);
    return t => { frame(c, t, [[T[0], T[2]], [T[0] + .6, T[2] - 3.4]], { az: 0, margin: 2.4, hy: 4.4 }); tr(4, 1, -1, t);
      cakes.forEach(([k, x, z], i) => { const a = Math.max(0, t - .1 - i * .05); k.position.set(x - a * a * 5 - a * 3, 3.05 + a * 3.5 - a * a * .5, z); k.rotation.set(a * 4, a * 2, a * 6); });
      m.reset(); m.userData.armL.rotation.z = -2.5; m.userData.armR.rotation.z = 2.5; m.setFace('shock'); popAt(c, 'BAKE SALE!', RED, [T[0], 7.6, T[2]], ts, t, 0, 110); };
  },
  // ---------------- L12 ----------------
  papers_fly(c) {
    yard(c, { banner: true }); const P = [4, 0, -1]; const te = teach(c, ...P, .1); const ps = Array.from({ length: 12 }, () => { const p = paper(); c.scene.add(p); return p; }); const r = rng(8); const R = ps.map(() => [r(), r(), r()]); const tf = w(c, 'flying', 0, .8); const tr = streaks(c, 20, 17);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.1, margin: 3.2, hy: 4.9 }); tr(4, 0, -1, t);
      te.reset(); te.userData.armL.rotation.z = -2.2; te.userData.armR.rotation.z = 2.2; te.setFace('shock');
      ps.forEach((p, i) => { const [a, b, cph] = R[i]; const k = t * (1.1 + a) + cph; const sd = i % 2 ? 1 : -1; p.position.set(P[0] + sd * (2.4 + b * 1.8 + Math.sin(k * 2.2 + i) * .6) - t * .8, 2.6 + ((k * 1.4) % 1) * 6.0, P[2] - .4 + Math.cos(k * 1.7 + i) * 1.2); p.rotation.set(k * 3, k * 2, k * 4); });
      popAt(c, 'PAPERS!', RED, [P[0], 7.8, P[2]], tf, t, 0, 115); };
  },
  // ---------------- L13 ----------------
  laces_drawer(c) {
    const R = bedroomD(c); const P = [DR[0] + 3.6, 0, DR[2] + 3.2]; const o = dev(c, ...P, -.7); const lc = laces(); lc.scale.setScalar(1.7); holdIn(o, lc, 'R', [0, -2.2, .5]); const lc2 = laces(); lc2.scale.setScalar(1.7); lc2.position.set(0, .6, .3); R.drawer.add(lc2); const td = w(c, 'drawer', 0, .9), ts = w(c, 'stopped', 0, 1.6);
    return t => { frame(c, t, [[P[0], P[2]], [DR[0] - .5, DR[2] + 3.2]], { az: .05, margin: 1.5, hy: 3.6, tilt: .25 });
      const k = smooth(td - .35, td, t); o.reset(); o.idle(t); o.userData.armR.rotation.x = -1.3 * (1 - k * .6); lc.visible = t < td - .1; lc2.visible = !lc.visible; R.drawer.position.z = 2.2 * (1 - smooth(td + .45, td + .85, t));
      o.setFace(t > ts ? 'sad' : 'nervous'); popAt(c, 'NO MORE RUNNING', RED, [P[0], 6.4, P[2]], ts, t, -.3, 85); };
  },
  // ---------------- L14 ----------------
  sad_alone(c) {
    S.homeYard(c); const P = [-.6, 0, -15.2]; const o = dev(c, ...P, .8);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .1, margin: 2.4, hy: 3.0, fy: .38, tilt: .3 });
      o.reset(); sitDown(o, KS, .5); o.idle(t, .4); o.userData.head.rotation.x = .25; o.userData.head.rotation.y = -.5; o.userData.armL.rotation.x = o.userData.armR.rotation.x = -.6; o.setFace('sad'); };
  },
  // ---------------- L15 ----------------
  sis_letter(c) {
    kitchenB(c); const P = [-1.4, 0, 3.4]; const o = mia(c, ...P, .1); const ev = envelope(); holdIn(o, ev, 'L', [0, -2.0, .5]); const pen = cyl(.07, .07, 1.0, mat('#ffca28'), 8); holdIn(o, pen, 'R', [0, -2.0, .3]); const d = dev(c, 2.6, 0, 1.2, -.4); const ts = w(c, 'santa', 0, 1.8);
    return t => { frame(c, t, [[P[0], P[2]], [2.6, 1.2]], { az: .1, margin: 1.8, hy: 3.8 });
      o.reset(); o.idle(t); o.userData.armL.rotation.x = -1.35; ev.rotation.x = 1.35; o.userData.armR.rotation.x = -1.1 + Math.sin(t * 10) * .08; o.userData.armR.rotation.z = -.35; o.userData.head.rotation.x = .2; o.blinkAt(t, 'happy');
      d.reset(); d.idle(t); d.blinkAt(t + .7, 'smile'); popAt(c, 'CHRISTMAS EVE', BLU, [.6, 7.8, 2.2], .2, t, 0, 100); popAt(c, 'DEAR SANTA', RED, [P[0], 5.0, P[2]], ts, t, 0, 95); };
  },
  // ---------------- L16 ----------------
  forgot(c) {
    kitchenB(c); const ev = envelope(); ev.rotation.x = -.9; ev.position.set(.6, TB.top + .6, 1.2); ev.scale.setScalar(1.6); c.scene.add(ev); const P = [-2.6, 0, 3.6]; const o = mia(c, ...P, .5); const tf = w(c, 'forgot', 0, .3);
    return t => { frame(c, t, [[P[0], P[2]], [.6, .8]], { az: .05, margin: 2.0, hy: 3.4 });
      o.reset(); o.idle(t); const k = smooth(tf, tf + .25, t); o.userData.armL.rotation.x = -2.4 * k; o.userData.armR.rotation.x = -2.4 * k; o.userData.armL.rotation.z = .35 * k; o.userData.armR.rotation.z = -.35 * k; o.setFace(t > tf ? 'shock' : 'smile'); popAt(c, 'FORGOT!', RED, [.6, 5.6, .8], tf, t, 0, 120); };
  },
  truck_leave(c) {
    street(c, { gx: 5, far: true }); const tk = mailTruck(); c.scene.add(tk); const tl = w(c, 'mail', 0, .3);
    return t => { const x = 2 + t * t * 2.2; tk.position.set(x, 0, RZ - 2.6); tk.userData.wheels.forEach(wh => wh.rotation.y = -t * t * 2); cam(c, t, [-7, 6.8, WZ - 20], [3, 3.8, RZ - 2.6], 46, .04);
      popAt(c, 'LAST MAIL TRUCK', RED, [x, 8.6, RZ - 2.6], tl, t, 0, 95); };
  },
  // ---------------- L17 ----------------
  sis_cry(c) {
    kitchenB(c); const P = [-1.2, 0, 3.6]; const o = mia(c, ...P, .25); const d = dev(c, 2.4, 0, 1.4, -.5); const tr = tears(c, o);
    return t => { frame(c, t, [[P[0], P[2]], [2.4, 1.4]], { az: .15, margin: 1.8, hy: 3.6 });
      o.reset(); o.idle(t, .5); o.userData.head.rotation.x = .15; o.setFace('sad'); tr(t); d.reset(); d.idle(t); d.userData.head.rotation.y = -.35; d.setFace('sad'); };
  },
  // ---------------- L18 ----------------
  tie_again(c) {
    const R = bedroomD(c); const P = [-3.2, 0, 2.2]; const o = dev(c, ...P, 1.95); const tt = w(c, 'tied', 0, 1.0); const tm = w(c, 'more', 0, 1.6);
    return t => { R.drawer.position.z = 2.2; frame(c, t, [[P[0] + .5, P[2]]], { az: .55, margin: 2.6, hy: 2.6, fy: .4, tilt: .1 });
      o.reset(); tiePose(o, KS, t); o.setFace('determined'); popAt(c, 'ONE MORE TIME', ORG, [P[0] + .5, 5.0, P[2]], tm, t, 0, 100); };
  },
  // ---------------- L19 ----------------
  run_catch(c) {
    street(c, { gx: 5, far: true }); const o = dev(c, 0, 0, WZ, Math.PI / 2); const ev = envelope(); holdIn(o, ev, 'R', [0, -2.1, .4]); ev.scale.setScalar(.8); const tk = mailTruck(); c.scene.add(tk); const tr = streaks(c, 18, 19); const du = dustTrail(c);
    return t => { const x = -6 + t * 20; o.position.x = x; tk.position.set(10 + t * 6, 0, RZ - 2.6); tk.userData.wheels.forEach(wh => wh.rotation.y = -t * 6); c.ov.speed = .9;
      cam(c, t, [x + 2, 6.6, WZ - 20], [x + 3, 3.6, WZ + 3], 50, 0, .05);
      o.reset(); zoomPose(o, t); o.userData.armR.rotation.x = -1.4; ev.rotation.x = 1.4; o.setFace('determined'); tr(x, WZ, 1, t); du(x, WZ, 1, t); popAt(c, 'WHOOSH!', YEL, [x, 6.8, WZ], .05, t, 0, 130); };
  },
  hand_letter(c) {
    street(c); const tk = mailTruck(); tk.position.set(4, 0, RZ - 2.6); c.scene.add(tk); const mm = mailer(c, -2.6, 0, RZ - 6.2, -.5); const o = dev(c, -6.2, 0, WZ + .4, .7); const ev = envelope(); ev.scale.setScalar(.8); c.scene.add(ev); const tj = w(c, 'just', 0, .2);
    return t => { frame(c, t, [[-2.6, RZ - 6.2], [-6.2, WZ + .4]], { az: -.35, margin: 1.9, hy: 4.4 });
      const k = smooth(.0, tj, t); o.reset(); o.idle(t); o.userData.armR.rotation.x = -1.4; mm.reset(); mm.idle(t); mm.userData.armL.rotation.x = -1.4 * k;
      const hand = new THREE.Vector3(); (k < .95 ? o.userData.armR : mm.userData.armL).updateWorldMatrix(true, false); (k < .95 ? o.userData.armR : mm.userData.armL).localToWorld(hand.set(0, -2.1, .5)); ev.position.copy(hand); ev.rotation.set(0, k < .95 ? .7 : -.5, 0);
      o.setFace(t > tj ? 'happy' : 'determined'); mm.setFace(t > tj ? 'happy' : 'shock'); popAt(c, 'CAUGHT IT!', GRN, [-4.4, 7.6, RZ - 7.5], tj, t, 0, 115); };
  },
  // ---------------- L20 ----------------
  xmas_morning(c) {
    kitchenB(c); const tr = smallTree(); tr.position.set(6.4, 0, -1.6); tr.scale.setScalar(1.15); c.scene.add(tr); const P = [2.2, 0, 3.2]; const o = mia(c, ...P, -.1); const pr = present('#e53935', '#ffd54f', [1.8, 1.3, 1.6]); pr.position.set(3.8, 0, 4.6); c.scene.add(pr);
    const tw = w(c, 'wished', 0, 1.6);
    return t => { frame(c, t, [[P[0], P[2]], [3.8, 4.6]], { az: .2, margin: 2.6, hy: 3.4, dx: .8 });
      o.reset(); if (t > tw) o.cheer(t); else o.idle(t); o.setFace('happy'); popAt(c, 'CHRISTMAS MORNING', GRN, [3.0, 6.2, 3.9], w(c, 'morning', 0, .4), t, .08, 70); };
  },
  // ---------------- L21 ----------------
  shoes_gift(c) {
    kitchenB(c); const tr = smallTree(); tr.position.set(7.6, 0, -3.4); tr.scale.setScalar(1.15); c.scene.add(tr); const P = [-.4, 0, 3.4]; const o = mia(c, ...P, .15); const sL = shoe(), sR = shoe(); holdIn(o, sL, 'L', [0, -2.2, .4]); holdIn(o, sR, 'R', [0, -2.2, .4]); sL.scale.setScalar(1.3); sR.scale.setScalar(1.3);
    const d = dev(c, 3.4, 0, 1.6, -.4); const ts = w(c, 'shoes', 0, 1.0), tm = w(c, 'mine', 0, 1.8);
    return t => { frame(c, t, [[P[0], P[2]], [3.4, 1.6]], { az: .05, margin: 1.8, hy: 4.0 });
      o.reset(); o.idle(t); const k = smooth(.0, .35, t); o.userData.armL.rotation.z = -2.3 * k; o.userData.armR.rotation.z = 2.3 * k; sL.rotation.z = 2.3 * k - .2; sR.rotation.z = -2.3 * k + .2; o.setFace('happy');
      d.reset(); d.idle(t); if (t > tm - .4) { d.userData.armR.rotation.x = -.5; d.userData.head.rotation.x = .35; } d.blinkAt(t, 'happy'); if (t < tm - .05) popAt(c, 'RUNNING SHOES!', GRN, [1.4, 6.4, P[2]], ts, t, 0, 80); popAt(c, 'JUST LIKE MINE', ORG, [3.4, 6.6, 1.6], tm, t, 0, 95); };
  },
  // ---------------- L22 ----------------
  sis_zoom(c) {
    S.homeYard(c); const o = mia(c, 0, 0, -16, 0, '#e53935'); const d = dev(c, -3.4, 0, -5, .6); const m = mom(c, 3.6, 0, -8, -.5); const tz = w(c, 'zoomed', 0, 1.0); const tr = streaks(c, 18, 21); const du = dustTrail(c);
    return t => { const a = Math.max(0, t - tz + .3); const z = -16 + a * 30; o.position.z = Math.min(z, 30); o.rotation.y = 0; c.ov.speed = a > 0 ? .8 : 0;
      cam(c, t, [2, 6.2, 14], [0, 3.4, -6], 46, .04, a > 0 ? .1 : 0);
      o.reset(); if (a > 0) zoomPose(o, t); else { o.userData.head.rotation.x = .3; o.userData.armR.rotation.x = -.8; o.userData.armL.rotation.x = -.8; } o.setFace(a > 0 ? 'happy' : 'smile');
      tr(0, o.position.z, 1, t, a > 0);
      d.reset(); d.idle(t); d.setFace(a > .1 ? 'shock' : 'smile'); m.reset(); m.idle(t); m.setFace(a > .1 ? 'shock' : 'smile'); if (a > .1) { d.userData.armL.rotation.z = -2; d.userData.armR.rotation.z = 2; m.userData.armL.rotation.z = -2; m.userData.armR.rotation.z = 2; }
      popAt(c, 'ZOOM!', GRN, [0, 6, -10], tz, t, 0, 130); };
  },
  // ---------------- L23 ----------------
  family(c) {
    street(c); const o = dev(c, 0, 0, WZ - .8, Math.PI / 2); const s = mia(c, 0, 0, WZ + 1.2, Math.PI / 2, '#e53935'); const tr = streaks(c, 18, 23); const du = dustTrail(c); const tf = w(c, 'family', 0, 1.2);
    return t => { const x = -30 + t * 30; o.position.x = x; s.position.x = x + 1.2; c.ov.speed = .8;
      cam(c, t, [x + 2, 5.0, WZ + 18], [x + 1, 3.0, WZ + .3], 42, 0, .05);
      o.reset(); zoomPose(o, t); o.setFace('happy'); s.reset(); zoomPose(s, t + .2); s.setFace('happy'); tr(x, WZ, 1, t); du(x, WZ, 1, t); popAt(c, 'SUPER SPEED FAMILY', GRN, [x + .6, 6.8, WZ], tf - .3, t, 0, 90); };
  },
  // ---------------- L24 ----------------
  dev_ask(c) {
    S.homeYard(c); const P = [.6, 0, -2]; const o = dev(c, ...P, -.05);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.05, margin: 1.9, hy: 4.0 }); o.reset(); o.idle(t); o.point('R'); o.blinkAt(t, 'smug'); c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); };
  },
};
