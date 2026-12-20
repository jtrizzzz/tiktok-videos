// Episode 9: "Sky Girl" — every hiccup makes Lila float, a sip of water brings her down.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng } = K;

// ---------- cast ----------
const KS = .9;
const MK = {
  lila: () => K.person({ style: 'hoodie', top: '#ff6fb5', topDark: '#e0489a', pants: '#3949ab', hair: 'ponytail', hairColor: '#2b1a10', bowColor: '#ffeb3b', skin: K.SKIN.brown, lashes: true, shoes: '#ffffff', seed: .6 }),
  mom: () => K.person({ style: 'cardigan', top: '#4db6ac', inner: '#ffffff', pants: '#37474f', hair: 'bun', hairColor: '#2b1a10', skin: K.SKIN.brown, lashes: true, shoes: '#00796b', seed: 1.3 }),
  ray: () => K.person({ style: 'cardigan', top: '#a1887f', inner: '#fff59d', pants: '#546e7a', hair: 'gray', hairColor: '#eeeeee', skin: K.SKIN.brown, glasses: true, shoes: '#4e342e', seed: 2.1 }),
};

// ---------- helpers ----------
const YEL = '#ffd84a', GRN = '#7dff7a', SKY = '#9be7ff', PNK = '#ff9ad5';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
const lila = (c, x, y, z, ry = 0) => add(c, MK.lila(), x, y, z, ry, KS);
const mom = (c, x, y, z, ry = 0) => add(c, MK.mom(), x, y, z, ry, 1.0);
const ray = (c, x, y, z, ry = 0) => add(c, MK.ray(), x, y, z, ry, 1.0);
const kid = (c, i, x, y, z, ry, s = .9) => add(c, S.CAST.kid(i), x, y, z, ry, s);
function popAt(c, text, color, world, t0, t, dx = 0, size = 130) { if (t < t0) return; const [x, y] = c.project(...world); c.ov.pops.push({ text, color, x: clamp(x + dx, .3, .7), y: clamp(y, .2, .5), age: t - t0, size }); }
function holdIn(p, obj, side = 'R', off = [0, -2.0, .2]) { const a = side === 'L' ? p.userData.armL : p.userData.armR; obj.position.set(...off); a.add(obj); return () => { obj.rotation.set(-a.rotation.x - p.userData.torso.rotation.x, 0, -a.rotation.z); }; }
function cam(c, t, p, l, fov = 42, push = .07, shake = 0) { const q = p.map((v, i) => v + (l[i] - v) * push); c.cam([{ t: 0, p, l, fov }, { t: c.I.dur, p: q, l: [l[0], l[1] + .1, l[2]], fov }], t, shake); }
// auto framing: pts = ground [x,z] of the people that must be in frame; hy = eye height of the subject
function frame(c, t, pts, o = {}) {
  const az = o.az ?? 0, fov = o.fov ?? 40, fy = o.fy ?? .37, hy = o.hy ?? 4.4, m = o.margin ?? 1.9;
  let cx = 0, cz = 0; pts.forEach(p => { cx += p[0]; cz += p[1]; }); cx = cx / pts.length + (o.dx || 0); cz = cz / pts.length + (o.dz || 0);
  const rx = Math.cos(az), rz = -Math.sin(az), fx = Math.sin(az), fz = Math.cos(az); const tv = Math.tan(fov * Math.PI / 360), th = tv * .5625;
  let d = o.minD ?? 11.5; pts.forEach(p => { const lat = Math.abs((p[0] - cx) * rx + (p[1] - cz) * rz), dd = (p[0] - cx) * fx + (p[1] - cz) * fz; d = Math.max(d, (lat + m) / th + dd); });
  d = d * (o.zoom ?? 1); const ly = hy - (.5 - fy) * 2 * d * tv; const cy = ly + d * (o.tilt ?? .09);
  cam(c, t, [cx + fx * d, cy, cz + fz * d], [cx, ly, cz], fov, o.push ?? .05, o.shake || 0);
}
function setCounter(c, v, tp, t) { c.ov.counter = { value: v, dir: 1, pop: t > tp ? Math.max(0, 1 - (t - tp) / .2) : 0 }; }
// floating: arms out, legs dangling
function floatPose(p, t, a = 1) { const u = p.userData; u.armL.rotation.z = (-.9 - Math.sin(t * 5) * .25) * a; u.armR.rotation.z = (.9 + Math.sin(t * 5 + 1) * .25) * a; u.legL.rotation.x = (.18 + Math.sin(t * 3) * .15) * a; u.legR.rotation.x = (-.12 - Math.sin(t * 3) * .15) * a; }
// hiccup jolt at time th: quick upward bob
const hic = (t, th) => t > th ? Math.exp(-(t - th) * 6) * Math.sin((t - th) * 18) * .25 : 0;
// drink: arm brings the glass up to the mouth
function drinkPose(p, k) { const a = p.userData.armR; a.rotation.x = -2.25 * k; a.rotation.z = -.5 * k; p.userData.head.rotation.x = -.18 * k; }
function bill(text = '$5') { const b = K.sign(text, 1.6, .8, { bg: '#81c784', color: '#1b5e20', size: 140, border: '#2e7d32' }); b.material.side = THREE.DoubleSide; return b; }

// ---------- props ----------
function glass(liquid = '#8fd3ff', fill = .75, fizzy = false) {
  const g = new THREE.Group();
  const gl = new THREE.Mesh(new THREE.CylinderGeometry(.42, .36, 1.3, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#e8f7ff', transparent: true, opacity: .35, roughness: .05, side: THREE.DoubleSide })); g.add(gl);
  const bt = cyl(.36, .36, .06, mat('#e8f7ff', { rough: .1 }), 20); bt.position.y = -.62; g.add(bt);
  const lq = cyl(.38, .35, 1.2 * fill, mat(liquid, { rough: .15, extra: { transparent: true, opacity: .85 } }), 20); lq.position.y = -.62 + .6 * fill; g.add(lq);
  if (fizzy) { const R = rng(3); for (let i = 0; i < 10; i++) { const b = sphere(.05 + R() * .03, mat('#fff8e1', { rough: .2 }), 6); b.position.set((R() - .5) * .5, -.5 + R() * 1.1 * fill, (R() - .5) * .5); g.add(b); } }
  g.userData.liquid = lq; g.userData.fill = f => { lq.scale.y = Math.max(.02, f / fill); lq.position.y = -.62 + .6 * f; };
  return g;
}
function kite() {
  const g = new THREE.Group();
  const d = box(2.0, 2.0, .08, mat('#ff4081', { rough: .5 }), .03); d.rotation.z = Math.PI / 4; g.add(d);
  const half = box(1.0, 1.0, .1, mat('#ffeb3b', { rough: .5 }), .02); half.rotation.z = Math.PI / 4; half.position.set(.36, .36, .02); g.add(half);
  const s1 = box(.08, 2.8, .12, mat('#6d4c41')); s1.position.z = .06; g.add(s1); const s2 = box(2.8, .08, .12, mat('#6d4c41')); s2.position.z = .06; g.add(s2);
  for (let i = 0; i < 4; i++) { const b = box(.36, .2, .05, mat(['#29b6f6', '#66bb6a', '#ffca28', '#ab47bc'][i])); b.position.set(Math.sin(i) * .25, -1.7 - i * .5, 0); b.rotation.z = (i % 2 ? .5 : -.5); g.add(b); }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g;
}
function frisbee() { const f = cyl(.9, .8, .16, mat('#ffeb3b', { rough: .35 }), 28); const r = new THREE.Mesh(new THREE.TorusGeometry(.85, .08, 8, 28), mat('#ff7043')); r.rotation.x = Math.PI / 2; f.add(r); f.castShadow = true; return f; }
function stand(c, text, x, z, ry = 0, o = {}) { const g = new THREE.Group(); const tp = box(5.6, .3, 2.4, mat('#ffffff', { rough: .5 }), .06); tp.position.y = 3.2; g.add(tp); const fr = box(5.4, 3.0, .2, mat('#8d6e63', { rough: .7 })); fr.position.set(0, 1.6, 1.05); g.add(fr);
  for (const sx of [-2.5, 2.5]) { const l = box(.3, 3.2, .3, mat('#8d6e63')); l.position.set(sx, 1.6, -.9); g.add(l); }
  for (const sx of [-2.9, 2.9]) { const p = cyl(.16, .16, 8.0, mat('#8d6e63'), 8); p.position.set(sx, 4.0, 1.0); g.add(p); }
  const sg = K.sign(text, 5.6, 1.5, { bg: o.bg || '#b3e5fc', color: o.color || '#d81b60', size: o.size || 92, border: o.color || '#d81b60' }); sg.position.set(0, 7.3, 1.12); g.add(sg);
  const st = box(5.6, .5, .22, mat(o.color || '#d81b60')); st.position.set(0, 2.6, 1.17); g.add(st);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.position.set(x, 0, z); g.rotation.y = ry; c.scene.add(g); return g; }

// ---------- sets ----------
// kitchen with a ceiling (shell has none)
function kitchen(c) { const r = S.kitchen(c); const ceil = box(30, .4, 24, mat('#fffaf0', { rough: .9 })); ceil.position.set(0, 13.2, 0); ceil.castShadow = false; ceil.receiveShadow = false; c.scene.add(ceil);
  const lamp = cyl(1.4, 1.8, .6, mat('#fff3c4', { emissive: '#ffe08a', ei: .6 }), 24); lamp.position.set(0, 12.7, 1); lamp.castShadow = false; c.scene.add(lamp); return r; }
const L_K = [-5.2, 0, 5.0];
// schoolyard with the kite tree on the grass left of the path
const TREE = [-4.2, 0, -1.0], KITE = [-3.4, 10.4, 2.9];
function yardSchool(c) { S.schoolyard(c); const tr = K.roundTree(1.3, '#5cb85c', rng(5)); tr.position.set(...TREE); c.scene.add(tr); }
// home yard (frisbee roof + balloon tree)
const BT = [-10.5, 0, 5.0];
function yardHome(c, o = {}) { const r = S.homeYard(c, o); if (o.tree !== false) { const tr = K.roundTree(1.2, '#4caf50', rng(8)); tr.position.set(...BT); c.scene.add(tr); } return r; }
// party: replace the birthday banner
function party(c) { const r = S.party(c); c.scene.traverse(o => { if (o.isMesh && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 24) o.visible = false; });
  const b = K.sign('HAPPY 80TH GRANDPA RAY!', 15, 2.0, { bg: '#ffeb3b', color: '#d81b60', size: 150, border: '#d81b60', emissive: .35, w: 2048, h: 273 }); b.position.set(0, 9.6, -16.4); c.scene.add(b); return r; }
const DECK = .4;

export const SHOTS = {
  // ---------------- L0 ----------------
  hook_hic(c) {
    yardSchool(c); const l = lila(c, 4.0, 0, 6.0, .1); const th = w(c, 'hiccup', 0, .9);
    return t => { const y = 1.2 * smooth(th, th + .6, t) + hic(t, th); l.position.y = Math.max(0, y);
      frame(c, t, [[4.0, 6.0]], { az: .1, hy: 4.4 + y * .6 });
      l.reset(); if (y > .2) floatPose(l, t, smooth(th, th + .3, t)); else l.idle(t); l.setFace(t > th ? 'shock' : 'smile');
      popAt(c, 'HIC!', SKY, [4.0, 8.0 + y, 6.0], th, t, .12, 140); };
  },
  hook_sky(c) {
    yardSchool(c); const l = lila(c, 4.0, 0, 6.0, .1); const sp = K.sparkles(40, '#ffffff', 3); c.scene.add(sp);
    return t => { const y = lerp(3.5, 9, smooth(0, c.I.dur, t)); l.position.y = y;
      c.cam([{ t: 0, p: [5.5, 2.2, 22], l: [4.0, y + 3.4, 6.0], fov: 42 }, { t: c.I.dur, p: [5.2, 2.4, 21], l: [4.0, y + 3.4, 6.0], fov: 42 }], t);
      l.reset(); floatPose(l, t); l.cheer(t); l.userData.hips.position.y = 2; l.setFace('happy');
      sp.position.set(4.0, y + 1, 6.0); sp.burst((t % 1.0) + .05, 4); };
  },
  // ---------------- L1 ----------------
  lila_intro(c) {
    kitchen(c); const l = lila(c, ...L_K, .35);
    return t => { frame(c, t, [[L_K[0], L_K[2]]], { az: .15 });
      l.reset(); l.idle(t); l.wave(t, 'R'); l.blinkAt(t, 'happy'); };
  },
  hic_kitchen(c) {
    kitchen(c); const l = lila(c, ...L_K, .35); const th = w(c, 'hiccups', 0, .4);
    return t => { frame(c, t, [[L_K[0], L_K[2]]], { az: .25 }); const y = Math.max(0, hic(t, th) * 2.4); l.position.y = y;
      l.reset(); l.idle(t); l.userData.armL.rotation.x = l.userData.armR.rotation.x = -.5 * smooth(th, th + .15, t); l.setFace(t > th ? 'shock' : 'smile');
      popAt(c, 'HIC!', SKY, [L_K[0], 7.8, L_K[2]], th, t, .12, 140); };
  },
  // ---------------- L2 ----------------
  float_ceiling(c) {
    kitchen(c); const l = lila(c, ...L_K, .35); const th = w(c, 'hic', 0, .1);
    return t => { const y = 6.4 * smooth(th + .05, th + 1.0, t) + hic(t, th); l.position.y = Math.max(0, y);
      const ly = 4.2 + Math.max(0, y) * .68; c.cam([{ t: 0, p: [L_K[0] + 4.5, ly - .6, L_K[2] + 14.5], l: [L_K[0], ly, L_K[2]], fov: 48 }], t);
      l.reset(); floatPose(l, t, smooth(th, th + .4, t)); l.setFace('shock');
      popAt(c, 'HIC!', SKY, [L_K[0], 7.8 + y, L_K[2]], th, t, .12, 140); };
  },
  // ---------------- L3 ----------------
  water_down(c) {
    kitchen(c); const l = lila(c, ...L_K, .35); const gl = glass('#8fd3ff', .8); const fix = holdIn(l, gl, 'R', [0, -2.0, .35]); const ts = w(c, 'sip', 0, .5), tb = w(c, 'brought', 0, 1.1);
    return t => { const y = 6.4 * (1 - smooth(tb, c.I.dur - .1, t)); l.position.y = y;
      const ly = 4.2 + y * .68; c.cam([{ t: 0, p: [L_K[0] + 4.5, ly - .6, L_K[2] + 14.5], l: [L_K[0], ly, L_K[2]], fov: 48 }], t);
      l.reset(); floatPose(l, t, 1 - smooth(tb, c.I.dur, t)); l.userData.armR.rotation.z = 0; const k = smooth(ts - .35, ts, t) * (1 - smooth(tb - .1, tb + .3, t)); drinkPose(l, k); if (k < .05) l.userData.armR.rotation.x = -.6; fix(); gl.userData.fill(lerp(.8, .4, smooth(ts, tb, t)));
      l.setFace(k > .5 ? 'blink' : t > tb ? 'happy' : 'nervous'); };
  },
  // ---------------- L4 ----------------
  kite_tree(c) {
    yardSchool(c); const kt = kite(); kt.position.set(...KITE); kt.rotation.set(-.15, .2, .4); c.scene.add(kt);
    const l = lila(c, 0.6, 0, 8.4, -.35); const k = kid(c, 3, 3.4, 0, 7.0, -.6);
    return t => { frame(c, t, [[.6, 8.4], [3.4, 7.0], [-3.4, 2.9]], { az: .15, hy: 6.6, fy: .30, margin: 1.6 });
      k.reset(); k.idle(t); k.point('R'); k.userData.armR.rotation.x = -2.5; k.userData.armR.rotation.z = -.3; k.setFace('sad'); k.userData.head.rotation.x = -.3;
      l.reset(); l.idle(t); l.userData.head.rotation.x = -.35; l.setFace('determined'); kt.rotation.z = .4 + Math.sin(t * 3) * .05; };
  },
  // ---------------- L5 ----------------
  grab_kite(c) {
    yardSchool(c); const kt = kite(); kt.position.set(...KITE); kt.rotation.set(-.15, .2, .4); c.scene.add(kt);
    const L0 = [-2.6, 0, 5.4]; const l = lila(c, ...L0, -.2); const th = w(c, 'hic', 0, .1), tg = w(c, 'grabbed', 0, 1.0);
    const hand = new THREE.Vector3();
    return t => { const y = 4.9 * smooth(th + .1, tg, t) + hic(t, th); l.position.y = Math.max(0, y);
      frame(c, t, [[L0[0], L0[2]], [KITE[0], KITE[2]]], { az: .1, hy: 4.4 + y, minD: 13 });
      l.reset(); floatPose(l, t, smooth(th, th + .4, t)); const r = smooth(tg - .5, tg, t); l.userData.armR.rotation.x = -2.6 * r; l.userData.armR.rotation.z = lerp(l.userData.armR.rotation.z, -.1, r); l.setFace(t > tg ? 'happy' : 'determined');
      if (t > tg) { l.updateMatrixWorld(true); l.userData.armR.children[1].getWorldPosition(hand); kt.position.set(hand.x, hand.y + 1.1, hand.z + .2); kt.rotation.set(0, .1, .1); }
      popAt(c, 'HIC!', SKY, [L0[0], 8.0 + y, L0[2]], th, t, .12, 140); };
  },
  // ---------------- L6 ----------------
  kite_pay(c) {
    yardSchool(c); const l = lila(c, 0.6, 0, 7.6, .45); const k = kid(c, 3, 4.2, 0, 6.2, -.85); const kt = kite(); holdIn(l, kt, 'L', [0, -1.6, .5]); kt.rotation.set(0, 0, 0);
    const bl = bill('$5'); bl.scale.setScalar(1.3); const fixB = holdIn(k, bl, 'R', [0, -2.35, 0]); const tp = w(c, 'dollars', 0, 1.0) - .3;
    return t => { frame(c, t, [[.6, 7.6], [4.2, 6.2]], { az: .2 });
      k.reset(); k.idle(t); const give = smooth(tp - .5, tp, t); k.userData.armR.rotation.x = -1.3 * give; fixB(); k.blinkAt(t, 'happy');
      l.reset(); l.idle(t); l.userData.armL.rotation.x = -.9; l.blinkAt(t, t > tp ? 'happy' : 'smile');
      popAt(c, '+$5', GRN, [.6, 7.4, 7.6], tp + .1, t, .1); if (t > tp + .1) setCounter(c, 5, tp + .1, t); };
  },
  // ---------------- L7 ----------------
  idea(c) {
    yardSchool(c); const l = lila(c, 4.0, 0, 6.0, .1); const ti = w(c, 'idea', 0, .6);
    return t => { frame(c, t, [[4.0, 6.0]], { az: -.1 });
      l.reset(); l.idle(t); l.raise('R', smooth(ti - .3, ti, t) * .7); l.setFace(t > ti ? 'happy' : 'smug');
      popAt(c, 'IDEA!', YEL, [4.0, 8.4, 6.0], ti, t, 0, 130); setCounter(c, 5, -1, t); };
  },
  fetch_sign(c) {
    yardSchool(c); const ST = [4.0, 0, 2.0]; stand(c, 'SKY FETCH $5', ST[0], ST[2]); const l = lila(c, ST[0] - 1.3, 0, ST[2] - 1.9, .1); c.dof = false;
    return t => { frame(c, t, [[ST[0] - 3.0, ST[2]], [ST[0] + 3.0, ST[2]]], { az: 0, fy: .44, margin: .9 }); const y = .5 + Math.sin(t * 2) * .15; l.position.y = y;
      l.reset(); floatPose(l, t, .5); l.point('R'); l.userData.armR.rotation.x = -.9; l.blinkAt(t, 'happy'); setCounter(c, 5, -1, t); };
  },
  // ---------------- L8 ----------------
  frisbee_roof(c) {
    yardHome(c, { tree: false }); const F = [8.6, 14.2, -16.9]; const fr = frisbee(); fr.position.set(...F); fr.rotation.z = -.52; c.scene.add(fr);
    const L0 = [5.4, 0, -13.4]; const l = lila(c, ...L0, .1); const tr = w(c, 'roofs', 0, 1.0); const hand = new THREE.Vector3(); const tg = tr - .35;
    return t => { const y = 9.2 + Math.sin(t * 2.2) * .12; l.position.y = y;
      frame(c, t, [[L0[0], L0[2]], [F[0], F[2]]], { az: .3, hy: 4.4 + y, fy: .36, minD: 14 });
      l.reset(); floatPose(l, t, .7); const r = smooth(tg - .45, tg, t); l.userData.armR.rotation.z = lerp(l.userData.armR.rotation.z, 1.75, r); l.userData.armR.rotation.x = .35 * r;
      l.setFace(t > tg ? 'happy' : 'determined');
      if (t > tg) { l.updateMatrixWorld(true); l.userData.armR.children[1].getWorldPosition(hand); const k = smooth(tg, tg + .3, t); fr.position.set(lerp(F[0], hand.x, k), lerp(F[1], hand.y + .3, k), lerp(F[2], hand.z, k)); fr.rotation.set(0, 0, lerp(-.52, 0, k)); }
      popAt(c, '+$5', GRN, [L0[0], 8.6 + y, L0[2]], tr, t, .1); setCounter(c, t > tr ? 10 : 5, tr, t); };
  },
  balloon_tree(c) {
    yardHome(c); const L0 = [-6.4, 0, 9.2]; const l = lila(c, ...L0, .5); const bal = K.balloon('#ff5252', 2.6); const k = kid(c, 6, -2.6, 0, 11.4, -.7);
    const tt = w(c, 'trees', 0, 1.0); const hand = new THREE.Vector3();
    return t => { const y = lerp(4.2, 2.2, smooth(0, c.I.dur, t)); l.position.y = y;
      frame(c, t, [[L0[0], L0[2]], [-2.6, 11.4], [BT[0] + 2, BT[2] + 2]], { az: .3, hy: 5.6, fy: .36, margin: 1.4 });
      l.reset(); floatPose(l, t, .7); l.userData.armR.rotation.x = -2.2; l.userData.armR.rotation.z = .2; l.setFace('happy');
      l.updateMatrixWorld(true); l.userData.armR.children[1].getWorldPosition(hand); bal.position.set(hand.x, hand.y - .2, hand.z); if (!bal.parent) c.scene.add(bal);
      k.reset(); k.idle(t); k.cheer(t); k.setFace('happy');
      popAt(c, '+$5', GRN, [L0[0], 8.0 + y, L0[2]], tt, t, .1); setCounter(c, t > tt ? 15 : 10, tt, t); };
  },
  // ---------------- L9 ----------------
  money_300(c) {
    S.bedroom(c); const M = [-3.2, 0, 2.6]; const l = lila(c, ...M, .3); const sp = K.sparkles(60, '#b9f6ca', 12); c.scene.add(sp);
    const stacks = [0, 1, 2].map(i => { const s = box(1.6, 1, .8, mat('#ffffff', { rough: .6, map: K.signTex('$ $ $', { bg: '#81c784', color: '#1b5e20', size: 110, border: '#2e7d32', w: 512, h: 256 }) }), .05); s.position.set(-.4 + i * 1.75, 0, 4.4); s.rotation.y = -.15; c.scene.add(s); return s; });
    const td = w(c, 'dollars', 0, c.I.dur - .4); const tend = Math.min(c.I.dur - .3, td + .1);
    return t => { frame(c, t, [[M[0], M[2]], [2.0, 4.4]], { az: .1 });
      const u = smooth(.05, tend, t); const v = 15 + Math.round(u * 57) * 5; const done = v >= 300;
      l.reset(); if (done) l.cheer(t); else l.idle(t); l.setFace(done ? 'happy' : 'smug');
      stacks.forEach((s, i) => { const h = .1 + 1.6 * clamp(u * 3 - i); s.scale.y = h; s.position.y = h / 2; });
      sp.visible = done; if (done) { sp.position.set(0, 6.5, 3); sp.burst((t - tend) + .05, 5); }
      c.ov.counter = { value: v, dir: 1, pop: done ? Math.max(0, 1 - (t - tend) / .2) : 0 }; };
  },
  // ---------------- L10 ----------------
  sky_girl(c) {
    yardSchool(c); const l = lila(c, 4.0, 0, 6.0, 0); const sp = K.sparkles(70, '#fff3a0', 12); c.scene.add(sp); const tb = w(c, 'sky', 0, .5);
    const ks = [[1.8, 3.4, .5, 31], [6.2, 3.4, -.5, 32], [.8, .4, .4, 33], [7.2, .4, -.4, 34], [4.0, -1.6, 0, 35]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry));
    return t => { const y = 1.6 + Math.sin(t * 2) * .2; l.position.y = y;
      frame(c, t, [[4.0, 6.0]], { az: 0, margin: 4.6, hy: 4.4 + y * .7 });
      l.reset(); floatPose(l, t); l.cheer(t); l.userData.hips.position.y = 2; l.setFace('happy');
      ks.forEach((q, i) => { q.reset(); q.cheer(t + i * .7); q.setFace('happy'); }); sp.position.set(4.0, 8, 6); sp.burst((t % 1.1) + .1, 6);
      popAt(c, 'SKY GIRL', YEL, [4.0, 10.4 + y, 6.0], tb, t, 0, 120); };
  },
  // ---------------- L11 ----------------
  hic_nonstop(c) {
    yardSchool(c); const l = lila(c, 4.0, 0, 6.0, .1); const hs = [.15, .7, 1.25, 1.8];
    return t => { let y = 2.0 + 4.0 * smooth(0, c.I.dur, t); hs.forEach(h => y += hic(t, h)); l.position.y = y;
      frame(c, t, [[4.0, 6.0]], { az: .2, hy: 4.4 + y, minD: 13 });
      l.reset(); floatPose(l, t * 1.6, 1.3); l.setFace(Math.sin(t * 7) > .6 ? 'shock' : 'nervous');
      hs.forEach((h, i) => popAt(c, 'HIC!', SKY, [4.0, 8.0 + y, 6.0], h, t, (i % 2 ? .14 : -.14), 120)); };
  },
  // ---------------- L12 ----------------
  over_town(c) {
    S.town(c); const l = lila(c, 0, 40, 0, .1);
    return t => { const y = 40 + 4 * smooth(0, c.I.dur, t); l.position.y = y; const f = y + 4.5;
      c.cam([{ t: 0, p: [2.5, f + 3.2, 15], l: [0, f - 2.2, 0], fov: 42 }, { t: c.I.dur, p: [2.5, f + 3.4, 16.5], l: [0, f - 2.2, 0], fov: 42 }], t);
      l.reset(); floatPose(l, t * 1.3, 1.2); l.setFace('shock'); };
  },
  // ---------------- L13 ----------------
  mom_grab(c) {
    yardHome(c, { tree: false }); const M = [-.6, 0, 4.4]; const m = mom(c, ...M, .25); const L0 = [1.9, 0, 3.7]; const l = lila(c, ...L0, -.2); const tp = w(c, 'pull', 0, 1.2);
    return t => { const k = smooth(tp, c.I.dur - .1, t); const y = lerp(4.0, 0, k); l.position.y = y;
      frame(c, t, [[M[0], M[2]], [L0[0], L0[2]]], { az: .15, hy: 6.8 - 1.6 * k, fy: .30, minD: 15 });
      m.reset(); m.idle(t); const a = m.userData.armR; a.rotation.z = lerp(2.1, .9, k); a.rotation.x = lerp(-.4, -.8, k); m.setFace(k > .9 ? 'smile' : 'determined'); m.userData.head.rotation.x = -.3 * (1 - k);
      l.reset(); floatPose(l, t, 1 - k); l.setFace(k > .9 ? 'smile' : 'nervous'); };
  },
  // ---------------- L14 ----------------
  water_all_day(c) {
    kitchen(c); const l = lila(c, -3.4, 0, 5.4, .3); const gl = glass('#8fd3ff', .6); const fix = holdIn(l, gl, 'R', [0, -2.0, .35]);
    const R = rng(4); for (let i = 0; i < 6; i++) { const e = glass('#8fd3ff', .05); e.position.set(.2 + (i % 3) * 1.1, 4.35, 1.6 + Math.floor(i / 3) * 1.1 + R() * .2); c.scene.add(e); }
    return t => { frame(c, t, [[-3.4, 5.4], [1.3, 2.2]], { az: .15, fy: .36 });
      l.reset(); l.idle(t); l.userData.armR.rotation.x = -.8; fix(); l.blinkAt(t, 'sad'); };
  },
  // ---------------- L15 ----------------
  grandpa_party(c) {
    party(c); const g = ray(c, 1.4, DECK, -5.0, -.1); const l = lila(c, -2.2, DECK, -2.6, .35); const t8 = w(c, 'eighty', 0, 1.2);
    const ks = [[-.4, -7.6, 0, 11]].map(([x, z, ry, i]) => kid(c, i, x, DECK, z, ry));
    c.dof = false;
    return t => { frame(c, t, [[1.4, -5.0], [-2.2, -2.6]], { az: 0, margin: 3.2, hy: 5.8, fy: .42 });
      g.reset(); g.idle(t); g.wave(t, 'R'); g.blinkAt(t, 'happy'); l.reset(); l.cheer(t); l.setFace('happy');
      ks.forEach((q, i) => { q.reset(); q.cheer(t + i); q.setFace('happy'); });
      popAt(c, '80!', YEL, [1.4, 8.2, -5.0], t8, t, .1, 150); };
  },
  // ---------------- L16 ----------------
  grandpa_wish(c) {
    party(c); const g = ray(c, 1.4, DECK, -5.0, -.3); const l = lila(c, -2.0, DECK, -1.6, .6);
    return t => { frame(c, t, [[1.4, -5.0]], { az: -.25, hy: 5.2 });
      g.reset(); g.idle(t); g.userData.armR.rotation.x = -.8; g.userData.armR.rotation.z = .3; g.talk(t, 'smile'); l.reset(); l.idle(t); l.setFace('smile'); };
  },
  lila_listen(c) {
    party(c); const g = ray(c, 1.4, DECK, -5.0, -.6); const l = lila(c, -2.0, DECK, -1.6, .6); const tf = w(c, 'fly', 0, .8);
    return t => { frame(c, t, [[-2.0, -1.6]], { az: .35, hy: 4.8 });
      g.reset(); g.idle(t); g.talk(t, 'smile'); l.reset(); l.idle(t); l.setFace(t > tf ? 'happy' : 'smile'); l.userData.head.rotation.y = .5;
      popAt(c, 'FLY!', SKY, [-2.0, 8.0 + DECK, -1.6], tf, t, 0, 140); };
  },
  // ---------------- L17 ----------------
  soda_chug(c) {
    party(c); const l = lila(c, -1.6, DECK, -2.2, .3); const g = ray(c, 2.6, DECK, -5.6, -.5); const gl = glass('#8d4f1f', .9, true); const fix = holdIn(l, gl, 'R', [0, -2.0, .35]);
    const ts = w(c, 'drank', 0, .2), tf = w(c, 'fast', 0, c.I.dur - .3);
    return t => { frame(c, t, [[-1.6, -2.2], [2.6, -5.6]], { az: .1, hy: 5.0 });
      l.reset(); l.idle(t); const k = smooth(ts, ts + .4, t); drinkPose(l, k); if (k < .05) l.userData.armR.rotation.x = -.7; fix(); gl.userData.fill(lerp(.9, .05, smooth(ts + .4, tf, t)));
      l.setFace(k > .5 ? 'blink' : 'determined'); g.reset(); g.idle(t); g.setFace('shock'); };
  },
  // ---------------- L18 ----------------
  hold_hand(c) {
    party(c); const l = lila(c, -1.9, DECK, -3.0, .2); const g = ray(c, 1.9, DECK, -3.4, -.2); const th = w(c, 'hic', 0, .1), tH = w(c, 'held', 0, .4);
    return t => { const y = Math.max(0, hic(t, th) * 2); l.position.y = DECK + y;
      frame(c, t, [[-1.9, -3.0], [1.9, -3.4]], { az: 0, hy: 5.0, margin: 1.4 });
      const k = smooth(tH - .2, tH + .3, t);
      l.reset(); l.idle(t); l.userData.armR.rotation.z = .42 * k; l.setFace(t > th ? (k > .5 ? 'happy' : 'shock') : 'smile');
      g.reset(); g.idle(t); g.userData.armL.rotation.z = -.36 * k; g.setFace(k > .5 ? 'happy' : 'smile');
      popAt(c, 'HIC!', SKY, [-1.9, 7.8, -3.0], th, t, -.1, 140); };
  },
  float_together(c) {
    party(c); const l = lila(c, -1.9, DECK, -3.0, .2); const g = ray(c, 1.9, DECK, -3.4, -.2);
    return t => { const y = 3.6 * smooth(.05, c.I.dur, t); l.position.y = g.position.y = DECK + y;
      frame(c, t, [[-1.9, -3.0], [1.9, -3.4]], { az: .1, hy: 5.0 + y, margin: 1.4, tilt: -.05 });
      l.reset(); l.idle(t); l.userData.armR.rotation.z = .42; l.userData.armL.rotation.z = -.9 - Math.sin(t * 5) * .2; l.userData.legL.rotation.x = .2; l.setFace('happy');
      g.reset(); g.idle(t); g.userData.armL.rotation.z = -.36; g.userData.armR.rotation.z = .9 + Math.sin(t * 5) * .2; g.userData.legR.rotation.x = -.15; g.setFace('shock'); };
  },
  // ---------------- L19 ----------------
  over_party(c) {
    party(c); const Y = 15; const l = lila(c, -1.9, Y, -3.0, .2); const g = ray(c, 1.9, Y, -3.4, -.2);
    return t => { const dy = Math.sin(t * 1.5) * .2; l.position.y = g.position.y = Y + dy; const f = Y + 4.8;
      c.cam([{ t: 0, p: [3.0, f + 4.5, 15.5], l: [0, f - 2.6, -3.2], fov: 42 }, { t: c.I.dur, p: [1.5, f + 4.6, 14.5], l: [0, f - 2.6, -3.2], fov: 42 }], t);
      l.reset(); l.idle(t); l.userData.armR.rotation.z = .42; l.userData.armL.rotation.z = -1.0; l.userData.legL.rotation.x = .2; l.blinkAt(t, 'happy');
      g.reset(); g.idle(t); g.userData.armL.rotation.z = -.36; g.userData.armR.rotation.z = 1.0; g.blinkAt(t, 'happy'); };
  },
  // ---------------- L20 ----------------
  grandpa_laugh(c) {
    party(c); const Y = 15; const l = lila(c, -1.9, Y, -3.0, .35); const g = ray(c, 1.9, Y, -3.4, -.35); const tl = w(c, 'laughed', 0, .5);
    return t => { const dy = Math.sin(t * 1.5) * .2; l.position.y = g.position.y = Y + dy;
      frame(c, t, [[-1.9, -3.0], [1.9, -3.4]], { az: -.1, hy: 5.0 + Y, margin: 1.3, tilt: .2 });
      g.reset(); g.idle(t); g.userData.armL.rotation.z = -.36; g.userData.armR.rotation.z = .6; g.userData.torso.rotation.x = -.12 + Math.sin(t * 16) * .04; g.userData.hips.position.y = 2 + Math.abs(Math.sin(t * 8)) * .12; g.setFace(t > tl && Math.sin(t * 16) > 0 ? 'happy' : 'talkA');
      l.reset(); l.idle(t); l.userData.armR.rotation.z = .42; l.setFace('happy'); };
  },
  // ---------------- L21 ----------------
  sip_down(c) {
    party(c); const Y = 15; const l = lila(c, -1.9, Y, -3.0, .2); const g = ray(c, 1.9, Y, -3.4, -.2); const gl = glass('#8fd3ff', .7); const fix = holdIn(l, gl, 'L', [0, -2.0, .35]); const ts = w(c, 'sip', 0, .4);
    return t => { const y = Y - 2.5 * smooth(ts + .3, c.I.dur + .4, t); l.position.y = g.position.y = y;
      frame(c, t, [[-1.9, -3.0], [1.9, -3.4]], { az: .05, hy: 5.0 + y, margin: 1.4 });
      l.reset(); l.idle(t); l.userData.armR.rotation.z = .42; const k = smooth(ts - .35, ts, t) * (1 - smooth(ts + .4, ts + .8, t)); const a = l.userData.armL; a.rotation.x = -2.25 * k - .6 * (1 - k); a.rotation.z = .5 * k; l.userData.head.rotation.x = -.18 * k; fix(); gl.userData.fill(lerp(.7, .4, smooth(ts, ts + .4, t)));
      l.setFace(k > .5 ? 'blink' : 'happy'); g.reset(); g.idle(t); g.userData.armL.rotation.z = -.36; g.setFace('happy'); };
  },
  land_soft(c) {
    party(c); const l = lila(c, -1.9, DECK, -3.0, .2); const g = ray(c, 1.9, DECK, -3.4, -.2); const sp = K.sparkles(50, '#fff3a0', 6); c.scene.add(sp);
    return t => { const y = DECK + 4.0 * (1 - smooth(0, c.I.dur - .25, t)); l.position.y = g.position.y = y;
      frame(c, t, [[-1.9, -3.0], [1.9, -3.4]], { az: .1, hy: 5.0 + (y - DECK) * .5, margin: 1.4 });
      l.reset(); l.idle(t); l.userData.armR.rotation.z = .42; l.setFace('happy'); g.reset(); g.idle(t); g.userData.armL.rotation.z = -.36; g.setFace('happy');
      const tl = c.I.dur - .25; sp.visible = t > tl; sp.position.set(0, 1, -3.2); sp.burst(Math.max(0, t - tl) + .05, 4); };
  },
  // ---------------- L22 ----------------
  best_bday(c) {
    party(c); const l = lila(c, -1.6, DECK, -2.6, .4); const g = ray(c, 1.8, DECK, -3.6, -.4); const sp = K.sparkles(60, PNK, 9); c.scene.add(sp); const tb = w(c, 'best', 0, .6);
    return t => { frame(c, t, [[-1.6, -2.6], [1.8, -3.6]], { az: .05, hy: 5.0 });
      g.reset(); g.cheer(t); g.userData.hips.position.y = 2; g.setFace('happy'); l.reset(); l.cheer(t + .4); l.setFace('happy');
      sp.position.set(0, 7, -3); sp.burst((t % 1.0) + .05, 5); popAt(c, 'BEST BIRTHDAY!', YEL, [0, 9.6, -3.1], tb, t, 0, 105); };
  },
  // ---------------- L23 ----------------
  now_fly(c) {
    yardHome(c); const L0 = [3.0, 0, 6.0]; const l = lila(c, ...L0, -.2); const sp = K.sparkles(40, SKY, 5); c.scene.add(sp);
    return t => { const y = 2.2 + Math.sin(t * 2) * .25; l.position.y = y;
      frame(c, t, [[L0[0], L0[2]]], { az: -.15, hy: 4.4 + y * .6, minD: 15, fy: .33 });
      l.reset(); floatPose(l, t, .6); l.wave(t, 'R'); l.setFace('happy'); sp.position.set(L0[0], y + 1, L0[2]); sp.burst((t % 1.2) + .05, 3); };
  },
  // ---------------- L24 ----------------
  lila_ask(c) {
    yardHome(c); const L0 = [3.0, 0, 6.0]; const l = lila(c, ...L0, -.1);
    return t => { frame(c, t, [[L0[0], L0[2]]], { az: -.1 });
      l.reset(); l.idle(t); l.point('R'); l.blinkAt(t, 'smug');
      c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); };
  },
};
