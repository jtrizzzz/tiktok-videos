// Episode 16: "Bounce Boy" — every time Benny jumps, he bounces higher than a house.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
import { house as house1 } from '/web/kit.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng, canvasTex, ease } = K;

// ---------- cast ----------
const KS = .78;
const MK = {
  benny: () => K.person({ top: '#ffb300', topDark: '#ff8f00', pants: '#1565c0', hair: 'spiky', hairColor: '#1a1110', skin: K.SKIN.brown, shoes: '#e53935', seed: .6 }),
  mom: () => K.person({ style: 'cardigan', top: '#26a69a', inner: '#ffffff', pants: '#37474f', hair: 'bun', hairColor: '#1a1110', skin: K.SKIN.brown, lashes: true, shoes: '#00695c', seed: 1.4 }),
  neigh: () => K.person({ style: 'cardigan', top: '#ef5350', inner: '#ffffff', pants: '#455a64', hair: 'gray', hairColor: '#d0d0d0', skin: K.SKIN.light, glasses: true, shoes: '#3e2723', seed: 2.4 }),
  mayor: () => K.person({ style: 'suit', top: '#1b5e20', pants: '#263238', hair: 'gray', hairColor: '#bdbdbd', skin: K.SKIN.tan, tie: '#e53935', shoes: '#111111', seed: 3.1 }),
  princ: () => K.person({ style: 'suit', top: '#5d4037', pants: '#3e2723', hair: 'bun', hairColor: '#3e2723', skin: K.SKIN.light, lashes: true, glasses: true, tie: '#8e24aa', shoes: '#212121', seed: 2.7 }),
};

// ---------- helpers ----------
const YEL = '#ffd84a', GRN = '#7dff7a', RED = '#ff8a80', BLU = '#8fd8ff', ORG = '#ffb74d';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
const benny = (c, x, y, z, ry = 0) => add(c, MK.benny(), x, y, z, ry, KS);
const mom = (c, x, y, z, ry = 0) => add(c, MK.mom(), x, y, z, ry, 1.0);
const neigh = (c, x, y, z, ry = 0) => add(c, MK.neigh(), x, y, z, ry, 1.0);
const mayor = (c, x, y, z, ry = 0) => add(c, MK.mayor(), x, y, z, ry, 1.0);
const princ = (c, x, y, z, ry = 0) => add(c, MK.princ(), x, y, z, ry, 1.0);
const kid = (c, i, x, y, z, ry, s = .92) => add(c, S.CAST.kid(i), x, y, z, ry, s);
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
// bounce arc height at time t for a hop that starts at t0 and lasts T
function hop(t, t0, H, T) { const u = (t - t0) / T; if (u <= 0 || u >= 1) return 0; return H * 4 * u * (1 - u); }
// arms up, knees tucked: flying pose
function airPose(p, k = 1) { const u = p.userData; u.armL.rotation.z = -2.6 * k; u.armR.rotation.z = 2.6 * k; u.legL.rotation.x = -.7 * k; u.legR.rotation.x = .3 * k; }
// wind-up before a jump: lean and swing arms back
function windUp(p, k) { const u = p.userData; u.torso.rotation.x = .3 * k; u.armL.rotation.x = u.armR.rotation.x = .9 * k; u.legL.rotation.x = u.legR.rotation.x = -.25 * k; }
function boing(c, seed = 1, color = '#fff3a0') { const sp = K.sparkles(36, color, seed); sp.visible = false; c.scene.add(sp);
  return (t, t0, pos) => { const a = t - t0; if (a < 0 || a > .9) { sp.visible = false; return; } sp.visible = true; sp.position.set(...pos); sp.burst(a + .03, 3); }; }
// heavy snow boots stuck to the feet
function boots(p) { const m = mat('#6d4c41', { rough: .75 }), cf = mat('#f5f5f5', { rough: 1 }); return [p.userData.legL, p.userData.legR].map(leg => { const g = new THREE.Group(); const b = box(1.18, 1.15, 1.34, m, .2); b.position.set(0, -1.48, .1); g.add(b); const s = box(1.24, .22, 1.42, mat('#3e2723'), .06); s.position.set(0, -1.98, .1); g.add(s); const cu = box(1.26, .32, 1.26, cf, .12); cu.position.set(0, -.86, 0); g.add(cu); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); leg.add(g); return g; }); }
function looseBoot() { const g = new THREE.Group(); const b = box(1.18, 1.15, 1.34, mat('#6d4c41', { rough: .75 }), .2); b.position.y = .6; g.add(b); const cu = box(1.26, .32, 1.26, mat('#f5f5f5', { rough: 1 }), .12); cu.position.y = 1.2; g.add(cu); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function ball() { const t = canvasTex(256, 128, (x, W, H) => { x.fillStyle = '#f57c00'; x.fillRect(0, 0, W, H); x.strokeStyle = '#3e2723'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.moveTo(W / 4, 0); x.lineTo(W / 4, H); x.moveTo(W * .75, 0); x.lineTo(W * .75, H); x.stroke(); });
  const b = sphere(.62, mat('#ffffff', { rough: .55, map: t }), 20); b.castShadow = true; return b; }
function starShape(r = 1.2, d = .35) { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? sh.lineTo(x, y) : sh.moveTo(x, y); } sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2 }); g.translate(0, 0, -d / 2);
  const m = new THREE.Mesh(g, mat('#ffd54f', { metal: .5, rough: .3, emissive: '#ffb300', ei: .9, unique: true })); m.castShadow = true; return m; }
function ladder(h = 14) { const g = new THREE.Group(); const m = mat('#b0bec5', { metal: .5, rough: .4 }); for (const x of [-.9, .9]) { const r = box(.22, h, .22, m); r.position.set(x, h / 2, 0); g.add(r); } for (let y = 1; y < h; y += 1.2) { const s = box(1.8, .16, .2, m); s.position.set(0, y, 0); g.add(s); } g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function skyAndLight(c, focus) { const { scene } = c; scene.add(K.skyDome('#3aa0ff', '#9ad7ff', '#d8f1ff', { clouds: 16 })); scene.add(K.mountains(14, 420)); const L = K.dayLook(scene, { focus, shadow: 42 }); scene.add(K.ground(1400, '#7bd35a')); return L; }

// ---------- sets ----------
// outdoor basketball court; hoop at the -z end
const RIM = [0, 10.4, -12.2];
function court(c) {
  const { scene } = c; const r = rng(31); skyAndLight(c, [0, 0, -4]);
  const tx = canvasTex(512, 768, (x, W, H) => { x.fillStyle = '#3f7fbf'; x.fillRect(0, 0, W, H); x.fillStyle = '#e57a3c'; x.fillRect(W * .32, 0, W * .36, H * .3); x.strokeStyle = '#ffffff'; x.lineWidth = 7;
    x.strokeRect(6, 6, W - 12, H - 12); x.strokeRect(W * .32, 6, W * .36, H * .3); x.beginPath(); x.arc(W / 2, H * .3, W * .18, 0, Math.PI); x.stroke(); x.beginPath(); x.arc(W / 2, 6, W * .42, 0, Math.PI); x.stroke(); x.beginPath(); x.moveTo(6, H - 6); x.lineTo(W - 6, H - 6); x.stroke(); x.beginPath(); x.arc(W / 2, H - 6, W * .16, Math.PI, 0); x.stroke(); });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 44), mat('#ffffff', { rough: .75, map: tx })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, .03, 7.5); fl.receiveShadow = true; scene.add(fl);
  const hp = new THREE.Group(); const pm = mat('#37474f', { metal: .4, rough: .5 });
  const pole = cyl(.32, .36, RIM[1] + 2.4, pm, 12); pole.position.set(0, (RIM[1] + 2.4) / 2, -14.8); hp.add(pole);
  const arm = box(.4, .4, 2.0, pm); arm.position.set(0, RIM[1] + 1.8, -13.9); hp.add(arm);
  const bt = canvasTex(384, 240, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.strokeStyle = '#e53935'; x.lineWidth = 12; x.strokeRect(8, 8, W - 16, H - 16); x.strokeRect(W * .34, H * .42, W * .32, H * .44); });
  const board = box(6.4, 4, .25, mat('#ffffff', { rough: .3, map: bt })); board.position.set(0, RIM[1] + 1.7, -12.9); hp.add(board);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.0, .09, 8, 28), mat('#ff5722', { metal: .4, rough: .4 })); rim.rotation.x = Math.PI / 2; rim.position.set(...RIM); hp.add(rim);
  const net = new THREE.Mesh(new THREE.CylinderGeometry(.98, .62, 1.5, 14, 3, true), new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true })); net.position.set(RIM[0], RIM[1] - .78, RIM[2]); hp.add(net);
  hp.traverse(o => { if (o.isMesh && o !== net) o.castShadow = true; }); scene.add(hp);
  const bench = new THREE.Group(); const bs = box(10, .4, 1.4, mat('#8d6e63', { map: K.plankTex('#8d6e63') })); bs.position.y = 1.6; bench.add(bs); for (const x of [-4.4, 4.4]) { const l = box(.3, 1.6, 1.2, mat('#455a64')); l.position.set(x, .8, 0); bench.add(l); } bench.position.set(-17.5, 0, 10); bench.rotation.y = Math.PI / 2; scene.add(bench);
  scene.add(K.grass({ cx: 0, cz: 0, r: 48, n: 46000, exclude: (x, z) => Math.abs(x) < 15.4 && z > -15 && z < 30 }));
  for (let i = 0; i < 7; i++) { const t = K.roundTree(1.2 + r() * .3, ['#5cb85c', '#4caf50', '#7cc94a'][i % 3], r); t.position.set(-30 + i * 10, 0, -30 - r() * 6); scene.add(t); }
  for (const x of [-22, 22]) scene.add(K.flowers({ x, z: -18, w: 6, d: 1.4, n: 200, seed: x > 0 ? 3 : 5 }));
  return { rim, net };
}
// street of houses; Benny's house is house 2
const HX = [-30, -13, 4, 21], HZ = -10, HC = ['#ffd6a5', '#caffbf', '#9bf6ff', '#ffc6ff'], RC = ['#ef476f', '#118ab2', '#06d6a0', '#8338ec'];
const PEAK = 7.5 + 4.2;
function street(c, o = {}) {
  const { scene } = c; const r = rng(12); skyAndLight(c, [4, 0, -4]);
  const H = HX.map((x, i) => { const h = house1({ color: HC[i], roof: RC[i], door: RC[(i + 1) % 4], w: 14, h: 7.5, trim: '#ffffff' }); h.userData.windows?.forEach(wd => { wd.material.emissiveIntensity = 0; wd.material.color.set('#a9dcff'); }); if (h.userData.porchLight) h.userData.porchLight.visible = false; h.position.set(x, 0, HZ); scene.add(h); return h; });
  const lights = HX.map(x => { const g = new THREE.Group(); g.add(K.stringLights([x - 7.6, 7.3, HZ + 5.95], [x + 7.6, 7.3, HZ + 5.95], 22, .45)); g.add(K.stringLights([x - 7.6, 7.3, HZ + 5.95], [x, PEAK + .2, HZ + 5.95], 10, .1)); g.add(K.stringLights([x, PEAK + .2, HZ + 5.95], [x + 7.6, 7.3, HZ + 5.95], 10, .1)); g.visible = (o.lit || []).includes(x); scene.add(g); return g; });
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(120, 3), mat('#e9e4da', { rough: .9 })); walk.rotation.x = -Math.PI / 2; walk.position.set(0, .04, 12); walk.receiveShadow = true; scene.add(walk);
  HX.forEach(x => { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 14.5), mat('#e9e4da', { rough: .9 })); p.rotation.x = -Math.PI / 2; p.position.set(x, .04, 3.7); p.receiveShadow = true; scene.add(p); });
  scene.add(K.grass({ cx: 0, cz: 2, r: 48, n: 50000, exclude: (x, z) => (z < -4.5 && z > -16.5 && HX.some(hx => Math.abs(x - hx) < 8)) || (z > 10.4 && z < 13.6) || (z > -4.5 && z < 11 && HX.some(hx => Math.abs(x - hx) < 1.5)) }));
  HX.forEach((x, i) => scene.add(K.flowers({ x: x - 4.6, z: -3.4, w: 4, d: 1.1, n: 140, seed: i + 2 })));
  for (let i = 0; i < 5; i++) { const t = K.roundTree(1.2 + r() * .3, ['#5cb85c', '#4caf50', '#7cc94a'][i % 3], r); t.position.set(-38 + i * 17, 0, -24); scene.add(t); }
  return { H, lights };
}
// school with a flat roof (top at y 15, front wall at z -14)
const ROOF_Y = 15, WALL_Z = -14;
function school(c) {
  const { scene } = c; const r = rng(21); skyAndLight(c, [0, 0, -8]);
  const g = new THREE.Group(); const sb = box(60, 14, 12, mat('#ffcc80', { rough: .8 })); sb.position.y = 7; g.add(sb); const rf = box(62, 1.2, 13, mat('#e53935', { rough: .7 })); rf.position.y = 14.4; g.add(rf);
  for (let i = 0; i < 12; i++) { if (i === 5 || i === 6) continue; const wd = box(3.4, 3, .2, mat('#a9dcff', { rough: .1, metal: .1 }), .1); wd.position.set(-27.5 + i * 5, 8, 6.05); g.add(wd); const wd2 = wd.clone(); wd2.position.y = 3.4; g.add(wd2); }
  const dr = box(6, 6.5, .3, mat('#1e88e5', { rough: .4 })); dr.position.set(0, 3.25, 6.1); g.add(dr);
  const sg = K.sign('SUNNY HILLS SCHOOL', 22, 2.8, { bg: '#ffffff', color: '#e53935', size: 92, border: '#e53935' }); sg.position.set(0, 11.2, 6.2); g.add(sg);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.position.set(0, 0, -20); scene.add(g);
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), mat('#9aa5ad', { rough: .9 })); pad.rotation.x = -Math.PI / 2; pad.position.set(0, .03, -6); pad.receiveShadow = true; scene.add(pad);
  scene.add(K.grass({ cx: 0, cz: 0, r: 48, n: 46000, exclude: (x, z) => z < -13.6 || (Math.abs(x) < 20.4 && z < 2.4) }));
  for (let i = 0; i < 6; i++) { const t = K.roundTree(1.1 + r() * .3, ['#5cb85c', '#4caf50', '#7cc94a'][i % 3], r); t.position.set((i % 2 ? 1 : -1) * (26 + r() * 6), 0, -4 + Math.floor(i / 2) * 9); scene.add(t); }
  return { g };
}
// kitchen with a big table (money count)
const TB = { w: 9, d: 5, top: 2.7 };
function kitchenB(c) { const r = S.kitchen(c);
  c.scene.children.forEach(o => { if (o.isMesh && o.position.y > 3.7 && o.position.y < 5.2 && Math.abs(o.position.z - .8) < 1.6 && Math.abs(o.position.x) < 3) o.visible = false; }); r.table.visible = false;
  const ceil = box(30, .4, 24, mat('#fffaf0', { rough: .9 })); ceil.position.set(0, 13.2, 0); ceil.castShadow = false; ceil.receiveShadow = false; c.scene.add(ceil);
  const tbl = new THREE.Group(); const top = box(TB.w, .3, TB.d, mat('#ffcc80', { rough: .5, map: K.plankTex('#ffcc80') }), .08); top.position.y = TB.top - .15; tbl.add(top);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(.35, TB.top - .3, .35, mat('#8d6e63')); l.position.set(x * (TB.w / 2 - .5), (TB.top - .3) / 2, z * (TB.d / 2 - .5)); tbl.add(l); }
  c.scene.add(tbl); return r; }
const Z_K = [-1.2, 0, -3.05], M_K = [-5.6, 0, -.6];
// the giant town Christmas tree
const T = [0, 0, -16], TOP_Y = 33;
function bigTree(c) {
  const g = new THREE.Group(); const gm = mat('#1f7a3a', { rough: .8 }); const r = rng(77);
  const tr = cyl(1.4, 1.9, 4, mat('#5d4037'), 12); tr.position.y = 2; g.add(tr);
  const tiers = [[11, 10, 3], [9.2, 9, 9], [7.4, 8, 14.5], [5.6, 7, 19.5], [3.8, 6, 24], [2.2, 5, 28]];
  tiers.forEach(([rr, h, y]) => { const cn = new THREE.Mesh(new THREE.ConeGeometry(rr, h, 30), gm); cn.position.y = y + h / 2; g.add(cn); });
  const onTree = (f0 = .05, f1 = .8) => { const [rr, h, y] = tiers[Math.floor(r() * tiers.length)]; const f = f0 + r() * (f1 - f0); const th = r() * 6.28; const rad = rr * (1 - f) + .15; return [Math.cos(th) * rad, y + h * f, Math.sin(th) * rad]; };
  const om = ['#e53935', '#ffd54f', '#42a5f5', '#ffffff'].map(cc => mat(cc, { metal: .4, rough: .3 }));
  for (let i = 0; i < 60; i++) { const s = sphere(.45, om[i % 4], 12); s.position.set(...onTree(.1, .85)); g.add(s); }
  const bulbs = ['#ffd36b', '#ff5c8a', '#6bd8ff', '#9bff6b'].map(cc => { const m = new THREE.MeshStandardMaterial({ color: '#555555', emissive: cc, emissiveIntensity: 0 }); const im = new THREE.InstancedMesh(new THREE.SphereGeometry(.26, 8, 6), m, 90); const M = new THREE.Matrix4(); for (let i = 0; i < 90; i++) { M.makeTranslation(...onTree(.02, .92)); im.setMatrixAt(i, M); } im.castShadow = false; g.add(im); return { m, cc }; });
  g.traverse(o => { if (o.isMesh && !o.isInstancedMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const star = starShape(1.6, .45); star.position.set(0, TOP_Y + 1.3, 0); star.visible = false; g.add(star);
  const glow = new THREE.PointLight('#ffd9a0', 0, 70, 1.3); glow.position.set(0, 14, 13); g.add(glow);
  g.position.set(...T); c.scene.add(g);
  g.userData.setLit = k => { bulbs.forEach(b => { b.m.emissiveIntensity = 3.2 * k; b.m.color.set(k > .5 ? b.cc : '#555555'); }); glow.intensity = 260 * k; };
  g.userData.star = star; return g;
}
function square(c, o = {}) {
  const { scene } = c; const r = rng(5);
  scene.add(K.skyDome('#0d1440', '#2a3a8a', '#4a5fb0', { stars: 1200, moon: [300, 330, -560] })); scene.add(K.mountains(14, 420, ['#24305e', '#1d2752', '#2b3a70']));
  K.nightLook(scene, { focus: [0, 0, -6], shadow: 46, hemi: 1.0, moon: 1.3, fog: '#1e2a5a' }); scene.add(K.ground(1400, '#3d8a3a'));
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(24, 64), mat('#ffffff', { rough: .9, map: K.tileTex('#b0aaa0', '#9c958a', 16) })); plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, .03, -8); plaza.receiveShadow = true; scene.add(plaza);
  scene.add(K.grass({ cx: 0, cz: -8, r: 60, n: 40000, exclude: (x, z) => x * x + (z + 8) * (z + 8) < 24.4 * 24.4 || z < -48 }));
  for (let i = 0; i < 7; i++) { const h = house1({ color: HC[i % 4], roof: RC[(i + 2) % 4], door: RC[i % 4], w: 13, h: 7.5, trim: '#ffffff' }); h.position.set(-48 + i * 16, 0, -56); scene.add(h); }
  for (const [x, z] of [[-14, 8], [14, 8], [-20, -6], [20, -6]]) { const lp = new THREE.Group(); const p = cyl(.18, .22, 8, mat('#263238', { metal: .5 }), 8); p.position.y = 4; lp.add(p); const b = sphere(.6, mat('#fff3c4', { emissive: '#ffd27a', ei: 2.5 }), 14); b.position.y = 8.3; lp.add(b); lp.position.set(x, 0, z); scene.add(lp); const pl = new THREE.PointLight('#ffd9a0', 90, 34, 1.4); pl.position.set(x, 8, z); scene.add(pl); }
  const fill = new THREE.PointLight('#fff1d6', 120, 60, 1.2); fill.position.set(0, 12, 26); scene.add(fill);
  const tree = bigTree(c); tree.userData.setLit(o.lit ? 1 : 0); tree.userData.star.visible = !!o.star;
  return { tree };
}
const SQ_B = [3.0, 0, 9.0];

export const SHOTS = {
  // ---------------- L0 ----------------
  hook_jump(c) {
    street(c); const P = [4, 0, 4.5]; const o = benny(c, ...P, 0); const tj = w(c, 'jumped', 0, .9); const bo = boing(c, 2);
    return t => { const y = hop(t, tj, 16, 2.4); frame(c, t, [[P[0], P[2]]], { az: .1, margin: 2.6, hy: 4 + y * .55 });
      o.reset(); o.idle(t); o.position.y = y; if (t < tj) { windUp(o, smooth(tj - .5, tj - .05, t)); o.setFace('determined'); } else { airPose(o); o.setFace('happy'); } bo(t, tj, [P[0], .6, P[2]]); popAt(c, 'BOING!', YEL, [P[0], 2.5, P[2] + 1], tj, t, 0, 130); };
  },
  hook_high(c) {
    street(c); const P = [4, 0, -2]; const o = benny(c, ...P, 0);
    return t => { const y = PEAK + 4.5 + Math.sin(clamp(t / c.I.dur) * Math.PI) * 1.2; cam(c, t, [9, y + 2.2, 22], [4, y + 1.2, -4], 42, .05);
      o.reset(); o.position.y = y; airPose(o); o.setFace('happy'); popAt(c, 'HIGHER THAN A HOUSE', GRN, [4, PEAK - 1.5, -4], w(c, 'higher', 0, .3), t, 0, 92); };
  },
  // ---------------- L1 ----------------
  benny_intro(c) {
    court(c); const P = [0, 0, 6]; const o = benny(c, ...P, 0); const a = kid(c, 3, -3.4, 0, 3.4, .35, 1.0), b = kid(c, 4, 3.4, 0, 3.2, -.35, 1.0); const ts = w(c, 'shortest', 0, 1.5);
    return t => { frame(c, t, [[P[0], P[2]], [-3.4, 3.4], [3.4, 3.2]], { az: 0, margin: 1.7, hy: 4.8 });
      o.reset(); o.idle(t); o.wave(t, 'R'); o.blinkAt(t, t > ts ? 'nervous' : 'happy'); [a, b].forEach((q, i) => { q.reset(); q.idle(t + i); q.blinkAt(t + i, 'smile'); });
      popAt(c, 'SHORTEST', RED, [P[0], 5.6, P[2]], ts, t, 0, 115); };
  },
  // ---------------- L2 ----------------
  jump_ball(c) {
    court(c); const P = [1.5, 0, 2]; const o = benny(c, ...P, Math.PI * .72); const k = kid(c, 5, -2.6, 0, -2.0, .6, 1.0); const bl = ball(); c.scene.add(bl); const tj = w(c, 'jumped', 0, .6);
    return t => { const y = hop(t, tj, 5.5, 1.4); cam(c, t, [6.5, 3.6 + y * .7, 15], [.6, 3.0 + y * .9, 0], 44, .05);
      bl.position.set(-.8 + .3 * Math.sin(t * 2), 6.4 + Math.sin(t * 3) * .3, -.2);
      o.reset(); o.position.y = y; if (t < tj) { windUp(o, smooth(tj - .4, tj, t)); o.setFace('determined'); } else { airPose(o); o.setFace('happy'); }
      k.reset(); k.idle(t); lookUp(k, .3); k.userData.armL.rotation.z = -2.6; k.userData.armR.rotation.z = 2.6; k.setFace('determined'); };
  },
  over_hoop(c) {
    const R = court(c); const o = benny(c, 0, 0, 0, Math.PI); const bl = ball(); c.scene.add(bl); c.dof = false;
    return t => { const u = clamp(t / c.I.dur); const y = RIM[1] + 1.5 + Math.sin(u * Math.PI) * 2.2; const z = lerp(-4.5, -9.5, u); o.position.set(0, y, z);
      cam(c, t, [8, RIM[1] + 4.5, 12], [0, RIM[1] + 2.2, -9], 44, .05);
      o.reset(); airPose(o); o.userData.armR.rotation.z = 2.9; o.setFace('happy'); o.updateMatrixWorld(true); const v = new THREE.Vector3(); o.userData.armR.children[1].getWorldPosition(v); bl.position.set(v.x, v.y + .3, v.z);
      popAt(c, 'OVER THE HOOP!', GRN, [0, RIM[1] - 1.5, -8], .15, t, 0, 100); };
  },
  // ---------------- L3 ----------------
  dunk(c) {
    const R = court(c); const o = benny(c, 0, 0, 0, Math.PI); const bl = ball(); c.scene.add(bl); const td = w(c, 'dunked', 0, .8); const bo = boing(c, 4, '#ffe082');
    return t => { const u = smooth(0, td, t); const y = lerp(RIM[1] + 3.5, RIM[1] - 4.3, smooth(0, td + .25, t)); o.position.set(0, Math.max(0, y), RIM[2] + 1.6); cam(c, t, [6.5, RIM[1] + 1.0, 4.5], [0, RIM[1] - .5, RIM[2]], 46, .04, t > td && t < td + .35 ? .07 : 0);
      o.reset(); airPose(o); o.userData.armL.rotation.z = -1.0; o.userData.armR.rotation.z = 2.4 - 1.2 * u; o.userData.armR.rotation.x = -.8 * u; o.setFace(t > td ? 'happy' : 'determined');
      const by = t < td ? RIM[1] + 1.2 - .8 * u : RIM[1] - 1.0 - 9 * (t - td) * (t - td) * 3; bl.position.set(0, Math.max(.62, by), RIM[2] + (t < td ? .9 * (1 - u) : 0));
      R.net.scale.y = t > td && t < td + .3 ? 1.25 : 1; bo(t, td, [RIM[0], RIM[1], RIM[2]]); popAt(c, 'BOING!', YEL, [0, RIM[1] + 3, RIM[2] + 1], .05, t, 0, 130); popAt(c, 'DUNK!', GRN, [0, RIM[1] + 1, RIM[2] + 1], td, t, 0, 130); };
  },
  // ---------------- L4 ----------------
  win_game(c) {
    court(c); const L = [[-3.6, 3.2, .4, 3], [3.6, 3.0, -.4, 4], [-6.0, -.6, .5, 5], [5.8, -.8, -.5, 6]]; const ks = L.map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry, 1.0)); const o = benny(c, 0, 0, 6.2, 0); const sp = K.sparkles(60, '#fff3a0', 9); c.scene.add(sp); const tw = w(c, 'won', 0, .3);
    return t => { frame(c, t, [[0, 6.2], ...L.map(p => [p[0], p[1]])], { az: 0, margin: 1.5, hy: 4.8 });
      o.reset(); o.cheer(t); o.position.y = hop(((t % .9) + .9) % .9, 0, 1.4, .9); o.setFace('happy'); ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .4); q.setFace('happy'); });
      sp.visible = t > tw; sp.position.set(0, 8, 3); sp.burst(((t - tw) % 1 + 1) % 1 + .05, 5); popAt(c, 'WE WON!', GRN, [0, 9.6, 3], tw, t, 0, 130); };
  },
  // ---------------- L5 ----------------
  pay_five(c) {
    street(c); const n = neigh(c, 2.2, 0, 3.2, .5); const o = benny(c, 6.0, 0, 6.4, -.55); const tf = w(c, 'five', 0, .8); const b = bill(); holdIn(n, b, 'R', [0, -2.25, .35]);
    return t => { frame(c, t, [[2.2, 3.2], [6.0, 6.4]], { az: .25, hy: 4.6, margin: 1.9 });
      n.reset(); n.idle(t); n.userData.armR.rotation.x = -1.4 * smooth(tf - .4, tf, t); b.rotation.x = -n.userData.armR.rotation.x; b.visible = t > tf - .3; n.blinkAt(t, 'smile');
      o.reset(); o.idle(t); o.userData.head.rotation.y = -.25; o.blinkAt(t, t > tf ? 'happy' : 'smile'); popAt(c, '+$5', GRN, [2.2, 7.4, 3.2], tf, t, 0, 140); if (t > tf) setCounter(c, 5, tf, t); };
  },
  hang_lights(c) {
    const S2 = street(c); const hx = HX[2]; const o = benny(c, hx + 3.5, 0, -2.6, 0); const tl = w(c, 'lights', 0, .6);
    return t => { const y = 6.2 + Math.sin(clamp(t / c.I.dur) * Math.PI) * 1.6; cam(c, t, [hx + 9, y + 3.2, 14], [hx + 1.5, y + 2.2, -4], 42, .04); setCounter(c, 5, -1, t);
      o.reset(); o.position.y = y; airPose(o, .6); o.userData.armR.rotation.z = 2.9; o.setFace('happy'); S2.lights[2].visible = t > tl; popAt(c, 'CHRISTMAS LIGHTS', GRN, [hx + 2.5, 5.2, -4], tl, t, 0, 80); };
  },
  // ---------------- L6 ----------------
  roof_hop(c) {
    const S2 = street(c, { lit: [HX[2]] }); const o = benny(c, 0, 0, HZ, 0); const T1 = [HX[2], HX[3]];
    return t => { const u = clamp(t / c.I.dur); const x = lerp(HX[1] - 2, HX[3] + 1, u); const ph = (u * 2) % 1; const y = PEAK + .3 + 5.5 * 4 * ph * (1 - ph);
      o.position.set(x, y, HZ + 1); o.rotation.y = .5; cam(c, t, [x - 2, y + 4.4, 13], [x + 1, y + 2.6, HZ], 44, .02); setCounter(c, 5, -1, t);
      o.reset(); airPose(o); o.setFace('happy'); S2.lights[1].visible = x > HX[1] + 1; S2.lights[3].visible = x > HX[3] - 2; S2.lights[0].visible = true;
      popAt(c, 'ROOF TO ROOF', GRN, [x, PEAK - 1.0, HZ + 3], .2, t, 0, 100); };
  },
  // ---------------- L7 ----------------
  money_300(c) {
    kitchenB(c); const o = benny(c, ...Z_K, 0); const m = mom(c, ...M_K, .9);
    const stacks = [0, 1, 2].map(i => { const s = box(1.6, 1, .8, mat('#ffffff', { rough: .6, map: K.signTex('$ $ $', { bg: '#81c784', color: '#1b5e20', size: 110, border: '#2e7d32', w: 512, h: 256 }) }), .05); s.position.set(.9 + i * 1.25, 0, -1.2); s.rotation.y = -.2; c.scene.add(s); return s; });
    const sp = K.sparkles(60, '#b9f6ca', 12); c.scene.add(sp); const td = w(c, 'dollars', 0, c.I.dur - .4); const tend = Math.min(c.I.dur - .3, td + .1);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [M_K[0], M_K[2]]], { az: .12, hy: 4.6, margin: 2.4, dx: .7 });
      const u = smooth(.05, tend, t); const v = 5 + Math.round(u * 59) * 5; const done = v >= 300;
      o.reset(); if (done) o.cheer(t); else o.idle(t); o.setFace(done ? 'happy' : 'smug'); m.reset(); if (done) m.cheer(t + .2); else m.idle(t); m.setFace(done ? 'happy' : 'shock');
      stacks.forEach((s, i) => { const h = .1 + 1.4 * clamp(u * 3 - i); s.scale.y = h; s.position.y = TB.top + h / 2; });
      sp.visible = done; if (done) { sp.position.set(0, 6.5, -1); sp.burst((t - tend) + .05, 5); }
      c.ov.counter = { value: v, dir: 1, pop: done ? Math.max(0, 1 - (t - tend) / .2) : 0 }; };
  },
  // ---------------- L8 ----------------
  bounce_boy(c) {
    court(c); const P = [0, 0, 6]; const o = benny(c, ...P, 0); const tq = w(c, 'bounce', 0, .7);
    const ks = [[-3.4, 3.4, .5, 7], [3.4, 3.4, -.5, 8], [-5.0, .4, .4, 9], [5.0, .4, -.4, 10]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry, 1.0));
    const sp = K.sparkles(60, '#fff3a0', 11); c.scene.add(sp);
    return t => { frame(c, t, [[P[0], P[2]], [-5, .4], [5, .4]], { az: 0, margin: 1.6, hy: 4.9 });
      o.reset(); o.cheer(t); o.position.y = hop(((t % .8) + .8) % .8, 0, 1.6, .8); o.setFace('happy'); ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .7); q.setFace('happy'); });
      sp.visible = t > tq; sp.position.set(0, 8.5, 5); sp.burst(((t - tq) % 1.0 + 1) % 1.0 + .05, 5); popAt(c, 'BOUNCE BOY', GRN, [0, 7.6, 5], tq, t, 0, 115); };
  },
  // ---------------- L9 ----------------
  cant_stop(c) {
    school(c); const P = [0, 0, 0]; const o = benny(c, ...P, .1); const k = kid(c, 12, -4.2, 0, -5.4, .5); const tb = w(c, 'bouncing', 0, .8);
    return t => { const ph = ((t % .62) + .62) % .62; const y = hop(ph, 0, 2.6, .62); frame(c, t, [[P[0], P[2]]], { az: .1, margin: 3.2, hy: 5.6, dx: -.8 });
      o.reset(); o.position.y = y; airPose(o, .55); o.setFace('nervous'); k.reset(); k.idle(t); k.setFace('shock');
      popAt(c, "CAN'T STOP!", RED, [P[0] - 1, 9.2, P[2]], tb, t, 0, 100); };
  },
  // ---------------- L10 ----------------
  onto_roof(c) {
    school(c); const o = benny(c, 0, 0, 0, Math.PI); const k = kid(c, 13, -5.5, 0, 3, .6); k.visible = false; const t0 = .05, T1 = Math.max(.9, c.I.dur - .15);
    return t => { const u = smooth(t0, T1, t); const z = lerp(-2, WALL_Z - 1.8, u); const y = lerp(0, ROOF_Y, u) + 9 * 4 * u * (1 - u) * .5;
      o.position.set(0, y, z); o.rotation.y = Math.PI * (1 - u) ; cam(c, t, [10, 9 + y * .45, 20], [0, 5.5 + y * .75, z], 46, .02);
      o.reset(); if (u < .98) { airPose(o); o.setFace('shock'); } else { o.idle(t); o.setFace('nervous'); } k.reset(); k.idle(t); lookUp(k, .5); k.setFace('shock'); k.userData.armL.rotation.z = -1; k.userData.armR.rotation.z = 1; };
  },
  stuck(c) {
    school(c); const P = [0, ROOF_Y, WALL_Z - 1.6]; const o = benny(c, ...P, 0); const ts = w(c, 'stuck', 0, .4);
    return t => { cam(c, t, [4, ROOF_Y + 6.4, 6], [0, ROOF_Y + 3.5, WALL_Z - 1.6], 42, .06);
      o.reset(); o.idle(t); o.userData.armL.rotation.z = -.5; o.userData.armR.rotation.z = .5; o.userData.head.rotation.x = .2; o.setFace('nervous'); popAt(c, 'STUCK!', RED, [0, ROOF_Y + 7.4, WALL_Z - 1], ts, t, 0, 135); };
  },
  // ---------------- L11 ----------------
  ladder(c) {
    school(c); const ld = ladder(ROOF_Y + .6); ld.position.set(3, 0, WALL_Z + 2.4); ld.rotation.x = -.16; c.scene.add(ld); const o = benny(c, 1.2, ROOF_Y, WALL_Z - 1.2, .2); const p = princ(c, 3, 0, WALL_Z + 2.6, Math.PI);
    return t => { const u = clamp(t / c.I.dur); const py = lerp(3.2, 8.2, u); p.position.set(3, py, WALL_Z + 2.4 + 1.0 - py * .16 + .5); cam(c, t, [11, 12.5, 27], [2, 10.2, WALL_Z], 44, .03);
      p.reset(); p.walk(t, .6, .5); p.userData.armL.rotation.x = p.userData.armR.rotation.x = -2.6; o.reset(); o.idle(t); o.userData.head.rotation.x = .45; o.setFace('nervous'); popAt(c, 'GIANT LADDER', ORG, [3, 4, WALL_Z + 3], .3, t, 0, 105); };
  },
  // ---------------- L12 ----------------
  kids_laugh(c) {
    school(c); const o = benny(c, -.5, 0, -6.5, .15); const p = princ(c, -4.2, 0, -8.2, .4); const L = [[2.6, -1.6, -.6, 14], [5.4, -4.0, -.8, 15], [-2.4, .6, .2, 16]]; const ks = L.map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry, .95)); const tl = w(c, 'laughed', 0, .4);
    return t => { frame(c, t, [[-.5, -6.5], [-4.2, -8.2], ...L.map(q => [q[0], q[1]])], { az: .12, margin: 1.5, hy: 4.6 });
      o.reset(); o.idle(t); o.userData.head.rotation.x = .25; o.setFace('sad'); p.reset(); p.idle(t); p.setFace('smile');
      ks.forEach((q, i) => { q.reset(); q.idle(t + i); q.point('R'); q.userData.torso.rotation.x = .08 * Math.sin(t * 14 + i); q.setFace(((t * 7 + i) % 2) < 1 ? 'happy' : 'talkA'); }); popAt(c, 'HA HA HA', RED, [2.5, 8.4, -3], tl, t, 0, 115); };
  },
  // ---------------- L13 ----------------
  boots_on(c) {
    S.bedroom(c); const P = [-3, 0, 2]; const o = benny(c, ...P, .15); boots(o); const tb = w(c, 'boots', 0, 1.0), ts = w(c, 'stopped', 0, 1.6);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .12, margin: 2.4, hy: 3.6, fy: .36 });
      o.reset(); o.idle(t); o.userData.head.rotation.x = t < tb + .3 ? .45 : .1; o.setFace(t > ts ? 'determined' : 'sad'); popAt(c, 'HEAVY BOOTS', ORG, [P[0], 1.2, P[2] + 1.5], tb, t, 0, 100); popAt(c, 'NO MORE JUMPING', RED, [P[0], 6.4, P[2]], ts, t, 0, 100); };
  },
  // ---------------- L14 ----------------
  sad_alone(c) {
    const Y = S.homeYard(c); const P = [0, 0, -15.2]; const o = benny(c, ...P, 0); boots(o);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .1, margin: 2.4, hy: 3.0, fy: .38, tilt: .3 });
      o.reset(); sitDown(o, KS, .5); o.idle(t, .4); o.userData.head.rotation.x = .25; o.userData.armL.rotation.x = o.userData.armR.rotation.x = -.6; o.setFace('sad'); };
  },
  // ---------------- L15 ----------------
  town_tree(c) {
    square(c); c.wide = true;
    return t => { cam(c, t, [0, 9, 38], [0, 15, -16], 50, .05); };
  },
  crowd_wait(c) {
    square(c); const o = benny(c, ...SQ_B, -.25); boots(o); const m = mom(c, -1.8, 0, 7.4, .3); const k = kid(c, 18, 6.4, 0, 6.0, -.5);
    return t => { frame(c, t, [[SQ_B[0], SQ_B[2]], [-1.8, 7.4], [6.4, 6.0]], { az: .05, margin: 1.6, hy: 4.8 });
      o.reset(); o.idle(t); o.setFace('smile'); lookUp(o, .15); m.reset(); m.idle(t); m.blinkAt(t, 'smile'); k.reset(); k.idle(t); k.setFace('happy'); popAt(c, 'CHRISTMAS EVE', BLU, [2.5, 9.8, 7.5], .2, t, 0, 100); };
  },
  // ---------------- L16 ----------------
  no_star(c) {
    square(c); const my = mayor(c, -1.2, 0, 5.4, .35); const st = starShape(1.0, .35); holdIn(my, st, 'R', [0, -2.4, .5]); const o = benny(c, ...SQ_B, -.4); boots(o); const tn = w(c, 'nobody', 0, .2);
    return t => { frame(c, t, [[-1.2, 5.4], [SQ_B[0], SQ_B[2]]], { az: .1, margin: 1.8, hy: 5.0 });
      my.reset(); my.idle(t); my.userData.armR.rotation.x = -1.2; st.rotation.x = 1.2; lookUp(my, .4); my.setFace('nervous'); o.reset(); o.idle(t); lookUp(o, .35); o.setFace('nervous');
      popAt(c, 'NO STAR!', RED, [-1.2, 9.4, 5.4], tn, t, 0, 120); };
  },
  // ---------------- L17 ----------------
  too_short(c) {
    square(c); const ld = ladder(14); ld.position.set(T[0] + 3, 0, T[2] + 12.4); ld.rotation.x = -.14; c.scene.add(ld); const my = mayor(c, T[0] + 3, 9.6, T[2] + 13.9, Math.PI); const st = starShape(1.0, .35); holdIn(my, st, 'R', [0, -2.4, .4]); const ts = w(c, 'short', 0, 1.0);
    return t => { cam(c, t, [T[0] + 12, 11.5, T[2] + 32], [T[0] + 2, 13.0, T[2] + 10], 50, .04);
      my.reset(); my.idle(t); my.userData.armR.rotation.z = 2.9; lookUp(my, .5); my.setFace('nervous'); popAt(c, 'TOO SHORT', RED, [T[0] + 3, 23, T[2] + 12], ts, t, 0, 120); };
  },
  // ---------------- L18 ----------------
  boots_off(c) {
    square(c); const P = SQ_B; const o = benny(c, ...P, -.1); const B = boots(o); const st = starShape(.9, .3); holdIn(o, st, 'L', [0, -2.3, .5]);
    const lb = [looseBoot(), looseBoot()]; lb.forEach((b, i) => { b.position.set(P[0] + 1.6 + i * 1.3, 0, P[2] + 1.4); b.rotation.set(0, .4 + i, i ? 1.4 : 0); b.scale.setScalar(KS); b.visible = false; c.scene.add(b); });
    const tt = w(c, 'took', 0, .2), tp = w(c, 'pulled', 0, 1.0);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .05, margin: 2.6, hy: 3.6, fy: .38, dx: -.6 });
      o.reset(); o.idle(t); o.userData.armL.rotation.x = -1.1 * smooth(tt - .3, tt + .1, t); st.rotation.x = -o.userData.armL.rotation.x; st.visible = t > tt - .2;
      const off = t > tp + .15; B.forEach(b => b.visible = !off); lb.forEach(b => b.visible = off); if (t > tp - .3 && !off) o.userData.legR.rotation.x = -.6; o.setFace(t > tp ? 'determined' : 'smile');
      popAt(c, 'BOOTS OFF!', GRN, [P[0] + 2, 2.6, P[2] + 1.5], tp + .15, t, 0, 110); };
  },
  // ---------------- L19 ----------------
  big_jump(c) {
    square(c); const P = SQ_B; const o = benny(c, ...P, -.1); const st = starShape(.9, .3); holdIn(o, st, 'L', [0, -2.3, .5]); const tj = w(c, 'jump', 0, 1.0); const bo = boing(c, 8);
    return t => { const y = t > tj ? 22 * (t - tj) * (t - tj) + 14 * (t - tj) : 0; cam(c, t, [P[0] + 3, 3.4 + y * .85, P[2] + 13], [P[0], 3.6 + y * .95, P[2]], 46, .03, t > tj && t < tj + .3 ? .06 : 0);
      o.reset(); o.position.y = y; if (t < tj) { windUp(o, smooth(tj - .6, tj - .05, t)); o.userData.armL.rotation.x = -.4; o.setFace('determined'); } else { airPose(o); o.setFace('determined'); } st.rotation.x = -o.userData.armL.rotation.x;
      bo(t, tj, [P[0], .5, P[2]]); popAt(c, 'BOING!!!', YEL, [P[0], 2.5, P[2] + 1], tj, t, 0, 140); };
  },
  // ---------------- L20 ----------------
  star_up(c) {
    square(c); const o = benny(c, T[0] + 3.4, 0, T[2] + 4.2, .2); const st = starShape(.9, .3); holdIn(o, st, 'L', [0, -2.3, .5]); c.dof = false;
    return t => { const u = clamp(t / c.I.dur); const y = lerp(8, TOP_Y - 6, ease(u)); o.position.y = y; cam(c, t, [T[0] + 9, y + 5.5, T[2] + 19], [T[0] + 2.4, y + 3.2, T[2] + 3], 44, .02);
      o.reset(); airPose(o); o.setFace('happy'); popAt(c, 'ALL THE WAY UP', GRN, [T[0] + 3, y - 1.5, T[2] + 5], .1, t, 0, 100); };
  },
  star_top(c) {
    const Q = square(c); const P = [T[0] + 2.6, TOP_Y - 4.6, T[2] + 1.5]; const o = benny(c, ...P, -.5); const st = starShape(.9, .3); holdIn(o, st, 'L', [0, -2.3, .5]); const sp = K.sparkles(60, '#fff3a0', 14); c.scene.add(sp); const tp = w(c, 'top', 0, .6); c.dof = false;
    return t => { const y = P[1] + Math.sin(clamp(t / c.I.dur) * Math.PI) * .6; o.position.y = y; cam(c, t, [T[0] + 8, TOP_Y + 2.2, T[2] + 17], [T[0] + 1.2, TOP_Y - 1.8, T[2]], 44, .04);
      o.reset(); airPose(o, .7); o.userData.armL.rotation.z = -2.4; o.setFace('happy'); st.visible = t < tp; Q.tree.userData.star.visible = t >= tp; Q.tree.userData.star.rotation.y = .3;
      sp.visible = t > tp; sp.position.set(T[0], TOP_Y + 1.3, T[2]); sp.burst((t - tp) + .05, 4); popAt(c, 'STAR ON TOP!', GRN, [T[0], TOP_Y + 4, T[2]], tp, t, 0, 115); };
  },
  // ---------------- L21 ----------------
  tree_lit(c) {
    const Q = square(c, { star: true }); c.wide = true; const tl = w(c, 'lit', 0, .5);
    return t => { cam(c, t, [0, 9, 38], [0, 15, -16], 50, .05); Q.tree.userData.setLit(smooth(tl - .1, tl + .15, t));
      popAt(c, 'LIT UP!', GRN, [0, 37, -16], tl, t, 0, 130); };
  },
  crowd_cheer(c) {
    square(c, { lit: true, star: true }); const L = [[-3.2, 4.6, .3, 14], [3.6, 4.2, -.3, 15], [-6.4, 2.0, .45, 16], [6.6, 1.6, -.45, 17]]; const ks = L.map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry, .95)); const o = benny(c, 0, 0, 6.6, 0); const m = mom(c, -1.6, 0, 1.4, .2); const my = mayor(c, 2.0, 0, 1.0, -.2); const tc = w(c, 'cheered', 0, .5);
    return t => { frame(c, t, [[0, 6.6], ...L.map(q => [q[0], q[1]])], { az: 0, margin: 1.5, hy: 5.0 });
      [...ks, m, my].forEach((q, i) => { q.reset(); q.cheer(t + i * .35); q.setFace('happy'); }); o.reset(); o.cheer(t); o.position.y = hop(((t % .8) + .8) % .8, 0, 1.4, .8); o.setFace('happy'); popAt(c, 'HOORAY!', GRN, [0, 10.4, 3], tc, t, 0, 125); };
  },
  // ---------------- L22 ----------------
  thanks(c) {
    square(c, { lit: true, star: true }); const o = benny(c, 2.0, 0, 9.0, -.45); const a = kid(c, 14, -2.2, 0, 7.0, .5, .95), b = kid(c, 15, -4.6, 0, 4.4, .6, .95); const tt = w(c, 'thank', 0, 1.6);
    return t => { frame(c, t, [[2.0, 9.0], [-2.2, 7.0], [-4.6, 4.4]], { az: .15, margin: 2.0, hy: 4.6, dx: .4 });
      a.reset(); a.idle(t); a.talk(t, 'smile', 1); if (t > tt - .3) a.wave(t, 'R'); b.reset(); b.idle(t + 1); b.blinkAt(t, 'smile'); o.reset(); o.idle(t); o.blinkAt(t, t > tt ? 'happy' : 'smile'); popAt(c, 'THANK YOU!', GRN, [-2.2, 8.4, 7.0], tt, t, 0, 115); };
  },
  // ---------------- L23 ----------------
  lift_up(c) {
    square(c, { lit: true, star: true }); const m = mom(c, -2.4, 0, 8.2, .4); const o = benny(c, 1.6, 0, 9.8, -.35); const sp = K.sparkles(60, '#fff3a0', 27); c.scene.add(sp); const tl = w(c, 'lift', 0, 1.6);
    return t => { frame(c, t, [[-2.4, 8.2], [1.6, 9.8]], { az: .1, margin: 1.7, hy: 4.8 });
      m.reset(); m.idle(t); m.userData.head.rotation.y = .3; m.blinkAt(t, 'happy'); o.reset(); o.idle(t); o.userData.head.rotation.y = -.25; o.blinkAt(t + .5, 'happy');
      sp.visible = t > tl - .2; sp.position.set(-.4, 7.4, 9); sp.burst(((t - tl) % 1.0 + 1) % 1.0 + .05, 4); popAt(c, 'DIFFERENT IS GOOD', GRN, [-.4, 8.4, 9.0], tl - .4, t, 0, 100); };
  },
  // ---------------- L24 ----------------
  benny_ask(c) {
    square(c, { lit: true, star: true }); const P = [.6, 0, 9.6]; const o = benny(c, ...P, -.05);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.05, margin: 1.9 }); o.reset(); o.idle(t); o.point('R'); o.blinkAt(t, 'smug'); c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); };
  },
};
