// Episode 14: "Candy Queen" — every time Nina says please, candy falls from the sky.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng, canvasTex } = K;

// ---------- cast ----------
const KS = .9;
const MK = {
  nina: (seed = .5) => K.person({ style: 'hoodie', top: '#7e57c2', topDark: '#5e35b1', pants: '#26a69a', hair: 'bun', hairColor: '#1b1b1b', skin: K.SKIN.brown, lashes: true, shoes: '#ffca28', seed }),
  dad: () => K.person({ style: 'cardigan', top: '#ef6c00', inner: '#ffffff', pants: '#37474f', hair: 'default', hairColor: '#1b1b1b', skin: K.SKIN.brown, glasses: true, shoes: '#3e2723', seed: 2.1 }),
  mom: () => K.person({ style: 'cardigan', top: '#00897b', inner: '#ffffff', pants: '#4e342e', hair: 'ponytail', hairColor: '#1b1b1b', skin: K.SKIN.brown, lashes: true, shoes: '#ad1457', seed: 3.3 }),
  rosa: () => K.person({ style: 'cardigan', top: '#c2185b', inner: '#fff8e1', pants: '#5d4037', hair: 'gray', hairColor: '#e0e0e0', skin: K.SKIN.tan, lashes: true, glasses: true, shoes: '#3e2723', seed: 1.6 }),
};

// ---------- helpers ----------
const YEL = '#ffd84a', GRN = '#7dff7a', PNK = '#ff9ad5', RED = '#ff8a80';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
const nina = (c, x, y, z, ry = 0) => add(c, MK.nina(), x, y, z, ry, KS);
const dad = (c, x, y, z, ry = 0) => add(c, MK.dad(), x, y, z, ry, 1.0);
const mom = (c, x, y, z, ry = 0) => add(c, MK.mom(), x, y, z, ry, 1.0);
const rosa = (c, x, y, z, ry = 0) => add(c, MK.rosa(), x, y, z, ry, .95);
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
// talking "please" face plus hands pressed together in front of the chest
function please(p, t, seed = 0) { const u = p.userData; p.talk(t, 'happy', seed); u.armL.rotation.x = u.armR.rotation.x = -1.25; u.armL.rotation.z = .55; u.armR.rotation.z = -.55; u.head.rotation.x = -.08; }
function lookUp(p, a = .45) { p.userData.head.rotation.x = -a; }

// ---------- candy ----------
const CANDY = ['#ff5252', '#ffeb3b', '#69f0ae', '#40c4ff', '#e040fb', '#ff9100', '#ffffff', '#f06292'];
// falling candy inside a box; returns update(t, t0)
function candyRain(c, b, n = 240, seed = 1, size = .22, avoid = [], az = 0) {
  const fx = Math.sin(az), fz = Math.cos(az); const blocked = (x, z) => avoid.some(([ax, az2]) => { const dx = x - ax, dz = z - az2; return dx * fx + dz * fz > -.8 && Math.abs(dx * fz - dz * fx) < 1.6; });
  const r = rng(seed); const geo = new THREE.SphereGeometry(1, 12, 10); const m = new THREE.MeshStandardMaterial({ roughness: .3, metalness: .05 });
  const im = new THREE.InstancedMesh(geo, m, n); im.castShadow = true; im.frustumCulled = false; const col = new THREE.Color();
  const P = []; for (let i = 0; i < n; i++) { col.set(CANDY[i % CANDY.length]); im.setColorAt(i, col); let px = lerp(b.x0, b.x1, r()), pz = lerp(b.z0, b.z1, r()); for (let k = 0; k < 12 && blocked(px, pz); k++) { px = lerp(b.x0, b.x1, r()); pz = lerp(b.z0, b.z1, r()); } P.push({ x: px, z: pz, off: blocked(px, pz), v: 7 + r() * 4, d: r() * 1.4, s: size * (.7 + r() * .6), sq: .6 + r() * .4 }); }
  c.scene.add(im); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), SC = new THREE.Vector3(); const H = b.top - (b.bot ?? 0);
  const upd = (t, t0, rate = 1) => { for (let i = 0; i < n; i++) { const p = P[i]; const a = t - t0 - p.d / rate; let s = p.s; let y;
      if (a < 0 || i > n * rate || p.off) { s = 0; y = -50; } else y = b.top - ((a * p.v) % H);
      E.set(a * 3 + i, a * 2, 0); Q.setFromEuler(E); V.set(p.x, y, p.z); SC.set(s, s * p.sq, s); M.compose(V, Q, SC); im.setMatrixAt(i, M); }
    im.instanceMatrix.needsUpdate = true; };
  upd(-99, 0); return upd;
}
// heap of candy; returns setLevel(k 0..1)
function candyPile(c, cx, cz, rad, hgt, n = 500, seed = 2, size = .28, y0 = 0) {
  const r = rng(seed); const geo = new THREE.SphereGeometry(1, 12, 10); const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: .3 }), n); im.castShadow = true; im.receiveShadow = true;
  const col = new THREE.Color(); const L = []; for (let i = 0; i < n; i++) { const rr = Math.sqrt(r()) * rad, th = r() * 6.28; const h = Math.max(0, hgt * (1 - rr / rad)) * (.6 + r() * .4); L.push([Math.cos(th) * rr, h, Math.sin(th) * rr, size * (.7 + r() * .6)]); }
  L.sort((a, b) => a[1] - b[1]); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  L.forEach((p, i) => { col.set(CANDY[i % CANDY.length]); im.setColorAt(i, col); E.set(r() * 3, r() * 3, 0); Q.setFromEuler(E); M.compose(new THREE.Vector3(cx + p[0], y0 + p[1] + p[3] * .6, cz + p[2]), Q, new THREE.Vector3(p[3], p[3] * .75, p[3])); im.setMatrixAt(i, M); });
  c.scene.add(im); return k => { im.count = Math.max(0, Math.round(n * clamp(k))); };
}
// flat sea of candy at height h covering a rectangle
function candySea(c, x0, x1, z0, z1, h, seed = 3) {
  const tx = canvasTex(512, 512, (x, W, H) => { const r = rng(seed); x.fillStyle = '#ffd1e8'; x.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { x.fillStyle = CANDY[(r() * CANDY.length) | 0]; x.beginPath(); x.arc(r() * W, r() * H, 9 + r() * 9, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(r() * W, r() * H, 3, 0, 7); x.fill(); } }, [(x1 - x0) / 6, (z1 - z0) / 6]);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshStandardMaterial({ map: tx, roughness: .5 })); pl.rotation.x = -Math.PI / 2; pl.position.set((x0 + x1) / 2, h, (z0 + z1) / 2); pl.receiveShadow = true; c.scene.add(pl);
  const top = candyPile(c, (x0 + x1) / 2, (z0 + z1) / 2, Math.min(x1 - x0, z1 - z0) / 2, .01, 700, seed + 5, .3, h - .15); top(1); return pl;
}
function lollipop(col = '#ff5252') { const g = new THREE.Group(); const st = cyl(.06, .06, 1.6, mat('#ffffff'), 6); st.position.y = .8; g.add(st); const cd = cyl(.55, .55, .18, mat(col, { rough: .3 }), 24); cd.rotation.x = Math.PI / 2; cd.position.y = 1.9; g.add(cd); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function crown() { const g = new THREE.Group(); const gm = mat('#ffd54f', { metal: .6, rough: .3, emissive: '#5a3c00', ei: .3 }); const band = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .32, 20, 1, true), gm); band.material.side = THREE.DoubleSide; g.add(band);
  for (let i = 0; i < 6; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(.15, .38, 6), gm); const a = i / 6 * 6.28; sp.position.set(Math.cos(a) * .58, .33, Math.sin(a) * .58); g.add(sp); } return g; }
function holdIn(p, obj, side = 'R', off = [0, -2.0, .2]) { const a = side === 'L' ? p.userData.armL : p.userData.armR; obj.position.set(...off); a.add(obj); return obj; }
function bill() { const b = K.sign('$5', 1.6, .8, { bg: '#81c784', color: '#1b5e20', size: 140, border: '#2e7d32' }); b.material.side = THREE.DoubleSide; return b; }

// ---------- sets ----------
const TB = { x: 0, z: 0, w: 9, d: 5, top: 2.7 };
function kitchenB(c) { const r = S.kitchen(c);
  c.scene.children.forEach(o => { if (o.isMesh && o.position.y > 3.7 && o.position.y < 5.2 && Math.abs(o.position.z - .8) < 1.6 && Math.abs(o.position.x) < 3) o.visible = false; }); r.table.visible = false;
  const ceil = box(30, .4, 24, mat('#fffaf0', { rough: .9 })); ceil.position.set(0, 13.2, 0); ceil.castShadow = false; ceil.receiveShadow = false; c.scene.add(ceil);
  const tbl = new THREE.Group(); const top = box(TB.w, .3, TB.d, mat('#ffcc80', { rough: .5, map: K.plankTex('#ffcc80') }), .08); top.position.y = TB.top - .15; tbl.add(top);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(.35, TB.top - .3, .35, mat('#8d6e63')); l.position.set(x * (TB.w / 2 - .5), (TB.top - .3) / 2, z * (TB.d / 2 - .5)); tbl.add(l); }
  tbl.position.set(TB.x, 0, TB.z); c.scene.add(tbl);
  const p1 = cyl(1, .85, .12, mat('#ffffff', { rough: .3 }), 28); p1.position.set(-1.2, TB.top + .06, -1.0); c.scene.add(p1);
  const salt = cyl(.25, .3, .9, mat('#eceff1', { rough: .3 }), 14); salt.position.set(2.4, TB.top + .45, .2); c.scene.add(salt); const cap = sphere(.25, mat('#90a4ae', { metal: .6, rough: .3 }), 10); cap.position.set(2.4, TB.top + .95, .2); c.scene.add(cap);
  return { ...r, tbl };
}
const Z_K = [-1.2, 0, -3.05], D_K = [3.6, 0, -2.9], M_K = [-5.6, 0, -.6];
const YARD = [2.0, 0, 6.0];
function yard(c) { const r = S.homeYard(c); c.scene.children.forEach(o => { if (o.isMesh && Math.abs(o.position.z - 22) < .01) o.visible = false; }); return r; }
function classB(c) { const r = S.classroom(c, { board: 'MATH TEST', board2: '7 x 8 = ?' }); r.desks.forEach((d, i) => { if (![0, 3].includes(i)) d.visible = false; }); return r; }

// Mrs. Rosa's candy shop on the left side of the town street, front facing the road (+x)
const SHOP = { x: -18.6, z: -1 }; const SW = -10.6, SY = .35; // sidewalk x and top
function shop(c, state = 'last') {
  const R = S.town(c);
  R.g.children.forEach(o => { const p = o.position; if (p.x > -25 && p.x < -12 && p.z > -9 && p.z < 7) o.visible = false; if (o.isGroup && p.x > -9 && p.x < 22 && Math.abs(p.z) < 40) o.visible = false; if (o.isGroup && p.x < -14 && p.x > -36 && Math.abs(p.z - SHOP.z) < 12 && Math.abs(p.x + 28) < 1) o.visible = false; });
  const g = new THREE.Group(); const pink = mat('#f8bbd0', { rough: .8, map: K.sidingTex('#f8bbd0') });
  const body = box(7, 8, 11, pink); body.position.y = 4; g.add(body);
  const roof = box(7.6, .7, 11.6, mat('#ad1457', { rough: .6 })); roof.position.y = 8.3; g.add(roof);
  const win = box(.2, 3.2, 4.4, mat('#b3e5fc', { rough: .08, metal: .1 })); win.position.set(3.55, 3.6, -2.6); g.add(win);
  const wf = box(.18, 3.6, 4.8, mat('#ffffff')); wf.position.set(3.52, 3.6, -2.6); g.add(wf);
  for (let i = 0; i < 4; i++) { const jar = cyl(.4, .4, 1.0, new THREE.MeshStandardMaterial({ color: CANDY[i], roughness: .2 }), 14); jar.position.set(3.1, 2.7, -4.0 + i * .95); g.add(jar); }
  const door = box(.25, 5.2, 2.6, mat('#ffffff', { rough: .5 })); door.position.set(3.55, 2.6, 2.6); g.add(door);
  const dg = box(.3, 2.2, 1.6, mat('#b3e5fc', { rough: .08 })); dg.position.set(3.6, 3.7, 2.6); g.add(dg);
  const aw = canvasTex(512, 128, (x, W, H) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#ec407a'; x.fillRect(i * W / 8, 0, W / 8, H); } });
  const awn = new THREE.Mesh(new THREE.BoxGeometry(1.8, .2, 11), new THREE.MeshStandardMaterial({ map: aw, roughness: .7 })); awn.position.set(4.3, 5.9, 0); awn.rotation.z = -.35; awn.castShadow = true; g.add(awn);
  const sg = K.sign("ROSA'S CANDY", 9, 1.8, { bg: '#ffffff', color: '#d81b60', size: 140, border: '#d81b60' }); sg.rotation.y = Math.PI / 2; sg.position.set(3.65, 7.2, 0); g.add(sg);
  const st = state === 'open' ? K.sign('OPEN', 2.2, 1.0, { bg: '#43a047', color: '#ffffff', size: 150, border: '#1b5e20' }) : K.sign('LAST DAY', 2.4, 1.0, { bg: '#e53935', color: '#ffffff', size: 120, border: '#b71c1c' });
  st.rotation.y = Math.PI / 2; st.position.set(3.82, 3.9, 2.6); g.add(st);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.position.set(SHOP.x, 0, SHOP.z); c.scene.add(g); return { ...R, shop: g, openSign: st };
}

export const SHOTS = {
  // ---------------- L0 ----------------
  hook_please(c) {
    kitchenB(c); const o = nina(c, ...Z_K, 0); const d = dad(c, ...D_K, -.5);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [D_K[0], D_K[2]]], { az: .05, fy: .34, tilt: .2, margin: 1.6 });
      o.reset(); o.idle(t); please(o, t); o.userData.head.rotation.y = .3; d.reset(); d.idle(t); d.userData.head.rotation.y = -.3; d.blinkAt(t, 'smile'); popAt(c, 'PLEASE?', PNK, [Z_K[0], 7.4, Z_K[2]], .1, t, 0, 130); };
  },
  hook_candy(c) {
    kitchenB(c); const o = nina(c, ...Z_K, 0); const d = dad(c, ...D_K, -.5); const tc = w(c, 'candy', 0, .1); const rain = candyRain(c, { x0: -5, x1: 5.5, z0: -4.5, z1: 1.5, top: 12.8, bot: 2.7 }, 260, 3, .22, [[Z_K[0], Z_K[2]], [D_K[0], D_K[2]]], .05);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [D_K[0], D_K[2]]], { az: .05, fy: .34, tilt: .2, margin: 1.6 }); rain(t, tc - .2, 1);
      o.reset(); o.idle(t); lookUp(o); o.setFace(t > tc + .3 ? 'happy' : 'shock'); d.reset(); d.idle(t); lookUp(d, .35); d.setFace('shock'); popAt(c, 'CANDY!', GRN, [1.2, 7.6, -3.0], tc, t, 0, 130); };
  },
  // ---------------- L1 ----------------
  nina_intro(c) {
    yard(c); const P = YARD; const o = nina(c, ...P, .15);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .18 }); o.reset(); o.idle(t); o.wave(t, 'R'); o.blinkAt(t, 'happy'); };
  },
  // ---------------- L2 ----------------
  dinner_please(c) {
    kitchenB(c); const o = nina(c, ...Z_K, .3); const d = dad(c, ...D_K, -.6); const tp = w(c, 'please', 0, .7);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [D_K[0], D_K[2]]], { az: -.12, fy: .34, tilt: .2, margin: 1.6 });
      o.reset(); o.idle(t); if (t > tp - .1) { please(o, t); o.userData.head.rotation.y = .4; } else o.blinkAt(t, 'smile');
      d.reset(); d.idle(t); d.userData.head.rotation.y = -.4; d.blinkAt(t, 'smile'); };
  },
  // ---------------- L3 ----------------
  kitchen_rain(c) {
    kitchenB(c); const o = nina(c, ...Z_K, .2); const d = dad(c, ...D_K, -.4); const rain = candyRain(c, { x0: -6, x1: 6, z0: -5, z1: 2, top: 12.8, bot: 2.7 }, 300, 5, .22, [[Z_K[0], Z_K[2]], [D_K[0], D_K[2]]], .1);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [D_K[0], D_K[2]]], { az: .1, hy: 5.2, fy: .36, margin: 1.6 }); rain(t, -1.2, 1);
      o.reset(); o.cheer(t); lookUp(o, .3); o.setFace('happy'); d.reset(); d.idle(t); lookUp(d, .5); d.setFace('shock'); d.userData.armL.rotation.z = -1.2; d.userData.armR.rotation.z = 1.2; popAt(c, 'RAINING CANDY!', GRN, [1, 9.4, -3], .2, t, 0, 110); };
  },
  // ---------------- L4 ----------------
  kitchen_pile(c) {
    kitchenB(c); const o = nina(c, ...Z_K, 0); const pile = candyPile(c, 1.4, -.4, 2.6, 1.8, 420, 7, .26, TB.top); const pf = candyPile(c, -5.2, 3.2, 3.2, 1.4, 360, 8, .3, 0);
    const lp = lollipop('#e040fb'); lp.position.set(3.7, TB.top, -1.6); lp.rotation.z = -.3; c.scene.add(lp);
    const tg = w(c, 'gumdrops', 0, .1), tl = w(c, 'lollipops', 0, .8), te = w(c, 'everywhere', 0, 1.4);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [1.4, -.4]], { az: .1, fy: .35, tilt: .22, margin: 1.8 }); pile(smooth(-.3, te, t) * .6 + .4); pf(1);
      o.reset(); o.idle(t); o.userData.head.rotation.x = .2; o.blinkAt(t, 'happy'); popAt(c, 'GUMDROPS', PNK, [-2.5, 7.8, -3], tg, t, -.08, 95); popAt(c, 'LOLLIPOPS', YEL, [3, 7.8, -3], tl, t, .08, 95); };
  },
  // ---------------- L5 ----------------
  dad_laugh(c) {
    kitchenB(c); const d = dad(c, ...D_K, -.3); const o = nina(c, ...Z_K, .3); const pile = candyPile(c, 1.4, -.4, 2.6, 1.8, 420, 7, .26, TB.top); pile(1);
    const lp = lollipop('#ff9100'); holdIn(d, lp, 'R', [0, -2.0, .3]);
    return t => { frame(c, t, [[D_K[0], D_K[2]], [Z_K[0], Z_K[2]]], { az: -.15, hy: 4.8, margin: 1.6 });
      d.reset(); d.idle(t); d.userData.armR.rotation.x = -1.1; d.talk(t, 'happy', 1); d.userData.head.rotation.y = -.3; o.reset(); o.idle(t); o.userData.head.rotation.y = .4; o.blinkAt(t, 'happy'); };
  },
  // ---------------- L6 ----------------
  party_pay(c) {
    yard(c); const k = kid(c, 91, -1.6, 0, 3.2, .45); const o = nina(c, 2.8, 0, 6.2, -.5); const tf = w(c, 'five', 0, 1.0); const b = bill(); holdIn(k, b, 'R', [0, -2.25, .35]);
    return t => { frame(c, t, [[-1.6, 3.2], [2.8, 6.2]], { az: .3, hy: 4.6, margin: 1.9 });
      k.reset(); k.idle(t); k.userData.armR.rotation.x = -1.4 * smooth(tf - .4, tf, t); b.rotation.x = -k.userData.armR.rotation.x; b.visible = t > tf - .3; k.blinkAt(t, 'happy');
      o.reset(); o.idle(t); o.userData.head.rotation.y = -.3; o.blinkAt(t, t > tf ? 'happy' : 'smile'); popAt(c, '+$5', GRN, [-1.6, 6.6, 3.2], tf, t, 0, 140); if (t > tf) setCounter(c, 5, tf, t); };
  },
  party_rain(c) {
    yard(c); const o = nina(c, 0, 0, 7.0, 0); const ks = [[-3.4, 3.4, .4, 92], [3.4, 3.2, -.4, 93], [-1.4, 1.2, .2, 94]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry, .85));
    const rain = candyRain(c, { x0: -6, x1: 6, z0: 0, z1: 8, top: 14, bot: 0 }, 300, 9, .26, [[0, 7.0], [-3.4, 3.4], [3.4, 3.2], [-1.4, 1.2]], 0);
    return t => { frame(c, t, [[0, 7.0], [-3.4, 3.4], [3.4, 3.2]], { az: 0, hy: 5.0, margin: 1.6 }); setCounter(c, 5, -1, t); rain(t, -1.5, 1);
      o.reset(); please(o, t); ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .5); q.setFace('happy'); lookUp(q, .3); }); };
  },
  // ---------------- L7 ----------------
  rain_bday(c) {
    S.party(c); const o = nina(c, -2.4, 0, -3.4, .3); const ks = [[2.2, -5.2, -.3, 95], [2.8, -1.4, -.5, 96]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry, .85));
    const rain = candyRain(c, { x0: -8, x1: 8, z0: -8, z1: 2, top: 13, bot: .4 }, 300, 11, .26, [[-2.4, -3.4], [2.2, -5.2], [2.8, -1.4]], 0);
    return t => { frame(c, t, [[-2.4, -3.4], [2.2, -5.2], [2.8, -1.4]], { az: 0, hy: 5.0, margin: 1.7 }); setCounter(c, 5, -1, t); rain(t, -1.5, 1);
      o.reset(); o.cheer(t); o.setFace('happy'); ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .4); q.setFace('happy'); }); };
  },
  rain_picnic(c) {
    S.schoolyard(c); const B = [4.0, 0, 8.0];
    const bl = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), new THREE.MeshStandardMaterial({ map: K.tileTex('#e53935', '#ffffff', 8), roughness: .9 })); bl.rotation.x = -Math.PI / 2; bl.position.set(B[0], .06, B[2]); bl.receiveShadow = true; c.scene.add(bl);
    const bsk = box(1.6, 1.1, 1.1, mat('#a1887f', { rough: .9 }), .1); bsk.position.set(B[0] + 2.4, .6, B[2] - 1.6); c.scene.add(bsk);
    const o = nina(c, B[0] - 4.4, 0, B[2] + 1.6, .4); const ks = [[B[0] - .6, B[2] - 3.6, .1, 101], [B[0] + 3.0, B[2] - 2.4, -.4, 102]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry, .85));
    const rain = candyRain(c, { x0: B[0] - 5, x1: B[0] + 5, z0: B[2] - 4, z1: B[2] + 4, top: 13, bot: 0 }, 300, 13, .26, [[B[0] - 4.4, B[2] + 1.6], [B[0] - .6, B[2] - 3.6], [B[0] + 3.0, B[2] - 2.4]], .05);
    return t => { frame(c, t, [[B[0] - 4.4, B[2] + 1.6], [B[0] - .6, B[2] - 3.6], [B[0] + 3.0, B[2] - 2.4], [B[0], B[2] + 3]], { az: .05, hy: 4.6, margin: 1.5, tilt: .3 }); setCounter(c, 5, -1, t); rain(t, -1.5, 1);
      o.reset(); please(o, t); ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .6); q.setFace('happy'); }); };
  },
  // ---------------- L8 ----------------
  money_600(c) {
    kitchenB(c); const o = nina(c, ...Z_K, 0); const m = mom(c, ...M_K, .9);
    const stacks = [0, 1, 2].map(i => { const s = box(1.6, 1, .8, mat('#ffffff', { rough: .6, map: K.signTex('$ $ $', { bg: '#81c784', color: '#1b5e20', size: 110, border: '#2e7d32', w: 512, h: 256 }) }), .05); s.position.set(.9 + i * 1.25, 0, -1.2); s.rotation.y = -.2; c.scene.add(s); return s; });
    const sp = K.sparkles(60, '#b9f6ca', 12); c.scene.add(sp); const td = w(c, 'dollars', 0, c.I.dur - .4); const tend = Math.min(c.I.dur - .3, td + .1);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [M_K[0], M_K[2]]], { az: .12, hy: 4.8, margin: 2.4, dx: .7 });
      const u = smooth(.05, tend, t); const v = 5 + Math.round(u * 119) * 5; const done = v >= 600;
      o.reset(); if (done) o.cheer(t); else o.idle(t); o.setFace(done ? 'happy' : 'smug'); m.reset(); if (done) m.cheer(t + .2); else m.idle(t); m.setFace(done ? 'happy' : 'shock');
      stacks.forEach((s, i) => { const h = .1 + 1.4 * clamp(u * 3 - i); s.scale.y = h; s.position.y = TB.top + h / 2; });
      sp.visible = done; if (done) { sp.position.set(0, 6.5, -1); sp.burst((t - tend) + .05, 5); }
      c.ov.counter = { value: v, dir: 1, pop: done ? Math.max(0, 1 - (t - tend) / .2) : 0 }; };
  },
  // ---------------- L9 ----------------
  candy_queen(c) {
    S.schoolyard(c); const P = [4.0, 0, 6.0]; const o = nina(c, ...P, 0); const cr = crown(); cr.position.set(0, 2.05, 0); cr.scale.setScalar(1.15); o.userData.head.add(cr);
    const ks = [[1.6, 3.4, .5, 103], [6.4, 3.4, -.5, 104], [.6, .6, .4, 105], [7.4, .6, -.4, 106]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry)); const tq = w(c, 'queen', 0, 1.0);
    const sp = K.sparkles(60, '#fff3a0', 11); c.scene.add(sp);
    return t => { frame(c, t, [[P[0], P[2]]], { az: 0, margin: 4.4 });
      o.reset(); o.cheer(t); o.setFace('happy'); ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .7); q.setFace('happy'); });
      sp.visible = t > tq; sp.position.set(4, 7.5, 6); sp.burst(((t - tq) % 1.0 + 1) % 1.0 + .05, 5); popAt(c, 'CANDY QUEEN', GRN, [4.0, 7.8, 6.0], tq, t, 0, 115); };
  },
  // ---------------- L10 ----------------
  class_please(c) {
    classB(c); c.dof = false; const o = nina(c, -1.6, 0, -1.0, .15); const te = add(c, S.CAST.teacher(), 3.6, 0, -4.6, -.5, 1.0); const k = kid(c, 107, 4.4, 0, 1.6, -.4, .85);
    const rain = candyRain(c, { x0: -6, x1: 6, z0: -7, z1: 3, top: 13.5, bot: 0 }, 200, 15, .24, [[-1.6, -1.0], [3.6, -4.6], [4.4, 1.6]], 0); const t1 = w(c, 'hundred', 0, 1.2);
    return t => { frame(c, t, [[-1.6, -1.0], [3.6, -4.6], [4.4, 1.6]], { az: 0, hy: 5.0, margin: 1.7 }); rain(t, t1, .6);
      o.reset(); please(o, t * 1.6); te.reset(); te.idle(t); te.setFace(t > t1 + .4 ? 'shock' : 'smile'); te.userData.head.rotation.y = .3; k.reset(); k.idle(t); k.blinkAt(t, t > t1 + .4 ? 'shock' : 'smile');
      popAt(c, 'PLEASE x100', PNK, [-1.6, 7.6, -1.0], .2, t, 0, 115); };
  },
  // ---------------- L11 ----------------
  class_flood(c) {
    classB(c); const SEA = 1.15; candySea(c, -19.8, 19.8, -15.8, 15.8, SEA, 4);
    const o = nina(c, -1.0, 0, .2, .1); const te = add(c, S.CAST.teacher(), 3.6, 0, -4.2, -.4, 1.0); const ks = [[-5.2, -3.2, .4, 108], [5.2, 2.0, -.5, 109]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry, .85));
    const rain = candyRain(c, { x0: -7, x1: 7, z0: -7, z1: 4, top: 13.5, bot: SEA }, 260, 17, .24, [[-1.0, .2], [3.6, -4.2], [-5.2, -3.2], [5.2, 2.0]], 0); const tk = w(c, 'knees', 0, 1.2);
    return t => { frame(c, t, [[-1.0, .2], [3.6, -4.2], [-5.2, -3.2], [5.2, 2.0]], { az: 0, hy: 5.0, margin: 1.6, shake: t > tk ? .05 : 0 }); rain(t, -1.5, 1);
      o.reset(); o.idle(t); o.setFace('shock'); o.userData.armL.rotation.z = -1.0; o.userData.armR.rotation.z = 1.0; te.reset(); te.idle(t); te.setFace('shock'); lookUp(te, .3);
      ks.forEach((q, i) => { q.reset(); if (i) q.cheer(t); else q.idle(t); q.setFace(i ? 'happy' : 'shock'); }); popAt(c, 'UP TO OUR KNEES!', RED, [0, 9.2, -1], tk - .2, t, 0, 100); };
  },
  // ---------------- L12 ----------------
  school_closed(c) {
    S.schoolyard(c); c.dof = false; const pile = candyPile(c, 4, -22.5, 6, 3.4, 700, 19, .34); pile(1);
    const g = new THREE.Group(); const post = box(.3, 4.4, .3, mat('#8d6e63')); post.position.y = 2.2; g.add(post); const sg = K.sign('SCHOOL CLOSED', 6, 2.2, { bg: '#ffffff', color: '#d32f2f', size: 120, border: '#d32f2f' }); sg.position.y = 4.8; g.add(sg); g.position.set(3.6, 0, -14.0); c.scene.add(g);
    const o = nina(c, .4, 0, -8.6, .2); const k = kid(c, 110, -3.0, 0, -10.2, .3, .85);
    return t => { frame(c, t, [[.4, -8.6], [-3.0, -10.2], [3.6, -14.0], [6.4, -14.0]], { az: .05, hy: 5.4, fy: .38, margin: 1.7 });
      o.reset(); o.idle(t); o.setFace('nervous'); k.reset(); k.idle(t); k.setFace('sad'); };
  },
  // ---------------- L13 ----------------
  no_please(c) {
    S.bedroom(c); const P = [-3.0, 0, 2.6]; const o = nina(c, ...P, .25);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .15 });
      o.reset(); o.idle(t); const u = o.userData; u.armL.rotation.x = u.armR.rotation.x = -.3; u.armL.rotation.z = .9; u.armR.rotation.z = -.9; o.setFace('determined'); popAt(c, 'NO MORE PLEASE', RED, [P[0], 7.6, P[2]], .2, t, 0, 100); };
  },
  // ---------------- L14 ----------------
  rude(c) {
    S.schoolyard(c); const o = nina(c, 4.0, 0, 6.0, -.2); const ks = [[1.0, 3.0, .5, 111], [7.2, 3.4, -.5, 112]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry, .88));
    return t => { frame(c, t, [[4.0, 6.0], [1.0, 3.0], [7.2, 3.4]], { az: 0, hy: 4.6, margin: 1.7 });
      o.reset(); o.idle(t); o.setFace('nervous'); ks.forEach((q, i) => { q.reset(); q.idle(t + i); q.setFace('angry'); const u = q.userData; u.armL.rotation.x = u.armR.rotation.x = -.3; u.armL.rotation.z = .9; u.armR.rotation.z = -.9; });
      popAt(c, 'SO RUDE!', RED, [4.0, 7.4, 4.0], .3, t, 0, 125); };
  },
  // ---------------- L15 ----------------
  shop_closing(c) {
    shop(c, 'last'); c.dof = false; const r = rosa(c, SW - 1.8, SY, -2.6, 1.7);
    return t => { frame(c, t, [[SW - 1.8, -2.6], [SHOP.x + 3.6, 1.6]], { az: 1.2, hy: 5.0, fy: .38, margin: 1.5 });
      r.reset(); r.idle(t, .5); r.userData.head.rotation.x = .2; r.setFace('sad'); };
  },
  // ---------------- L16 ----------------
  rosa_sad(c) {
    shop(c, 'last'); const r = rosa(c, SW - 1.4, SY, 1.6, 1.3); const o = nina(c, SW + 1.4, SY, 4.2, 1.9);
    return t => { frame(c, t, [[SW - 1.4, 1.6], [SW + 1.4, 4.2]], { az: 1.45, hy: 4.8, margin: 1.7 });
      r.reset(); r.idle(t, .4); r.userData.head.rotation.x = .25; r.setFace('sad'); o.reset(); o.idle(t); o.userData.head.rotation.y = -.5; o.setFace('sad'); };
  },
  // ---------------- L17 ----------------
  big_please(c) {
    shop(c, 'last'); const o = nina(c, SW + 1.0, SY, 2.0, 1.6); const r = rosa(c, SW - 1.6, SY, -.8, 1.4); const sp = K.sparkles(60, '#ffd6f5', 5); c.scene.add(sp); const tb = w(c, 'biggest', 0, .6);
    return t => { frame(c, t, [[SW + 1.0, 2.0], [SW - 1.6, -.8]], { az: 1.35, hy: 4.8, margin: 1.7 });
      o.reset(); o.idle(t); if (t > tb - .2) please(o, t); else o.setFace('determined'); r.reset(); r.idle(t); r.userData.head.rotation.y = .4; r.blinkAt(t, 'sad');
      sp.visible = t > tb; sp.position.set(SW + 1.0, 6.5, 2.0); sp.burst(((t - tb) % 1 + 1) % 1 + .05, 4); popAt(c, 'PLEASE!!!', PNK, [SW + 1.0, 7.6, 2.0], tb, t, 0, 130); };
  },
  // ---------------- L18 ----------------
  street_rain(c) {
    shop(c, 'last'); c.wide = true; const o = nina(c, SW + 1.0, SY, 2.0, 1.6); const r = rosa(c, SW - 1.6, SY, -.8, 1.4);
    const rain = candyRain(c, { x0: -18, x1: 10, z0: -14, z1: 12, top: 22, bot: 0 }, 900, 21, .4, [[SW + 1.0, 2.0], [SW - 1.6, -.8]], 1.2); const tr = w(c, 'rained', 0, .3);
    return t => { frame(c, t, [[SW + 1.0, 2.0], [SW - 1.6, -.8], [SHOP.x, -6], [SHOP.x, 4]], { az: 1.2, hy: 6.4, fy: .36, margin: 3.2 }); rain(t, tr - .5, 1);
      o.reset(); o.cheer(t); lookUp(o, .3); o.setFace('happy'); r.reset(); r.idle(t); lookUp(r, .45); r.setFace('shock'); popAt(c, 'CANDY RAIN!', GRN, [SW, 10.5, 0], tr, t, 0, 120); };
  },
  // ---------------- L19 ----------------
  crowd(c) {
    shop(c, 'last'); const rain = candyRain(c, { x0: -14, x1: 4, z0: -10, z1: 10, top: 18, bot: 0 }, 400, 23, .3, [[-11.4, -4.8], [-9.2, -2.6], [-6.6, -5.4], [-7.4, 1.0], [-4.2, -1.6], [-10.2, 3.6], [-5.0, 4.4], [-2.6, 1.8]], 1.3);
    const P = [[-11.4, -4.8, 105, .34], [-9.2, -2.6, 113, 0], [-6.6, -5.4, 114, 0], [-7.4, 1.0, 115, 0], [-4.2, -1.6, 116, 0], [-10.2, 3.6, 117, .34], [-5.0, 4.4, 118, 0], [-2.6, 1.8, 119, 0]];
    const ks = P.map(([x, z, i]) => kid(c, i, x, (x > -13 && x < -8) ? SY : 0, z, 1.2 + (rng(i)() - .5) * .6, .88)); const r = rosa(c, SHOP.x + 4.6, 0, 3.4, 1.5);
    return t => { frame(c, t, P.map(p => [p[0], p[1]]), { az: 1.3, hy: 5.0, margin: 1.6 }); rain(t, -1.5, 1);
      ks.forEach((q, i) => { q.reset(); if (i % 2) q.cheer(t + i * .3); else { q.walk(t + i, .8, .4); } q.setFace('happy'); }); r.reset(); r.idle(t); r.setFace('happy'); popAt(c, 'THE WHOLE TOWN!', GRN, [-7, 9.0, 0], .3, t, 0, 105); };
  },
  // ---------------- L20 ----------------
  rosa_sells(c) {
    shop(c, 'last'); const r = rosa(c, SW - 2.2, SY, -1.0, 1.4); const bag = box(.9, 1.1, .6, mat('#f48fb1', { rough: .8 }), .1); holdIn(r, bag, 'R', [0, -2.3, .3]);
    const L = [[SW + .4, 1.8, 120], [SW + 1.2, 4.6, 121]]; const ks = L.map(([x, z, i]) => kid(c, i, x, x < -8 ? SY : 0, z, 2.5, .86));
    return t => { frame(c, t, [[SW - 2.2, -1.0], [SW + .4, 1.8], [SW + 1.2, 4.6]], { az: 1.95, hy: 4.8, margin: 2.0 });
      r.reset(); r.idle(t); r.userData.armR.rotation.x = -1.2; r.blinkAt(t, 'happy'); ks.forEach((q, i) => { q.reset(); q.idle(t + i); q.blinkAt(t + i, 'happy'); if (i === 0) q.point('R'); }); popAt(c, 'SOLD!', GRN, [SW - 1, 7.4, 1.0], .4, t, 0, 130); };
  },
  // ---------------- L21 ----------------
  shop_open(c) {
    const R = shop(c, 'open'); c.dof = false; const r = rosa(c, SW - 1.8, SY, -3.4, 1.5); const o = nina(c, SW + .4, SY, -1.0, 1.7); const sp = K.sparkles(50, '#b9f6ca', 7); c.scene.add(sp); const to = w(c, 'open', 0, .6);
    return t => { frame(c, t, [[SW - 1.8, -3.4], [SW + .4, -1.0], [SHOP.x + 3.8, 1.6]], { az: 1.3, hy: 5.0, fy: .38, margin: 1.6 });
      r.reset(); r.cheer(t); r.setFace('happy'); o.reset(); o.cheer(t + .3); o.setFace('happy'); sp.visible = t > to; sp.position.set(SHOP.x + 4, 4.5, 1.6); sp.burst(((t - to) % 1 + 1) % 1 + .05, 3); };
  },
  // ---------------- L22 ----------------
  best_magic(c) {
    shop(c, 'open'); const r = rosa(c, SW - 1.6, SY, 1.4, 1.75); const o = nina(c, SW + .4, SY, 3.8, 1.85); const lp = lollipop('#e040fb'); holdIn(o, lp, 'R', [0, -2.0, .3]);
    const sp = K.sparkles(60, '#fff3a0', 9); c.scene.add(sp); const tm = w(c, 'magic', 0, 1.0);
    return t => { frame(c, t, [[SW - 1.6, 1.4], [SW + .4, 3.8]], { az: 1.45, hy: 4.6, margin: 1.7 });
      r.reset(); r.idle(t); r.userData.head.rotation.y = -.3; r.blinkAt(t, 'happy'); o.reset(); o.idle(t); o.userData.armR.rotation.x = -.9; o.userData.head.rotation.y = .3; o.blinkAt(t + .5, 'happy');
      sp.position.set(SW - .6, 7.0, 2.6); sp.visible = t > tm - .2; sp.burst(((t - tm) % 1.0 + 1) % 1.0 + .05, 4); popAt(c, 'MAGIC WORD', GRN, [SW - .6, 7.8, 2.6], tm, t, 0, 115); };
  },
  // ---------------- L23 ----------------
  nina_ask(c) {
    yard(c); const P = YARD; const o = nina(c, ...P, -.1);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.1 }); o.reset(); o.idle(t); o.point('R'); o.blinkAt(t, 'smug'); c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); };
  },
};
