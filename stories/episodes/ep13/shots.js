// Episode 13: "Copy Kid" — every time Jay laughs, a copy of him pops out.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
import { car as car1 } from '/web/kit.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng, canvasTex } = K;

// ---------- cast ----------
const KS = .9;
const JAY = { style: 'hoodie', top: '#fdd835', topDark: '#f9a825', pants: '#1565c0', hair: 'spiky', hairColor: '#4e342e', skin: K.SKIN.tan, shoes: '#e53935' };
const MK = {
  jay: (seed = .4) => K.person({ ...JAY, seed }),
  dad: () => K.person({ style: 'cardigan', top: '#43a047', inner: '#ffffff', pants: '#37474f', hair: 'default', hairColor: '#4e342e', skin: K.SKIN.tan, glasses: true, shoes: '#3e2723', seed: 2.3 }),
  mia: () => K.person({ top: '#ec407a', pants: '#7e57c2', hair: 'ponytail', hairColor: '#4e342e', skin: K.SKIN.tan, lashes: true, bowColor: '#ffeb3b', shoes: '#ffffff', seed: 1.3 }),
  neighbor: () => K.person({ top: '#26a69a', pants: '#5d4037', hair: 'default', hairColor: '#212121', skin: K.SKIN.dark, shoes: '#212121', seed: 2.6 }),
};

// ---------- helpers ----------
const YEL = '#ffd84a', GRN = '#7dff7a', PNK = '#ff9ad5', RED = '#ff8a80', BLU = '#8fd3ff';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
const jay = (c, x, y, z, ry = 0, seed = .4) => add(c, MK.jay(seed), x, y, z, ry, KS);
const dad = (c, x, y, z, ry = 0) => add(c, MK.dad(), x, y, z, ry, 1.0);
const mia = (c, x, y, z, ry = 0) => add(c, MK.mia(), x, y, z, ry, .78);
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

// ---------- laughing + copies ----------
// big laugh: open mouth flicker, shoulders bounce, hands on belly
function laugh(p, t, amp = 1) {
  const u = p.userData; p.setFace(Math.sin(t * 21) > -.2 ? 'talkA' : 'happy');
  u.torso.position.y = Math.abs(Math.sin(t * 12)) * .12 * amp; u.torso.rotation.x = -.08 * amp + Math.sin(t * 12) * .05 * amp; u.head.rotation.x = -.22 * amp + Math.sin(t * 12 + 1) * .06 * amp;
  u.armL.rotation.x = u.armR.rotation.x = -.55; u.armL.rotation.z = .35; u.armR.rotation.z = -.35;
}
// a copy pops in: elastic scale up from nothing at t0
function popIn(p, t0, t, s = KS) { if (t < t0) { p.visible = false; return; } p.visible = true; const k = clamp((t - t0) / .32); const e = k < 1 ? Math.sin(k * Math.PI * .5) * (1 + .3 * Math.sin(k * Math.PI)) : 1; p.scale.setScalar(Math.max(.001, s * e)); }
// a copy vanishes: shrink away at t0
function popOut(p, t0, t, s = KS) { const k = clamp((t - t0) / .3); p.visible = k < 1; p.scale.setScalar(Math.max(.001, s * (1 - k * k))); }

// ---------- props ----------
function plate(r = 1.3, col = '#ffffff') { const p = cyl(r, r * .85, .12, mat(col, { rough: .3 }), 32); p.castShadow = true; p.receiveShadow = true; return p; }
function plateStack(c, pos, n = 8, r = .9) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const p = plate(r, ['#ffffff', '#ffe0b2', '#b3e5fc'][i % 3]); p.position.set((i % 2) * .06, .06 + i * .16, 0); g.add(p); } g.position.set(...pos); c.scene.add(g); return g; }
function notebook() { const g = new THREE.Group(); const b = box(2.0, .12, 1.4, mat('#ffffff', { rough: .6, map: canvasTex(256, 180, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.strokeStyle = '#90caf9'; x.lineWidth = 4; for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(0, i * 22); x.lineTo(W, i * 22); x.stroke(); } x.strokeStyle = '#ef9a9a'; x.beginPath(); x.moveTo(36, 0); x.lineTo(36, H); x.stroke(); }) }), .03); b.position.y = .06; g.add(b);
  const cv = box(2.1, .06, 1.5, mat('#1e88e5', { rough: .5 })); cv.position.y = 0; g.add(cv); g.traverse(o => { if (o.isMesh) o.receiveShadow = true; }); return g; }
function pencil() { const g = new THREE.Group(); const b = cyl(.08, .08, 1.3, mat('#ffca28', { rough: .5 }), 6); g.add(b); const tip = cyl(.0, .08, .25, mat('#ffe0b2'), 6); tip.position.y = -.77; g.add(tip); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function toyBox() { const g = new THREE.Group(); const b = box(2.4, 1.4, 1.6, mat('#ff7043', { rough: .6 }), .1); g.add(b);
  ['#42a5f5', '#66bb6a', '#ffca28', '#ab47bc'].forEach((cc, i) => { const t = box(.6, .6, .6, mat(cc), .12); t.position.set(-.75 + i * .5, .85, (i % 2) * .3 - .15); t.rotation.y = i; g.add(t); });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function cardBox() { const g = new THREE.Group(); const b = box(2.2, 1.6, 1.6, mat('#c8a165', { rough: .85 }), .05); g.add(b); const tp = box(2.22, .12, .35, mat('#e0c08a', { rough: .7 })); tp.position.y = .81; g.add(tp); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
// carry an object in front of the chest with both arms forward
function carry(p, obj, y = .55, z = 1.35) { obj.position.set(0, y, z); p.userData.torso.add(obj); return () => { const u = p.userData; u.armL.rotation.x = u.armR.rotation.x = -1.15; u.armL.rotation.z = .12; u.armR.rotation.z = -.12; }; }
function holdIn(p, obj, side = 'R', off = [0, -2.0, .2]) { const a = side === 'L' ? p.userData.armL : p.userData.armR; obj.position.set(...off); a.add(obj); return obj; }
function sponge() { const s = box(.8, .5, .5, mat('#ffee58', { rough: .9 }), .12); s.castShadow = true; return s; }

// ---------- sets ----------
const TB = { x: 0, z: 0, w: 9, d: 5, top: 2.7 };
function kitchenB(c) { const r = S.kitchen(c);
  c.scene.children.forEach(o => { if (o.isMesh && o.position.y > 3.7 && o.position.y < 5.2 && Math.abs(o.position.z - .8) < 1.6 && Math.abs(o.position.x) < 3) o.visible = false; }); r.table.visible = false;
  const ceil = box(30, .4, 24, mat('#fffaf0', { rough: .9 })); ceil.position.set(0, 13.2, 0); ceil.castShadow = false; ceil.receiveShadow = false; c.scene.add(ceil);
  const tbl = new THREE.Group(); const top = box(TB.w, .3, TB.d, mat('#ffcc80', { rough: .5, map: K.plankTex('#ffcc80') }), .08); top.position.y = TB.top - .15; tbl.add(top);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(.35, TB.top - .3, .35, mat('#8d6e63')); l.position.set(x * (TB.w / 2 - .5), (TB.top - .3) / 2, z * (TB.d / 2 - .5)); tbl.add(l); }
  tbl.position.set(TB.x, 0, TB.z); c.scene.add(tbl);
  return { ...r, tbl };
}
const Z_K = [-1.2, 0, -3.05];     // Jay behind the table
const C_K = [2.4, 0, -3.05];      // first copy next to him
const M_K = [-5.6, 0, -.6];       // Dad at the end of the table
function dinner(c) { const p1 = plate(1.0); p1.position.set(-1.2, TB.top + .06, -1.0); c.scene.add(p1); const p2 = plate(1.0); p2.position.set(-3.4, TB.top + .06, .4); c.scene.add(p2);
  const pea = mat('#7cb342', { rough: .6 }); for (let i = 0; i < 6; i++) { const s = sphere(.16, pea, 8); s.position.set(-1.2 + Math.cos(i) * .4, TB.top + .2, -1.0 + Math.sin(i) * .3); c.scene.add(s); } }

const YARD = [2.0, 0, 6.0];
function yard(c) { const r = S.homeYard(c); c.scene.children.forEach(o => { if (o.isMesh && Math.abs(o.position.z - 22) < .01) o.visible = false; }); return r; }

// classroom with the middle desks of the front two rows removed, so the front of the room is open
function classB(c) { const r = S.classroom(c, { board: 'Fun Friday', board2: '5 + 5 = 10' }); r.desks.forEach((d, i) => { if (![0, 3].includes(i)) d.visible = false; }); return r; }

// party deck with Mia's banner instead of the stock one
function partyB(c) { const r = S.party(c);
  c.scene.children.forEach(o => { if (o.isMesh && Math.abs(o.position.y - 10) < .01 && Math.abs(o.position.z + 16.5) < .01) o.visible = false; });
  const tx = canvasTex(1024, 512, (x, W, H) => { x.fillStyle = '#ffeb3b'; x.fillRect(0, 0, W, H); x.strokeStyle = '#d81b60'; x.lineWidth = 20; x.strokeRect(10, 10, W - 20, H - 20);
    x.fillStyle = '#d81b60'; x.textAlign = 'center'; x.textBaseline = 'middle'; let fs = 150; x.font = `700 ${fs}px Fredoka`; while (x.measureText('HAPPY BIRTHDAY').width > W - 110) { fs -= 6; x.font = `700 ${fs}px Fredoka`; } x.fillText('HAPPY BIRTHDAY', W / 2, H * .3); x.font = '700 190px Fredoka'; x.fillText('MIA!', W / 2, H * .7); });
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: '#ffffff', emissiveIntensity: .35, roughness: .6 })); banner.position.set(0, 10.4, -16.3); c.scene.add(banner);
  return r; }
const MIA_P = [1.4, 0, -6.4];     // Mia in front of the cake table
const JAY_P = [-2.2, 0, -5.0];    // Jay near her

export const SHOTS = {
  // ---------------- L0 ----------------
  hook_laugh(c) {
    kitchenB(c); dinner(c); const o = jay(c, ...Z_K, 0);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [C_K[0], C_K[2]]], { az: .08, fy: .34, tilt: .2, margin: 1.6 });
      o.reset(); laugh(o, t); popAt(c, 'HA HA!', YEL, [Z_K[0], 7.4, Z_K[2]], .15, t, 0, 130); };
  },
  hook_copy(c) {
    kitchenB(c); dinner(c); const o = jay(c, ...Z_K, .15); const cp = jay(c, ...C_K, -.25, 1.7); const tc = w(c, 'copy', 0, .25); const bu = burstAt(c, [C_K[0], 4, C_K[2]], '#fff3a0', 3, 60);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [C_K[0], C_K[2]]], { az: .08, fy: .34, tilt: .2, margin: 1.6 });
      o.reset(); if (t < tc + .3) laugh(o, t); else { o.idle(t); o.userData.head.rotation.y = .4; o.setFace('shock'); }
      popIn(cp, tc, t); cp.reset(); cp.idle(t); cp.userData.head.rotation.y = -.3; cp.blinkAt(t, 'happy'); bu(t, tc, 3.5); popAt(c, 'POP!', GRN, [C_K[0], 7.4, C_K[2]], tc, t, 0, 130); };
  },
  // ---------------- L1 ----------------
  jay_intro(c) {
    yard(c); const P = YARD; const o = jay(c, ...P, .15);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .18 }); o.reset(); o.idle(t); o.wave(t, 'R'); o.blinkAt(t, 'happy'); };
  },
  chores_pile(c) {
    kitchenB(c); const o = jay(c, ...Z_K, 0); const st = [plateStack(c, [.8, TB.top, -1.0], 9), plateStack(c, [2.4, TB.top, -.6], 7), plateStack(c, [-2.8, TB.top, -.8], 8)];
    const tc = w(c, 'chores', 0, .8);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [2.4, -.6]], { az: .05, fy: .34, tilt: .2, margin: 1.7 });
      o.reset(); o.idle(t); o.userData.head.rotation.x = .12; o.setFace(t > tc ? 'sad' : 'nervous'); popAt(c, 'SO MANY CHORES', RED, [Z_K[0] + .8, 7.6, Z_K[2]], tc - .1, t, 0, 100); };
  },
  // ---------------- L2 ----------------
  dad_joke(c) {
    kitchenB(c); dinner(c); const d = dad(c, ...M_K, 1.0); const o = jay(c, ...Z_K, -.4);
    return t => { frame(c, t, [[M_K[0], M_K[2]], [Z_K[0], Z_K[2]]], { az: .45, hy: 4.8, margin: 1.7 });
      d.reset(); d.idle(t); d.userData.armR.rotation.z = .6; d.userData.armR.rotation.x = -.5; d.talk(t, 'smug', 1); o.reset(); o.idle(t); o.userData.head.rotation.y = -.35; o.blinkAt(t, 'smile'); };
  },
  jay_laugh(c) {
    kitchenB(c); dinner(c); const d = dad(c, ...M_K, 1.0); const o = jay(c, ...Z_K, -.25);
    return t => { frame(c, t, [[M_K[0], M_K[2]], [Z_K[0], Z_K[2]]], { az: .3, hy: 4.8, margin: 1.7 });
      d.reset(); d.idle(t); d.setFace('happy'); o.reset(); laugh(o, t); popAt(c, 'HA HA HA!', YEL, [Z_K[0], 7.6, Z_K[2]], .1, t, 0, 115); };
  },
  // ---------------- L3 ----------------
  copy_pop(c) {
    kitchenB(c); dinner(c); const o = jay(c, ...Z_K, .2); const cp = jay(c, ...C_K, -.3, 1.7); const tp = w(c, 'pop', 0, .05) + .05; const bu = burstAt(c, [C_K[0], 4, C_K[2]], '#fff3a0', 5, 60);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [C_K[0], C_K[2]]], { az: -.1, fy: .35, tilt: .18, margin: 1.5 });
      o.reset(); o.idle(t); o.userData.head.rotation.y = .5; o.setFace(t > tp + .2 ? 'shock' : 'happy');
      popIn(cp, tp, t); cp.reset(); cp.idle(t); cp.wave(t, 'L'); cp.userData.head.rotation.y = -.4; cp.blinkAt(t, 'happy'); bu(t, tp, 3.5); popAt(c, 'POP!', GRN, [C_K[0], 7.4, C_K[2]], tp, t, 0, 140); };
  },
  // ---------------- L4 ----------------
  dad_shock(c) {
    kitchenB(c); dinner(c); const d = dad(c, ...M_K, 1.0); const J2 = [-1.6, 0, -3.05], C2 = [1.2, 0, -3.6]; const o = jay(c, ...J2, -.3), cp = jay(c, ...C2, -.5, 1.7); const tj = w(c, 'dropped', 0, .3);
    return t => { frame(c, t, [[M_K[0], M_K[2]], [J2[0], J2[2]], [C2[0], C2[2]]], { az: .55, hy: 4.8, margin: 1.7, dx: -.9 });
      d.reset(); d.idle(t); d.setFace('shock'); const u = d.userData; const k = smooth(tj - .2, tj + .1, t); u.armL.rotation.z = -1.0 * k; u.armR.rotation.z = 1.0 * k; u.torso.rotation.x = -.12 * k;
      o.reset(); o.idle(t); o.userData.head.rotation.y = -.4; o.blinkAt(t, 'nervous'); cp.reset(); cp.idle(t + 1); cp.userData.head.rotation.y = -.5; cp.blinkAt(t + .7, 'happy'); };
  },
  // ---------------- L5 ----------------
  jokes_more(c) {
    yard(c); const P = [-1.6, 0, 5.4], Q = [1.6, 0, 5.4], R = [0, 0, 1.8]; const o = jay(c, ...P, .1), c1 = jay(c, ...Q, -.1, 1.1), c2 = jay(c, ...R, 0, 2.2);
    const t2 = Math.min(c.I.dur - .5, w(c, 'jokes', 0, .6) + .2); const bu = burstAt(c, [R[0], 4, R[2]], '#fff3a0', 7, 60);
    return t => { frame(c, t, [[P[0], P[2]], [Q[0], Q[2]], [R[0], R[2]]], { az: 0, hy: 4.8, margin: 1.8 });
      o.reset(); laugh(o, t); c1.reset(); laugh(c1, t + .3); popIn(c2, t2, t); c2.reset(); c2.idle(t); c2.blinkAt(t, 'happy'); bu(t, t2, 3.5); popAt(c, 'HA HA!', YEL, [0, 9.2, 4], .1, t, 0, 120); };
  },
  five_jays(c) {
    yard(c); const B = [[-4.0, .4], [0, .4], [4.0, .4]], F = [[-2.0, 5.4], [2.0, 5.4]];
    const ps = [...B.map(([x, z], i) => jay(c, x, 0, z, 0, i * .9)), ...F.map(([x, z], i) => jay(c, x, 0, z, 0, 2.5 + i))];
    const tf = w(c, 'five', 0, .5); const t3 = Math.max(.05, tf - .35); const bus = [burstAt(c, [4.0, 4, .4], '#fff3a0', 9, 50), burstAt(c, [2.0, 4, 5.4], '#fff3a0', 10, 50)];
    return t => { frame(c, t, [...B, ...F], { az: 0, hy: 4.9, margin: 1.6, tilt: .2 });
      ps.forEach((p, i) => { p.reset(); if (i === 2) popIn(p, t3, t); if (i === 4) popIn(p, tf, t); p.idle(t + i * .4); p.blinkAt(t + i * .6, i === 3 ? 'smug' : 'happy'); });
      bus[0](t, t3, 3); bus[1](t, tf, 3); popAt(c, '5 OF ME!', GRN, [0, 9.6, 3.4], tf, t, 0, 125); };
  },
  // ---------------- L6 ----------------
  copy_dishes(c) {
    kitchenB(c); const o = jay(c, ...Z_K, 0, 1.1); const st = plateStack(c, [1.6, TB.top, -1.0], 8); const pl = holdIn(o, plate(.9), 'R', [0, -2.2, .5]); pl.rotation.x = Math.PI / 2;
    const sp = K.sparkles(40, '#e1f5fe', 4); c.scene.add(sp); const td = w(c, 'dishes', 0, .6);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [1.6, -1.0]], { az: .05, fy: .34, tilt: .2, margin: 1.6 });
      o.reset(); o.idle(t); const u = o.userData; u.armR.rotation.x = -1.3; u.armL.rotation.x = -1.2 + Math.sin(t * 14) * .25; u.armL.rotation.z = -.4; o.blinkAt(t, 'determined');
      sp.visible = t > td; sp.position.set(1.6, TB.top + 1.8, -1.0); sp.burst(((t - td) % 1 + 1) % 1 + .05, 2); popAt(c, 'DISHES: DONE', GRN, [Z_K[0] + 1, 7.6, Z_K[2]], td, t, 0, 105); };
  },
  copy_homework(c) {
    kitchenB(c); const o = jay(c, ...Z_K, 0, 1.9); const nb = notebook(); nb.position.set(Z_K[0] + .5, TB.top, -1.4); c.scene.add(nb); const pc = holdIn(o, pencil(), 'R', [0, -2.1, .3]); pc.rotation.x = .3;
    const th = w(c, 'homework', 0, .4);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [Z_K[0] + .5, -1.4]], { az: .15, fy: .34, tilt: .3, margin: 2.2 });
      o.reset(); o.idle(t, .3); const u = o.userData; u.armR.rotation.x = -.95 + Math.sin(t * 16) * .06; u.armR.rotation.z = -.25 + Math.sin(t * 9) * .08; u.head.rotation.x = .35; o.blinkAt(t, 'determined');
      popAt(c, 'HOMEWORK: DONE', GRN, [Z_K[0], 7.4, Z_K[2]], th, t, 0, 95); };
  },
  copy_room(c) {
    S.bedroom(c); const P = [-3.0, 0, 2.6]; const o = jay(c, ...P, .25, 2.8); const tb = toyBox(); const fx = carry(o, tb); const tr = w(c, 'room', 0, .5);
    const sp = K.sparkles(50, '#fff3a0', 6); c.scene.add(sp);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .15, margin: 2.4 });
      o.reset(); o.walk(t, .5, .25); fx(); o.blinkAt(t, 'happy'); sp.visible = t > tr; sp.position.set(P[0], 7.0, P[2]); sp.burst(((t - tr) % 1 + 1) % 1 + .05, 4);
      popAt(c, 'ROOM: CLEAN', GRN, [P[0], 8.0, P[2]], tr, t, 0, 110); };
  },
  // ---------------- L7 ----------------
  neighbor_pay(c) {
    yard(c); const n = add(c, MK.neighbor(), -1.6, 0, 3.2, .45); const o = jay(c, 2.8, 0, 6.2, -.5); const tf = w(c, 'five', 0, 1.0);
    const bill = K.sign('$5', 1.6, .8, { bg: '#81c784', color: '#1b5e20', size: 140, border: '#2e7d32' }); bill.material.side = THREE.DoubleSide; holdIn(n, bill, 'R', [0, -2.25, .35]);
    return t => { frame(c, t, [[-1.6, 3.2], [2.8, 6.2]], { az: .3, hy: 4.8, margin: 1.9 });
      n.reset(); n.idle(t); n.userData.armR.rotation.x = -1.4 * smooth(tf - .4, tf, t); bill.rotation.x = -n.userData.armR.rotation.x; bill.visible = t > tf - .3; n.blinkAt(t, 'smile');
      o.reset(); o.idle(t); o.userData.head.rotation.y = -.3; o.blinkAt(t, t > tf ? 'happy' : 'smile'); popAt(c, '+$5', GRN, [-1.6, 7.0, 3.2], tf, t, 0, 140); if (t > tf) setCounter(c, 5, tf, t); };
  },
  copy_borrow(c) {
    yard(c); const n = add(c, MK.neighbor(), -2.4, 0, 3.0, .3); const cp = jay(c, -.2, 0, 4.4, -.2, 1.4); const o = jay(c, 3.4, 0, 6.8, -.5);
    return t => { frame(c, t, [[-2.4, 3.0], [-.2, 4.4], [3.4, 6.8]], { az: .25, hy: 4.8, margin: 1.7 }); setCounter(c, 5, -1, t);
      n.reset(); n.idle(t); n.blinkAt(t, 'happy'); cp.reset(); cp.idle(t + .5); cp.wave(t, 'R'); cp.blinkAt(t, 'happy'); o.reset(); o.idle(t); o.wave(t + .4, 'R'); o.userData.head.rotation.y = -.3; o.blinkAt(t + .3, 'smile');
      popAt(c, 'RENT A COPY', YEL, [-1.2, 6.4, 3.8], .2, t, 0, 110); };
  },
  // ---------------- L8 ----------------
  copies_boxes(c) {
    S.town(c); const z0 = 4, v = -1.5; const a = jay(c, 9.4, .35, z0, Math.PI, 1.1), b = jay(c, 12.0, .35, z0 - 1.0, Math.PI, 2.2); const fa = carry(a, cardBox()), fb = carry(b, cardBox());
    return t => { const z = z0 + v * t; a.position.z = z; b.position.z = z - 1.0; setCounter(c, 5, -1, t);
      frame(c, t, [[9.4, z], [12.0, z - 1.0]], { az: Math.PI + .45, hy: 4.4, margin: 2.0, minD: 14, push: 0 });
      a.reset(); a.walk(t, .8, .45); fa(); a.blinkAt(t, 'happy'); b.reset(); b.walk(t + .3, .8, .45); fb(); b.blinkAt(t + .5, 'determined'); };
  },
  copies_cars(c) {
    S.town(c); const cr = car1('#1982c4'); cr.scale.setScalar(.85); cr.position.set(5.5, 0, 0); c.scene.add(cr);
    const a = jay(c, 8.6, .35, 2.4, -.95, 1.2), b = jay(c, 8.6, .35, -1.8, -.95, 2.4); holdIn(a, sponge(), 'R', [0, -2.0, .3]); holdIn(b, sponge(), 'R', [0, -2.0, .3]);
    const bub = K.sparkles(60, '#e1f5fe', 8); c.scene.add(bub); const tw = w(c, 'washed', 0, .2);
    return t => { frame(c, t, [[8.6, 2.4], [8.6, -1.8], [5.5, 3.0], [5.5, -3.0]], { az: .3, hy: 4.2, margin: 1.6 }); setCounter(c, 5, -1, t);
      [a, b].forEach((p, i) => { p.reset(); p.idle(t + i); const u = p.userData; u.armR.rotation.x = -1.5 + Math.sin(t * 9 + i) * .25; u.armR.rotation.z = Math.cos(t * 9 + i) * .25; p.blinkAt(t + i, 'happy'); });
      bub.visible = t > tw; bub.position.set(7.2, 3.0, -.6); bub.burst(((t - tw) % 1 + 1) % 1 + .05, 3); };
  },
  // ---------------- L9 ----------------
  money_800(c) {
    kitchenB(c); const o = jay(c, ...Z_K, 0); const d = dad(c, ...M_K, .9);
    const stacks = [0, 1, 2].map(i => { const s = box(1.6, 1, .8, mat('#ffffff', { rough: .6, map: K.signTex('$ $ $', { bg: '#81c784', color: '#1b5e20', size: 110, border: '#2e7d32', w: 512, h: 256 }) }), .05); s.position.set(.9 + i * 1.25, 0, -1.2); s.rotation.y = -.2; c.scene.add(s); return s; });
    const sp = K.sparkles(60, '#b9f6ca', 12); c.scene.add(sp); const td = w(c, 'dollars', 0, c.I.dur - .4); const tend = Math.min(c.I.dur - .3, td + .1);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [M_K[0], M_K[2]]], { az: .12, hy: 4.8, margin: 2.4, dx: .7 });
      const u = smooth(.05, tend, t); const v = 5 + Math.round(u * 159) * 5; const done = v >= 800;
      o.reset(); if (done) o.cheer(t); else o.idle(t); o.setFace(done ? 'happy' : 'smug'); d.reset(); if (done) d.cheer(t + .2); else d.idle(t); d.setFace(done ? 'happy' : 'shock');
      stacks.forEach((s, i) => { const h = .1 + 1.4 * clamp(u * 3 - i); s.scale.y = h; s.position.y = TB.top + h / 2; });
      sp.visible = done; if (done) { sp.position.set(0, 6.5, -1); sp.burst((t - tend) + .05, 5); }
      c.ov.counter = { value: v, dir: 1, pop: done ? Math.max(0, 1 - (t - tend) / .2) : 0 }; };
  },
  // ---------------- L10 ----------------
  copy_kid(c) {
    S.schoolyard(c); const P = [4.0, 0, 6.0]; const o = jay(c, ...P, 0);
    const ks = [[1.6, 3.4, .5, 81], [6.4, 3.4, -.5, 82], [.6, .6, .4, 83], [7.4, .6, -.4, 84]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry)); const tg = w(c, 'copy', 0, 1.0);
    const sp = K.sparkles(60, '#fff3a0', 11); c.scene.add(sp);
    return t => { frame(c, t, [[P[0], P[2]]], { az: 0, margin: 4.4 });
      o.reset(); o.cheer(t); o.setFace('happy'); ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .7); q.setFace('happy'); });
      sp.visible = t > tg; sp.position.set(4, 7.5, 6); sp.burst(((t - tg) % 1.0 + 1) % 1.0 + .05, 5);
      popAt(c, 'COPY KID', GRN, [4.0, 7.6, 6.0], tg, t, 0, 120); };
  },
  // ---------------- L11 ----------------
  class_joke(c) {
    classB(c); const J = [-2.0, 0, -2.0], Kd = [2.6, 0, 1.2]; const o = jay(c, ...J, .35); const k = kid(c, 85, ...Kd, -.5, .9);
    return t => { frame(c, t, [[J[0], J[2]], [Kd[0], Kd[2]]], { az: .1, hy: 4.6, margin: 2.4 });
      k.reset(); k.idle(t); k.userData.armR.rotation.z = .5 + Math.sin(t * 4) * .2; k.userData.armR.rotation.x = -.6; k.talk(t, 'smug', 2); o.reset(); o.idle(t); o.userData.head.rotation.y = .45; o.blinkAt(t, 'smile'); };
  },
  // ---------------- L12 ----------------
  class_laugh(c) {
    classB(c); const J = [-.4, 0, -.2]; const o = jay(c, ...J, 0); const cs = [[-5.0, -5.4], [4.2, -5.6]].map(([x, z], i) => jay(c, x, 0, z, (i ? -.3 : .3), 1.5 + i));
    const ts = [.3, .6]; const bus = [burstAt(c, [-5.0, 4, -5.4], '#fff3a0', 12, 50), burstAt(c, [4.2, 4, -5.6], '#fff3a0', 13, 50)];
    return t => { frame(c, t, [[J[0], J[2]], [-5.0, -5.4], [4.2, -5.6]], { az: 0, hy: 4.8, margin: 1.8 });
      o.reset(); laugh(o, t, 1.2); cs.forEach((p, i) => { popIn(p, ts[i], t); p.reset(); laugh(p, t + i * .4); bus[i](t, ts[i], 3); }); popAt(c, 'HA HA HA!', YEL, [J[0], 7.8, J[2]], .1, t, 0, 120); };
  },
  // ---------------- L13 ----------------
  class_chaos(c) {
    classB(c); const pos = []; const r = rng(7);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 4; i++) pos.push([-6.3 + i * 4.2 + (row % 2) * 2.1 - 1.0, -7.0 + row * 3.4]);
    const ps = pos.map(([x, z], i) => jay(c, x, 0, z, (r() - .5) * .8, i * .37));
    const k1 = kid(c, 86, 6.0, 0, 3.0, -.5, .9); const t0 = w(c, 'copies', 0, .05);
    return t => { frame(c, t, pos, { az: 0, hy: 5.4, margin: 1.6, fy: .38 });
      ps.forEach((p, i) => { p.reset(); popIn(p, t0 + (i % 7) * .09 + Math.floor(i / 7) * .05, t); const m = i % 4; if (m === 0) laugh(p, t + i * .3); else if (m === 1) { p.cheer(t + i * .2); p.setFace('happy'); } else if (m === 2) { p.wave(t + i * .3, 'R'); p.blinkAt(t + i * .4, 'happy'); } else { p.idle(t + i); p.blinkAt(t + i, 'smug'); } });
      k1.reset(); k1.idle(t); k1.setFace('shock'); popAt(c, 'SO MANY ME!', GRN, [0, 10.0, -2.0], .3, t, 0, 115); };
  },
  // ---------------- L14 ----------------
  teacher_confused(c) {
    classB(c); const T = [5.6, 0, 1.4]; const te = add(c, S.CAST.teacher(), ...T, -2.0, 1.0);
    const L = [[-4.2, -3.0], [-1.4, -4.2], [1.4, -4.2], [4.2, -3.0]]; const ps = L.map(([x, z], i) => jay(c, x, 0, z, 0, i * .8));
    return t => { frame(c, t, [...L, [T[0], T[2]]], { az: -.1, hy: 4.9, margin: 1.9, dx: 1.4 });
      te.reset(); te.idle(t); te.userData.head.rotation.y = Math.sin(t * 2.2) * .4; te.shrug(t); te.setFace('nervous');
      ps.forEach((p, i) => { p.reset(); p.idle(t + i * .5); if (i === 1) p.raise('R'); if (i === 2) p.raise('L'); p.blinkAt(t + i * .5, 'smile'); });
      popAt(c, 'WHICH ONE?', YEL, [0, 9.0, -3.6], .2, t, 0, 120); };
  },
  // ---------------- L15 ----------------
  vanish_bedtime(c) {
    S.bedroom(c, { night: true }); const P = [-2.6, 0, -2.4]; const o = jay(c, ...P, .2); const cs = [[-6.0, -6.0], [.6, -6.4]].map(([x, z], i) => jay(c, x, 0, z, i ? -.3 : .4, 1.3 + i));
    const tv = w(c, 'vanished', 0, .7); const bus = [burstAt(c, [-6.0, 4, -6.0], '#fff3a0', 14, 50), burstAt(c, [.6, 4, -6.4], '#fff3a0', 15, 50)];
    return t => { frame(c, t, [[P[0], P[2]], [-6.0, -6.0], [.6, -6.4]], { az: .12, hy: 4.8, margin: 1.6 });
      o.reset(); o.idle(t); o.setFace(t > tv + .2 ? 'smile' : 'blink'); cs.forEach((p, i) => { p.reset(); p.idle(t + i); p.wave(t, i ? 'L' : 'R'); p.blinkAt(t + i, 'happy'); popOut(p, tv + i * .15, t); bus[i](t, tv + i * .15, 3); });
      popAt(c, 'POOF!', PNK, [-2.6, 8.4, -4.5], tv, t, 0, 130); };
  },
  // ---------------- L16 ----------------
  no_laugh(c) {
    S.bedroom(c, { night: true }); const P = [-3.0, 0, 2.6]; const o = jay(c, ...P, .25); const tn = w(c, 'never', 0, .9);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .15 });
      o.reset(); o.idle(t); const u = o.userData; u.armL.rotation.x = u.armR.rotation.x = -.3; u.armL.rotation.z = .9; u.armR.rotation.z = -.9; o.setFace(t > tn - .3 ? 'determined' : 'sad'); popAt(c, 'NO MORE LAUGHING', RED, [P[0], 7.6, P[2]], tn, t, 0, 95); };
  },
  // ---------------- L17 ----------------
  party_mia(c) {
    partyB(c); c.dof = false; const m = mia(c, ...MIA_P, .1); const o = jay(c, ...JAY_P, .5);
    return t => { frame(c, t, [[MIA_P[0], MIA_P[2]], [JAY_P[0], JAY_P[2]], [0, -11]], { az: 0, hy: 6.6, fy: .3, margin: 1.8, tilt: .02 });
      m.reset(); m.idle(t); m.blinkAt(t, 'happy'); o.reset(); o.idle(t); o.userData.head.rotation.y = .4; o.blinkAt(t, 'smile'); };
  },
  // ---------------- L18 ----------------
  mia_sad(c) {
    partyB(c); const m = mia(c, ...MIA_P, -.2); const o = jay(c, ...JAY_P, .6); const tn = w(c, 'nobody', 0, .3);
    return t => { frame(c, t, [[MIA_P[0], MIA_P[2]], [JAY_P[0], JAY_P[2]]], { az: -.15, hy: 4.4, margin: 1.7 });
      m.reset(); m.idle(t, .4); m.userData.head.rotation.x = .25; m.setFace(t > tn ? 'sad' : 'smile'); o.reset(); o.idle(t); o.userData.head.rotation.y = .5; o.setFace('sad'); popAt(c, '0 GUESTS', RED, [MIA_P[0], 6.8, MIA_P[2]], tn + .2, t, 0, 120); };
  },
  // ---------------- L19 ----------------
  jay_decide(c) {
    partyB(c); const m = mia(c, ...MIA_P, -.2); const o = jay(c, ...JAY_P, .2);
    return t => { frame(c, t, [[JAY_P[0], JAY_P[2]], [MIA_P[0], MIA_P[2]]], { az: .3, hy: 4.6, margin: 1.6, dx: -.6 });
      m.reset(); m.idle(t, .4); m.userData.head.rotation.x = .25; m.setFace('sad'); o.reset(); o.idle(t); o.userData.head.rotation.y = .3; o.userData.head.rotation.x = -.15; o.setFace('determined'); };
  },
  final_laugh(c) {
    partyB(c); const m = mia(c, ...MIA_P, -.5); const o = jay(c, ...JAY_P, .2);
    return t => { frame(c, t, [[JAY_P[0], JAY_P[2]], [MIA_P[0], MIA_P[2]]], { az: .2, hy: 4.6, margin: 1.6 });
      m.reset(); m.idle(t, .4); m.userData.head.rotation.y = -.4; m.setFace(t > .6 ? 'shock' : 'sad'); o.reset(); laugh(o, t, 1.3); popAt(c, 'HA HA HA!', YEL, [JAY_P[0], 7.8, JAY_P[2]], .1, t, 0, 120); };
  },
  // ---------------- L20 ----------------
  party_copies(c) {
    partyB(c); const m = mia(c, ...MIA_P, 0); const o = jay(c, ...JAY_P, .3);
    const pos = [[-6.4, -1.0], [5.8, -1.4], [-4.2, 2.0], [3.8, 1.6], [-8.0, -5.4], [7.6, -5.6], [0, 3.4], [-2.0, -7.4]];
    const ps = pos.map(([x, z], i) => jay(c, x, 0, z, -Math.sign(x) * .3, i * .41 + .2));
    const P3 = [0, 1, 2].map(i => w(c, 'pop', i, .1 + i * .3)); const bu = P3.map((tp, i) => burstAt(c, [0, 5, -2], '#fff3a0', 20 + i, 70));
    return t => { frame(c, t, [[MIA_P[0], MIA_P[2]], ...pos], { az: 0, hy: 5.2, margin: 1.5 });
      ps.forEach((p, i) => { p.reset(); popIn(p, P3[Math.min(2, Math.floor(i / 3))] + (i % 3) * .06, t); p.cheer(t + i * .3); p.setFace('happy'); });
      bu.forEach((b, i) => b(t, P3[i], 7)); m.reset(); m.idle(t); m.setFace(t > P3[0] + .3 ? 'shock' : 'sad'); o.reset(); o.idle(t); o.blinkAt(t, 'happy');
      popAt(c, 'POP! POP! POP!', GRN, [0, 10.0, -2], P3[0], t, 0, 110); };
  },
  // ---------------- L21 ----------------
  party_dance(c) {
    partyB(c); const MP = [.4, 0, 2.6]; const m = mia(c, ...MP, 0); const pos = [[-2.8, -3.4], [3.6, -3.6], [-5.0, -.2], [4.6, .4], [.4, -6.6]];
    const ps = pos.map(([x, z], i) => jay(c, x, 0, z, -Math.sign(x) * .25, i * .5));
    return t => { frame(c, t, [[MP[0], MP[2]], ...pos], { az: .05, hy: 4.8, margin: 1.6 });
      ps.forEach((p, i) => { p.reset(); const u = p.userData; if (i % 2) { p.cheer(t + i * .3); } else { p.walk(t + i, .9, .5); u.hips.rotation.y = Math.sin(t * 4 + i) * .4; u.armL.rotation.z = -1.6; u.armR.rotation.z = 1.6 + Math.sin(t * 8) * .4; } p.talk(t + i, 'happy', i); });
      m.reset(); laugh(m, t, .8); m.userData.hips.position.y = 2 + Math.abs(Math.sin(t * 6)) * .35; };
  },
  // ---------------- L22 ----------------
  best_present(c) {
    partyB(c); const m = mia(c, 1.0, 0, -4.0, -.25); const o = jay(c, -1.6, 0, -3.0, .35); const sp = K.sparkles(60, '#fff3a0', 9); c.scene.add(sp); const tp = w(c, 'present', 0, 1.0);
    return t => { frame(c, t, [[1.0, -4.0], [-1.6, -3.0]], { az: 0, hy: 4.4, margin: 1.7 });
      m.reset(); m.idle(t); m.userData.head.rotation.y = .3; m.blinkAt(t, 'happy'); o.reset(); o.idle(t); o.userData.head.rotation.y = -.3; o.blinkAt(t + .5, 'happy');
      sp.position.set(-.3, 7.0, -3.5); sp.visible = t > tp - .2; sp.burst(((t - tp) % 1.0 + 1) % 1.0 + .05, 4); popAt(c, 'BEST PRESENT', GRN, [-.3, 8.6, -3.5], tp, t, 0, 110); };
  },
  // ---------------- L23 ----------------
  jay_ask(c) {
    yard(c); const P = YARD; const o = jay(c, ...P, -.1);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.1 }); o.reset(); o.idle(t); o.point('R'); o.blinkAt(t, 'smug'); c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); };
  },
};
