// Episode 7: "Freeze Kid" — every time Kai claps, time freezes for five seconds.
import * as THREE from 'three';
import * as K from '/web2/kit2.js';
import * as S from '/web2/sets2.js';
const { box, cyl, sphere, mat, smooth, clamp, lerp, rng } = K;
const { CAST } = S;

// ---------- cast ----------
const KS = .9, PS = .62;
const MK = {
  kai: () => K.person({ style: 'hoodie', top: '#ff9800', topDark: '#e07b00', pants: '#1e3a6e', hair: 'spiky', hairColor: '#1a1a1a', skin: K.SKIN.brown, shoes: '#ffffff', seed: .4 }),
  pip: () => K.person({ top: '#ec407a', pants: '#7e57c2', hair: 'ponytail', hairColor: '#1a1a1a', bowColor: '#ffeb3b', skin: K.SKIN.brown, lashes: true, shoes: '#ffeb3b', seed: 1.3 }),
  mom: () => K.person({ style: 'cardigan', top: '#26a69a', inner: '#fff8e1', pants: '#3e2723', hair: 'bun', hairColor: '#1a1a1a', skin: K.SKIN.brown, lashes: true, shoes: '#00695c', seed: 1.2 }),
  baker: () => K.person({ style: 'chef', top: '#ffffff', pants: '#6d4c41', hair: 'chef', skin: K.SKIN.light, shoes: '#3e2723', seed: 2.0 }),
};

// ---------- helpers ----------
const YEL = '#ffd84a', ICE = '#9fe9ff';
const w = (c, name, n = 0, fb = 0) => { const v = c.I.word(name, n); return v === null ? fb : v; };
function add(c, p, x, y, z, ry = 0, s = 1) { c.scene.add(p); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); return p; }
const face2 = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const kai = (c, x, y, z, ry = 0) => add(c, MK.kai(), x, y, z, ry, KS);
const pip = (c, x, y, z, ry = 0) => add(c, MK.pip(), x, y, z, ry, PS);
const kid = (c, i, x, y, z, ry, s = .95) => add(c, CAST.kid(i), x, y, z, ry, s);
function popAt(c, text, color, world, t0, t, dx = 0, size = 130) { if (t < t0) return; const [x, y] = c.project(...world); c.ov.pops.push({ text, color, x: clamp(x + dx, .3, .7), y: clamp(y, .22, .5), age: t - t0, size }); }
function handWorld(p, side = 'R') { p.updateMatrixWorld(true); const v = new THREE.Vector3(); (side === 'R' ? p.userData.armR : p.userData.armL).children[1].getWorldPosition(v); return v; }
function headWorld(p) { p.updateMatrixWorld(true); const v = new THREE.Vector3(); p.userData.head.children[1].getWorldPosition(v); return v; }
function holdIn(p, obj, side = 'R', off = [0, -2.0, .2]) { const a = side === 'L' ? p.userData.armL : p.userData.armR; obj.position.set(...off); a.add(obj); return () => { obj.rotation.set(-a.rotation.x - p.userData.torso.rotation.x, 0, -a.rotation.z); }; }
const FLOOR_Y = s => .45 * s - 2 * s;
function noSchoolSign(c) { c.scene.traverse(o => { if (o.isMesh && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 22) o.visible = false; }); }

// clap: both arms forward, hands meet at t0 and stay together for `hold`; returns 0..1 arms-up
function clapPose(p, t, t0, hold = .7) {
  const u = p.userData; const up = smooth(t0 - .45, t0 - .2, t) * (1 - smooth(t0 + hold, t0 + hold + .3, t));
  const tog = smooth(t0 - .14, t0, t); const z = lerp(.2, .74, tog) * up;
  u.armL.rotation.x = -1.3 * up; u.armR.rotation.x = -1.3 * up; u.armL.rotation.z = z - .06 * (1 - up); u.armR.rotation.z = -z + .06 * (1 - up); return up;
}
// looping applause (for other kids, or Kai's happy claps)
function clapLoop(p, t, ph = 0, sp = 9) { const u = p.userData; const z = .45 + .27 * Math.sin(t * sp + ph); u.armL.rotation.x = u.armR.rotation.x = -1.25; u.armL.rotation.z = z; u.armR.rotation.z = -z; }
// frozen time look: cool, desaturated picture + a white flash at the clap
function freezeLook(c, t, t0, t1 = 99) { const k = smooth(t0, t0 + .12, t) * (1 - smooth(t1, t1 + .25, t)); const g = c.fx.grade; g.sat.value = lerp(1.22, .78, k); g.warm.value = -1.4 * k; if (t >= t0) c.ov.flash = Math.max(c.ov.flash, .32 * Math.exp(-(t - t0) * 14)); return k; }
// icy rings spreading from the clap
function clapWave(c, color = ICE) {
  const rs = [0, 1].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 72), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.visible = false; c.scene.add(r); return r; });
  return (t, t0, x, y, z, R = 16) => rs.forEach((r, i) => { const a = t - t0 - i * .25; r.visible = a > 0 && a < 1.2; if (!r.visible) return; r.position.set(x, y + .06, z); r.scale.setScalar(.6 + a / 1.2 * R); r.material.opacity = .5 * (1 - a / 1.2); });
}
// props
function plateObj() { const g = new THREE.Group(); const d = cyl(.95, .75, .14, mat('#ffffff', { rough: .25 }), 32); g.add(d); const rim = new THREE.Mesh(new THREE.TorusGeometry(.88, .07, 8, 36), mat('#1e88e5', { rough: .3 })); rim.rotation.x = Math.PI / 2; rim.position.y = .07; g.add(rim); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function cakeObj() { const g = new THREE.Group(); const t1 = cyl(1.05, 1.05, .8, mat('#f8bbd0', { rough: .5 }), 32); t1.position.y = .4; g.add(t1); const ic = cyl(1.08, 1.08, .14, mat('#ffffff', { rough: .4 }), 32); ic.position.y = .82; g.add(ic);
  const t2 = cyl(.66, .66, .6, mat('#f8bbd0', { rough: .5 }), 28); t2.position.y = 1.18; g.add(t2); const ic2 = cyl(.69, .69, .12, mat('#ffffff', { rough: .4 }), 28); ic2.position.y = 1.5; g.add(ic2);
  const ch = sphere(.2, mat('#e53935', { rough: .2 }), 12); ch.position.y = 1.68; g.add(ch); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function trayObj() { const t = box(2.6, .12, 1.9, mat('#b0bec5', { metal: .6, rough: .3 }), .05); t.castShadow = true; return t; }
function bill(text = '$10') { const b = K.sign(text, 1.6, .8, { bg: '#81c784', color: '#1b5e20', size: 140, border: '#2e7d32' }); b.material.side = THREE.DoubleSide; return b; }
function splat(c, x, z) { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.CircleGeometry(1.6, 20), mat('#f8bbd0', { rough: .6 })); a.rotation.x = -Math.PI / 2; a.position.y = .05; g.add(a); const b = sphere(.8, mat('#f8bbd0', { rough: .5 }), 14); b.scale.y = .35; b.position.set(.3, .15, .2); g.add(b); const ch = sphere(.2, mat('#e53935'), 10); ch.position.set(-.9, .2, .5); g.add(ch); g.position.set(x, 0, z); c.scene.add(g); return g; }

// ---------- sets ----------
// kitchen: Mom by the counter under the cupboard, Kai on her right
const MOM_K = [-3.0, 0, 6.4], KAI_K = [3.6, 0, 7.6];
function kitchenScene(c) {
  S.kitchen(c); const mo = add(c, MK.mom(), ...MOM_K, .25, 1.0); const k = kai(c, ...KAI_K, -.45); const pl = plateObj(); c.scene.add(pl);
  return { mo, k, pl };
}
function momReach(mo, t, frozen = false) { mo.reset(); if (!frozen) mo.idle(t, .5); const u = mo.userData; u.armR.rotation.x = -1.9; u.armL.rotation.x = -1.9; u.armR.rotation.z = -.3; u.armL.rotation.z = .3; }
function plateAtHands(mo, pl, dy = 0, spin = 0) { const a = handWorld(mo, 'R'), b = handWorld(mo, 'L'); pl.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + .35 + dy, (a.z + b.z) / 2 + .15); pl.rotation.set(spin * .7, 0, spin * .45); }
const PLATE_Y0 = 0, PLATE_DROP1 = -.3, PLATE_FROZEN = -.5;

// bakery
function bakery(c, o = {}) {
  const { scene } = c; scene.background = new THREE.Color('#ffe4ec');
  const sh = K.shell({ w: 30, d: 24, h: 13, wall: '#ffd9e4', floor: '#ffffff', floorMap: K.tileTex('#ffffff', '#ffd0dc'), window: [8, 7.6, 7, 4.2] }); scene.add(sh);
  const L = K.interiorLook(scene, { focus: [0, 0, -2], kx: -12, kz: 28, key: 1.8, hemi: .95 });
  const ctr = box(18, 4, 3, mat('#8d6e63', { rough: .6 }), .1); ctr.position.set(-3, 2, -8.5); scene.add(ctr);
  const top = box(18.4, .35, 3.4, mat('#fafafa', { rough: .3 }), .05); top.position.set(-3, 4.15, -8.5); scene.add(top);
  for (const x of (o.noCakes ? [] : [-9, -3, 3])) { const ck = cakeObj(); ck.scale.setScalar(.75); ck.position.set(x, 4.32, -8.5); scene.add(ck); }
  const shelf = box(12, .35, 1.6, mat('#ffffff')); shelf.position.set(-5, 8.4, -11.1); scene.add(shelf);
  for (let i = 0; i < 6; i++) { const br = sphere(.7, mat('#d7a15a', { rough: .6 }), 14); br.scale.set(1.3, .7, .8); br.position.set(-9.5 + i * 1.8, 9.05, -11.1); scene.add(br); }
  return { L };
}
const BAKER_B = [-6, 0, -11.2];

// school concert stage on the lawn: stage x -7..7, z -10..-2, top y 1
function concert(c) {
  const { scene } = c;
  scene.add(K.skyDome('#3aa0ff', '#9ad7ff', '#d8f1ff', { clouds: 14 })); scene.add(K.mountains(14, 420));
  const L = K.dayLook(scene, { focus: [0, 0, -4], shadow: 40 }); scene.add(K.ground(1400, '#7bd35a'));
  const st = box(14, 1, 8, mat('#c8956a', { map: K.plankTex('#c8956a'), rough: .6 }), .08); st.position.set(0, .5, -6); scene.add(st);
  const skirt = box(14.2, .5, 8.2, mat('#1e88e5', { rough: .7 })); skirt.position.set(0, .75, -6); scene.add(skirt);
  const back = box(14, 9, .4, mat('#5c6bc0', { rough: .8 })); back.position.set(0, 5.5, -9.9); scene.add(back);
  for (const x of [-6.2, 6.2]) { const pole = cyl(.22, .22, 13.5, mat('#8d6e63'), 10); pole.position.set(x, 6.75, -9.6); scene.add(pole); }
  const bn = K.sign('SCHOOL CONCERT', 12, 2.4, { bg: '#ffffff', color: '#1e88e5', size: 104, border: '#1e88e5' }); bn.position.set(0, 12, -9.5); scene.add(bn);
  scene.add(K.stringLights([-6.2, 13.2, -9.6], [-16, 9, 4], 14, 1.2)); scene.add(K.stringLights([6.2, 13.2, -9.6], [16, 9, 4], 14, 1.2));
  for (const [x, z] of [[-18, -8], [18, -8], [-24, 6], [24, 6]]) { const t = K.roundTree(1.2, '#5cb85c', rng(x * 3 + z)); t.position.set(x, 0, z); scene.add(t); }
  return { L };
}
function guitar(col = '#e53935') { const g = new THREE.Group(); const gm = mat(col, { rough: .35 }); const b = sphere(.72, gm, 20); b.scale.z = .3; g.add(b); const b2 = sphere(.52, gm, 18); b2.scale.z = .3; b2.position.y = .75; g.add(b2); const hole = cyl(.22, .22, .05, mat('#3e2723'), 16); hole.rotation.x = Math.PI / 2; hole.position.set(0, .45, .2); g.add(hole);
  const n = box(.22, 1.9, .14, mat('#6d4c41'), .04); n.position.y = 1.65; g.add(n); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function drum() { const g = new THREE.Group(); const d = cyl(1.1, 1.1, 1.3, mat('#ffca28', { rough: .4 }), 28); d.position.y = .65; g.add(d); const tp = cyl(1.12, 1.12, .08, mat('#fafafa', { rough: .5 }), 28); tp.position.y = 1.32; g.add(tp); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
// band: singer-guitarist centre, two guitarists, drummer
function band(c) {
  const b = [[0, -4.6, 41, '#e53935'], [-2.6, -6.4, 42, '#7e57c2'], [2.6, -6.4, 43, null]].map(([x, z, i, col]) => { const k = kid(c, i, x, 1, z, x * -.06); if (col) { const gt = guitar(col); gt.position.set(.05, .7, .7); gt.rotation.z = -1.05; k.userData.torso.add(gt); } return k; });
  const dr = drum(); dr.position.set(2.6, 1, -4.9); c.scene.add(dr); return b;
}
function bandPlay(b, t, playing = true) { b.forEach((k, i) => { k.reset(); k.idle(t + i); const u = k.userData; if (i < 2) { u.armL.rotation.x = -1.0; u.armL.rotation.z = .5; u.armR.rotation.x = -.7; u.armR.rotation.z = -.5 + (playing ? Math.sin(t * 14 + i) * .18 : 0); } else { u.armL.rotation.x = u.armR.rotation.x = -.9 + (playing ? Math.sin(t * 12) * .3 : 0); u.armR.rotation.x = -.9 - (playing ? Math.sin(t * 12) * .3 : 0); } }); }
const CROWD = [[-4.5, 4.0], [-1.5, 3.7], [1.5, 4.1], [4.5, 3.8], [-6, 7.6], [-3, 7.4], [3, 7.5], [6, 7.7], [-4.5, 11], [-1.5, 10.8], [1.5, 11.1], [4.5, 10.9]];
function crowd(c, list = CROWD, s = .95, off = 0) { return list.map(([x, z], i) => kid(c, 60 + i + off, x, FLOOR_Y(s), z, Math.PI + (x * -.03), s)); }
const KAI_C = [0, 0, 7.6];
const CROWD2 = [[-5.8, 7.2], [5.8, 7.4], [-2.6, 10.8], [2.6, 10.6], [-5.6, 11], [5.6, 11.2], [0, 13.6], [-3.2, 14.2], [3.2, 14]];

// park with a tall slide: platform top y 7 at (0, 0), chute toward +z, ladder toward -z
const SLIDE_TOP = 7;
function park(c) {
  const { scene } = c, r = rng(21);
  scene.add(K.skyDome('#3aa0ff', '#9ad7ff', '#d8f1ff', { clouds: 16 })); scene.add(K.mountains(14, 420));
  const L = K.dayLook(scene, { focus: [0, 0, 2], shadow: 40 }); scene.add(K.ground(1400, '#7bd35a'));
  const sand = new THREE.Mesh(new THREE.CircleGeometry(13, 48), mat('#f3dcaa', { rough: 1 })); sand.rotation.x = -Math.PI / 2; sand.position.set(0, .03, 3); sand.receiveShadow = true; scene.add(sand);
  const red = mat('#e53935', { rough: .5 }), yel = mat('#ffca28', { rough: .4 }), blu = mat('#1e88e5', { rough: .5 });
  const plat = box(3.4, .4, 3.4, blu, .08); plat.position.set(0, SLIDE_TOP - .2, 0); scene.add(plat);
  for (const [x, z] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) { const p = cyl(.18, .18, SLIDE_TOP + 4.8, red, 10); p.position.set(x, (SLIDE_TOP + 4.8) / 2, z); scene.add(p); }
  for (const s of [-1, 1]) { const rl = box(.16, .16, 3.2, red); rl.position.set(s * 1.5, SLIDE_TOP + 1.4, 0); scene.add(rl); }
  const rb = box(3.2, .16, .16, red); rb.position.set(0, SLIDE_TOP + 1.4, -1.5); scene.add(rb);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.8, 4), yel); roof.position.set(0, SLIDE_TOP + 5.7, 0); roof.rotation.y = Math.PI / 4; roof.castShadow = true; scene.add(roof);
  // chute
  const len = Math.hypot(SLIDE_TOP - .8, 9); const ch = box(2.4, .25, len, yel, .08); ch.position.set(0, (SLIDE_TOP + .8) / 2 - .1, 1.7 + 4.5); ch.rotation.x = Math.atan2(SLIDE_TOP - .8, 9); scene.add(ch);
  for (const s of [-1, 1]) { const sd = box(.2, .7, len, yel, .05); sd.position.set(s * 1.2, (SLIDE_TOP + .8) / 2 + .25, 1.7 + 4.5); sd.rotation.x = ch.rotation.x; scene.add(sd); }
  // ladder
  for (const s of [-1, 1]) { const rl = box(.2, SLIDE_TOP + .6, .2, red); rl.position.set(s * .9, (SLIDE_TOP + .6) / 2, -2.2); scene.add(rl); }
  for (let i = 1; i < 7; i++) { const rg = box(1.8, .14, .18, mat('#fafafa')); rg.position.set(0, i * SLIDE_TOP / 7, -2.2); scene.add(rg); }
  // swings
  const sw = new THREE.Group(); const sm = mat('#8e24aa', { rough: .5 }); for (const x of [-4, 4]) for (const z of [-1, 1]) { const l = box(.25, 8.6, .25, sm); l.position.set(x, 4.1, z * 1.6); l.rotation.x = z * .18; sw.add(l); } const bar = box(8.4, .3, .3, sm); bar.position.y = 8.2; sw.add(bar);
  for (const x of [-1.8, 1.8]) { const seat = box(1.6, .2, .8, mat('#263238')); seat.position.set(x, 2, 0); sw.add(seat); for (const s of [-.7, .7]) { const rp = box(.06, 6.2, .06, mat('#9e9e9e')); rp.position.set(x + s, 5.1, 0); sw.add(rp); } }
  sw.traverse(m => { if (m.isMesh) m.castShadow = true; }); sw.position.set(-14, 0, -2); scene.add(sw);
  for (let i = 0; i < 7; i++) { const t = K.roundTree(1.1 + r() * .3, ['#5cb85c', '#4caf50', '#7cc94a'][i % 3], r); t.position.set((i % 2 ? 1 : -1) * (20 + r() * 8), 0, -20 + i * 5); scene.add(t); }
  return { L };
}
// kid standing on the slide platform
const PIP_TOP = [-.3, SLIDE_TOP, .2];
const PF = [2.6, 4.6, 1.8];
function fallPose(p) { p.rotation.z = -.55; const u = p.userData; u.armL.rotation.z = -2.4; u.armR.rotation.z = 2.0; u.legR.rotation.x = -.6; p.setFace('shock'); }

function room(c) { S.classroom(c, { board: 'SPELLING', board2: 'cat  hat  bat' }); const wall = box(40, 14, .5, mat('#ffe7a8', { rough: .9 })); wall.position.set(0, 7, 17.0); c.scene.add(wall); }
const SEAT = (col, row) => [-11 + col * 7.4, .6, .8 + row * 7.5];

export const SHOTS = {
  // ---------------- L0 ----------------
  hook_clap(c) {
    S.schoolyard(c); noSchoolSign(c); const k = kai(c, 4, 0, 6, 0); const t0 = w(c, 'clapped', 0, 1.0); const wave = clapWave(c);
    const ks = [[2.2, 2.0, .7, 21], [5.8, 1.8, -.7, 22], [2.6, -2.4, .5, 23], [5.5, -2.8, -.5, 24]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry));
    return t => { c.cam([{ t: 0, p: [4.6, 5.6, 19.0], l: [4, 3.8, 4.5], fov: 44 }, { t: c.I.dur, p: [4.6, 5.5, 17.8], l: [4, 3.9, 4.5], fov: 44 }], t);
      const fz = freezeLook(c, t, t0); const tt = Math.min(t, t0);
      k.reset(); k.idle(t); clapPose(k, t, t0, 2); k.setFace(t > t0 ? 'smug' : 'happy'); wave(t, t0, 4, 0, 6, 20);
      ks.forEach((q, i) => { q.reset(); q.cheer(tt + i * .3); q.setFace(fz > .5 ? 'shock' : 'happy'); }); };
  },
  hook_frozen(c) {
    S.schoolyard(c); noSchoolSign(c); const k = kai(c, 4, 0, 6, 0); const ball = sphere(.7, mat('#ff7043', { rough: .5 }), 18); ball.castShadow = true; ball.position.set(2.2, 5.8, 1.2); c.scene.add(ball);
    const ks = [[2.2, 2.0, .7, 21], [5.8, 1.8, -.7, 22], [2.6, -2.4, .5, 23], [5.5, -2.8, -.5, 24]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry));
    return t => { c.cam([{ t: 0, p: [6.8, 6.2, 19.6], l: [3.6, 3.6, 3.4], fov: 42 }, { t: c.I.dur, p: [6.6, 6.2, 18.6], l: [3.6, 3.7, 3.4], fov: 42 }], t);
      freezeLook(c, t, -1); k.reset(); k.idle(t); k.userData.head.rotation.y = Math.sin(t * 2) * .45; k.setFace('smug');
      ks.forEach((q, i) => { q.reset(); q.cheer(.83 + i * .3); q.setFace('shock'); }); };
  },
  // ---------------- L1 ----------------
  kai_intro(c) {
    S.bedroom(c); const k = kai(c, -3, 0, 1, .15);
    return t => { c.cam([{ t: 0, p: [-1.8, 4.8, 11.5], l: [-3, 4.0, 0.5], fov: 40 }, { t: c.I.dur, p: [-1.9, 4.8, 10.6], l: [-3, 4.1, 0.5], fov: 40 }], t);
      k.reset(); k.idle(t); k.wave(t, 'R'); k.blinkAt(t, 'happy'); };
  },
  kai_clap(c) {
    S.bedroom(c); const k = kai(c, -3, 0, 1, .15); const sp = K.sparkles(40, '#fff3a0', 7); c.scene.add(sp);
    return t => { c.cam([{ t: 0, p: [-1.9, 5.0, 12.4], l: [-3, 4.1, 0.5], fov: 40 }, { t: c.I.dur, p: [-2.0, 5.0, 11.6], l: [-3, 4.2, 0.5], fov: 40 }], t);
      k.reset(); k.idle(t); clapLoop(k, t, 0, 11); k.setFace('happy'); };
  },
  // ---------------- L2 ----------------
  mom_drop(c) {
    const { mo, k, pl } = kitchenScene(c); const td = w(c, 'dropped', 0, .6);
    return t => { c.cam([{ t: 0, p: [-1.4, 5.4, 18.4], l: [-2.6, 4.3, 6.4], fov: 42 }, { t: c.I.dur, p: [-1.5, 5.4, 17.4], l: [-2.6, 4.4, 6.4], fov: 42 }], t);
      momReach(mo, t); const u = smooth(td, c.I.dur + .3, t); plateAtHands(mo, pl, PLATE_DROP1 * u, u);
      if (t > td) { mo.userData.armR.rotation.x = mo.userData.armL.rotation.x = -1.9 + .25 * smooth(td, td + .3, t); } mo.setFace(t > td + .1 ? 'shock' : 'smile'); k.reset(); k.idle(t); k.blinkAt(t, 'smile'); };
  },
  // ---------------- L3 ----------------
  kitchen_clap(c) {
    const { mo, k, pl } = kitchenScene(c); const t0 = w(c, 'clapped', 0, .3); const wave = clapWave(c);
    return t => { c.cam([{ t: 0, p: [4.6, 5.6, 18.0], l: [3.4, 4.1, 7.6], fov: 40 }, { t: c.I.dur, p: [4.5, 5.6, 17.0], l: [3.4, 4.2, 7.6], fov: 40 }], t);
      freezeLook(c, t, t0); const tt = Math.min(t, t0); momReach(mo, tt, true); mo.userData.armR.rotation.x = mo.userData.armL.rotation.x = -1.65; const u = 1 + .35 * smooth(0, t0, tt); plateAtHands(mo, pl, lerp(PLATE_DROP1, PLATE_FROZEN, smooth(0, t0, tt)), u); mo.setFace('shock');
      k.reset(); k.idle(t); clapPose(k, t, t0, 3); k.setFace(t > t0 ? 'determined' : 'shock'); wave(t, t0, KAI_K[0], 0, KAI_K[2], 14); };
  },
  plate_stop(c) {
    const { mo, k, pl } = kitchenScene(c); k.visible = false;
    return t => { c.cam([{ t: 0, p: [-1.6, 4.6, 16.4], l: [-2.6, 4.6, 6.6], fov: 42 }, { t: c.I.dur, p: [-1.7, 4.6, 15.4], l: [-2.6, 4.6, 6.6], fov: 42 }], t);
      freezeLook(c, t, -1); momReach(mo, 0, true); mo.userData.armR.rotation.x = mo.userData.armL.rotation.x = -1.65; plateAtHands(mo, pl, PLATE_FROZEN, 1.35); mo.setFace('shock'); };
  },
  // ---------------- L4 ----------------
  mom_statue(c) {
    const { mo, k, pl } = kitchenScene(c); k.position.set(-.6, 0, 9.0); k.rotation.y = face2(-.6, 9.0, MOM_K[0], MOM_K[2]) + .5;
    return t => { c.cam([{ t: 0, p: [.6, 5.6, 19.0], l: [-1.8, 3.9, 7.4], fov: 42 }, { t: c.I.dur, p: [.5, 5.6, 18.0], l: [-1.8, 3.9, 7.4], fov: 42 }], t);
      freezeLook(c, t, -1); momReach(mo, 0, true); mo.userData.armR.rotation.x = mo.userData.armL.rotation.x = -1.65; plateAtHands(mo, pl, PLATE_FROZEN, 1.35); mo.setFace('shock');
      k.reset(); k.idle(t); k.userData.armR.rotation.x = -1.7; k.userData.armR.rotation.y = Math.sin(t * 9) * .35; k.setFace('smug'); };
  },
  // ---------------- L5 ----------------
  grab_plate(c) {
    const { mo, k, pl } = kitchenScene(c); const tg = w(c, 'plate', 0, .5); const x0 = 1.6, z0 = 10.0, x1 = -.6, z1 = 9.2;
    return t => { c.cam([{ t: 0, p: [.8, 5.6, 19.4], l: [-1.4, 3.8, 7.6], fov: 42 }, { t: c.I.dur, p: [.7, 5.6, 18.4], l: [-1.4, 3.8, 7.6], fov: 42 }], t);
      freezeLook(c, t, -1); momReach(mo, 0, true); mo.userData.armR.rotation.x = mo.userData.armL.rotation.x = -1.65; mo.setFace('shock'); plateAtHands(mo, pl, PLATE_FROZEN, 1.35);
      const u = smooth(0, tg - .2, t); k.position.set(lerp(x0, x1, u), 0, lerp(z0, z1, u)); const P = pl.position; k.rotation.y = face2(k.position.x, k.position.z, P.x, P.z); k.reset();
      if (u < .98) k.walk(t, 1, .6); else k.idle(t); const g = smooth(tg - .3, tg, t); k.userData.armR.rotation.x = -1.6 * g; k.userData.armL.rotation.x = -1.6 * g; k.userData.armL.rotation.z = .3 * g; k.userData.armR.rotation.z = -.3 * g; k.setFace('determined');
      if (t > tg) { const a = handWorld(k, 'R'), b = handWorld(k, 'L'); pl.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + .3, (a.z + b.z) / 2); pl.rotation.set(0, 0, 0); } };
  },
  time_again(c) {
    const { mo, k, pl } = kitchenScene(c); k.position.set(-.6, 0, 9.2); k.rotation.y = .2; const ta = w(c, 'again', 0, .5);
    return t => { c.cam([{ t: 0, p: [.4, 5.6, 19.4], l: [-1.6, 3.8, 7.6], fov: 42 }, { t: c.I.dur, p: [.3, 5.6, 18.4], l: [-1.6, 3.8, 7.6], fov: 42 }], t);
      freezeLook(c, t, -1, ta - .2); const run = t > ta; momReach(mo, t, !run); mo.userData.armR.rotation.x = mo.userData.armL.rotation.x = -1.65 + 1.4 * smooth(ta, ta + .4, t); mo.setFace(run ? 'nervous' : 'shock'); if (run) mo.userData.head.rotation.x = .3 * smooth(ta, ta + .4, t);
      k.reset(); k.idle(t); k.userData.armR.rotation.x = k.userData.armL.rotation.x = -1.6; k.userData.armL.rotation.z = .3; k.userData.armR.rotation.z = -.3; k.setFace('smug');
      const a = handWorld(k, 'R'), b = handWorld(k, 'L'); pl.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + .3, (a.z + b.z) / 2); };
  },
  // ---------------- L6 ----------------
  mom_noticed(c) {
    const { mo, k, pl } = kitchenScene(c); k.position.set(.4, 0, 9.0); k.rotation.y = -.2; pl.position.set(-.6, 3.82, 4.2);
    return t => { c.cam([{ t: 0, p: [-.4, 5.6, 19.4], l: [-1.2, 3.8, 7.4], fov: 42 }, { t: c.I.dur, p: [-.5, 5.6, 18.4], l: [-1.2, 3.8, 7.4], fov: 42 }], t);
      mo.reset(); mo.idle(t); mo.userData.head.rotation.z = .12; mo.blinkAt(t, 'smile'); k.reset(); k.idle(t); k.userData.armR.rotation.z = .3; k.blinkAt(t, 'smug'); };
  },
  // ---------------- L7 ----------------
  recess_clap(c) {
    S.schoolyard(c); noSchoolSign(c); const k = kai(c, 4, 0, 6, 0); const t0 = w(c, 'clap', 0, 1.4); const wave = clapWave(c);
    const ks = [[2.0, 1.6, .7, 25], [5.9, 1.4, -.7, 26], [2.6, -2.6, .5, 27], [5.4, -3.0, -.5, 28]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry));
    return t => { c.cam([{ t: 0, p: [4.6, 5.8, 19.0], l: [4, 3.8, 4.0], fov: 44 }, { t: c.I.dur, p: [4.6, 5.7, 17.8], l: [4, 3.9, 4.0], fov: 44 }], t);
      const fz = freezeLook(c, t, t0); const tt = Math.min(t, t0);
      k.reset(); k.idle(t); clapPose(k, t, t0, 3); k.setFace(t > t0 ? 'smug' : 'determined'); wave(t, t0, 4, 0, 6, 20);
      ks.forEach((q, i) => { q.reset(); q.cheer(tt * .8 + i * .37); q.setFace(fz > .5 ? 'shock' : 'happy'); }); };
  },
  yard_frozen(c) {
    S.schoolyard(c); noSchoolSign(c); const k = kai(c, 4, 0, 6, 0); const ball = sphere(.7, mat('#ff7043', { rough: .5 }), 18); ball.castShadow = true; ball.position.set(6.2, 6.4, -.8); c.scene.add(ball);
    const ks = [[2.0, 1.6, .7, 25], [5.9, 1.4, -.7, 26], [2.6, -2.6, .5, 27], [5.4, -3.0, -.5, 28], [1.6, -5.6, .4, 29], [4.2, -6.4, -.4, 30]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry));
    return t => { c.cam([{ t: 0, p: [9.8, 6.8, 18.6], l: [3.8, 3.6, 1.6], fov: 42 }, { t: c.I.dur, p: [9.4, 6.7, 17.6], l: [3.8, 3.7, 1.6], fov: 42 }], t);
      freezeLook(c, t, -1); k.reset(); k.idle(t); k.userData.head.rotation.y = Math.sin(t * 2.2) * .4; k.setFace('smug');
      ks.forEach((q, i) => { q.reset(); q.cheer(.27 + i * .41); q.setFace('shock'); }); };
  },
  // ---------------- L8 ----------------
  tag_win(c) {
    S.schoolyard(c); noSchoolSign(c); const k = kai(c, 3.0, 0, 6.6, .9); const ks = [[5.2, 6.4, -1.6, 25], [6.0, 1.4, -.4, 26], [2.0, 1.6, .5, 27]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry));
    const t1 = c.I.dur * .25, t2 = Math.min(c.I.dur - .3, t1 + 1.12);
    return t => { c.cam([{ t: 0, p: [4.2, 5.8, 19.6], l: [4.0, 3.8, 4.4], fov: 42 }, { t: c.I.dur, p: [4.2, 5.7, 18.4], l: [4.0, 3.9, 4.4], fov: 42 }], t);
      freezeLook(c, t, -1); k.reset(); k.idle(t); const tap = smooth(t1 - .2, t1, t) * (1 - smooth(t1 + .35, t1 + .5, t)); k.userData.armL.rotation.x = -1.5 * tap; if (t > t2) k.cheer(t); k.setFace(t > t2 ? 'happy' : 'smug');
      ks.forEach((q, i) => { q.reset(); q.run(.3 + i); q.setFace('shock'); });
      popAt(c, 'TAG!', YEL, [5.2, 8.6, 6.4], t1, t, 0, 120); popAt(c, 'YOU WIN!', '#7dff7a', [3.5, 9.6, 6.6], t2, t, 0, 115); };
  },
  // ---------------- L9 ----------------
  bakery_hire(c) {
    bakery(c); const bk = add(c, MK.baker(), -1.6, 0, -5.0, .4, 1.05); const k = kai(c, 1.0, 0, -1.4, -.6);
    const hw = K.sign('HELP WANTED', 4.6, 1.2, { bg: '#fff8e1', color: '#d81b60', size: 120, border: '#d81b60' }); hw.position.set(.4, 7.4, -11.7); c.scene.add(hw);
    return t => { c.cam([{ t: 0, p: [.6, 6.4, 9.6], l: [-.2, 3.9, -2.8], fov: 44 }, { t: c.I.dur, p: [.6, 6.3, 8.8], l: [-.2, 4.0, -2.8], fov: 44 }], t);
      bk.reset(); bk.idle(t); bk.userData.armL.rotation.x = -1.5; bk.userData.armL.rotation.z = .35; bk.talk(t, 'happy');
      k.reset(); k.idle(t); k.cheer(t); k.blinkAt(t, 'happy'); };
  },
  // ---------------- L10 ----------------
  cake_fall(c) {
    bakery(c); const bk = add(c, MK.baker(), -3.4, 0, -3.6, .45, 1.05); const tr = trayObj(); c.scene.add(tr); const ck = cakeObj(); c.scene.add(ck); const tf = w(c, 'fell', 0, .6);
    return t => { c.cam([{ t: 0, p: [1.8, 6.4, 7.6], l: [-2.0, 4.4, -2.8], fov: 44 }, { t: c.I.dur, p: [1.6, 6.3, 6.8], l: [-2.0, 4.5, -2.8], fov: 44 }], t);
      const trip = smooth(tf - .4, tf, t); bk.reset(); bk.idle(t); const u = bk.userData; u.torso.rotation.x = .35 * trip; u.armR.rotation.x = u.armL.rotation.x = -1.4 + .6 * trip; u.armL.rotation.z = .35; u.armR.rotation.z = -.35; u.legL.rotation.x = -.5 * trip; bk.setFace(trip > .3 ? 'shock' : 'happy');
      const a = handWorld(bk, 'R'), b = handWorld(bk, 'L'); const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + .35, mz = (a.z + b.z) / 2; tr.position.set(mx, my, mz); tr.rotation.set(.35 * trip, bk.rotation.y, 0);
      const f = smooth(tf - .1, c.I.dur + .4, t); ck.position.set(mx + 1.2 * f, my + .1 + 1.0 * Math.sin(f * 2.2) - .2 * f, mz + 1.4 * f); ck.rotation.set(.9 * f, 0, -.8 * f); };
  },
  cake_catch(c) {
    bakery(c); const bk = add(c, MK.baker(), -3.4, 0, -3.6, .45, 1.05); const tr = trayObj(); c.scene.add(tr); const ck = cakeObj(); c.scene.add(ck); const k = kai(c, 1.8, 0, 2.2, -.9);
    const t0 = w(c, 'clapped', 0, .4), tc = w(c, 'caught', 0, 1.1); const wave = clapWave(c);
    return t => { c.cam([{ t: 0, p: [1.4, 6.0, 10.4], l: [-.6, 4.2, -1.0], fov: 44 }, { t: c.I.dur, p: [1.3, 5.9, 9.6], l: [-.6, 4.3, -1.0], fov: 44 }], t);
      freezeLook(c, t, t0); bk.reset(); const u = bk.userData; u.torso.rotation.x = .35; u.armR.rotation.x = u.armL.rotation.x = -.8; u.armL.rotation.z = .35; u.armR.rotation.z = -.35; u.legL.rotation.x = -.5; bk.setFace('shock');
      const a = handWorld(bk, 'R'), b = handWorld(bk, 'L'); const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + .35, mz = (a.z + b.z) / 2; tr.position.set(mx, my, mz); tr.rotation.set(.35, bk.rotation.y, 0);
      const fp = [mx + 1.2, my + .1 + Math.sin(2.2) - .2, mz + 1.4];
      const m = smooth(t0 + .15, tc - .1, t); k.position.set(lerp(1.8, fp[0] + .9, m), 0, lerp(2.2, fp[2] + 1.4, m)); k.rotation.y = lerp(-.9, -.55, m); k.reset();
      if (t < t0 + .4) { k.idle(t); clapPose(k, t, t0, .3); } else if (m < .98) k.walk(t, 1.1, .6); else k.idle(t);
      const g = smooth(tc - .35, tc, t); if (g > 0) { k.userData.armL.rotation.x = k.userData.armR.rotation.x = -1.15 * g; k.userData.armL.rotation.z = .3 * g; k.userData.armR.rotation.z = -.3 * g; }
      k.setFace(t > tc ? 'happy' : 'determined'); wave(t, t0, 1.8, 0, 2.2, 14);
      if (t > tc) { const h1 = handWorld(k, 'R'), h2 = handWorld(k, 'L'); ck.position.set((h1.x + h2.x) / 2, (h1.y + h2.y) / 2 + .25, (h1.z + h2.z) / 2); ck.rotation.set(0, 0, 0); ck.scale.setScalar(.8); } else { ck.position.set(...fp); ck.rotation.set(.9, 0, -.8); } };
  },
  // ---------------- L11 ----------------
  paid_ten(c) {
    bakery(c); const bk = add(c, MK.baker(), -1.3, 0, -4.4, .8, 1.05); const k = kai(c, .7, 0, -.8, -.5); const bl = bill('$10'); bl.scale.setScalar(1.3); const fix = holdIn(k, bl, 'R', [0, -2.35, 0]); const tp = w(c, 'paid', 0, .2);
    return t => { c.cam([{ t: 0, p: [.5, 6.2, 11.6], l: [.3, 4.1, -2.6], fov: 42 }, { t: c.I.dur, p: [.5, 6.1, 10.8], l: [.3, 4.2, -2.6], fov: 42 }], t);
      bk.reset(); bk.idle(t); bk.userData.armL.rotation.z = -.5; bk.blinkAt(t, 'happy');
      const r = smooth(tp, tp + .3, t); k.reset(); k.idle(t); k.userData.armR.rotation.x = -2.75 * r; k.userData.armR.rotation.z = .25 * r; fix(); bl.visible = t > tp; k.blinkAt(t, t > tp + .3 ? 'happy' : 'smile'); popAt(c, '+$10', '#7dff7a', [.7, 7.0, -.8], tp + .25, t, .16);
      c.ov.counter = { value: t > tp + .25 ? 10 : 0, dir: 1, pop: t > tp + .25 ? Math.max(0, 1 - (t - tp - .25) / .2) : 0 }; };
  },
  // ---------------- L12 ----------------
  saved_300(c) {
    S.bedroom(c); const k = kai(c, -3, 0, 1, .15); const sp = K.sparkles(60, '#b9f6ca', 12); c.scene.add(sp);
    const stacks = [0, 1, 2].map(i => { const s = box(1.6, 1, .8, mat('#ffffff', { rough: .6, map: K.signTex('$ $ $', { bg: '#81c784', color: '#1b5e20', size: 110, border: '#2e7d32', w: 512, h: 256 }) }), .05); s.position.set(-.2 + i * 1.75 - 1.75, 0, 3.3); c.scene.add(s); return s; });
    return t => { c.cam([{ t: 0, p: [-1.9, 5.2, 12.6], l: [-3, 4.0, 1.0], fov: 42 }, { t: c.I.dur, p: [-2.0, 5.1, 11.8], l: [-3, 4.1, 1.0], fov: 42 }], t);
      const u = smooth(.05, c.I.dur - .35, t); const n = Math.round(lerp(1, 30, u)); const v = n * 10;
      k.reset(); if (n >= 30) k.cheer(t); else k.idle(t); k.setFace(n >= 30 ? 'happy' : 'smug');
      stacks.forEach((s, i) => { const h = .1 + 1.6 * clamp(u * 3 - i); s.scale.y = h; s.position.y = h / 2; });
      if (n >= 30) { sp.position.set(-3, 7.5, 1); sp.burst((t - (c.I.dur - .35)) + .05, 5); } sp.visible = n >= 30;
      c.ov.counter = { value: v, dir: 1, pop: n >= 30 ? Math.max(0, 1 - (t - (c.I.dur - .35)) / .2) : 0 }; };
  },
  // ---------------- L13 ----------------
  freeze_kid(c) {
    S.schoolyard(c); noSchoolSign(c); const k = kai(c, 4, 0, 6, 0); const sp = K.sparkles(70, '#d6f7ff', 12); c.scene.add(sp); const tq = w(c, 'freeze', 0, .5);
    const ks = [[2.0, 3.0, .7, 31], [6.0, 3.2, -.7, 32], [2.2, -0.8, .6, 33], [5.9, -0.6, -.6, 34], [3.0, -3.6, .3, 35], [5.1, -3.8, -.3, 36]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry));
    return t => { c.cam([{ t: 0, p: [4.8, 5.6, 22], l: [4, 3.0, 4], fov: 44 }, { t: c.I.dur, p: [4.7, 5.5, 20.4], l: [4, 3.1, 4], fov: 44 }], t);
      k.reset(); k.cheer(t); k.setFace('happy'); ks.forEach((q, i) => { q.reset(); clapLoop(q, t, i * 1.3); q.idle(t + i, .5); q.setFace('happy'); }); sp.position.set(4, 7.5, 6); sp.burst((t % 1.1) + .1, 6);
      popAt(c, 'FREEZE KID', ICE, [4, 9.6, 6], tq, t, 0, 120); };
  },
  // ---------------- L14 ----------------
  concert_wide(c) {
    c.wide = true; concert(c); const b = band(c); const ks = crowd(c); const k = kai(c, ...KAI_C, Math.PI); k.position.y = FLOOR_Y(KS);
    return t => { c.cam([{ t: 0, p: [2, 17, 46], l: [0, -2.5, -1], fov: 44 }, { t: c.I.dur, p: [1.8, 16.4, 43], l: [0, -2.5, -1], fov: 44 }], t);
      bandPlay(b, t); ks.forEach((q, i) => { q.reset(); q.sit(); q.idle(t + i, .4); q.blinkAt(t + i, 'happy'); }); k.reset(); k.sit(); k.blinkAt(t, 'happy'); };
  },
  // ---------------- L15 ----------------
  band_finish(c) {
    concert(c); const b = band(c); const tf = w(c, 'finished', 0, .5);
    return t => { c.cam([{ t: 0, p: [.4, 6.4, 8.6], l: [0, 4.8, -4.8], fov: 46 }, { t: c.I.dur, p: [.4, 6.3, 7.6], l: [0, 4.9, -4.8], fov: 46 }], t);
      const fin = t > tf; bandPlay(b, t, !fin); if (fin) { const u = b[0].userData; u.armR.rotation.z = 2.6; u.armR.rotation.x = 0; } b.forEach((q, i) => q.setFace(fin ? 'happy' : (i ? 'smile' : 'talkA'))); };
  },
  concert_clap(c) {
    concert(c); band(c); const ks = crowd(c, CROWD2); ks.forEach(q => { if (Math.abs(q.position.x) > 2) q.visible = false; }); const k = kai(c, ...KAI_C, Math.PI); const t0 = w(c, 'clapped', 0, .5); const wave = clapWave(c);
    return t => { c.cam([{ t: 0, p: [.8, 6.0, -1.6], l: [0, 4.2, 8.6], fov: 44 }, { t: c.I.dur, p: [.8, 6.0, -.8], l: [0, 4.3, 8.6], fov: 44 }], t);
      freezeLook(c, t, t0); const tt = Math.min(t, t0);
      k.reset(); k.idle(t); const up = smooth(0, .3, t); k.position.y = lerp(FLOOR_Y(KS), 0, up); if (up < 1) k.sit(); clapPose(k, t, t0, 3); k.setFace(t > t0 ? 'shock' : 'happy'); wave(t, t0, KAI_C[0], 0, KAI_C[2], 16);
      ks.forEach((q, i) => { q.reset(); q.sit(); q.idle(tt + i, .3); q.setFace('happy'); }); };
  },
  // ---------------- L16 ----------------
  crowd_frozen(c) {
    concert(c); const ks = crowd(c, CROWD2); const k = kai(c, ...KAI_C, Math.PI);
    return t => { c.cam([{ t: 0, p: [.4, 8.4, -4.0], l: [0, 3.2, 9.6], fov: 46 }, { t: c.I.dur, p: [.4, 8.3, -3.2], l: [0, 3.3, 9.6], fov: 46 }], t);
      freezeLook(c, t, -1); ks.forEach((q, i) => { q.reset(); q.sit(); q.setFace(i % 3 ? 'smile' : 'happy'); }); k.reset(); k.idle(t); k.userData.head.rotation.y = Math.sin(t * 2.6) * .45; k.setFace('nervous'); };
  },
  // ---------------- L17 ----------------
  band_sad(c) {
    concert(c); const b = band(c);
    return t => { c.cam([{ t: 0, p: [.4, 6.4, 8.8], l: [0, 4.8, -4.8], fov: 46 }, { t: c.I.dur, p: [.4, 6.3, 8.2], l: [0, 4.8, -4.8], fov: 46 }], t);
      bandPlay(b, t, false); b.forEach((q, i) => { q.userData.head.rotation.x = .3 * smooth(.2, .9, t); q.blinkAt(t + i, 'sad'); }); };
  },
  // ---------------- L18 ----------------
  stop_clap(c) {
    S.bedroom(c); const k = kai(c, -3, 0, 1, .15);
    return t => { c.cam([{ t: 0, p: [-1.8, 5.0, 11.4], l: [-3, 4.0, 0.5], fov: 40 }, { t: c.I.dur, p: [-1.9, 5.0, 10.6], l: [-3, 4.1, 0.5], fov: 40 }], t);
      k.reset(); k.idle(t, .4); const u = k.userData; const g = smooth(.1, .45, t); u.armL.rotation.x = u.armR.rotation.x = .55 * g; u.head.rotation.y = Math.sin(t * 7) * .25 * (1 - smooth(.6, 1, t)); k.setFace('sad'); };
  },
  sit_hands(c) {
    room(c); const k = kai(c, ...SEAT(1, 0), Math.PI); const ks = [[0, 1, 6], [1, 1, 8], [2, 0, 5], [2, 1, 10], [0, 0, 3]].map(([cl, rw, i]) => kid(c, i, ...SEAT(cl, rw), Math.PI));
    return t => { c.cam([{ t: 0, p: [-3.4, 9.0, -8.4], l: [-3.6, 3.9, 1.6], fov: 42 }, { t: c.I.dur, p: [-3.4, 8.8, -7.6], l: [-3.6, 4.0, 1.6], fov: 42 }], t);
      k.reset(); k.sit(); k.idle(t, .3); const u = k.userData; u.armL.rotation.x = u.armR.rotation.x = -.5; u.armL.rotation.z = .12; u.armR.rotation.z = -.12; u.torso.rotation.x = .1; k.setFace('nervous');
      ks.forEach((q, i) => { q.reset(); q.sit(); q.idle(t + i, .3); clapLoop(q, t, i * 1.7); q.setFace('happy'); }); };
  },
  // ---------------- L19 ----------------
  no_cakes(c) {
    bakery(c, { noCakes: true }); const bk = add(c, MK.baker(), -3.0, 0, -4.2, .3, 1.05); splat(c, -1.4, -2.0);
    return t => { c.cam([{ t: 0, p: [1.6, 6.6, 7.2], l: [-2.0, 3.4, -3.0], fov: 44 }, { t: c.I.dur, p: [1.4, 6.5, 6.4], l: [-2.0, 3.5, -3.0], fov: 44 }], t);
      bk.reset(); bk.idle(t, .4); bk.userData.head.rotation.x = .35; bk.userData.armL.rotation.z = -.25; bk.userData.armR.rotation.z = .25; bk.blinkAt(t, 'sad'); };
  },
  no_freeze(c) {
    S.schoolyard(c); noSchoolSign(c); const k = kai(c, 13.9, 2.2 + .475 * KS - 2 * KS, -6, -Math.PI / 2); const ks = [[7.0, -9.0, 2.6, 33], [5.4, -11.0, 2.8, 34]].map(([x, z, ry, i]) => kid(c, i, x, 0, z, ry));
    return t => { c.cam([{ t: 0, p: [3.6, 6.6, -.2], l: [13.6, 3.6, -6.2], fov: 42 }, { t: c.I.dur, p: [4.3, 6.5, -.6], l: [13.6, 3.7, -6.2], fov: 42 }], t);
      k.reset(); k.sit(); k.idle(t, .3); k.userData.head.rotation.x = .3; k.userData.armL.rotation.x = k.userData.armR.rotation.x = -.6; k.blinkAt(t, 'sad');
      ks.forEach((q, i) => { q.reset(); q.walk(t + i, .9, .5); q.position.x = (i ? 5.4 : 7.0) - t * 1.2; q.setFace('smile'); }); };
  },
  // ---------------- L20 ----------------
  park_wide(c) {
    c.wide = true; park(c); const p = pip(c, 0, 0, -4.2, Math.PI); const k = kai(c, 3.2, 0, -5.6, -.4);
    return t => { c.cam([{ t: 0, p: [10, 12, 34], l: [0, 3, -1], fov: 44 }, { t: c.I.dur, p: [9.4, 11.6, 32], l: [0, 3, -1], fov: 44 }], t);
      p.reset(); p.walk(t, 1, .6); p.position.z = -4.2 + t * .5; k.reset(); k.idle(t); k.blinkAt(t, 'happy'); };
  },
  pip_climb(c) {
    park(c); const p = pip(c, 0, 0, -2.9, 0);
    return t => { c.cam([{ t: 0, p: [-8.4, 6.6, -7.4], l: [0, 4.6, -2.6], fov: 44 }, { t: c.I.dur, p: [-7.8, 6.9, -7.0], l: [0, 5.2, -2.6], fov: 44 }], t);
      const u = smooth(0, c.I.dur, t); p.reset(); p.position.y = lerp(1.0, 3.6, u); const s = Math.sin(t * 8); p.userData.armL.rotation.x = -2.6 + s * .4; p.userData.armR.rotation.x = -2.6 - s * .4; p.userData.legL.rotation.x = -.6 - s * .4; p.userData.legR.rotation.x = -.6 + s * .4; p.userData.head.rotation.y = -.5; p.setFace('happy'); };
  },
  // ---------------- L21 ----------------
  pip_slip(c) {
    park(c); const p = pip(c, ...PIP_TOP, .4);
    return t => { c.cam([{ t: 0, p: [7.6, 8.4, 9.8], l: [.4, 9.0, 0], fov: 44 }, { t: c.I.dur, p: [7.2, 8.4, 9.0], l: [.6, 8.9, 0], fov: 44 }], t);
      const sl = smooth(.35, c.I.dur, t); p.reset(); p.position.x = PIP_TOP[0] + 1.3 * sl; p.rotation.z = -.55 * sl; p.position.y = SLIDE_TOP - .3 * sl * sl;
      const u = p.userData; if (sl > 0) { u.armL.rotation.z = -2.2 - Math.sin(t * 16) * .4; u.armR.rotation.z = 2.2 + Math.sin(t * 16 + 1) * .4; u.legR.rotation.x = -.6 * sl; } else p.idle(t);
      p.setFace(sl > .05 ? 'shock' : 'happy'); };
  },
  // ---------------- L22 ----------------
  big_clap(c) {
    park(c); const k = kai(c, 4.6, 0, 5.2, -.25); const t0 = w(c, 'clapped', 0, .8); const wave = clapWave(c);
    return t => { c.cam([{ t: 0, p: [6.6, 5.2, 15.4], l: [4.4, 4.3, 4.6], fov: 40 }, { t: c.I.dur, p: [6.4, 5.1, 14.2], l: [4.4, 4.4, 4.6], fov: 40 }], t, t > t0 ? .05 : 0);
      freezeLook(c, t, t0); k.reset(); k.idle(t); k.userData.head.rotation.x = -.3 * (1 - smooth(t0 - .4, t0 - .1, t)); clapPose(k, t, t0, 3); k.setFace('determined'); wave(t, t0, 4.6, 0, 5.2, 22);
      popAt(c, 'CLAP!', ICE, [4.6, 8.4, 5.2], t0, t, 0, 130); };
  },
  // ---------------- L23 ----------------
  pip_frozen(c) {
    park(c); const p = pip(c, ...PF, .4); const k = kai(c, 5.0, 0, 7.4, face2(5.0, 7.4, PF[0], PF[2]) + .5); k.visible = false;
    return t => { c.cam([{ t: 0, p: [1.0, 5.2, 17.0], l: [3.4, 4.8, 3.0], fov: 44 }, { t: c.I.dur, p: [1.1, 5.2, 16.0], l: [3.4, 4.8, 3.0], fov: 44 }], t);
      freezeLook(c, t, -1); p.reset(); fallPose(p); k.reset(); k.idle(t); k.userData.head.rotation.x = -.35; k.setFace('shock'); };
  },
  pip_caught(c) {
    park(c); const p = pip(c, ...PF, .4); const KX = PF[0] + .2, KZ = PF[2] + 1.6, KR = 1.75; const k = kai(c, 6.4, 0, 7.4, -2.3); const tc = w(c, 'caught', 0, 1.2);
    const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), M = new THREE.Matrix4(), V = THREE.Vector3;
    p.rotation.set(0, .4, -.55); q0.copy(p.quaternion);
    const f = new V(Math.sin(KR), 0, Math.cos(KR)), rr = new V(Math.cos(KR), 0, -Math.sin(KR)); const hd = rr.clone().multiplyScalar(-1).add(new V(0, .25, 0)).normalize();
    const f0 = f.clone().multiplyScalar(.6).add(new V(0, .8, 0)).normalize(); const fd = f0.sub(hd.clone().multiplyScalar(f0.dot(hd))).normalize(); const xd = new V().crossVectors(hd, fd);
    M.makeBasis(xd, hd, fd); q1.setFromRotationMatrix(M);
    return t => { c.cam([{ t: 0, p: [15.0, 6.0, -2.2], l: [2.9, 3.6, 3.4], fov: 44 }, { t: c.I.dur, p: [14.4, 5.9, -1.6], l: [2.9, 3.6, 3.4], fov: 44 }], t);
      freezeLook(c, t, -1, tc - .35); const m = smooth(0, tc - .5, t);
      k.position.set(lerp(6.4, KX, m), 0, lerp(7.4, KZ, m)); k.rotation.y = lerp(-2.3, KR - 6.283, smooth(tc - .8, tc - .45, t)); k.reset(); if (m < .98) k.run(t); else k.idle(t);
      const g = smooth(tc - .6, tc - .3, t); const ku = k.userData; ku.armL.rotation.x = ku.armR.rotation.x = -1.2 * g; ku.armL.rotation.z = .2 * g; ku.armR.rotation.z = -.2 * g; k.setFace(t > tc + .1 ? 'happy' : 'determined');
      const drop = smooth(tc - .35, tc, t); p.reset(); const pu = p.userData;
      if (drop <= 0) { p.position.set(...PF); p.quaternion.copy(q0); pu.armL.rotation.z = -2.4; pu.armR.rotation.z = 2.0; pu.legR.rotation.x = -.6; p.setFace('shock'); }
      else { k.updateMatrixWorld(true); const a = handWorld(k, 'R'), b = handWorld(k, 'L'); const ctr = new V((a.x + b.x) / 2, (a.y + b.y) / 2 + .55, (a.z + b.z) / 2); const o = ctr.sub(hd.clone().multiplyScalar(2.0));
        p.position.set(lerp(PF[0], o.x, drop), lerp(PF[1], o.y, drop), lerp(PF[2], o.z, drop)); p.quaternion.copy(q0).slerp(q1, drop);
        pu.armL.rotation.z = lerp(-2.4, -.5, drop); pu.armR.rotation.z = lerp(2.0, 2.3, drop); p.setFace(drop > .9 ? 'happy' : 'shock'); } };
  },
  // ---------------- L24 ----------------
  clap_again(c) {
    park(c); const k = kai(c, 4.8, 0, 9.4, -.2); const p = pip(c, 2.7, 0, 7.2, .4); const t0 = w(c, 'clap', 0, .3); const wave = clapWave(c);
    return t => { c.cam([{ t: 0, p: [4.0, 5.8, 25.0], l: [3.8, 3.9, 8.6], fov: 40 }, { t: c.I.dur, p: [4.0, 5.7, 24.2], l: [3.8, 4.0, 8.6], fov: 40 }], t);
      freezeLook(c, t, t0); k.reset(); k.idle(t); clapPose(k, t, t0, 5); k.setFace('happy'); wave(t, t0, 4.8, 0, 9.4, 14);
      p.reset(); p.cheer(Math.min(t, t0) + .2); p.setFace('happy'); };
  },
  clap_pip(c) {
    park(c); const k = kai(c, 2.8, 0, 12.6, -.7); const p = pip(c, 0, .6, 10.6, .3);
    return t => { c.cam([{ t: 0, p: [1.4, 6.2, 29.0], l: [1.4, 3.9, 11.0], fov: 40 }, { t: c.I.dur, p: [1.4, 6.1, 28.2], l: [1.4, 4.0, 11.0], fov: 40 }], t);
      k.reset(); k.idle(t); clapLoop(k, t, 0, 10); k.setFace('happy'); p.reset(); p.cheer(t); p.setFace('happy'); };
  },
  // ---------------- L25 ----------------
  kai_ask(c) {
    park(c); const k = kai(c, 4.8, 0, 9.4, -.15); const p = pip(c, 2.6, 0, 6.8, .4);
    return t => { c.cam([{ t: 0, p: [3.9, 5.6, 25.0], l: [3.7, 4.0, 8.4], fov: 40 }, { t: c.I.dur, p: [3.9, 5.6, 24.2], l: [3.7, 4.1, 8.4], fov: 40 }], t);
      k.reset(); k.idle(t); k.point('R'); k.blinkAt(t, 'smug'); p.reset(); p.idle(t); p.wave(t, 'R'); p.blinkAt(t, 'happy');
      c.fx.grade.fade.value = smooth(c.I.dur - .5, c.I.dur, t); };
  },
};
