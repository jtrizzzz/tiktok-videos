// Episode 11: "Golden Girl" — everything Zara taps twice turns into solid gold.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
import { car as car1 } from '/web/kit.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng, canvasTex } = K;

// ---------- cast ----------
const KS = .9, SS = .74;
const MK = {
  zara: () => K.person({ style: 'hoodie', top: '#7e57c2', topDark: '#673ab7', pants: '#263238', hair: 'ponytail', hairColor: '#1b1209', bowColor: '#ffd54f', skin: K.SKIN.brown, lashes: true, shoes: '#ffca28', seed: .9 }),
  sam: () => K.person({ style: 'hoodie', top: '#43a047', topDark: '#2e7d32', pants: '#1e88e5', hair: 'spiky', hairColor: '#1b1209', skin: K.SKIN.brown, shoes: '#ff7043', seed: 2.1 }),
  mom: () => K.person({ style: 'cardigan', top: '#26a69a', inner: '#fff8e1', pants: '#4e342e', hair: 'bun', hairColor: '#1b1209', skin: K.SKIN.brown, lashes: true, shoes: '#6d4c41', seed: 3.4 }),
};

// ---------- helpers ----------
const YEL = '#ffd84a', GRN = '#7dff7a', PNK = '#ff9ad5', RED = '#ff8a80', GOLDC = '#ffd54f';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
const zara = (c, x, y, z, ry = 0) => add(c, MK.zara(), x, y, z, ry, KS);
const sam = (c, x, y, z, ry = 0) => add(c, MK.sam(), x, y, z, ry, SS);
const mom = (c, x, y, z, ry = 0) => add(c, MK.mom(), x, y, z, ry, 1.0);
const kid = (c, i, x, y, z, ry, s = .9) => add(c, S.CAST.kid(i), x, y, z, ry, s);
function popAt(c, text, color, world, t0, t, dx = 0, size = 130) { if (t < t0) return; const [x, y] = c.project(...world); c.ov.pops.push({ text, color, x: clamp(x + dx, .3, .7), y: clamp(y, .2, .5), age: t - t0, size }); }
function holdIn(p, obj, side = 'R', off = [0, -2.0, .2]) { const a = side === 'L' ? p.userData.armL : p.userData.armR; obj.position.set(...off); a.add(obj); return () => { obj.rotation.set(-a.rotation.x - p.userData.torso.rotation.x, 0, -a.rotation.z); }; }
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
function bill(text = '$') { const b = K.sign(text, 1.6, .8, { bg: '#81c784', color: '#1b5e20', size: 140, border: '#2e7d32' }); b.material.side = THREE.DoubleSide; return b; }
// two quick taps of the pointing finger around t0 (arm forward and a little down)
function tapPose(p, t, t0, side = 'R', lvl = 1.2) {
  const a = side === 'R' ? p.userData.armR : p.userData.armL; const k = smooth(t0 - .5, t0 - .2, t) * (1 - smooth(t0 + .75, t0 + 1.1, t));
  const d = Math.exp(-((t - t0) ** 2) / .003) + Math.exp(-((t - t0 - .26) ** 2) / .003); a.rotation.x = -(lvl - .22 * d) * k;
}

// ---------- gold ----------
const GOLD = new THREE.Color('#f5c02a'), GOLD_EM = new THREE.Color('#5a3c00');
function goldify(list) {
  const ms = []; const seen = new Set();
  list.forEach(obj => obj.traverse(m => { if (!m.isMesh || seen.has(m)) return; seen.add(m); const one = !Array.isArray(m.material); const cl = (one ? [m.material] : m.material).map(x => x.clone()); m.material = one ? cl[0] : cl;
    cl.forEach(x => ms.push({ m: x, c: x.color.clone(), me: x.metalness ?? 0, r: x.roughness ?? .5, map: x.map, em: x.emissive ? x.emissive.clone() : null, ei: x.emissiveIntensity ?? 0, env: x.envMapIntensity ?? .6, on: false })); }));
  return k => ms.forEach(o => { o.m.color.copy(o.c).lerp(GOLD, k); o.m.metalness = lerp(o.me, .8, k); o.m.roughness = lerp(o.r, .28, k); o.m.envMapIntensity = lerp(o.env, 1.3, k);
    if (o.em) { o.m.emissive.copy(o.em).lerp(GOLD_EM, k); o.m.emissiveIntensity = lerp(o.ei, .45, k); }
    const on = k > .5; if (o.map && on !== o.on) { o.m.map = on ? null : o.map; o.m.needsUpdate = true; } o.on = on; });
}
function atHand(p, obj, side = 'R', off = [0, -1.95, .5], ry = 0) { p.updateMatrixWorld(true); const a = side === 'L' ? p.userData.armL : p.userData.armR; const v = new THREE.Vector3(...off); a.localToWorld(v); obj.position.copy(v); obj.rotation.set(0, ry, 0); }
const GOLD_MAT = () => mat('#f5c02a', { metal: .8, rough: .28, env: 1.3, emissive: '#5a3c00', ei: .45 });
function burstAt(c, pos, color = '#fff3a0', seed = 3, n = 50) { const sp = K.sparkles(n, color, seed); sp.position.set(...pos); c.scene.add(sp); sp.visible = false; return (t, t0, spread = 4) => { sp.visible = t > t0 && t < t0 + 1.1; if (sp.visible) sp.burst(t - t0 + .02, spread); }; }

// ---------- props ----------
function spoon(s = 1) { const g = new THREE.Group(); const m = mat('#b0bec5', { metal: .6, rough: .35 });
  const h = box(1.15, .07, .16, m, .03); h.position.x = -.45; g.add(h); const b = sphere(.28, m, 16); b.scale.set(1.25, .3, .9); b.position.x = .32; g.add(b); g.scale.setScalar(s); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function fork(s = 1) { const g = new THREE.Group(); const m = mat('#b0bec5', { metal: .6, rough: .35 });
  const h = box(1.1, .07, .15, m, .03); h.position.x = -.45; g.add(h); const hd = box(.3, .07, .36, m, .03); hd.position.x = .22; g.add(hd);
  for (let i = 0; i < 3; i++) { const p = box(.34, .06, .06, m); p.position.set(.52, 0, -.13 + i * .13); g.add(p); } g.scale.setScalar(s); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function cup(color = '#ef5350') { const g = new THREE.Group(); const m = mat(color, { rough: .35 }); const b = cyl(.36, .3, .75, m, 20); b.position.y = .375; g.add(b);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(.2, .06, 8, 16), m); hd.position.set(.38, .4, 0); g.add(hd); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
function bottleCap(color) { const g = new THREE.Group(); const m = mat(color, { rough: .4, metal: .3 }); const b = cyl(.42, .42, .18, m, 18); b.position.y = .09; b.castShadow = true; g.add(b); return g; }
function medalTex(gold) { return canvasTex(512, 512, (x, W, H) => {
  if (gold) { const g = x.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W / 2); g.addColorStop(0, '#fff1a8'); g.addColorStop(.7, '#f5c02a'); g.addColorStop(1, '#c08a00'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#a87400'; x.lineWidth = 22; x.beginPath(); x.arc(W / 2, H / 2, W / 2 - 40, 0, 7); x.stroke();
    x.fillStyle = '#c99400'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 70 : 165; x.lineTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); } x.closePath(); x.fill(); }
  else { x.fillStyle = '#fffdf3'; x.fillRect(0, 0, W, H); x.strokeStyle = '#90a4ae'; x.lineWidth = 14; x.setLineDash([24, 16]); x.beginPath(); x.arc(W / 2, H / 2, W / 2 - 34, 0, 7); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#5d4037'; x.font = '700 128px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('NICE', W / 2, H / 2 - 66); x.fillText('TRY', W / 2, H / 2 + 76); } }); }
// medal: disc facing +z with a ribbon loop going up; o.neck makes the loop fit round the neck
function medal(gold = false, r = .6, ribbon = true) { const g = new THREE.Group();
  const face = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshStandardMaterial({ map: medalTex(gold), roughness: gold ? .3 : .85, metalness: gold ? .6 : 0, emissive: gold ? '#4a3000' : '#000000', emissiveIntensity: gold ? .4 : 0 })); face.position.z = .045; g.add(face);
  const rim = cyl(r, r, .08, gold ? GOLD_MAT() : mat('#eeeeee', { rough: .9 }), 48); rim.rotation.x = Math.PI / 2; rim.castShadow = true; g.add(rim);
  const rb = mat(gold ? '#e53935' : '#90caf9', { rough: .8 }); if (ribbon) for (const s of [-1, 1]) { const st = box(.22, 1.3, .03, rb); st.position.set(s * .28, r + .55, -.02); st.rotation.z = s * .3; g.add(st); }
  g.userData.face = face; return g; }

// ---------- sets ----------
// kitchen with a kid-height breakfast table (the stock table is hidden)
const TB = { x: 0, z: 0, w: 9, d: 5, top: 2.7 };
function kitchenB(c) { const r = S.kitchen(c);
  c.scene.children.forEach(o => { if (o.isMesh && o.position.y > 3.7 && o.position.y < 5.2 && Math.abs(o.position.z - .8) < 1.6 && Math.abs(o.position.x) < 3) o.visible = false; }); r.table.visible = false;
  const ceil = box(30, .4, 24, mat('#fffaf0', { rough: .9 })); ceil.position.set(0, 13.2, 0); ceil.castShadow = false; ceil.receiveShadow = false; c.scene.add(ceil);
  const tbl = new THREE.Group(); const top = box(TB.w, .3, TB.d, mat('#ffcc80', { rough: .5, map: K.plankTex('#ffcc80') }), .08); top.position.y = TB.top - .15; tbl.add(top);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(.35, TB.top - .3, .35, mat('#8d6e63')); l.position.set(x * (TB.w / 2 - .5), (TB.top - .3) / 2, z * (TB.d / 2 - .5)); tbl.add(l); }
  tbl.position.set(TB.x, 0, TB.z); c.scene.add(tbl);
  const cloth = box(3.2, .02, 2, mat('#ffffff', { rough: .9 })); cloth.position.set(1.0, TB.top + .01, -.9); c.scene.add(cloth);
  return { ...r, tbl };
}
const Z_K = [-.6, 0, -3.05];                  // Zara standing behind the table, facing the camera
const TAPK = [Z_K[0] + 1.3, TB.top + .05, -1.55]; // where her right hand taps on the table
const M_K = [-5.6, 0, -.6];                  // Mom at the end of the table
function mug(c) { return cup('#ffffff'); }

const YARD_Z = [2.0, 0, 6.0];
function classSet(c) { return S.classroom(c, { board: 'Math Class', board2: '5 + 5 = 10' }); }
function swingSet(c, x, z) { const g = new THREE.Group(); const fm = mat('#e53935', { rough: .5 });
  for (const s of [-1, 1]) for (const d of [-1, 1]) { const l = cyl(.18, .18, 8.4, fm, 10); l.position.set(s * 6, 3.9, d * 1.3); l.rotation.x = d * .32; g.add(l); }
  const bar = cyl(.2, .2, 12.6, fm, 10); bar.rotation.z = Math.PI / 2; bar.position.y = 7.9; g.add(bar);
  const seats = []; for (const sx of [-3.4, 0, 3.4]) { const sw = new THREE.Group(); const cm = mat('#9e9e9e', { metal: .5, rough: .4 }); for (const cx of [-.7, .7]) { const ch = cyl(.05, .05, 5.6, cm, 6); ch.position.set(cx, -2.8, 0); sw.add(ch); }
    const seat = box(1.8, .2, .8, mat(['#1e88e5', '#fdd835', '#43a047'][seats.length], { rough: .5 }), .06); seat.position.y = -5.6; sw.add(seat); sw.position.set(sx, 7.9, 0); g.add(sw); seats.push(sw); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.position.set(x, 0, z); c.scene.add(g);
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(15, 6), mat('#f3d9a4', { rough: 1 })); sand.rotation.x = -Math.PI / 2; sand.position.set(x, .06, z); sand.receiveShadow = true; c.scene.add(sand);
  return { g, seats };
}
// collect everything in the kitchen that should turn gold (furniture and props, not walls/floor/ceiling)
function kitchenGoldList(c) { const L = []; c.scene.traverse(o => { if (!o.isMesh || !o.visible) return; o.geometry.computeBoundingSphere(); const r = o.geometry.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z); if (r < 7.5 && o.geometry.type !== 'PlaneGeometry') L.push(o); }); return L; }

export const SHOTS = {
  // ---------------- L0 ----------------
  hook_tap(c) {
    kitchenB(c); const o = zara(c, ...Z_K, 0); const sp = spoon(1.6); sp.position.set(...TAPK); sp.rotation.y = -.5; c.scene.add(sp); const tt = w(c, 'tapped', 0, .6);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]]], { az: .12, fy: .34, tilt: .24 });
      o.reset(); o.idle(t); tapPose(o, t, tt); o.blinkAt(t, 'smug'); popAt(c, 'TAP TAP!', YEL, [TAPK[0], 6.6, TAPK[2]], tt, t, .1, 120); };
  },
  hook_gold(c) {
    kitchenB(c); const o = zara(c, ...Z_K, 0); const sp = spoon(1.6); sp.position.set(...TAPK); sp.rotation.y = -.5; c.scene.add(sp);
    const cp = cup('#42a5f5'); cp.position.set(Z_K[0] - 1.6, TB.top, -1.6); c.scene.add(cp); const fk = fork(1.5); fk.position.set(Z_K[0] + 3.0, TB.top + .05, -1.4); fk.rotation.y = .4; c.scene.add(fk);
    const g1 = goldify([sp]), g2 = goldify([cp, fk]); const b1 = burstAt(c, [TAPK[0], TAPK[1] + .3, TAPK[2]], '#fff3a0', 3), b2 = burstAt(c, [Z_K[0] + .7, TB.top + .4, -1.5], '#fff3a0', 5, 70);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]]], { az: -.08, fy: .34, tilt: .24 }); g1(smooth(0, .25, t)); g2(smooth(.45, .75, t)); b1(t, .05); b2(t, .5, 5);
      o.reset(); o.idle(t); o.setFace('shock'); o.userData.head.rotation.x = .25 * (1 - smooth(.6, 1, t)); popAt(c, 'GOLD!', GOLDC, [Z_K[0], 7.2, Z_K[2]], .15, t, 0, 140); };
  },
  // ---------------- L1 ----------------
  zara_intro(c) {
    S.homeYard(c); const P = YARD_Z; const o = zara(c, ...P, .15);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .18 }); o.reset(); o.idle(t); o.wave(t, 'R'); o.blinkAt(t, 'happy'); };
  },
  family_coins(c) {
    kitchenB(c); const m = mom(c, -1.2, 0, -3.6, .1); const o = zara(c, 3.2, 0, -2.2, -.5);
    const coins = [0, 1, 2].map(i => { const k = K.coin(); k.scale.setScalar(.32); k.rotation.x = -Math.PI / 2; k.position.set(-.2 + i * .75, TB.top + .05, -1.2 + (i % 2) * .3); c.scene.add(k); return k; });
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 1.2, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#e1f5fe', transparent: true, opacity: .35, roughness: .05, side: THREE.DoubleSide })); jar.position.set(-2.0, TB.top + .6, -1.3); c.scene.add(jar);
    return t => { frame(c, t, [[-1.2, -3.6], [3.2, -2.2]], { az: .05, hy: 4.8, margin: 1.4 });
      m.reset(); m.idle(t); m.userData.head.rotation.x = .35; m.setFace('sad'); m.userData.armR.rotation.x = -.9; m.userData.armL.rotation.x = -.8;
      o.reset(); o.idle(t); o.userData.head.rotation.y = -.4; o.setFace('sad'); };
  },
  // ---------------- L2 ----------------
  tap_spoon(c) {
    kitchenB(c); const o = zara(c, ...Z_K, 0); const m = mom(c, ...M_K, .9); const mg = mug(c); const fixM = holdIn(m, mg, 'L', [0, -1.95, .35]);
    const bowl = sphere(.85, mat('#ffffff', { rough: .4 }), 20); bowl.scale.y = .45; bowl.position.set(Z_K[0] - .4, TB.top + .2, -1.6); c.scene.add(bowl);
    const sp = spoon(1.6); sp.position.set(...TAPK); sp.rotation.y = -.5; c.scene.add(sp); const tt = w(c, 'twice', 0, .8);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]]], { az: .45, fy: .34, tilt: .24 });
      o.reset(); o.idle(t); tapPose(o, t, tt); o.blinkAt(t, 'smile');
      m.reset(); m.idle(t); m.userData.armL.rotation.x = -1.1; fixM(); m.blinkAt(t, 'smile'); popAt(c, 'TAP TAP!', YEL, [TAPK[0], 6.6, TAPK[2]], tt, t, .1, 120); };
  },
  // ---------------- L3 ----------------
  spoon_gold(c) {
    kitchenB(c); const o = zara(c, ...Z_K, 0); const sp = spoon(1.6); const fix = holdIn(o, sp, 'R', [0, -1.9, .3]); const g = goldify([sp]); g(1);
    const sh = burstAt(c, [Z_K[0] + 1.3, 4.9, Z_K[2] + 1.8], '#fff3a0', 7, 60); const ts = w(c, 'shiny', 0, .5);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]]], { az: .1, fy: .34 });
      o.reset(); o.idle(t); const u = o.userData; u.armR.rotation.x = -2.0; u.armR.rotation.z = -.35; fix(); sp.rotation.y = Math.PI / 2 + Math.sin(t * 3) * .15;
      o.setFace(t > ts + .3 ? 'happy' : 'shock'); sh(t, ts - .1, 3); popAt(c, 'SOLID GOLD!', GOLDC, [Z_K[0], 7.4, Z_K[2]], w(c, 'gold', 0, 1.0), t, 0, 120); };
  },
  // ---------------- L4 ----------------
  mom_shock(c) {
    kitchenB(c); const m = mom(c, ...M_K, .7); const mg = mug(c); const fixM = holdIn(m, mg, 'L', [0, -1.95, .35]); const o = zara(c, ...Z_K, -.6);
    const sp = spoon(1.6); const fix = holdIn(o, sp, 'R', [0, -1.9, .3]); goldify([sp])(1); const td = w(c, 'dropped', 0, .6);
    return t => { frame(c, t, [[M_K[0], M_K[2]]], { az: .55, hy: 5.0 });
      m.reset(); m.idle(t); const u = m.userData; u.armL.rotation.x = -1.1; fixM(); const sl = smooth(td - .2, td + .25, t); mg.rotation.z += 1.1 * sl + Math.sin(t * 18) * .12 * sl; mg.position.y = -1.95 - .25 * sl;
      u.armR.rotation.x = -1.6 * smooth(td + .1, td + .4, t); m.setFace('shock'); u.head.rotation.x = -.05;
      o.reset(); o.idle(t); o.userData.armR.rotation.x = -1.9; fix(); sp.rotation.y = Math.PI / 2; o.setFace('happy');
      popAt(c, 'WHOA!', YEL, [M_K[0], 8.2, M_K[2]], .1, t, 0, 130); };
  },
  // ---------------- L5 ----------------
  sell_spoon(c) {
    kitchenB(c); const m = mom(c, -2.6, 0, -3.4, .25); const o = zara(c, 1.8, 0, -2.6, -.25);
    const sp = spoon(1.6); sp.position.set(-.2, TB.top + .06, -1.0); sp.rotation.y = .3; c.scene.add(sp); goldify([sp])(1);
    const bills = [0, 1, 2, 3].map(i => { const b = bill('$50'); b.rotation.x = -Math.PI / 2; b.rotation.z = (i - 1.5) * .25; b.position.set(.6 + i * .5, TB.top + .03 + i * .01, -.3 + (i % 2) * .3); c.scene.add(b); return b; });
    const td = w(c, 'dollars', 0, c.I.dur - .5), th = w(c, 'two', 0, .8);
    return t => { frame(c, t, [[-2.6, -3.4], [1.8, -2.6]], { az: .05, hy: 4.8, margin: 1.4 });
      bills.forEach((b, i) => b.visible = t > th + i * .15);
      m.reset(); m.idle(t); if (t > td) m.cheer(t); m.setFace('happy'); o.reset(); if (t > th) o.cheer(t + .3); else o.idle(t); o.setFace('happy');
      popAt(c, '+$200', GRN, [0, 7.8, -2.8], th, t, 0, 140); if (t > th) setCounter(c, 200, th, t); };
  },
  // ---------------- L6 ----------------
  tap_forks(c) {
    kitchenB(c); const o = zara(c, ...Z_K, 0); const tf = w(c, 'forks', 0, .4), tc = w(c, 'cups', 0, 1.0);
    const fks = [0, 1].map(i => { const f = fork(1.5); f.position.set(TAPK[0] - .3 + i * .9, TB.top + .05, TAPK[2] + .1 + i * .4); f.rotation.y = -.4 + i * .3; c.scene.add(f); return f; });
    const cps = ['#ef5350', '#42a5f5'].map((cc, i) => { const q = cup(cc); q.position.set(Z_K[0] - 1.2 + i * 1.0, TB.top, -1.5 + i * .3); c.scene.add(q); return q; });
    const gf = goldify(fks), gc = goldify(cps); const bf = burstAt(c, [TAPK[0], TAPK[1] + .3, TAPK[2] + .3], '#fff3a0', 4), bc = burstAt(c, [Z_K[0] - .7, TB.top + .6, -1.4], '#fff3a0', 6);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]]], { az: .1, fy: .34, tilt: .24 });
      o.reset(); o.idle(t); if (t < tc - .35) tapPose(o, t, tf); else tapPose(o, t, tc, 'L', 1.25); o.blinkAt(t, 'determined');
      gf(smooth(tf + .25, tf + .45, t)); gc(smooth(tc + .25, tc + .45, t)); bf(t, tf + .25); bc(t, tc + .25); };
  },
  tap_caps(c) {
    kitchenB(c); const o = zara(c, ...Z_K, 0); const tc = w(c, 'caps', 0, .9);
    const R = rng(8); const caps = ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#fdd835'].map((cc, i) => { const q = bottleCap(cc); q.position.set(TAPK[0] - 1.1 + (i % 3) * .95 + R() * .1, TB.top, TAPK[2] + .15 + Math.floor(i / 3) * .9); c.scene.add(q); return q; });
    const fks = [0, 1].map(i => { const f = fork(1.5); f.position.set(Z_K[0] - 2.6 + i * .8, TB.top + .05, -1.3); f.rotation.y = .5; c.scene.add(f); return f; }); goldify(fks)(1);
    const g = goldify(caps); const b = burstAt(c, [TAPK[0], TAPK[1] + .3, TAPK[2] + .4], '#fff3a0', 9, 60);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]]], { az: -.15, fy: .34, tilt: .26 });
      o.reset(); o.idle(t); tapPose(o, t, tc - .3); o.setFace(t > tc ? 'happy' : 'smug'); g(smooth(tc, tc + .2, t)); b(t, tc);
      popAt(c, 'GOLD CAPS!', GOLDC, [Z_K[0], 7.2, Z_K[2]], tc + .1, t, 0, 115); };
  },
  // ---------------- L7 ----------------
  gold_kitchen(c) {
    kitchenB(c); const L = kitchenGoldList(c); const m = mom(c, -3.2, 0, -3.2, .3); const o = zara(c, 1.6, 0, -2.4, -.2);
    const g = goldify(L); const sp = K.sparkles(90, '#fff3a0', 12); c.scene.add(sp); const ts = w(c, 'sparkling', 0, .8);
    return t => { frame(c, t, [[-3.2, -3.2], [1.6, -2.4]], { az: .08, hy: 5.0, margin: 2.6 }); g(smooth(.05, ts + .2, t));
      sp.position.set(-.8, 7.5, -3); sp.burst(((t - ts) % 1.0 + 1) % 1.0 + .05, 7); sp.visible = t > ts;
      m.reset(); m.cheer(t); m.setFace('happy'); o.reset(); o.cheer(t + .3); o.setFace('happy'); };
  },
  // ---------------- L8 ----------------
  money_10k(c) {
    kitchenB(c); const L = kitchenGoldList(c); goldify(L)(1); const o = zara(c, ...Z_K, 0); const m = mom(c, ...M_K, .8);
    const stacks = [0, 1, 2].map(i => { const s = box(1.6, 1, .8, mat('#ffffff', { rough: .6, map: K.signTex('$ $ $', { bg: '#81c784', color: '#1b5e20', size: 110, border: '#2e7d32', w: 512, h: 256 }) }), .05); s.position.set(1.4 + i * 1.25, 0, -1.2); s.rotation.y = -.2; c.scene.add(s); return s; });
    const sp = K.sparkles(60, '#b9f6ca', 12); c.scene.add(sp); const td = w(c, 'dollars', 0, c.I.dur - .4); const tend = Math.min(c.I.dur - .3, td + .1);
    return t => { frame(c, t, [[Z_K[0], Z_K[2]], [M_K[0], M_K[2]]], { az: .12, hy: 4.8, margin: 1.5 });
      const u = smooth(.05, tend, t); const v = 200 + Math.round(u * 49) * 200; const done = v >= 10000;
      o.reset(); if (done) o.cheer(t); else o.idle(t); o.setFace(done ? 'happy' : 'smug'); m.reset(); if (done) m.cheer(t + .2); else m.idle(t); m.setFace(done ? 'happy' : 'shock');
      stacks.forEach((s, i) => { const h = .1 + 1.4 * clamp(u * 3 - i); s.scale.y = h; s.position.y = TB.top + h / 2; });
      sp.visible = done; if (done) { sp.position.set(0, 6.5, -1); sp.burst((t - tend) + .05, 5); }
      c.ov.counter = { value: v, dir: 1, pop: done ? Math.max(0, 1 - (t - tend) / .2) : 0 }; };
  },
  // ---------------- L9 ----------------
  new_car(c) {
    S.homeYard(c); const cr = car1('#e53935'); cr.position.set(-4.2, 0, 1.0); cr.rotation.y = .55; c.scene.add(cr);
    const bowr = new THREE.Mesh(new THREE.TorusGeometry(.7, .22, 10, 24), mat('#ffd54f', { rough: .4 })); bowr.position.set(-4.0, 3.75, .7); bowr.rotation.y = .55; c.scene.add(bowr);
    const m = mom(c, 1.4, 0, 5.4, -.3), o = zara(c, -1.4, 0, 7.4, .2); const sp = K.sparkles(60, '#fff3a0', 4); c.scene.add(sp); const tc = w(c, 'car', 0, 1.2);
    return t => { frame(c, t, [[1.4, 5.4], [-1.4, 7.4], [-4.2, 1.0]], { az: .2, hy: 4.8, margin: 1.4 });
      m.reset(); m.cheer(t); m.setFace('happy'); o.reset(); o.idle(t); o.wave(t, 'L'); o.blinkAt(t, 'happy');
      sp.position.set(-4.2, 5.5, 1.0); sp.burst((t % 1.0) + .05, 5); popAt(c, 'NEW CAR!', YEL, [-2.0, 8.4, 3.6], tc, t, 0, 125); setCounter(c, 10000, -1, t); };
  },
  // ---------------- L10 ----------------
  golden_girl(c) {
    S.schoolyard(c); const P = [4.0, 0, 6.0]; const o = zara(c, ...P, 0);
    const ks = [[1.6, 3.4, .5, 31], [6.4, 3.4, -.5, 32], [.6, .6, .4, 33], [7.4, .6, -.4, 34]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry)); const tg = w(c, 'golden', 0, 1.2);
    const sp = K.sparkles(60, '#fff3a0', 11); c.scene.add(sp);
    return t => { frame(c, t, [[P[0], P[2]]], { az: 0, margin: 4.4 });
      o.reset(); o.cheer(t); o.setFace('happy'); ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .7); q.setFace('happy'); });
      sp.visible = t > tg; sp.position.set(4, 7.5, 6); sp.burst(((t - tg) % 1.0 + 1) % 1.0 + .05, 5);
      popAt(c, 'GOLDEN GIRL', GOLDC, [4.0, 10.6, 6.0], tg, t, 0, 115); };
  },
  // ---------------- L11 ----------------
  tap_school(c) {
    const r = classSet(c); const P = [-1.0, 0, .2]; const o = zara(c, ...P, Math.PI); const d = r.desks[1];
    const ks = [];
    const t1 = w(c, 'tapped', 0, 1.0); const g = goldify([d]); const b = burstAt(c, [-3.6, 3.6, -2], '#fff3a0', 5, 60);
    return t => { frame(c, t, [[P[0], P[2]]], { az: Math.PI - .45, fy: .36 });
      o.reset(); o.idle(t); tapPose(o, t, t1, 'R', 1.15); o.setFace(t > t1 + .3 ? 'happy' : 'determined');
      ks.forEach(k => { k.reset(); k.idle(t); k.setFace('smile'); }); g(smooth(t1 + .25, t1 + .45, t)); b(t, t1 + .25);
      popAt(c, 'TAP TAP!', YEL, [-2.4, 7.2, -.6], t1, t, 0, 120); };
  },
  // ---------------- L12 ----------------
  gold_desks(c) {
    const r = classSet(c); c.dof = false; const P = [0.1, 0, -1.0]; const o = zara(c, ...P, Math.PI); const g = goldify(r.desks); const sp = K.sparkles(80, '#fff3a0', 6); c.scene.add(sp);
    return t => { frame(c, t, [[P[0], P[2]]], { az: Math.PI, fy: .34, tilt: .2, margin: 2.4 }); g(smooth(0, .5, t));
      sp.position.set(0.1, 4.5, 2); sp.burst((t % 1.0) + .05, 7); o.reset(); o.idle(t); o.setFace('shock'); o.userData.head.rotation.x = .2; };
  },
  gold_swings(c) {
    S.schoolyard(c); const sw = swingSet(c, 4, 8); const P = [1.6, 0, 14.4]; const o = zara(c, ...P, .35); const ts = w(c, 'swings', 0, .4);
    const g = goldify([sw.g]); const b = burstAt(c, [4, 5.5, 8], '#fff3a0', 8, 90);
    return t => { frame(c, t, [[P[0], P[2]], [4, 8]], { az: .25, hy: 5.2, margin: 2.6, fy: .38 }); g(smooth(ts + .1, ts + .35, t)); b(t, ts + .1, 6);
      sw.seats.forEach((s, i) => s.rotation.x = Math.sin(t * 2.4 + i) * .25 * (1 - smooth(ts + .1, ts + .5, t)));
      o.reset(); o.idle(t); o.setFace(t > ts + .2 ? 'shock' : 'smile'); };
  },
  // ---------------- L13 ----------------
  heavy(c) {
    const r = classSet(c); goldify(r.desks)(1); const kp = [6.6, 0, .8]; const k = kid(c, 83, ...kp, -Math.PI / 2); const o = zara(c, 1.2, 0, 3.6, .9); const th = w(c, 'heavy', 0, .5);
    return t => { frame(c, t, [[kp[0], kp[2]], [1.2, 3.6]], { az: .55, hy: 4.4, margin: 1.4 });
      k.reset(); const u = k.userData; u.armL.rotation.x = u.armR.rotation.x = -1.45; u.torso.rotation.x = .3; u.legL.rotation.x = -.35; u.legR.rotation.x = .3; u.torso.position.y = Math.sin(t * 30) * .02; k.setFace(t > th ? 'angry' : 'determined');
      o.reset(); o.idle(t); o.setFace('nervous'); popAt(c, 'TOO HEAVY!', RED, [kp[0] - 1, 7.2, kp[2]], th + .2, t, 0, 120); };
  },
  // ---------------- L14 ----------------
  school_closed(c) {
    S.schoolyard(c); c.dof = false; const sg = K.sign('CLOSED FOR A WEEK', 12, 2.4, { bg: '#ffffff', color: '#d32f2f', size: 115, border: '#d32f2f', w: 1536, h: 307 }); sg.position.set(4, 8.6, -24.6); c.scene.add(sg);
    const P = [4.0, 0, -12.0]; const o = zara(c, ...P, .1); const tc = w(c, 'close', 0, .8);
    return t => { frame(c, t, [[P[0], P[2]]], { az: 0, fy: .42, hy: 5.2, margin: 3.0, tilt: .02 });
      o.reset(); o.idle(t); o.setFace('sad'); o.userData.head.rotation.x = .15; sg.visible = t > tc - .4; };
  },
  // ---------------- L15 ----------------
  mittens(c) {
    S.bedroom(c); const P = [-3.0, 0, 2.6]; const o = zara(c, ...P, .25); const mm = mat('#e53935', { rough: .9 });
    const mits = ['L', 'R'].map(s => { const m = box(1.15, 1.0, 1.15, mm, .35); const th = box(.35, .55, .35, mm, .15); th.position.set(s === 'L' ? .55 : -.55, .1, .1); m.add(th); const cf = box(1.2, .3, 1.2, mat('#ffffff', { rough: 1 }), .1); cf.position.y = .55; m.add(cf); (s === 'L' ? o.userData.armL : o.userData.armR).add(m); m.position.y = -1.7; return m; });
    const tw = w(c, 'mittens', 0, .6);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .15 });
      o.reset(); o.idle(t); const k = smooth(tw - .4, tw, t); const u = o.userData; u.armL.rotation.x = u.armR.rotation.x = -1.9 * k; u.armL.rotation.z = .25 * k; u.armR.rotation.z = -.25 * k; o.setFace(t > tw + .8 ? 'determined' : 'sad'); };
  },
  // ---------------- L16 ----------------
  sam_intro(c) {
    S.schoolyard(c); const P = [4.0, 0, 6.0]; const s = sam(c, ...P, 0); const o = zara(c, 7.6, 0, 3.2, -.4);
    const num = K.sign('7', .9, .9, { bg: '#ffffff', color: '#1565c0', size: 190, border: '#1565c0', w: 256, h: 256 }); num.position.set(0, 1.0, .52); s.userData.torso.add(num); const tb = w(c, 'sam', 0, .8);
    return t => { frame(c, t, [[P[0], P[2]], [7.6, 3.2]], { az: .1, hy: 3.9, margin: 1.4 });
      s.reset(); s.idle(t); s.blinkAt(t, 'determined'); o.reset(); o.idle(t); o.userData.head.rotation.y = -.3; o.blinkAt(t, 'smile'); popAt(c, 'SAM', PNK, [P[0], 6.4, P[2]], tb, t, 0, 110); };
  },
  sam_run(c) {
    S.schoolyard(c); const z0 = -4, v = 3.2; const s = sam(c, 4, 0, z0, 0); const num = K.sign('7', .9, .9, { bg: '#ffffff', color: '#1565c0', size: 190, border: '#1565c0', w: 256, h: 256 }); num.position.set(0, 1.0, .52); s.userData.torso.add(num);
    const ks = [[1.0, 3.5, 91], [-1.6, 5.5, 92]].map(([x, dz, i]) => ({ p: kid(c, i, x, 0, z0 + dz, 0, .8), dz }));
    return t => { const z = z0 + v * t; s.position.z = z; ks.forEach(q => q.p.position.z = z + q.dz + t * .6);
      frame(c, t, [[4, z]], { az: 1.05, hy: 3.6, margin: 2.2, push: 0 }); s.reset(); s.run(t); s.setFace('determined'); ks.forEach((q, i) => { q.p.reset(); q.p.run(t + i * .3); q.p.setFace('happy'); }); };
  },
  // ---------------- L17 ----------------
  sam_last(c) {
    S.schoolyard(c); c.dof = false; const fin = K.sign('FINISH', 9, 1.6, { bg: '#ffffff', color: '#212121', size: 150, border: '#212121', w: 1280, h: 228 }); fin.position.set(4, 6.0, 2); c.scene.add(fin);
    for (const sx of [-4.8, 4.8]) { const p = cyl(.18, .18, 6.8, mat('#eceff1'), 8); p.position.set(4 + sx, 3.4, 2); p.castShadow = true; c.scene.add(p); }
    const ks = []; const s = sam(c, 4, 0, -6, 0); const tl = w(c, 'last', 0, .8);
    return t => { const k = smooth(0, tl + .2, t); s.position.z = lerp(-4.5, 3.0, k);
      frame(c, t, [[4, 3.0]], { az: -.3, hy: 4.2, fy: .4, margin: 2.6, push: 0 });
      s.reset(); if (k < .98) s.walk(t, 1.2); else s.idle(t); s.setFace(k > .7 ? 'sad' : 'nervous'); s.userData.head.rotation.x = .2;
      popAt(c, 'LAST PLACE', RED, [4, 4.9, 3.0], tl, t, 0, 125); };
  },
  sam_cry(c) {
    S.town(c); const z0 = 1, v = -1.6; const s = sam(c, 10.6, .35, z0, Math.PI), o = zara(c, 12.6, .35, z0 + .8, Math.PI);
    const tm = mat('#64b5f6', { emissive: '#1e88e5', ei: .4, rough: .2 }); const tears = [0, 1, 2, 3].map(() => { const d = sphere(.09, tm, 8); c.scene.add(d); return d; });
    return t => { const z = z0 + v * t; s.position.z = z; o.position.z = z + .8;
      frame(c, t, [[10.6, z], [12.6, z + .8]], { az: Math.PI + .35, hy: 4.0, margin: 1.5, push: 0 });
      s.reset(); s.walk(t, .8, .5); s.setFace('sad'); s.userData.head.rotation.x = .25; o.reset(); o.walk(t + .2, .8, .5); o.setFace('sad'); o.userData.head.rotation.y = -.3;
      tears.forEach((d, i) => { const ph = ((t * 1.3 + i * .5) % 1); const side = i % 2 ? .38 : -.38; const head = new THREE.Vector3(side, 4.55 - 1.8 * ph * ph, .75); s.localToWorld(head.multiplyScalar(1)); d.position.copy(head); d.visible = ph < .8; }); };
  },
  // ---------------- L18 ----------------
  paper_medal(c) {
    S.homeYard(c); c.dof = false; const P = [2.0, 0, 6.0]; const s = sam(c, ...P, 0); const md = medal(false, .62, false); c.scene.add(md);
    return t => { frame(c, t, [[P[0], P[2]]], { az: .05, hy: 3.4, fy: .29, minD: 7.5, margin: 1.2 });
      s.reset(); s.idle(t, .4); const u = s.userData; u.armR.rotation.x = -1.6; u.armR.rotation.z = -.45; atHand(s, md, 'R', [0, -2.4, -.45], .1); s.setFace('sad'); u.head.rotation.x = .1; };
  },
  // ---------------- L19 ----------------
  tap_medal(c) {
    S.homeYard(c); const SP = [3.4, 0, 5.2]; const s = sam(c, ...SP, -.8); const md = medal(false, .62, false); c.scene.add(md);
    const ZP = [0, 0, 5.6]; const o = zara(c, ...ZP, .9); const mm = mat('#e53935', { rough: .9 }); const mit = box(1.15, 1.0, 1.15, mm, .35); o.userData.armL.add(mit); mit.position.y = -1.7;
    const off = box(1.15, 1.0, 1.15, mm, .35); c.scene.add(off); const tp = w(c, 'pulled', 0, .3), tt = w(c, 'tapped', 0, 1.3);
    return t => { frame(c, t, [[SP[0], SP[2]], [ZP[0], ZP[2]]], { az: .25, hy: 4.2, margin: 1.4 });
      s.reset(); s.idle(t, .4); s.userData.armL.rotation.x = -1.5; atHand(s, md, 'L', [0, -2.4, -.45], -.2); s.setFace('sad');
      o.reset(); o.idle(t); tapPose(o, t, tt, 'R', 1.45); o.setFace(t > tt ? 'smile' : 'determined');
      const fall = smooth(tp + .1, tp + .6, t); off.visible = t > tp; off.position.set(lerp(1.3, 1.8, fall), lerp(2.2, .5, fall), lerp(5.6, 6.6, fall)); off.rotation.set(fall * 1.2, .3, fall * .6);
      popAt(c, 'TAP TAP!', YEL, [1.8, 6.2, 5.6], tt, t, 0, 120); };
  },
  // ---------------- L20 ----------------
  gold_medal(c) {
    S.homeYard(c); c.dof = false; const P = [2.0, 0, 6.0]; const s = sam(c, ...P, 0); const mdP = medal(false, .62, false), mdG = medal(true, .62, false); c.scene.add(mdP); c.scene.add(mdG);
    const b = burstAt(c, [2.9, 3.4, 7.6], '#fff3a0', 13, 80); const tg = .15;
    return t => { frame(c, t, [[P[0], P[2]]], { az: .05, hy: 3.4, fy: .29, minD: 7.5, margin: 1.2 });
      s.reset(); s.idle(t, .4); const u = s.userData; u.armR.rotation.x = -1.6; u.armR.rotation.z = -.45; [mdP, mdG].forEach(m => atHand(s, m, 'R', [0, -2.4, -.45], .1)); mdP.visible = t < tg; mdG.visible = t >= tg; mdG.rotation.y = .1 + Math.sin(t * 2.2) * .12;
      b(t, tg, 3); s.setFace(t > 1.0 ? 'happy' : 'shock'); popAt(c, 'REAL GOLD!', GOLDC, [P[0], 6.4, P[2]], w(c, 'gold', 0, .8), t, 0, 120); };
  },
  // ---------------- L21 ----------------
  sam_proud(c) {
    S.schoolyard(c); const P = [4.0, 0, 6.0]; const s = sam(c, ...P, 0); const md = medal(true, .6); md.position.set(0, .55, .58); md.scale.setScalar(1.0); s.userData.torso.add(md);
    const ks = [[2.4, 2.6, .4, 41], [5.8, 2.4, -.4, 42]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry, .8));
    return t => { frame(c, t, [[P[0], P[2]]], { az: 0, hy: 3.4, margin: 2.6 });
      s.reset(); s.idle(t); s.blinkAt(t, 'happy'); s.userData.torso.rotation.x = -.05; ks.forEach((q, i) => { q.reset(); q.idle(t); q.userData.armR.rotation.x = -1.4; q.setFace('happy'); }); };
  },
  // ---------------- L22 ----------------
  best_gold(c) {
    S.homeYard(c); const s = sam(c, .4, 0, 6.6, .3), o = zara(c, 3.4, 0, 5.4, -.3); const md = medal(true, .6); md.position.set(0, .55, .58); s.userData.torso.add(md);
    const sp = K.sparkles(60, '#fff3a0', 9); c.scene.add(sp); const tg = w(c, 'gold', 0, .8);
    return t => { frame(c, t, [[.4, 6.6], [3.4, 5.4]], { az: .05, hy: 4.1, margin: 1.6 });
      s.reset(); s.cheer(t); s.setFace('happy'); o.reset(); o.idle(t); o.userData.head.rotation.y = -.35; o.blinkAt(t, 'happy');
      sp.position.set(1.9, 6.6, 6.0); sp.visible = t > tg; sp.burst(((t - tg) % 1.0 + 1) % 1.0 + .05, 5); };
  },
  // ---------------- L23 ----------------
  zara_ask(c) {
    S.homeYard(c); const P = YARD_Z; const o = zara(c, ...P, -.1);
    return t => { frame(c, t, [[P[0], P[2]]], { az: -.1 }); o.reset(); o.idle(t); o.point('R'); o.blinkAt(t, 'smug'); c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); };
  },
};
